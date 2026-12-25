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
		icon: 'pokeball',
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
];
