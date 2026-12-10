import type { RefImageType, RefItem } from '~/data/ref';
import type { Locale } from './config';

type LocalizedRecord = Record<Locale, string>;

export interface RefMessages {
	title: string;
	description: string;
	thanks: string;
	paletteHeading: string;
	paletteHint: string;
	paletteExpand: string;
	paletteCollapse: string;
	filtersAriaLabel: string;
	filterSpeciesAria: string;
	filterOutfitAria: string;
	filterTypeAria: string;
	speciesLabel: string;
	outfitLabel: string;
	typeLabel: string;
	artistLabel: string;
	all: string;
	allArtistsOption: (count: number) => string;
	artistOption: (name: string, count: number) => string;
	reset: string;
	moreOutfits: (count: number) => string;
	moreOutfitsTemplate: string;
	collapseOutfits: string;
	totalStatus: (total: number) => string;
	filteredStatus: (matched: number, total: number) => string;
	totalStatusTemplate: string;
	filteredStatusTemplate: string;
	sectionCount: (count: number) => string;
	sectionCountUnit: string;
	primarySection: string;
	secondarySection: string;
	original: string;
	previewAria: (num: string, artist: string) => string;
	bgToggle: string;
	bgToggleTitle: string;
	closePreview: string;
	prevImage: string;
	nextImage: string;
	copied: string;
	emptyText: string;
	showAll: string;
	openFullOriginalTitle: string;
}

