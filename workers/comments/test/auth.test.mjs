import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { authRoute, githubEnabled, githubUser } from '../src/auth.mjs';

const article = '/ja/posts/REWIND-2026?lang=ja#comments';
const endpoint = '/api/comments/auth/';
function setup(t, SITE_ORIGIN = 'https://local.example') {
	const db = new DatabaseSync(':memory:');
	db.exec(
		readFileSync(
			new URL('../migrations/0002_auth.sql', import.meta.url),
			'utf8',
		),
	);
	t.after(() => db.close());
	const DB = {
		prepare: (sql) => ({
			bind: (...params) => ({
				first: async () => db.prepare(sql).get(...params) ?? null,
				run: async () => db.prepare(sql).run(...params),
			}),
		}),
	};
	const env = {
		SITE_ORIGIN,
		GITHUB_CLIENT_ID: 'dummy-id',
		GITHUB_CLIENT_SECRET: 'dummy-secret',
		DB,
	};
	const route = (action, cookie = '', method = 'GET', origin = SITE_ORIGIN) =>
		authRoute(
			new Request(SITE_ORIGIN + endpoint + action, {
				method,
				headers: { Cookie: cookie, Origin: origin },
			}),
			env,
		);
	const session = (cookie) =>
		githubUser(
			new Request(`${SITE_ORIGIN}/api/comments`, {
				headers: { Cookie: cookie },
			}),
			env,
		);
	async function start(target = article) {
		const res = await route(`github?returnTo=${encodeURIComponent(target)}`);
		assert.equal(res.status, 303);
		const url = new URL(res.headers.get('Location'));
		assert.equal(
			url.origin + url.pathname,
			'https://github.com/login/oauth/authorize',
		);
		assert.equal(url.searchParams.get('scope'), '');
		assert.equal(
			url.searchParams.get('redirect_uri'),
			`${SITE_ORIGIN + endpoint}callback`,
		);
		assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
		const cookie = res.headers.get('Set-Cookie').split(';')[0];
		const verifier = cookie.split('=')[1];
		assert.equal(
			url.searchParams.get('code_challenge'),
			createHash('sha256').update(verifier).digest('base64url'),
		);
		assert(!url.href.includes(verifier));
		const state = url.searchParams.get('state');
		return {
			cookie,
			verifier,
			callback: `callback?code=temp&state=${state}`,
			state,
		};
	}
	return { db, env, route, session, start };
}

test('optional login is disabled without credentials or on insecure hosts', async (t) => {
	const { env, route, session } = setup(t, 'http://127.0.0.1:8787');
	assert(githubEnabled(env));
	assert(!githubEnabled({ ...env, SITE_ORIGIN: 'http://example.org' }));
	env.GITHUB_CLIENT_SECRET = undefined;
	assert(!githubEnabled(env));
	assert.equal((await route('github')).status, 503);
	assert.equal(await session('cafe-session=forged'), null);
});

test('only a local article can be a login return URL', async (t) => {
	const { route } = setup(t);
	for (const url of [
		'//example.org',
		'https://example.org/posts/hello',
		'/posts/../bad',
		'/api/comments/auth/logout',
		'/posts/hello%2F..',
		'/posts/hello\\..\\..\\redirect',
	]) {
		assert.equal(
			(await route(`github?returnTo=${encodeURIComponent(url)}`)).status,
			400,
		);
	}
});

test('a one-use state and the original browser are both required', async (t) => {
	const { route, start, db } = setup(t);
	const fetch = t.mock.method(globalThis, 'fetch', async () =>
		Response.error(),
	);
	const first = await start();
	const second = await start();
	assert.equal((await route(first.callback)).status, 400);
	assert.equal((await route(first.callback, second.cookie)).status, 400);
	assert.equal(
		(
			await route(
				`callback?state=${first.state}&error=access_denied`,
				first.cookie,
			)
		).status,
		303,
	);
	assert.equal((await route(first.callback, first.cookie)).status, 400);
	db.exec('UPDATE comment_oauth SET expires_ms=0');
	assert.equal((await route(second.callback, second.cookie)).status, 400);
	assert.equal(fetch.mock.callCount(), 0);
});

