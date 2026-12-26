// Generate the Worker's allowlist from the same post groups as the Astro pages.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const posts = new URL('../../src/content/posts/', import.meta.url);
const keys = new Set(['about']);
for (const file of await readdir(posts, { recursive: true })) {
	if (!/\.mdx?$/.test(file)) continue;
	const raw = await readFile(new URL(file, posts), 'utf8');
	const header = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!header) throw new Error(`No frontmatter in ${file}`);
	const data = Bun.YAML.parse(header[1]);
	if (data.hidden || data.hide?.includes('comments')) continue;
	const slug =
		data.translationKey ?? data.slug ?? basename(file).replace(/\.mdx?$/, '');
	keys.add(slug.toLowerCase());
}
const rows = [...keys].sort().map((key) => {
	if (!/^[a-z0-9-]+$/.test(key)) throw new Error(`Check article key: ${key}`);
	return `\t'${key}',`;
});
await writeFile(
	new URL('src/threads.mjs', import.meta.url),
	`export const threads = new Set([\n${rows.join('\n')}\n]);\n`,
);