export const refMessages: Record<Locale, RefMessages> = {
	'zh-cn': {
		title: '设定参考',
		description: '角色设定与委托参考',
		thanks: '感谢您接受委托！',
		paletteHeading: '色板',
		paletteHint: '颜色仅为取色参考，支持自由发挥',
		paletteExpand: '展开',
		paletteCollapse: '收起',
		filtersAriaLabel: '筛选条件',
		filterSpeciesAria: '按物种筛选',
		filterOutfitAria: '按衣服筛选',
		filterTypeAria: '按画面类型筛选',
		speciesLabel: '物种',
		outfitLabel: '衣服',
		typeLabel: '类型',
		artistLabel: '画师',
		all: '全部',
		allArtistsOption: (count) => `全部（${count}）`,
		artistOption: (name, count) => `${name}（${count}）`,
		reset: '重置',
		moreOutfits: (count) => `+${count} 更多`,
		moreOutfitsTemplate: '+{n} 更多',
		collapseOutfits: '收起',
		totalStatus: (total) => `共 ${total} 张`,
		filteredStatus: (matched, total) => `${matched} / ${total} 张`,
		totalStatusTemplate: '共 {total} 张',
		filteredStatusTemplate: '{matched} / {total} 张',
		sectionCount: (count) => `${count} 张`,
		sectionCountUnit: '张',
		primarySection: '首要参考',
		secondarySection: '更多参考',
		original: '原图',
		previewAria: (num, artist) => `预览 #${num}（${artist}）`,
		bgToggle: '底色',
		bgToggleTitle: '切换画布底色',
		closePreview: '关闭预览',
		prevImage: '上一张',
		nextImage: '下一张',
		copied: '已复制',
		emptyText: '没有匹配的参考图',
		showAll: '显示全部',
		openFullOriginalTitle: '点击打开 R2 完整原图',
	},
	'zh-tw': {
		title: '設定參考',
		description: '角色設定與委託參考',
		thanks: '感謝您接受委託！',
		paletteHeading: '色板',
		paletteHint: '顏色僅為取色參考，支援自由發揮',
		paletteExpand: '展開',
		paletteCollapse: '收合',
		filtersAriaLabel: '篩選條件',
		filterSpeciesAria: '按物種篩選',
		filterOutfitAria: '按衣服篩選',
		filterTypeAria: '按畫面類型篩選',
		speciesLabel: '物種',
		outfitLabel: '衣服',
		typeLabel: '類型',
		artistLabel: '繪師',
		all: '全部',
		allArtistsOption: (count) => `全部（${count}）`,
		artistOption: (name, count) => `${name}（${count}）`,
		reset: '重設',
		moreOutfits: (count) => `+${count} 更多`,
		moreOutfitsTemplate: '+{n} 更多',
		collapseOutfits: '收合',
		totalStatus: (total) => `共 ${total} 張`,
		filteredStatus: (matched, total) => `${matched} / ${total} 張`,
		totalStatusTemplate: '共 {total} 張',
		filteredStatusTemplate: '{matched} / {total} 張',
		sectionCount: (count) => `${count} 張`,
		sectionCountUnit: '張',
		primarySection: '首要參考',
		secondarySection: '更多參考',
		original: '原圖',
		previewAria: (num, artist) => `預覽 #${num}（${artist}）`,
		bgToggle: '底色',
		bgToggleTitle: '切換畫布底色',
		closePreview: '關閉預覽',
		prevImage: '上一張',
		nextImage: '下一張',
		copied: '已複製',
		emptyText: '沒有符合的參考圖',
		showAll: '顯示全部',
		openFullOriginalTitle: '點擊開啟 R2 完整原圖',
	},
	en: {
		title: 'Character Reference',
		description: 'Character design sheets and commission references',
		thanks: 'Thank you for accepting my commission!',
		paletteHeading: 'Color Palette',
		paletteHint: 'Colors are for reference only — artistic freedom is welcome!',
		paletteExpand: 'Expand',
		paletteCollapse: 'Hide',
		filtersAriaLabel: 'Filters',
		filterSpeciesAria: 'Filter by species',
		filterOutfitAria: 'Filter by outfit',
		filterTypeAria: 'Filter by image type',
		speciesLabel: 'Species',
		outfitLabel: 'Outfit',
		typeLabel: 'Type',
		artistLabel: 'Artist',
		all: 'All',
		allArtistsOption: (count) => `All (${count})`,
		artistOption: (name, count) => `${name} (${count})`,
		reset: 'Reset',
		moreOutfits: (count) => `+${count} more`,
		moreOutfitsTemplate: '+{n} more',
		collapseOutfits: 'Collapse',
		totalStatus: (total) => `${total} ${total === 1 ? 'image' : 'images'}`,
		filteredStatus: (matched, total) => `${matched} / ${total}`,
		totalStatusTemplate: '{total} images',
		filteredStatusTemplate: '{matched} / {total}',
		sectionCount: (count) => `${count}`,
		sectionCountUnit: '',
		primarySection: 'Primary References',
		secondarySection: 'More References',
		original: 'Original',
		previewAria: (num, artist) => `Preview #${num} (${artist})`,
		bgToggle: 'Backdrop',
		bgToggleTitle: 'Toggle canvas backdrop',
		closePreview: 'Close preview',
		prevImage: 'Previous image',
		nextImage: 'Next image',
		copied: 'Copied',
		emptyText: 'No matching reference images',
		showAll: 'Show all',
		openFullOriginalTitle: 'Click to open full-resolution original',
	},
	ja: {
		title: 'キャラクター設定・資料',
		description: 'キャラクター設定・ご依頼用リファレンス',
		thanks: 'ご依頼をお引き受けいただきありがとうございます！',
		paletteHeading: 'カラーパレット',
		paletteHint: '色見本は目安です。雰囲気に合わせたアレンジも大歓迎です！',
		paletteExpand: '開く',
		paletteCollapse: '閉じる',
		filtersAriaLabel: '絞り込み条件',
		filterSpeciesAria: '種族で絞り込む',
		filterOutfitAria: '衣装で絞り込む',
		filterTypeAria: 'タイプで絞り込む',
		speciesLabel: '種族',
		outfitLabel: '衣装',
		typeLabel: 'タイプ',
		artistLabel: '絵師',
		all: 'すべて',
		allArtistsOption: (count) => `すべて（${count}）`,
		artistOption: (name, count) => `${name}（${count}）`,
		reset: 'リセット',
		moreOutfits: (count) => `+${count} もっと見る`,
		moreOutfitsTemplate: '+{n} もっと見る',
		collapseOutfits: '閉じる',
		totalStatus: (total) => `全 ${total} 枚`,
		filteredStatus: (matched, total) => `${matched} / ${total} 枚`,
		totalStatusTemplate: '全 {total} 枚',
		filteredStatusTemplate: '{matched} / {total} 枚',
		sectionCount: (count) => `${count} 枚`,
		sectionCountUnit: '枚',
		primarySection: 'メイン資料',
		secondarySection: 'その他の資料',
		original: '原寸',
		previewAria: (num, artist) => `#${num}（${artist}）をプレビュー`,
		bgToggle: '背景色',
		bgToggleTitle: 'キャンバスの背景色を切り替え',
		closePreview: 'プレビューを閉じる',
		prevImage: '前の画像',
		nextImage: '次の画像',
		copied: 'コピー済み',
		emptyText: '条件に一致する資料がありません',
		showAll: 'すべて表示',
		openFullOriginalTitle: 'クリックしてフル解像度の原寸画像を開く',
	},
};

