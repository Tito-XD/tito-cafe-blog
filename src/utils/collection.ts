import { type CollectionEntry, getCollection, render } from 'astro:content';
import { DEFAULT_LOCALE, type Locale, localizePath } from '~/i18n/config';

export type PostEntry = CollectionEntry<'posts'>;

export interface LocalizedPostItem {
	post: PostEntry;
	locale: Locale;
	isFallback: boolean;
}

export function getPostRouteSlug(post: PostEntry) {
	return post.data.slug ?? post.id.replace(/^(?:zh-tw|en|ja)\//, '');
}

export function getPostLocale(post: PostEntry): Locale {
	return post.data.lang ?? DEFAULT_LOCALE;
}

export function getPostGroupKey(post: PostEntry): string {
	return post.data.translationKey ?? getPostRouteSlug(post);
}

export function getPostHref(post: PostEntry): string {
	const postLocale = getPostLocale(post);
	return localizePath(`/posts/${getPostRouteSlug(post)}`, postLocale);
}

export async function findPostByRouteSlug(slug: string, locale?: Locale) {
	const posts = await getCollection('posts');
	return posts.find(
		(post) =>
			getPostRouteSlug(post) === slug &&
			(locale === undefined || getPostLocale(post) === locale),
	);
}

export async function getPosts(hidden?: boolean, sortByDate?: 'asc' | 'desc') {
	let allPosts = await getCollection('posts', ({ data }) => {
		if (typeof hidden === 'boolean') {
			return hidden ? data.hidden === true : data.hidden !== true;
		}
		return true;
	});
	if (sortByDate !== undefined) {
		const dir = sortByDate === 'asc' ? 1 : -1;
		allPosts = allPosts.sort((a, b) => {
			const aDate = a.data.lastmod ?? a.data.date;
			const bDate = b.data.lastmod ?? b.data.date;
			if (!aDate) return -dir;
			if (!bDate) return dir;
			return dir * (aDate.valueOf() - bDate.valueOf());
		});
	}
	return allPosts;
}

/**
 * Returns one entry per logical post for the requested locale:
 * prefers an exact translation matching `locale`, otherwise falls back to the default locale (`zh-cn`).
 */
export async function getPostsForLocale(
	locale: Locale,
	hidden?: boolean,
	sortByDate?: 'asc' | 'desc',
): Promise<LocalizedPostItem[]> {
	const allPosts = await getPosts(hidden, sortByDate);
	const grouped = new Map<string, PostEntry[]>();
	const order: string[] = [];

	for (const post of allPosts) {
		const key = getPostGroupKey(post);
		if (!grouped.has(key)) {
			grouped.set(key, []);
			order.push(key);
		}
		grouped.get(key)?.push(post);
	}

	const items: LocalizedPostItem[] = [];
	for (const key of order) {
		const variants = grouped.get(key) ?? [];
		const exact = variants.find((entry) => getPostLocale(entry) === locale);
		const fallback =
			variants.find((entry) => getPostLocale(entry) === DEFAULT_LOCALE) ??
			variants[0];
		const chosen = exact ?? fallback;
		if (!chosen) continue;
		const chosenLocale = getPostLocale(chosen);
		items.push({
			post: chosen,
			locale: chosenLocale,
			isFallback: chosenLocale !== locale,
		});
	}

	return items;
}

export async function getPostAlternatePaths(
	post: PostEntry,
): Promise<Partial<Record<Locale, string>>> {
	const allPosts = await getCollection('posts');
	const key = getPostGroupKey(post);
	const siblings = allPosts.filter((entry) => getPostGroupKey(entry) === key);
	const map: Partial<Record<Locale, string>> = {};
	for (const sibling of siblings) {
		const siblingLocale = getPostLocale(sibling);
		map[siblingLocale] = getPostHref(sibling);
	}
	return map;
}

export { render };
