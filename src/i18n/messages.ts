import type { Locale } from './config';

export interface SiteMessages {
	site: {
		title: string;
		description: string;
		brandEn: string;
		brandLocal: string;
		homeAriaLabel: string;
		homeShort: string;
		skipToContent: string;
	};
	nav: {
		ariaLabel: string;
		blog: string;
		touls: string;
		friends: string;
		about: string;
		search: string;
		searchAriaLabel: string;
		languageSwitcherLabel: string;
	};
	theme: {
		lightTitle: string;
		lightAriaLabel: string;
		darkTitle: string;
		darkAriaLabel: string;
	};
	backToTop: {
		label: string;
	};
	footer: {
		copyrightName: string;
		rss: string;
		feedbackTrigger: string;
		colophon: {
			prefix: string;
			cjkFontName: string;
			cjkLicense: string;
			separator: string;
			uiCjkFontName: string;
			readingLatinFontName: string;
			conjunction: string;
			latinFontName: string;
			oflLicense: string;
		};
	};
	feedback: {
		title: string;
		closeAriaLabel: string;
		messageLabel: string;
		nicknameLabel: string;
		optional: string;
		submit: string;
		sending: string;
		sent: string;
		failed: string;
	};
	home: {
		greeting: {
			headingLine1: string;
			headingLine2: string;
			intro: string;
			snowLine: string;
			rewindLine: string;
			signoff: string;
		};
		heroArtAlt: string;
		heroCreditPrefix: string;
		sections: {
			posts: string;
			touls: string;
			neighbors: string;
		};
		allPosts: (count: number) => string;
		allTools: (count: number) => string;
		moreNeighbors: string;
	};
	blog: {
		title: string;
		description: string;
		otherYear: string;
		filterByTagAria: string;
		totalCount: (count: number) => string;
		tagCount: (tag: string, count: number) => string;
		yearCount: (count: number) => string;
		yearCountUnit: string;
		totalCountTemplate: string;
		tagCountTemplate: string;
	};
	post: {
		minutes: (count: number) => string;
		annualBadge: string;
		sourceLangBadge: string;
		backToPosts: string;
		updatedPrefix: string;
		formatUpdated: (dateText: string) => string;
		tagsAriaLabel: string;
		readNext: string;
		untranslatedNotice: string;
		untranslatedViewOriginal: string;
	};
	touls: {
		title: string;
		description: string;
		listAriaLabel: string;
	};
	friends: {
		title: string;
		description: string;
		neighborsGroup: string;
		guestsGroup: string;
		empty: string;
	};
	about: {
		title: string;
		description: string;
		bio: readonly string[];
		illustrationAlt: string;
		illustrationCredit: string;
		branchesHeading: string;
		socials: {
			xiaohongshu: string;
			x: string;
			weibo: string;
			bilibili: string;
			telegram: string;
			rss: string;
		};
	};
	search: {
		title: string;
		description: string;
	};
	titoCursor: {
		title: string;
		description: string;
		leadLine1: string;
		leadLine2: string;
		downloadZip: string;
		downloadExe: string;
		downloadSoftCursor: string;
		previewAriaLabel: string;
		previewAlt: string;
		installHeading: string;
		installSteps: readonly { title: string; body: string }[];
		softCursorHeading: string;
		softCursorTextBefore: string;
		softCursorTextStrong: string;
		softCursorTextAfter: string;
		softCursorSteps: readonly string[];
	};
}

