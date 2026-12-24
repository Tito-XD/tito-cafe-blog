import type { PostHideElements } from '~/content.config';

export const Site = 'https://tito.cafe';
export const SiteLanguage = 'zh-CN';
export const SiteTitle = "头头咖啡屋 / Tito's Cafe";
export const SiteDescription = '记录日常，写一些想到的东西';
export const FooterDescription = 'make 21 grams interesting.';
export const AdminName = 'Tito_XD';
export const PageSize = 15;

export const FontConfig = {
	latinFamily: 'Allo',
	latinPath: '/fonts/Allo-subset.woff2',
	readingLatinFamily: 'Newsreader',
	readingLatinRegularPath: '/fonts/Newsreader-Regular.woff2',
	readingLatinItalicPath: '/fonts/Newsreader-Italic.woff2',
	readingLatinSemiBoldPath: '/fonts/Newsreader-SemiBold.woff2',
	cjkSerifFamily: 'LXGW Neo ZhiSong',
	cjkHomeCorePath: '/fonts/lxgw-neo-zhisong/home-core.woff2',
	cjkSerifCssPath: '/fonts/lxgw-neo-zhisong/font-v2.css',
	uiCjkFamily: 'Clear Han Serif',
	uiCjkCorePath: '/fonts/clear-han-serif/ui-core.woff2',
	uiCjkCssPath: '/fonts/clear-han-serif/font.css',
	sansLatinFamily: 'Inter',
	sansLatinPath: '/fonts/Inter-Regular.woff2',
	sansCjkFamily: 'Noto Sans SC',
	sansCjkPath: '/fonts/NotoSansSC-Regular.otf',
	brandEnFamily: 'Tito Brand En',
	brandEnPath: '/fonts/tito-brand-en.woff',
	brandZhFamily: 'Tito Brand Zh',
	brandZhPath: '/fonts/tito-brand-zh.woff',
};

export const OpenGraphConfig = {
	version: '2',
	fontFamily: 'Noto Serif CJK',
	fontPath: 'src/assets/NotoSerifCJK-Medium.woff',
	uiFontFamily: FontConfig.sansCjkFamily,
	uiFontPath: 'public/fonts/NotoSansSC-Regular.otf',
	brandEnPath: 'public/fonts/tito-brand-en.woff',
	brandZhPath: 'public/fonts/tito-brand-zh.woff',
	heroArtPath: 'src/assets/tito_xd-winter-by-ateon.jpg',
	heroArtCredit: 'あておん',
	background: '#ebe5d8',
	surface: '#faf7f0',
	border: '#dcd3c2',
	text: '#24211d',
	muted: '#686156',
	accent: '#295b9e',
	leather: '#ad6f30',
	leatherInk: '#804d19',
	shadow: 'rgba(42, 35, 25, 0.10)',
};

export const SiteBrand = {
	variant: 'wordmark' as 'wordmark' | 'icon' | 'text',
	enText: "Tito's Cafe",
	zhText: '头头咖啡屋',
	icon: 'logo',
	widthClass: 'w-auto',
	heightClass: 'h-auto',
};

// socialPlatform => userName
export const Socials: Record<string, Record<string, string>> = {
	xiaohongshu: {
		url: 'https://www.xiaohongshu.com/user/profile/606528a100000000010092d3',
	},
	x: { url: 'https://x.com/Tito_XD2333' },
	weibo: { url: 'https://weibo.com/u/2100498774' },
	bilibili: { url: 'https://space.bilibili.com/5895560' },
	telegram: { url: 'https://t.me/@tito_xd' },
	rss: { url: '/rss.xml' },
};

// doc: https://giscus.app
// data-theme is auto changed between noborder_light / noborder_gray
export const GiscusConfig: Record<string, string> = {
	'data-repo': 'Tito-XD/tito-cafe-blog',
	'data-repo-id': 'R_kgDONhjiGA',
	'data-category': 'Announcements',
	'data-category-id': 'DIC_kwDONhjiGM4ClevO',
	'data-mapping': 'title',
	'data-strict': '0',
	'data-reactions-enabled': '1',
	'data-emit-metadata': '0',
	'data-input-position': 'top',
	'data-lang': 'zh-CN',
	'data-loading': 'lazy',
	crossorigin: 'anonymous',
	async: '',
};

export type HideElements =
	| PostHideElements
	| 'logo'
	| 'search'
	| 'themeToggler'
	| 'siteDescription'
	| 'footerDescription';

// Always hide elements from site
export const Hide: HideElements[] = [];
