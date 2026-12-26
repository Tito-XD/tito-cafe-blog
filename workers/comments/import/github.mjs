import { spawnSync } from 'node:child_process';

// Read only the public Announcements category used by the original Giscus widget.
const repository = 'repository(owner:"Tito-XD", name:"tito-cafe-blog")';
const category = 'DIC_kwDONhjiGM4ClevO';
const page = 'totalCount pageInfo { hasNextPage endCursor }';
const reactions = 'reactionGroups { content reactors { totalCount } }';
const fields = `id databaseId body url createdAt isMinimized
	author { login ... on User { databaseId } }
	${reactions}`;
const replyFields = `${fields} replyTo { databaseId }`;
const commentFields = `${fields}
	replies(first: 10) { ${page} nodes { ${replyFields} } }`;
const discussionFields = `id number body
	comments(first: 10) { ${page} nodes { ${commentFields} } }`;

function graphql(query, variables) {
	const result = spawnSync(
		'gh',
		['api', 'graphql', '--hostname', 'github.com', '--input', '-'],
		{
			input: JSON.stringify({ query, variables }),
			encoding: 'utf8',
			maxBuffer: 32 * 1024 * 1024,
			stdio: ['pipe', 'pipe', 'pipe'],
		},
	);
	// A failing gh invocation can still return partial content on stdout.
	if (result.status !== 0)
		throw new Error('GitHub read failed. Check gh auth status and retry.');
	const response = JSON.parse(result.stdout);
	if (response.errors?.length)
		throw new Error('GitHub returned incomplete data.');
	return response.data;
}

// GitHub paginates discussions, top-level comments and replies independently.
export function collect(first, fetchNext) {
	const nodes = [...first.nodes];
	const seen = new Set();
	let current = first;
	while (current.pageInfo.hasNextPage) {
		const cursor = current.pageInfo.endCursor;
		if (!cursor || seen.has(cursor)) throw new Error('Invalid GitHub cursor.');
		seen.add(cursor);
		current = fetchNext(cursor);
		nodes.push(...current.nodes);
	}
	if (
		nodes.length !== first.totalCount ||
		new Set(nodes.map((n) => n.id)).size !== nodes.length
	) {
		throw new Error('Discussion changed during import. Retry the snapshot.');
	}
	return nodes;
}

function discussions(cursor) {
	const data = graphql(
		`query($after: String) {
			${repository} {
				visibility
				discussions(first: 20, after: $after, categoryId: "${category}") {
					${page} nodes { ${discussionFields} }
				}
			}
		}`,
		{ after: cursor },
	);
	if (data.repository.visibility !== 'PUBLIC')
		throw new Error('Expected a public repository.');
	return data.repository.discussions;
}

function children(parent, type, field, selection) {
	return collect(
		parent[field],
		(after) =>
			graphql(
				`query($id: ID!, $after: String!) {
			node(id: $id) {
				... on ${type} {
					${field}(first: 50, after: $after) { ${page} nodes { ${selection} } }
				}
			}
		}`,
				{ id: parent.id, after },
			).node[field],
	);
}

export function readDiscussions() {
	const all = collect(discussions(null), discussions);
	for (const discussion of all) {
		discussion.comments = children(
			discussion,
			'Discussion',
			'comments',
			commentFields,
		);
		for (const comment of discussion.comments) {
			comment.replies = children(
				comment,
				'DiscussionComment',
				'replies',
				replyFields,
			);
		}
	}
	return all;
}