export function getRefMessages(locale: Locale): RefMessages {
	return refMessages[locale];
}

export const SPECIES_DICT: Record<string, LocalizedRecord> = {
	狼: {
		'zh-cn': '狼',
		'zh-tw': '狼',
		en: 'Wolf',
		ja: 'オオカミ',
	},
	鬣狗: {
		'zh-cn': '鬣狗',
		'zh-tw': '鬣狗',
		en: 'Hyena',
		ja: 'ハイエナ',
	},
	'狼+鬣狗': {
		'zh-cn': '狼+鬣狗',
		'zh-tw': '狼+鬣狗',
		en: 'Wolf + Hyena',
		ja: 'オオカミ＋ハイエナ',
	},
};

export const IMAGE_TYPE_DICT: Record<RefImageType, LocalizedRecord> = {
	立绘: {
		'zh-cn': '立绘',
		'zh-tw': '立繪',
		en: 'Full Body',
		ja: '立ち絵',
	},
	组合页: {
		'zh-cn': '组合页',
		'zh-tw': '組合頁',
		en: 'Ref Sheet',
		ja: 'まとめシート',
	},
	插图: {
		'zh-cn': '插图',
		'zh-tw': '插圖',
		en: 'Illustration',
		ja: 'イラスト',
	},
	半身: {
		'zh-cn': '半身',
		'zh-tw': '半身',
		en: 'Half Body',
		ja: '半身',
	},
	小Q: {
		'zh-cn': '小Q',
		'zh-tw': '小Q',
		en: 'Chibi',
		ja: 'ちびキャラ',
	},
	头像: {
		'zh-cn': '头像',
		'zh-tw': '頭像',
		en: 'Icon',
		ja: 'アイコン',
	},
	小Q插: {
		'zh-cn': '小Q插',
		'zh-tw': '小Q插',
		en: 'Chibi Illus.',
		ja: 'ちびイラスト',
	},
	照片插图: {
		'zh-cn': '照片插图',
		'zh-tw': '照片插圖',
		en: 'Photo Overpaint',
		ja: '写真合成イラスト',
	},
	签绘: {
		'zh-cn': '签绘',
		'zh-tw': '簽繪',
		en: 'Sketch',
		ja: '色紙・サイン',
	},
};

export const OUTFIT_TAG_DICT: Record<string, LocalizedRecord> = {
	夹克衬衫: {
		'zh-cn': '夹克衬衫',
		'zh-tw': '夾克襯衫',
		en: 'Jacket & Shirt',
		ja: 'ジャケット＆シャツ',
	},
	冒险家: {
		'zh-cn': '冒险家',
		'zh-tw': '冒險家',
		en: 'Adventurer',
		ja: '冒険家',
	},
	咖啡师: {
		'zh-cn': '咖啡师',
		'zh-tw': '咖啡師',
		en: 'Barista',
		ja: 'バリスタ',
	},
	美高: {
		'zh-cn': '美高',
		'zh-tw': '美高',
		en: 'Varsity',
		ja: 'スクール系',
	},
	训练家: {
		'zh-cn': '训练家',
		'zh-tw': '訓練家',
		en: 'Trainer',
		ja: 'トレーナー',
	},
	无服饰: {
		'zh-cn': '无服饰',
		'zh-tw': '無服飾',
		en: 'No Outfit',
		ja: '衣装なし',
	},
	深蓝帽衫: {
		'zh-cn': '深蓝帽衫',
		'zh-tw': '深藍帽T',
		en: 'Navy Hoodie',
		ja: '紺パーカー',
	},
	校服: {
		'zh-cn': '校服',
		'zh-tw': '校服',
		en: 'School Uniform',
		ja: '制服',
	},
	锚点色渐变: {
		'zh-cn': '锚点色渐变',
		'zh-tw': '錨點色漸層',
		en: 'Color-Anchor Gradient',
		ja: 'グラデーション配色',
	},
	外套: {
		'zh-cn': '外套',
		'zh-tw': '外套',
		en: 'Coat',
		ja: 'アウター',
	},
	常规服上下反色: {
		'zh-cn': '常规服上下反色',
		'zh-tw': '常規服上下反色',
		en: 'Inverted Default Outfit',
		ja: '通常服（上下配色反転）',
	},
	白色背心: {
		'zh-cn': '白色背心',
		'zh-tw': '白色背心',
		en: 'White Tank Top',
		ja: '白タンクトップ',
	},
	卫衣: {
		'zh-cn': '卫衣',
		'zh-tw': '衛衣',
		en: 'Sweatshirt',
		ja: 'スウェット',
	},
	夏日衬衫: {
		'zh-cn': '夏日衬衫',
		'zh-tw': '夏日襯衫',
		en: 'Summer Shirt',
		ja: '夏シャツ',
	},
	背心: {
		'zh-cn': '背心',
		'zh-tw': '背心',
		en: 'Tank Top',
		ja: 'タンクトップ',
	},
	常规衬衫: {
		'zh-cn': '常规衬衫',
		'zh-tw': '常規襯衫',
		en: 'Default Shirt',
		ja: '通常シャツ',
	},
	衬衫: {
		'zh-cn': '衬衫',
		'zh-tw': '襯衫',
		en: 'Shirt',
		ja: 'シャツ',
	},
	狼头: {
		'zh-cn': '狼头',
		'zh-tw': '狼頭',
		en: 'Wolf Head',
		ja: 'オオカミ頭部',
	},
	黑白签绘: {
		'zh-cn': '黑白签绘',
		'zh-tw': '黑白簽繪',
		en: 'B&W Sketch',
		ja: 'モノクロスケッチ',
	},
	拟人设: {
		'zh-cn': '拟人设',
		'zh-tw': '擬人設',
		en: 'Human AU',
		ja: '擬人化',
	},
	头像: {
		'zh-cn': '头像',
		'zh-tw': '頭像',
		en: 'Icon',
		ja: 'アイコン',
	},
	睡衣: {
		'zh-cn': '睡衣',
		'zh-tw': '睡衣',
		en: 'Pajamas',
		ja: 'パジャマ',
	},
};

