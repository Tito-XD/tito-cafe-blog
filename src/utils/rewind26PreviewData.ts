import fs from 'node:fs';
import path from 'node:path';

export type RewindLocale = 'zh-cn' | 'zh-tw' | 'en' | 'ja';

export interface ClusterMediaItem {
	kind: 'photo' | 'live' | 'video';
	src: string;
	videoSrc?: string;
	alt: string;
	caption: string;
	duration?: string;
	objectPosition?: string;
	aspectRatio?: string;
	ratio?: number;
}

export type ClusterLayoutMode =
	| 'standard'
	| 'portrait'
	| 'single-landscape'
	| 'single-portrait'
	| 'single-tall'
	| 'single-square';

const DATA_ROOT = path.resolve(process.cwd(), 'src/data/rewind26');
// REWIND 2026 媒体托管在 Cloudflare R2（桶 tito-cafe-rewind，自定义域名指向它）
// 结构：<cluster-id>/<file>，由 scripts/upload-rewind26-r2.mjs 上传（清单见 scripts/rewind26-r2-manifest.json）
export const REWIND26_R2_BASE = 'https://rewind-assets.tito.cafe';
const MEDIA_BASE = REWIND26_R2_BASE;

interface RawManifestItem {
	order: number;
	kind: 'photo' | 'live' | 'video';
	stillFile?: string;
	videoFile?: string;
	takenAt?: string;
	orientation?: 'landscape' | 'portrait' | 'square';
	objectPosition?: string;
	alt?: string | Record<RewindLocale, string>;
	caption?: string;
}

interface RawManifestCluster {
	id: string;
	publishOrder: number;
	eyebrow?: string;
	title: string;
	chapterHint?: string;
	aspectRatio?: string;
	caption?: string;
	i18n?: Record<RewindLocale, { title: string; caption: string }>;
	items: RawManifestItem[];
}

interface RawManifest {
	clusters: RawManifestCluster[];
	publishingTodos?: Array<{ clusterId: string; task: string }>;
}

interface PreviewMeta {
	images: Record<string, { webRel: string; width: number; height: number }>;
	videos: Record<
		string,
		{
			webRel: string;
			width: number;
			height: number;
			durationSec: number;
			duration: string;
			posterRel?: string;
		}
	>;
	posters: Record<string, string>;
}

export interface RenderedCluster {
	id: string;
	anchorId: string;
	publishOrder: number;
	eyebrow: string;
	chapterHint: string;
	monthKey: string;
	title: string;
	storyHtml: string;
	aspectRatio: string;
	layoutMode: ClusterLayoutMode;
	items: ClusterMediaItem[];
}

export interface ArticleSection {
	heading: string;
	id: string;
	html: string;
}

