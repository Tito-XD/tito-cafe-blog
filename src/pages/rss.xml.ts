import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { Site, SiteDescription, SiteTitle } from '~/config';
import { DEFAULT_LOCALE } from '~/i18n/config';
import {
	getPostHref,
	getPostLocale,
	getPosts,
	render,
} from '~/utils/collection';
import { articlePath } from '~/utils/rewind26Routes';

function feedHtml(html: string, article: URL) {
	// The playlist article already links to each player outside its iframe.
	return html
		.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
		.replace(
			/\s(src|href)="([^"]+)"/g,
			(_, attr, url) => ` ${attr}="${new URL(url, article).href}"`,
		);
}

export async function GET(context: APIContext) {
	const site = context.site ?? Site;
	const container = await AstroContainer.create();
	const posts = (await getPosts(false, 'desc')).filter(
		(post) => getPostLocale(post) === DEFAULT_LOCALE,
	);
	const items = await Promise.all(
		posts.map(async (post) => {
			const link = getPostHref(post);
			const article = new URL(link, site);
			// Render through Astro so Markdown images use the page's built assets.
			const { Content } = await render(post);
			let content = feedHtml(await container.renderToString(Content), article);
			if (link === articlePath(DEFAULT_LOCALE)) {
				content += `<p><a href="${article.href}">阅读完整图文</a></p>`;
			}
			return {
				title: post.data.title,
				pubDate: post.data.lastmod ?? post.data.date,
				description: post.data.description ?? '',
				link,
				content,
			};
		}),
	);

	return rss({
		title: SiteTitle,
		description: SiteDescription,
		site,
		items,
	});
}