export const OUTFIT_DISPLAY_DICT: Record<string, LocalizedRecord> = {
	常规夹克衬衫: {
		'zh-cn': '常规夹克衬衫',
		'zh-tw': '常規夾克襯衫',
		en: 'Default Jacket & Shirt',
		ja: '通常ジャケット＆シャツ',
	},
	咖啡师: OUTFIT_TAG_DICT.咖啡师,
	'常规夹克衬衫、外套、咖啡师': {
		'zh-cn': '常规夹克衬衫、外套、咖啡师',
		'zh-tw': '常規夾克襯衫、外套、咖啡師',
		en: 'Default Jacket & Shirt, Coat, Barista',
		ja: '通常ジャケット＆シャツ、アウター、バリスタ',
	},
	'狼冒险家、狼夹克衬衫、鬣狗训练家': {
		'zh-cn': '狼冒险家、狼夹克衬衫、鬣狗训练家',
		'zh-tw': '狼冒險家、狼夾克襯衫、鬣狗訓練家',
		en: 'Wolf Adventurer, Wolf Jacket & Shirt, Hyena Trainer',
		ja: 'オオカミ冒険家、オオカミジャケット＆シャツ、ハイエナトレーナー',
	},
	常规服上下反色: OUTFIT_TAG_DICT.常规服上下反色,
	冒险家: OUTFIT_TAG_DICT.冒险家,
	鬣狗白色背心: {
		'zh-cn': '鬣狗白色背心',
		'zh-tw': '鬣狗白色背心',
		en: 'Hyena White Tank Top',
		ja: 'ハイエナ白タンクトップ',
	},
	鬣狗冒险家: {
		'zh-cn': '鬣狗冒险家',
		'zh-tw': '鬣狗冒險家',
		en: 'Hyena Adventurer',
		ja: 'ハイエナ冒険家',
	},
	狼咖啡师: {
		'zh-cn': '狼咖啡师',
		'zh-tw': '狼咖啡師',
		en: 'Wolf Barista',
		ja: 'オオカミバリスタ',
	},
	鬣狗训练家: {
		'zh-cn': '鬣狗训练家',
		'zh-tw': '鬣狗訓練家',
		en: 'Hyena Trainer',
		ja: 'ハイエナトレーナー',
	},
	鬣狗常规夹克衬衫: {
		'zh-cn': '鬣狗常规夹克衬衫',
		'zh-tw': '鬣狗常規夾克襯衫',
		en: 'Hyena Default Jacket & Shirt',
		ja: 'ハイエナ通常ジャケット＆シャツ',
	},
	'狼夹克衬衫、狼咖啡师': {
		'zh-cn': '狼夹克衬衫、狼咖啡师',
		'zh-tw': '狼夾克襯衫、狼咖啡師',
		en: 'Wolf Jacket & Shirt, Wolf Barista',
		ja: 'オオカミジャケット＆シャツ、オオカミバリスタ',
	},
	'鬣狗卫衣、狼冒险家': {
		'zh-cn': '鬣狗卫衣、狼冒险家',
		'zh-tw': '鬣狗衛衣、狼冒險家',
		en: 'Hyena Sweatshirt, Wolf Adventurer',
		ja: 'ハイエナスウェット、オオカミ冒険家',
	},
	狼冒险家: {
		'zh-cn': '狼冒险家',
		'zh-tw': '狼冒險家',
		en: 'Wolf Adventurer',
		ja: 'オオカミ冒険家',
	},
	'美高、常规夹克衬衫': {
		'zh-cn': '美高、常规夹克衬衫',
		'zh-tw': '美高、常規夾克襯衫',
		en: 'Varsity, Default Jacket & Shirt',
		ja: 'スクール系、通常ジャケット＆シャツ',
	},
	常规衬衫夹克: {
		'zh-cn': '常规衬衫夹克',
		'zh-tw': '常規襯衫夾克',
		en: 'Default Shirt & Jacket',
		ja: '通常シャツ＆ジャケット',
	},
	美高: OUTFIT_TAG_DICT.美高,
	夹克衬衫: OUTFIT_TAG_DICT.夹克衬衫,
	'鬣狗夹克衬衫、狼深蓝帽衫': {
		'zh-cn': '鬣狗夹克衬衫、狼深蓝帽衫',
		'zh-tw': '鬣狗夾克襯衫、狼深藍帽T',
		en: 'Hyena Jacket & Shirt, Wolf Navy Hoodie',
		ja: 'ハイエナジャケット＆シャツ、オオカミ紺パーカー',
	},
	狼夏日衬衫: {
		'zh-cn': '狼夏日衬衫',
		'zh-tw': '狼夏日襯衫',
		en: 'Wolf Summer Shirt',
		ja: 'オオカミ夏シャツ',
	},
	锚点色渐变: OUTFIT_TAG_DICT.锚点色渐变,
	训练家: OUTFIT_TAG_DICT.训练家,
	无服饰: OUTFIT_TAG_DICT.无服饰,
	深蓝帽衫: OUTFIT_TAG_DICT.深蓝帽衫,
	'鬣狗夹克衬衫、冒险家': {
		'zh-cn': '鬣狗夹克衬衫、冒险家',
		'zh-tw': '鬣狗夾克襯衫、冒險家',
		en: 'Hyena Jacket & Shirt, Adventurer',
		ja: 'ハイエナジャケット＆シャツ、冒険家',
	},
	'背心、咖啡师': {
		'zh-cn': '背心、咖啡师',
		'zh-tw': '背心、咖啡師',
		en: 'Tank Top, Barista',
		ja: 'タンクトップ、バリスタ',
	},
	常规衬衫: OUTFIT_TAG_DICT.常规衬衫,
	衬衫: OUTFIT_TAG_DICT.衬衫,
	校服: OUTFIT_TAG_DICT.校服,
	'夹克衬衫、狼头': {
		'zh-cn': '夹克衬衫、狼头',
		'zh-tw': '夾克襯衫、狼頭',
		en: 'Jacket & Shirt, Wolf Head',
		ja: 'ジャケット＆シャツ、オオカミ頭部',
	},
	黑白签绘: OUTFIT_TAG_DICT.黑白签绘,
	拟人设: OUTFIT_TAG_DICT.拟人设,
	头像: OUTFIT_TAG_DICT.头像,
	睡衣: OUTFIT_TAG_DICT.睡衣,
};