export interface Rewind26PreviewBundle {
	available: boolean;
	locale: RewindLocale;
	pageTitle: string;
	windowTitle: string;
	heroHeading: string;
	readingMinutes: number;
	beforeMountSections: ArticleSection[];
	afterMountSections: ArticleSection[];
	roleQuestion?: string;
	clusters: RenderedCluster[];
	months: Array<{
		key: string;
		label: string;
		firstAnchor: string;
		count: number;
	}>;
	stats: {
		clusters: number;
		photos: number;
		lives: number;
		videos: number;
	};
	publishingTodos: Array<{ clusterId: string; task: string }>;
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function localizeInternalUrl(url: string, locale: RewindLocale): string {
	const clean = url.trim();
	const prefix = locale === 'zh-cn' ? '' : `/${locale}`;
	const postMatch =
		/^https?:\/\/tito\.cafe\/(?:(?:zh-tw|en|ja)\/)?posts\/([^/?#]+)/i.exec(
			clean,
		);
	if (postMatch) {
		return `${prefix}/posts/${postMatch[1]}`;
	}
	return clean;
}

function renderInlineMarkdown(raw: string, locale: RewindLocale): string {
	// Wire inline Q&A TODO comment directly to the post's #comments section
	const commentsCta =
		locale === 'en'
			? 'tell me in the comments ↓'
			: locale === 'ja'
				? 'コメント欄で教えてね ↓'
				: locale === 'zh-tw'
					? '來評論區告訴我吧 ↓'
					: '来评论区告诉我吧 ↓';

	const withTodoTokens = raw.replace(
		/<!--\s*TODO:[^>]*-->/gi,
		'%%REWIND_COMMENTS_CTA%%',
	);

	// Protect markdown links first so URL underscores aren't italicized
	const linkPlaceholders: string[] = [];
	const withLinkTokens = withTodoTokens.replace(
		/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g,
		(_m, label: string, url: string) => {
			const localized = localizeInternalUrl(url, locale);
			const isExternal = /^https?:\/\//i.test(localized);
			const attrs = isExternal
				? ' target="_blank" rel="noopener noreferrer"'
				: '';
			const html = `<a href="${escapeHtml(localized)}"${attrs}>${escapeHtml(label)}</a>`;
			const idx = linkPlaceholders.push(html) - 1;
			return `%%LINK_${idx}%%`;
		},
	);

	let html = escapeHtml(withLinkTokens);
	html = html.replace(/~~([^~]+)~~/g, '<del>$1</del>');
	html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
	html = html.replace(
		/%%REWIND_COMMENTS_CTA%%/g,
		`<a href="#comments" class="rw-comments-cta">${escapeHtml(commentsCta)}</a>`,
	);
	html = html.replace(/%%LINK_(\d+)%%/g, (_m, i: string) => {
		return linkPlaceholders[Number(i)] ?? '';
	});
	return html;
}

function renderParagraphsHtml(text: string, locale: RewindLocale): string {
	const cleaned = text
		// Remove draft reminder parenthetical once link is auto-localized
		.replace(/（发布时核对中文站内路由）/g, '')
		.trim();
	if (!cleaned) return '';
	const blocks = cleaned.split(/\n{2,}/).filter((b) => b.trim().length > 0);
	return blocks
		.map((block) => {
			const trimmed = block.trim();
			if (trimmed.startsWith('>')) {
				const quoteText = trimmed
					.split('\n')
					.map((l) => l.replace(/^>\s?/, ''))
					.join('\n');
				return `<blockquote><p>${renderInlineMarkdown(quoteText, locale)}</p></blockquote>`;
			}
			const joined = trimmed
				.split('\n')
				.map((l) => renderInlineMarkdown(l.trim(), locale))
				.join('<br />');
			return `<p>${joined}</p>`;
		})
		.join('\n');
}

function encodeMediaUrl(relPath: string): string {
	return `${MEDIA_BASE}/${relPath
		.split('/')
		.map((seg) => encodeURIComponent(seg))
		.join('/')}`;
}

function inferClusterLayout(
	cluster: RawManifestCluster,
	meta: PreviewMeta | null,
): { aspectRatio: string; layoutMode: ClusterLayoutMode; boxRatio: number } {
	const items = cluster.items;
	const infoList = items.map((it) => {
		const imgInfo = it.stillFile ? meta?.images[it.stillFile] : undefined;
		const vidInfo = it.videoFile ? meta?.videos[it.videoFile] : undefined;
		const w = imgInfo?.width || vidInfo?.width || 0;
		const h = imgInfo?.height || vidInfo?.height || 0;
		if (w > 0 && h > 0) {
			const ratio = w / h;
			const kind =
				ratio < 0.88 ? 'portrait' : ratio > 1.12 ? 'landscape' : 'square';
			return { w, h, ratio, kind };
		}
		return {
			w: 0,
			h: 0,
			ratio:
				it.orientation === 'portrait'
					? 0.75
					: it.orientation === 'square'
						? 1
						: 4 / 3,
			kind: it.orientation ?? 'landscape',
		};
	});

	// Single-item clusters ALWAYS use their exact natural aspect ratio (zero cropping!)
	if (items.length === 1) {
		const only = infoList[0];
		const aspectRatio =
			only && only.w > 0 && only.h > 0
				? `${only.w} / ${only.h}`
				: (cluster.aspectRatio ?? '4 / 3');
		const boxRatio = only?.ratio ?? 4 / 3;
		if (only?.kind === 'portrait') {
			return {
				aspectRatio,
				layoutMode: boxRatio < 0.62 ? 'single-tall' : 'single-portrait',
				boxRatio,
			};
		}
		if (only?.kind === 'square') {
			return { aspectRatio, layoutMode: 'single-square', boxRatio };
		}
		return { aspectRatio, layoutMode: 'single-landscape', boxRatio };
	}

	const portraitCount = infoList.filter((d) => d.kind === 'portrait').length;
	const portraitShare = portraitCount / Math.max(1, infoList.length);

	// Clusters with >= 65% portrait items (including Huangshi & Lucario winter) use 4 / 5 portrait framing
	if (portraitShare >= 0.65) {
		return { aspectRatio: '4 / 5', layoutMode: 'portrait', boxRatio: 0.8 };
	}

	return {
		aspectRatio: cluster.aspectRatio ?? '4 / 3',
		layoutMode: 'standard',
		boxRatio: 4 / 3,
	};
}

function parseArticleMarkdown(
	md: string,
	locale: RewindLocale,
): {
	title: string;
	beforeMountSections: ArticleSection[];
	afterMountSections: ArticleSection[];
	roleQuestion?: string;
} {
	const lines = md.replace(/\r\n/g, '\n').split('\n');
	let title = 'REWIND 2026';
	const beforeLines: string[] = [];
	const afterLines: string[] = [];
	let seenMount = false;

	for (const line of lines) {
		if (!seenMount && /^#\s+/.test(line) && title === 'REWIND 2026') {
			title = line.replace(/^#\s+/, '').trim();
			continue;
		}
		if (
			/^<!--.*(?:照片簇挂载位|照片簇掛載位|Photo Clusters Mount|写真クラスター配置).*-->$/.test(
				line.trim(),
			)
		) {
			seenMount = true;
			continue;
		}
		if (seenMount) {
			afterLines.push(line);
		} else {
			beforeLines.push(line);
		}
	}

	const splitToSections = (
		partLines: string[],
		prefix: string,
	): ArticleSection[] => {
		const sections: ArticleSection[] = [];
		let currentHeading = '';
		let buf: string[] = [];

		const flush = () => {
			const html = renderParagraphsHtml(buf.join('\n'), locale);
			if (currentHeading || html) {
				sections.push({
					heading: currentHeading,
					id: `${prefix}-${sections.length + 1}`,
					html,
				});
			}
			buf = [];
		};

		for (const line of partLines) {
			if (/^##\s+/.test(line)) {
				flush();
				currentHeading = line.replace(/^##\s+/, '').trim();
			} else {
				buf.push(line);
			}
		}
		flush();
		return sections;
	};

	// The epilogue's final italic question is the link into the film.
	const epilogue = afterLines.join('\n').trimEnd();
	const question = /(?:^|\n\n)\*([^*\n]+[?？])\*$/.exec(epilogue);
	const body = question ? epilogue.slice(0, question.index) : epilogue;

	return {
		title,
		beforeMountSections: splitToSections(beforeLines, 'sec'),
		afterMountSections: splitToSections(body.split('\n'), 'epilogue'),
		roleQuestion: question?.[1],
	};
}

function estimateReadingMinutes(text: string): number {
	const cjkChars = (
		text.match(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g) ?? []
	).length;
	const latinWords = (
		text
			.replace(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g, ' ')
			.match(/[A-Za-z0-9]+/g) ?? []
	).length;
	return Math.max(1, Math.round(cjkChars / 320 + latinWords / 200));
}

function extractMonthKey(chapterHint: string): string {
	const match = /2026\s*·\s*(\d{2})/.exec(chapterHint);
	return match?.[1] ?? '00';
}

export function loadRewind26Preview(
	locale: RewindLocale = 'zh-cn',
	preview = false,
): Rewind26PreviewBundle {
	const draft = path.join(DATA_ROOT, 'rewind26-manifest.json');
	const manifestPath =
		preview && import.meta.env.DEV && fs.existsSync(draft)
			? draft
			: path.join(DATA_ROOT, 'rewind26-clusters.json');
	const articlePath = path.join(DATA_ROOT, `rewind26-article-${locale}.md`);
	if (!fs.existsSync(manifestPath) || !fs.existsSync(articlePath)) {
		return {
			available: false,
			locale,
			pageTitle: 'REWIND 2026',
			windowTitle: 'REWIND 2026',
			heroHeading: 'REWIND 2026',
			readingMinutes: 1,
			beforeMountSections: [],
			afterMountSections: [],
			clusters: [],
			months: [],
			stats: { clusters: 0, photos: 0, lives: 0, videos: 0 },
			publishingTodos: [],
		};
	}

	const manifest = JSON.parse(
		fs.readFileSync(manifestPath, 'utf8'),
	) as RawManifest;
	const metaPath = path.join(DATA_ROOT, 'preview-meta.json');
	const meta: PreviewMeta | null = fs.existsSync(metaPath)
		? (JSON.parse(fs.readFileSync(metaPath, 'utf8')) as PreviewMeta)
		: null;

	const articleMd = fs.readFileSync(articlePath, 'utf8');
	const parsed = parseArticleMarkdown(articleMd, locale);

	const sorted = [...manifest.clusters].sort(
		(a, b) => a.publishOrder - b.publishOrder,
	);

	let photos = 0;
	let lives = 0;
	let videos = 0;

	const clusters: RenderedCluster[] = sorted.map((cluster, idx) => {
		const locCopy = cluster.i18n?.[locale];
		const clusterTitle = locCopy?.title ?? cluster.title;
		const clusterStory = locCopy?.caption ?? cluster.caption ?? '';
		const { aspectRatio, layoutMode, boxRatio } = inferClusterLayout(
			cluster,
			meta,
		);
		const chapterHint = cluster.chapterHint ?? '';
		const monthKey = extractMonthKey(chapterHint);

		const items: ClusterMediaItem[] = cluster.items.map((item) => {
			if (item.kind === 'photo') photos++;
			else if (item.kind === 'live') lives++;
			else if (item.kind === 'video') videos++;

			const imgInfo = item.stillFile ? meta?.images[item.stillFile] : undefined;
			const vidInfo = item.videoFile ? meta?.videos[item.videoFile] : undefined;
			const w = imgInfo?.width || vidInfo?.width || 0;
			const h = imgInfo?.height || vidInfo?.height || 0;
			const itemAspectRatio = w > 0 && h > 0 ? `${w} / ${h}` : aspectRatio;
			const itemRatio = w > 0 && h > 0 ? Number((w / h).toFixed(4)) : boxRatio;

			let stillUrl = '';
			if (item.stillFile) {
				const mapped = imgInfo?.webRel ?? item.stillFile;
				stillUrl = encodeMediaUrl(mapped);
			} else if (item.videoFile) {
				const posterRel = meta?.posters[item.videoFile] ?? vidInfo?.posterRel;
				stillUrl = posterRel
					? encodeMediaUrl(posterRel)
					: '/rewind-demo/frame-01-desk.webp';
			}

			let videoUrl: string | undefined;
			let duration: string | undefined;
			if (item.videoFile) {
				videoUrl = encodeMediaUrl(vidInfo?.webRel ?? item.videoFile);
				if (item.kind === 'video') {
					duration = vidInfo?.duration ?? 'VIDEO';
				}
			}

			// Older local preview manifests only have Chinese alt text or camera filenames.
			const alt =
				typeof item.alt === 'string'
					? locale === 'zh-cn' && !/\.\w{2,5}$/i.test(item.alt) && item.alt
					: item.alt?.[locale];
			return {
				kind: item.kind,
				src: stillUrl,
				videoSrc: videoUrl,
				alt: alt || `${clusterTitle} #${item.order}`,
				// Keep per-slide caption clean (cluster-level narrative lives in storyHtml)
				caption: '',
				duration,
				objectPosition: item.objectPosition,
				aspectRatio: itemAspectRatio,
				ratio: itemRatio,
			};
		});

		const numStr = String(idx + 1).padStart(2, '0');
		let storyHtml = renderParagraphsHtml(clusterStory, locale);
		if (cluster.id === '49-yearly-playlist') {
			const triggerPattern =
				locale === 'en'
					? /click here/i
					: locale === 'ja'
						? /こちら/
						: locale === 'zh-tw'
							? /點這裡/
							: /点这里/;
			storyHtml = storyHtml.replace(
				triggerPattern,
				(matched) =>
					`<button type="button" class="rw-cf-counter-link" data-cf-playlist-btn data-locale="${locale}">${matched}</button><span class="rw-cf-counter-status" data-cf-playlist-status aria-live="polite"></span>`,
			);
		}
		return {
			id: cluster.id,
			anchorId: `cluster-${numStr}-${cluster.id}`,
			publishOrder: cluster.publishOrder,
			eyebrow: `CLUSTER · ${numStr}`,
			chapterHint,
			monthKey,
			title: clusterTitle,
			storyHtml,
			aspectRatio,
			layoutMode,
			items,
		};
	});

	// Build chronological month quick-jump chips (unique months in appearance order, sorted 02..12)
	const monthMap = new Map<
		string,
		{ key: string; label: string; firstAnchor: string; count: number }
	>();
	for (const c of clusters) {
		if (c.monthKey === '00') continue;
		const existing = monthMap.get(c.monthKey);
		if (existing) {
			existing.count++;
		} else {
			monthMap.set(c.monthKey, {
				key: c.monthKey,
				label: `${c.monthKey}月`,
				firstAnchor: c.anchorId,
				count: 1,
			});
		}
	}
	const months = [...monthMap.values()]
		.sort((a, b) => a.key.localeCompare(b.key))
		.map((m) => ({
			...m,
			label:
				locale === 'en'
					? new Date(2026, Number(m.key) - 1, 1).toLocaleString('en-US', {
							month: 'short',
						})
					: locale === 'ja'
						? `${Number(m.key)}月`
						: `${Number(m.key)}月`,
		}));

	const heroHeading =
		locale === 'en'
			? 'Maximize Myself'
			: locale === 'ja'
				? '自分を最大化する'
				: '最大化自我';

	const windowTitle =
		locale === 'en'
			? 'REWIND 2026 — Maximize Myself'
			: locale === 'ja'
				? 'REWIND 2026 — 自分を最大化する'
				: 'REWIND 2026 — 最大化自我';

	const combinedText = [
		articleMd,
		...sorted.map((c) => c.i18n?.[locale]?.caption ?? c.caption ?? ''),
	].join('\n');
	const readingMinutes = estimateReadingMinutes(combinedText);

	return {
		available: true,
		locale,
		pageTitle: `${parsed.title}（本地粗排预览）`,
		windowTitle,
		heroHeading,
		readingMinutes,
		beforeMountSections: parsed.beforeMountSections,
		afterMountSections: parsed.afterMountSections,
		roleQuestion: parsed.roleQuestion,
		clusters,
		months,
		stats: {
			clusters: clusters.length,
			photos,
			lives,
			videos,
		},
		publishingTodos: manifest.publishingTodos ?? [],
	};
}
