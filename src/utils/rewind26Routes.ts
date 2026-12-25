import { LOCALES, type Locale, localizePath } from '~/i18n/config';

export const articlePath = (locale: Locale) =>
	localizePath('/posts/REWIND-2026', locale);
export const filmPath = (locale: Locale) =>
	localizePath('/posts/REWIND-2026/all-the-parts-tito-plays', locale);
export const variants = (path: (locale: Locale) => string) =>
	Object.fromEntries(LOCALES.map((locale) => [locale, path(locale)]));
