import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { snapshot } from './giscus.mjs';
import { collect } from './github.mjs';

function sample(id, extra = {}) {
	return {
		databaseId: id,
		url: `https://github.com/Tito-XD/tito-cafe-blog/discussions/50#discussioncomment-${id}`,
		body: "O'Hara;\n**一杯咖啡** ☕️",
		createdAt: '2026-01-02T12:34:00Z',
		author: { login: 'guest', databaseId: 42 },
		reactionGroups: [
			{ content: 'HEART', reactors: { totalCount: 2 } },
			{ content: 'EYES', reactors: { totalCount: 0 } },
		],
		isMinimized: false,
		...extra,
	};
}

const discussion = {
	number: 50,
	body: '[Post](https://titoxd.top/posts/REWIND-2024/)',
	comments: [
		sample(1, { replies: [sample(2, { replyTo: { databaseId: 1 } })] }),
	],
};

test('D1 schema accepts an archive twice and keeps local moderation and replies', (t) => {
	const db = new DatabaseSync(':memory:');
	t.after(() => db.close());
	db.exec(
		readFileSync(
			new URL('../migrations/0001_comments.sql', import.meta.url),
			'utf8',
		),
	);
	const { sql, totals } = snapshot([discussion]);
	assert.equal(totals.replies, 1);
	db.exec(sql);
	db.exec("UPDATE comments SET status='hidden' WHERE id='gh-1'");
	db.exec(sql);
	const rows = db.prepare('SELECT * FROM comments ORDER BY id').all();
	assert.equal(rows.length, 2);
	assert.equal(rows[0].status, 'hidden');
	assert.equal(rows[1].parent_id, 'gh-1');
	assert.equal(rows[1].body, sample(2).body);
	assert.equal(rows[1].thread, 'rewind-2024');
	assert.equal(rows[1].github_id, '42');
	assert.equal(rows[1].source_url, sample(2).url);
	assert.equal(rows[1].created_at, Date.parse(sample(2).createdAt));
	assert.deepEqual(JSON.parse(rows[1].reactions), { HEART: 2 });
});

test('omits detached replies, minimized comments and missing authors', () => {
	const hidden = { ...discussion.comments[0], isMinimized: true };
	const { totals } = snapshot([
		{ ...discussion, comments: [hidden, sample(3, { author: null })] },
	]);
	assert.deepEqual(totals, {
		posts: 1,
		comments: 0,
		replies: 0,
		reactions: 0,
		skipped: 3,
	});
});

test('maps only verified site paths and refuses duplicate records', () => {
	const archive = (body) => snapshot([{ ...discussion, body }]);
	for (const url of [
		'https://titoxd.top/about',
		'https://tito.cafe/ja/posts/rewind-2026.html',
	])
		assert.equal(archive(url).totals.comments, 1);
	for (const url of [
		'https://tito.cafe/posts/missing',
		'https://tito.cafe/about https://tito.cafe/posts/rewind-2026',
		'https://example.com/about',
	])
		assert.throws(() => archive(url), /post link/);
	assert.throws(() => snapshot([discussion, discussion]), /Invalid comment/);
});

test('checks page boundaries and counts for every connection', () => {
	const first = {
		nodes: [{ id: 1 }],
		totalCount: 2,
		pageInfo: { hasNextPage: true, endCursor: 'next' },
	};
	const last = {
		nodes: [{ id: 2 }],
		totalCount: 2,
		pageInfo: { hasNextPage: false },
	};
	assert.equal(
		collect(first, (cursor) => {
			assert.equal(cursor, 'next');
			return last;
		}).length,
		2,
	);
	assert.throws(() => collect(first, () => first), /cursor/);
	assert.throws(
		() => collect(first, () => ({ ...last, nodes: [] })),
		/changed/,
	);
});
