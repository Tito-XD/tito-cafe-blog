import type { APIRoute } from 'astro';

const robotsTxt = `
User-agent: *
Allow: /
Disallow: /ref
Disallow: /ref/
Disallow: /zh-tw/ref
Disallow: /zh-tw/ref/
Disallow: /en/ref
Disallow: /en/ref/
Disallow: /ja/ref
Disallow: /ja/ref/

Sitemap: ${new URL('sitemap-index.xml', import.meta.env.SITE).href}
`.trim();

export const GET: APIRoute = () => {
	return new Response(robotsTxt, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
};
