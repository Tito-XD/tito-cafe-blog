import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../src/index.mjs';

const thread = 'rewind-2026';
const origin = 'http://127.0.0.1:8787';

function fixture(t, overrides = {}) {
	const sql = new DatabaseSync(':memory:');
	t.after(() => sql.close());
	for (const name of ['0001_comments', '0002_auth']) {
		sql.exec(
			readFileSync(
				new URL(`../migrations/${name}.sql`, import.meta.url),
				'utf8',
			),
		);
	}
	const DB = {
		prepare(query) {
			const stmt = sql.prepare(query);
			return {
				bind: (...args) => ({
					all: () => ({ results: stmt.all(...args) }),
					first: () => stmt.get(...args) ?? null,
					run: () => stmt.run(...args),
				}),
			};
		},
		batch(statements) {
			sql.exec('BEGIN');
			try {
				const rows = statements.map((s) => s.all());
				sql.exec('COMMIT');
				return rows;
			} catch (e) {
				sql.exec('ROLLBACK');
				throw e;
			}
		},
	};
	const env = { DB, SITE_ORIGIN: origin, LOCAL_PREVIEW: '1', ...overrides };
	const send = (path = '', init = {}) =>
		worker.fetch(
			new Request(`${env.SITE_ORIGIN}/api/comments${path}`, init),
			env,
		);
	const post = async (data, headers = {}) =>
		(
			await send('', {
				method: 'POST',
				headers: {
					Origin: env.SITE_ORIGIN,
					'Content-Type': 'application/json',
					...headers,
				},
				body: JSON.stringify({ thread, ...data }),
			})
		).json();
	const load = async (key = thread, headers = {}) =>
		(await send(`?thread=${key}`, { headers })).json();
	return { sql, env, send, post, load };
}

test('imports, guest posts, replies and reactions keep their authors and public ordering', async (t) => {
	const { sql, load, post, send } = fixture(t);
	sql.exec(`INSERT INTO comments(id,thread,name,body,created_at,github_id,github_login,source_url,reactions)
	VALUES('gh-17','rewind-2026','reader','old',1,'133','reader','https://github.com/example','{"HEART":2}')`);
	const reply = await post({
		name: ' 客人 ',
		body: ' 谢谢 ',
		parentId: 'gh-17',
		githubLogin: 'fake',
		sourceUrl: 'fake',
		reactions: { HEART: 12 },
	});
	assert.equal(reply.status, 'published');
	const anon = await post({ body: '你好！' });
	const { comments, user, githubEnabled, turnstileKey } = await load();
	assert.equal(comments.length, 3);
	assert.deepEqual(comments[0], {
		id: 'gh-17',
		parentId: null,
		body: 'old',
		name: 'reader',
		createdAt: 1,
		githubLogin: 'reader',
		sourceUrl: 'https://github.com/example',
		reactions: { HEART: 2 },
	});
	const saved = comments.find((row) => row.id === reply.id);
	assert.deepEqual(saved, {
		id: reply.id,
		name: '客人',
		body: '谢谢',
		createdAt: saved.createdAt,
		parentId: 'gh-17',
		githubLogin: null,
		sourceUrl: null,
		reactions: null,
	});
	assert.equal(comments.find((row) => row.id === anon.id).name, '');
	assert.equal(user, null);
	assert.equal(githubEnabled, false);
	assert.equal(turnstileKey, null);
	assert.match(
		(await send('?thread=rewind-2026')).headers.get('cache-control'),
		/no-store/,
	);
});

test('pending and hidden comments do not leak across public threads or detached replies', async (t) => {
	const { sql, load, post } = fixture(t);
	const pending = await post({
		body: 'hello https://example.com',
		status: 'published',
	});
	assert.equal(pending.status, 'pending');
	assert.equal(
		(await post({ body: 'plain', name: 'example.com' })).status,
		'pending',
	);
	assert.equal(
		(await post({ body: 'reply', parentId: pending.id })).error,
		'parent',
	);
	const root = await post({ body: 'hi' });
	const reply = await post({ body: 'reply', parentId: root.id });
	assert.equal(reply.status, 'published');
	assert.equal(
		(await post({ thread: 'rewind-2025', body: 'wrong', parentId: root.id }))
			.error,
		'parent',
	);
	sql.prepare("UPDATE comments SET status='hidden' WHERE id=?").run(root.id);
	assert.deepEqual((await load()).comments, []);
	assert.equal(
		(await post({ body: 'reply hidden', parentId: root.id })).error,
		'parent',
	);
	assert.equal(
		(await post({ body: 'detached reply', parentId: reply.id })).error,
		'parent',
	);
	assert.deepEqual((await load('about')).comments, []);
	assert.equal(
		(await post({ thread: 'about', body: 'read only' })).error,
		'forbidden',
	);
});

