export type FriendGroup = 'neighbor' | 'guest';

export interface FriendLink {
	id?: string;
	avatar?: string;
	bio?: string;
	link?: string;
	/** 'neighbor' = 邻店（朋友互换）；'guest' = 客座（仅友链交换），默认 'neighbor' */
	group?: FriendGroup;
	/** 首页展示顺序（从小到大排列；未设置则不在首页默认展示） */
	homeOrder?: number;
}

// Edit this list only, the /friends and home pages will update automatically.
export const friends: FriendLink[] = [
	{
		id: 'Rachel',
		avatar: '/friends/rachel.svg',
		bio: 'Hi, would you like a cup of Rachel today?',
		link: 'https://rachelt.one/zh/',
		group: 'neighbor',
		homeOrder: 1,
	},
	{
		id: 'luarioujar',
		avatar: '/friends/luariouj.png',
		bio: 'a giant hybrid dragon',
		link: 'https://luariouj.art/',
		group: 'neighbor',
	},
	{
		id: 'Heuluck',
		avatar: '/friends/heuluck.webp',
		bio: '',
		link: 'https://heuluck.dev/',
		group: 'neighbor',
		homeOrder: 2,
	},
	{
		id: 'Wr',
		avatar: '/friends/wr.webp',
		bio: '',
		link: 'https://wrye.dev/',
		group: 'neighbor',
		homeOrder: 3,
	},
	{
		id: 'Frank uwu',
		avatar: '/friends/frank-uwu.webp',
		bio: '',
		link: 'https://frankuwu.link/',
		group: 'neighbor',
	},
	{
		id: '烤鱼',
		avatar: 'https://blog.grilledfish9.xyz/images/2.PNG',
		bio: '',
		link: 'https://blog.grilledfish9.xyz',
		group: 'neighbor',
	},
	{
		id: '早桔薄荷',
		avatar: '/friends/orange-mint.webp',
		bio: 'Speed of Light',
		link: 'https://orange-mint.com/',
		group: 'guest',
	},
	{
		id: 'QPomelo',
		avatar: '/friends/qpomelo.webp',
		bio: 'aka 柚子',
		link: 'https://qpomelo.dev',
		group: 'guest',
	},
];
