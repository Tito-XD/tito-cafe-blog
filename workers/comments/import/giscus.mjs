import { realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { threads } from '../src/threads.mjs';
import { readDiscussions } from './github.mjs';

// The title changed for REWIND 2024. Use Giscus's canonical post link across
// both site domains instead of fuzzy title matching or the UI language.
function threadFor(discussion) {
	const matches = new Set();
	for (const url of discussion.body.matchAll(
		/https:\/\/(?:tito\.cafe|titoxd\.top)\/(?:zh-tw\/|ja\/|en\/)?(about|posts\/[a-z0-9-]+)(?:\.html)?\/?(?=$|[\s?#<>)\]])/gi,
	)) {
		const key = url[1].toLowerCase().replace(/^posts\//, '');
		matches.add(key);
	}
	const [key] = matches;
	if (matches.size !== 1 || !threads.has(key)) {
		throw new Error(
			`Check the public post link for discussion #${discussion.number}.`,
		);
	}
	return key;
}

function literal(value) {
	if (value === null) return 'NULL';
	if (typeof value === 'number' && Number.isSafeInteger(value))
		return String(value);
	if (typeof value !== 'string') throw new Error('Invalid discussion field.');
	// Encode all text as UTF-8 so SQL importers cannot split on user-provided
	// quotes, semicolons, newlines or comments. This is not encryption.
	return `CAST(X'${Buffer.from(value).toString('hex')}' AS TEXT)`;
}

const insert =
	'INSERT INTO comments (id, thread, parent_id, name, body, created_at, github_id, github_login, source_url, reactions)';

export function snapshot(discussions) {
	const sql = [];
	const seen = new Set();
	const totals = {
		posts: 0,
		comments: 0,
		replies: 0,
		reactions: 0,
		skipped: 0,
	};
	for (const discussion of discussions) {
		if (!discussion.comments.length) continue;
		const key = threadFor(discussion);
		totals.posts++;
		function add(comment, parent = null) {
			if (
				comment.isMinimized ||
				!comment.author?.login ||
				!comment.body?.trim()
			) {
				totals.skipped += 1 + (comment.replies?.length ?? 0);
				return;
			}
			const id = comment.databaseId;
			const source = `https://github.com/Tito-XD/tito-cafe-blog/discussions/${discussion.number}#discussioncomment-${id}`;
			if (
				!Number.isSafeInteger(id) ||
				id <= 0 ||
				seen.has(id) ||
				comment.url !== source ||
				(parent !== null && comment.replyTo?.databaseId !== parent)
			) {
				throw new Error(
					`Invalid comment link or parent in discussion #${discussion.number}.`,
				);
			}
			seen.add(id);
			const reactions = {};
			for (const group of comment.reactionGroups) {
				const count = group.reactors.totalCount;
				if (count > 0) {
					reactions[group.content] = count;
					totals.reactions += count;
				}
			}
			const { login, databaseId } = comment.author;
			const fields = [
				`gh-${id}`,
				key,
				parent === null ? null : `gh-${parent}`,
				login,
				comment.body,
				Date.parse(comment.createdAt),
				databaseId == null ? null : String(databaseId),
				login,
				comment.url,
				JSON.stringify(reactions),
			];
			sql.push(
				`${insert} VALUES (${fields.map(literal).join(',')}) ON CONFLICT(id) DO NOTHING;`,
			);
			if (parent === null) totals.comments++;
			else totals.replies++;
			for (const reply of comment.replies ?? []) add(reply, id);
		}
		for (const comment of discussion.comments) add(comment);
	}
	return { sql: `${sql.join('\n')}\n`, totals };
}

if (import.meta.main) {
	const target = process.argv[2];
	const root = realpathSync(
		fileURLToPath(new URL('../../../', import.meta.url)),
	);
	if (
		!target?.endsWith('.sql') ||
		realpathSync(dirname(resolve(target))).startsWith(root)
	) {
		throw new Error('Supply a new .sql path outside the repository.');
	}
	const { sql, totals } = snapshot(readDiscussions());
	writeFileSync(target, sql, { mode: 0o600, flag: 'wx' });
	console.log(JSON.stringify(totals));
}
