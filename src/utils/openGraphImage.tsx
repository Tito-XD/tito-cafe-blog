/* @jsxRuntime automatic */
/** @jsxImportSource react */

import fs from 'node:fs';
import satori, { type SatoriOptions } from 'satori';
import sharp from 'sharp';
import { FontConfig, OpenGraphConfig, Site } from '~/config';
import { DEFAULT_LOCALE, type Locale } from '~/i18n/config';
import { getMessages } from '~/i18n/messages';

const siteHost = Site.replace(/^https?:\/\//, '');

const [
	serifFontData,
	uiFontData,
	brandEnFontData,
	brandZhFontData,
	heroArtDataUri,
] = await Promise.all([
	fs.promises.readFile(OpenGraphConfig.fontPath),
	fs.promises.readFile(OpenGraphConfig.uiFontPath),
	fs.promises.readFile(OpenGraphConfig.brandEnPath),
	fs.promises.readFile(OpenGraphConfig.brandZhPath),
	sharp(OpenGraphConfig.heroArtPath)
		.resize(440, 440, { fit: 'cover' })
		.jpeg({ quality: 88 })
		.toBuffer()
		.then((buf) => `data:image/jpeg;base64,${buf.toString('base64')}`),
]);

const options: SatoriOptions = {
	width: 1200,
	height: 630,
	fonts: [
		{
			name: OpenGraphConfig.fontFamily,
			data: serifFontData,
			weight: 500,
			style: 'normal',
		},
		{
			name: OpenGraphConfig.uiFontFamily,
			data: uiFontData,
			weight: 400,
			style: 'normal',
		},
		{
			name: FontConfig.brandEnFamily,
			data: brandEnFontData,
			weight: 400,
			style: 'normal',
		},
		{
			name: FontConfig.brandZhFamily,
			data: brandZhFontData,
			weight: 400,
			style: 'normal',
		},
	],
	loadAdditionalAsset: async (languageCode, segment) => {
		if (languageCode === 'emoji') {
			try {
				const response = await fetch(
					`https://cdn.jsdelivr.net/gh/shuding/fluentui-emoji-unicode/assets/${segment}_color.svg`,
				);
				if (!response.ok) {
					return segment;
				}
				return `data:image/png;base64,${(
					await sharp(await response.arrayBuffer())
						.png()
						.toBuffer()
				).toString('base64')}`;
			} catch {
				return segment;
			}
		}
		return segment;
	},
};

function clampText(value: string, maxChars: number): string {
	const trimmed = value.trim();
	if (trimmed.length <= maxChars) return trimmed;
	return `${trimmed.slice(0, maxChars - 1).trimEnd()}…`;
}

function getPostBadgeLabel(locale: Locale): string {
	if (locale === 'en') return 'Post';
	if (locale === 'ja') return '記事';
	return '文章';
}

function getCreditLabel(locale: Locale): string {
	if (locale === 'en') return `Art by ${OpenGraphConfig.heroArtCredit}`;
	if (locale === 'ja') return `Illust by ${OpenGraphConfig.heroArtCredit}`;
	return `by ${OpenGraphConfig.heroArtCredit}`;
}

export async function siteOpenGraph(locale: Locale = 'en') {
	const t = getMessages(locale);
	const showLocalBrand = Boolean(t.site.brandLocal);
	const headingSize = locale === 'en' ? 48 : 46;

	const template = (
		<div
			style={{
				display: 'flex',
				width: '100%',
				height: '100%',
				backgroundColor: OpenGraphConfig.background,
				padding: '38px 44px',
				fontFamily: OpenGraphConfig.fontFamily,
				fontWeight: 500,
				color: OpenGraphConfig.text,
			}}
		>
			<div
				style={{
					display: 'flex',
					width: '100%',
					height: '100%',
					backgroundColor: OpenGraphConfig.surface,
					border: `1.5px solid ${OpenGraphConfig.border}`,
					borderRadius: '14px',
					padding: '44px 50px',
					boxShadow: `0 18px 40px ${OpenGraphConfig.shadow}`,
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: '44px',
				}}
			>
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'space-between',
						flex: 1,
						height: '100%',
					}}
				>
					<div style={{ display: 'flex', flexDirection: 'column' }}>
						<div
							style={{
								display: 'flex',
								alignItems: 'baseline',
								gap: '16px',
							}}
						>
							<span
								style={{
									fontFamily: FontConfig.brandEnFamily,
									fontWeight: 400,
									fontSize: '50px',
									lineHeight: 1.08,
									color: OpenGraphConfig.text,
								}}
							>
								{t.site.brandEn}
							</span>
							{showLocalBrand && (
								<span
									style={{
										fontFamily: FontConfig.brandZhFamily,
										fontWeight: 400,
										fontSize: '26px',
										lineHeight: 1.1,
										color: OpenGraphConfig.muted,
									}}
								>
									{t.site.brandLocal}
								</span>
							)}
						</div>
						<div
							style={{
								width: '52px',
								height: '2px',
								backgroundColor: OpenGraphConfig.leather,
								marginTop: '20px',
							}}
						/>
					</div>

					<div style={{ display: 'flex', flexDirection: 'column' }}>
						<div
							style={{
								fontSize: `${headingSize}px`,
								lineHeight: 1.24,
								color: OpenGraphConfig.text,
							}}
						>
							{t.home.greeting.headingLine1}
						</div>
						<div
							style={{
								fontSize: `${headingSize}px`,
								lineHeight: 1.24,
								color: OpenGraphConfig.text,
							}}
						>
							{t.home.greeting.headingLine2}
						</div>
						<div
							style={{
								fontSize: '23px',
								lineHeight: 1.55,
								color: OpenGraphConfig.muted,
								marginTop: '20px',
							}}
						>
							{t.site.description}
						</div>
					</div>

					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							borderTop: `1px solid ${OpenGraphConfig.border}`,
							paddingTop: '18px',
							fontFamily: OpenGraphConfig.uiFontFamily,
							fontWeight: 400,
							fontSize: '20px',
							color: OpenGraphConfig.muted,
						}}
					>
						<span style={{ color: OpenGraphConfig.leatherInk }}>
							{siteHost}
						</span>
						<span>{getCreditLabel(locale)}</span>
					</div>
				</div>

				<div
					style={{
						display: 'flex',
						width: '396px',
						height: '396px',
						flexShrink: 0,
						borderRadius: '14px',
						overflow: 'hidden',
						border: `1.5px solid ${OpenGraphConfig.border}`,
						boxShadow: '0 12px 28px rgba(42, 35, 25, 0.12)',
					}}
				>
					<img
						src={heroArtDataUri}
						width={396}
						height={396}
						style={{ objectFit: 'cover' }}
						alt=""
					/>
				</div>
			</div>
		</div>
	);

	return await sharp(Buffer.from(await satori(template, options)))
		.png()
		.toBuffer();
}

