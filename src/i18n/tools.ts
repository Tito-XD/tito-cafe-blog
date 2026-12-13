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
	'https://crt.tito.cafe': {
		'zh-cn': {
			title: 'CRT 显像工坊',
			description: 'CRT、录像带与旧印刷质感，本地裁剪导出壁纸。',
			tag: '图片',
		},
		'zh-tw': {
			title: 'CRT 顯像工坊',
			description: 'CRT、錄影帶與舊印刷質感，本地裁切匯出桌布。',
			tag: '圖片',
		},
		en: {
			title: 'CRT Studio',
			description: 'CRT, VHS & vintage print textures cropped locally.',
			tag: 'Image',
		},
		ja: {
			title: 'CRT 現像工房',
			description: 'CRT・VHS・レトロ印刷風の質感加工と壁紙トリミング。',
			tag: '画像',
		},
	},
	'https://dex.tito.cafe': {
		'zh-cn': {
			title: 'TitoDex',
			description: '宝可梦网页图鉴、关都 151 测验与 1025 MV 拼贴。',
			tag: '宝可梦',
			subLinkLabels: {
				'https://dex.tito.cafe/pokedex': '全国图鉴',
				'https://dex.tito.cafe/151': '关都 151',
				'https://dex.tito.cafe/1025': '1025 MV 拼贴',
			},
		},
		'zh-tw': {
			title: 'TitoDex',
			description: '寶可夢網頁圖鑑、關都 151 測驗與 1025 MV 拼貼。',
			tag: '寶可夢',
			subLinkLabels: {
				'https://dex.tito.cafe/pokedex': '全國圖鑑',
				'https://dex.tito.cafe/151': '關都 151',
				'https://dex.tito.cafe/1025': '1025 MV 拼貼',
			},
		},
		en: {
			title: 'TitoDex',
			description: 'Web Pokédex, Kanto 151 quiz, and 1025 MV collage.',
			tag: 'Pokémon',
			subLinkLabels: {
				'https://dex.tito.cafe/pokedex': 'National Dex',
				'https://dex.tito.cafe/151': 'Kanto 151',
				'https://dex.tito.cafe/1025': '1025 MV Collage',
			},
		},
		ja: {
			title: 'TitoDex',
			description: 'ポケモンウェブ図鑑、カントー 151、1025 MV コラージュ。',
			tag: 'ポケモン',
			subLinkLabels: {
				'https://dex.tito.cafe/pokedex': '全国図鑑',
				'https://dex.tito.cafe/151': 'カントー 151',
				'https://dex.tito.cafe/1025': '1025 MV コラージュ',
			},
		},
	},
	'/tito-cursor': {
		'zh-cn': {
			title: 'Tito 光标',
			description: '头头狼主题 Windows 鼠标指针与颜色修复指引。',
			tag: '下载',
		},
		'zh-tw': {
			title: 'Tito 游標',
			description: '頭頭狼主題 Windows 滑鼠指標與顏色修復指引。',
			tag: '下載',
		},
		en: {
			title: 'Tito Cursor',
			description: 'Tito wolf Windows mouse cursor pack & SoftCursor guide.',
			tag: 'Download',
		},
		ja: {
			title: 'Tito カーソル',
			description: 'Tito オオカミの Windows マウスカーソル配布とガイド。',
			tag: '配布',
		},
	},
	'/markdown': {
		'zh-cn': {
			title: 'Markdown',
			description: '本地 Markdown 写作，导出 .md 或带图 .zip。',
			tag: '写作',
		},
		'zh-tw': {
			title: 'Markdown',
			description: '本地 Markdown 寫作，匯出 .md 或含圖 .zip。',
			tag: '寫作',
		},
		en: {
			title: 'Markdown',
			description: 'Local Markdown editor with .md and bundled .zip export.',
			tag: 'Writing',
		},
		ja: {
			title: 'Markdown',
			description: 'ローカル完結の Markdown エディタ。.md / .zip 書き出し。',
			tag: '執筆',
		},
	},
	'/think': {
		'zh-cn': {
			title: 'Think',
			description: '本地优先的短文写作台，随手记下一点碎片。',
			tag: '笔记',
			subLinkLabels: {
				'/thinks': '翻看写过的条目（Thinks）',
			},
		},
		'zh-tw': {
			title: 'Think',
			description: '本地優先的短文寫作台，隨手記下一點碎片。',
			tag: '筆記',
			subLinkLabels: {
				'/thinks': '翻看寫過的條目（Thinks）',
			},
		},
		en: {
			title: 'Think',
			description: 'Local-first scratchpad for quick notes and fragments.',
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