export const PALETTE_LABEL_DICT: Record<string, LocalizedRecord> = {
	毛色: {
		'zh-cn': '毛色',
		'zh-tw': '毛色',
		en: 'Fur',
		ja: '毛色',
	},
	尾巴浅色底: {
		'zh-cn': '尾巴浅色底',
		'zh-tw': '尾巴淺色底',
		en: 'Tail Base (Light)',
		ja: '尻尾の淡色ベース',
	},
	眼睛: {
		'zh-cn': '眼睛',
		'zh-tw': '眼睛',
		en: 'Eyes',
		ja: '瞳',
	},
	口腔: {
		'zh-cn': '口腔',
		'zh-tw': '口腔',
		en: 'Inner Mouth',
		ja: '口内',
	},
	舌头偏粉: {
		'zh-cn': '舌头偏粉',
		'zh-tw': '舌頭偏粉',
		en: 'Tongue (Pinkish)',
		ja: '舌（ピンク寄り）',
	},
	蓝: {
		'zh-cn': '蓝',
		'zh-tw': '藍',
		en: 'Blue',
		ja: '青',
	},
	偏紫: {
		'zh-cn': '偏紫',
		'zh-tw': '偏紫',
		en: 'Purplish',
		ja: '紫寄り',
	},
	鲑粉: {
		'zh-cn': '鲑粉',
		'zh-tw': '鮭粉',
		en: 'Salmon Pink',
		ja: 'サーモンピンク',
	},
	奶油: {
		'zh-cn': '奶油',
		'zh-tw': '奶油',
		en: 'Cream',
		ja: 'クリーム',
	},
	浅粉: {
		'zh-cn': '浅粉',
		'zh-tw': '淺粉',
		en: 'Soft Pink',
		ja: '淡ピンク',
	},
	深灰斑点: {
		'zh-cn': '深灰斑点',
		'zh-tw': '深灰斑點',
		en: 'Dark Grey Spots',
		ja: '濃灰の斑点',
	},
	浅灰尾底: {
		'zh-cn': '浅灰尾底',
		'zh-tw': '淺灰尾底',
		en: 'Tail Base (Light Grey)',
		ja: '薄灰の尻尾ベース',
	},
	蜜桃: {
		'zh-cn': '蜜桃',
		'zh-tw': '蜜桃',
		en: 'Peach',
		ja: 'ピーチ',
	},
};