test('failed token exchange returns to comments without creating a session', async (t) => {
	const { route, start, db } = setup(t);
	const { callback, cookie } = await start();
	t.mock.method(globalThis, 'fetch', async () =>
		Response.json({ error: 'denied' }),
	);
	const res = await route(callback, cookie);
	assert.equal(
		res.headers.get('Location'),
		'https://local.example/ja/posts/REWIND-2026?lang=ja&commentAuth=failed#comments',
	);
	assert.equal(
		db.prepare('SELECT COUNT(*) AS n FROM comment_sessions').get().n,
		0,
	);
});

test('a redirect from either GitHub endpoint cannot establish a session', async (t) => {
	const { route, start, db } = setup(t);
	let redirectAt = 1;
	let calls = 0;
	t.mock.method(globalThis, 'fetch', async () => {
		if (++calls === redirectAt) {
			return Response.redirect('https://other.example', 307);
		}
		return Response.json({ access_token: 'dummy-token' });
	});
	for (redirectAt of [1, 2]) {
		calls = 0;
		const { callback, cookie } = await start();
		const res = await route(callback, cookie);
		assert.equal(calls, redirectAt);
		assert.match(res.headers.get('Location'), /commentAuth=failed/);
		assert.equal(
			db.prepare('SELECT COUNT(*) AS n FROM comment_sessions').get().n,
			0,
		);
	}
});

test('OAuth verifies PKCE, stores only a hashed session and public identity, and logs out', async (t) => {
	const { env, route, session, start, db } = setup(t);
	const { callback, cookie, verifier } = await start();
	const fetch = t.mock.method(globalThis, 'fetch', async (url, opts) => {
		assert.equal(opts.redirect, 'manual');
		if (url === 'https://github.com/login/oauth/access_token') {
			assert.equal(opts.body.get('code_verifier'), verifier);
			assert.equal(opts.body.get('code'), 'temp');
			assert.equal(opts.body.get('client_secret'), env.GITHUB_CLIENT_SECRET);
			return Response.json({ access_token: 'dummy-token' });
		}
		assert.equal(url, 'https://api.github.com/user');
		assert.equal(opts.headers.Authorization, 'Bearer dummy-token');
		return Response.json({
			id: 123,
			login: 'alice',
			email: 'ignored@example.org',
		});
	});
	const res = await route(callback, cookie);
	assert.equal(res.headers.get('Location'), env.SITE_ORIGIN + article);
	assert.equal(res.headers.get('Cache-Control'), 'no-store');
	assert.equal((await route(callback, cookie)).status, 400);
	assert.equal(fetch.mock.callCount(), 2);
	const raw = res.headers
		.getSetCookie()
		.find((v) => v.startsWith('__Host-cafe-session='));
	assert.match(raw, /Path=\/; Secure; HttpOnly; SameSite=Lax/);
	const sid = raw.split(';')[0];
	const saved = db.prepare('SELECT * FROM comment_sessions').get();
	assert.equal(
		saved.token_hash,
		createHash('sha256').update(sid.split('=')[1]).digest('base64url'),
	);
	assert.doesNotMatch(JSON.stringify(saved), /dummy-token|ignored/);
	assert.deepEqual({ ...(await session(sid)) }, { id: '123', login: 'alice' });
	assert.equal(await session(`__Host-cafe-session=${'a'.repeat(43)}`), null);
	assert.equal(
		(await route('logout', sid, 'POST', 'https://other.example')).status,
		403,
	);
	assert.equal((await session(sid)).login, 'alice');
	assert.deepEqual(await (await route('logout', sid, 'POST')).json(), {
		ok: true,
	});
	assert.equal(await session(sid), null);
});