test('validates method, route, size, honeypot and same-origin boundaries', async (t) => {
	const { env, post, load, send } = fixture(t);
	assert.equal((await send('', { method: 'DELETE' })).status, 405);
	assert.equal((await send('', { method: 'POST' })).status, 403);
	assert.equal(
		(
			await send('/auth/logout', {
				method: 'POST',
				headers: { Origin: 'https://other.example' },
			})
		).status,
		403,
	);
	assert.equal(
		(await post({ body: 'hi' }, { Origin: 'https://other.example' })).error,
		'forbidden',
	);
	assert.equal(
		(
			await worker.fetch(
				new Request('http://localhost:8787/api/comments?thread=rewind-2026'),
				env,
			)
		).status,
		403,
	);
	assert.equal(
		(await post({ body: 'hi' }, { 'Content-Type': 'text/plain' })).error,
		'invalid',
	);
	assert.equal((await load('missing')).error, 'invalid');
	for (const patch of [
		{ thread: 'missing' },
		{ website: 'spam' },
		{ name: 'n'.repeat(41) },
		{ name: 'a\nb' },
		{ body: '' },
		{ body: '\u200b ' },
		{ body: 'x'.repeat(2001) },
		{ body: 17 },
		{ extra: 'x'.repeat(33000) },
	]) {
		assert.equal((await post({ body: 'hi', ...patch })).error, 'invalid');
	}
	assert.deepEqual((await load()).comments, []);
});

test('deduplication and rate limit are atomic, IPs are not stored, stale receipts expire', async (t) => {
	const { post, sql } = fixture(t);
	const visitor = { 'CF-Connecting-IP': '192.0.2.20' };
	const race = await Promise.all(
		['hi  there', ' HI there '].map((body) => post({ body }, visitor)),
	);
	assert.equal(race.filter((r) => r.status === 'published').length, 1);
	assert.equal(race.filter((r) => r.error === 'duplicate').length, 1);
	for (let i = 0; i < 4; i++)
		assert.equal(
			(await post({ body: String(i) }, visitor)).status,
			'published',
		);
	assert.equal((await post({ body: 'sixth' }, visitor)).error, 'rate');
	assert.equal(
		(await post({ body: 'hi there' }, { 'CF-Connecting-IP': '192.0.2.21' }))
			.status,
		'published',
	);
	assert(
		!JSON.stringify(
			sql.prepare('SELECT * FROM comment_receipts').all(),
		).includes('192.0.2.'),
	);
	sql.exec('UPDATE comment_receipts SET created_at=0');
	assert.equal((await post({ body: 'hi there' }, visitor)).status, 'published');
	assert.equal(
		sql.prepare('SELECT count(*) count FROM comment_receipts').get().count,
		1,
	);
});

test('session identity is server-side and changing or expiring it never silently downgrades a draft', async (t) => {
	const { post, sql, load } = fixture(t, {
		GITHUB_CLIENT_ID: 'example',
		GITHUB_CLIENT_SECRET: 'example',
	});
	const token = 't'.repeat(43);
	const cookie = { Cookie: `cafe-session=${token}` };
	const sessionHash = createHash('sha256').update(token).digest('base64url');
	sql
		.prepare('INSERT INTO comment_sessions VALUES(?,?,?,?)')
		.run(sessionHash, '42', 'taster', Date.now() + 10000);
	assert.deepEqual((await load(thread, cookie)).user, { login: 'taster' });
	assert.equal(
		(await post({ body: 'new', asGithub: null }, cookie)).error,
		'identity',
	);
	assert.equal(
		(await post({ body: 'new', asGithub: 'other' }, cookie)).error,
		'identity',
	);
	assert.equal(
		(await post({ body: 'new', asGithub: 'taster', name: 'other' }, cookie))
			.status,
		'published',
	);
	const [row] = (await load()).comments;
	assert.equal(row.githubLogin, 'taster');
	assert.equal(row.name, 'taster');
	sql.exec('UPDATE comment_sessions SET expires_ms=0');
	assert.equal(
		(await post({ body: 'stale', asGithub: 'taster' }, cookie)).error,
		'identity',
	);
});

test('Turnstile required off loopback, enforces action, hostname, expiry and local anti-replay', async (t) => {
	const { post, env, load } = fixture(t, {
		SITE_ORIGIN: 'https://example.com',
	});
	let result = { success: true, action: 'comment', hostname: 'example.com' };
	const verify = t.mock.method(globalThis, 'fetch', async (url, init) => {
		assert.equal(
			url,
			'https://challenges.cloudflare.com/turnstile/v0/siteverify',
		);
		assert.equal(init.redirect, 'manual');
		assert.equal(init.body.get('secret'), 'secret');
		assert.equal(init.body.get('response'), 'example-token');
		return result instanceof Response ? result : Response.json(result);
	});
	const input = { body: 'hi', token: 'example-token' };
	assert.equal((await post(input)).error, 'unavailable');
	env.TURNSTILE_SITE_KEY = 'site';
	env.TURNSTILE_SECRET = 'secret';
	assert.equal((await load()).turnstileKey, 'site');
	assert.equal((await post({ body: 'hi' })).error, 'verification');
	assert.equal(verify.mock.callCount(), 0);
	const valid = result;
	result = Response.redirect('https://other.example', 307);
	assert.equal((await post(input)).error, 'unavailable');
	assert.equal((await load()).comments.length, 0);
	for (const patch of [
		{ action: 'signup' },
		{ hostname: 'other.example' },
		{ success: false },
	]) {
		result = { ...valid, ...patch };
		assert.equal((await post(input)).error, 'verification');
	}
	result = valid;
	assert.equal((await post(input)).status, 'published');
	assert.equal((await post({ ...input, body: 'again' })).error, 'verification');
	assert.equal((await load()).comments.length, 1);
	assert.equal(
		(await fixture(t, { LOCAL_PREVIEW: '0' }).post(input)).error,
		'unavailable',
	);
});