export const messages: Record<Locale, SiteMessages> = {
	'zh-cn': {
		site: {
			title: "头头咖啡屋 / Tito's Cafe",
			description: '记录日常，写一些想到的东西',
			brandEn: "Tito's Cafe",
			brandLocal: '头头咖啡屋',
			homeAriaLabel: "头头咖啡屋 / Tito's Cafe 首页",
			homeShort: '首页',
			skipToContent: '跳到正文',
		},
		nav: {
			ariaLabel: '主导航',
			blog: '文章',
			touls: 'Touls',
			friends: '邻座',
			about: '关于',
			search: '搜索',
			searchAriaLabel: '搜索文章',
			languageSwitcherLabel: '切换语言',
		},
		theme: {
			lightTitle: '开灯',
			lightAriaLabel: '开灯（切换到浅色模式）',
			darkTitle: '关灯',
			darkAriaLabel: '关灯（切换到深色模式）',
		},
		backToTop: {
			label: '回到顶部',
		},
		footer: {
			copyrightName: "头头咖啡屋 / Tito's Cafe",
			rss: 'RSS',
			feedbackTrigger: '说点什么',
			colophon: {
				prefix: '字体使用 ',
				cjkFontName: '霞鹜新致宋',
				cjkLicense: '（IPA 1.0）',
				separator: '、',
				uiCjkFontName: '屏显臻宋',
				readingLatinFontName: 'Newsreader',
				conjunction: ' 与 ',
				latinFontName: 'Allo',
				oflLicense: '（SIL OFL 1.1）',
			},
		},
		feedback: {
			title: '说点什么',
			closeAriaLabel: '关闭',
			messageLabel: '内容',
			nicknameLabel: '称呼',
			optional: '选填',
			submit: '发送',
			sending: '发送中…',
			sent: '已发送。',
			failed: '发送失败，请稍后重试。',
		},
		home: {
			greeting: {
				headingLine1: '入冬啦，',
				headingLine2: '有没有下雪呀～',
				intro: '我是 Tito_XD，本店的店长，也可以叫我头头。',
				snowLine: '推开门是一片茫茫雪景的话，也许就会想像这样躺平一下？',
				rewindLine: '今年的 REWIND 在筹备啦。',
				signoff: '欢迎入冬，请开心。',
			},
			heroArtAlt:
				'头头冬日插图：戴暖棕色围巾的蓝发灰狼躺在雪地里，周围飘着雪花与星光（by あておん）',
			heroCreditPrefix: 'by',
			sections: {
				posts: '文章',
				touls: 'Touls',
				neighbors: '邻座',
			},
			allPosts: (count) => `全部 ${count} 篇文章 →`,
			allTools: (count) => `全部 ${count} 个小工具 →`,
			moreNeighbors: '更多邻店与客座 →',
		},
		blog: {
			title: '文章',
			description: '全部文章归档与标签筛选',
			otherYear: '其他',
			filterByTagAria: '按标签筛选',
			totalCount: (count) => `共 ${count} 篇`,
			tagCount: (tag, count) => `「${tag}」 · ${count} 篇`,
			yearCount: (count) => `${count} 篇`,
			yearCountUnit: '篇',
			totalCountTemplate: '共 {n} 篇',
			tagCountTemplate: '「{tag}」 · {n} 篇',
		},
		post: {
			minutes: (count) => `${count} 分钟`,
			annualBadge: '年度',
			sourceLangBadge: 'ZH',
			backToPosts: '← 全部文章',
			updatedPrefix: '更新于',
			formatUpdated: (dateText) => `（更新于 ${dateText}）`,
			tagsAriaLabel: '文章标签',
			readNext: '接着看',
			untranslatedNotice: '',
			untranslatedViewOriginal: '查看原文',
		},
		touls: {
			title: 'Touls',
			description: '店长写来自用的小工具。',
			listAriaLabel: '小工具列表',
		},
		friends: {
			title: '邻座',
			description: '邻店朋友们与客座友链',
			neighborsGroup: '邻店',
			guestsGroup: '客座',
			empty: '暂空',
		},
		about: {
			title: '关于',
			description: '关于头头咖啡屋与店长 Tito_XD',
			bio: [
				'我是 Tito_XD，本店的店长，也可以叫我头头。',
				'nameless nobody but still exploring this world.',
				'want to make 21 grams interesting.',
				'lives in Hubei, Wuhan and working as marketing, website operator.',
			],
			illustrationAlt: 'Tito_XD 散步立绘 by Frank uwu',
			illustrationCredit: '立绘',
			branchesHeading: '分店',
			socials: {
				xiaohongshu: '小红书',
				x: 'X / Twitter',
				weibo: '微博',
				bilibili: 'bilibili',
				telegram: 'Telegram',
				rss: 'RSS 订阅',
			},
		},
		search: {
			title: '搜索',
			description: '搜索头头咖啡屋的文章',
		},
		titoCursor: {
			title: 'Tito 光标',
			description:
				'头头狼主题 Windows 鼠标指针。预览、下载与颜色变浅修复指引。',
			leadLine1: '头头狼主题 Windows 鼠标指针，覆盖常用系统指针状态。',
			leadLine2: '下载安装后即可使用，欢迎扩散分享！',
			downloadZip: '下载 ZIP',
			downloadExe: '下载 EXE',
			downloadSoftCursor: '下载 SoftCursor',
			previewAriaLabel: '全套指针预览',
			previewAlt: 'Tito 光标全套预览',
			installHeading: '安装方法',
			installSteps: [
				{
					title: 'ZIP 压缩包',
					body: '解压后右键 install.inf，选择「安装」。',
				},
				{
					title: 'EXE 安装包',
					body: '双击 Tito-Cursor.exe，按提示完成安装。',
				},
				{
					title: '启用主题',
					body: '设置 → 个性化 → 主题 → 鼠标指针样式 → 选择 Tito 方案。',
				},
			],
			softCursorHeading: '指针颜色变浅？',
			softCursorTextBefore:
				'部分电脑在独显、HDR 或游戏中，自定义指针可能变淡、泛白。可下载 SoftCursor，将渲染方式改为 ',
			softCursorTextStrong: 'Software cursor',
			softCursorTextAfter: '（软件渲染）以恢复正常颜色。',
			softCursorSteps: [
				'解压 SoftCursor-1.0.zip，运行其中的 SoftCursor。',
				'在界面中选择 Software cursor（软件渲染），立即生效，无需常驻后台。',
				'若要恢复硬件渲染，再次运行并选择 Hardware cursor。',
			],
		},
	},
	'zh-tw': {
		site: {
			title: "頭頭咖啡屋 / Tito's Cafe",
			description: '記錄日常，寫一些想到的東西',
			brandEn: "Tito's Cafe",
			brandLocal: '',
			homeAriaLabel: "頭頭咖啡屋 / Tito's Cafe 首頁",
			homeShort: '首頁',
			skipToContent: '跳到正文',
		},
		nav: {
			ariaLabel: '主導覽',
			blog: '文章',
			touls: 'Touls',
			friends: '鄰座',
			about: '關於',
			search: '搜尋',
			searchAriaLabel: '搜尋文章',
			languageSwitcherLabel: '切換語言',
		},
		theme: {
			lightTitle: '開燈',
			lightAriaLabel: '開燈（切換到淺色模式）',
			darkTitle: '關燈',
			darkAriaLabel: '關燈（切換到深色模式）',
		},
		backToTop: {
			label: '回到頂部',
		},
		footer: {
			copyrightName: "頭頭咖啡屋 / Tito's Cafe",
			rss: 'RSS',
			feedbackTrigger: '說點什麼',
			colophon: {
				prefix: '字體使用 ',
				cjkFontName: '霞鶩新致宋',
				cjkLicense: '（IPA 1.0）',
				separator: '、',
				uiCjkFontName: '屏顯臻宋',
				readingLatinFontName: 'Newsreader',
				conjunction: ' 與 ',
				latinFontName: 'Allo',
				oflLicense: '（SIL OFL 1.1）',
			},
		},
		feedback: {
			title: '說點什麼',
			closeAriaLabel: '關閉',
			messageLabel: '內容',
			nicknameLabel: '稱呼',
			optional: '選填',
			submit: '傳送',
			sending: '傳送中…',
			sent: '已傳送。',
			failed: '傳送失敗，請稍後重試。',
		},
		home: {
			greeting: {
				headingLine1: '入冬啦，',
				headingLine2: '有沒有下雪呀～',
				intro: '我是 Tito_XD，本店的店長，也可以叫我頭頭。',
				snowLine: '推開門是一片茫茫雪景的話，也許就會想像這樣躺平一下？',
				rewindLine: '今年的 REWIND 在籌備啦。',
				signoff: '歡迎入冬，請開心。',
			},
			heroArtAlt:
				'頭頭冬日插圖：戴暖棕色圍巾的藍髮灰狼躺在雪地裡，周圍飄著雪花與星光（by あておん）',
			heroCreditPrefix: 'by',
			sections: {
				posts: '文章',
				touls: 'Touls',
				neighbors: '鄰座',
			},
			allPosts: (count) => `全部 ${count} 篇文章 →`,
			allTools: (count) => `全部 ${count} 個小工具 →`,
			moreNeighbors: '更多鄰店與客座 →',
		},
		blog: {
			title: '文章',
			description: '全部文章歸檔與標籤篩選',
			otherYear: '其他',
			filterByTagAria: '按標籤篩選',
			totalCount: (count) => `共 ${count} 篇`,
			tagCount: (tag, count) => `「${tag}」 · ${count} 篇`,
			yearCount: (count) => `${count} 篇`,
			yearCountUnit: '篇',
			totalCountTemplate: '共 {n} 篇',
			tagCountTemplate: '「{tag}」 · {n} 篇',
		},
		post: {
			minutes: (count) => `${count} 分鐘`,
			annualBadge: '年度',
			sourceLangBadge: 'ZH',
			backToPosts: '← 全部文章',
			updatedPrefix: '更新於',
			formatUpdated: (dateText) => `（更新於 ${dateText}）`,
			tagsAriaLabel: '文章標籤',
			readNext: '接著看',
			untranslatedNotice: '本文目前僅提供簡體中文原文。',
			untranslatedViewOriginal: '前往簡體原文頁',
		},
		touls: {
			title: 'Touls',
			description: '店長寫來自用的小工具。',
			listAriaLabel: '小工具列表',
		},
		friends: {
			title: '鄰座',
			description: '鄰店朋友們與客座友鏈',
			neighborsGroup: '鄰店',
			guestsGroup: '客座',
			empty: '暫空',
		},
		about: {
			title: '關於',
			description: '關於頭頭咖啡屋與店長 Tito_XD',
			bio: [
				'我是 Tito_XD，本店的店長，也可以叫我頭頭。',
				'nameless nobody but still exploring this world.',
				'want to make 21 grams interesting.',
				'lives in Hubei, Wuhan and working as marketing, website operator.',
			],
			illustrationAlt: 'Tito_XD 散步立繪 by Frank uwu',
			illustrationCredit: '立繪',
			branchesHeading: '分店',
			socials: {
				xiaohongshu: '小紅書',
				x: 'X / Twitter',
				weibo: '微博',
				bilibili: 'bilibili',
				telegram: 'Telegram',
				rss: 'RSS 訂閱',
			},
		},
		search: {
			title: '搜尋',
			description: '搜尋頭頭咖啡屋的文章',
		},
		titoCursor: {
			title: 'Tito 游標',
			description:
				'頭頭狼主題 Windows 滑鼠指標。預覽、下載與顏色變淺修復指引。',
			leadLine1: '頭頭狼主題 Windows 滑鼠指標，涵蓋常用系統指標狀態。',
			leadLine2: '下載安裝後即可使用，歡迎擴散分享！',
			downloadZip: '下載 ZIP',
			downloadExe: '下載 EXE',
			downloadSoftCursor: '下載 SoftCursor',
			previewAriaLabel: '全套指標預覽',
			previewAlt: 'Tito 游標全套預覽',
			installHeading: '安裝方法',
			installSteps: [
				{
					title: 'ZIP 壓縮檔',
					body: '解壓縮後對 install.inf 按右鍵，選擇「安裝」。',
				},
				{
					title: 'EXE 安裝檔',
					body: '雙擊 Tito-Cursor.exe，依提示完成安裝。',
				},
				{
					title: '啟用主題',
					body: '設定 → 個人化 → 佈景主題 → 滑鼠指標 → 選擇 Tito 方案。',
				},
			],
			softCursorHeading: '指標顏色變淺？',
			softCursorTextBefore:
				'部分電腦在獨顯、HDR 或遊戲中，自訂指標可能變淡、泛白。可下載 SoftCursor，將渲染方式改為 ',
			softCursorTextStrong: 'Software cursor',
			softCursorTextAfter: '（軟體渲染）以恢復正常顏色。',
			softCursorSteps: [
				'解壓縮 SoftCursor-1.0.zip，執行其中的 SoftCursor。',
				'在介面中選擇 Software cursor（軟體渲染），立即生效，無須常駐背景。',
				'若要恢復硬體渲染，再次執行並選擇 Hardware cursor。',
			],
		},
	},
	en: {
		site: {
			title: "Tito's Cafe",
			description: 'Daily notes, passing thoughts, and handmade small tools.',
			brandEn: "Tito's Cafe",
			brandLocal: '',
			homeAriaLabel: "Tito's Cafe Home",
			homeShort: 'Home',
			skipToContent: 'Skip to content',
		},
		nav: {
			ariaLabel: 'Main navigation',
			blog: 'Posts',
			touls: 'Touls',
			friends: 'Neighbors',
			about: 'About',
			search: 'Search',
			searchAriaLabel: 'Search posts',
			languageSwitcherLabel: 'Switch language',
		},
		theme: {
			lightTitle: 'Lights on',
			lightAriaLabel: 'Lights on (switch to light mode)',
			darkTitle: 'Lights off',
			darkAriaLabel: 'Lights off (switch to dark mode)',
		},
		backToTop: {
			label: 'Back to top',
		},
		footer: {
			copyrightName: "Tito's Cafe",
			rss: 'RSS',
			feedbackTrigger: 'Leave a note',
			colophon: {
				prefix: 'Typeset in ',
				cjkFontName: 'LXGW Neo ZhiSong',
				cjkLicense: ' (IPA 1.0)',
				separator: ', ',
				uiCjkFontName: 'Clear Han Serif',
				readingLatinFontName: 'Newsreader',
				conjunction: ' & ',
				latinFontName: 'Allo',
				oflLicense: ' (SIL OFL 1.1)',
			},
		},
		feedback: {
			title: 'Leave a note',
			closeAriaLabel: 'Close',
			messageLabel: 'Message',
			nicknameLabel: 'Name',
			optional: 'Optional',
			submit: 'Send',
			sending: 'Sending…',
			sent: 'Sent.',
			failed: 'Failed to send. Please try again later.',
		},
		home: {
			greeting: {
				headingLine1: 'Winter is here,',
				headingLine2: 'has it snowed yet?',
				intro: "I'm Tito_XD, your host here — feel free to call me Tito.",
				snowLine:
					'If you opened the door to a wide blanket of snow, wouldn’t you want to sprawl out just like this?',
				rewindLine: "This year's REWIND is in the works.",
				signoff: 'Welcome to winter — stay happy.',
			},
			heroArtAlt:
				'Winter illustration of Tito: a blue-haired grey wolf wearing a warm brown scarf lying in the snow amid snowflakes and starlight (by あておん)',
			heroCreditPrefix: 'by',
			sections: {
				posts: 'Posts',
				touls: 'Touls',
				neighbors: 'Neighbors',
			},
			allPosts: (count) => `All ${count} posts →`,
			allTools: (count) => `All ${count} tools →`,
			moreNeighbors: 'More neighbors & guests →',
		},
		blog: {
			title: 'Posts',
			description: 'Archive of all posts with tag filtering',
			otherYear: 'Other',
			filterByTagAria: 'Filter by tag',
			totalCount: (count) => `${count} ${count === 1 ? 'post' : 'posts'}`,
			tagCount: (tag, count) =>
				`"${tag}" · ${count} ${count === 1 ? 'post' : 'posts'}`,
			yearCount: (count) => `${count} ${count === 1 ? 'post' : 'posts'}`,
			yearCountUnit: 'posts',
			totalCountTemplate: '{n} posts',
			tagCountTemplate: '"{tag}" · {n} posts',
		},
		post: {
			minutes: (count) => `${count} min`,
			annualBadge: 'Annual',
			sourceLangBadge: 'ZH',
			backToPosts: '← All posts',
			updatedPrefix: 'Updated',
			formatUpdated: (dateText) => `(Updated ${dateText})`,
			tagsAriaLabel: 'Post tags',
			readNext: 'Read next',
			untranslatedNotice:
				'This post is currently available in Simplified Chinese only.',
			untranslatedViewOriginal: 'View original (ZH)',
		},
		touls: {
			title: 'Touls',
			description: 'Small handmade tools built for everyday use.',
			listAriaLabel: 'Tools list',
		},
		friends: {
			title: 'Neighbors',
			description: 'Neighboring blogs and guest links',
			neighborsGroup: 'Neighbors',
			guestsGroup: 'Guests',
			empty: 'None yet',
		},
		about: {
			title: 'About',
			description: "About Tito's Cafe and its host, Tito_XD",
			bio: [
				"I'm Tito_XD, your host here — feel free to call me Tito.",
				'nameless nobody but still exploring this world.',
				'want to make 21 grams interesting.',
				'Based in Wuhan, Hubei, working in marketing and web operations.',
			],
			illustrationAlt: 'Walking portrait of Tito_XD by Frank uwu',
			illustrationCredit: 'Art by',
			branchesHeading: 'Elsewhere',
			socials: {
				xiaohongshu: 'Xiaohongshu (RedNote)',
				x: 'X / Twitter',
				weibo: 'Weibo',
				bilibili: 'bilibili',
				telegram: 'Telegram',
				rss: 'RSS Feed',
			},
		},
		search: {
			title: 'Search',
			description: "Search posts on Tito's Cafe",
		},
		titoCursor: {
			title: 'Tito Cursor',
			description:
				'Tito wolf-themed Windows mouse cursors. Preview, download, and washed-out color fix guide.',
			leadLine1:
				'Tito wolf-themed Windows mouse cursor pack covering standard system pointer states.',
			leadLine2: 'Download, install, and enjoy — feel free to share!',
			downloadZip: 'Download ZIP',
			downloadExe: 'Download EXE',
			downloadSoftCursor: 'Download SoftCursor',
			previewAriaLabel: 'Full cursor set preview',
			previewAlt: 'Preview of the full Tito Cursor set',
			installHeading: 'Installation',
			installSteps: [
				{
					title: 'ZIP Archive',
					body: 'Extract the archive, right-click install.inf, and select "Install".',
				},
				{
					title: 'EXE Installer',
					body: 'Double-click Tito-Cursor.exe and follow the on-screen prompts.',
				},
				{
					title: 'Enable Scheme',
					body: 'Settings → Personalization → Themes → Mouse cursor → select the Tito scheme.',
				},
			],
			softCursorHeading: 'Cursor colors looking washed out?',
			softCursorTextBefore:
				'On some PCs with discrete GPUs, HDR, or games, custom cursors may appear pale or washed out. Download SoftCursor and switch rendering to ',
			softCursorTextStrong: 'Software cursor',
			softCursorTextAfter: ' to restore accurate colors.',
			softCursorSteps: [
				'Extract SoftCursor-1.0.zip and run SoftCursor.',
				'Select "Software cursor" — it takes effect immediately and does not need to stay running in the background.',
				'To restore hardware rendering, run it again and select "Hardware cursor".',
			],
		},
	},
	ja: {
		site: {
			title: "Tito's Cafe（頭頭カフェ）",
			description: '日々の記録と、ふと思いついたこと。',
			brandEn: "Tito's Cafe",
			brandLocal: '',
			homeAriaLabel: "Tito's Cafe ホーム",
			homeShort: 'ホーム',
			skipToContent: '本文へスキップ',
		},
		nav: {
			ariaLabel: 'メインナビゲーション',
			blog: '記事',
			touls: 'Touls',
			friends: 'お隣さん',
			about: 'About',
			search: '検索',
			searchAriaLabel: '記事を検索',
			languageSwitcherLabel: '言語を切り替え',
		},
		theme: {
			lightTitle: 'あかりをつける',
			lightAriaLabel: 'あかりをつける（ライトモードに切替）',
			darkTitle: 'あかりを消す',
			darkAriaLabel: 'あかりを消す（ダークモードに切替）',
		},
		backToTop: {
			label: 'トップへ戻る',
		},
		footer: {
			copyrightName: "Tito's Cafe",
			rss: 'RSS',
			feedbackTrigger: 'ひとこと残す',
			colophon: {
				prefix: 'フォント：',
				cjkFontName: 'LXGW Neo ZhiSong',
				cjkLicense: '（IPA 1.0）',
				separator: '・',
				uiCjkFontName: 'Clear Han Serif',
				readingLatinFontName: 'Newsreader',
				conjunction: '・',
				latinFontName: 'Allo',
				oflLicense: '（SIL OFL 1.1）',
			},
		},
		feedback: {
			title: 'ひとこと残す',
			closeAriaLabel: '閉じる',
			messageLabel: 'メッセージ',
			nicknameLabel: 'お名前',
			optional: '任意',
			submit: '送信',
			sending: '送信中…',
			sent: '送信しました。',
			failed: '送信に失敗しました。しばらくしてからもう一度お試しください。',
		},
		home: {
			greeting: {
				headingLine1: '冬が来たね、',
				headingLine2: '雪は降ってるかな〜',
				intro: '店主の Tito_XD です。Tito って呼んでね。',
				snowLine:
					'ドアを開けて一面の銀世界が広がっていたら、こんなふうにごろんと寝転がりたくなるかも？',
				rewindLine: '今年の REWIND も準備中だよ。',
				signoff: '冬へようこそ、たのしく過ごしてね。',
			},
			heroArtAlt:
				'Titoの冬イラスト：あたたかい茶色のマフラーを巻いた青い髪の灰色オオカミが、雪と星明かりの中で雪原に寝転んでいる（by あておん）',
			heroCreditPrefix: 'by',
			sections: {
				posts: '記事',
				touls: 'Touls',
				neighbors: 'お隣さん',
			},
			allPosts: (count) => `全 ${count} 件の記事を見る →`,
			allTools: (count) => `全 ${count} 件のツールを見る →`,
			moreNeighbors: 'お隣さん・ゲストをもっと見る →',
		},
		blog: {
			title: '記事',
			description: 'すべての記事アーカイブとタグ絞り込み',
			otherYear: 'その他',
			filterByTagAria: 'タグで絞り込む',
			totalCount: (count) => `全 ${count} 件`,
			tagCount: (tag, count) => `「${tag}」 · ${count} 件`,
			yearCount: (count) => `${count} 件`,
			yearCountUnit: '件',
			totalCountTemplate: '全 {n} 件',
			tagCountTemplate: '「{tag}」 · {n} 件',
		},
		post: {
			minutes: (count) => `${count} 分`,
			annualBadge: '年間',
			sourceLangBadge: 'ZH',
			backToPosts: '← 記事一覧へ',
			updatedPrefix: '更新',
			formatUpdated: (dateText) => `（更新：${dateText}）`,
			tagsAriaLabel: '記事のタグ',
			readNext: '続けて読む',
			untranslatedNotice:
				'この記事は現在、簡体字中国語の原文のみで公開されています。',
			untranslatedViewOriginal: '原文ページを見る（中国語）',
		},
		touls: {
			title: 'Touls',
			description: '店主が自分用に作った小さなツールたち。',
			listAriaLabel: 'ツール一覧',
		},
		friends: {
			title: 'お隣さん',
			description: 'お隣さんのブログとゲストリンク',
			neighborsGroup: 'お隣さん',
			guestsGroup: 'ゲスト',
			empty: 'まだありません',
		},
		about: {
			title: 'About',
			description: "Tito's Cafe と店主 Tito_XD について",
			bio: [
				'店主の Tito_XD です。Tito（頭頭）と呼んでください。',
				'nameless nobody but still exploring this world.',
				'want to make 21 grams interesting.',
				'中国・湖北省武漢市在住。マーケティングやウェブサイト運営の仕事をしています。',
			],
			illustrationAlt: 'Tito_XD のお散歩立ち絵（by Frank uwu）',
			illustrationCredit: 'イラスト',
			branchesHeading: 'リンク',
			socials: {
				xiaohongshu: '小紅書（RED）',
				x: 'X / Twitter',
				weibo: 'Weibo（微博）',
				bilibili: 'bilibili',
				telegram: 'Telegram',
				rss: 'RSS フィード',
			},
		},
		search: {
			title: '検索',
			description: "Tito's Cafe の記事を検索",
		},
		titoCursor: {
			title: 'Tito カーソル',
			description:
				'Tito オオカミテーマの Windows マウスカーソル。プレビュー・ダウンロード・色褪せ対策ガイド。',
			leadLine1:
				'Tito オオカミテーマの Windows マウスカーソルセット。よく使うシステムカーソルを網羅しています。',
			leadLine2:
				'ダウンロードしてインストールするだけですぐに使えます。シェアも大歓迎です！',
			downloadZip: 'ZIP をダウンロード',
			downloadExe: 'EXE をダウンロード',
			downloadSoftCursor: 'SoftCursor をダウンロード',
			previewAriaLabel: 'カーソル全種プレビュー',
			previewAlt: 'Tito カーソル全種プレビュー画像',
			installHeading: 'インストール方法',
			installSteps: [
				{
					title: 'ZIP アーカイブ',
					body: '解凍後、install.inf を右クリックして「インストール」を選択します。',
				},
				{
					title: 'EXE インストーラー',
					body: 'Tito-Cursor.exe をダブルクリックし、案内に従ってインストールします。',
				},
				{
					title: 'カーソル設定の適用',
					body: '設定 → 個人用設定 → テーマ → マウスカーソル → Tito スキームを選択します。',
				},
			],
			softCursorHeading: 'カーソルの色が薄く見えるときは？',
			softCursorTextBefore:
				'一部の PC では外部 GPU・HDR・ゲーム起動時にカスタムカーソルが白っぽく薄く見えることがあります。SoftCursor をダウンロードして、レンダリング方式を ',
			softCursorTextStrong: 'Software cursor',
			softCursorTextAfter:
				'（ソフトウェアレンダリング）に切り替えると本来の色に戻ります。',
			softCursorSteps: [
				'SoftCursor-1.0.zip を解凍し、中の SoftCursor を実行します。',
				'画面で「Software cursor」を選ぶと即座に反映されます（常駐は不要です）。',
				'ハードウェアレンダリングに戻したい場合は、再度起動して「Hardware cursor」を選択してください。',
			],
		},
	},
};

export function getMessages(locale: Locale): SiteMessages {
	return messages[locale];
}