export const PALETTE_PART_DICT: Record<string, LocalizedRecord> = {
	挑染: {
		'zh-cn': '挑染',
		'zh-tw': '挑染',
		en: 'Highlights',
		ja: 'メッシュ',
	},
	肉垫: {
		'zh-cn': '肉垫',
		'zh-tw': '肉墊',
		en: 'Paw Pads',
		ja: '肉球',
	},
	耳内: {
		'zh-cn': '耳内',
		'zh-tw': '耳內',
		en: 'Inner Ear',
		ja: '耳の内側',
	},
};

export const PALETTE_NOTE_DICT: Record<string, LocalizedRecord> = {
	补自狼: {
		'zh-cn': '补自狼',
		'zh-tw': '補自狼',
		en: 'From Wolf ref',
		ja: 'オオカミ設定より',
	},
};

export function translateSpecies(species: string, locale: Locale): string {
	return SPECIES_DICT[species]?.[locale] ?? species;
}

export function translateImageType(
	type: RefImageType | string,
	locale: Locale,
): string {
	return IMAGE_TYPE_DICT[type as RefImageType]?.[locale] ?? type;
}

export function translateOutfitTag(tag: string, locale: Locale): string {
	return OUTFIT_TAG_DICT[tag]?.[locale] ?? tag;
}

export function translateOutfitDisplay(
	display: string,
	locale: Locale,
): string {
	const direct = OUTFIT_DISPLAY_DICT[display]?.[locale];
	if (direct) return direct;

	if (display.includes('、')) {
		const sep = locale === 'en' ? ', ' : '、';
		return display
			.split('、')
			.map(
				(part) =>
					OUTFIT_DISPLAY_DICT[part]?.[locale] ??
					OUTFIT_TAG_DICT[part]?.[locale] ??
					part,
			)
			.join(sep);
	}

	return OUTFIT_TAG_DICT[display]?.[locale] ?? display;
}

export function translatePaletteLabel(label: string, locale: Locale): string {
	return PALETTE_LABEL_DICT[label]?.[locale] ?? label;
}

export function translatePalettePart(part: string, locale: Locale): string {
	return PALETTE_PART_DICT[part]?.[locale] ?? part;
}

export function translatePaletteNote(note: string, locale: Locale): string {
	return PALETTE_NOTE_DICT[note]?.[locale] ?? note;
}

export function formatRefCardSummary(
	item: Pick<RefItem, 'speciesDisplay' | 'outfitDisplay' | 'imageType'>,
	locale: Locale,
): string {
	return `${translateSpecies(item.speciesDisplay, locale)} · ${translateOutfitDisplay(item.outfitDisplay, locale)} · ${translateImageType(item.imageType, locale)}`;
}
