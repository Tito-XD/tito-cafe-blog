import { LOCALES, type Locale, localizePath } from '~/i18n/config';

export const rewindSocialImage = {
	src: '/rewind-demo/og-rewind-2026-window.jpg',
	width: 1200,
	height: 900,
	type: 'image/jpeg',
	alt: 'REWIND 2026 — 最大化自我 · Maximize Myself · 自分を最大化する',
};

export const articlePath = (locale: Locale) =>
	localizePath('/posts/REWIND-2026', locale);
export const filmPath = (locale: Locale) =>
	localizePath('/posts/REWIND-2026/all-the-parts-tito-plays', locale);
export const variants = (path: (locale: Locale) => string) =>
	Object.fromEntries(LOCALES.map((locale) => [locale, path(locale)]));
