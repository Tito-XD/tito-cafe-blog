import type { APIContext } from 'astro';
import { NON_DEFAULT_LOCALES, type NonDefaultLocale } from '~/i18n/config';
import {
	findPostByRouteSlug,
	getPostLocale,
	getPostRouteSlug,
	getPosts,
} from '~/utils/collection';
import { postOpenGraph } from '~/utils/openGraphImage';

export async function getStaticPaths() {
	const posts = await getPosts();
	const nonDefaultSet = new Set<string>(NON_DEFAULT_LOCALES);
	return posts
		.filter((post) => nonDefaultSet.has(getPostLocale(post)))
		.map((post) => ({
			params: {
				locale: getPostLocale(post) as NonDefaultLocale,
				slug: getPostRouteSlug(post),
			},
		}));
}

export const GET = async ({ params }: APIContext) => {
	const locale = params.locale as NonDefaultLocale | undefined;
	const post =
		params.slug && locale
			? await findPostByRouteSlug(params.slug, locale)
			: undefined;
	return new Response(
		await postOpenGraph({
			title: post?.data.title ?? '',
			description: post?.data.description,
			tags: post?.data.tags,
			locale: locale ?? 'en',
		}),
		{
			headers: { 'content-type': 'image/png' },
		},
	);
};