type PostOpenGraphConfig = {
	title: string;
	description?: string;
	tags?: string[];
	locale?: Locale;
};

export async function postOpenGraph({
	title,
	description,
	tags,
	locale = DEFAULT_LOCALE,
}: PostOpenGraphConfig) {
	const t = getMessages(locale);
	const showLocalBrand = Boolean(t.site.brandLocal);
	const safeTitle = clampText(title || t.site.title, 72);
	const safeDescription = description ? clampText(description, 110) : undefined;
	const visibleTags = (tags ?? []).slice(0, 4);

	let titleFontSize = 54;
	if (safeTitle.length > 42) {
		titleFontSize = 40;
	} else if (safeTitle.length > 26) {
		titleFontSize = 46;
	}

	const template = (
		<div
			style={{
				display: 'flex',
				width: '100%',
				height: '100%',
				backgroundColor: OpenGraphConfig.background,
				padding: '38px 44px',
				fontFamily: OpenGraphConfig.fontFamily,
				fontWeight: 500,
				color: OpenGraphConfig.text,
			}}
		>
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'space-between',
					width: '100%',
					height: '100%',
					backgroundColor: OpenGraphConfig.surface,
					border: `1.5px solid ${OpenGraphConfig.border}`,
					borderRadius: '14px',
					padding: '44px 56px',
					boxShadow: `0 18px 40px ${OpenGraphConfig.shadow}`,
				}}
			>
				<div
					style={{
						display: 'flex',
						alignItems: 'baseline',
						justifyContent: 'space-between',
						borderBottom: `2px solid ${OpenGraphConfig.text}`,
						paddingBottom: '18px',
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'baseline',
							gap: '18px',
						}}
					>
						<span
							style={{
								fontFamily: FontConfig.brandEnFamily,
								fontWeight: 400,
								fontSize: '38px',
								lineHeight: 1.08,
								color: OpenGraphConfig.text,
							}}
						>
							{t.site.brandEn}
						</span>
						{showLocalBrand && (
							<span
								style={{
									fontFamily: FontConfig.brandZhFamily,
									fontWeight: 400,
									fontSize: '24px',
									lineHeight: 1.1,
									color: OpenGraphConfig.muted,
								}}
							>
								{t.site.brandLocal}
							</span>
						)}
					</div>

					<span
						style={{
							fontSize: '22px',
							color: OpenGraphConfig.leatherInk,
						}}
					>
						{getPostBadgeLabel(locale)}
					</span>
				</div>

				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'center',
						flex: 1,
						padding: '20px 0',
					}}
				>
					<div
						style={{
							fontSize: `${titleFontSize}px`,
							lineHeight: 1.28,
							color: OpenGraphConfig.text,
						}}
					>
						{safeTitle}
					</div>
					{safeDescription && (
						<div
							style={{
								fontSize: '27px',
								lineHeight: 1.52,
								color: OpenGraphConfig.muted,
								marginTop: '22px',
							}}
						>
							{safeDescription}
						</div>
					)}
				</div>

				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						borderTop: `1px solid ${OpenGraphConfig.border}`,
						paddingTop: '18px',
						fontSize: '21px',
						color: OpenGraphConfig.muted,
					}}
				>
					<div
						style={{
							display: 'flex',
							gap: '16px',
							color: OpenGraphConfig.leatherInk,
						}}
					>
						{visibleTags.map((tag) => (
							<span key={tag}>{`#${tag}`}</span>
						))}
					</div>
					<span
						style={{
							fontFamily: OpenGraphConfig.uiFontFamily,
							fontWeight: 400,
						}}
					>
						{siteHost}
					</span>
				</div>
			</div>
		</div>
	);

	return await sharp(Buffer.from(await satori(template, options)))
		.png()
		.toBuffer();
}
