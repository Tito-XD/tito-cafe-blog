import { Site } from '~/config';

export const LOCALES = ['zh-cn', 'zh-tw', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'zh-cn';

export const NON_DEFAULT_LOCALES = ['zh-tw', 'en', 'ja'] as const;
export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];

export const LOCALE_STORAGE_KEY = 'tito-cafe-locale';

export interface LocaleMeta {
	code: Locale;
	htmlLang: string;
	ogLocale: string;
	giscusLang: string;
	prefix: string;
	label: string;
	shortLabel: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
	'zh-cn': {
		code: 'zh-cn',
		htmlLang: 'zh-CN',
		ogLocale: 'zh_CN',
		giscusLang: 'zh-CN',
		prefix: '',
		label: '简体中文',
		shortLabel: '简',
	},
	'zh-tw': {
		code: 'zh-tw',
		htmlLang: 'zh-TW',
		ogLocale: 'zh_TW',
		giscusLang: 'zh-TW',
		prefix: '/zh-tw',
		label: '繁體中文',
		shortLabel: '繁',
	},
	en: {
		code: 'en',
		htmlLang: 'en',
		ogLocale: 'en_US',
		giscusLang: 'en',
		prefix: '/en',
		label: 'English',
		shortLabel: 'EN',
	},
	ja: {
		code: 'ja',
		htmlLang: 'ja',
		ogLocale: 'ja_JP',
		giscusLang: 'ja',
		prefix: '/ja',
		label: '日本語',
		shortLabel: '日',
	},
};

export interface AlternateLink {
	locale: Locale | 'x-default';
	hreflang: string;
	href: string;
}

export function isLocale(value: unknown): value is Locale {
	return (
		typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
	);
}

function splitPathSuffix(rawPath: string): { path: string; suffix: string } {
	const match = rawPath.match(/^([^?#]*)(.*)$/);
	return {
		path: match?.[1] ?? rawPath,
		suffix: match?.[2] ?? '',
	};
}

function normalizeLeadingSlash(path: string): string {
	if (!path) return '/';
	return path.startsWith('/') ? path : `/${path}`;
}

export function getLocaleFromPath(pathname: string): Locale {
	const { path } = splitPathSuffix(pathname);
	const normalized = normalizeLeadingSlash(path);
	const firstSegment = normalized.split('/')[1]?.toLowerCase() ?? '';
	if ((NON_DEFAULT_LOCALES as readonly string[]).includes(firstSegment)) {
		return firstSegment as Locale;
	}
	return DEFAULT_LOCALE;
}

export function stripLocalePrefix(pathname: string): string {
	const { path, suffix } = splitPathSuffix(pathname);
	const normalized = normalizeLeadingSlash(path);
	const segments = normalized.split('/');
	const firstSegment = segments[1]?.toLowerCase() ?? '';

	if (isLocale(firstSegment)) {
		const rest = segments.slice(2).join('/');
		const stripped = rest ? `/${rest}` : '/';
		return `${stripped}${suffix}`;
	}

	return `${normalized}${suffix}`;
}

export function localizePath(pathname: string, locale: Locale): string {
	if (
		!pathname ||
		pathname.startsWith('#') ||
		pathname.startsWith('//') ||
		/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(pathname)
	) {
		return pathname;
	}

	const { path, suffix } = splitPathSuffix(stripLocalePrefix(pathname));
	const cleanPath = normalizeLeadingSlash(path);
	const prefix = LOCALE_META[locale].prefix;

	if (!prefix) {
		return `${cleanPath}${suffix}`;
	}

	if (cleanPath === '/') {
		return `${prefix}${suffix}`;
	}

	return `${prefix}${cleanPath}${suffix}`;
}

export function getAlternateLinks(
	pathname: string,
	siteUrl: string = Site,
): AlternateLink[] {
	const { path } = splitPathSuffix(stripLocalePrefix(pathname));
	const cleanPath = normalizeLeadingSlash(path);

	const localeLinks: AlternateLink[] = LOCALES.map((locale) => ({
		locale,
		hreflang: LOCALE_META[locale].htmlLang,
		href: new URL(localizePath(cleanPath, locale), siteUrl).href,
	}));

	const defaultHref = new URL(localizePath(cleanPath, DEFAULT_LOCALE), siteUrl)
		.href;

	return [
		...localeLinks,
		{
			locale: 'x-default',
			hreflang: 'x-default',
			href: defaultHref,
		},
	];
}
