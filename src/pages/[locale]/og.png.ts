import type { APIRoute } from 'astro';
import { NON_DEFAULT_LOCALES, type NonDefaultLocale } from '~/i18n/config';
import { siteOpenGraph } from '~/utils/openGraphImage';

export function getStaticPaths() {
	return NON_DEFAULT_LOCALES.map((locale) => ({
		params: { locale },
	}));
}

export const GET: APIRoute = async ({ params }) => {
	const locale = (params.locale as NonDefaultLocale | undefined) ?? 'en';
	return new Response(await siteOpenGraph(locale), {
		headers: { 'Content-Type': 'image/png' },
	});
};
