import type { APIContext } from 'astro';
import { DEFAULT_LOCALE } from '~/i18n/config';
import {
	findPostByRouteSlug,
	getPostLocale,
	getPostRouteSlug,
	getPosts,
} from '~/utils/collection';
import { postOpenGraph } from '~/utils/openGraphImage';

export async function getStaticPaths() {
	return (await getPosts())
		.filter((post) => getPostLocale(post) === DEFAULT_LOCALE)
		.map((post) => ({
			params: { slug: getPostRouteSlug(post) },
		}));
}

export const GET = async ({ params }: APIContext) => {
	const post = params.slug
		? await findPostByRouteSlug(params.slug, DEFAULT_LOCALE)
		: undefined;
	return new Response(
		await postOpenGraph({
			title: post?.data.title ?? '',
			description: post?.data.description,
			tags: post?.data.tags,
			locale: DEFAULT_LOCALE,
		}),
		{
			headers: { 'content-type': 'image/png' },
		},
	);
};
