export type ToolSubLink = {
	label: string;
	href: string;
};

export type ToolLink = {
	title: string;
	href: string;
	description: string;
	icon: string;
	tag?: string;
	externalHost?: string;
	featured?: boolean;
	subLinks?: ToolSubLink[];
};

export const tools: ToolLink[] = [
	{
		title: 'CRT 显像工坊',
		href: 'https://crt.tito.cafe',
		description: 'CRT、录像带与旧印刷质感，本地裁剪导出壁纸。',
		icon: 'ri:tv-2-line',
		tag: '图片',
		externalHost: 'crt.tito.cafe ↗',
		featured: true,
	},
	{
		title: 'TitoDex',
		href: 'https://dex.tito.cafe',
		description: '宝可梦网页图鉴、关都 151 测验与 1025 MV 拼贴。',
		icon: 'ri:book-open-line',
		tag: '宝可梦',
		externalHost: 'dex.tito.cafe ↗',
		featured: true,
		subLinks: [
			{ label: '全国图鉴', href: 'https://dex.tito.cafe/pokedex' },
			{ label: '关都 151', href: 'https://dex.tito.cafe/151' },
			{ label: '1025 MV 拼贴', href: 'https://dex.tito.cafe/1025' },
		],
	},
	{
		title: 'Tito 光标',
		href: '/tito-cursor',
		description: '头头狼主题 Windows 鼠标指针与颜色修复指引。',
		icon: 'ri:cursor-line',
		tag: '下载',
		featured: true,
	},
	{
		title: 'Markdown',
		href: '/markdown',
		description: '本地 Markdown 写作，导出 .md 或带图 .zip。',
		icon: 'ri:quill-pen-line',
		tag: '写作',
	},
	{
		title: 'Think',
		href: '/think',
		description: '本地优先的短文写作台，随手记下一点碎片。',
		icon: 'ri:sticky-note-line',
		tag: '笔记',
		subLinks: [{ label: '翻看写过的条目（Thinks）', href: '/thinks' }],
	},
];
