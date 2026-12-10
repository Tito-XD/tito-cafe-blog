import { type ToolLink, tools } from '~/data/tools';
import { type Locale, localizePath } from './config';

interface LocalizedToolCopy {
	title: string;
	description: string;
	tag?: string;
	subLinkLabels?: Record<string, string>;
}

const LOCALIZED_INTERNAL_TOOL_ROUTES = new Set<string>(['/tito-cursor']);

const TOOL_TRANSLATIONS: Record<string, Record<Locale, LocalizedToolCopy>> = {
	'https://titodex.pages.dev': {
		'zh-cn': {
			title: 'TitoDex',
			description: 'TitoDex App、网页图鉴与 1025 MV 拼贴。',
			tag: '宝可梦',
			subLinkLabels: {
				'https://titodex.pages.dev/pokedex': '全国图鉴',
				'https://titodex.pages.dev/151': '关都 151',
				'https://titodex.pages.dev/1025': '1025 MV 拼贴',
			},
		},
		'zh-tw': {
			title: 'TitoDex',
			description: 'TitoDex App、網頁圖鑑與 1025 MV 拼貼。',
			tag: '寶可夢',
			subLinkLabels: {
				'https://titodex.pages.dev/pokedex': '全國圖鑑',
				'https://titodex.pages.dev/151': '關都 151',
				'https://titodex.pages.dev/1025': '1025 MV 拼貼',
			},
		},
		en: {
			title: 'TitoDex',
			description: 'TitoDex app, web Pokédex, and 1025 MV collage.',
			tag: 'Pokémon',
			subLinkLabels: {
				'https://titodex.pages.dev/pokedex': 'National Dex',
				'https://titodex.pages.dev/151': 'Kanto 151',
				'https://titodex.pages.dev/1025': '1025 MV Collage',
			},
		},
		ja: {
			title: 'TitoDex',
			description: 'TitoDex アプリ、ウェブ図鑑、1025 MV コラージュ。',
			tag: 'ポケモン',
			subLinkLabels: {
				'https://titodex.pages.dev/pokedex': '全国図鑑',
				'https://titodex.pages.dev/151': 'カントー 151',
				'https://titodex.pages.dev/1025': '1025 MV コラージュ',
			},
		},
	},
	'https://crt.tito.cafe': {
		'zh-cn': {
			title: 'CRT 显像工坊',
			description: 'CRT、录像带、旧印刷效果，裁成壁纸比例，本地处理导出 PNG。',
			tag: '图片',
		},
		'zh-tw': {
			title: 'CRT 顯像工坊',
			description: 'CRT、錄影帶、舊印刷效果，裁成桌布比例，本地處理匯出 PNG。',
			tag: '圖片',
		},
		en: {
			title: 'CRT Studio',
			description:
				'CRT, VHS, and vintage print effects cropped to wallpaper ratios, processed locally as PNG.',
			tag: 'Image',
		},
		ja: {
			title: 'CRT 現像工房',
			description:
				'CRT・VHS・レトロ印刷風の加工と壁紙比率トリミング。ローカル処理で PNG 書き出し。',
			tag: '画像',
		},
	},
	'/markdown': {
		'zh-cn': {
			title: 'Markdown',
			description: '本地 Markdown 写作，导出 .md 或带素材的 .zip。',
			tag: '写作',
		},
		'zh-tw': {
			title: 'Markdown',
			description: '本地 Markdown 寫作，匯出 .md 或含素材的 .zip。',
			tag: '寫作',
		},
		en: {
			title: 'Markdown',
			description:
				'Local-first Markdown editor with .md and bundled .zip export.',
			tag: 'Writing',
		},
		ja: {
			title: 'Markdown',
			description:
				'ローカル完結の Markdown エディタ。.md や素材付き .zip で書き出し可能。',
			tag: '執筆',
		},
	},
	'/think': {
		'zh-cn': {
			title: 'Think',
			description: '本地优先的短文写作台，随手记一点碎片。',
			tag: '笔记',
			subLinkLabels: {
				'/thinks': '翻看写过的条目（Thinks）',
			},
		},
		'zh-tw': {
			title: 'Think',
			description: '本地優先的短文寫作台，隨手記一點碎片。',
			tag: '筆記',
			subLinkLabels: {
				'/thinks': '翻看寫過的條目（Thinks）',
			},
		},
		en: {
			title: 'Think',
			description:
				'Local-first scratchpad for jotting down quick thoughts and fragments.',
			tag: 'Notes',
			subLinkLabels: {
				'/thinks': 'Browse saved notes (Thinks)',
			},
		},
		ja: {
			title: 'Think',
			description: 'ローカル優先の短文メモ帳。思いついた断片をさっと記録。',
			tag: 'メモ',
			subLinkLabels: {
				'/thinks': '書いたメモを見る（Thinks）',
			},
		},
	},
	'/tito-cursor': {
		'zh-cn': {
			title: 'Tito 光标',
			description: '头头狼主题 Windows 鼠标指针下载与 SoftCursor 指引。',
			tag: '下载',
		},
		'zh-tw': {
			title: 'Tito 游標',
			description: '頭頭狼主題 Windows 滑鼠指標下載與 SoftCursor 指引。',
			tag: '下載',
		},
		en: {
			title: 'Tito Cursor',
			description:
				'Tito wolf-themed Windows mouse cursor pack and SoftCursor guide.',
			tag: 'Download',
		},
		ja: {
			title: 'Tito カーソル',
			description:
				'Tito オオカミテーマの Windows マウスカーソル配布と SoftCursor ガイド。',
			tag: '配布',
		},
	},
};

function resolveToolHref(href: string, locale: Locale): string {
	if (LOCALIZED_INTERNAL_TOOL_ROUTES.has(href)) {
		return localizePath(href, locale);
	}
	return href;
}

export function getLocalizedTools(locale: Locale): ToolLink[] {
	return tools.map((tool) => {
		const copy = TOOL_TRANSLATIONS[tool.href]?.[locale];
		return {
			...tool,
			href: resolveToolHref(tool.href, locale),
			title: copy?.title ?? tool.title,
			description: copy?.description ?? tool.description,
			tag: copy?.tag ?? tool.tag,
			subLinks: tool.subLinks?.map((sub) => ({
				href: resolveToolHref(sub.href, locale),
				label: copy?.subLinkLabels?.[sub.href] ?? sub.label,
			})),
		};
	});
}
