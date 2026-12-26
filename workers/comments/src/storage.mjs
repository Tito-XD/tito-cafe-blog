// A hidden ancestor hides the whole branch, including as a target for new replies.
const visible = `
	WITH RECURSIVE visible(id,thread) AS (
		SELECT id,thread FROM comments
		WHERE thread=? AND status='published' AND parent_id IS NULL
		UNION ALL
		SELECT c.id,c.thread FROM comments c JOIN visible ON c.parent_id=visible.id
		WHERE c.thread=visible.thread AND c.status='published'
	)
	SELECT id FROM visible
`;

export async function published(db, thread) {
	const { results } = await db
		.prepare(`
		SELECT id, parent_id AS parentId, name, body, created_at AS createdAt,
			github_login AS githubLogin, source_url AS sourceUrl, reactions
		FROM comments WHERE id IN (${visible})
		ORDER BY created_at, id
	`)
		.bind(thread)
		.all();
	return results.map((row) => ({
		...row,
		reactions: row.reactions ? JSON.parse(row.reactions) : null,
	}));
}

// D1 runs the entire batch in one transaction. Concurrent requests cannot both
// spend a token or pass a check before the first write becomes visible.
const reserve = `
	INSERT INTO comment_receipts(id, created_at, visitor, fingerprint, challenge, rejection)
	SELECT i.id, i.at, i.visitor, i.fingerprint, i.challenge,
		CASE
			WHEN i.parent IS NOT NULL AND i.parent NOT IN (${visible}) THEN 'parent'
			WHEN EXISTS (
				SELECT 1 FROM comment_receipts WHERE challenge=i.challenge
			) THEN 'verification'
			WHEN EXISTS (
				SELECT 1 FROM comment_receipts WHERE visitor=i.visitor AND fingerprint=i.fingerprint
			) THEN 'duplicate'
			WHEN (SELECT COUNT(*) FROM comment_receipts
				WHERE visitor=i.visitor AND created_at>i.at-60000) >= 5 THEN 'rate'
		END
	FROM (SELECT ? AS id, ? AS at, ? AS visitor, ? AS fingerprint,
		? AS challenge, ? AS parent) AS i
	RETURNING rejection
`;

export async function save(db, comment, checks) {
	const { thread, parentId, name, body, user, status } = comment;
	const id = crypto.randomUUID();
	const now = Date.now();
	const [, receipt] = await db.batch([
		db
			.prepare('DELETE FROM comment_receipts WHERE created_at<=?')
			.bind(now - 600000),
		db
			.prepare(reserve)
			.bind(
				thread,
				id,
				now,
				checks.visitor,
				checks.fingerprint,
				checks.challenge,
				parentId,
			),
		db
			.prepare(`
			INSERT INTO comments(id, created_at, thread, parent_id, name, body, github_id, github_login, status)
			SELECT id, created_at, ?, ?, ?, ?, ?, ?, ?
			FROM comment_receipts WHERE id=? AND rejection IS NULL
		`)
			.bind(
				thread,
				parentId,
				name,
				body,
				user?.id ?? null,
				user?.login ?? null,
				status,
				id,
			),
		db
			.prepare(
				'DELETE FROM comment_receipts WHERE id=? AND rejection IS NOT NULL',
			)
			.bind(id),
	]);
	const { rejection } = receipt.results[0];
	return rejection ? { error: rejection } : { id, status };
}
