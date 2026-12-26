// REWIND 2026 · 我的角色 · V21. Coordinates use a 900-unit stage.
const cuts = [
	0, 21.6, 31.8, 43.4, 48.6, 53.8, 56.4, 59, 64.1, 68, 73.4, 76.2, 79, 85.7,
	88.5, 91.7, 93.2, 96.5, 106.1, 116.8, 121.8, 127, 132, 135.75, 137.63, 139.5,
	160.2, 164, 169.6, 175.2, 180.8, 184.8, 200.75,
];
// Local time is relative to 02:01.80. The viewBox height stays at 900 while width follows the window.
const { sin, cos, PI, atan2, hypot, sqrt } = Math;
const rad = PI / 180;
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (a, b, t) => {
	const x = clamp((t - a) / (b - a));
	return x * x * (3 - 2 * x);
};

// Exponential deceleration, with separate timing for the reverse motion.
const glideOut = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const gather = (a, b, t) => clamp((t - a) / (b - a)) ** 3;
const driftEase = (p) => p * 0.38 + 0.62 * ease(0, 1, p);
const portraitZoom = (w, wide = 3.21) => mix(2.81, wide, ease(396, 1100, w));
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const group = (tr, body, a = 1) =>
	`<g transform="${tr}" opacity="${a}">${body}</g>`;
const at = (x, y, body, s = 1, r = 0, a = 1) =>
	group(`translate(${x} ${y}) rotate(${r}) scale(${s})`, body, a);
const poly = (fill, d, a = 1) =>
	`<polygon fill="${fill}" points="${d}" opacity="${a}"/>`;

// Tito's Cafe: linen, paper, ink and one spot colour.
const bg = '#ebe5d8';
const paper = '#faf7f0';
const ink = '#24211d';
const dark = '#1a1918';
const lit = '#393833';
const blue = '#295b9e';
const blues = [blue, '#517bb2', '#9db8d8', '#1d487d'];
function silhouette(art) {
	return `<g class="wolf">${art}</g>`;
}
function blossom(b, palette = blues, wind = null, heart = 1) {
	const [base, mid, light, deep] = palette;
	return (
		repeat(7, (i) => {
			const k = 0.06 + 0.94 * ease(0, 0.85, b + 0.08 * sin(i * 5));
			const ang = (i * 360) / 7;
			// Open an accordion pleat around the base of each petal.
			const fold = group(
				`rotate(${ang}) translate(0 ${(k - 1) * -9}) scale(${0.12 + 0.88 * k} ${0.4 + 0.6 * k})`,
				poly(deep, '0,5 -23,-35 -20,-66 1,-85 29,-56 23,-23') +
					poly(base, '0,0 -26,-40 -21,-67 3,-88 27,-61 19,-28') +
					poly(mid, '0,0 3,-88 27,-61 19,-28') +
					poly(light, '-21,-67 3,-88 -5,-51 -26,-40') +
					poly(light, '3,-88 27,-61 8,-66', 0.6) +
					poly(deep, '0,0 -16,-34 3,-88', 0.33),
			);
			return wind ? wind(i, fold) : fold;
		}) +
		at(
			0,
			0,
			poly(paper, '-18,-3 -11,-17 7,-20 22,1 8,18 -10,14') +
				poly('#ffffff', '-18,-3 -11,-17 7,-20 0,-2') +
				poly('#d4c9b5', '0,-2 22,1 8,18 -10,14'),
			0.08 + 0.92 * ease(0.2, 0.89, b),
			0,
			heart,
		)
	);
}
function petal(c) {
	return (
		poly(c[0], '-31,2 -7,-12 20,-12 34,-2 8,12 -11,10') +
		poly(c[1], '-31,2 20,-12 34,-2 1,0') +
		poly(c[2], '20,-12 34,-2 5,-2')
	);
}

function bubble(x, y, r, opacity) {
	return at(
		x,
		y,
		`<circle r="48" fill="${paper}" fill-opacity=".12" stroke="${paper}" stroke-width="3"/><path fill="${paper}" d="M-38 -8Q-31 -37 -4 -38L-9 -33Q-30 -29 -38 -8"/>`,
		r / 48,
		0,
		opacity,
	);
}
function drift(x, y, scale, angle) {
	return at(
		x,
		y,
		group(`scale(1 ${0.18 + 0.82 * Math.abs(cos(angle * rad))})`, petal(blues)),
		scale,
		angle,
	);
}
function wolf(t, lift, back = false) {
	const twitch =
		ease(0.1, 0.19, sin(t * 2.4)) * (1 - ease(0.2, 0.55, sin(t * 2.4)));
	const ear =
		poly(dark, '-13,-21 -8,-49 12,-82 19,-45 16,-17') +
		poly(lit, '12,-82 19,-45 14,-33');
	const rear = at(16, 0, ear, 1, 4 + sin(t * 2) * 2);
	const outer =
		poly(ink, '-30,-18 -39,-42 -43,-85 -35,-82 -28,-78 -22,-72 -3,-49 3,-19') +
		poly('#393833', '-43,-85 -38,-38 -31,-34 -22,-55') +
		poly('#504e48', '-43,-85 -35,-82 -28,-78 -22,-72 -9,-56 -24,-65') +
		poly(dark, '-43,-85 -24,-65 -31,-34');
	const mask =
		poly(
			ink,
			'-38,-32 -30,-40 -15,-47 -4,-48 16,-45 28,-40 37,-32 40,-26 42,-15 43.5,-12 46,-10 60,-10.5 71,-10 74,-8.5 76,-5 75.7,0 74,5 71,10 67,13 60,18 50,23 42,25 35,26 23,32 26,38 7,38 -7,46 -12,40 -33,47 -43,35 -62,32 -50,21 -70,15 -51,5 -63,1 -48,-6 -56,-13 -39,-14',
		) +
		poly(
			'#393833',
			'37,-32 40,-26 42,-15 43.5,-12 46,-10 60,-10.5 71,-10 74,-8.5 76,-5 70,-8 45,-9 41,-14',
		) +
		poly('#2f2e2b', '-62,32 -50,21 -70,15 -34,6 -22,20 -42,33') +
		poly(dark, '-70,15 -51,5 -63,1 -27,-14 -34,6') +
		poly('#393833', '-63,1 -48,-6 -56,-13 -31,-14 -27,-14') +
		poly(dark, '-43,35 -23,19 -12,39 -33,47') +
		poly('#2f2e2b', '-50,21 -22,20 -39,25') +
		poly('#393833', '-34,6 -51,5 -70,15') +
		poly('#504e48', '-56,-13 -39,-14 -32,-21 -39,-9');
	const fringe =
		poly(
			'#295b9e',
			'-22,-34 -35,-50 -14,-44 -18,-61 5,-48 25,-61 22,-50 49,-48 38,-39 53,-29 31,-30 5,-37',
		) +
		poly('#759acd', '-18,-61 5,-48 -4,-42') +
		poly('#9db8d8', '5,-48 25,-61 12,-46') +
		poly('#517bb2', '-4,-42 49,-48 22,-36') +
		poly('#1d487d', '-22,-34 -35,-50 -4,-42 31,-30') +
		poly('#254f86', '22,-36 38,-39 53,-29') +
		poly('#7394bd', '-35,-50 -14,-44 -4,-42');
	return at(
		0,
		0,
		rear +
			mask +
			at(0, 0, fringe, 1, 1.5 * sin(t * 6)) +
			at(-24, -31, at(24, 31, outer), 1, -4 * twitch + sin(t * 3) * 1.8) +
			(back
				? poly(
						'#24211d',
						'-41,-21 -11,-25 6,16 -26,36 -16,20 -46,16 -31,6 -57,2',
					)
				: ''),
		0.86,
		lift,
	);
}

const line = (d, c, w = 3, a = 1) =>
	`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
const rect = (x, y, w, h, c, a = 1) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${a}"/>`;
const circle = (x, y, r, c, a = 1) =>
	`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
const navy = '#283e59';
const denim = '#365a83';
const sky = '#5982af';
const tan = '#b59c77';
const oat = '#d7c39e';
// The neck stays anchored inside the hood, independent of the tilt of the jaw.
function nape(c = ink) {
	return (
		poly(c, '-39,-169 -29,-192 15,-194 30,-160 22,-136 -15,-131 -44,-148') +
		poly(dark, '-35,-172 1,-150 27,-170 18,-138 -23,-140')
	);
}
function collar() {
	return (
		poly(
			navy,
			'-65,-138 -66,-151 -47,-166 -16,-155 11,-143 33,-153 42,-144 37,-119 19,-132 9,-118 -29,-128',
		) +
		poly(sky, '-66,-151 -47,-166 -17,-155 11,-143 -18,-141') +
		poly('#486f9c', '-66,-151 -18,-141 8,-121 -39,-132 -65,-138') +
		poly('#87a7c4', '33,-153 42,-144 37,-119 33,-138 22,-133')
	);
}
function profile(time, tilt, back = false) {
	return nape() + at(3, -161, at(7, -26, wolf(time, 0, back)), 1, tilt);
}

function jacket() {
	return group(
		'scale(1.16 1)',
		poly(
			denim,
			'-51,-138 -13,-150 30,-146 50,-117 43,-69 53,-22 57,6 27,4 6,7 -39,13 -63,9 -53,-44 -58,-103',
		) +
			poly(navy, '-51,-138 0,-120 -47,-56 -57,-74') +
			poly('#2c486c', '-57,-74 -12,-105 -36,-32 10,-14 -63,9 -53,-44') +
			poly(sky, '-63,9 -14,-55 3,-73 -13,-23') +
			poly(navy, '34,-86 50,-117 43,-69 57,6 32,-2') +
			poly(paper, '4,-137 30,-139 33,-102 28,-48 39,-5 6,0 13,-78') +
			poly('#c7cbd0', '13,-78 28,-48 10,-32 32,-16 6,0') +
			line('M4 -130L13 -78L6 1', '#92adc9', 2.8) +
			poly(navy, '-64,-2 6,-10 6,8 -40,15 -64,11') +
			poly(navy, '37,-12 55,-13 57,5 39,8') +
			line('M-60 6L6 0M39 -2L55 -4', sky, 3) +
			line('M-36 -33L-15 -54', navy, 5),
	);
}
const clothes = {
	tiger: ['#4e83bd', '#2e5488', '#8bcfc4', '#fdf9ed'],
	hyena: ['#ddd6c4', '#a3a194', '#3d567d', '#2b3954'],
	brown: ['#395651', '#253d3e', '#466862', '#294843'],
	dog: ['#ba5944', '#803d37', '#bb5944', '#883c39'],
	fox: ['#584667', '#3a324b', '#685376', '#493950'],
};
function worn(kind) {
	const [c, d] = clothes[kind];
	const tab = kind === 'hyena' ? navy : paper;
	return (
		poly(
			c,
			'-54,-126 -26,-150 24,-145 47,-119 40,-63 55,5 16,10 -6,6 -57,13 -50,-46 -57,-100',
		) +
		poly(d, '-53,-113 -9,-121 -37,-46 -57,13 -50,-46') +
		poly(d, '-57,13 -27,-39 11,-61 -4,-18 27,-1') +
		poly(tab, '-12,-138 33,-140 29,-92 25,-44 36,5 5,7 9,-74') +
		line('M-14 -139L9 -74L5 5', d, 3) +
		poly(d, '-57,-3 6,-8 6,9 -58,15') +
		poly(d, '34,-9 54,-11 56,7 36,10') +
		poly(
			d,
			'-49,-135 -61,-159 -25,-157 11,-144 33,-155 38,-139 20,-116 2,-121 -25,-110',
		) +
		poly(c, '-61,-159 -22,-167 11,-144 -22,-136') +
		(kind === 'hyena'
			? line('M-31 -158L-4 -139L-20 -107M17 -134L18 -109', paper, 4) +
				circle(-10, -81, 7, navy) +
				circle(-10, -81, 4, paper)
			: '') +
		(kind === 'tiger' ? line('M-23 -146L3 -127L35 -145', paper, 4) : '')
	);
}
function sleeve(root, elbow, hand, kind) {
	const [c, , h] = coats[kind];
	const [, , m, n] = clothes[kind];
	const cat = kind === 'tiger';
	const angle = atan2(hand[1] - elbow[1], hand[0] - elbow[0]) / rad;
	return (
		ribbon(...root, ...elbow, cat ? 29 : 26, m, n) +
		ribbon(...elbow, ...hand, cat ? 24 : 22, m, n) +
		(cat
			? at(
					...elbow,
					poly('#4f959f', '6,-22 18,-20 13,-2 40,19 26,20 31,2'),
					1,
					angle,
				)
			: '') +
		at(
			...hand,
			poly(n, '-21,-21 0,-18 0,18 -21,20') +
				line(
					'M-17 -20L-17 20M-8 -19L-8 18',
					cat ? '#44899b' : kind === 'hyena' ? oat : paper,
					cat ? 5 : 3,
				) +
				poly(
					c,
					'-1,-11 7,-12 16,-17 22,-15 19,-10 32,-7 35,-5 36,-2 35,1 33,3 35,6 34,9 30,11 24,13 18,14 0,10',
				) +
				poly(h, '0,-9 11,-10 24,-4 4,0'),
			0.95,
			angle,
		)
	);
}

function tail(t, step = 0) {
	const wave = sin(3 * t) * 6 + step * 5;
	const brush =
		poly(
			'#1a1918',
			'6,-12 -35,-17 -57,-32 -52,-18 -74,-26 -93,-39 -113,-57 -128,-76 -130,-49 -158,-73 -169,-77 -184,-79 -195,-81 -204,-85 -214,-93 -220,-100 -218,-85 -215,-75 -211,-69 -203,-56 -192,-43 -213,-50 -211,-40 -207,-31 -201,-24 -190,-14 -172,-1 -183,-4 -174,7 -160,18 -144,25 -118,32 -133,40 -119,45 -101,47 -81,46 -65,43 -39,35 -48,45 -22,35 7,14',
		) +
		poly(
			'#2f2e2b',
			'-57,-32 -52,-18 -74,-26 -93,-39 -113,-57 -128,-76 -103,-11 -35,17',
		) +
		poly('#24211d', '-128,-76 -130,-49 -158,-73 -144,-19 -103,-11') +
		poly(
			'#393833',
			'-220,-100 -214,-93 -204,-85 -195,-81 -184,-79 -169,-77 -158,-73 -144,-19 -192,-43',
		) +
		poly(
			'#504e48',
			'-220,-100 -214,-93 -204,-85 -195,-81 -184,-79 -169,-77 -158,-73 -201,-72',
		) +
		poly(
			'#2f2e2b',
			'-220,-100 -218,-85 -215,-75 -211,-69 -203,-56 -192,-43 -144,-19',
		) +
		poly('#393833', '-213,-50 -192,-43 -144,-19 -172,-1') +
		poly('#2f2e2b', '-213,-50 -211,-40 -207,-31 -201,-24 -190,-14 -172,-1') +
		poly('#2f2e2b', '-183,-4 -172,-1 -144,-19 -118,32 -144,25 -160,18') +
		poly(
			dark,
			'-144,-19 -103,-11 -65,43 -81,46 -101,47 -119,45 -133,40 -118,32',
		) +
		poly('#2f2e2b', '-103,-11 -35,17 -65,43');
	return at(-28, -6, brush, 0.96, -17 + wave);
}
// Angles from downward vertical. The jacket sleeves taper into separate, loosely opened paws.
function swing(x, y, angle, art) {
	return at(x, y, group('scale(1.13 1)', art), 1, -angle);
}
function reach(x, y, l, a) {
	return [x + l * sin(a * rad), y + l * cos(a * rad)];
}
function limb(x, y, upper, lower, side, farArm = false) {
	const [u, v] = reach(x, y, 71, upper);
	const [px, py] = reach(u, v, 69, lower);
	const sleeve = farArm ? navy : denim;
	const palm =
		poly(
			ink,
			'-10,-6 11,-5 13,4 17,12 18,16 18,19 16,21 14,21 11,17 9,28 7,32 5,33 3,32 3,29 2,32 0,34 -4,34 -6,30 -9,31 -11,30 -13,25 -14,16',
		) + poly(lit, '-14,16 -10,-6 4,1 -9,23');
	return (
		swing(px, py, lower, group(`scale(${-side} 1)`, palm)) +
		swing(
			x,
			y,
			upper,
			poly(
				sleeve,
				'-19,-8 -18,-12 -15,-16 -9,-20 -1,-21.5 6,-21 12,-19 17,-15 20,-10 21,-6 23,5 23.6,16 23,25 20,46 25,55 26,61 25,69 22,77 19,83 0,90 -21,80 -25,72 -26,61 -21,54 -23,38 -23,25',
			) +
				(farArm
					? ''
					: poly(
							sky,
							'-19,-8 -18,-12 -15,-16 -9,-20 -1,-21.5 6,-21 12,-19 -12,18 -21,54 -23,38 -23,25',
						) +
						poly('#466c96', '-12,18 12,-19 17,-15 20,-10 21,-6 -21,54') +
						poly(navy, '-26,61 20,46 -16,68 -21,80 -25,72')),
		) +
		swing(
			u,
			v,
			lower,
			poly(
				sleeve,
				'-22,-7 -4,-21 20,-14 23,-9 24,0 22,15 24.5,26 25,34 24,42 22,48 17,57 17,70 -15,71 -16,59 -22,55 -25,49 -21,41 -23,35 -24,25 -24,11',
			) +
				(farArm
					? ''
					: poly(sky, '-21,41 -23,35 -24,25 -24,11 -22,-7 20,-14 -11,10') +
						poly(sky, '-25,49 -21,41 22,15 -16,59 -22,55') +
						poly(navy, '-25,49 22,48 17,57 -16,59 -22,55') +
						poly(sky, '-16,59 17,57 -15,71')) +
				poly(navy, '-16,58 17,57 17,70 -15,71') +
				line('M-16 63L17 62', '#b4c7dd', 3),
		)
	);
}
function leg(hx, hy, ax, ay, facing, farLeg = false, toe = 0) {
	// Fixed-length two-link solve keeps the planted sneaker on its step.
	const l = 109;
	const m = 106;
	const dx = ax - hx;
	const dy = ay - hy;
	const d = hypot(dx, dy);
	const proj = (l * l - m * m + d * d) / (2 * d);
	const out = sqrt(Math.max(0, l * l - proj * proj)) * facing;
	const x = hx + (proj * dx + out * dy) / d;
	const y = hy + (proj * dy - out * dx) / d;
	const thigh = atan2(x - hx, y - hy) / rad;
	const shin = atan2(ax - x, ay - y) / rad;
	const base = farLeg ? dark : ink;
	const shoe =
		poly(
			base,
			'-19,-20 12,-20 19,-5 36,2 42,6 46,10 48,14 48,22 46,24 40,25 -21,25 -24,16',
		) +
		poly(denim, '-19,-20 12,-20 19,-5 36,2 42,6 9,4 -24,16') +
		poly('#393833', '-19,-20 12,-20 5,-15 -20,-11') +
		poly(paper, '-23,17 48,14 48,19 -22,22');
	return (
		swing(
			hx,
			hy,
			thigh,
			poly(base, '-23,66 19,74 19,112 14,121 -15,125 -22,109'),
		) +
		swing(
			x,
			y,
			shin,
			poly(
				base,
				'-19,-26 16,-29 20,-3 14,19 15,39 10,90 15,100 11,115 -13,115 -14,88 -21,47 -24,37 -25,25',
			) +
				(farLeg
					? ''
					: poly('#2f2e2b', '-21,47 -24,37 -25,25 -19,-13 9,2 -10,39 -14,88') +
						poly(paper, '-18,61 13,57 11,86 -15,90') +
						line('M-17 70L13 66', sky, 4)),
		) +
		at(ax, ay, group(`scale(${facing} 1)`, shoe), 1, toe) +
		swing(
			hx,
			hy,
			thigh,
			poly(
				farLeg ? '#89765d' : tan,
				'-32,-19 27,-22 34,8 29,32 33,66 36,83 24,91 -30,98 -38,94 -34,65 -40,37',
			) +
				(farLeg
					? ''
					: poly(oat, '-38,94 -34,65 -40,37 -32,-19 16,5 -11,28') +
						poly('#a28a6d', '-38,94 -11,28 16,5 5,70') +
						poly(oat, '-38,94 5,70 36,83 -30,98') +
						poly('#f2dfb6', '-38,94 36,83 24,91 -30,98')),
		)
	);
}
function portrait(t, w) {
	const turn = ease(0.85, 3.76, t);
	const breath = sin(t * 2.3);
	const vertical = 1 - ease(540, 1180, w);
	const scale = Math.min(
		w / 178,
		3.74 - 0.45 * ease(0, 5.2, t) - vertical * 0.63,
	);
	const center = w / 2;
	const spread = Math.min(w, 1610);
	const pan = ease(4.35, 5.2, t);
	const fade = 1 - ease(4.52, 5.18, t);
	const x =
		center - spread * mix(0.15, 0.04, vertical) - 40 * turn * (1 - vertical);
	const y = mix(435 - 31 * turn, 900 - 121 * scale, vertical) + breath * 3;
	const bust = at(
		0,
		187,
		jacket(t) +
			limb(-27, -111, -10, 6, -1) +
			profile(t, 7 - 22 * turn + breath * 0.9) +
			collar(),
	);

	const glide = ease(0, 5.2, t);
	const gust = t - 0.29 * sin(1.7 * t);
	const fx = center + spread * mix(0.36, 0.19, glide);
	const fy = mix(
		578 - 214 * glide - 86 * sin(PI * glide),
		283 - 100 * glide,
		vertical,
	);
	return (
		bubble(fx + 24 * sin(t), fy + 225 - 76 * t, 60 - 12 * vertical, fade) +
		bubble(fx + 0.09 * spread, fy + 108 - 81 * t, 32, fade) +
		at(x - (x + scale * 95) * pan, y, silhouette(bust), scale, 0, fade) +
		at(
			mix(fx, center, pan),
			mix(fy, 450, pan),
			blossom(0.36 - 0.36 * pan),
			0.55 + 0.6 * pan,
			-136 + 116 * glide,
		) +
		at(
			center + spread * (0.48 - 0.088 * gust),
			618 - 142 * gust + 76 * sin(t * 1.9),
			drift(0, 0, 0.51, 90 * gust),
			1,
			0,
			fade,
		)
	);
}
// A single folded flower opens, then its petals scatter in the wind.
function bloom(t, w) {
	const fit = Math.min(1, w / 634);
	const b = ease(5.2, 6.39, t);
	const scale = 1.15 + fit * (1.08 * b + 0.14 * sin(PI * ease(5.86, 6.59, t)));
	const twist =
		-20 + 36 * b - 8 * ease(6.38, 6.74, t) + 14 * ease(6.74, 7.82, t);
	const wind = (i, fold) => {
		const start = 6.56 + [0.26, 0.07, 0, 0.18, 0.51, 0.71, 0.56][i];
		const hero = i === 5;
		const u = clamp((t - start) / (hero ? 2.93 : 1.39 + i * 0.059));
		const q = hero
			? glideOut(0, 1, u) * 0.53 + 0.47 * ease(0.09, 1, u)
			: u * u * (1.53 - 0.53 * u);
		const dx = hero
			? w * (0.35 * q + 0.085 * sin(PI * q))
			: q * (w * 0.63 + 252);
		const dy = hero
			? -105 * q - 221 * sin(PI * q) + 46 * sin(4 * PI * q)
			: (-95 + 62 * (i - 3)) * q -
				(58 + i * 17) * sin(PI * q) +
				39 * sin(tau * q);
		const size = hero
			? mix(1, 0.53 / scale, ease(0, 0.5, u))
			: 1 + 0.35 * sin(i * 3) * q;
		const roll = (i % 2 ? 1 : -1) * (135 + 28 * i) * q;
		const air = at(
			0,
			0,
			group(`scale(1 ${0.22 + 0.78 * Math.abs(cos(q * PI * 1.7))})`, fold),
			size,
			roll,
		);
		const swap = hero ? ease(0.11, 0.33, u) : 0;
		const ribbon = hero
			? drift(0, 0, mix(1.9, 0.53, ease(0.13, 0.99, u)), 16 - 251 * (1 - q))
			: '';
		return at(
			0,
			0,
			at(
				dx / scale,
				dy / scale,
				fade(air, 1 - swap) + at(0, 0, ribbon, 1 / scale, 0, swap),
			),
			1,
			-twist,
		);
	};
	const flower = blossom(
		b,
		blues,
		(i, fold) => wind(i, at(0, 0, fold, 1, twist)),
		1 - ease(6.93, 7.38, t),
	);
	const gust = repeat(3, (i) => {
		const f = ease(6.53 + i * 0.24, 7.98 + i * 0.25, t);
		return at(
			-348 + (w + 700) * f,
			425 + 103 * i - 105 * f,
			line('M-302 19 Q-163 61 0 -23 T302 -52', paper, i + 1),
			0.87,
			-9,
			0.91 * sin(PI * f),
		);
	});
	return gust + at(w / 2, 450, flower, scale, twist);
}
function climb(t, w) {
	const p = clamp((t - 7.7) / 2.5);
	const u = driftEase(p);
	const step = PI * 4 * u;
	const lean = 11 - 9 * ease(0.65, 1, p);
	const weight = sin(PI * p) * sin(step - 0.38);
	const x = w * (0.38 + 0.12 * u) + 5.2 * weight;
	const z = portraitZoom(w, 3.05);
	const stair = repeat(12, (i) => {
		const a = (i - 4) * 184 - 430 * u;
		const b = 925 - (i - 4) * 67 + 121 * u;
		return at(
			a,
			b,
			poly(sand, '0,0 184,-67 184,0') + poly(paper, '0,0 184,0 0,67'),
		);
	});
	const actor =
		jacket(t) +
		profile(t, -9 - lean) +
		limb(-28, -117, -12 + 15 * cos(step), 18 + 18 * cos(step), -1) +
		collar();
	return (
		stair +
		at(
			x - lean * 8,
			469 + 175 * z - 90 * u + 10 * cos(2 * step),
			actor,
			z,
			lean + 1.32 * weight,
		)
	);
}
// Pose studies. Coordinates are relative to the hip. Left and right visitors face inwards.
const coats = {
	fox: ['#9b7882', '#6d5771', '#d49b82'],
	brown: ['#986948', '#654836', '#bd926e'],
	dog: ['#da9e3d', '#b37e39', '#e8bc66'],
	tiger: ['#8bcfc4', '#397fa1', '#c9ebe1'],
	hyena: ['#64799c', '#405477', '#96abc1'],
};
// Decade, with the open visor and swept white ruff from the umbrella and 1000-day drawings.
function decadeHead() {
	const [mint, stripe] = coats.tiger;
	const white = '#fffefa';
	const shade = '#cfdeda';
	const ear =
		poly(mint, '-45,-24 -60,-40 -61,-58 -52,-69 -38,-70 -24,-59 -17,-37') +
		poly(stripe, '-61,-58 -52,-69 -38,-70 -50,-64 -59,-49') +
		poly(white, '-49,-40 -55,-53 -49,-62 -38,-59 -27,-48 -37,-37');
	const ruff =
		poly(
			white,
			'-35,-49 -57,-30 -79,-18 -66,-15 -82,7 -65,7 -77,26 -56,25 -63,41 -44,36 -43,52 -18,40 1,55 16,38 36,34 55,24 63,9 54,-2 37,-13',
		) +
		poly(shade, '-77,26 -51,13 -56,25 -63,41 -46,25 -43,52 -23,34 -52,29') +
		poly(shade, '-19,38 18,30 51,26 28,38 11,40 1,55') +
		poly(white, '-38,32 7,38 16,60 -4,56 -15,70 -33,53 -48,56');
	const face =
		poly(
			mint,
			'-42,-23 -11,-54 30,-50 46,-27 49,-10 54,-2 27,2 7,-2 -29,6 -49,-6',
		) +
		poly(stripe, '-45,-16 -39,-25 -18,-6') +
		poly(stripe, '-45,-7 -35,-4 -28,6') +
		poly(stripe, '-37,-16 -30,-17 -12,-5 -23,-6') +
		poly(stripe, '-43,-9 -31,-10 -20,0') +
		poly(
			white,
			'-42,-2 -15,1 22,-5 49,-10 65,2 62,15 49,25 14,31 -16,20 -54,14',
		);
	const hair =
		poly(
			white,
			'-64,-27 -52,-48 -65,-52 -39,-64 -48,-80 -14,-71 -7,-91 8,-74 32,-83 27,-69 51,-69 42,-55 60,-41 31,-36 -49,-18',
		) +
		poly(shade, '-48,-80 -14,-71 -6,-56 -31,-64') +
		poly('#ebece8', '-7,-91 8,-74 32,-83 7,-60') +
		poly(
			white,
			'-44,-27 7,-49 40,-46 56,-23 45,-26 46,-13 26,-22 17,-13 3,-22 -18,-15 -33,-3 -42,-9',
		) +
		poly(
			'#7dadd4',
			'-41,-13 -23,-27 -25,-18 -2,-30 3,-22 -18,-15 -33,-3 -42,-9',
		) +
		poly('#6595c2', '17,-13 24,-29 32,-25 39,-33 46,-13 26,-22') +
		poly('#a0c9e5', '3,-22 10,-33 17,-13');
	const visor =
		poly(
			'#22272c',
			'-53,-38 -23,-49 14,-56 43,-55 67,-48 77,-40 63,-40 31,-43 -2,-39 -52,-24',
		) +
		poly('#40474d', '-53,-38 -23,-49 14,-56 43,-55 71,-50 10,-51 -24,-45') +
		poly('#111c24', '18,-43 62,-46 77,-40 61,-37');
	return (
		at(48, -12, ear, 0.9, 29) +
		ruff +
		face +
		hair +
		at(-2, 3, ear, 1.14, -7) +
		visor
	);
}
function decadeTail(t) {
	const [mint, stripe] = coats.tiger;
	const arc = 'M-25 0 Q-89 115 -162 58 C-221 12 -178 -74 -126 -37';
	const line = (c, w, detail = '') =>
		`<path d="${arc}" stroke="${c}" stroke-width="${w}" fill="none" ${detail}/>`;
	return at(
		0,
		0,
		line(mint, 34, 'stroke-linecap="round"') +
			line(stripe, 34, 'stroke-dasharray="11 37"') +
			line('#fffdf5', 35, 'stroke-dasharray="0 304 80 300"') +
			poly(
				'#fffdf5',
				'-163,-44 -141,-56 -121,-54 -106,-34 -114,-19 -129,-18 -150,-31',
			) +
			poly('#cfdeda', '-163,-44 -141,-56 -121,-54 -150,-39'),
		1,
		3 * sin(t * 3),
	);
}

function animal(kind) {
	if (members[kind]) return guestHead(kind);
	if (kind === 'tiger') return decadeHead();
	const [c, d, h] = coats[kind];
	const spotted = kind === 'hyena' || kind === 'brown';
	const ear = spotted
		? '-37,-19 -54,-36 -58,-42 -61,-52 -59,-63 -55,-70 -48,-75 -39,-76 -30,-73 -23,-67 -16,-54 -15,-29'
		: kind === 'fox'
			? '-37,-22 -44,-49 -36,-56 -46,-56 -51,-87 -7,-46'
			: '-22,-34 -41,-46 -60,-37 -70,9 -51,4 -35,-5';
	const muzzle =
		'36,-21 40,-11 44,-6 67,-5 70,-4 72,0 71,5 67,11 61,17 50,22 36,25';
	let a =
		at(34, -5, poly(d, ear), 0.86, 27) +
		poly(
			c,
			`-44,-15 -28,-40 14,-45 ${muzzle} 16,37 18,66 -24,61 -49,28 -61,24 -50,13 -67,7 -49,-4 -57,-12`,
		) +
		poly(d, '-60,24 -34,5 -21,38 -25,57') +
		poly(h, '-67,7 -49,-4 -36,9 -50,13') +
		poly(c, ear) +
		poly(
			d,
			spotted
				? '-51,-44 -52,-60 -41,-67 -31,-62 -24,-42 -29,-36'
				: kind === 'fox'
					? '-46,-76 -18,-39 -37,-35'
					: '-55,-31 -43,-41 -64,2',
		);
	if (spotted)
		a +=
			poly(
				d,
				'-45,-28 -67,-30 -38,-45 -42,-55 -10,-48 -12,-64 11,-51 33,-56 29,-46 47,-33 28,-34 10,-42 -19,-32',
			) +
			poly(
				kind === 'hyena' ? blue : h,
				'-15,-58 5,-51 31,-54 14,-45 45,-33 2,-37 -17,-43',
			) +
			repeat(4, (i) =>
				at(
					-29 + i * 9,
					26 + (i % 2) * 11,
					poly(d, '-6,0 -3,-5 5,-4 6,2 1,5 -5,3'),
					0.8,
				),
			);
	if (kind === 'fox')
		a +=
			line('M0 -44Q13 -94 40 -69Q51 -55 34 -58', d, 7) +
			line('M1 -46Q14 -82 28 -76', h, 4) +
			poly(h, '-17,-39 -23,-56 -3,-47 29,-54 18,-44 43,-36 11,-33');
	return a;
}
function ribbon(x1, y1, x2, y2, width, c, d) {
	const len = hypot(x2 - x1, y2 - y1);
	return at(
		x1,
		y1,
		poly(
			c,
			[
				[0, -width],
				[len * 0.58, -width * 0.98],
				[len, -width * 0.83],
				[len + width * 0.34, -width * 0.61],
				[len + width * 0.58, -width * 0.26],
				[len + width * 0.6, 0],
				[len + width * 0.54, width * 0.39],
				[len + width * 0.32, width * 0.71],
				[len, width * 0.85],
				[0, width],
				[-width * 0.43, width * 0.88],
				[-width * 0.72, width * 0.53],
				[-width * 0.83, width * 0.17],
				[-width * 0.8, -width * 0.31],
				[-width * 0.62, -width * 0.73],
				[-width * 0.35, -width * 0.93],
			].join(' '),
		) +
			poly(
				d,
				[
					[0, width],
					[len * 0.25, 0],
					[len, -width * 0.83],
					[len * 0.45, width * 0.92],
				].join(' '),
				0.47,
			),
		1,
		atan2(y2 - y1, x2 - x1) / rad,
	);
}
function spirit(spec) {
	const { kind, side, gap, scale: s, lean, phase, alpha, hug, t } = spec;
	const shoulderY = spec.shoulderY ?? 0;
	const [c, d, h] = coats[kind];
	const cat = kind === 'tiger';
	const spotted = ['hyena', 'brown'].includes(kind);
	const walk = sin(phase) * (1 - hug);
	const transform = `translate(${side * gap} ${237 - s * 234}) scale(${-side * s} ${s})`;
	const heel = (sign) => {
		const step = phase + (sign === 1 ? 0 : PI);
		const lift = Math.max(0, cos(step)) * 11 * (1 - hug);
		const foot = sign * 19 + walk * sign * 32;
		const bend = sign * 14 + 11 + walk * sign * 16 + lift * 0.53;
		const pants =
			kind === 'hyena'
				? [tan, oat]
				: cat
					? ['#324764', '#28364a']
					: ['#393642', '#282533'];
		return (
			ribbon(sign * 18, -7, bend, 104, cat ? 36 : 33, ...pants) +
			ribbon(bend, 96, foot, 215 - lift, cat ? 25 : 23, '#30313a', '#242330') +
			at(
				foot,
				215 - lift,
				poly('#23232c', '-20,-18 13,-10 42,6 41,19 -20,19') +
					poly(paper, '-20,12 42,11 41,19 -20,19') +
					line('M-17 -22L14 -22', pants[0], 10),
				1,
				-lift * 0.42,
			)
		);
	};
	const brush =
		kind === 'patch'
			? ''
			: cat
				? decadeTail(t)
				: at(
						-25,
						0,
						poly(
							c,
							'0,-21 -51,-15 -94,-31 -121,-62 -118,-42 -164,-70 -164,-51 -161,-38 -156,-24 -147,-8 -157,-9 -147,3 -132,15 -116,23 -97,28 -83,30 -20,19 0,9',
						) +
							poly(d, '-120,-40 -164,-70 -164,-51 -161,-38 -137,-12 -100,12') +
							poly(h, '-110,23 -48,2 -15,8 -75,29'),
						spotted ? 0.64 : 0.88,
						spotted ? -36 : -10,
					);
	const coat = visitorSuit(kind);
	const shoulder = [cat ? -45 : -38, -117];
	const embrace = kind === 'hyena' || cat;
	const elbow = [
		mix(-45, embrace ? -1 : 7, hug) - walk * 17,
		mix(-43, cat ? -58 : kind === 'hyena' ? -67 : -64, hug),
	];
	const hand = [
		mix(-37, cat ? 56 : kind === 'hyena' ? 47 : 64, hug) - walk * 29,
		mix(19, cat ? -76 : kind === 'hyena' ? -103 : -98, hug),
	];
	const neck = poly(c, '-29,-145 -24,-185 22,-182 28,-135 5,-125');
	// Shorten the tips of high ears and horns without shifting the jaw.
	const earFit =
		kind === 'snow' || kind === 'dragon'
			? 0.87
			: kind === 'cream'
				? 0.93
				: kind === 'patch'
					? 1.08
					: 1;
	const head =
		neck +
		at(
			4 - (kind === 'hyena' ? 9 : cat ? 13 : 4) * hug,
			-188 + (kind === 'hyena' ? 1 : 0) * hug,
			group(`scale(1 ${earFit})`, animal(kind)),
			cat ? 0.87 : 0.85,
			3 + hug * 10,
		);
	const coatArt = group(`scale(${cat ? 1.34 : 1.16} 1)`, coat);
	const body =
		at(0, 0, brush, 1, 3 * sin(3 * t)) +
		heel(-1) +
		heel(1) +
		at(0, shoulderY, coatArt + head, 1, lean);
	const file = spec.folder
		? at(
				hand[0] + 11,
				hand[1] - 22,
				rect(-31, -37, 61, 79, '#785b41') +
					rect(-27, -34, 56, 70, paper) +
					rect(-11, -39, 23, 8, ash) +
					line('M-19 -21H12M-19 -11H20M-19 -1H6', ash, 2),
				1,
				-9,
			)
		: '';
	const badge =
		kind === 'notch'
			? at(
					shoulder[0] - 3,
					shoulder[1] + 23,
					poly('#69995e', '-22,-12 23,-5 21,15 -25,6') +
						line('M-17 -6L9 8M-11 5L18 -1', '#b7cf8b', 2),
				)
			: '';
	const strap =
		kind === 'snow'
			? line('M-51 -132L-35 -123L-23 -105L-18 -93', '#423d42', 11) +
				at(
					-27,
					-110,
					rect(-6, -5, 12, 10, '#c4beb6') + rect(-4, -3, 8, 6, '#514d4d'),
					1,
					-34,
				)
			: '';
	const arm = at(
		0,
		shoulderY,
		file + sleeve(shoulder, elbow, hand, kind) + badge + strap,
		1,
		lean,
	);
	const fragments = repeat(5, (i) =>
		at(
			-48 - (i % 3) * 28 - 12 * sin(i + t * 4),
			76 + 30 * i + 14 * cos(i + 4 * t),
			poly(i % 2 ? h : c, '0,0 -7,17 -3,26 5,8'),
			0.56 + i * 0.07,
			32 + i * 4,
			0.65 - i * 0.09,
		),
	);
	return [
		group(transform, body + fragments, alpha),
		group(transform, arm, alpha),
	];
}
// Let the last pair arrive together, then give all three a shared breath.
const groupExhale = 16.84;
// Relaxed stance, feet pointing the same way. Only the visitors reach forward.
function tito(t, listen) {
	const release = ease(17.48, 18.3, t);
	const nod = ease(15.85, 16.62, t) - release;
	const settle = ease(groupExhale, 17.28, t) - release;
	const lean = nod * 3.6 + 0.86 * settle;
	return at(
		-nod * 3,
		2 * nod + 2.4 * settle,
		facing(
			t * 0.59,
			listen * 3.6 - 7 * nod - 1.7 * settle,
			false,
			'wolf',
			-0.6 * nod + 0.35 * listen,
		),
		1,
		-lean,
	);
}
// Four solo hugs, then Decade and the other Tito. Drawing 01’s pink ears only appear in the crowd.
const arrivals = [
	['ginger', -1, 1, 11.04, 11.91, 12.19, 12.62, 117, 331, 5, 0.88],
	['patch', 1, 1, 12.13, 13.0, 13.29, 13.72, 115, 326, 5, 0.9],
	['umber', -1, 1, 13.23, 14.12, 14.41, 14.84, 121, 327, 5, 0.87],
	['snow', 1, 1, 14.34, 15.2, 15.52, 15.95, 116, 322, 5, 0.94],
	['tiger', -1, 1, 15.71, 16.46, 17.28, 17.92, 112, 323, 4, 1],
	['hyena', 1, 1, 15.89, 16.62, 17.32, 17.95, 96, 312, 4, 0.97],
];
function approach(t, narrow, entry) {
	const [
		kind,
		side,
		scale,
		start,
		touch,
		leave,
		end,
		near,
		far,
		lean,
		opacity,
	] = entry;
	if (t <= start || t >= end) return [];
	const advance = ease(start, touch, t);
	const dissolve = ease(leave, end, t);
	const from = far - 64 * narrow;
	const gap =
		mix(from, near, advance) - (kind === 'hyena' ? near : 18) * dissolve;
	const alpha = opacity * ease(start, start + 0.32, t) * (1 - dissolve);
	// Raise the shoulders before contact. Hold the pose, then exhale with feet planted.
	const hug = ease(touch - 0.53, touch, t);
	const lift = ease(touch - 0.4, touch - 0.12, t);
	const squeeze = ease(touch - 0.19, touch, t);
	const pair = kind === 'tiger' || kind === 'hyena';
	const relax = ease(pair ? groupExhale : touch + 0.1, leave, t);
	const phase = ((from - gap) * PI) / 92 - 0.5;
	const [body, arm] = spirit({
		kind,
		side,
		gap,
		scale,
		lean: lean + sin(phase) * (1 - hug) + 1.6 * squeeze - 1.1 * relax,
		shoulderY: -3 * lift + 5 * relax,
		phase,
		alpha: 1,
		hug,
		t,
	});
	const glow = repeat(12, (i) => {
		const f = clamp((dissolve - 0.28 * rand(i)) / 0.72);
		return at(
			side * (near + rand(i + 6) * 86 - 97 * f),
			64 - 219 * rand(i + 2) - 118 * f,
			petal(i % 2 ? blues : [oat, sand, paper]),
			0.12 + 0.34 * rand(i + 21),
			i * 52 + f * 102,
			sin(PI * f) * 0.88,
		);
	});
	if (kind === 'hyena') {
		const merge = ease(17.3, 17.94, t);
		return [
			fade(
				body,
				opacity * ease(start, start + 0.32, t) * (1 - ease(0.42, 1, merge)),
			),
			fade(
				arm,
				opacity * ease(start, start + 0.32, t) * (1 - ease(0, 0.66, merge)),
			),
		];
	}
	return [fade(body, alpha) + glow, fade(arm, alpha)];
}

function summit(t, w, lensWidth = w) {
	const narrow = 1 - ease(550, 1220, w);
	const meet = ease(10.9, 12.23, t);
	const together = ease(15.5, 16.73, t) - ease(17.41, 18.35, t);
	const zoom = mix(2.82, 3.13, meet) + 0.12 * together;
	// Narrow displays: the folded ridge acts as a foreground matte under the group.
	// Widen just enough for the penguin on the outside shoulder.
	const room = ease(14.34, 15.2, t) * (1 - ease(15.52, 15.95, t));
	const fit = Math.min(
		zoom,
		Math.max(1.08 - 0.27 * room, lensWidth / (337 + 56 * room)),
	);
	const scale = mix(zoom, fit, meet);
	const y = 450 + scale * (159 + 19 * together);
	const pan = arrivals
		.slice(0, -2)
		.reduce(
			(sum, [, side, , start, touch, leave, end]) =>
				sum - side * ease(start, touch, t) * (1 - ease(leave, end, t)),
			0,
		);
	const x = w / 2 + scale * (8 * (1 - meet) + pan * (32 + 12 * room) * narrow);
	const visitors = arrivals.map((entry) => approach(t, narrow, entry));

	const acceptance = ease(17.39, 17.91, t);
	const flecks = repeat(3, (i) =>
		at(
			46 - i * 6,
			-105 + i * 10,
			poly('#7393ba', '-3,-3 2,-4 5,0 1,4 -4,2'),
			0.82,
			33 * i,
		),
	);
	const cluster =
		visitors.map((a) => a[0]).join('') +
		silhouette(tito(t, -pan)) +
		at(0, 0, flecks, 1, 0, acceptance * 0.8) +
		visitors.map((a) => a[1]).join('');
	const wind = ease(10.2, 12.85, t);
	const petalArt = at(
		w * (0.85 - 0.77 * wind),
		345 -
			112 * (1 - ease(420, 950, w)) * (1 - wind) -
			152 * sin(PI * wind) +
			68 * wind,
		drift(0, 0, 0.53, 180 * wind + 16),
		1,
		0,
		1 - ease(12.1, 12.77, t),
	);
	const edge = Math.min(989, y - 8 * scale);
	const ridge =
		poly(
			'#dfd7c7',
			[
				[0, edge + 20],
				[w * 0.37, edge - 8],
				[w, edge + 13],
				[w, 2400],
				[0, 2400],
			].join(' '),
		) +
		poly(
			bg,
			[
				[0, edge + 21],
				[w * 0.37, edge - 7],
				[w * 0.47, edge + 11],
				[w, edge + 14],
				[w, 2400],
				[0, 2400],
			].join(' '),
		) +
		poly(
			paper,
			[
				[0, edge + 20],
				[w * 0.37, edge - 8],
				[w * 0.47, edge + 10],
			].join(' '),
		);
	return petalArt + at(x, y, cluster, scale) + ridge;
}
function frame(t, w) {
	const shot =
		t < 5.2
			? portrait(t, w)
			: t < 10.2
				? (t >= 7.5
						? fade(climb(Math.max(7.7, t), w), ease(7.5, 7.91, t))
						: '') + bloom(t, w)
				: summit(t, w);
	return (
		poly(
			bg,
			[
				[0, 0],
				[w, 0],
				[w, 900],
				[0, 900],
			].join(' '),
		) + shot
	);
}

const ash = '#bcb4a5';
const sand = '#d5ccbb';
const night = '#222d3e';
const gold = '#c7844e';
const faceFont =
	"'Allo', 'Clear Han Serif', 'Songti SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, serif";
const txt = (
	x,
	y,
	str,
	sz,
	c = ink,
	anchor = 'middle',
	f = faceFont,
	weight = 400,
) =>
	`<text x="${x}" y="${y}" font-family="${f}" text-anchor="${anchor}" fill="${c}" font-size="${sz}" font-weight="${weight}">${str}</text>`;
const flip = (art) => group('scale(-1 1)', art);
const visitor = (kind, side = -1, hug = 0, lean = 0, phase = 0) =>
	spirit({
		kind,
		side,
		hug,
		gap: 0,
		scale: 1,
		alpha: 1,
		lean,
		t: 1,
		phase,
	}).join('');
const apronCloth =
	poly('#303e4d', '-40,-104 41,-104 47,-56 62,59 -58,65 -51,-17') +
	poly('#1d2b3e', '-58,65 -14,-49 40,-104 61,58') +
	line('M-43 -141L-27 -94M29 -144L35 -97', oat, 9) +
	circle(-27, -94, 4, paper) +
	circle(35, -97, 4, paper) +
	circle(-22, -69, 6, '#8ca894') +
	poly('#384b60', '-32,-13 30,-15 27,20 -28,24') +
	line('M-30 -12L31 -15', ash, 2);
const apron =
	apronCloth +
	at(16, -76, rect(-15, -5.5, 30, 11, blue) + txt(0, 3.1, 'Tito', 8.8, paper));
const scarf =
	poly('#ac542f', '-44,-148 -136,-179 -170,-163 -101,-155 -158,-138 -39,-128') +
	poly('#dc9551', '-58,-160 -6,-146 37,-157 24,-119 -9,-103 -48,-119') +
	poly('#ad613c', '-48,-119 13,-134 -9,-103');
const bag =
	poly('#614c3f', '-36,-126 -86,-131 -113,-99 -107,-20 -66,-8 -42,-34') +
	poly('#937355', '-37,-128 -86,-131 -113,-99 -93,-86 -63,-93') +
	rect(-91, -100, 13, 27, oat);
// The silhouette stays blank. Depth comes from the ear overlap and the folds at the nape.
function threeQuarter(t, bow, back = false, turn = 0) {
	const ear = (x, a, size) =>
		at(
			x,
			-26,
			poly(dark, '-17,15 -21,-21 -16,-58 1,-43 20,-10 16,17') +
				poly(lit, '-16,-58 -3,-31 9,-6 -20,-20') +
				poly('#504e48', '-16,-58 -15,-38 -21,-21') +
				(back ? '' : poly(ink, '-12,-42 -12,-13 10,-7')),
			size,
			a,
		);
	const ears =
		ear(-37, -7 + sin(t * 2) * 1.4, 0.94) +
		group('scale(-1 1)', ear(-36, -8 + cos(t * 1.49) * 1.35, 0.89));
	const outline =
		poly(
			ink,
			'-46,-27 -31,-46 -9,-50 18,-49 43,-34 51,-15 62,-17 54,-5 70,-2 61,7 68,13 52,21 56,27 31,32 23,37 14,43 5,46 -4,48 -14,47 -24,44 -33,40 -45,34 -54,28 -48,24 -72,15 -60,7 -74,1 -57,-6 -65,-15 -53,-12',
		) +
		poly('#322f2b', '-65,-15 -53,-12 -29,-19 -53,9 -74,1 -57,-6') +
		poly(dark, '-72,15 -53,7 -33,12 -43,27') +
		poly(lit, '-54,28 -33,12 -40,23 -18,40') +
		poly('#37342f', '52,21 38,24 50,8 68,13') +
		poly(dark, '54,-5 70,-2 51,12 37,-20');
	const lock =
		poly(
			blue,
			'-44,-29 -26,-51 -33,-55 -8,-52 -17,-67 9,-54 19,-62 17,-54 45,-50 32,-44 52,-33 33,-33 39,-20 11,-32 6,-18 -14,-34 -31,-24 -25,-34',
		) +
		poly('#6791bf', '-44,-29 -26,-51 -11,-41 -25,-34') +
		poly('#9ebcd7', '-17,-67 9,-54 -6,-45') +
		poly('#4c75a8', '-6,-45 45,-50 11,-32') +
		poly('#264971', '6,-18 -14,-34 -6,-45 11,-32') +
		poly('#7599c2', '32,-44 52,-33 11,-32');
	const napeFolds =
		poly('#35312d', '-44,-31 -6,-42 28,-31 11,-4 -5,-11 -21,6 -26,-9 -48,1') +
		poly(dark, '-33,12 -9,-9 -19,19 25,-10 12,37 -12,46 -4,29 -28,31') +
		poly('#343330', '30,-18 49,-7 24,22 33,17 22,31');
	const mane = back
		? napeFolds + at(3, -13, lock, 0.76, 3)
		: at(turn * 6, -1, lock, 1, 2 * sin(t * 1.73));
	return at(0, -158, at(turn * 5, -32, ears + outline + mane, 0.87), 1, bow);
}
function frontCoat(back) {
	const coat =
		poly(
			denim,
			'-66,-120 -63,-128 -57,-136 -49,-142 -43,-145 -17,-150 39,-144 49,-141 58,-134 63,-128 65,-121 58,-54 64,2 23,10 -58,8 -64,-36',
		) +
		poly(navy, '-58,-121 -23,-99 -46,-37 -57,1 -69,1 -58,-46') +
		poly('#2e4d72', '29,-116 64,-117 53,-41 62,5 29,-3') +
		poly('#4a7096', '-59,-13 -25,-75 -44,-26 19,-45 -25,-10') +
		poly(navy, '-62,-6 -9,-3 61,-9 61,7 -6,13 -64,8');
	const shirt =
		poly(paper, '-17,-131 31,-132 19,-78 29,0 -11,3 -5,-84') +
		poly('#ccd4d8', '-7,-56 20,-78 4,-36 25,-13 -10,-7') +
		line('M-18 -131L-5 -84L-11 4', '#8baacc', 2) +
		line('M-45 -41L-26 -23M49 -47L37 -27', navy, 4);
	const hood =
		poly(
			navy,
			'-65,-141 -48,-166 0,-148 48,-162 62,-134 24,-113 10,-124 -5,-114 -36,-124',
		) +
		poly(sky, '-65,-141 -48,-166 0,-148 9,-133 -27,-140') +
		poly('#486f9c', '-65,-141 -27,-140 -5,-114 -36,-124') +
		poly(sky, '48,-162 62,-134 24,-113 33,-136 9,-133');
	const backFold =
		poly(
			navy,
			'-58,-132 -45,-160 -3,-155 46,-165 60,-134 19,-80 -7,-73 -33,-92',
		) +
		poly(sky, '-57,-133 -22,-150 44,-141 -10,-123') +
		poly('#375777', '-57,-133 -10,-123 48,-141 10,-92 -27,-107') +
		poly('#2c4667', '-57,-133 -27,-107 10,-92 -6,-83 -24,-90') +
		line('M-46 -121L-6 -89L18 -99', '#446992', 2);
	return [coat + (back ? '' : shirt), back ? backFold : hood];
}
function facing(
	t,
	tilt,
	back = false,
	role = 'wolf',
	turn = 0,
	step = 0,
	pin = '',
) {
	const [chest, hood] = frontCoat(back);
	const cafe = role === 'cafe';
	const travel = role === 'travel';
	const trainer = role === 'trainer';
	const fabric = (s) =>
		travel
			? s
					.replaceAll(denim, '#526456')
					.replaceAll(navy, '#344638')
					.replaceAll(sky, '#89987b')
					.replaceAll('#486f9c', '#617860')
			: trainer
				? s
						.replaceAll(denim, '#ad603d')
						.replaceAll(navy, '#593c38')
						.replaceAll(sky, '#df9b57')
				: s;
	const frontHead = trainer
		? nape() +
			at(5, -186, animal('hyena'), 0.85, tilt) +
			at(
				2,
				-220,
				poly(
					'#a15338',
					'-46,-3 -29,-20 5,-28 31,-17 41,-4 66,4 63,10 31,5 -44,10',
				) + poly(oat, '-26,-17 0,-26 6,-4 -21,-1'),
			)
		: nape() + threeQuarter(t, tilt, back, turn);
	const armL = limb(-56, -113, -11 - step * 4, 6 + step * 4, -1);
	const armR = trainer
		? ''
		: limb(52, -117, 10 + step * 3, -6 - step * 6, 1, true);
	const trim = travel ? scarf : hood;
	const gear = cafe
		? pin
			? apronCloth
			: apron
		: travel
			? line('M-43 -124L47 -18', '#604531', 11) + rect(5, -74, 14, 15, oat)
			: trainer
				? line('M46 -116L-40 -21', '#372c29', 11) +
					poly('#7e4c36', '-37,-58 28,-58 30,-32 26,-23 -31,-22 -37,-27') +
					poly('#bd8551', '-38,-60 29,-60 27,-47 -4,-41 -36,-46') +
					rect(-8, -48, 8, 11, '#583d37') +
					rect(-7, -46, 6, 5, oat)
				: '';
	const side = back
		? flip(tail(t * 0.4, -0.28))
		: at(2, 2, tail(t * 0.39, 0.3), 0.95, -11);
	const legs = leg(19, -2, 37, 209, 1, true) + leg(-19, 0, -32, 212, -1);
	const rise = sin(t * 1.92) * 1.45;
	const shift = 1.8 * turn + 0.96 * step;
	return (
		side +
		legs +
		at(
			0,
			rise,
			fabric(at(-shift, 0, armR) + group(`skewX(${-shift * 0.5})`, chest)) +
				gear +
				pin +
				frontHead +
				fabric(trim + at(shift, 0, armL)),
			1,
			turn * 0.95,
		)
	);
}

function actor(role = 'wolf', tilt = 0, pose = 'rest', time = 1) {
	const cafe = role === 'cafe';
	const travel = role === 'travel';
	const trainer = role === 'trainer';
	let dress = jacket(time);
	let trim = collar();
	let head = profile(time, tilt);
	let gear = '';
	const paint = (s) =>
		travel
			? s
					.replaceAll(denim, '#536458')
					.replaceAll(navy, '#36453d')
					.replaceAll(sky, '#87927b')
					.replaceAll('#2c486c', '#36453d')
					.replaceAll('#466c96', '#65745c')
			: cafe
				? s
						.replaceAll(denim, '#5978a0')
						.replaceAll(navy, '#374e73')
						.replaceAll(sky, '#829ec1')
				: s;
	if (cafe) gear = apron;
	if (travel) {
		dress = bag + dress;
		trim = scarf;
		gear = line('M-33 -129L48 -19', '#65483c', 12) + rect(9, -69, 16, 14, tan);
	}
	if (trainer) {
		head =
			nape('#536583') +
			at(
				8,
				-187,
				at(0, 0, animal('hyena'), 0.87) +
					poly('#c56a43', '-38,-45 -10,-66 29,-63 40,-47 69,-39 29,-37') +
					poly(paper, '-9,-63 15,-66 28,-45 4,-46'),
			);
		dress = worn('hyena');
		trim = '';
		gear = bag + line('M-22 -131L41 -35', gold, 9);
	}
	const work = pose === 'work';
	const legs = leg(13, -1, 38, 209, 1, true) + leg(-18, 0, -28, 212, 1);
	// Only the near sleeve is visible in a true profile.
	const near = paint(
		work
			? limb(-27, -116, cafe ? 32 : 21, cafe ? 110 : 83, -1)
			: limb(-36, -116, -15, 10, -1),
	);
	const body = paint(dress) + gear + head + paint(trim) + near;
	return (
		legs +
		(trainer
			? poly('#637795', '-10,-13 -72,38 -107,29 -89,69 -55,63 -5,22')
			: tail(time * 0.51, 0)) +
		at(0, 0, body, 1, work ? 9 : 0)
	);
}

const clock = (r, h) =>
	circle(0, 0, r, paper) +
	repeat(12, (i) => at(0, 0, rect(-2, 10 - r, 4, 10, ash), 1, 30 * i)) +
	at(0, 0, rect(-4, -r * 0.77, 8, r * 0.77, navy), 1, h) +
	at(0, 0, rect(-6, -r * 0.5, 12, r * 0.5, blue), 1, h / 12 + 95) +
	circle(0, 0, 8, blue);
const mug =
	rect(-32, -30, 64, 61, paper) +
	line('M31 -22Q64 -22 48 5L30 10', paper, 9) +
	rect(-25, -30, 50, 5, '#815841') +
	poly('#d7dad6', '-32,-27 -14,23 28,31 -32,31');
const desk =
	rect(0, 670, 1600, 32, '#726b60') +
	rect(0, 702, 1600, 198, sand) +
	at(
		740,
		670,
		poly('#666e79', '-145,0 -148,-13 63,-13 117,-186 134,-186 85,0') +
			poly('#adb4b8', '60,-13 116,-186 231,-186 183,-13'),
	) +
	at(1129, 627, mug, 1.35);
const glint = (c = paper) =>
	poly(c, '-6,-5 0,-28 6,-5 22,0 6,5 0,28 -6,5 -22,0');
function photo(n) {
	let picture =
		rect(-225, -180, 450, 396, paper) +
		rect(-202, -158, 404, 324, [sand, '#94b3c4', '#394666'][n]);
	if (n === 0)
		picture +=
			at(-83, 24, mug, 1.99, 24) +
			at(85, 24, mug, 1.99, -24) +
			at(-3, -95, glint(blue), 0.95) +
			rect(-160, 110, 320, 9, ash);
	if (n === 1)
		picture += repeat(3, (i) =>
			at(
				-104 + 105 * i,
				5,
				line('M0 -138V135', paper, 9) +
					repeat(4, (j) =>
						at(
							0,
							j * 51 - 102,
							rect(
								-35,
								-19,
								70,
								39,
								[gold, '#844335', '#eac390', '#60734e'][j],
							),
							1,
							j * 7,
						),
					),
				1,
				14 - i * 15,
			),
		);

	return picture;
}
const orbit = line(
	'M-1020 50Q-450 -272 23 -202T1020 78Q606 271 0 228T-1020 50',
	paper,
	3,
	0.42,
);
const camera =
	rect(-82, -43, 164, 94, navy) +
	rect(-52, -65, 53, 24, navy) +
	circle(0, 4, 35, paper) +
	circle(0, 4, 27, blue) +
	rect(49, -32, 19, 10, oat);
const fade = (a, opacity) => group('translate(0 0)', a, opacity);

const members = {
	hazel: 'd0ab8e 583e37 f3ce92 585b5b 444046 a99070',
	sunny: 'ffde71 956a37 e9ac49 4c5155 35383c 595e60',
	crownRed: 'cf5148 90474d fff8f1 888689 585763 a8abb2',
	headset: 'd9ac94 3b373e f5cd80 51525b 343238 696774',
	frost: 'fffbef c5ccdc d5e3ef 5c9dba 396380 7798d8',
	wing: 'df8c42 a95d32 ffc16d e5dec9 918884 e1dccc',
	horn: '804c44 432e35 fdf4e4 28554e 253d43 39605e',
	umber: '806150 493739 bd9171 553e45 352b38 ba8057',
	ginger: 'ea8c31 4e352d fff0d4 3d465c 252932 68434a',
	patch: 'fffefa c5cdd2 e1e6ec 93a7a7 576777 d8d9d8',
	cream: 'fff9ee d5aa92 e9ccbb ebcfa7 ad8465 f5ddb8',
	snow: 'fdfcf9 847469 e1dcd7 bdc1c4 514d4d 82756a',
	dragon: '666877 272c46 335dd2 efefed 939495 c3c3c8',
	satchel: 'd9c5ac 826855 efe4da 7a5345 563930 f2f1eb',
	coat: 'ebecec 98acc1 ccdbe5 eceef1 bac2c8 e1e7eb',
	detective: '8796b3 4e5662 d3cdaf 43516a 2c3545 d9e1e7',
	ribbon: 'e2d6bd 6f564a fffaf3 857263 624839 7c5449',
	notch: 'adadbe 666879 ebeef1 646772 40434b adc499',
	fold: 'f0dabc 756964 f7efdf 807968 585455 d5d6cc',
};
for (const [k, v] of Object.entries(members)) {
	const [a, b, c, j, d, s] = v.split(' ').map((n) => `#${n}`);
	coats[k] = [a, b, c];
	clothes[k] = [j, d, s, d];
}
const penguin =
	poly(
		'#534a49',
		'-34,32 -44,-3 -38,-41 -17,-62 12,-61 38,-40 43,-7 36,33 9,46 -17,47',
	) +
	poly(
		paper,
		'-32,-23 -19,-39 -5,-32 13,-39 33,-22 30,15 14,34 -12,32 -34,10',
	) +
	poly(gold, '-9,-21 11,-22 4,-10') +
	poly(gold, '-29,38 -11,40 -8,54 -31,49 22,51 10,43 27,36 32,51');
// Reference order 05, 09, 10, 12, 14, 15, 16. Keep markings away from the face.
const streetMane = (h) =>
	poly(
		h,
		'-53,-23 -72,-37 -48,-39 -47,-59 -20,-48 -11,-73 1,-55 32,-67 23,-55 56,-47 37,-39 46,-28 15,-35 5,-26 -22,-34',
	);
function streetHead(k, f, d, h) {
	if (k === 'hazel') {
		const ear =
			poly(d, '-25,5 -30,-12 -24,-30 -9,-38 9,-36 24,-24 28,-4 15,11 -5,23') +
			poly('#a17a66', '-18,0 -21,-15 -11,-28 4,-27 14,-20 15,-10 6,5');
		return (
			at(30, -35, ear, 0.84, 22) +
			poly(
				f,
				'-53,-3 -38,-37 7,-48 37,-35 47,-11 68,-4 73,9 62,24 31,39 7,61 -29,58 -55,34 -69,30 -56,20 -77,7',
			) +
			poly('#916653', '23,16 66,0 74,10 65,23 36,34 18,34') +
			streetMane(h) +
			at(-43, -39, ear, 1, -19) +
			poly(d, '-52,2 -39,3 -41,14 -53,13 -57,6') +
			circle(-29, 23, 6, d) +
			circle(-42, 29, 4, d)
		);
	}
	if (k === 'sunny') {
		return (
			poly(
				f,
				'-59,-8 -54,-78 -36,-73 -18,-55 -5,-53 6,-68 12,-50 45,-75 56,-75 51,-21 62,-3 56,5 65,14 44,19 49,29 6,44 -27,41 -53,28 -63,9',
			) +
			poly(d, '-54,-78 -36,-73 -23,-59 -39,-63 -41,-53 -54,-62') +
			poly(d, '45,-75 56,-75 53,-53 45,-59 36,-57 32,-65') +
			poly(h, '-60,-7 -36,6 -42,16 -9,33 31,31 7,45 -32,41 -53,28 -63,9')
		);
	}
	if (k === 'headset') {
		const ear = poly(
			'#d5aa94',
			'-23,-2 -49,-12 -66,-3 -83,-5 -93,-18 -75,-24 -49,-43 -32,-39',
		);
		return (
			at(38, -37, flip(ear), 0.62) +
			poly(
				f,
				'-57,-6 -38,-41 14,-49 40,-26 46,-6 62,-1 68,11 61,21 34,31 14,52 -35,52 -69,31 -57,22 -74,7',
			) +
			poly('#fff4e4', '-61,13 -12,21 64,5 62,20 22,36 6,56 -48,38') +
			at(0, 1, streetMane(h), 1.17, 5) +
			at(
				17,
				23,
				rect(-13, -6, 26, 12, '#bc9466') + rect(-6, -5, 12, 10, '#f4daa2'),
				1,
				-35,
			) +
			at(4, -10, ear, 1, -5) +
			line('M-52 -41L-58 -32M-43 -42L-49 -33', d, 5) +
			poly(h, '-36,-20 -17,-55 25,-53 56,-32 42,-30 48,-19 23,-32 -4,-23 5,-37')
		);
	}
	if (k === 'horn') {
		const horn =
			poly('#fff9ee', '-15,2 -17,-16 -9,-35 -3,-60 7,-32 9,-41 16,-12 12,3') +
			poly('#d4ced0', '-15,2 -17,-16 -8,-32 -5,-11 12,3');
		const ear =
			poly(d, '-19,0 -35,-38 -12,-42 13,-22 16,-10 5,2') +
			poly(h, '-12,-6 -25,-26 6,-18 8,-10');
		return (
			at(29, -20, ear, 0.91, 97) +
			at(15, -40, horn, 0.85, 22) +
			poly(
				f,
				'-53,1 -41,-36 6,-48 41,-36 47,-17 61,-8 68,9 50,26 21,41 -20,50 -51,30 -66,22 -53,16 -73,6',
			) +
			poly(
				'#ece5d6',
				'-58,12 -17,17 35,2 66,3 62,18 30,34 8,51 -31,37 -41,43',
			) +
			at(-39, -21, ear, 1.22, -14) +
			at(-22, -42, horn, 1, -12) +
			poly(h, '-29,-28 -12,-49 7,-62 -2,-46 22,-53 11,-37') +
			line('M-44 -48Q-42 -28 -32 -43M10 -38Q16 -23 24 -42', '#f5bd45', 5)
		);
	}
}
// Drawing 01, lower right. Broad rose-coloured ears, a swept fringe and a soft hood.
function creamHead() {
	const ear =
		poly('#fff7eb', '-55,-10 -71,-51 -65,-87 -59,-92 -39,-78 -12,-47 -8,-29') +
		poly('#df938f', '-55,-23 -65,-55 -61,-82 -45,-72 -19,-45') +
		poly('#f8bbad', '-55,-23 -60,-65 -47,-54 -42,-64 -19,-45') +
		poly('#fffaf0', '-57,-24 -58,-48 -45,-38 -43,-50 -23,-32');
	return (
		at(-11, -4, flip(ear), 0.82, -11) +
		poly(
			'#fffaf0',
			'-52,-13 -38,-44 -3,-58 31,-45 45,-17 48,-5 63,1 62,9 53,22 30,32 13,56 -14,61 -39,41 -60,34 -50,22 -76,15 -55,1 -71,-6',
		) +
		poly(
			'#edcec3',
			'-69,-5 -44,10 -53,20 -37,27 -14,53 -39,41 -60,34 -50,22 -76,15 -55,1',
		) +
		poly(
			'#eedcd4',
			'-31,-30 -14,-58 31,-52 61,-36 41,-35 58,-18 28,-28 24,-15 6,-30 -12,-19 -6,-38',
		) +
		ear +
		poly(
			'#ffffff',
			'-46,-22 -24,-51 -37,-53 -7,-65 4,-78 12,-59 35,-65 29,-56 61,-42 45,-40 62,-24 28,-33 21,-20 6,-36 -15,-25 -8,-44',
		) +
		poly('#f6eae3', '-37,-53 -7,-65 4,-78 1,-59 -24,-51')
	);
}
function guestHead(k) {
	if (k === 'cream') return creamHead();
	const special = streetHead(k, ...coats[k]);
	if (special) return special;
	if (k === 'patch') {
		const [ivory, cool, pale] = coats[k];
		const copper = '#ef8451';
		const charcoal = '#3d3132';
		const ear =
			poly(
				ivory,
				'-23,6 -25,-3 -22,-15 -15,-23 -6,-26 6,-26 17,-20 23,-10 24,4 18,16 5,23 -9,22 -18,16',
			) + poly(cool, '-14,1 -14,-7 -7,-15 4,-16 13,-11 15,-4 14,5 3,13 -6,11');
		const stripes =
			poly(copper, '5,-26 12,-23 -3,-6 -9,-10') +
			poly(copper, '16,-20 20,-15 7,1 1,-2') +
			poly(copper, '23,-10 24,-3 14,9 10,5');
		const stud =
			poly('#124768', '-8,0 -5,-6 2,-8 8,-3 8,3 3,8 -4,7') +
			poly('#0da6c6', '-5,-1 -2,-5 4,-5 6,0 2,5 -4,4') +
			poly('#9decf2', '-1,-4 3,-4 3,-1 0,0');
		const nearEar =
			ear +
			poly(copper, '8,-25 14,-22 9,-13 3,-16') +
			poly(copper, '-22,-15 -18,-20 -12,-13 -16,-8') +
			circle(-4, -19, 2.3, '#0aaeb6') +
			circle(-10, -16, 2.1, '#0aaeb6') +
			at(-22, 1, stud);
		// Foreshorten the far stripes, keeping the orange V visible during the hug.
		const brow =
			poly(copper, '2,-41 12,-36 26,-36 31,-40 19,-19 16,-19') +
			poly(charcoal, '10,-33 24,-33 18,-23 16,-23') +
			poly(copper, '-5,-32 11,-14 -7,-22 0,-21') +
			poly(copper, '34,-30 24,-15 36,-23 32,-22');
		const cheek =
			poly(copper, '-7,1 2,2 -13,14') +
			poly(copper, '-44,4 -21,15 -44,14') +
			poly(charcoal, '-45,6 -24,15 -39,13') +
			poly(copper, '-34,19 -14,22 -26,27') +
			poly(charcoal, '-34,20 -18,23 -28,28');
		return (
			at(29, -44, ear + stripes, 0.84) +
			poly(
				ivory,
				'-58,-11 -52,-31 -39,-44 -25,-51 -5,-56 16,-53 34,-44 45,-29 50,-13 63,-9 69,-2 68,11 61,20 46,27 29,34 22,57 -35,60 -44,34 -56,21 -60,8',
			) +
			poly(pale, '-56,21 -48,-1 -34,22 -3,37 31,32 20,57 -35,60 -44,34') +
			poly(cool, '-44,34 -29,45 20,57 -35,60') +
			brow +
			cheek +
			at(-37, -41, nearEar)
		);
	}
	const [f, d, h] = coats[k];
	const round = ['patch', 'ginger', 'fold'].includes(k);
	const ear = round
		? '-45,-13 -63,-41 -61,-59 -49,-69 -35,-66 -14,-43 -9,-27'
		: '-44,-15 -60,-85 -40,-78 -9,-46 -6,-24';
	let a =
		at(46, -8, poly(d, ear), 0.83, 30) +
		poly(
			f,
			'-48,-3 -42,-34 -15,-51 18,-49 38,-31 46,-11 63,-6 66,4 53,20 26,32 10,57 -24,62 -37,36 -63,33 -51,15 -71,9 -52,-1 -61,-10',
		) +
		poly(d, '-63,33 -51,15 -24,22 -37,36 -20,57 -46,42') +
		poly(h, '-30,16 23,20 64,2 55,19 25,34 14,58 3,50 -9,64 -29,38 -49,33') +
		poly(f, ear) +
		poly(
			d,
			round
				? '-46,-29 -56,-47 -49,-60 -38,-57 -23,-37'
				: '-44,-38 -54,-76 -29,-58 -20,-43',
		) +
		poly(f, '-32,-32 -45,-56 -17,-47 -9,-68 4,-51 28,-60 23,-46 48,-34 13,-35');
	if (k === 'ginger')
		a +=
			poly(
				d,
				'-32,-37 -11,-47 -15,-20 8,-47 23,-47 8,-30 33,-38 45,-29 23,-30',
			) + poly(d, '-53,-10 -25,-2 -53,4 -35,14 -61,17');
	if (k === 'umber')
		a +=
			poly(h, '19,10 71,-6 78,3 73,13 65,19 33,29') +
			poly(d, '-59,-83 -36,-75 -46,-61') +
			poly('#ba8959', '-38,-36 -25,-57 1,-51 17,-65 12,-49 31,-39 -9,-44');
	if (k === 'ginger')
		a +=
			poly(d, '-58,-45 -60,-56 -48,-66 -36,-66 -48,-60') +
			poly(d, '-31,-47 -21,-53 -10,-20 -22,-30') +
			poly(h, '-44,4 -15,19 31,14 60,1 57,17 18,37 -17,27') +
			poly(d, '-55,-9 -24,-3 -50,2 -28,16 -55,10');
	if (k === 'snow')
		a +=
			poly(f, '-53,-47 -68,-100 -56,-83 -49,-94 -47,-73 -13,-45') +
			poly('#ddb4a9', '-53,-69 -41,-42 -26,-39') +
			poly(d, '-60,-85 -40,-78 -29,-64 -50,-69') +
			poly(
				h,
				'-53,-21 -75,-28 -57,-9 -84,-2 -61,10 -78,19 -58,24 -60,40 -41,35 -36,52 -26,33 -42,4',
			) +
			poly(
				h,
				'-34,-46 -23,-63 -4,-54 7,-72 12,-55 34,-59 22,-47 54,-34 -14,-36',
			);
	if (k === 'dragon')
		a +=
			poly(
				h,
				'-33,-35 -59,-72 -22,-57 -28,-90 4,-70 33,-88 29,-57 50,-49 41,-30',
			) + poly(d, '-51,-36 -55,-106 -33,-61 6,-54 31,-98 21,-48');
	if (k === 'detective')
		a +=
			poly('#c28c50', '-43,-39 -25,-69 13,-73 36,-54 39,-44 75,-29 34,-29') +
			line('M-17 -68L-10 -36M12 -71L26 -40', d, 4);
	if (k === 'ribbon')
		a += poly(
			'#ce4033',
			'-49,-32 40,-27 44,-13 -47,-16 -84,-46 -130,-37 -88,-64 -48,-31 -94,-10 -141,-19 -101,4 -46,-15',
		);
	if (k === 'fold')
		a +=
			poly(d, '-52,-53 -65,-66 -73,-42 -54,-18 -35,-48') +
			poly(d, '16,-52 28,-70 55,-57 57,-42 44,-29') +
			poly('#9da750', '-54,-19 -39,-25 -46,-15 -35,-16 -49,-9');
	if (k === 'snow')
		a +=
			poly(
				'#fffefa',
				'-57,1 -37,12 -21,28 7,33 36,22 19,47 32,51 7,58 -8,75 -13,59 -38,64 -31,49 -59,43 -51,35 -76,21',
			) +
			poly('#dbd4cd', '-53,34 -29,39 -38,64 -31,49 -59,43') +
			poly('#85756c', '-69,-101 -53,-85 -52,-74');
	if (k === 'crownRed') {
		a +=
			streetMane(h) +
			poly(
				'#7793c0',
				'-33,-42 -15,-31 -22,-19 1,-28 9,-20 14,-34 37,-25 29,-43',
			) +
			poly(
				paper,
				'-47,-34 -22,-60 28,-53 48,-29 23,-38 8,-25 2,-38 -21,-27 -14,-43',
			) +
			at(
				1,
				-55,
				poly(
					'#ffdc50',
					'-18,3 -31,-9 -35,-26 -28,-31 -15,-20 -10,-36 -2,-45 6,-39 13,-20 21,-28 31,-30 30,-13 18,3',
				) +
					poly('#efb33b', '-18,3 -27,-6 1,-3 22,-9 18,3') +
					line('M-32 78L-20 81L-11 77M-30 85L-18 88', '#6388cb', 4),
				0.93,
				11,
			);
	}
	if (k === 'frost') {
		a +=
			poly(
				'#728ac4',
				'-48,4 -69,31 -60,51 -70,66 -61,87 -54,78 -49,49 -57,31 -39,12',
			) +
			poly(
				'#bc4649',
				'-54,-53 -42,-73 6,-89 39,-75 54,-45 19,-55 -21,-53 -89,-60 -98,-45 -110,-53 -97,-70 -69,-79 9,-89',
			) +
			poly(
				'#fcfaf2',
				'-62,-40 -56,-54 -23,-62 13,-64 48,-56 58,-37 37,-39 19,-45 -4,-42 -20,-47 -44,-36',
			) +
			circle(-104, -47, 13, paper) +
			circle(-59, 65, 7, '#bc4649') +
			at(
				6,
				-51,
				line('M-14 0Q-5 -10 5 0Q-5 10 -14 0M5 0L13 -6V6Z', '#6b5fa4', 3),
				0.95,
				3,
			);
	}
	if (k === 'wing') {
		const antler = poly(
			'#68ccbc',
			'-11,2 -22,-19 -18,-27 -8,-20 -7,-45 0,-52 7,-48 8,-23 19,-33 23,-27 14,-9 6,3',
		);
		a +=
			streetMane(h) +
			at(24, -43, antler, 0.82, 25) +
			at(-11, -41, antler, 1, -5);
	}
	if (k === 'notch')
		a +=
			poly(d, '-55,-65 -39,-61 -52,-55') + line('M-9 -54Q-1 -84 23 -75', f, 7);
	return a;
}
function visitorSuit(k) {
	if (k === 'tiger')
		return (
			poly(
				'#e7ebed',
				'-51,-136 -29,-152 8,-137 31,-148 44,-94 40,-51 56,3 -56,7 -43,-52 -57,-88',
			) +
			poly('#c6d3df', '-52,-128 -10,-60 -36,-42 28,-31 -53,3 -43,-53') +
			poly(
				'#334d6c',
				'-15,-112 12,-104 24,-97 36,-99 29,-80 17,-88 21,-67 10,-77 -1,-68 -4,-84 -21,-82',
			) +
			poly('#934e42', '-56,-35 46,-28 55,0 -49,4 -70,54 -73,0') +
			line(
				'M-60 -22L50 -15M-59 -11L53 -4M-39 -31L-41 4M-18 -32L-18 0M5 -30L5 1M26 -28L26 0M-61 -30L-65 37',
				'#623935',
				4,
			) +
			poly('#af6752', '-54,-22 -34,-17 -17,46 -37,31') +
			line('M-38 -145Q-4 -99 38 -137', '#3b424e', 10) +
			circle(-32, -135, 20, '#353b46') +
			circle(-32, -135, 14, '#70737a') +
			circle(38, -136, 13, '#383e45')
		);
	let s = worn(k);
	const dye = clothes[k][1];
	if (k === 'headset')
		s +=
			line('M-40 -135Q-7 -104 35 -128', dye, 11) +
			circle(-9, -118, 23, dye) +
			circle(-9, -118, 17, '#f8ce6f') +
			line('M-4 -128L-13 -119L-5 -110', paper, 4) +
			circle(37, -130, 13, '#b83c39') +
			circle(37, -130, 8, paper);
	if (k === 'sunny')
		s +=
			poly(
				'#343539',
				'-60,-143 -72,-169 -28,-157 18,-158 46,-139 17,-116 -10,-99',
			) + line('M-63 -153L-5 -122L32 -133', '#707474', 5);
	if (k === 'crownRed') s += line('M-26 -128L21 -67L33 -110', '#5d8ccc', 9);
	if (k === 'frost')
		s +=
			line('M-35 -157L-56 -137L-40 -120L-54 -101L-42 -78', '#52568c', 13) +
			circle(-43, -82, 8, '#c74b3c') +
			poly('#db9a4c', '-44,-136 -68,-152 -65,-100 -33,-115') +
			circle(25, -93, 10, paper);
	if (k === 'wing')
		s +=
			poly(
				'#8b8893',
				'-38,-84 -93,-166 -91,-128 -129,-108 -93,-103 -71,-73 -57,-81',
			) +
			poly('#d2d2d7', '-43,-89 -92,-156 -81,-124 -118,-110 -88,-105 -68,-80');
	if (k === 'horn' || k === 'wing')
		s +=
			poly(
				'#b94739',
				'-58,-151 -78,-168 -50,-166 -34,-154 21,-151 46,-158 29,-126 1,-91 -19,-114 -49,-127',
			) + poly('#d96243', '-58,-151 -32,-145 17,-147 42,-155 25,-134 -25,-138');
	if (k === 'horn')
		s +=
			poly('#d9a950', '-3,-96 27,-119 36,-66 33,-6 -2,-8') +
			rect(9, -65, 17, 11, paper);

	if (k === 'notch')
		s +=
			poly('#568149', '-73,-114 -30,-102 -34,-80 -73,-91') +
			line('M-68 -107L-38 -91M-56 -91L-43 -100', '#c7d695', 2);
	if (k === 'snow')
		s +=
			line('M-63 -114L-28 -139L-14 -57L39 -114', '#403d41', 14) +
			line('M-34 -103L-28 -90', '#aaa4a1', 9) +
			at(-66, -93, penguin, 0.93, -10);
	if (k === 'coat' || k === 'detective')
		s +=
			poly('#344561', '11,-129 30,-128 21,-113 24,-71 15,-60 8,-105 16,-115') +
			line('M10 -90L22 -97', '#7a91a8', 4);
	if (k === 'satchel')
		s += at(
			-38,
			-35,
			rect(-38, -37, 80, 100, '#50616d') + rect(30, -37, 13, 100, paper),
			0.84,
			-10,
		);
	if (k === 'cream')
		s +=
			poly(
				'#d7af88',
				'-35,-89 -67,-108 -81,-133 -83,-153 -67,-166 -46,-162 -11,-147 34,-145 48,-123 23,-114 -18,-107',
			) +
			poly('#ffe9c6', '-82,-150 -62,-160 -11,-143 18,-129 -34,-118 -63,-130') +
			poly('#f4dbb7', '-80,-147 -63,-129 -35,-118 -53,-100 -71,-112') +
			poly('#fff2d4', '-39,-129 7,-139 38,-144 40,-127 4,-109') +
			line('M4 -118L10 -77M29 -125L35 -98', '#b98e68', 3) +
			line('M9 -81L10 -72M34 -100L35 -93', '#866551', 4);
	if (k === 'ginger')
		s += poly('#ecbd70', '0,-126 18,-116 26,-124 22,-101 5,-109');
	return s;
}
// Background commuters have no character colours, insignia or identifiable accessories.
function anonymousHead(i, f, d, h) {
	const ears = [
		'-50,-9 -61,-63 -50,-69 -12,-39 15,-36 38,-65 41,-19',
		'-49,-12 -59,-43 -51,-56 -36,-60 -19,-40 11,-37 25,-58 41,-53 48,-27',
		'-48,6 -76,-19 -83,-37 -51,-40 -32,-51 8,-40 47,-48 61,-24 37,-11',
		'-46,-4 -30,-73 -13,-99 -6,-86 -7,-37 12,-43 25,-92 35,-81 38,-24',
	];
	return (
		poly(f, ears[i % 4]) +
		poly(
			f,
			'-48,-22 -30,-43 0,-48 33,-36 44,-16 50,-3 66,3 62,14 33,31 14,44 6,56 -31,53 -49,19 -62,11 -50,6 -66,-11',
		) +
		poly(d, '-52,-20 -32,-28 -44,9 -61,11 -50,6 -66,-11') +
		poly(h, '-44,15 14,28 62,14 33,31 14,44 -12,42')
	);
}
function passer(i, t, x, y, s, dir, alpha) {
	const grey = (n) => `rgb(${[n, n, n].join(',')})`;
	const base = [146, 205, 114, 157, 94, 189, 126, 184, 95, 213, 139, 171][
		i % 12
	];
	const f = grey(base);
	const d = grey(base - 26);
	const h = grey(base + 21);
	const cloth = grey(61 + ((i * 43) % 115));
	const sway = sin(2.4 * t + 1.71 * i);
	const step = sin(3.9 * t + i);
	const coat =
		poly(
			cloth,
			'-75,-98 -65,-127 -28,-148 21,-148 48,-119 51,-60 70,123 54,293 -73,292 -60,19',
		) +
		poly(d, '-63,-130 -42,-153 23,-152 44,-127 12,-113 -11,-104') +
		poly(f, '-40,-156 26,-153 44,-127 4,-133 -21,-123');
	const head = at(
		0,
		-184,
		anonymousHead(i, f, d, h),
		0.87 + 0.035 * (i % 3),
		4 + 3.3 * sway + (i % 4) * 3,
	);
	const sleeve = at(
		-44,
		-104,
		poly(
			grey(78 + ((i * 43) % 115)),
			'-28,12 -22,-13 1,-25 22,-10 29,50 21,133 -19,122 -33,63',
		),
		1,
		-3 + step * (i > 7 ? 7 : 2),
	);
	return at(
		x + 3 * sway,
		y + 3 * step,
		group(`scale(${-dir} 1)`, coat + head + sleeve),
		s,
		0.65 * sway,
		alpha,
	);
}
// For a 900-unit stage, roots sit about 188 units below the eye line.
// Change magnification around the horizon instead of scaling from the feet.
const sharedLens = (w, max) => Math.min(max, Math.max(1.38, w / 340));
function streetWalk(kind, t, w, duration, dir, light = 1) {
	if (t < 0 || t > duration) return '';
	const f = t / duration;
	const u = f - 0.028 * sin(tau * f);
	const z = sharedLens(w, 2.66);
	const margin = 175 * z;
	const x = w * 0.5 + dir * (w + margin * 2) * (0.5 - u);
	const phase = u * duration * 4.9;
	const dy = 4 * sin(2 * phase);
	return metro(kind, x, 455 + z * 188 + dy, z, dir, light, phase);
}
function metro(k, x, y, s, dir, alpha = 0.8, phase = 0) {
	const m = visitor(k, dir, 0, 1, phase).replace(/#[0-9a-f]{6}/gi, cameoTint);
	return at(x, y, m, s, 0, alpha);
}
// Palette transforms repeat across hundreds of shapes. Keep colours, never frames.
function paletteFilter(convert) {
	const cache = new Map();
	return (c) => {
		if (cache.has(c)) return cache.get(c);
		const result = convert(c);
		if (cache.size < 512) cache.set(c, result);
		return result;
	};
}
const cameoTint = paletteFilter((c) => {
	const tint = shade(c, 0.66, 0.315);
	return `rgb(${[1, 3, 5].map((i) => Number.parseInt(tint.slice(i, i + 2), 16)).join(',')})`;
});
function shade(c, q, l = 0) {
	const vals = [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16));
	const m = vals[0] * 0.24 + vals[1] * 0.61 + vals[2] * 0.15;
	return `#${vals
		.map((v, i) =>
			Math.max(
				0,
				Math.min(255, Math.round(mix(mix(v, m, q), [217, 221, 221][i], l))),
			)
				.toString(16)
				.padStart(2, '0'),
		)
		.join('')}`;
}
const palettes = new Map();
function muted(art, q = 0.54) {
	if (!palettes.has(q))
		palettes.set(
			q,
			paletteFilter((c) => shade(c, q)),
		);
	return art.replace(/#[a-f0-9]{6}/gi, palettes.get(q));
}

const leaf =
	poly(
		'#ce5836',
		'0,60 -9,9 -43,11 -32,-2 -63,-24 -36,-24 -43,-53 -14,-32 0,-75 12,-29 47,-52 36,-19 66,-23 34,1 49,9 6,9',
	) +
	poly('#e98639', '0,50 -1,-74 12,-29 47,-52 36,-19 66,-23 34,1 49,9 6,9') +
	line('M0 70V-42M0 2L-28 -20M0 0L31 -19', '#8e4333', 3);
const dripper =
	poly('#dbe5e9', '-48,-19 47,-19 29,5 56,56 38,69 -42,69 -58,55 -31,6') +
	poly('#705043', '-44,31 41,31 52,55 37,65 -40,65 -53,55') +
	line('M35 -7Q89 -3 56 42', paper, 8) +
	poly('#c37a55', '-69,-80 69,-80 30,-21 -27,-21') +
	poly('#f9cea1', '-62,-79 23,-80 -27,-21') +
	rect(-49, -26, 99, 11, navy);
const beer =
	poly('#f8e6c3', '-44,-72 44,-72 30,68 -30,68') +
	poly('#cb6c2c', '-37,-47 37,-47 24,59 -24,59') +
	poly('#f9b442', '-37,-47 -4,-47 -16,56 -24,59') +
	line('M-28 -37L-20 43', paper, 4);
const cake =
	poly('#e6a974', '-82,-22 82,-22 80,46 -82,46') +
	rect(-81, 8, 162, 10, paper) +
	poly(
		paper,
		'-82,-22 -61,-38 66,-38 82,-22 82,-5 35,-13 5,-2 -42,-14 -82,-5',
	) +
	repeat(3, (i) =>
		at(
			(i - 1) * 42,
			-44,
			rect(-4, -35, 8, 43, blue) + poly('#ffad3c', '0,-36 -8,-48 2,-64 8,-48'),
		),
	) +
	rect(-99, 47, 198, 9, paper);
const crown =
	poly('#daa24a', '-56,0 -64,-50 -26,-27 -2,-71 22,-31 58,-55 49,0') +
	poly('#fbd77c', '-26,-27 -2,-71 22,-31 0,-19');
const cards =
	poly('#415983', '-61,-58 17,-71 36,36 -44,46') +
	at(
		13,
		5,
		rect(-42, -57, 84, 114, '#ffe09b') +
			rect(-35, -49, 70, 66, sky) +
			at(0, -16, glint(), 0.8) +
			rect(-34, 28, 51, 5, gold),
		1,
		14,
	);
const stage =
	rect(-202, -158, 404, 324, '#343155') +
	repeat(7, (i) =>
		at(
			-171 + 57 * i,
			-126,
			poly(i % 2 ? '#ed9b70' : '#a3bde8', '0,0 -14,0 -24,214 62,214', 0.72),
			1,
			(i - 3) * 9,
		),
	) +
	repeat(9, (i) =>
		at(
			i * 45 - 180,
			145,
			poly('#282440', '-22,21 -25,-28 0,-48 26,-25 23,21') +
				line('M-7 -5L-17 -75', night, 7) +
				line('M-17 -72L-23 -112', i % 2 ? '#ffc373' : '#99edff', 6),
		),
	);
function snap(k) {
	let p = '';
	if (k === 0)
		p =
			rect(-202, -158, 404, 324, '#4b3937') +
			repeat(8, (i) =>
				circle(
					i * 48 - 165,
					-101 + 21 * cos(i * 6.2),
					12 + (i % 3) * 4,
					'#fad29d',
					0.44,
				),
			) +
			at(-72, 23, beer, 1.46, 13) +
			at(69, 32, beer, 1.34, -13) +
			at(0, -100, glint('#ffe3a5'), 0.65);

	if (k === 2) p = stage;
	if (k === 3)
		p =
			rect(-202, -158, 404, 324, '#a3b3bf') +
			poly('#f4ce89', '-202,67 202,39 202,164 -202,164') +
			poly('#fff4d1', '-132,164 117,52 138,53 0,164') +
			repeat(6, (i) =>
				at(
					-169 + 72 * i,
					0,
					poly('#705043', '-8,121 -4,-124 9,-98 3,121'),
					0.9,
					i * 3 - 6,
				),
			) +
			repeat(48, (i) =>
				at(
					((i * 83) % 346) - 173,
					-126 + ((i * 55) % 117),
					leaf,
					0.32 + (i % 3) * 0.15,
					i * 77,
				),
			) +
			at(82, 36, leaf, 1.24, 24);
	if (k === 4)
		p =
			rect(-202, -158, 404, 324, '#8a9bba') +
			poly('#365077', '-166,165 -158,83 -98,41 -57,55 -17,107 -5,165') +
			poly('#e6a974', '-137,54 -34,55 -17,85 -117,93') +
			at(-76, -4, wolf(1, 4), 1.31) +
			at(-92, -58, crown, 1.17, -8) +
			at(94, 113, cake, 0.95) +
			at(133, -85, glint(), 0.92);
	if (k === 5)
		p =
			rect(-202, -158, 404, 324, '#c8ad8d') +
			line('M-169 -148V146H173V-148', '#856347', 9) +
			[0, 1, 'wolf', 2]
				.map((k, i) =>
					at(
						-119 + 78 * i,
						76 + (i % 2) * 12,
						poly(
							['#636363', '#a7a7a7', denim, '#464646'][i],
							'-54,132 -48,20 38,10 48,132',
						) +
							at(
								0,
								-64,
								k === 'wolf'
									? wolf(1, 4)
									: anonymousHead(
											k,
											['#e9e9e9', '#575757', '#b0b0b0'][k],
											'#777777',
											'#d9d9d9',
										),
								0.9,
							),
						0.68,
						i * 6 - 10,
					),
				)
				.join('') +
			at(12, 50, camera, 0.42) +
			at(34, 29, glint(), 0.8);
	if (k === 6)
		p =
			rect(-202, -158, 404, 324, '#ab9884') +
			at(-62, 28, dripper, 1.62) +
			line('M-58 -97Q-51 -137 76 -141', '#f8eccc', 5) +
			at(105, 79, mug, 1.57);
	if (k === 1) return photo(1);
	return (
		rect(-230, -183, 460, 402, '#251c19', 0.12) +
		rect(-226, -187, 452, 397, paper) +
		p
	);
}
const pictures = [1, 2, 3, 5, 0];
const prints = [];
function photoPrint(index) {
	prints[index] ??= muted(snap(pictures[index]), 0.29);
	return prints[index];
}
function stack(p, w = 1600) {
	const z = Math.min(1.34, w / 681);
	const leave = gather(0.8, 0.998, p);
	const photos = repeat(5, (i) => {
		const delay = i * 0.152;
		const u = clamp((p - delay) / 0.17);
		const f = glideOut(0, 1, u);
		const settle = sin(PI * ease(0.31, 1, u));
		const offset = 44 * (i - 2);
		return at(
			offset - 15 * settle,
			12 * i - 34 + (f - 1) * 515 + 18 * settle,
			photoPrint(i),
			1,
			[-16, 12, -8, 5, -3][i] - 23 * (1 - ease(0, 0.72, u)) + 4.2 * settle,
			ease(0, 0.42, u),
		);
	});
	return at(
		w * 0.5 - w * 0.08 * leave,
		430 + (513 + 385 * z) * leave - 12 * sin(PI * ease(0.74, 0.87, p)),
		photos,
		z,
		8 * leave,
	);
}
function wardrobe(n, p, w) {
	const roles =
		n === 10
			? ['wolf', 'cafe', 'travel']
			: ['wolf', 'cafe', 'travel', 'trainer', 'wolf'];
	const time = p * roles.length;
	const beat = Math.min(roles.length - 1, Math.floor(time));
	const z = portraitZoom(w, 3.03) * (1 + 0.054 * ease(0.07, 0.91, p));
	// Keep the head on the same registration point through each costume cut.
	const body = facing(
		time,
		-2 + 2.7 * sin(time * 1.85),
		false,
		roles[beat],
		0.33,
	);
	return at(w / 2 - 5 * z, 429 + z * 160, body, z);
}
// All the roles share one pin position, local to the jacket or the apron.
const rolesOnPins = [
	['wolf', 'Tito', blue, paper, at(0, 0, blossom(1), 0.057)],
	['travel', '头头', '#eddfbb', '#513133', at(0, 0, leaf, 0.067, -18)],
	['trainer', 'Tito_XD', navy, '#c7e4dc', at(0, 0, glint('#a6d4cb'), 0.16)],
	[
		'wolf',
		'yours',
		'#a54d32',
		'#ffecd3',
		at(0, 0, petal([paper, oat, gold]), 0.145, -38),
	],
	['cafe', 'Tito', blue, paper, at(0, 0, mug, 0.108)],
];
function badge(p, w) {
	const moment = 4.84 * p;
	const slot = Math.floor(moment);
	const u = moment - slot;
	const [role, name, field, dye, mark] = rolesOnPins[slot];
	const last = slot === 4;
	const width = last ? 31 : 35;
	const height = last ? 12 : 14;
	const appear = slot === 0 ? 1 : glideOut(0, 0.27, u);
	const leave = last ? 0 : gather(0.79, 1, u);
	const turn = 1 - appear - leave;
	const flap = cos(turn * PI * 0.5);
	const spring = slot === 0 || u >= 0.525 ? 0 : sin(PI * ease(0.255, 0.525, u));
	const pulse = sin(PI * ease(0.09, 0.48, u));
	const fontSize = name.length > 5 ? 5.7 : 8.1;
	const tag =
		rect(-width / 2, -height / 2 + 1, width, height, dark, 0.26) +
		rect(-width / 2, -height / 2, width, height, field) +
		rect(-width / 2, -height / 2, width, 0.85, dye, 0.49) +
		at(-width * 0.31, 0, mark) +
		txt(width * 0.144, fontSize * 0.34, name, fontSize, dye);
	const fixing = rect(-3, -8, 6, 3.3, ash) + rect(-2, -8, 4, 1, paper);
	const pin = at(
		last ? 16 : 30,
		-78,
		fixing + group(`scale(1 ${Math.max(0.065, flap)})`, tag),
		1 + 0.066 * pulse,
		-6 * turn + 1.4 * pulse - 2.9 * spring,
	);
	const hero = facing(
		0.64 * moment,
		4 - 5 * ease(0.14, 0.77, p),
		false,
		role,
		0.1,
		0,
		pin,
	);
	const lens = mix(
		portraitZoom(w, 3.32),
		portraitZoom(w, 3.25),
		ease(0.7, 1, p),
	);
	return at(
		w / 2 - 11 * lens,
		450 + lens * mix(147, 158, ease(0.7, 1, p)),
		hero,
		lens,
	);
}
// One head and one shoulder pivot for the entire move. Match cut the outfit
// on the fastest part of each rise, then hold the new height for a beat.
function growing(p, w) {
	const first = ease(0.18, 0.435, p);
	const second = ease(0.54, 0.82, p);
	const g = (first + second) * 0.5;
	const age = Number(first >= 0.48) + Number(second >= 0.48);
	const ruler = Math.min(w * 0.89, w / 2 + 360);
	const x = Math.max(w * 0.36, w * 0.5 - Math.min(104, w * 0.1));
	const lens = (v) => Math.min(mix(1.96, 3.18, v), w / (156 + 45 * v));
	const headY = 509 - 205 * g - 4 * sin(PI * first) - 5 * sin(PI * second);
	const zoom = lens(g);
	const headScale = 1.19 - 0.19 * g;
	const pitch = -9 + 9 * g - 3 * (sin(PI * first) + sin(PI * second));
	const head = nape() + at(9, -184, wolf(1 + 2.8 * p, pitch), headScale);
	const sleeve = limb(-36, -116, -7, 10, -1);
	const cloth = (a, b, c, d) =>
		sleeve
			.replaceAll(denim, a)
			.replaceAll(sky, b)
			.replaceAll(navy, c)
			.replaceAll('#466c96', d);
	const shirt =
		poly(
			'#fffaf0',
			'-58,-127 -44,-142 -10,-151 25,-146 52,-121 55,-81 49,-69 60,4 21,10 -65,8 -57,-52',
		) +
		poly('#d6d7d2', '-63,6 14,-69 -23,-9 44,-32 55,5 -4,11') +
		poly('#e3e4dc', '46,-116 55,-81 49,-69 32,-48');
	let chest;
	let trim;
	let arm;
	if (age === 0) {
		// Saffron jersey, indigo bib and a little star pocket.
		chest =
			shirt.replace('#fffaf0', '#ebb552') +
			poly('#577f89', '-44,-115 -13,-121 47,-117 56,-85 52,-70 64,4 -61,9') +
			line('M-27 -144L-15 -102M33 -142L42 -109', '#426572', 12) +
			circle(-13, -107, 5, paper) +
			circle(42, -107, 5, paper) +
			poly('#395c6c', '0,-87 43,-88 39,-55 22,-47 3,-56') +
			at(
				22,
				-70,
				poly(
					'#ffe09a',
					'0,-13 4,-4 14,-3 7,4 8,13 0,9 -9,13 -7,4 -14,-3 -4,-4',
				),
			);
		trim = poly('#bb653b', '-48,-155 -5,-141 31,-148 35,-138 1,-128 -45,-144');
		arm =
			cloth('#e6a343', '#ffda88', '#b4653c', '#efb34c') +
			line('M-65 -84L-15 -78M-69 -65L-16 -59', paper, 8);
	} else if (age === 1) {
		chest =
			shirt +
			line('M8 -124L18 3', '#adbcc6', 2) +
			poly('#344b6b', '6,-135 29,-134 22,-119 34,-59 24,-44 13,-62 16,-119') +
			line('M16 -88L25 -93M18 -76L28 -81', '#91b5cb', 4) +
			poly('#abc3cd', '-8,-81 8,-83 9,-63 2,-57 -9,-65') +
			line('M-9 -82L8 -84', denim, 3);
		trim =
			poly(
				'#b4c8d6',
				'-39,-151 15,-136 32,-151 44,-118 20,-128 2,-108 -34,-129',
			) +
			poly(
				'#fffdfa',
				'-40,-155 16,-139 1,-115 -32,-133 31,-152 42,-123 19,-136 16,-139',
			);
		arm =
			cloth('#eaeeeb', '#fffdf6', '#8fa3b6', '#d4dfe3') +
			line('M-62 -126L-15 -118M-64 -115L-16 -107', denim, 5) +
			poly('#2d5275', '-47,-96 -26,-93 -30,-76 -41,-72 -49,-81') +
			line('M-44 -89L-32 -87', paper, 3);
	} else {
		chest = jacket(0);
		trim = collar();
		arm = sleeve;
	}
	const hips =
		poly(
			age === 0 ? '#486677' : age === 1 ? navy : tan,
			'-53,-19 52,-18 66,205 -64,205',
		) +
		poly(
			age === 0 ? '#36565d' : age === 1 ? '#1d3146' : '#947e5f',
			'-51,-8 51,0 16,15 39,39 -1,13 -54,47',
		);
	const marks = repeat(24, (i) =>
		rect(ruler, 61 + 35 * i, i % 4 === 0 ? 33 : 14, 2, '#a3957f', 0.64),
	);
	return (
		rect(ruler, 30, 2, 870, sand) +
		marks +
		repeat(3, (i) => {
			const v = i / 2;
			const done = ease([0.01, 0.4, 0.8][i], [0.11, 0.5, 0.9][i], p);
			return rect(
				ruler - 12,
				509 - 205 * v - (78 - 5 * v) * (1.19 - 0.19 * v) * lens(v),
				46 * done,
				4,
				blue,
				done,
			);
		}) +
		at(x - 9 * zoom, headY + zoom * 184, hips + chest + head + trim + arm, zoom)
	);
}
function everyday(n, p = 0.61, w = 1600) {
	if (n === 10) return wardrobe(n, p, w);
	if (n === 28) return buildPace(p, w);
	if (n === 14) return growing(p, w);

	if (n === 18) return badge(p, w);
	if (n === 29) return stride(p, w);
}
// Stance follows the ground at a constant velocity. The toe leaves last.
// One continuous phase controls each heel and the opposite shoulder.
// Positive lead means the near shoe is ahead of the far shoe.
function gait(cycle, speed, blend) {
	const phase = cycle - Math.floor(cycle);
	const stride = 45 + 31 * speed;
	const stance = 0.594 - 0.18 * speed;
	const height = mix(
		211,
		208 - 20 * speed - cos(phase * tau * 2 - 0.95) * (2.4 + 4.8 * speed),
		blend,
	);
	const foot = (far) => {
		const u = (phase + (far ? 0.5 : 0)) % 1;
		const v = clamp((u - stance) / (1 - stance));
		const step = stride * (1 - (2 * u) / stance + (2 * ease(0, 1, v)) / stance);
		const toe = (9 + 21 * speed) * sin(v * PI) ** 2 * (1.45 - 1.8 * v);
		const lift =
			(13 + 34 * speed) * sin(v * PI) ** 2 * (1.37 - 0.8 * v) +
			Math.max(0, 43 * sin(toe * rad));
		return {
			x: mix(far ? 25 : -25, step, blend),
			y: height - lift * blend,
			toe: toe * blend,
		};
	};
	const near = foot(false);
	const far = foot(true);
	const lead = clamp(0.5 + (near.x - far.x) / (4 * stride)) * 2 - 1;
	const swing = lead * (16 + 22 * speed);
	const bend = blend * (9 + 42 * speed);
	return {
		near,
		far,
		height,
		lead,
		nearArm: [-11 - swing, 7 - swing + bend],
		farArm: [-11 + swing, 7 + swing + bend],
	};
}

function runningLook(
	role,
	elapsed,
	sw,
	upright,
	tear,
	{ neckTilt, nearArm, bob, orb = '', hem },
) {
	const tilt = neckTilt ?? -16 + 2 * sw - 6 * upright;
	let shirt = hem == null ? jacket() : group(`rotate(${hem} 0 -130)`, jacket());
	let neck = collar();
	let head = profile(elapsed, tilt);
	let arm = nearArm ?? limb(-26, -117, -12 + sw * 43, 60 + sw * 49, -1);
	if (role === 'cafe') shirt += apron;
	if (role === 'travel' || role === 'trainer') {
		const forest = role === 'travel';
		const tint = (art) =>
			art
				.replaceAll(denim, forest ? '#526456' : '#b56544')
				.replaceAll(navy, forest ? '#344638' : '#573d3c')
				.replaceAll(sky, forest ? '#839777' : '#e8975f')
				.replaceAll('#466c96', forest ? '#587863' : '#bd8156');
		shirt = tint(shirt);
		arm = tint(arm);
		neck = forest ? scarf : tint(neck);
		if (!forest) {
			head =
				nape('#536583') +
				at(
					3,
					-161,
					at(7, -26, animal('hyena'), 0.86) +
						poly(
							'#a15338',
							'-32,-61 -18,-77 16,-81 43,-71 54,-55 78,-48 59,-45 3,-54',
						) +
						poly(oat, '-16,-78 5,-83 17,-57 -8,-56'),
					1,
					tilt,
				);
			shirt +=
				line('M-25 -137L43 -31', '#453738', 10) + rect(16, -65, 19, 14, oat);
		}
	}
	return (
		wornPack(bob, orb, elapsed, sw) +
		shirt +
		packStrap +
		head +
		neck +
		tear +
		arm
	);
}
function celebration(t, w) {
	if (t < 6.31) return '';
	const colours = [
		'#d47243',
		'#eca350',
		'#5982af',
		'#80bba9',
		'#f8f4e9',
		'#b35242',
		'#ddb156',
	];
	const count = w > 800 ? 162 : 94;
	// Stagger two bursts on each side. Gravity takes over after the streamers unfurl.
	return repeat(count, (i) => {
		const side = i % 2 ? 1 : -1;
		const late = i % 5 === 0;
		const sec =
			t -
			6.31 -
			0.23 * rand(i + 5) -
			(late ? 0.42 : 0) -
			(side > 0 ? 0.067 : 0);

		const v = rand(i + 33);
		const q = rand(i + 396);
		const k = 1 - Math.exp(-sec * 1.96);
		const x =
			w * (0.5 + side * 0.51) -
			side * w * (0.13 + 0.49 * v) * k +
			sin(sec * 4 + i) * 22 * k;
		const y = 789 - (759 + 708 * q) * sec + (499 + 114 * v) * sec * sec;
		const hidden = sec < 0 || sec > 3 || y > 951 || y < -65;
		const size = (0.54 + 1.25 * rand(i + 9)) * Math.min(1.1, w / 730 + 0.23);
		const c = colours[i % 7];
		const roll = hidden ? 0 : sin(sec * (8 + q * 6) + i * 1.13);
		const shape =
			i % 13 === 0
				? glint(c)
				: i % 11 === 0
					? line('M-9 -35Q17 -26 0 -9T6 22', c, 4)
					: group(
							`scale(${0.14 + 0.86 * Math.abs(roll)} 1)`,
							poly(c, '-6,-13 7,-11 4,13 -7,12') +
								poly('#fff9dc', '-6,-13 7,-11 -7,12', 0.32),
						);
		// Keep a fixed slot per streamer so the whole runner isn't reparsed on entry/exit.
		if (hidden) return at(0, 0, shape, 1, 0, 0);
		return at(
			x,
			y,
			shape,
			size,
			i * 73 + side * sec * (170 + 201 * q),
			1 - ease(1.93, 2.64, sec),
		);
	});
}
function sprintTear(t) {
	const q = ease(2.26, 4.6, t);
	return line(
		`M25 -181 Q24 -174 ${24 - 12 * q} ${-172 + 14 * q}`,
		'#b5d6ed',
		1.8,
		sin(PI * q),
	);
}
function sprint(t, w, role = 'wolf') {
	if (t < launchTime) return carry(runStart + t, w);

	// One camera and one continuous running cycle, even across the edit at 180.8.
	const impact = 6.36;
	const after = Math.max(0, t - impact);
	const coast = (time) => {
		const dt = Math.max(0, time - impact);
		return (
			Math.min(time, impact) + 0.112 * dt + 0.198 * (1 - Math.exp(-dt / 0.223))
		);
	};
	const elapsed = coast(t);
	const through = 1 - Math.exp(-after * 0.86);
	const leanIn = ease(5.87, 6.27, t) * (1 - ease(6.27, 6.57, t));
	const upright = ease(impact + 0.22, 9.52, t);
	const ph = elapsed * 2.07;
	const sw = sin(ph * tau);
	const zoom = chaseZoom(w);
	const tear = sprintTear(t);
	const { near, far } = gait(ph + 0.25, 1, 1);
	const legs =
		leg(9, 0, far.x, far.y, 1, true, far.toe) +
		leg(-9, 0, near.x, near.y, 1, false, near.toe);
	// Keep the stride on the song clock. Fabric follows the shoulders, then the tail.
	const follow = ease(launchTime, launchTime + 0.38, t);
	const clothTime = coast(t - 0.055 * follow);
	const tailTime = coast(t - 0.1 * follow);
	const settle = (delay) => {
		const dt = Math.max(0, after - delay);
		return sin(dt * 8) * Math.exp(-dt * 3.6);
	};
	const recoil = settle(0.055);
	const hem = 1.15 * follow * sin(clothTime * 2.07 * tau) - 4.2 * recoil;
	const sway = 0.09 * sin(tailTime * 2.07 * tau) - 1.85 * settle(0.1);
	const lower = legs + tail(tailTime * 0.47, sway);
	const bob = 2.4 * sin(2 * tau * ph - 0.6) + 6 * recoil;
	const top = runningLook(role, elapsed, sw, upright, tear, { hem, bob });
	const cross = ease(5.55, 6.76, t);
	const split = ease(6.33, 7.26, t);
	const still = elapsed;
	const cx = chaseX(w, cross);
	const air = repeat(12, (i) =>
		rect(
			w - ((elapsed * 2120 + i * 219 + 20 * (w + 480)) % (w + 480)),
			83 + i * 72,
			417,
			4 + 5 * rand(i),
			paper,
			0.87,
		),
	);
	const angle = 28 + 1.8 * leanIn - 11 * upright;
	const runZoom = zoom * (1 - 0.076 * through);
	const offset = 187 * sin(angle * rad) + 5;
	const torso = at(
		cx - offset * runZoom + Math.min(126, w * 0.041) * through,
		448 +
			chaseOffsetY(w) +
			161 * runZoom +
			17 * cos(2 * tau * ph) -
			18 * through,
		lower + at(0, 0, top, 1, angle),
		runZoom,
	);
	const knot = cx + zoom * 12 + (w * 0.5 + 100) * (1 - ease(5.5, 6.39, t));
	const cut = zoom * (83 * split + 55 * through);
	const yy = 518 + zoom * 26 + 74 * after ** 1.38;
	const thick = 23 * zoom;
	const band = (x, y, s, h, dye, fold, dir) => {
		const strip = poly(
			dye,
			[
				[x, y],
				[s, h],
				[s + dir * thick * 0.58 * split, h + thick * 0.42],
				[s - dir * thick * 0.08 * split, h + thick],
				[x, y + thick],
			].join(' '),
		);
		return (
			strip +
			poly(
				fold,
				[
					[x, y],
					[s, h],
					[s + dir * thick * 0.4 * split, h + thick * 0.3],
				].join(' '),
			)
		);
	};
	const left = band(
		-5,
		yy + 19,
		knot - cut * 0.49,
		yy + cut * 0.38,
		'#c7663d',
		'#de8d50',
		-1,
	);
	const right = band(
		Math.max(w + 5, knot + cut * 0.56),
		yy - 42,
		knot + cut * 0.56,
		yy - cut * 0.24,
		'#e49350',
		'#ecab6e',
		1,
	);
	const scraps =
		split === 0
			? ''
			: repeat(32, (i) =>
					at(
						knot +
							zoom * split * (rand(i) * 234 - 139) -
							after * (35 + rand(123 + i) * 133),
						yy +
							(rand(i + 91) * 165 - 51) * zoom * split +
							after * after * (rand(i + 215) * 60 - 37),
						poly([gold, paper, '#b65637'][i % 3], '-7,-3 11,-7 6,6'),
						split * zoom * (0.32 + 0.51 * rand(i + 1)),
						i * 91 + still * 213,
					),
				);
	const ribbon = t < 5.5 ? '' : fade(left + right, ease(5.5, 5.96, t));
	return (
		air +
		scraps +
		celebration(t, w) +
		torso +
		ribbon +
		(t > 8.78 ? rect(0, 0, w, 900, bg, ease(8.78, 9.6, t)) : '')
	);
}

const rand = (i) => {
	const n = sin(i * 129.74 + 63.7) * 43847.51;
	return n - Math.floor(n);
};
const tau = 2 * PI;
const ring = (r, c, width, a = 1) =>
	`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${a}"/>`;
// Frame 18 is the source of the fragments, including the chest pin.
function scatter(p, w, live = null, portrait = null) {
	const lens = portraitZoom(w, 3.25);
	const X = w / 2 - 11 * lens;
	const Y = 450 + 158 * lens;
	const mesh = (i, j) => [
		X + lens * (-130 + 33 * i + 12 * rand(i + 17 * j)),
		Y + lens * (-289 + 37 * j + 14 * rand(i * 9 + j)),
	];
	if (p === 0 && !live) return badge(1, w);
	const parts = [];
	let defs = live || portrait ? '' : `<g id="unfold">${badge(1, w)}</g>`;
	const add = (tr, a, art) => {
		if (live) {
			const node = live[parts.length];
			if (node.getAttribute('transform') !== tr)
				node.setAttribute('transform', tr);
			if (node.getAttribute('opacity') !== String(a))
				node.setAttribute('opacity', a);
			parts.push('');
		} else parts.push(group(tr, art, a));
	};
	for (let j = 0; j < 9; j++)
		for (let i = 0; i < 8; i++) {
			const A = mesh(i, j);
			const B = mesh(i + 1, j);
			const C = mesh(i + 1, j + 1);
			const D = mesh(i, j + 1);
			if (A[1] > 927 || A[0] > w + 36 || B[0] < -36) continue;
			for (let k = 0; k < 2; k++) {
				const n = 16 * j + i * 2 + k;
				const id = `shard${n}`;
				const v =
					(i + j) % 2 ? (k ? [A, B, D] : [B, C, D]) : k ? [A, B, C] : [A, C, D];
				const x = (v[0][0] + v[1][0] + v[2][0]) / 3;
				const y = (v[0][1] + v[1][1] + v[2][1]) / 3;
				const u = rand(n + 43);
				const h = rand(n + 15);
				const r = rand(n + 7);
				// Two corners of the sleeve lift first. The gust crosses the chest
				// around 1:50, then the heavier folds drift out after the light ones.
				const corner = i === 5 && (j === 5 || j === 6) && k === 1;
				const start = corner
					? 0.055 + (6 - j) * 0.067
					: 0.215 + 0.165 * (1 - i / 7) + 0.09 * (1 - j / 8) + 0.048 * r;
				const duration = corner ? 0.44 : 0.19 + 0.225 * h;
				const q = clamp((p - start) / duration);
				const curl = sin(PI * ease(start - 0.045, start + 0.062, p));
				const travel = ease(0, 1, q);
				const s = travel + (corner ? -0.36 : 0.62) * travel * (1 - travel);
				const air = sin(PI * s);
				const dx = (w * 0.41 + 240 + 220 * u) * s + air * (113 * r - 72);
				const dy =
					-s * (232 + 443 * h) +
					air * (159 * sin(n * 7) - 84) +
					65 * sin(2 * PI * s) * u -
					6 * curl;
				const dim = 1 - ease(0.58, 1, q);
				const shrink = 1 - 0.61 * s;
				const angle = s * (u * 235 - 101) + air * (r - 0.5) * 58 - 5 * curl;
				const sy = shrink * (1 - 0.71 * air * h - 0.11 * curl);
				if (portrait) {
					if (!dim) continue;
					const { ctx, sheet, left, top, span } = portrait;
					ctx.save();
					ctx.translate(x + dx, y + dy);
					ctx.rotate(angle * rad);
					ctx.scale(shrink, sy);
					ctx.globalAlpha = dim;
					ctx.beginPath();
					for (const [a, b] of v) ctx.lineTo((a - x) * 1.037, (b - y) * 1.037);
					ctx.clip();
					ctx.drawImage(sheet, left - x, top - y, span, span);
					ctx.restore();
					continue;
				}
				const tr = `translate(${x + dx} ${y + dy}) rotate(${angle}) scale(${shrink} ${sy}) translate(${-x} ${-y})`;
				if (!live)
					defs += `<clipPath id="${id}"><polygon points="${v.map(([a, b]) => [x + (a - x) * 1.037, y + (b - y) * 1.037].join(',')).join(' ')}"/></clipPath>`;
				add(
					tr,
					dim,
					live
						? ''
						: `<g clip-path="url(#${id})"><use href="#unfold" xlink:href="#unfold"/></g>`,
				);
			}
		}
	for (let i = 0; i < 67; i++) {
		const q = ease(0.18 + 0.24 * rand(i + 4), 0.59 + 0.27 * rand(i + 57), p);
		const a = 2.4 * i + q * 2.2;
		const x =
			w / 2 + (rand(i + 62) - 0.5) * 369 + q * (0.41 * w + 56) + sin(a) * 84;
		const y = 394 + 477 * rand(i + 44) - 316 * q + 149 * sin(a);
		add(
			`translate(${x} ${y}) rotate(${i * 25 + 289 * q}) scale(${1.1 + 0.82 * rand(i + 19)})`,
			0.81 * sin(PI * q),
			live ? '' : poly([navy, paper, denim, tan][i % 4], '-9,3 -4,-6 11,1 0,6'),
		);
	}
	const z = portraitZoom(w, 3.21);
	const last = ease(0.62, 0.974, p);
	add(
		`translate(${w / 2 + 6 * z + sin(PI * last) * w * 0.108} ${419 - 42 * z - 121 * (1 - last)}) rotate(${51 - 119 * (1 - last)}) scale(${0.72 * z})`,
		ease(0.6, 0.77, p),
		live ? '' : petal(blues),
	);
	if (portrait) return parts.join('');
	return live
		? ''
		: `<defs>${defs}</defs><g id="paper-flight">${parts.join('')}</g>`;
}
// The lone petal drops into a ripple. Pools of light reveal the next close-up.
function resolvePaper(p, w) {
	const z = portraitZoom(w, 3.21);
	const contact = 0.302; // 1:58.31
	const fall = mix(ease(0, contact, p), gather(0, contact, p), 0.45);
	const ox = w * 0.32;
	const oy = 640;
	const last = at(
		mix(w / 2 + 6 * z, ox, fall) + sin(2 * PI * fall) * z * 37,
		mix(419 - 42 * z, oy, fall),
		at(0, 0, petal(blues), 0.72, 51 + fall * 306),
		z,
		0,
		1 - ease(contact - 0.018, contact + 0.018, p),
	);
	let mask = '';
	let drops = '';

	for (let i = 0; i < 4; i++) {
		const age = p - contact - 0.046 * i;
		const k = mix(ease(0, 0.335, age), glideOut(0, 0.335, age), 0.54);
		const radius = 7 + 492 * k;
		drops += at(
			ox,
			oy,
			`<ellipse rx="${radius}" ry="${radius * 0.24}" fill="none" stroke="${blue}" stroke-width="${3.8 - 2.2 * k}"/>`,
			1,
			0,
			0.74 * glideOut(0, 0.046, age) * (1 - ease(0.19, 1, k)),
		);
	}
	for (let i = 0; i < 45; i++) {
		const angle = i * 2.39996;
		const d = sqrt((i + 0.7) / 45);
		const x = w * (0.41 + 0.6 * d * cos(angle));
		const y = 430 + 545 * d * sin(angle);
		const delay = 0.29 + 0.24 * d + 0.08 * rand(i + 6);
		const r = ease(delay, delay + 0.3, p);
		const px = mix(ox, x, r) + sin(PI * r) * 86 * sin(angle);
		const py = mix(oy, y, r) - sin(PI * r) * 125;
		const size = (0.3 + rand(i + 5)) * (8 + 21 * d);
		drops += at(
			px,
			py,
			i % 4
				? circle(0, 0, size, [denim, sky, paper, oat][i % 4])
				: ring(size, blue, 2),
			1,
			0,
			0.67 * sin(PI * r),
		);
		mask += circle(px, py, (size + 97) * ease(0.22, 1, r), 'white');
	}
	mask += circle(
		ox,
		oy,
		Math.hypot(w * 0.69, oy) * ease(0.57, 0.94, p),
		'white',
	);
	const image = p > 0.29 ? portrait(0, w) : '';
	const art =
		p >= 0.94
			? image
			: `<defs><clipPath id="pools">${mask}</clipPath></defs><g clip-path="url(#pools)">${image}</g>`;
	return drops + art + last;
}

// The summit gets the whole last line. All cues below use the song clock.
const skyStart = cuts[25];
// Times relative to 02:19.50. Overlap the end of the tilt with the entrance.
// First the call in the sky, then the catch at 02:22.17. The white
// flash peaks on the next phrase at 02:24.00, after the push into the screen.
const deviceCue = {
	sky: 1.315,
	enter: 0.62,
	hinge: 1.55,
	open: 2.43,
	drop: 0.36,
	land: 2.67,
	burst: 4.43,
};
const burstAt = deviceCue.burst;
function summitClock(pos) {
	return mix(10.2, 17.95, (pos - cuts[22]) / (skyStart - cuts[22]));
}
function scene(n, p = 0.5, w = 1600) {
	if (n === 19 || n === 20)
		return (
			rect(0, 0, w, 900, bg) + (n === 19 ? scatter(p, w) : resolvePaper(p, w))
		);
	if (n >= 23 && n <= 26) {
		const pos = mix(cuts[n - 1], cuts[n], p);
		if (pos >= skyStart) return memory(pos - cuts[25], w);
		return frame(summitClock(pos), w);
	}
	if (n === 21 || n === 22)
		return frame(n === 21 ? mix(0, 5.2, p) : mix(5.2, 10.2, p), w);
	if (n === 7) return rect(0, 0, w, 900, bg) + stack(p, w);
	const art = everyday(n, p, w);
	return (
		rect(0, 0, w, 900, bg) +
		(n <= 6 ? muted(art, 0.74) : n < 17 ? muted(art, 0.29) : art)
	);
}

// Camera distance drives apparent speed. Each object travels through its own plane.
const radiant = (id, a, b) =>
	`<defs><radialGradient id="${id}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>`;
const glow = (id, r, alpha) =>
	`<circle r="${r}" opacity="${alpha}" fill="url(#${id})"/>`;

const stars3 = repeat(85, (i) =>
	at(
		1840 * (rand(i) - 0.5),
		990 * (rand(i + 272) - 0.5),
		glint(),
		0.11 + 0.36 * rand(i + 300),
		0,
		0.23 + 0.77 * rand(i + 944),
	),
);
const keypad =
	poly('#2c4057', '-133,-45 113,-45 134,39 130,55 -129,55 -144,41') +
	poly('#fff1db', '-133,-54 113,-54 134,39 -143,39') +
	repeat(4, (y) =>
		repeat(11, (x) =>
			rect(
				-126 + x * 23,
				-46 + 20 * y,
				x === 3 && y === 3 ? 104 : 18,
				15,
				x === 0 && y === 0
					? '#ea6352'
					: y === 3 && x > 3 && x < 8
						? '#8cabb7'
						: x > 8
							? '#b2c9d5'
							: '#526b7c',
			),
		),
	);
const palette3 = [
	'#edf6e7',
	'#fac75a',
	'#15527a',
	'#e7543e',
	'#ffe4b6',
	'#19768d',
	'#74d0c9',
];
// Two square plates share a pivot, offset from the centre of the display.
const bevel = (x, y, w, h, r, c) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
// A box camera with a disposable flash, a live stub and the little things from this year.
const flashback = at(
	-2,
	2,
	line('M-88 7C-179 50 -167 114 -116 98 Q-94 93 -101 14', '#2f4250', 6) +
		bevel(-102, -53, 204, 117, 14, '#2a3740') +
		bevel(-101, -58, 201, 114, 14, '#fbefd0') +
		bevel(-80, -65, 37, 10, 4, '#ec5b37') +
		rect(-100, 1, 199, 34, '#f9b03e') +
		rect(-100, 19, 199, 16, '#dc5532') +
		bevel(-91, -43, 64, 31, 5, navy) +
		rect(-86, -38, 54, 21, paper) +
		line('M-82 -29H-36', '#c6cfd1', 7) +
		bevel(57, -40, 32, 24, 4, night) +
		rect(64, -35, 18, 14, sky) +
		circle(14, 6, 48, '#193044') +
		circle(14, 6, 39, '#44535c') +
		circle(14, 6, 32, '#111b2b') +
		circle(14, 6, 21, '#225175') +
		circle(6, -2, 8, paper) +
		txt(-60, 48, 'FLASHBACK', 9, navy),
);
const livePass = at(
	0,
	0,
	rect(-117, -47, 234, 94, '#fff6de') +
		rect(-117, -47, 153, 94, '#35325a') +
		poly('#cd5862', '-117,-47 -26,-47 -114,46') +
		poly('#fda564', '-98,47 36,-25 36,13') +
		txt(-42, 6, 'LIVE', 41, paper) +
		txt(-43, 30, 'ChiliChill', 18, paper) +
		repeat(9, (i) => circle(42, -42 + i * 10, 2.3, '#998444')) +
		repeat(13, (i) => rect(56 + i * 4, -30, 1 + (i % 3), 43, night)) +
		txt(80, 34, '2026', 16, navy),
);
const pocketGame =
	bevel(-66, -66, 132, 139, 9, '#7c90a4') +
	bevel(-66, -68, 132, 135, 10, '#eff0eb') +
	line('M-48 39H-18M-33 24V54', night, 10) +
	circle(27, 43, 7, navy) +
	circle(43, 29, 7, night) +
	at(
		0,
		-28,
		bevel(-65, -65, 130, 130, 10, '#a9b3b9') +
			bevel(-62, -64, 125, 125, 8, '#f6f7f4') +
			rect(-56, -58, 113, 113, night) +
			rect(-48, -51, 96, 96, '#36587b') +
			at(0, -4, glint('#ffcf6a'), 1.16),
		1,
		24,
	);
const phones =
	at(
		-27,
		0,
		bevel(-38, -72, 76, 144, 11, '#a0b7c9') +
			bevel(-37, -75, 74, 144, 11, '#426187') +
			bevel(-31, -68, 36, 36, 7, '#6897ac') +
			circle(-21, -58, 8, night) +
			circle(-5, -42, 8, night) +
			circle(-6, -60, 4, paper),
		0.98,
		-14,
	) +
	at(
		33,
		0,
		bevel(-38, -75, 77, 155, 11, '#151e2f') +
			bevel(-34, -70, 69, 144, 8, '#ffecd2') +
			rect(-34, -58, 69, 37, '#ed7d65') +
			txt(0, -33, 'LIVE', 15, paper) +
			circle(0, 5, 17, '#ef9f68') +
			bevel(-26, 44, 54, 18, 5, '#d83f53') +
			circle(0, -65, 3, night),
		1,
		11,
	);
const glance =
	bevel(-94, -38, 188, 86, 12, navy) +
	bevel(-87, -33, 174, 72, 7, '#142132') +
	repeat(5, (y) =>
		repeat(9, (x) =>
			['001101100', '011111110', '011111110', '001111100', '000111000'][y][
				x
			] === '1'
				? rect(x * 9 - 53, y * 9 - 19, 7, 7, '#fa9275')
				: '',
		),
	) +
	line('M40 -12H65L40 14H65', '#78d7db', 6);
const reader =
	bevel(-62, -79, 124, 158, 8, '#2d3544') +
	rect(-52, -68, 104, 125, '#ede7db') +
	poly('#38465a', '-46,-20 4,-61 46,-17') +
	line('M-39 -4H39M-39 8H38M-39 20H23M-39 32H29', '#65707c', 5) +
	rect(-15, 65, 30, 4, '#aeb5ba');
const espresso =
	bevel(-73, -83, 146, 48, 5, '#586e83') +
	rect(-70, -74, 140, 32, '#c6d5d9') +
	circle(0, -58, 13, paper) +
	line('M0 -58L-7 -65', night, 3) +
	circle(46, -58, 7, '#da5541') +
	rect(-70, -35, 23, 105, denim) +
	rect(-19, -37, 42, 18, night) +
	line('M0 -26H98', night, 12) +
	rect(-77, 60, 155, 15, navy) +
	at(
		0,
		41,
		bevel(-24, -18, 50, 37, 9, paper) + line('M25 -13Q56 -11 24 7', paper, 6),
	);
const mill =
	poly('#39455b', '-46,-90 47,-90 29,-36 -30,-36') +
	rect(-40, -39, 78, 115, '#e8d0ab') +
	rect(-39, 39, 77, 37, '#653f34') +
	circle(0, -4, 25, '#705548') +
	circle(0, -4, 18, '#c49463') +
	line('M0 -4L7 -16', paper, 3);
const manualMill =
	bevel(-33, -61, 66, 138, 7, '#243b4e') +
	rect(-33, -33, 66, 46, '#c88a53') +
	rect(-33, 32, 66, 9, '#b5d4da') +
	line('M0 -61V-74L68 -91', '#454854', 8) +
	circle(69, -98, 15, '#984c35');
const scale3 =
	bevel(-76, -46, 152, 104, 9, navy) +
	bevel(-76, -55, 152, 99, 9, '#415067') +
	bevel(-68, -49, 136, 64, 5, '#28344b') +
	txt(0, 36, '18.0 g', 19, paper);
const filters =
	poly('#c09060', '-75,-49 83,-62 5,65') +
	poly('#fff4d2', '-91,-61 57,-43 -2,68') +
	poly('#ddbd89', '-91,-61 -44,-39 -2,68') +
	line('M-67 -45L-5 47', oat, 4);
const cartridge =
	poly('#172d47', '-55,-64 36,-64 55,-47 55,65 -55,65') +
	rect(-47, -45, 94, 93, '#5098c7') +
	rect(-47, -45, 94, 17, '#e4554c') +
	poly('#a7eef1', '0,41 -41,-5 -21,-21 22,-21 41,-5') +
	poly('#faf8de', '0,41 -16,-5 13,-5') +
	poly('#4873c4', '41,-5 13,-5 0,41') +
	line('M-40 -5H41', paper, 2);
const parcel =
	poly('#d6935f', '-75,-37 -14,-70 75,-41 75,42 10,79 -75,43') +
	poly('#ffd689', '-75,-37 -14,-70 75,-41 9,-7') +
	poly('#aa6243', '9,-7 75,-41 75,42 10,79') +
	line('M-44 -52L39 -24V17', '#f5e4b6', 14) +
	at(
		-30,
		12,
		rect(-22, -15, 46, 32, paper) + line('M-17 -5H13M-17 4H0', navy, 4),
		1,
		18,
	);
const pass3 =
	bevel(-86, -54, 172, 108, 9, '#1f73b6') +
	rect(-86, -24, 172, 5, paper) +
	rect(-86, 26, 172, 6, paper) +
	txt(0, 11, 'LAWSON', 25, paper);

const bill =
	poly(
		'#faf3dc',
		'-53,-73 54,-73 54,73 34,61 17,73 0,61 -22,73 -36,61 -53,73',
	) +
	line('M-39 -53H40M-39 -21H40M-39 -6H26M-39 12H32', ash, 6) +
	txt(0, 46, '- ¥', 26, '#cf5639');
const skewers = repeat(2, (i) =>
	at(
		38 * i - 19,
		0,
		line('M0 -100V111', '#9b5534', 6) +
			repeat(4, (j) =>
				at(
					0,
					37 * j - 70,
					bevel(-19, -14, 40, 30, 6, j % 2 ? '#a24d32' : '#ed8e3e') +
						line('M-12 7L-3 -8M1 8L10 -8', '#6a3b2f', 4),
					1,
					10 * j,
				),
			),
		1,
		i ? 9 : -13,
	),
);
const bottle =
	bevel(-31, -59, 62, 145, 14, '#e1eff1') +
	rect(-17, -76, 34, 21, '#aad1dc') +
	rect(-19, -88, 38, 15, '#395a93') +
	rect(-31, -22, 62, 49, '#4b89c1') +
	poly(paper, '-30,13 -12,-6 0,5 15,-12 31,13');
const bowl =
	repeat(7, (i) =>
		circle(
			-58 + i * 19,
			-20 + 11 * sin(i * 3),
			21,
			['#78a35e', '#bf693a', '#ffc355'][i % 3],
		),
	) +
	circle(6, -34, 26, paper) +
	circle(6, -35, 13, '#eead38') +
	poly('#e8e2bf', '-83,-11 86,-11 50,53 -54,53') +
	poly('#de6749', '-78,0 78,0 66,21 -67,21');
const sandwich =
	poly('#c56832', '-77,-56 70,44 67,65 -75,65') +
	poly('#88ad66', '-78,-67 62,11 75,51 -83,35') +
	poly('#ee8e43', '-73,-78 78,28 -74,28') +
	poly('#fff4ce', '-61,-57 48,19 -61,19');
const milk =
	poly('#fbefd5', '-41,-54 -13,-82 41,-54 41,74 -41,74') +
	poly('#5c93b5', '-41,-53 -14,-85 42,-54') +
	rect(-41, -21, 82, 63, denim) +
	txt(0, 16, 'Milk', 24, paper);
const suit = at(
	0,
	5,
	poly(
		'#8a7873',
		'-57,43 -61,-6 -72,-83 -21,-58 21,-58 72,-83 61,9 47,54 -6,76',
	) +
		poly(paper, '-62,14 -14,43 62,9 38,53 0,66 -52,42') +
		poly(
			blue,
			'-55,-26 -31,-62 -36,-72 -1,-62 24,-77 20,-59 65,-40 34,-42 35,-17 4,-34 -19,-19 -17,-39',
		) +
		line('M-69 -56L-54 -59M-69 -46L-54 -50', paper, 5),
);
const signing =
	rect(-65, -71, 130, 142, paper) +
	at(2, -18, suit, 0.53) +
	line('M-49 39Q18 3 -19 43T17 29Q-4 54 54 34M-17 55L43 48', denim, 4);
// Winter keepsakes. Shared stitched shapes, with separate poses for the charm and figure.
const winterBlue = '#158ccc';
const winterSky = '#46bcef';
const winterShade = '#165386';
const furInk = '#253743';
const furLight = '#455563';
const mirrorPair = (part) => part + flip(part);
const orangeEye =
	poly('#fff9de', '-13,-11 11,-4 8,6 1,11 -6,9 -12,1') +
	poly('#f47421', '-7,-9 6,-5 7,3 3,9 -2,8 -7,1') +
	bevel(-3, -6, 6, 12, 3, '#231d28');
const auraFace =
	mirrorPair(
		poly(furInk, '-27,-18 -44,-12 -59,12 -57,23 -46,28 -36,20 -31,3') +
			poly(
				winterBlue,
				'-39,-5 -34,-47 -28,-53 -9,-22 0,-25 0,29 -24,23 -41,11',
			) +
			poly(winterSky, '-34,-47 -28,-53 -23,-42 -39,-5') +
			poly(furLight, '-32,-25 -30,-42 -19,-25') +
			poly(winterShade, '-41,11 -15,16 0,29 -24,23') +
			poly(furInk, '0,-26 -6,-26 -7,-10 -38,-16 -44,-2 -40,10 -18,13 0,21') +
			at(-17, 0, orangeEye, 0.66),
	) +
	poly(furLight, '-17,13 0,1 16,12 8,21 -6,23') +
	poly('#172433', '-8,12 0,8 8,12 3,18 -3,18');
const auraPaw =
	poly(furInk, '-6,-10 15,-13 27,-8 30,4 24,11 0,12') +
	poly(furLight, '-6,-10 15,-13 27,-8 18,-3 -5,0') +
	poly(paper, '0,-10 11,-24 14,-10 7,-6') +
	poly('#c8d2dd', '11,-24 14,-10 7,-6');
const auraFoot =
	poly(furInk, '-13,-8 13,-11 11,24 15,32 10,38 -9,38 -15,31') +
	poly(furLight, '-13,-8 0,0 -4,25 -15,31') +
	line('M-6 37L-5 31M3 37L4 32', '#14212d', 2);
const auraBody =
	poly(furInk, '-19,-12 19,-12 30,33 0,54 -30,33') +
	poly(
		'#ffe9ac',
		'-19,-12 18,-12 15,12 23,23 12,22 6,31 0,28 -8,32 -12,24 -22,24 -15,13',
	) +
	poly('#dbc184', '-19,-12 16,-9 -11,2 -15,13 -22,24') +
	poly(paper, '-6,8 1,3 6,8 -2,19');
const auraThigh =
	poly(winterBlue, '-19,-7 2,-18 22,-6 26,11 14,22 -9,21 -25,11') +
	poly(winterSky, '-19,-7 2,-18 -6,5 -25,11') +
	poly(winterShade, '-25,11 4,14 14,22 -9,21');
const auraCharm =
	mirrorPair(
		at(23, 47, auraFoot, 0.91, -4) +
			at(22, 38, auraThigh, 1, 10) +
			at(
				18,
				-1,
				poly(winterBlue, '-11,-10 12,-11 28,-7 26,13 8,13 -3,9') +
					at(25, 3, auraPaw, 0.86),
				1,
				34,
			),
	) +
	at(0, -10, auraBody) +
	at(0, -30, auraFace, 1, -4);
const charmLoop =
	line('M0 -4V13', furInk, 4) +
	line('M0 -3V10', '#ffe0a2', 1.7) +
	line('M0 -5A5 5 0 1 1 -.1 -5', furInk, 3.6) +
	line('M0 -5A5 5 0 1 1 -.1 -5', '#ffe5b9', 1.8);
function zipperCharm(angle) {
	return at(
		-40,
		-1,
		charmLoop + at(0, 4, at(0, 26, auraCharm, 0.287), 1, angle),
	);
}
const plinth =
	poly('#24364c', '-81,61 76,61 76,74 49,85 -55,85 -81,76') +
	poly('#66849a', '-81,61 -54,51 52,51 76,61 49,72 -55,72') +
	poly('#dae1dc', '-81,61 -55,70 49,70 76,61 49,74 -55,74') +
	rect(-19, 76, 38, 6, '#e6ae59');
const auraFigure =
	plinth +
	poly(winterBlue, '12,2 56,10 83,-12 76,14 55,32 7,15') +
	at(34, 47, auraFoot, 0.71, -41) +
	at(-35, 44, auraFoot, 0.76, 14) +
	at(-27, 29, auraThigh, 0.86, -47) +
	at(19, 28, auraThigh, 0.82, 32) +
	at(-2, -10, auraBody, 1, -14) +
	poly(winterBlue, '-20,-21 -46,-8 -53,-19 -69,-12 -60,9 -46,12 -20,4') +
	at(-58, -10, auraPaw, 0.93, -122) +
	at(-10, -43, auraFace, 0.87, -11) +
	poly(winterBlue, '11,-11 27,-21 50,-9 39,7 20,2') +
	at(40, -4, auraPaw, 1.2, 23);
const winterCub = (() => {
	const fleece = '#fff3d9';
	const wool = '#dfceb1';
	const hood = '#2a5681';
	const seam = '#5685a4';
	const slippers = mirrorPair(
		poly(furInk, '-9,61 -49,29 -84,34 -96,64 -85,95 -57,104 -22,94') +
			poly(furLight, '-49,37 -84,34 -96,64 -77,86 -47,92 -27,65') +
			poly('#192b39', '-77,53 -64,44 -48,53 -42,74 -66,80 -82,69') +
			line('M-78 39L-78 48M-60 36L-61 45', furInk, 4),
	);
	const coat =
		poly(wool, '-57,-15 57,-15 70,60 44,93 -15,98 -62,86') +
		poly(fleece, '-57,-15 57,-15 26,61 42,80 -18,89 -55,65') +
		line('M-2 9L1 87', wool, 3) +
		mirrorPair(
			poly(hood, '-34,-5 -69,-11 -89,3 -97,27 -86,47 -60,60 -34,55 -22,39') +
				poly(seam, '-88,4 -69,-11 -41,9 -60,6 -91,22') +
				poly('#163853', '-86,47 -68,19 -33,17 -29,47 -60,60') +
				poly(fleece, '-54,20 -71,24 -71,38 -52,38') +
				poly(
					winterBlue,
					'-58,28 -44,16 -22,11 -12,18 -16,25 -10,32 -15,44 -29,49 -51,45',
				) +
				poly('#66b7e5', '-58,28 -44,16 -22,11 -12,18 -32,19') +
				line('M-16 25L-38 28M-12 34L-35 37', winterShade, 2),
		);
	const face =
		poly('#4b98d2', '-65,-70 0,-97 64,-70 59,-25 34,-3 0,4 -32,-3 -61,-26') +
		mirrorPair(
			poly(furInk, '0,-61 -60,-80 -62,-49 -50,-31 -26,-28 -12,-45 0,-48') +
				at(-31, -50, orangeEye, 1.47, 2) +
				poly(furInk, '-59,-69 -78,-56 -94,-18 -85,-4 -69,1 -55,-10 -50,-46') +
				poly(furLight, '-78,-56 -94,-18 -68,-33 -59,-69') +
				poly('#62707a', '-94,-18 -68,-33 -87,-33'),
		) +
		poly('#72b6df', '-19,-32 -2,-49 19,-32 0,-15') +
		poly(furLight, '-14,-36 -3,-45 13,-36 4,-23 -6,-23') +
		poly(furInk, '-14,-36 13,-36 4,-23 -6,-23');
	const hat =
		mirrorPair(
			poly(hood, '-46,-76 -80,-91 -88,-106 -55,-111 -31,-99 0,-101 0,-81') +
				poly(seam, '-88,-106 -55,-111 -31,-99 -58,-99'),
		) +
		poly(
			hood,
			'-79,-57 -65,-83 -33,-99 22,-101 59,-89 76,-61 49,-72 -7,-69 -43,-74',
		) +
		poly(seam, '-79,-57 -65,-83 -33,-99 22,-101 -31,-91 -55,-79') +
		poly(
			fleece,
			'-43,-77 -34,-91 -11,-95 9,-91 25,-94 42,-81 36,-75 12,-81 -22,-81',
		) +
		circle(-31, -83, 5, '#e4988b') +
		circle(31, -83, 5, '#e4988b') +
		line('M-16 -85l4 -4 3 4 18 0 4 -4 3 4', hood, 2.6);
	return (
		coat +
		slippers +
		poly(fleece, '-58,-23 57,-23 20,9 0,17 -24,11') +
		face +
		hat
	);
})();
const auraJacket =
	mirrorPair(
		poly(
			'#174978',
			'0,-61 -29,-73 -62,-56 -91,15 -74,72 -50,64 -55,14 -29,1 0,-12',
		) +
			poly('#337aba', '-29,-73 -62,-56 -80,-12 -49,-31') +
			poly('#343c48', '-67,-44 -80,-12 -48,-19') +
			poly('#39404b', '-88,8 -55,26 -50,64 -78,74 -92,35') +
			poly('#242e38', '-92,35 -54,47 -78,74') +
			poly('#cfc098', '0,-59 -26,-75 -47,-35 -51,72 0,82') +
			poly('#9f906a', '-47,-35 -30,46 -51,72') +
			poly('#decfaa', '-26,-75 0,-48 -41,-29') +
			line('M-37 29L-27 49', '#897f64', 3),
	) +
	poly('#232d39', '-25,-84 0,-89 25,-84 0,-51') +
	mirrorPair(poly('#9a8c66', '-25,-84 0,-64 0,-48 -27,-69')) +
	line('M0 -62V80', '#827450', 3) +
	rect(-2, -57, 5, 10, paper) +
	at(-25, -24, auraFace, 0.205);
const pocketEink =
	bevel(-43, -68, 86, 137, 9, furInk) +
	bevel(-43, -72, 86, 137, 9, '#758787') +
	bevel(-37, -67, 74, 127, 6, '#f7efe1') +
	rect(-30, -54, 60, 94, '#cdd4c4') +
	circle(10, -24, 11, '#faf7ec') +
	poly('#768782', '-30,4 -15,-14 8,5 21,-4 30,5 30,18 -30,18') +
	poly(furInk, '-30,8 -11,0 4,11 30,6 30,22 -30,22') +
	rect(-22, 29, 31, 4, furInk) +
	circle(0, 50, 4, '#99a296');
const sprintPiece = (() => {
	const cobalt = '#1e37c6';
	const shadow = '#192185';
	const light = '#325cec';
	const tan = '#ffd695';
	const red = '#d92930';
	const shoe =
		poly(red, '15,-5 23,9 21,16 -32,16 -41,9 -35,0 -7,-9') +
		poly('#981e31', '-41,9 23,9 21,16 -32,16') +
		poly(paper, '-15,-7 -6,-10 -2,9 -11,9') +
		bevel(-11, -16, 28, 13, 5, paper) +
		poly('#c2d6eb', '-11,-9 17,-11 16,-3 -9,-3');
	const glove =
		poly('#b6cce3', '-15,-12 -6,-17 12,-14 18,-6 17,8 10,16 -10,15 -17,1') +
		poly(paper, '-15,-12 -6,-17 11,-14 13,1 5,11 -12,10 -17,1') +
		line('M-6 -11L-4 -6M3 -12L5 -7', '#c9dbe6', 2);
	return (
		poly(
			'#8dc7da',
			'-83,69 -54,57 36,55 79,64 82,76 46,90 -40,90 -83,81',
			0.85,
		) +
		poly('#dffaff', '-83,69 -54,57 36,55 79,64 40,82 -40,82', 0.69) +
		line('M-21 -1L-30 20L-32 32', tan, 8) +
		at(-32, 33, glove, 0.75, -11) +
		poly(shadow, '-23,22 -15,23 -9,61 -17,60') +
		poly(cobalt, '1,22 11,21 20,62 10,64') +
		at(-14, 61, shoe, 1, -6) +
		at(14, 65, flip(shoe), 0.94, 4) +
		poly(shadow, '3,-14 26,-1 47,30 16,20 10,35 -16,30 -28,7 -20,-14') +
		poly(cobalt, '-21,-16 17,-18 27,4 4,27 -23,18') +
		poly(tan, '-20,-14 -5,-14 3,-1 0,17 -15,23 -25,8') +
		line('M4 -4L21 9L10 -5', tan, 11) +
		at(11, -3, glove, 0.94, -22) +
		poly(
			cobalt,
			'-48,-30 -48,-63 -54,-85 -31,-73 -4,-89 48,-92 23,-69 46,-65 75,-45 37,-29 58,-4 5,-12 -28,-6',
		) +
		poly(shadow, '-2,-18 39,-46 75,-45 37,-29 58,-4') +
		poly(light, '-43,-68 -4,-89 48,-92 4,-72 -31,-53') +
		poly(cobalt, '-6,-62 15,-77 21,-49') +
		poly(tan, '1,-61 11,-69 15,-56') +
		poly(
			paper,
			'-46,-34 -49,-55 -43,-65 -32,-63 -29,-51 -21,-63 -10,-63 -4,-50 -8,-33',
		) +
		bevel(-46, -51, 5, 17, 3, ink) +
		bevel(-22, -55, 9, 21, 5, ink) +
		circle(-17, -50, 2, paper) +
		poly(tan, '-53,-40 -32,-36 -7,-40 6,-28 -8,-15 -35,-14 -51,-22') +
		circle(-53, -37, 7, dark) +
		line('M-27 -24Q-19 -21 -14 -28', ink, 2)
	);
})();
const pourCup =
	line('M43 -22C103 -51 86 31 45 27', '#f8f0d7', 14) +
	poly('#1c5076', '-66,-35 61,-35 54,16 30,48 -23,50 -55,26') +
	poly('#3886a3', '-66,-35 -23,-22 -10,47 -55,26') +
	poly('#86c9d6', '-66,-35 -51,-22 -43,27 -55,26') +
	poly(paper, '-66,-35 -39,-51 25,-54 61,-35 37,-17 -20,-14') +
	poly('#9b552e', '-54,-34 -31,-46 26,-46 52,-34 30,-21 -19,-19') +
	mirrorPair(
		poly(
			'#ffeac2',
			'0,-21 -29,-34 -26,-40 -16,-40 -5,-29 -12,-39 -6,-41 0,-36',
		),
	);
const pourJug =
	line('M42 -38L69 -31L68 19L46 36', furInk, 10) +
	poly('#657383', '-78,-62 12,-70 46,-53 52,52 24,66 -32,65 -54,52 -49,-21') +
	poly('#cddde3', '-78,-62 -47,-42 -22,-39 -32,65 -54,52 -49,-21') +
	poly('#fdf9e6', '-38,-40 -27,-39 -34,61 -45,56') +
	poly('#344658', '12,-41 46,-53 52,52 18,59') +
	poly('#b0c5d2', '33,-49 46,-53 52,52 46,54') +
	poly(furInk, '-78,-62 11,-68 46,-53 9,-40 -38,-43');
const roastedBean =
	poly(
		'#502e2b',
		'-31,-23 -21,-44 1,-53 25,-40 34,-12 27,25 14,45 -11,50 -32,33 -38,6',
	) +
	poly('#9c583f', '-31,-23 -21,-44 1,-53 -10,-21 0,13 -11,44 -32,33 -38,6') +
	poly('#c58050', '-21,-44 1,-53 -23,-21 -38,6') +
	poly('#744133', '11,-42 25,-40 34,-12 27,25 14,45 10,4') +
	line('M5 -49Q-10 -31 2 -3T-7 44', '#321f22', 5);
const coffeeTrio =
	at(-35, -21, roastedBean, 0.86, 34) +
	at(39, -19, roastedBean, 0.75, -33) +
	at(6, 35, roastedBean, 0.98, 64);
const bangClock = (() => {
	const grey = '#9b9688';
	const cream = '#ece6d3';
	const ears = mirrorPair(
		at(
			23,
			-53,
			bevel(-16, -50, 34, 57, 14, grey) +
				bevel(-16, -51, 29, 55, 12, cream) +
				circle(-2, -37, 11, ink) +
				line('M-5 -34L1 -39', grey, 2),
			1,
			1,
		),
	);
	const feet = mirrorPair(
		bevel(11, 67, 41, 19, 8, '#77766f') +
			repeat(3, (i) => bevel(12 + i * 13, 65, 12, 19, 6, grey)),
	);
	const wings =
		poly('#776f63', '-44,27 -8,-60 34,-55 57,-32 71,48 52,73 11,78 -46,56') +
		poly('#b0a693', '23,-52 46,-46 57,-32 63,6 31,11') +
		poly('#958c7e', '36,7 54,0 64,15 79,56 62,49 42,29') +
		poly('#c3bbaa', '36,7 54,0 64,15 79,56 59,27');
	const number = poly(
		paper,
		'-25,19 -4,19 -4,36 -19,36 -19,42 -4,42 -4,48 -25,48 -25,31 -10,31 -10,25 -25,25',
	);
	return (
		ears +
		wings +
		at(
			-11,
			0,
			feet +
				poly(
					grey,
					'-54,56 -50,-18 -41,-51 -24,-64 23,-64 45,-47 56,22 56,62 41,74 -40,74',
				) +
				poly(
					'#d2c9b6',
					'-54,56 -50,-18 -41,-51 -24,-64 23,-64 36,-45 45,22 43,61 32,69 -40,69',
				) +
				line('M-43 -4H44', '#756f68', 1.7) +
				line('M-9 -1H6', ink, 2) +
				poly(
					'#24242a',
					'-42,-8 -40,-30 -31,-46 -16,-53 7,-55 27,-45 39,-26 40,-8',
				) +
				poly('#404149', '-40,-30 -31,-46 -16,-53 7,-55 -28,-28') +
				mirrorPair(circle(-18, -28, 12, paper) + circle(-18, -28, 7, dark)) +
				bevel(-46, 4, 88, 59, 12, '#847a6c') +
				bevel(-41, 6, 79, 54, 9, '#23252a') +
				number +
				flip(number) +
				line(
					'M-11 52V58H-8L-6 56V54L-8 52ZM2 52H-3V58H2M-3 55H1M11 52H6V58H11',
					paper,
					1.7,
				),
		)
	);
})();
const deskSign =
	bevel(-94, -43, 188, 94, 12, '#61717b') +
	bevel(-94, -49, 188, 94, 12, '#25333f') +
	bevel(-88, -43, 176, 82, 8, '#0d1723') +
	[
		'11111011111011111001110',
		'00100000100000100010001',
		'00100000100000100010001',
		'00100000100000100010001',
		'00100011111000100001110',
	]
		.map((r, j) =>
			[...r]
				.map((v, i) =>
					circle(
						-77 + 7 * i,
						-16 + j * 7,
						2.62,
						v === '1' ? '#ffb454' : '#405260',
					),
				)
				.join(''),
		)
		.join('') +
	repeat(17, (i) =>
		rect(-70 + i * 8, 23 - 4 * (i % 4), 5, 4 + 4 * (i % 4), '#6cdbdf'),
	);
const zipPouch =
	line('M-82 3C-107 -105 20 -100 70 -19', ink, 5) +
	line('M-82 -6L-79 17M69 -21L79 6', '#a0a8a8', 7) +
	line('M-82 -6L-79 17M69 -21L79 6', ink, 2) +
	bevel(-91, -7, 182, 82, 14, '#101825') +
	poly('#242833', '-89,6 -78,-3 72,-5 78,50 67,70 -83,69') +
	poly('#2e3441', '-89,6 22,4 -83,69') +
	line('M-86 6L68 4L87 10', '#3587cf', 4) +
	rect(-71, 5, 5, 18, '#adbac4') +
	at(
		42,
		42,
		poly('#185291', '-28,8 -26,-11 -15,-20 20,-24 26,-16 26,12 17,19 -15,22') +
			circle(-3, 0, 19, '#2879bc') +
			at(7, 0, auraCharm, 0.215, -16) +
			circle(-11, 1, 9, winterBlue) +
			circle(-11, 1, 6, '#85e9fe') +
			at(-11, 1, glint(paper), 0.23),
	);
const handBalm =
	bevel(-23, 48, 46, 37, 6, '#374c59') +
	poly('#d89881', '-44,-77 44,-77 24,57 -25,57') +
	poly('#fff6df', '-44,-77 29,-77 14,57 -25,57') +
	rect(-45, -83, 90, 10, '#e79679') +
	poly('#d97f5f', '-28,-21 -12,-44 10,-36 18,-12 0,6 -23,-2') +
	at(-6, -19, glint(paper), 0.61) +
	rect(-20, 20, 31, 4, furInk) +
	rect(-20, 30, 19, 3, furInk);
const lotionVial =
	bevel(-23, -94, 46, 44, 3, '#d7d8cd') +
	rect(-23, -92, 16, 41, paper) +
	poly('#4b9394', '-23,-55 23,-55 39,-41 39,78 27,88 -27,88 -39,78 -39,-41') +
	poly('#98d8c7', '-23,-55 18,-55 24,78 -39,78 -39,-41') +
	poly('#c6ede3', '-39,-41 39,-41 23,-55 -23,-55') +
	rect(-34, -38, 8, 108, '#e9fcff', 0.78) +
	rect(-39, -12, 78, 61, '#fef7d9') +
	poly('#438282', '-2,-4 10,15 5,23 -5,23 -12,15') +
	rect(-21, 32, 42, 4, furInk);

const shoppingBag = (() => {
	const gold = '#ffdc36';
	const edge = '#07418c';
	const blue = '#0066c4';
	const sky = '#3da2ef';
	// Block lettering is drawn directly on the webbing so the sprite atlas needs no font.
	const mark = line(
		'M-10 -3V3M-7 -3V3M-3 -3L-6 0L-3 3M3 -2.4H-1V2.4H3M-1 0H2M5 3L7 -2.5H8L10 3M6 1H9',
		gold,
		1.45,
	);
	const strap = (x, y, far) =>
		at(
			x,
			y,
			line('M0 7L4 -37L14 -55L31 -64L55 -62L75 -49L82 -28V8', edge, 13) +
				line('M0 7L4 -37L14 -55L31 -64L55 -62L75 -49L82 -28V8', blue, 10) +
				at(2, -19, mark, 1, -85) +
				at(43, -63, mark, 1, 5) +
				at(82, -14, mark, 1, 90) +
				line('M7 -41L12 -51L21 -56M64 -56L73 -50L77 -40', gold, 3),
			1,
			4,
			far ? 0.93 : 1,
		);
	const warp = repeat(15, (i) => {
		const q = (i + 1) / 16;
		return line(
			`M${-91 + 145 * q} ${-13 + 13 * q}L${-75 + 122 * q} ${68 + 11 * q}`,
			'#a8ddff',
			0.94,
			0.105,
		);
	});
	const weft = repeat(12, (i) => {
		const q = (i + 1) / 13;
		return line(
			`M${-91 + 16 * q} ${-13 + 81 * q}L${54 - 7 * q} ${-1 + 80 * q}`,
			'#a8ddff',
			0.85,
			0.1,
		);
	});
	return at(
		-1,
		6,
		strap(-21, -25, true) +
			poly(
				blue,
				'-94,-19 -52,-39 16,-35 47,-37 95,-30 82,15 78,56 47,79 -75,68 -86,35',
			) +
			poly('#123975', '-94,-19 -52,-39 16,-35 47,-37 95,-30 55,-7 4,1 -31,-5') +
			poly('#0c4c9b', '-94,-19 -52,-39 -49,-14') +
			poly('#072f63', '49,-36 95,-30 55,-7') +
			poly('#084daa', '55,-7 95,-30 82,15 78,56 47,79') +
			poly('#063882', '55,-7 73,27 47,79') +
			poly('#217dd2', '95,-30 73,27 78,56 82,15') +
			poly('#0575d9', '-94,-19 -37,-14 -8,-8 55,-7 47,79 -75,68 -86,35') +
			poly('#238eec', '-94,-19 -37,-14 -60,12 -75,68 -86,35') +
			poly('#0967ca', '-94,-19 -60,12 -47,17') +
			poly('#005abd', '-75,68 -39,45 14,36 47,79') +
			poly('#3699ee', '-60,12 -39,45 -48,8 -8,-8') +
			poly(blue, '55,-7 20,14 10,53 47,79') +
			poly('#1685e1', '55,-7 38,11 47,79') +
			warp +
			weft +
			line('M-94 -19L-37 -14L-8 -8L55 -7L95 -30', sky, 3) +
			line('M-91 -13L-38 -8L-10 -2L54 -1L91 -23', edge, 2, 0.65) +
			strap(-60, -10, false) +
			line('M-64 -8L-56 -1M-64 -1L-56 -8M18 -1L26 6M18 6L26 -1', sky, 1.2),
	);
})();

const originalItems = [
	[flashback, 1.05, -16],
	[livePass, 0.94, 12],
	[pocketGame, 1.25, -6],
	[beer, 1.48, 14],
	[suit, 1.11, -12],
	[keypad, 0.77, 17],
	[dripper, 1.27, 9],
	[phones, 1.09, -12],
	[cartridge, 1.32, -18],
	[glance, 0.74, 18],
	[mill, 0.71, 3],
	[pass3, 0.72, 15],
	[skewers, 0.78, -9],
	[cards, 0.92, -6],
	[penguin, 1.03, 19],
	[leaf, 0.98, 3],
	[reader, 0.83, 6],
	[cake, 0.95, -5],
	[espresso, 0.96, 14],
	[manualMill, 0.95, 9],
	[bill, 1.1, 16],
	[parcel, 1, -13],
	[bowl, 1.05, 6],
	[sandwich, 0.96, -19],
	[milk, 1, 17],
	[signing, 1, 4],
	[filters, 1, -9],
	[scale3, 0.99, -8],
	[bottle, 1.1, 12],
];
// Each group shares a depth plane. Anchors are offsets from the lens, in viewport fractions.
// Artwork, maximum diameter, rest rotation, tile radius, plane, X, Y, portrait diameter.
const winterItems = [
	[winterCub, 373, -7, 116, 0, -0.177, -0.115, 0.587],
	[auraJacket, 288, 10, 100, 0, 0.232, 0.14, 0.48],
	[pocketEink, 128, -12, 78, 1, 0.29, -0.31, 0.26],
	[sprintPiece, 255, -8, 100, 2, -0.235, -0.18, 0.43],
	[auraFigure, 254, 8, 97, 2, 0.19, 0.155, 0.46],
	[pourCup, 203, 10, 93, 1, -0.24, -0.14, 0.41],
	[pourJug, 177, -18, 85, 1, 0.204, 0.185, 0.36],
	[coffeeTrio, 138, 14, 95, 1, -0.212, 0.364, 0.27],
	[bangClock, 222, 9, 110, 1, 0.12, -0.1, 0.38],
	[deskSign, 193, 7, 100, 2, 0.256, -0.25, 0.38],
	[zipPouch, 223, -12, 100, 0, 0.076, -0.339, 0.37],
	[handBalm, 149, 9, 91, 0, -0.252, 0.296, 0.28],
	[lotionVial, 160, 12, 100, 2, -0.25, 0.3, 0.3],
	[shoppingBag, 139, -9, 100, 2, -0.07, 0.042, 0.243],
];
const keepsakes = originalItems.concat(winterItems);
const itemCount = keepsakes.length;
// Travel through a single floating volume. Coordinates and sizes belong to the
// objects. Only the camera advances through the cuts, with no per-object zoom.
const originalOrder = [
	18, 17, 0, 8, 9, 7, 1, 12, 21, 11, 2, 10, 15, 3, 19, 27, 6, 13, 16, 14, 5, 25,
	4, 20, 23, 28, 22, 26, 24,
];
// Spread the new subjects around all rings, without changing existing sprite IDs.
const recallOrder = originalOrder.slice();
winterItems.forEach((_, k) =>
	recallOrder.splice(
		Math.floor(((k + 0.5) * itemCount) / winterItems.length),
		0,
		originalItems.length + k,
	),
);
const planeDepths = [1.06, 4.19, 7.87].map((t) => viewpoint(t).rail);
const planeItems = planeDepths.map((_, p) =>
	winterItems.flatMap((o, i) => (o[4] === p ? [i] : [])),
);
function viewpoint(t) {
	const release = glideOut(0, 0.69, t);
	const inhale = ease(11.91, 13.18, t);
	const forward =
		0.53 * release +
		0.08 * t +
		1.22 * ease(1.03, 3.74, t) +
		1.51 * ease(3.49, 5.6, t) +
		1.48 * ease(5.78, 7.9, t) +
		1.17 * ease(7.15, 9.13, t) +
		0.77 * ease(10.66, 12.22, t);
	const rail = forward * 0.68 * (1 - 0.12 * inhale);
	return { rail, release, inhale };
}
// Only the positions move. Keep the artwork and all depth-independent geometry stable.
const dustSeeds = Array.from({ length: 182 }, (_, i) => ({
	a: i * 2.39996,
	r: 140 + rand(i * 6 + 3) * 1190,
	d: rand(i + 11) * 5.5 + 22,
	s: 0.45 + 0.87 * rand(i + 101),
	tile: i % 5 === 0 ? 7 : i % 7,
}));
const dustArt = palette3
	.slice(0, 7)
	.map(
		(tint) =>
			poly(tint, '-25,-5 14,-8 27,7 -9,9') +
			poly(paper, '-25,-5 14,-8 -7,0', 0.68),
	);
dustArt.push(glint(paper), glint('#ffffe7'));
const burstShapes = Array.from({ length: 44 }, (_, i) =>
	at(
		0,
		0,
		poly(palette3[i % 7], '89,-2 1680,-35 1534,53 458,20', 0.47),
		0.6 + rand(i),
		i * 8.185,
	),
).join('');
// Artwork bounds in local SVG units with a bleed margin. The same sequence feeds the atlas and SVG renderer.
const halfTile = [
	170,
	125,
	120,
	80,
	90,
	152,
	88,
	92,
	75,
	104,
	100,
	94,
	120,
	80,
	70,
	84,
	88,
	118,
	108,
	122,
	82,
	88,
	96,
	92,
	94,
	82,
	100,
	85,
	96,
	...winterItems.map((item) => item[3]),
];
// After the toast, look back at the entire cloud. Include even the keepsakes
// the camera has already passed. Reuse the same sprite slots at every depth.
function recallCloud(time, w, tile) {
	const radiusX = Math.min(w * 0.424, 825);
	const radiusY = 381;
	const unit = Math.min(w * 0.103, 84);
	const inner = Math.round(itemCount * 0.19);
	const middle = Math.round(itemCount * 0.33);
	for (let i = itemCount - 1; i >= 0; i--) {
		const id = recallOrder[i];
		const band = i < inner ? 0 : i < inner + middle ? 1 : 2;
		const count =
			band === 0 ? inner : band === 1 ? middle : itemCount - inner - middle;
		const first = band === 0 ? 0 : band === 1 ? inner : inner + middle;
		const seed = rand(631 + i);
		const jitter = rand(i + 87);
		const start = 0.355 + 0.11 * band + 0.126 * seed;
		const pull = ease(start, 1.105 + band * 0.16 + 0.08 * jitter, time);
		if (pull === 1) continue;
		const spin = 0.38 * time + 1.43 * pull * pull;
		const angle =
			((i - first + 0.27 * band + 0.064 * (seed - 0.5)) * tau) / count + spin;
		const radius =
			(0.423 + 0.288 * band + 0.028 * sin(i + time * 4)) * (1 - pull);
		const x = radiusX * cos(angle) * radius;
		const y = radiusY * sin(angle) * radius;
		const roll = keepsakes[id][2] + 11 * sin(i + time * 3) + 76 * pull * pull;
		const size =
			unit * (0.82 + 0.16 * seed + 0.06 * band) * (1 - 0.81 * pull * pull);
		tile(
			id,
			x,
			y,
			size / (2 * halfTile[id]),
			roll,
			1 - ease(0.87, 1, pull),
			0.27 * sin(i + time * 2),
			0.15 * cos(i + time * 3),
		);
	}
}
function flight(t, w, layer = null, driftClock = t) {
	const returning = t >= 11.65;
	const { rail, release, inhale } = viewpoint(t);
	const weight = release * (1 - inhale);
	const focus = 1;
	const half = w / 2;
	const narrow = 1 - ease(445, 1280, w);
	const f = 0.97 - 0.137 * narrow;
	const bank = 0.235 * sin(rail * 1.64) + 0.048 * t + 0.84 * inhale;
	const cx = returning
		? half
		: half + weight * Math.min(134, w * 0.122) * sin(rail * 1.2 - 0.8);
	const cy = returning ? 450 : 450 + weight * 91 * sin(0.86 * rail - 0.77);
	const cameraX = weight * 115 * sin(rail * 1.36 + 0.46);
	const cameraY = weight * 79 * cos(rail * 1.21 - 0.52);
	const pressure = 1 + 4.2 * (1 - weight) ** 2;
	const zoom = returning ? 1 : 0.17 + 0.83 * weight;
	const ctx = layer?.ctx;
	const radius = Math.max(737, w * 0.61);
	let field = '';
	let art = '';
	if (ctx) layer.begin(cx, cy, zoom, focus, radius);
	else
		field =
			rect(0, 0, w, 900, '#64cdd2') +
			radiant('depth-light', '#fff9e4', '#64cdd2') +
			at(cx, cy, glow('depth-light', radius, 1));
	if (focus <= 0) return field;
	const left = -cx / zoom;
	const right = (w - cx) / zoom;
	const top = -cy / zoom;
	const bottom = (900 - cy) / zoom;
	function point(px, py, z) {
		const scale = f / (Math.max(0.115, z) * pressure);
		const a = bank + 0.074 * z;
		const c = cos(a) * scale;
		const s = sin(a) * scale;
		const x = px - cameraX;
		const y = py - cameraY;
		return [x * c - y * s, x * s + y * c];
	}
	function tile(id, x, y, s, deg, alpha, yaw = 0, pitch = 0) {
		const side = id < itemCount ? halfTile[id] : 32;
		const bound = s * side * 1.55;
		if (
			alpha <= 0 ||
			x + bound < left ||
			x - bound > right ||
			y + bound < top ||
			y - bound > bottom
		)
			return;
		const u = cos(yaw);
		const v = sin(yaw) * sin(pitch);
		const h = cos(pitch);
		if (ctx) {
			const c = cos(deg * rad) * s;
			const r = sin(deg * rad) * s;
			ctx.save();
			ctx.globalAlpha = focus * alpha;
			ctx.transform(c * u - r * v, r * u + c * v, -r * h, c * h, x, y);
			const [sx, sy, size] = layer.tiles[id];
			ctx.drawImage(
				layer.sheet,
				sx,
				sy,
				size,
				size,
				-side,
				-side,
				side * 2,
				side * 2,
			);
			ctx.restore();
		} else {
			const shape =
				id < itemCount
					? group(`matrix(${u} ${v} 0 ${h} 0 0)`, keepsakes[id][0])
					: dustArt[id - itemCount];
			art += at(x, y, shape, s, deg, alpha);
		}
	}
	const flash = 1 - ease(0.04, 0.64, t);
	if (flash > 0) {
		if (ctx) {
			ctx.save();
			ctx.globalAlpha = 0.47 * focus * flash;
			ctx.rotate(release * 12 * rad);
			for (let i = 0; i < 44; i++) {
				const s = 0.6 + rand(i);
				ctx.fillStyle = palette3[i % 7];
				ctx.beginPath();
				ctx.moveTo(89 * s, -2 * s);
				ctx.lineTo(1680 * s, -35 * s);
				ctx.lineTo(1534 * s, 53 * s);
				ctx.lineTo(458 * s, 20 * s);
				ctx.closePath();
				ctx.fill();
				ctx.rotate(8.185 * rad);
			}
			ctx.restore();
		} else art += at(0, 0, burstShapes, 1, release * 12, flash);
	}
	tile(
		itemCount + dustArt.length - 1,
		0,
		0,
		0.55 + 0.15 * sin(t * 2),
		bank / rad,
		1,
	);
	for (let i = 0; i < (returning ? 12 : 26) && weight > 0; i++) {
		const a = i * 2.39996 + 0.11 * t;
		const r = 365 + rand(i + 201) * 506;
		const z = 0.21 + ((i * 0.771 + 22 - rail) % 4.2);
		const ray = (u) =>
			point(r * cos(a + u * 0.63), r * 0.76 * sin(a + u * 0.63), z + u);
		const A = ray(0);
		const B = ray(0.37);
		const C = ray(1.24);
		const thick = (1 + (i % 4)) / z;
		const ink = i % 3 ? paper : '#ffc35e';
		if (
			Math.max(A[0], B[0], C[0]) + thick < left ||
			Math.min(A[0], B[0], C[0]) - thick > right ||
			Math.max(A[1], B[1], C[1]) + thick < top ||
			Math.min(A[1], B[1], C[1]) - thick > bottom
		)
			continue;
		if (ctx) {
			ctx.strokeStyle = ink;
			ctx.lineWidth = thick;
			ctx.globalAlpha = 0.59 * weight * focus;
			ctx.beginPath();
			ctx.moveTo(A[0], A[1]);
			ctx.quadraticCurveTo(B[0], B[1], C[0], C[1]);
			ctx.stroke();
		} else art += line(`M${A} Q${B} ${C}`, ink, thick, 0.59 * weight);
	}
	for (let i = 0; i < dustSeeds.length; i += returning ? 2 : 1) {
		const seed = dustSeeds[i];
		const a = seed.a + 0.09 * sin(t + i);
		const z = 0.14 + ((seed.d - rail) % 5.5);
		const [x, y] = point(cos(a) * seed.r, sin(a) * seed.r * 0.79, z);
		tile(
			itemCount + seed.tile,
			x,
			y,
			seed.s / (z * pressure),
			139 * i + 25 * t + 8 * sin(1.6 * t + i),
			0.89 * (1 - ease(4.1, 5.63, z)),
		);
	}
	if (returning) {
		recallCloud(t - 11.66, w, tile);
		return ctx ? '' : field + at(cx, cy, art);
	}
	// Depth spacing exceeds twice the bob amplitude, so the front-to-back order never flips.
	for (let i = originalOrder.length - 1; i >= 0; i--) {
		const id = originalOrder[i];
		const z =
			0.79 +
			i * 0.239 +
			rand(377 + i) * 0.092 -
			rail +
			0.073 * sin(t * 0.83 + i * 1.4);
		if (z <= 0.11) continue;
		const theta =
			i * 2.4 + 0.49 + 0.22 * sin(0.53 * t + i) + 0.28 * release + 0.08 * t;
		const radius = 313 + 215 * rand(192 + i);
		const x =
			radius * cos(theta) * (1.11 - 0.42 * narrow) + 52 * sin(0.8 * t + i);
		const y = radius * 0.78 * sin(theta) + 48 * cos(0.71 * t + i);
		const [px, py] = point(x, y, z);
		const yaw = 0.48 * sin(t * 0.61 + i * 1.67);
		const pitch = 0.34 * cos(t * 0.76 + i);
		const roll =
			keepsakes[id][2] +
			bank / rad +
			19 * sin(t * 0.73 + i * 0.95) +
			6 * cos(0.25 * t + i);
		const opacity = ease(0.11, 0.38, z) * (1 - 0.81 * ease(3.61, 8.4, z));
		tile(
			id,
			px,
			py,
			(f * keepsakes[id][1] * 1.16) / (Math.max(0.19, z) * pressure),
			roll,
			opacity,
			yaw,
			pitch,
		);
	}
	// Project near objects through the same rail as the original cloud.
	for (let plane = planeDepths.length - 1; plane >= 0; plane--) {
		const delta = rail - planeDepths[plane];
		const depth = 1 - 0.86 * delta;
		if (depth < 0.16 || depth > 5.5) continue;
		const lens = 1 / (depth * pressure);
		const spin = 0.23 * sin(bank * 2 + plane) - 0.11 * delta;
		const scaleX = Math.min(w, 1900);
		const scaleY = 900;
		const brightness = ease(0.16, 0.37, depth) * (1 - ease(1.21, 5.5, depth));
		for (const k of planeItems[plane]) {
			const id = originalItems.length + k;
			const [, maxSize, angle, side, , u, v, width] = winterItems[k];
			const x =
				scaleX * (u + 0.043 * sin(0.96 * driftClock + k)) - 0.16 * cameraX;
			const y =
				scaleY * (v + 0.044 * cos(0.97 * driftClock + k)) - 0.26 * cameraY;
			const px =
				(x * cos(spin) - y * sin(spin) * Math.min(1, w / 900)) * lens -
				(cx - half) * 0.94;
			const py = (y * cos(spin) + x * sin(spin)) * lens - (cy - 450) * 0.94;
			const diameter = Math.min(width * w, maxSize);
			tile(
				id,
				px,
				py,
				(diameter * lens) / (side * 2),
				angle + 12 * sin(0.98 * driftClock + k) + spin * 36,
				brightness,
				0.34 * cos(t + k),
				0.21 * sin(t + k),
			);
		}
	}
	return ctx ? '' : field + at(cx, cy, art, zoom, 0, focus);
}
// Folded dome with a paper star clasp and a slanting seam.
const ball3 = (op = 0, tilt = 0) => {
	const shell = (top) => {
		const [a, b, c, d, e, f] = top
			? ['#3676ad', '#91bbd6', '#b7d3dc', '#5c9ac5', '#275785', '#223f6a']
			: ['#464c61', '#6e7b8b', '#a7b6c5', '#5e6678', '#323b50', '#202e45'];
		const edge =
			'-219,0 -199,-82 -154,-150 -80,-201 0,-217 87,-199 153,-153 199,-83 219,0';
		return (
			poly(a, edge) +
			poly(c, '-219,0 -199,-82 -154,-150 -130,-57') +
			poly(b, '-154,-150 -80,-201 0,-217 -66,-146 -130,-57') +
			poly(d, '-154,-150 -66,-146 -130,-57') +
			poly(c, '-66,-146 0,-217 88,-199') +
			poly(b, '-66,-146 87,-199 124,-110 23,-74') +
			poly(d, '-130,-57 -66,-146 23,-74') +
			poly(e, '23,-74 124,-110 105,0 -55,0') +
			poly(d, '-219,0 -130,-57 -55,0') +
			poly(e, '87,-199 153,-153 199,-83 124,-110') +
			poly(f, '124,-110 199,-83 219,0 105,0') +
			poly(paper, '-219,0 -216,-13 -98,-18 0,-10 97,-18 216,-13 219,0') +
			poly('#c2c9c8', '-216,-13 -98,-18 0,-10 -133,-8')
		);
	};
	const pin =
		poly('#193048', '-57,0 -38,-36 0,-50 43,-32 57,0 36,39 0,49 -42,28') +
		poly(paper, '-39,0 -11,-10 0,-36 12,-10 39,0 11,9 0,36 -11,10') +
		poly('#91bbd6', '-39,0 0,0 0,36 -11,10') +
		poly('#6298c1', '0,-36 12,-10 39,0 0,0');
	return at(
		0,
		0,
		at(-112 * op, -361 * op, shell(true), 1, -op * 24) +
			at(127 * op, 346 * op, group('scale(-1 -1)', shell(false)), 1, op * 25) +
			at(0, 0, pin, 1 - op),
		0.565,
		tilt,
	);
};
const pixelOrb = (() => {
	const cells = {};
	for (let i = -13; i < 13; i++)
		for (let j = -13; j < 13; j++) {
			const x = i + 0.5;
			const y = j + 0.5;
			const r = hypot(x, y);
			if (r > 12.7) continue;
			const c =
				Math.abs(x) + Math.abs(y) < 2.6
					? paper
					: r < 3.4
						? '#192c40'
						: Math.abs(y) < 1
							? '#e1e8dd'
							: y > 0
								? x > y
									? '#778795'
									: '#303846'
								: x + y < -11
									? '#b1cddc'
									: x < y + 3
										? '#7baecc'
										: x > 4
											? '#285482'
											: '#437fb2';
			cells[c] = `${cells[c] || ''}M${i * 10} ${j * 10}h10.4v10.4h-10.4Z`;
		}
	return Object.entries(cells)
		.map(([c, d]) => `<path fill="${c}" d="${d}"/>`)
		.join('');
})();

const silverCase =
	bevel(-190, -190, 380, 389, 22, '#677582') +
	bevel(-190, -190, 380, 381, 22, '#c0c9d2') +
	bevel(-188, -189, 376, 372, 20, '#f1f3f3') +
	bevel(-183, -186, 366, 367, 17, '#d6dadd') +
	poly('#e9edef', '-182,-167 -176,-181 161,-181 -181,92') +
	poly('#b4c2cc', '181,169 175,178 -147,178 181,-57') +
	line('M-186 157V-167Q-186 -188 -161 -187H155', '#ffffff', 2);
const controlKey = (x, y, r) =>
	at(
		x,
		y,
		circle(0, 2, r + 3, '#9ca6af') +
			circle(0, 2, r, ink) +
			circle(0, -2, r - 1, '#393a41') +
			line(
				`M-${r * 0.69} -4 Q-${r * 0.55} -${r * 0.85} 3 -${r * 0.8}`,
				'#686972',
				1.9,
			),
	);
const device3 =
	silverCase +
	bevel(-177, -26, 354, 190, 16, '#adb4be') +
	bevel(-175, -22, 350, 184, 16, '#e7e9e9') +
	poly('#f5f5f3', '-174,-10 -167,-21 155,-21 -118,160 -169,156') +
	at(
		-98,
		60,
		bevel(-19, -50, 38, 105, 6, '#171e24') +
			bevel(-51, -17, 102, 40, 5, '#171e24') +
			bevel(-18, -51, 36, 100, 5, '#383b40') +
			bevel(-50, -18, 100, 36, 4, '#383b40') +
			circle(0, 0, 13, '#282930'),
	) +
	repeat(4, (i) =>
		controlKey(99 + 40 * sin((i * PI) / 2), 60 - 40 * cos((i * PI) / 2), 18),
	) +
	controlKey(0, 14, 15) +
	controlKey(-26, 121, 12) +
	controlKey(26, 121, 12) +
	rect(-39, 140, 28, 3, '#838b90') +
	rect(14, 140, 24, 3, '#838b90');
const facePlate =
	silverCase +
	bevel(-176, -177, 352, 351, 13, '#adb7b6') +
	bevel(-171, -171, 342, 340, 10, '#121a24') +
	bevel(-152, -154, 304, 304, 3, '#203349');
const pixelBG =
	rect(-147, -149, 294, 294, '#365170') +
	repeat(24, (i) =>
		rect(
			-139 + Math.floor(rand(i + 1) * 34) * 8,
			-141 + Math.floor(rand(i + 20) * 34) * 8,
			4,
			4,
			'#ffedbd',
			0.4,
		),
	) +
	repeat(4, (i) =>
		at(
			i % 2 ? 132 : -132,
			i < 2 ? -135 : 131,
			group(
				`scale(${i % 2 ? -1 : 1} ${i < 2 ? -1 : 1})`,
				line('M0 22V0H22', '#85a7bb', 4),
			),
		),
	);
const dexGlyphs = [
	'11111/00100/00100/00100/00100/00100/00100',
	'00100/00000/01100/00100/00100/00100/01110',
	'00000/01000/11110/01000/01000/01001/00110',
	'00000/00000/01110/10001/10001/10001/01110',
	'11110/10001/10001/10001/10001/10001/11110',
	'00000/00000/01110/10001/11111/10000/01111',
	'00000/00000/10001/01010/00100/01010/10001',
];
const dexPixels = dexGlyphs
	.map((glyph, i) =>
		glyph
			.split('/')
			.map((row, y) =>
				[...row]
					.map((bit, x) => (bit === '1' ? `M${i * 6 + x} ${y}h1v1h-1Z` : ''))
					.join(''),
			)
			.join(''),
	)
	.join('');
const wordmark = at(-102.5, 65, `<path fill="#f8e6ab" d="${dexPixels}"/>`, 5);
const rebound = (x) => (x < 0 ? 0 : Math.exp(-6.3 * x) * sin(x * 11));
// Continue the summit camera past the last hug. The ridge, sky and stars
// share one vertical track, with slower travel at greater distances.
function skyTravel(t, w) {
	const pan = ease(0, 1.55, t);
	const rise = pan * 1860;
	if (pan === 1)
		return (
			rect(0, 0, w, 900, bg) +
			rect(0, 0, w, 900, '#1a3050') +
			at(w / 2, 450, stars3)
		);
	const sky = `<defs><linearGradient id="upper-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-924" x2="0" y2="0"><stop stop-color="#1a3050"/><stop offset=".32" stop-color="#375780"/><stop offset=".69" stop-color="#8eafbf"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs>`;
	let out = sky + at(0, rise, rect(0, -1900, w, 2900, 'url(#upper-sky)'));
	out += at(w / 2, 450 - (1 - pan) * 960, stars3, 1, 0, ease(0.18, 0.71, pan));
	if (pan >= 0.94) return out;
	const distant = (y, c, d, points) => {
		const profile = points.map(([x, dy]) => [x * w, y + dy]);
		return (
			poly(c, [...profile, [w, 1850], [0, 1850]].join(' ')) +
			poly(
				d,
				[profile[2], profile[3], [profile[2][0] + w * 0.08, y + 59]].join(' '),
			)
		);
	};
	const zoom = ease(0, 0.86, t);
	const lens = 1 - 0.72 * zoom;
	const lift = 1220 * ease(0.194, 1.41, t);
	const y = 450 + lift;
	const crest = at(
		w / 2,
		y,
		at(-w / (2 * lens), -450, summit(17.95 + t, w / lens, w)),
		lens,
	);
	const ledge = ease(0.02, 0.69, t);
	out +=
		distant(1060 - 490 * ledge + lift * 0.55, '#c1c5c0', '#d5d5ca', [
			[0, 9],
			[0.13, -39],
			[0.24, -134],
			[0.42, -50],
			[0.65, 2],
			[0.86, -148],
			[1, -43],
		]) +
		distant(1030 - 354 * ledge + lift * 0.64, '#a6b0ad', '#bdc6be', [
			[0, -65],
			[0.24, -28],
			[0.69, -117],
			[0.8, -89],
			[0.88, -60],
			[1, -81],
		]);
	// One wind-blown petal gives scale to the climb and exits below the frame.
	const driftT = ease(0.04, 1.27, t);
	return (
		out +
		crest +
		at(
			w * (0.77 - 0.53 * driftT) + w * 0.06 * sin(driftT * tau),
			-75 + rise * 0.84,
			drift(0, 0, 0.49, -23 + 304 * driftT),
			1,
			0,
			ease(0.01, 0.1, t),
		)
	);
}
// The screen and falling ball meet at a fixed point. Before contact, each
// moves on its own path. After contact the screen carries the ball with it.
function catchPose(t, w) {
	const c = deviceCue;
	// Leave room for the outer corner to sweep around the fixed centre hinge.
	const scale = Math.min(1.1, w / 740);
	const pivot = 115;
	const impact = t - c.land;
	const age = Math.max(0, impact);
	const rise = ease(c.enter, c.hinge + 0.07, t);
	const angle = -180 * (1 - ease(c.hinge, c.open, t));
	const zoom = ease(3.25, 4.27, t);
	const d = mix(scale, Math.max(2, w / 580), zoom);
	const lift = clamp((t - c.open + 0.21) / (c.land - c.open + 0.21));
	const reach = lift * lift * (1.87 - 0.87 * lift);
	const rest = 450 - pivot * scale;
	// Catch on the upward stroke. Travel down once under the ball's weight,
	// coming to rest before the push through the screen.
	const height = 37;
	const offset =
		impact < 0
			? mix(35, -height, reach)
			: -height * (1 - clamp(age / 0.141)) ** 3;
	const cx = w * 0.5;
	const cy = mix(mix(1230, rest + offset * scale, rise), 450, zoom);
	const targetY = rest - (height + 24) * scale;
	const fall = clamp((t - c.drop) / (c.land - c.drop));
	const beginSize = 0.34 * Math.min(1, w / 538);
	// Match the folded shell radius (219 × .565) to the 13 pixel cells.
	const endSize = (scale * 0.394 * 130) / (219 * 0.565);
	const dropY = mix(64, targetY, fall ** 2.6);
	const dropX = w * 0.5 - 62 * Math.min(1, w / 538) * sin(PI * fall);
	return {
		cx,
		cy,
		d,
		angle,
		fall,
		dropX,
		dropY,
		dropSize: mix(beginSize, endSize, fall * fall),
		impact,
		zoom,
		scale,
		pivot,
	};
}
const screenGlass =
	repeat(43, (i) => rect(-146, -149 + i * 7, 292, 1, '#b2d7ee', 0.12)) +
	poly('#fff', '-166,-85 -166,-152 -157,-165 -31,-165 -144,91 -166,105', 0.061);
function fall3(t, w) {
	const c = deviceCue;
	let out = skyTravel(1.55 * clamp(t / c.sky), w);
	if (t <= c.drop) return out;
	const {
		cx,
		cy,
		d,
		angle,
		fall,
		dropX,
		dropY,
		dropSize,
		impact,
		zoom,
		scale,
		pivot,
	} = catchPose(t, w);
	const digitize = ease(-0.015, 0.096, impact);
	// Finish the contact glint before the camera pushes through the display.
	const glintAge = clamp(impact / 0.54);
	const glintLight = ease(0, 0.085, impact) * (1 - ease(0.085, 0.54, impact));
	const title = ease(-0.032, 0.225, impact) * (1 - ease(3.4, 3.87, t));
	const beat = t - burstAt;
	const light = ease(-0.35, 0.035, beat);
	const launch = ease(-0.39, 0.02, beat);
	if (t > c.enter && t < 4.18) {
		const display = at(
			0,
			-pivot,
			facePlate +
				pixelBG +
				(title > 0 ? fade(wordmark, title) : '') +
				at(
					0,
					-24,
					repeat(10, (i) =>
						at(0, 0, rect(-3, -96, 6, 9, '#bae0fc'), 1, 36 * i),
					),
					0.64 + 0.44 * (1 - (1 - glintAge) ** 2),
					0,
					glintLight,
				) +
				screenGlass,
		);
		out += at(
			cx,
			cy + d * pivot,
			at(0, pivot, device3) + at(0, 0, display, 1, angle),
			d,
			0,
			1 - ease(3.62, 4.18, t),
		);
	}
	const y = cy - 24 * (1 - zoom) * scale;
	const size = d * 0.394 * (1 - 0.12 * ease(3.43, 3.99, t) + 0.85 * launch);
	const x = cx;
	if (digitize < 1) {
		out += at(
			impact < 0 ? dropX : x,
			impact < 0 ? dropY : y,
			ball3(0, -78 * (1 - fall * fall)),
			impact < 0 ? dropSize : (size * 130) / (219 * 0.565),
			0,
			ease(c.drop, 1.09, t) * (1 - digitize),
		);
	}
	const toPaper = ease(3.73, 3.94, t);
	if (digitize > 0 && toPaper < 1)
		out += at(x, y, pixelOrb, size, 0, digitize * (1 - toPaper));
	const op = ease(-0.205, 0.18, beat);
	if (toPaper > 0) out += at(x, y, ball3(op, -16 * op), size, 0, toPaper);
	if (light > 0)
		out +=
			at(
				x,
				y,
				repeat(24, (i) =>
					at(
						0,
						0,
						poly(i % 2 ? paper : '#fbcc70', '-3,-163 6,-157 -9,-485', 0.7),
						0.56 + rand(3 * i) * 0.67,
						i * 15 + light * 10,
					),
				),
				size,
				0,
				light * light,
			) +
			at(
				x,
				y,
				glint('#fffdde'),
				(1 + op * 31) * Math.min(1, w / 538),
				0,
				0.93 * light,
			);
	return out;
}
const paw3 = (c, d) =>
	poly(
		c,
		'-48,90 -56,23 -48,-8 -34,-21 16,-22 37,-15 40,-2 29,4 49,10 50,24 34,31 40,43 34,54 24,56 24,67 1,79 -9,107',
	) + poly(d, '-48,90 -56,23 -34,37 -9,75 -9,107');
const arm3 = (c, d) =>
	poly(c, '-27,50 35,55 233,1190 -316,1190') +
	poly(d, '-27,50 23,57 -29,154 -316,1190') +
	line('M-35 71L40 79', d, 18);
function coffee3(t, w) {
	const a = w / 2;
	const r = Math.min(1.82, w / 496);
	const q = ease(0, 1.34, t);
	const x = 76 + 14 * sin(4.8 * t - 0.55 * sin(t * 3));
	const kettle =
		poly('#415565', '-42,-54 24,-49 58,24 37,56 -54,53 -78,27') +
		poly('#233544', '-42,-54 -32,14 34,52 -54,53 -78,27') +
		poly('#90adad', '-45,-48 -43,-58 22,-55 27,-46') +
		line('M-64 24Q-98 33 -104 4T-139 -29', '#425561', 9) +
		line('M27 -35Q100 -56 75 3L51 39', '#2b3746', 12);
	const tilt = -10 - q * 14 - 3.2 * sin(PI * ease(0.2, 1.08, t));
	const tx = x + 42;
	const ty = -92;
	const sx = tx - 139 * cos(tilt * rad) + 29 * sin(tilt * rad);
	const sy = ty - 139 * sin(tilt * rad) - 29 * cos(tilt * rad);
	const top =
		rect(-920, -1200, 1840, 2400, '#d9ab7d') +
		repeat(9, (i) =>
			at(-916 + i * 220, 0, line('M0 -1200V1200', '#b0845f', 3, 0.54), 1, 17),
		) +
		poly('#fff4c8', '-760,-710 156,-710 -310,520 -1191,502', 0.65) +
		at(-212, -133, keypad, 0.8, -17) +
		at(-245, 135, leaf, 0.83, 20) +
		at(128, 200, flashback, 0.63, 18) +
		at(-41, 122, dripper, 1.16) +
		line(`M${sx} ${sy}Q${sx - 14} ${sy + 11} -38 32`, '#fff8de', 4, 0.93) +
		at(tx, ty, kettle, 1, tilt) +
		at(tx + 69, ty - 22, arm3(denim, navy) + paw3(ink, lit), 1.07, -27) +
		at(-118, 91, arm3(denim, navy) + paw3(ink, lit), 0.87, 22);
	return at(a - 31 * q, 435 + 22 * q, top, r * (1 + 0.05 * q), -5 + 5 * q);
}
const mapleTrees = Array.from(
	{ length: 18 },
	(_, i) =>
		poly(
			i > 10 ? '#513838' : '#856054',
			'-29,0 -11,-272 -103,-422 -11,-320 6,-622 21,-399 99,-493 19,-350 21,0',
		) +
		repeat(8, (k) =>
			at(
				135 * cos(k * 2.4),
				-395 + 99 * sin(k * 2.4),
				leaf,
				1.49 + rand(i + k) * 0.92,
				k * 48,
			),
		),
);
function maple3(t, w) {
	const a = w / 2;
	const r = Math.min(1.54, w / 562);
	const q = ease(0, 1.34, t);
	const walk = sin(t * 5);
	const sky3 =
		rect(0, 0, w, 900, '#b6d6d7') +
		circle(0.61 * w, 315, 185, '#fff1c5') +
		poly(
			'#8d9e86',
			[
				[0, 300],
				[w * 0.31, 438],
				[w * 0.71, 341],
				[w, 231],
				[w, 731],
				[0, 760],
			].join(' '),
		) +
		rect(0, 520, w, 380, '#d59557') +
		poly(
			'#f2d298',
			[
				[a - 35, 520],
				[a + 12, 520],
				[a + 614, 900],
				[a - 452, 900],
			].join(' '),
		);
	let trees = '';
	for (let i = 0; i < 18; i++) {
		const dir = i % 2 ? 1 : -1;
		const j = Math.floor(i / 2);
		const s = (0.3 + 0.17 * j) * (0.9 + 0.17 * q);
		const x =
			a +
			dir *
				(91 + 22 * j + 10 * j * j) *
				Math.min(1, w / 1180) *
				(0.88 + 0.21 * q);
		trees += at(x, 542 + j * 34, mapleTrees[i], s, dir * 4);
	}
	const lens = portraitZoom(w, 3.05) * (0.93 + 0.08 * q);
	const breeze = t - 0.19 * sin(2.5 * t);
	const partner = at(
		a + w * 0.135 + 8 * walk,
		420 + 164 * lens + 5 * walk,
		visitor('tiger', 1, 0, 4, t * 3.6),
		lens,
	);
	return (
		sky3 +
		trees +
		partner +
		repeat(23, (i) =>
			at(
				rand(i + 4) * w + sin(i + breeze * 2) * 37,
				((rand(54 + i) * 920 + 76 * t + 19 * breeze) % 985) - 39,
				leaf,
				0.15 + 0.45 * rand(i * 4),
				i * 77 + breeze * 22 + 11 * sin(i + t * 2),
			),
		) +
		at(
			a - 91 * r,
			676 + 17 * walk,
			arm3(denim, navy) +
				paw3(ink, lit) +
				at(15, -75, leaf, 1.15, 19 + 5 * walk),
			r * 1.1,
			8 + 6 * walk,
		)
	);
}
const printZoom = (w) => Math.min(1.45, w / 545);
const candleLight = glint('#fff4bb');
function birthday3(t, w) {
	const a = w / 2;
	const z = printZoom(w);
	const v = ease(0, 1.56, t);
	const spark = ease(1.56, 1.92, t);
	return (
		rect(0, 0, w, 900, '#b27d55') +
		at(
			a,
			457,
			poly('#ffe4b2', '-1270,-1180 544,-1020 -530,1228 -1250,1268', 0.6) +
				at(-264, 127, cards, 1.46, -18) +
				at(301, -65, dripper, 1.56, 21) +
				at(-23, 0, snap(6), 0.98, -9) +
				at(
					0,
					21 - 9 * sin(PI * v),
					snap(4) + at(94, 23, candleLight, spark, 5, spark),
					0.92 + 0.15 * v,
					9 - 14 * v - 2.4 * sin(PI * ease(0.31, 1.29, t)),
				) +
				at(-170, 113, arm3(denim, navy) + paw3(ink, lit), 1, 17) +
				at(166, 136, arm3(denim, navy) + paw3(ink, lit), 1, -20),
			z,
			0,
		)
	);
}
function toast3(t, w) {
	const a = w / 2;
	const r = Math.min(2, w / 474);
	const z = printZoom(w);
	// The right rim starts on the middle candle throughout the dissolve.
	// Pivot both glasses on their inside lip so they meet without crossing.
	const f =
		0.7 * ease(0.35, 1, t) +
		0.3 * gather(0.35, 1, t) -
		0.05 * sin(PI * ease(0.19, 0.5, t)) -
		0.075 * Math.abs(rebound((t - 1) * 1.65)) -
		0.36 * ease(1.36, 1.98, t);
	const x = 102.35 * z * (1 - f);
	const y = mix(457 + 36.75 * z, 427 - 105 * r, f);
	const spark = 1 - ease(0.19, 0.61, t);
	const out =
		rect(0, 0, w, 900, '#3c2f37') +
		repeat(35, (i) =>
			circle(
				rand(i * 97) * w,
				55 + rand(i + 3) * 430,
				6 + 26 * rand(i),
				'#fabc6e',
				0.21 + 0.12 * cos(i + t * 4),
			),
		);
	const hands = repeat(2, (i) =>
		group(
			`scale(${i ? -1 : 1} 1)`,
			at(
				-x,
				y,
				at(
					-75,
					113.5,
					at(0, -37, beer, 1.27, 13) +
						paw3(i ? '#88c9bd' : ink, i ? '#609d99' : lit) +
						at(-12, 5, arm3(i ? paper : denim, i ? '#a3c4c5' : navy), 1, 12),
				),
				1.23 * r,
				2 * f,
			),
		),
	);
	return (
		out +
		at(a, 0, hands) +
		at(a + x, y, candleLight, 1.07 * z * spark, 0, spark) +
		at(
			a,
			427 - 105 * r,
			candleLight,
			1.34 * r,
			0,
			ease(0.95, 1.04, t) * (1 - ease(1.16, 1.49, t)),
		)
	);
}

// One continuous flight clock behind the original four cutaways.
const montage = [
	[burstAt, flight],
	[6.05, coffee3],
	[7.38, flight],
	[9.37, maple3],
	[10.71, flight],
	[12.21, birthday3],
	[14.13, toast3],
	[16.09, flight],
];
// Stagger the sparks on the beat. Each leaves the seam in the ball's local frame.
function claspStars(t, r, spin) {
	let out = '';
	for (let beat = 0; beat < 4; beat++) {
		const age = t - 16.39 - (beat * 60) / 118;
		if (age < 0 || age > 0.8) continue;
		const n = beat === 2 ? 9 : 6;
		for (let i = 0; i < n; i++) {
			const seed = beat * 11 + i;
			const p = clamp((age - rand(seed + 31) * 0.086) / 0.65);
			if (p <= 0 || p >= 1) continue;
			const a =
				spin * rad * 0.23 +
				(tau * (i + 0.2 * beat)) / n +
				0.31 * rand(seed) +
				0.42 * p;
			const d =
				r *
				((beat === 2 ? 89 : 68) +
					(132 + 71 * rand(seed + 8)) * glideOut(0, 1, p));
			const scale =
				(0.4 + 0.43 * rand(713 + seed)) *
				(beat === 2 ? 1.35 : 1) *
				Math.sqrt(r);
			const star = glint(['#fff8d5', '#ffcf68', '#ebffff'][i % 3]);
			out += at(
				d * cos(a),
				d * sin(a) - 36 * p * p,
				star,
				scale * sin(PI * p) ** 0.7,
				40 * p + i * 37,
				1 - ease(0.45, 1, p),
			);
		}
	}
	return out;
}
function memory(t, w = 1600, layer = null) {
	const cx = w / 2;
	const r = Math.min(1, w / 630);
	if (t < burstAt) return fall3(t, w);
	let out = '';
	if (t < 17.69) {
		let i = montage.length - 1;
		while (i > 0 && t < montage[i][0]) i--;
		const [start] = montage[i];
		const a = t - start;
		const f = ease(0, i === 0 ? 0.15 : 0.19, a);
		// Keep the later orbits in phase when the lead-in changes.
		const driftTime = i <= 1 ? t - burstAt : t - (139.67 - cuts[25]);
		const shot = ([offset, draw]) =>
			draw === flight
				? flight(t - burstAt, w, layer, driftTime)
				: draw(t - offset, w);
		if (f < 1) out += i === 0 ? fall3(t, w) : shot(montage[i - 1]);
		if (layer && montage[i][1] === flight) {
			layer.under = out;
			layer.alpha = f;
			out = shot(montage[i]);
		} else out += fade(shot(montage[i]), f);
		if ((i === 3 || i === 4) && a < 0.32) {
			const swipe = ease(0, 0.32, a);
			out += at(
				mix(-231, w + 231, swipe),
				366 + 81 * swipe,
				leaf,
				3.4 + 0.64 * sin(PI * swipe),
				-48 + 104 * swipe,
			);
		}
		if (i === 0 && a < 0.29)
			out += rect(
				0,
				0,
				w,
				900,
				'#fff7d3',
				0.94 * ease(0, 0.067, a) * (1 - ease(0.067, 0.29, a)),
			);
	}
	if (t > 16.29) {
		const q = ease(17.21, 17.69, t);
		const open = 0.49 * (1 - ease(17.16, 17.655, t));
		const hide = ease(18.58, 19.26, t);
		const d = ease(17.69, 19.38, t);
		const local = t - 20.7;
		const z = Math.min(2.21, w / 270);
		const behind = ease(17.83, 19.51, t);
		const drop = clamp((t - 19.04) / 1.32) ** 2;
		const bx = mix(cx, cx - 43 * z, behind);
		const by =
			mix(450 - 124 * sin(PI * d), 450 - 116 * z, behind) + drop * 135 * z;
		const spin =
			360 * ease(16.32, 17.83, t) + 7 * sin(PI * ease(17.65, 17.98, t));
		const arrival = ease(16.29, 16.73, t);
		const orbSize = mix(
			r *
				(0.48 +
					0.26 * ease(16.93, 17.63, t) +
					0.052 * rebound(t - 17.63) * (1 - ease(18.2, 18.55, t)) -
					0.15 * d),
			z * 0.116,
			behind,
		);
		out += fade(rect(0, 0, w, 900, '#172c43') + at(cx, 450, stars3), q);
		const orb = ball3(open, -16 + q * 16 - 123 * d - 64 * drop - spin);
		if (t < 18.74) out += at(bx, by, claspStars(t, r, -spin), 1, 0, arrival);
		const tucked = at(
			((bx - cx) / z + 43) / packScale,
			((by - 450) / z - 16) / packScale,
			orb,
			orbSize / (z * packScale),
			0,
			1 - ease(0.81, 1, drop),
		);
		if (hide > 0) out += fade(carry(local, w, tucked), hide);
		if (hide < 1) out += at(bx, by, orb, orbSize, 0, arrival * (1 - hide));
	}
	return out;
}

const credits = '音乐制作  ChiliChill 乐团    ·    演唱  宴宁 / 鹿喑kana';
// Shoulder-high tracking shots. Layered foreground moves faster than the distant buildings.
const skylines = new Map();
function skylineLayer(w, pan, y, tint, litWindows) {
	const offset = Math.floor(pan / 114);
	const count = Math.ceil(w / 114) + 4;
	const shift = `translate(${-(pan % 114)} 0)`;
	const last = skylines.get(tint);
	if (last && last.count === count && last.offset === offset)
		return group(shift, last.art);
	const art = repeat(count, (i) => {
		const idx = i + offset;
		const x = i * 114 - 114;
		const top = y - rand(idx + 38) * 119;
		return (
			rect(x, top, 116, 930, tint) +
			rect(x + 18, top - 18, 22, 24, tint) +
			repeat(7, (j) =>
				rect(
					x + 15 + (j % 2) * 45,
					top + 22 + Math.floor(j / 2) * 41,
					22,
					12,
					litWindows,
					rand(52 * idx + j) * 0.52,
				),
			)
		);
	});
	skylines.set(tint, { count, offset, art });
	return group(shift, art);
}
function bustWalk(t, w, x, angle, weight = 1, pace = 0.79, lens = 0) {
	const cycle = t * pace + 0.014 * sin(t * 3.2);
	const s = lens || Math.min(3.02, Math.max(2.55, w / 200));
	const { near, far, nearArm } = gait(cycle, 0, weight);
	const sway = cos(cycle * tau) * weight;
	const y =
		464 +
		s * 187 +
		(sin(2 * cycle * tau - 0.4) * 6 + sin(1.7 * t) * 4) * weight;
	const shoulder =
		jacket(t) +
		profile(t, angle + 1.05 * sin(cycle * tau * 2 - 1.4) - 0.85 * sway) +
		collar() +
		limb(-32, -115, ...nearArm, -1);
	const lower =
		s < 2.7
			? leg(9, 0, far.x, far.y, 1, true, far.toe) +
				leg(-9, 0, near.x, near.y, 1, false, near.toe)
			: '';
	return at(
		x - s * 18,
		y,
		tail(t * 0.4, sway * 0.17) +
			lower +
			at(0, 0, shoulder, 1, 4.3 + 0.47 * sway),
		s,
	);
}
function doorstep(t, p, w) {
	if (p > 0.56) return boarding(t - 5.712, (p - 0.56) / 0.44, w, 0);
	const open = ease(0, 1.78, t);
	const move = ease(0.96, 3.54, t);
	const pan = 54 * t * ease(0, 2.36, t) + 70 * move;
	const a = w * 0.5;
	const wide = Math.min(1, w / 960);
	const x = a + (w / 2 + 335) * (0.12 - 0.97 * ease(1.26, 4.85, t));
	const origin = a + w * (-0.066 + 0.11 * move);
	const front =
		rect(0, 0, w, 900, '#ded9c8') +
		skylineLayer(w, pan * 0.18, 400, '#b7b9b4', '#f9edcb') +
		repeat(5, (i) =>
			at(
				w * 0.49 * i - 120 - pan * 0.8,
				0,
				rect(-12, 0, 26, 900, '#8e9594') + rect(14, 0, 9, 900, '#f1efdc'),
			),
		) +
		rect(0, 655, w, 23, '#798385') +
		rect(0, 677, w, 223, '#959b9a') +
		poly(
			paper,
			[
				[w * 0.58, 0],
				[w, 0],
				[w * 0.74, 900],
				[w * 0.3, 900],
			].join(' '),
			0.25,
		);
	const jamb = x - 222 * wide;
	const edge = jamb + open * (w * 0.86 + 642);
	const slab =
		rect(-w * 2, 0, w * 2 + jamb, 900, '#5b6162') +
		rect(jamb - 34, 0, 34, 900, '#44494b') +
		rect(jamb - 10, 0, 10, 900, '#b2a892') +
		rect(jamb - 145, 0, 7, 900, '#737873') +
		rect(edge, 0, w * 2, 900, '#6a706f') +
		rect(edge, 0, 35, 900, '#333d44') +
		rect(edge + 35, 0, 11, 900, '#e5d9bd') +
		at(
			edge + 110,
			592,
			rect(-25, -47, 50, 162, '#424a50') +
				circle(0, 0, 17, '#b8b8b0') +
				rect(-8, -10, 143, 18, '#cdcabc'),
			1,
			14 * (1 - ease(0, 0.7, t)) - 3.8 * sin(PI * ease(0.62, 0.96, t)),
		);
	const light = poly(
		'#f9e9bd',
		[
			[jamb, 0],
			[edge, 0],
			[edge - 140, 900],
			[jamb - 370, 900],
		].join(' '),
		0.16 * open,
	);
	const follow = ease(1, 2.65, t);
	const closeLens = Math.min(3.02, Math.max(2.55, w / 200));
	const walk = bustWalk(
		t,
		w,
		origin,
		12 - 9 * open,
		move,
		0.79,
		mix(closeLens, sharedLens(w, 2.66), follow),
	);
	const wipe = w * (1 - ease(5.25, 5.7, t));
	return (
		front +
		slab +
		streetWalk('hazel', t - 1.88, w, 3.22, 1, 0.92) +
		walk +
		rect(0, 0, w, 900, '#182432', 0.48 * (1 - open)) +
		light +
		rect(wipe, 0, w, 900, '#475462', ease(4.77, 5.05, t))
	);
}
function trainDoors(w, open) {
	const g = (w / 2 + 30) * open;
	const side = (dir) =>
		group(
			`translate(${w / 2 + dir * g} 0) scale(${dir} 1)`,
			rect(0, 0, 56, 900, '#879197') +
				rect(0, 0, 12, 900, '#343e47') +
				rect(19, 0, 7, 900, '#f4f0df') +
				rect(56, 0, w, 139, '#c2c7c6') +
				rect(56, 730, w, 170, '#b0b7b7') +
				rect(50, 130, w, 12, '#36404a') +
				rect(50, 719, w, 11, '#38434c') +
				rect(47, 136, 10, 590, '#38434c') +
				rect(57, 142, w, 577, '#284155', 0.28) +
				rect(31, 774, w, 21, '#4e6d89') +
				rect(32, 797, w, 4, paper) +
				poly(paper, '79,719 305,142 399,142 173,719', 0.11),
		);
	return side(-1) + side(1);
}
function boarding(t, p, w, mode) {
	if (mode === 1) return rushHour(t, p, w);
	const a = w / 2;
	const fast = mode === 2;
	const s = Math.min(1, w / 723);
	const close = ease(0.754, 0.96, p);
	const part = ease(0.095, 0.331, p);
	const lean = ease(0.275, 0.52, p) - ease(0.55, 0.808, p);
	const push = ease(0.24, 0.73, p);
	const opening = fast ? 1 : part;
	const drift = 103 * mix(close, gather(0.754, 1, p), 0.66);
	const cabin =
		rect(0, 0, w, 900, '#afb6b7') +
		rect(0, 204, w, 388, '#dce1dc') +
		repeat(7, (i) =>
			rect(
				((i * 391 + 370 - drift) % (w + 342)) - 331,
				204,
				95,
				388,
				'#f4eddf',
				0.63,
			),
		) +
		rect(0, 46, w, 14, '#5f6f79') +
		repeat(11, (i) =>
			at(
				a + (i - 5) * 214,
				56,
				line('M0 0V84', '#84959c', 9) +
					line('M0 82L-39 139H39Z', '#718592', 12),
				1,
				3 * sin(t * 2),
			),
		);
	const slide = (0.5 - driftEase(p)) * w * 0.12;
	const wiggle = sin(t * 3) * 9;
	const z = sharedLens(w, fast ? 2.92 : 2.13);
	const closeUp = mix(Math.min(2.86, z + 0.76), z, push);
	const horizon = 412 + wiggle + 19 * lean;
	const gap = Math.min(w * 0.335, 145 * z) + 12 * s * lean;
	const x =
		a +
		mix(fast ? -0.1 * w : -0.24 * w, 9 * s, push) -
		Math.min(45, w * 0.035) * lean;
	const distant = z * 0.84;
	const far =
		passer(
			fast ? 4 : 0,
			t,
			a - 2 * gap + slide,
			horizon + distant * 188,
			distant,
			-1,
			0.58,
		) +
		passer(
			fast ? 5 : 1,
			t,
			a + 2 * gap + slide,
			horizon + distant * 188,
			distant,
			1,
			0.61,
		);
	const mid =
		passer(
			fast ? 6 : 2,
			t,
			a - 0.63 * gap - 65 * lean * s,
			horizon + 173 * z,
			0.92 * z,
			-1,
			0.8,
		) +
		passer(
			fast ? 7 : 3,
			t,
			a + 0.53 * gap + 78 * lean * s,
			horizon + 173 * z,
			0.92 * z,
			1,
			0.85,
		);
	const singleSleeve = fast
		? actor('wolf', 7 + 7 * lean - 4 * push, 'rest', t)
		: '';
	const rider = fast
		? singleSleeve
		: facing(t, 4 * lean, true, 'wolf', 0.8, sin(t * 5));
	const who = at(
		x - (fast ? 31 * lean : 0),
		horizon + 188 * closeUp,
		group(`scale(${1 - 0.12 * lean} 1)`, rider),
		closeUp,
		lean * (fast ? 5 : 6),
	);
	const squeeze = ease(0.32, 0.72, p);
	const slideIn = fast ? ease(0.1, 0.45, p) : squeeze;
	const y = horizon + 188 * z;
	const shoulderA = metro(
		fast ? 'detective' : 'fold',
		a - gap + wiggle - (1 - slideIn) * (w * 0.51 + 114),
		y,
		z,
		-1,
		0.98,
	);
	const right = a + gap + wiggle + 12 * s * (1 - push);
	const shoulderB = metro(fast ? 'sunny' : 'notch', right, y, z, 1, 0.98);
	const doors = trainDoors(w, opening - close);
	const near = shoulderA + shoulderB;
	const entering =
		!fast && p < 0.336
			? cabin + far + mid + near + doors + who
			: cabin + far + mid + who + near + doors;
	return (
		entering +
		rect(0, 0, w, 900, '#192a3b', 0.055) +
		rect(0, 0, w, 900, '#475462', mode === 0 ? 1 - ease(0, 0.08, p) : 0)
	);
}
function intoCrowd(p, t, w) {
	const z = sharedLens(w, 2.92);
	const shift = (driftEase(p) - 0.5) * w;
	const narrow = 1 - ease(460, 840, w);
	const body = bustWalk(
		t,
		w,
		w * (0.42 + 0.15 * driftEase(p) - 0.06 * narrow * ease(0.71, 0.96, p)),
		7,
		1,
		0.79,
		z,
	);
	const y = 464 + 188 * z;
	// The cream hood follows the red headband through the original crowd.
	const pass = ease(0.45, 0.85, p);
	const x =
		w * (0.86 - 0.14 * (p - 0.7) + 0.012 * narrow) + (1 - pass) * z * 148;
	const hood =
		p < 0.44
			? ''
			: metro(
					'cream',
					x,
					457 + 188 * z + 4 * sin(t * 9 + 0.8),
					z,
					1,
					0.98,
					4 * t + 0.8,
				);
	return (
		passer(9, t, w * 0.18 + shift * 0.4, 462 + 162 * z, 0.86 * z, -1, 0.56) +
		passer(10, t, w * 0.79 + shift * 0.46, 462 + 162 * z, 0.86 * z, 1, 0.55) +
		metro(
			'headset',
			w * (0.19 - 0.58 * ease(0.28, 0.79, p)) + 0.032 * w * sin(t * 2),
			y + 4 * sin(t * 9),
			z,
			1,
			0.97,
			4 * t,
		) +
		hood +
		body +
		metro(
			'ribbon',
			w * (0.83 - 0.76 * ease(0.38, 1.08, p)),
			y + 4 * sin(t * 9 + 2),
			z,
			1,
			0.98,
			4 * t + 2,
		)
	);
}
function homeward(t, p, w) {
	const a = w / 2;
	const span = Math.min(1100, Math.max(w * 0.8, 580));
	const travel = driftEase(p);
	const pan = span * (1.5 * travel - 0.25);
	const pools = repeat(5, (i) => {
		const x = a + span * (i - 1) - pan;
		return at(
			x,
			124,
			rect(-119, -155, 10, 244, '#283441') +
				line('M-114 50L-30 0H29', '#283441', 10) +
				poly('#354356', '-54,1 -27,-13 30,-12 54,0 47,9 -51,9') +
				poly('#edba70', '-48,8 48,8 383,824 -408,824', 0.105) +
				poly('#ffdb9a', '-41,8 23,8 55,814 -408,824', 0.07) +
				at(0, 10, glow('amber-pool', 385, 0.58)) +
				poly('#fff4cc', '-49,8 48,8 35,17 -35,17'),
		);
	});
	const light = 0.5 + 0.5 * cos((pan / span) * tau);
	const darks =
		rect(0, 0, w, 900, '#28374d') +
		skylineLayer(w, 42 * travel, 458, '#344557', '#fff3c5') +
		skylineLayer(w, 108 * travel, 622, '#243140', '#ffca80') +
		repeat(31, (i) =>
			circle(
				((i * 141 + 320 - travel * 300) % (w + 180)) - 90,
				394 + rand(i + 2) * 326,
				rand(20 * i) * 6 + 2,
				i % 3 ? '#e4c998' : '#afd7dd',
				0.46,
			),
		);
	const under =
		rect(0, 730, w, 170, '#232f3c') +
		rect(0, 767, w, 4, '#bda677', 0.5) +
		repeat(8, (i) =>
			rect(
				((i * 344 + 800 - travel * 777) % (w + 327)) - 230,
				824,
				146,
				4,
				'#c3af8b',
				0.31,
			),
		);
	const figure = bustWalk(
		t,
		w,
		a - 9,
		9 + sin(t) * 2,
		0.82,
		0.72,
		sharedLens(w, 2.66),
	);
	const warm = figure.replace(/#[0-9a-f]{6}/gi, (c) => {
		const vals = [1, 3, 5].map((i, j) =>
			Math.round(
				Number.parseInt(c.slice(i, i + 2), 16) * (0.62 + 0.34 * light) +
					[43, 31, 17][j] * light +
					[1, 5, 12][j],
			),
		);
		return `rgb(${vals.join(',')})`;
	});
	const evening = streetWalk('wing', t, w, 2.6, 1, 0.83);
	return (
		radiant('amber-pool', '#ffc77d', '#ffc77d00') +
		darks +
		pools +
		under +
		evening +
		warm
	);
}
// A phrase travels through the paper as thin resonant curves. No face marks.
function echoes(t, _w, stage, x, y, span) {
	if (t < 0) return '';
	const beat = 60 / 118;
	const v = 1 - ease(3.15, 3.79, t);
	const ripples = repeat(4, (i) => {
		const age = t - i * beat * 1.72;
		if (age <= 0 || age > 1.69) return '';
		const q = age / 1.69;
		const progress = driftEase(q);
		const width = span * (0.15 + progress * 0.99);
		const tall = 54 + progress * 230;
		const color = stage
			? i % 2
				? '#ffe7a1'
				: '#9ae3ec'
			: i % 2
				? '#c39c68'
				: blue;
		const alpha = ease(0, 0.13, q) * (1 - ease(0.54, 1, q));
		const arc =
			line(`M0 ${-tall} Q${width * 0.48} 0 0 ${tall}`, color, 3.2, 0.66) +
			line(
				`M-11 ${-tall * 0.63} Q${width * 0.31 - 11} 0 -11 ${tall * 0.63}`,
				color,
				1.65,
				0.39,
			);
		return at(
			width,
			-progress * 64,
			arc +
				at(
					width * 0.21,
					-0.46 * tall,
					glint(color),
					0.32 + 0.35 * sin(PI * q),
					13,
				),
			1,
			-6,
			alpha,
		);
	});
	const flecks = repeat(14, (i) => {
		const u = clamp((t - rand(i + 29) * 2.37) / 1.42);
		const a = span * (0.1 + 1.26 * glideOut(0, 1, u));
		const b = (rand(i + 133) - 0.56) * (55 + 354 * u) - 89 * u;
		const color = i % 3 === 1 ? '#e5aa5d' : stage ? '#daeeff' : sky;
		return at(
			a,
			b,
			glint(color),
			(0.23 + 0.51 * rand(i + 6)) * sin(PI * u),
			u * 64,
		);
	});
	return at(x, y, ripples + flecks, 1, 0, v);
}
function solo(t, _p, w) {
	const z = Math.min(4.12, Math.max(2.51, w / 172));
	const beat = (PI * t * 118) / 60;
	const body = at(
		w / 2,
		441,
		at(
			0,
			182,
			facing(
				t,
				3 * sin(beat * 0.5) - 2,
				false,
				'wolf',
				0.47 + 0.25 * sin(beat * 0.25),
			),
		),
		z,
		0.62 * sin(beat * 0.5),
	);
	const start = Math.min(w * 0.27, z * 53);
	const space = w * 0.5 - start;
	return (
		echoes(t, w, false, w / 2 + start, 466, space) +
		at(w / 2 - start, 466, flip(echoes(t - 0.16, w, false, 0, 0, space))) +
		body
	);
}
// The mouth, contents and front panel share a moving local frame.
const packBack =
	line('M-31 -53Q-39 -89 -6 -84L11 -58', '#66422e', 7) +
	poly('#965638', '-48,-49 -20,-64 24,-62 44,-49 47,47 -48,48') +
	poly('#392932', '-49,-49 -21,-59 24,-58 44,-49 18,-31 -30,-33');
const packFront =
	poly('#814533', '-49,-49 -21,-38 44,-49 51,47 43,61 -39,61 -53,47') +
	poly('#b56140', '-49,-49 -19,-39 18,-41 21,57 -38,57 -49,45') +
	poly('#cb7852', '-49,-49 -20,-39 19,-41 -7,-9 -48,4') +
	line('M-48 -48L-21 -38L19 -40L44 -49', '#f0b574', 3) +
	poly('#6f4539', '-52,5 -8,-4 5,3 6,45 -46,49 -55,40') +
	poly('#d6935c', '-52,4 -4,-3 3,7 4,39 -51,44') +
	line('M-50 14L2 9', '#563d34', 3) +
	rect(-13, 10, 4, 10, '#ffdda0') +
	line('M24 -35L29 41L48 44', '#5e3932', 3) +
	at(-21, -15, glint('#ffebc5'), 0.43, -9);
function stageLight(w) {
	const a = w * 0.5;
	return (
		rect(0, 0, w, 900, night) +
		poly(
			'#f8d99c',
			[
				[a - 103, -1],
				[a + 103, -1],
				[a + 631, 901],
				[a - 631, 901],
			].join(' '),
			0.19,
		)
	);
}
// The bag is drawn in the same torso coordinates on both sides of each cut.
const packScale = 0.625;
const packStrap =
	line('M-70 -114Q-47 -150 -18 -130Q4 -115 -15 -81L-54 -53', '#5b392e', 10) +
	line('M-70 -115Q-47 -150 -18 -130Q4 -115 -15 -81L-54 -53', '#bf7847', 6) +
	at(
		-9,
		-108,
		rect(-4, -5, 8, 10, '#f1c57f') + rect(-2, -3, 4, 6, '#824d38'),
		1,
		9,
	);
function wornPack(bob, orb, elapsed, sw) {
	// The 15-second phase reset at the cut spans exactly twelve pendulum cycles.
	const swing = 7 * sin(0.8 * tau * elapsed - 0.52) + sw * 8 - 0.82 * bob;
	const pocket = at(
		-83,
		-86 + bob,
		packBack + orb + packFront + zipperCharm(swing),
		packScale,
		-2 + bob * 0.63,
	);
	return `<g data-pack="lucario">${pocket}</g>`;
}
// Integrate eased cadence. The walk starts after the song cue, passes the
// costume cuts unchanged, and reaches the sprint on a complete cycle.
const walkHz = (12 - 1.4 * 2.07) / (15 - 1.95 - 1.4);
const runStart = cuts[29] - cuts[26];
const launchTime = (2 * (walkHz * (runStart - 1.95) - 8)) / (2.07 - walkHz);
function paceAt(t) {
	const ramp = (x, d) => {
		const u = clamp(x / d);
		return d * u * u * u * (1 - 0.5 * u) + Math.max(0, x - d);
	};
	const walk = ease(1.45, 2.45, t);
	const run = ease(runStart, runStart + launchTime, t);
	const phase =
		walkHz * ramp(t - 1.45, 1) +
		(2.07 - walkHz) * ramp(t - runStart, launchTime);
	const beat = ((t - 3.8) * 118) / 60;
	const role =
		beat < 1.7
			? 'wolf'
			: beat < 3.8
				? 'cafe'
				: beat < 5.9
					? 'travel'
					: beat < 8
						? 'trainer'
						: 'wolf';
	return { phase, walk, run, role };
}
// Shot 29, seconds relative to the first syllable at 169.6.
// The far toe stalls on its forward swing. The next two contacts come early,
// then the original cadence is recovered before the crowd reaches the lens.
function catchStep(s) {
	const pulse = (a, b, c) => ease(a, b, s) * (1 - ease(b, c, s));
	const snag = pulse(0.235, 0.345, 0.61);
	const brace = pulse(0.31, 0.64, 1.11);
	const plant = pulse(0.51, 0.715, 1.025);
	const second = pulse(0.91, 1.155, 1.55);
	const pitch = 16.5 * brace + 4.8 * second - 1.6 * pulse(1.23, 1.55, 1.98);
	const dip = 11 * plant + 4.3 * second;
	const reachOut = pulse(0.35, 0.63, 1.115);
	const release = pulse(0.84, 1.11, 1.5);
	return {
		snag,
		plant,
		second,
		pitch,
		dip,
		reachOut,
		release,
		shift: -0.043 * snag + 0.214 * (ease(0.425, 1.14, s) - ease(1.19, 2.68, s)),
		look: 6.6 * pulse(0.39, 0.73, 1.15) - 3.2 * pulse(0.79, 1.04, 1.52),
		pack:
			-5.3 * pulse(0.33, 0.61, 0.84) +
			4.8 * pulse(0.65, 0.85, 1.09) -
			2.1 * second +
			1.1 * pulse(1.16, 1.4, 1.71),
		space: ease(0.01, 0.65, s) - ease(1.06, 2.31, s),
	};
}
// Neutral commuters from the same paper silhouettes as the train scenes.
// The figures physically pass in front of the walker, leaving a clear exit.
function passingStream(h, w, z, focus, pose) {
	const distant = [];
	const close = [];
	const drift = ease(0, 0.48, h) * (1 - ease(1.82, 2.59, h));
	if (!drift) return pose;
	const row = (id, x, y, size, dir, opacity, near = false) => {
		const r = 97 * size;
		if (x < -r || x > w + r || opacity <= 0) return;
		const step = 2.7 * h + id * 0.73;
		const tint = near ? 0.17 : id < 33 ? 0.79 : 0.5;
		const mixGrey = (_, v) => {
			const channel = (shade, light) =>
				Math.round(mix(+v + shade, light, tint));
			return `rgb(${channel(-8, 235)},${channel(0, 233)},${channel(5, 225)})`;
		};
		const art = passer(
			id,
			step,
			x,
			y + 3 * size * sin(10.1 * h + id),
			size,
			dir,
			opacity,
		).replace(/rgb\((\d+),\d+,\d+\)/g, mixGrey);
		if (near) close.push(art);
		else distant.push(art);
	};
	const depth = Math.max(z, 1.62);
	const span = 136 * depth;
	const count = Math.ceil(w / span) + 3;
	for (let i = 0; i < count; i++) {
		const x = (i - 1.1) * span + depth * (h - 0.75) * 48;
		row(21 + i, x, 424 + 151 * depth, 0.79 * depth, -1, 1);
	}
	for (let i = 0; i < count; i++) {
		const x = (i - 0.9) * span - depth * (h - 1.37) * 124;
		row(33 + i, x, 414 + 166 * depth, (0.94 + 0.08 * sin(i * 7)) * depth, 1, 1);
	}
	// Stagger the two closest shoulders. Their overlap briefly hides the blue fringe.
	const speed = Math.max(295 * depth, 0.392 * w);
	const entering = 1 - ease(0, 0.96, h);
	const leaving = ease(1.55, 2.59, h);
	const glide = w * (0.35 * entering - 0.43 * leaving);
	const lead = ease(0, 0.36, h);
	row(
		16,
		focus + glide + speed * (0.545 - h),
		435 + 200 * depth,
		1.13 * depth,
		1,
		lead,
		true,
	);
	row(
		25,
		focus + glide + speed * (1.005 - h),
		421 + 222 * depth,
		1.41 * depth,
		1,
		1,
		true,
	);
	row(
		30,
		focus + glide + speed * (1.381 - h),
		446 + 228 * depth,
		1.45 * depth,
		1,
		1,
		true,
	);
	return fade(distant.join(''), drift) + pose + close.join('');
}
function carry(t, w, orb = '') {
	const { phase: basePhase, walk, run, role } = paceAt(t);
	const s = t - 9.4;
	const h = t - 12.2;
	const step = catchStep(s);
	const phase = basePhase + step.shift;
	const among = ease(0, 0.91, h) * (1 - ease(1.29, 2.61, h));
	const track = ease(1.5, 3.8, t);
	const turn = ease(3.8, 7.61, t);
	const z0 = Math.min(2.21, w / 270);
	const walkingZoom = Math.min(portraitZoom(w, 3.05), w / 216);
	const z =
		mix(mix(z0, walkingZoom, track), chaseZoom(w), run) *
		(1 - mix(0.252, 0.166, ease(490, 970, w)) * step.space - 0.103 * among);
	const sw = sin(tau * phase);
	const bounce = cos(2 * tau * phase);
	const lean = 3 * walk + 25 * run + step.pitch;
	const x =
		mix(
			w * 0.5 + z * mix(40, 14, track),
			chaseX(w, 0) - z * (187 * sin(28 * rad) + 5),
			run,
		) +
		Math.min(18, w * 0.018) * 4 * run * (1 - run) -
		z * (mix(39, 20, ease(490, 970, w)) * step.space + 6 * among) +
		z * 9 * ease(1.28, 1.91, h) * (1 - ease(1.91, 2.77, h));
	const y =
		450 +
		z * mix(102, 161, track) +
		bounce * walk * (5 + 12 * run) +
		(chaseOffsetY(w) - 2) * run +
		z * (step.dip - mix(16, 29, ease(510, 1030, w)) * step.space);
	const neck =
		mix(
			6 * (1 - walk) - 12 * ease(1.2, 2.23, t) + sin((PI * t * 118) / 120) * 2,
			-16 + sw * 2,
			run,
		) + step.look;
	const { near, far, nearArm } = gait(phase + 0.25, run, walk);
	if (s > 0 && s < 1.6) {
		far.x = mix(far.x, 4, step.snag);
		far.toe = mix(far.toe, 17, step.snag);
		far.y = mix(far.y, 196, step.snag) - step.dip;
		near.x += 13 * step.plant;
		near.y -= step.dip + 5 * step.snag;
		far.x += 6 * step.second;
	}
	const upper =
		mix(
			mix(mix(-16, nearArm[0], walk), -12 + sw * 43, run),
			68,
			step.reachOut,
		) -
		9 * step.release;
	const fore =
		mix(mix(mix(8, nearArm[1], walk), 60 + sw * 49, run), 108, step.reachOut) -
		4 * step.release;
	const arm = limb(-34 + 8 * run, -117, upper, fore, -1);
	const bob =
		4 * rebound(t + 0.36) +
		walk * (1.15 + 1.25 * run) * sin(2 * tau * phase - 0.6) +
		step.pack;
	// Use the sprint's time origin for the fringe and tail once Tito emerges.
	const detailTime = t - (h > 1.16 ? 15 : 0);
	const body = runningLook(
		role,
		detailTime,
		sw,
		0,
		run ? sprintTear(t - runStart) : '',
		{ neckTilt: neck, nearArm: arm, bob, orb },
	);
	const legs =
		leg(9, 0, far.x, far.y, 1, true, far.toe) +
		leg(-9, 0, near.x, near.y, 1, false, near.toe);
	const back = tail((0.29 + 0.18 * run) * (t - 15), 0.09 * sw * walk);
	const singer = at(x, y, legs + back + at(0, 0, body, 1, lean), z);
	let stage = '';
	if (turn < 1) {
		const lights = repeat(17, (i) => {
			const qr = ease(0.46 + i * 0.066, 1.05 + i * 0.066, t);
			const r = rand(759 + i);
			return at(
				(0.039 + 0.92 * rand(i + 4)) * w,
				143 + 478 * r - 56 * qr,
				glint(i % 2 ? '#ffd69c' : '#9bd9e8'),
				0.2 + 0.35 * r,
				23,
				0.71 * qr * (0.75 + 0.25 * sin(t * 4 + i)),
			);
		});
		const sound = echoes(
			t - 0.21,
			w,
			true,
			x + z * 61,
			y - z * 182,
			Math.max(70, w - x - z * 61),
		);
		stage = fade(stageLight(w) + lights + sound, 1 - turn);
	}
	// Start the streaks only once the stride has visibly lengthened.
	const u = clamp((t - runStart) / launchTime);
	const travel =
		490 * (t - runStart) +
		1630 * launchTime * (0.5 + u * u * u * (1 - 0.5 * u));
	const air =
		run > 0.075
			? repeat(12, (i) =>
					rect(
						w - ((travel + i * 219 + 20 * (w + 480)) % (w + 480)),
						83 + i * 72,
						417,
						4 + 5 * rand(i),
						paper,
						0.87 * ease(0.075, 1, run),
					),
				)
			: '';
	const focus = x + z * (7 + 184 * sin(lean * rad));
	return (
		stage +
		air +
		(h > 0 && h < 2.59 ? passingStream(h, w, z, focus, singer) : singer)
	);
}
function stageShot(p, w) {
	return carry(3.8 * p, w);
}
function buildPace(p, w) {
	return carry(3.8 + 5.6 * p, w);
}
function stride(p, w) {
	return carry(9.4 + 5.6 * p, w);
}

// Push in as the stride opens. Keep the bag and the muzzle inside both edges.
function chaseZoom(w) {
	return 1.1 * Math.min(3.57, w / 290);
}
// Crop closer to the shorts on tall displays and leave room above the ears.
function chaseOffsetY(w) {
	return mix(54, -22, ease(392, 695, w));
}
function chaseX(w, cross) {
	const follow = w * 0.5 + Math.min(w * 0.065, 115) * (cross - 0.5);
	// Allow for 174 units from the camera target to the back pocket at full lean.
	const roomForPack = 174 * chaseZoom(w) + w * (0.03 + 0.006 * cross);
	return Math.max(follow, roomForPack);
}
// Evening ride. Passengers compress toward the door as the next wave boards.
function rushHour(t, p, w) {
	const a = w * 0.5;
	const k = Math.min(1, w / 696);
	const r = ease(0.04, 0.43, p) - 0.42 * ease(0.59, 0.98, p);
	const slide = sin(t * 2.18) * 7 + 19 * r;
	const drift = mix(ease(0.54, 1, p), gather(0.54, 1, p), 0.54);
	const tunnel =
		rect(0, 0, w, 900, '#c2c6c7') +
		rect(0, 266, w, 398, '#747f87') +
		repeat(10, (i) =>
			rect(
				((i * 345 + 3500 - drift * 1730) % (w + 240)) - 175,
				275,
				124,
				373,
				paper,
				0.24,
			),
		) +
		rect(0, 54, w, 16, '#666f77') +
		repeat(11, (i) =>
			at(
				a - 104 + (i - 5) * 241,
				64,
				line('M0 0V86', '#84959c', 9) +
					line('M0 85L-40 149H40Z', '#5c6972', 11),
				1,
				2 * sin(3 * t) + 6 * drift,
			),
		);
	const z = sharedLens(w, 2.57);
	const horizon = 419 + 18 * r;
	const depth = z * 0.86;
	const rest = horizon + 188 * depth;
	const back =
		passer(13, t, a - 438 * k + slide, rest, depth, -1, 0.79) +
		passer(14, t, a + 426 * k + slide, rest, depth, 1, 0.81);
	const y = horizon + 188 * z;
	const span = Math.min(w * 0.315, 143 * z);
	const squeeze = at(
		a - 8 * k + slide,
		y,
		facing(t, -4 - 4 * r, false, 'wolf', -0.85),
		z,
		r * 3,
	);
	const gap = span * (1.39 - 0.44 * r);
	const people =
		metro('dragon', a - gap + slide, y, z, -1, 0.96) +
		metro('coat', a + gap + slide, y, z, 1, 0.97);
	const crossing = streetWalk('horn', t, w, 2.32, 1, 0.98);
	const post =
		rect(a + w * 0.454 + slide, 0, 14, 900, '#a4a9a9') +
		rect(a + w * 0.454 + slide + 11, 0, 5, 900, '#dce0de');
	return tunnel + back + squeeze + people + post + crossing;
}

// Motion stays in real time while the angle of the window light tracks the clock.
function workday(t, p, w, x, k, watches) {
	const noon = sin(PI * ease(0.015, 0.91, p));
	const late = ease(0.48, 0.82, p);
	const nightfall = ease(0.74, 0.997, p);
	const daylight = ease(0, 0.235, p) * (1 - nightfall);
	const golden = late * (1 - nightfall);
	const unit = Math.max(260, w * 0.29);
	const drift = unit * (-1.13 + 2.17 * driftEase(p));
	const slant = mix(-0.53, 0.56, driftEase(p)) * Math.min(1, w / 880);
	const beam = (a, b, y, z, dye, opacity) =>
		poly(
			dye,
			[
				[a + y * slant, y],
				[b + y * slant, y],
				[b + z * slant, z],
				[a + z * slant, z],
			].join(' '),
			opacity,
		);
	const panes = (y, z, strength) =>
		repeat(8, (i) => {
			const a = (i - 3) * unit + drift;
			return (
				beam(
					a,
					a + unit * 0.79,
					y,
					z,
					'rgb(255,245,216)',
					strength * (0.45 + 0.51 * noon),
				) +
				beam(
					a,
					a + unit * 0.79,
					y,
					z,
					'rgb(255,180,94)',
					strength * 0.9 * golden,
				) +
				beam(a + unit * 0.82, a + unit * 0.87, y, z, paper, strength * 0.58)
			);
		});
	const light =
		rect(0, 0, w, 900, 'rgb(172,187,202)') +
		rect(0, 0, w, 900, 'rgb(245,233,206)', noon * 0.72) +
		rect(0, 0, w, 900, 'rgb(241,171,118)', golden * 0.61) +
		rect(0, 0, w, 900, 'rgb(63,79,106)', nightfall * 0.89) +
		fade(panes(50, 420, 0.38) + panes(442, 677, 0.38), 1 - 0.95 * nightfall);
	const breath = sin(1.92 * t) * 1.34;
	const read =
		ease(1.07, 1.62, t) -
		ease(2.09, 2.58, t) +
		0.75 * (ease(3.51, 4.02, t) - ease(4.28, 4.9, t));
	const tap = [
		0.21, 0.48, 0.72, 1.01, 2.38, 2.57, 2.93, 3.28, 3.52, 4.7, 4.96,
	].reduce((a, b) => a + ease(b - 0.094, b, t) - ease(b, b + 0.138, t), 0);
	const body =
		at(
			0,
			-breath,
			jacket(t) +
				profile(4.79 + t * 0.65, 17.4 - 4.85 * read + 0.68 * sin(2.23 * t)) +
				collar(),
		) +
		limb(
			-27,
			-116 - breath,
			21 + 1.21 * read,
			75.4 - 2.35 * tap + 1.4 * read - breath * 0.8,
			-1,
		);
	const worker = at(
		x,
		680,
		tail(2.44 + 0.16 * sin(0.8 * t)) + at(0, 0, body, 1, 9),
		1.77 * k,
	);
	const counter =
		rect(0, 676, w, 224, sand) +
		rect(0, 675, w, 32 * k, '#726b60') +
		at(x + 228 * k, 675, at(-740, -670, desk), k);
	const pool = at(
		x + 259 * k,
		554,
		glow('desk-screen', 244, 0.31 * nightfall),
		k,
	);
	return (
		light +
		watches +
		worker +
		counter +
		fade(panes(676, 900, 0.31) + panes(0, 676, 0.103), daylight) +
		rect(0, 0, w, 900, navy, 0.26 - 0.16 * noon) +
		rect(0, 0, w, 900, 'rgb(29,46,81)', nightfall * 0.36) +
		radiant('desk-screen', 'rgb(210,239,255)', 'rgba(154,201,248,0)') +
		pool
	);
}

// Both scripts share one roll. Advance widths follow the letters as they
// turn into view, so Play stays beside the name throughout the change.
// Use the same Allo Medium for the two titles, rolling letters and credits.
const titleText = (x, y, text, size, color, anchor) =>
	txt(x, y, text, size, color, anchor, faceFont, 500);
function rollingGlyph(x, y, text, size, color, turn, span = 1) {
	// Keep both sides mounted even when edge-on. A glyph entering or leaving
	// the roll must not replace the other letters or restart text layout.
	const face = Math.abs(turn) >= 1 ? 0 : cos(turn * PI * 0.5);
	const folded = group(
		`scale(${span} ${face})`,
		titleText(0, size * 0.34, text, size, color),
	);
	return at(x, y - size * 0.34 + size * 0.79 * turn, folded, 1, 0, face * face);
}
const openingRest = actor('wolf', 8, 'rest', 0);
const openingStart = openingLine(0);
const openingEnd = openingLine(1);
function openingLine(u) {
	const size = 51;
	// Translate whole runs, keeping their text origins fixed for subpixel motion.
	const run = (x, ...args) => group(`translate(${x} 0)`, titleText(0, ...args));
	const exit = ease(0.075, 0.655, u);
	const enter = ease(0.135, 0.84, u);
	// These are both full-em glyphs. Give the incoming stroke a little air.
	const gap = 12 * sin(PI * enter);
	const chinese =
		rollingGlyph(-165 - gap / 2, 0, '我', 110, ink, -exit) +
		rollingGlyph(-165 - gap / 2, 0, '头', 110, ink, 1 - enter) +
		run(55 + gap / 2, 0, '的角色', 110, ink);
	const prefix = 5.79182 * size;
	const space = 0.26098 * size;
	const play = 2.02556 * size;
	const cap = 0.26695 * size;
	const widths = [0.64696, 0.24604, 0.34963, 0.60911].map((w) => w * size);
	const letters = widths.map((w, i) => {
		const phase = ease(0.135 + 0.05 * i, 0.84 + 0.05 * i, u);
		const advance = mix(i === 0 ? cap : 0, w, sin(phase * PI * 0.5));
		return { phase, advance };
	});
	const nameWidth = letters.reduce((sum, g) => sum + g.advance, 0);
	const suffix = ease(0.285, 0.99, u);
	const tail = 0.5354 * size * sin(suffix * PI * 0.5);
	const left = -(prefix + 2 * space + nameWidth + play + tail) * 0.5;
	let cursor = left + prefix + space;
	let english =
		run(left, 88, 'All the Parts', size, blue, 'start') +
		rollingGlyph(cursor + cap / 2, 88, 'I', size, blue, -exit);
	for (const [i, { phase, advance }] of letters.entries()) {
		english += rollingGlyph(
			cursor + advance * 0.5,
			88,
			'Tito'[i],
			size,
			blue,
			1 - phase,
			advance / widths[i],
		);
		cursor += advance;
	}
	english +=
		run(cursor + space, 88, 'Play', size, blue, 'start') +
		rollingGlyph(
			cursor + space + play + tail / 2,
			88,
			's',
			size,
			blue,
			1 - suffix,
			tail / (0.5354 * size),
		);
	const clip = `<defs><clipPath id="intro-cn">${rect(-278, -106, 556, 131, paper)}</clipPath><clipPath id="intro-en">${rect(-340, 38, 680, 68, paper)}</clipPath></defs>`;
	return `<g text-rendering="geometricPrecision">${clip}<g clip-path="url(#intro-cn)">${chinese}</g><g clip-path="url(#intro-en)">${english}</g></g>`;
}
function before(n, p, t, w) {
	const a = w * 0.5;
	const wide = w > 880;
	const z = Math.min(1, w / 550);
	const breath = sin(2.3 * t);
	const chill = '#b9bfc2';
	const skyline = rect(0, 0, w, 900, chill);
	const wind = p - 0.054 * sin(tau * p) + 0.021 * sin(2 * tau * p);
	const strand = at(
		w * 0.24 + w * 0.62 * wind,
		720 - 620 * wind + 53 * sin(wind * PI * 3),
		drift(0, 0, 0.82, wind * 481 + 18 * sin(tau * wind)),
		z,
	);
	if (n === 1) {
		const rise = ease(10.14, 16.88, t);
		const name = ease(0.045, 0.24, p);
		const k = Math.min(1, w / 802);
		// Let the name turn halfway before the title makes room for Tito.
		const move = wide ? ease(9.91, 12.63, t) : ease(10.14, 14.4, t);
		const slide = move + 0.42 * move * (1 - move);
		const endX = Math.max(309, w * 0.305);
		const centre = wide ? mix(a, endX, slide) : a;
		const y = wide ? 390 : 318 - 132 * slide;
		const heroSize = wide ? Math.min(2.24, w / 625) : Math.min(1.76, w / 289);
		// Ease both endpoints so the muzzle never hits a hard stop mid-slide.
		const clearOfTitle = (x) => Math.max(w * 0.75, x + 313 * k + 79 * heroSize);
		const heroX = wide
			? mix(clearOfTitle(a), clearOfTitle(endX), slide)
			: w * 0.56;
		const roll = clamp((t - 9.18) / 1.29);
		const title =
			roll === 0 ? openingStart : roll === 1 ? openingEnd : openingLine(roll);
		const hero = at(
			heroX,
			wide ? 856 - 46 * rise : 1008 - 134 * rise,
			t <= 10.27
				? openingRest
				: actor('wolf', 8 - 18 * rise + breath * 1.7, 'rest', t),
			heroSize,
			0,
			ease(10.27, 12.58, t),
		);
		return (
			hero +
			at(
				centre,
				y,
				title + fade(titleText(0, 188, credits, 27), ease(0.18, 0.32, p)),
				k,
				0,
				name,
			) +
			fade(strand, 1 - ease(0.25, 0.46, p) + ease(0.7, 0.86, p))
		);
	}
	if (n === 2) return doorstep(t, p, w);

	if (n === 3 || n === 4) {
		const rush = n === 4;
		const k = Math.min(1, w / 675);
		const shift = 20 * sin(t);
		const arr = 1 - ease(0.66, 0.95, p);
		const hand = ease(0.23, 0.46, p);
		const x = wide ? w * 0.315 : a - 88 * k;
		const watches = rush
			? repeat(wide ? 3 : 1, (i) =>
					at(
						wide ? (w * (i + 0.5)) / 3 : a,
						160,
						clock(104, 42 + 3888 * driftEase(p) + i * 79),
						0.84,
					),
				)
			: '';
		if (rush) return workday(t, p, w, x, k, watches);
		const shadePanels = repeat(5, (i) =>
			at(
				(w / 3) * (i - 0.9) + shift,
				0,
				poly(paper, '0,63 401,63 183,715 -218,715', 0.51),
			),
		);
		const scale = Math.min(1.77, w / 320);
		const left = wide ? x : a - 88 * scale;
		const work = at(
			left,
			680,
			actor('wolf', 16 + 2 * sin(t * 2.3) - 11 * hand * arr, 'work', t * 0.42),
			scale,
		);
		const approach = ease(0.045, 0.3, p) - ease(0.68, 0.954, p);
		const give = ease(0.256, 0.474, p) - ease(0.61, 0.92, p);
		const tip = 3 + 3.7 * give - 0.95 * sin(PI * ease(0.46, 0.59, p));
		const colleague = at(
			mix(w + 266, wide ? w * 0.68 : a + 82 * scale, approach),
			680,
			spirit({
				kind: 'satchel',
				side: 1,
				gap: 0,
				scale: 1,
				alpha: 1,
				lean: tip,
				hug: 0.64 + 0.28 * hand * arr,
				phase: approach * 9.8,
				t: t * 0.74,
				folder: true,
			})
				.join('')
				.replace(/#[0-9a-f]{6}/gi, cameoTint),
			scale,
		);
		return (
			skyline +
			shadePanels +
			colleague +
			work +
			rect(0, 676, w, 224, sand) +
			rect(0, 675, w, 32 * k, '#726b60') +
			at(x + 228 * k, 675, at(-740, -670, desk), k) +
			rect(0, 0, w, 900, navy, 0.12 + 0.14 * ease(0.35, 0.94, p))
		);
	}
	if (n === 5 || n === 15) return boarding(t, p, w, n === 5 ? 1 : 2);
	if (n === 12) return intoCrowd(p, t, w);

	if (n === 6) return homeward(t, p, w);

	if (n === 8) {
		const k = driftEase(p);
		const lens = portraitZoom(w, 3.16) + 0.59 * k;
		return at(
			a - 5 * lens,
			426 + 169 * lens,
			facing(t, 7 - 9 * glideOut(0.04, 0.93, p), false, 'wolf', 0.6),
			lens,
		);
	}
	if (n === 9) return solo(t, p, w);

	if (n === 11) {
		const q = ease(0.15, 0.55, p);
		const k = Math.min(1, w / 532);
		const lens = Math.min(2.44 + 0.18 * q, w / 252);
		const x = a - 180 * k;
		const y = 465 + 150 * lens + Math.max(0, (2.31 - lens) * 91);
		const pour = q - 0.94 * ease(0.67, 0.95, p);
		const spill = clamp((p - 0.18) / 0.79);
		const [ex, ey] = reach(-27, -116, 71, 32);
		const [wx, wy] = reach(ex, ey, 69, 110);
		const [gx, gy] = reach(wx, wy, 16, 110);
		const gripX = x + lens * (gx * cos(9 * rad) - gy * sin(9 * rad));
		const gripY = y + lens * (gy * cos(9 * rad) + gx * sin(9 * rad));
		const cup = at(
			gripX,
			gripY,
			at(41, -3, flip(mug), 0.99) +
				at(
					47,
					-35,
					line('M0 0Q24 -41 44 -18T87 -21', '#8b573d', 6) +
						repeat(3, (i) =>
							circle(
								34 + i * 19,
								-28 + 15 * i + 68 * (spill * spill - 0.58),
								4 - i * 0.6,
								'#8b573d',
							),
						),
					pour,
					0,
					1 - ease(0.68, 0.97, p),
				),
			lens,
			14 * pour,
		);
		return (
			rect(0, 773, w, 127, sand) +
			cup +
			at(x, y, actor('cafe', 14 + 3 * sin(t * 2), 'work', t), lens)
		);
	}
	if (n === 13) {
		const pan = ease(0.055, 0.49, p);
		const z = sharedLens(w, 2.98);
		const lens = mix(z, portraitZoom(w, 3.22) + 0.33 * ease(0.1, 1, p), pan);
		const y = 426 + lens * 188;
		const gap = Math.min(w * 0.326, 143 * z) + (w * 0.42 + 365) * pan;
		return (
			at(a, y, facing(t, 9 - 14 * ease(0, 0.43, p), true, 'wolf', 0.48), lens) +
			metro('crownRed', a - gap, 426 + z * 188, z, -1, 0.98, 4 * t) +
			metro('frost', a + gap, 426 + z * 188, z, 1, 0.98, 4 * t + 0.5) +
			at(w * 0.79, 134, glint(blue), sin(PI * p) * 0.78)
		);
	}
	if (n === 16) {
		const s = Math.min(3.01, w / 286);
		const left = a - 0.247 * w;
		const right = a + 0.247 * w;
		const edge = Math.min(985, 450 + 150 * s);
		const matt =
			poly(
				sand,
				[
					[0, edge + 11],
					[w * 0.54, edge - 12],
					[w, edge + 10],
					[w, 940],
					[0, 940],
				].join(' '),
			) +
			poly(
				bg,
				[
					[0, edge + 11],
					[w * 0.52, edge],
					[w, edge + 10],
					[w, 940],
					[0, 940],
				].join(' '),
			);
		return (
			poly(
				'#ded5c6',
				[
					[a + 57, 0],
					[w, 0],
					[w, 900],
					[a - 66, 900],
				].join(' '),
			) +
			at(
				left,
				420 + 159 * s,
				facing(t, -8 * ease(0, 0.43, p), false, 'wolf', 0.9),
				s,
			) +
			at(
				right + 8 * s,
				420 + 159 * s,
				flip(actor('wolf', 25 * ease(0.3, 0.78, p), 'rest', t)),
				s,
			) +
			matt +
			at(a - 9, Math.max(64, 337 - 75 * s), glint(blue), sin(PI * p) * 1.25)
		);
	}
	if (n === 17) {
		// Decade crosses behind Tito. Their paths arc apart as their shoulders pass.
		const u = driftEase(p);
		const s = portraitZoom(w, 3.31);
		const gap = w * 0.314;
		const tiger = at(
			a + gap * (1 - 2 * u),
			354 + 145 * s - 29 * sin(PI * u),
			visitor('tiger', 1, 0, 4, 0),
			s * 0.91,
			6,
		);
		const tito = at(
			a + gap * (2 * u - 1),
			578 + 190 * s + 28 * sin(PI * u),
			actor('wolf', -9, 'rest', t),
			s * 1.12,
			-7,
		);
		return (
			rect(0, 0, w, 900, '#30415a') +
			at(a, 450, stars3, 1 + 0.12 * u) +
			at(a, 461, orbit, 1, -28 + 15 * u) +
			circle(w * 0.78, 160, 106, sky, 0.34) +
			tiger +
			tito
		);
	}
	return '';
}

function finish(n, p, t, w, locale) {
	if (n === 27) return stageShot(p, w);
	if (n === 30 || n === 31)
		return sprint(t + (n === 31 ? cuts[30] - cuts[29] : 0), w);

	if (n === 32) return outro(p, w, locale);
}
// The panel fades in place. The window caption belongs to the frame, so
// maximizing never redraws the main title at intermediate heights.
const lastReel = {
	firstTurn: 0.162,
	rollLag: 0.255,
	rollOut: 0.55,
	press: 0.469,
	maximize: 0.488,
	expanded: 0.542,
	credits: 0.529,
};
function windowFrame(p, w) {
	const enter = ease(0, 0.065, p);
	const { press, maximize, expanded } = lastReel;
	const down = ease(press, maximize, p) - ease(maximize, maximize + 0.019, p);
	const u = clamp((p - maximize) / (expanded - maximize));
	const expand = ease(0, 1, 1 - (1 - u) ** 1.8);
	const small = ease(350, 990, w);
	const sw = mix(Math.min(824, w * 0.619), w * 0.7, expand);
	const sh = mix(295 + 125 * small, 630, expand);
	const left = (w - sw) * 0.5;
	const top = (900 - sh) * 0.5;
	const bar = 46 + 12 * small + 8 * expand;
	const edge = '#4a6a88';
	const d = sw - 19 - 16 * small;
	const pane =
		bevel(4, 6, sw, sh, 10, '#c8bda9') +
		bevel(0, 0, sw, sh, 10, edge) +
		bevel(3, 3, sw - 6, sh - 6, 8, '#f5f0e6') +
		line(`M1 ${bar}H${sw - 1}`, edge, 2.5);
	const icon =
		expand < 0.54 ? 'M-8 -8H8V8H-8Z' : 'M-4 -5V-9H9V4H5M-9 -5H5V9H-9Z';
	const controls = at(
		d,
		bar / 2,
		line('M-9 -8L8 9M-9 9L8 -8M-86 6H-68', edge, 2.2) +
			at(
				-38,
				0,
				fade(bevel(-17, -16, 34, 32, 5, blue), down * 0.23) +
					line(icon, edge, 2.2),
				1 - 0.23 * down,
			),
		0.56 + 0.49 * small,
	);
	const point = 18 + small * 6;
	const sinceTurn =
		(p - lastReel.firstTurn) * 15.95 - lastReel.rollLag - lastReel.rollOut;
	const caption =
		sinceTurn <= 0
			? ''
			: fade(
					titleText(
						17 + small * 5,
						bar * 0.5 + 0.35 * point,
						closingTitles[0][0],
						point,
						'#778b9b',
						'start',
					),
					ease(0, 0.18, sinceTurn),
				);
	return at(
		left,
		top + 26 * (1 - enter),
		pane + controls + caption,
		1,
		0,
		enter,
	);
}
// Shaped em advances at Allo 500 (102% size-adjust) and full-width Han.
const closingTitles = [
	[
		'REWIND 2026',
		83,
		[
			0.65095, 0.62455, 1.01353, 0.26695, 0.75753, 0.72864, 0.26098, 0.61409,
			0.64348, 0.61409, 0.61559,
		],
	],
	['最大化自我', 81, [1, 1, 1, 1, 1]],
	[
		'Maximize Myself',
		74,
		[
			0.91342, 0.56877, 0.56379, 0.24604, 0.88403, 0.24604, 0.53988, 0.5877,
			0.26098, 0.91989, 0.57674, 0.5354, 0.5877, 0.24604, 0.37752,
		],
	],
];
const signatures = [
	['Tito', 67, [0.64696, 0.24604, 0.34963, 0.60911]],
	['头头', 55, [1, 1]],
	[
		'yours truly',
		53,
		[
			0.55582, 0.60911, 0.60264, 0.38848, 0.5354, 0.26098, 0.37951, 0.38848,
			0.60264, 0.25251, 0.57674,
		],
	],
];
function flipRow(rows, p, signature) {
	const progressTime = p - (signature ? 0.053 / 15.95 : 0);
	const state =
		progressTime < lastReel.firstTurn ? 0 : progressTime < 0.355 ? 1 : 2;
	const elapsed =
		(progressTime - [0, lastReel.firstTurn, 0.355][state]) * 15.95;
	const dye = signature ? blue : ink;
	const byWidth = signature ? 55 * 1.18137 + 19 : 0;
	const length = ([, size, ems]) => ems.reduce((a, b) => a + b) * size;
	const by = (x) =>
		signature ? titleText(x - 19, 0, 'by', 55, ink, 'end') : '';
	const current = rows[state];
	if (!state || elapsed < 0 || elapsed >= 0.98) {
		const x = (byWidth - length(current)) * 0.5;
		return by(x) + titleText(x, 0, current[0], current[1], dye, 'start');
	}
	const prev = rows[state - 1];
	// Recenter the live line as the new letters roll in. The signature prefix
	// shares the same moving edge, including when changing to "yours truly".
	const progress = ease(0.16, 0.85, elapsed);
	const width = mix(length(prev), length(current), progress);
	const x = (byWidth - width) * 0.5;
	const render = (row, incoming) => {
		const [text, size, ems] = row;
		const radius = length(row) / 2;
		const center = signature ? x + radius : 0;
		let cursor = -radius;
		return [...text]
			.map((ch, i) => {
				const span = ems[i] * size;
				const local =
					elapsed - (lastReel.rollLag * i) / Math.max(1, text.length - 1);
				const turn = incoming
					? 1 - ease(0.13, 0.7, local)
					: -ease(0, lastReel.rollOut, local);
				const glyph = rollingGlyph(
					center + cursor + span * 0.5,
					0,
					ch,
					size,
					dye,
					turn,
				);
				cursor += span;
				return glyph;
			})
			.join('');
	};
	const id = signature ? 'outro-name' : 'outro-title';
	const mask = rect(
		-372,
		signature ? -68 : -84,
		760,
		signature ? 88 : 103,
		paper,
	);
	return `${by(x)}<defs><clipPath id="${id}">${mask}</clipPath></defs><g clip-path="url(#${id})">${render(prev, false)}${render(current, true)}</g>`;
}
// The same note is typeset for a narrow or a wide credits window.
// A vertical bar is a discretionary break on phones.
const animationNotes = {
	'zh-cn': {
		title: '代码动画由 Astra 完成',
		method: [
			'本片的所有画面均用纯代码绘制。',
			'图形由 SVG 路径和多边形构成，|动画由 JavaScript 驱动。',
			'角色参考由 Tito 转述的角色特征实现。',
		],
		media: '未使用 AI 生成的图片、音频、|视频或其他媒体素材。',
	},
	'zh-tw': {
		title: '程式動畫由 Astra 製作',
		method: [
			'本片的所有畫面均以純程式碼繪製。',
			'圖形由 SVG 路徑和多邊形構成，|動畫由 JavaScript 驅動。',
			'角色參考由 Tito 轉述的角色特徵實現。',
		],
		media: '未使用 AI 生成的圖片、音訊、|影片或其他媒體素材。',
	},
	ja: {
		title: 'アニメーション実装　Astra',
		method: [
			'すべての絵をコードだけで描きました。',
			'SVG のパスと多角形で形を作り、|JavaScript で動かしました。',
			'Tito の説明からキャラクターを描きました。',
		],
		media: '画像・音声・映像など、AI で生成した|素材は一切使用していません。',
	},
	en: {
		title: 'Code animation by Astra',
		method: [
			'All visuals were drawn in code| with SVG paths and polygons,',
			'then animated with JavaScript.',
			'Characters drawn from Tito’s descriptions.',
		],
		media: 'No AI-generated images, audio,| video or other media were used.',
	},
};
function animationCredit(locale, w) {
	const note = animationNotes[locale];
	const compact = w < 1110;
	const lines = (value) =>
		compact
			? value.split('|').map((part) => part.trim())
			: [value.replace('|', '')];
	const method = note.method.flatMap(lines);
	const gap = compact ? 26.5 : 31;
	const scale = Math.min(1, (w * 0.7) / (compact ? 413 : 788));
	const row = (text, index) =>
		titleText(0, 37 + gap * index, text, compact ? 18.6 : 19.5, denim);
	return at(
		0,
		compact ? 555 : 567,
		titleText(0, 0, note.title, compact ? 23 : 25, blue) +
			method.map(row).join('') +
			at(
				0,
				10,
				lines(note.media)
					.map((text, i) => row(text, method.length + i))
					.join(''),
			),
		scale,
	);
}
function outro(p, w, locale) {
	const center = w / 2;
	const small = w < 1240;
	const { press, maximize, expanded, credits } = lastReel;
	const startSize = Math.min(1, (w * 0.619) / 683);
	const restingY = 450 - 39 * startSize;
	const opacity = 1 - ease(press + 0.007, maximize + 0.023, p);
	const title =
		opacity <= 0
			? ''
			: at(
					center,
					restingY,
					fade(flipRow(closingTitles, p, false), ease(0, 0.038, p)) +
						at(
							0,
							111,
							flipRow(signatures, p, true),
							1,
							0,
							ease(0.034, 0.093, p),
						),
					startSize,
					0,
					opacity,
				);
	const s = Math.min(1.01, (w * 0.7) / 419);
	const creditLine = (y, key, value) =>
		titleText(-16, y, key, 26, denim, 'end') +
		titleText(16, y, value, 30, ink, 'start');
	const lines =
		creditLine(0, 'Music', 'ChiliChill 乐团') +
		creditLine(56, 'Vocals', '宴宁 / 鹿喑kana') +
		creditLine(112, 'Concept', 'Tito');
	const list =
		p <= credits
			? ''
			: at(
					center,
					small ? 295 : 292,
					titleText(0, 0, 'credits', 74, blue) + at(-46, 89, lines),
					s,
					0,
					ease(credits, credits + 0.056, p),
				);
	return (
		rect(0, 0, w, 900, bg) +
		windowFrame(p, w) +
		title +
		list +
		at(
			center,
			0,
			animationCredit(locale, w),
			1,
			0,
			ease(expanded, expanded + 0.064, p),
		)
	);
}

function paintAt(time, w, locale = 'zh-cn') {
	const t = Math.max(0, Math.min(200.75, time));
	let n = 1;
	while (n < 32 && t >= cuts[n]) n++;
	if (t >= skyStart && t < cuts[26]) return memory(t - cuts[25], w);
	const dt = t - cuts[n - 1];
	const p = dt / (cuts[n] - cuts[n - 1]);
	if ([7, 10, 14, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 29].includes(n))
		return scene(n, p, w);
	const art = n < 18 ? before(n, p, dt, w) : finish(n, p, dt, w, locale);
	return (
		(n === 1 ? '' : rect(0, 0, w, 900, bg)) +
		(n === 6
			? art
			: n < 7
				? muted(art, n === 1 ? 0.22 : n === 2 ? 0.52 : 0.68)
				: n <= 16
					? muted(art, 0.21)
					: art)
	);
}

/** Mount the V21 drawing engine on the site's own playback surface. */
export function mountFilm(stage, entry, signal, syncInvitation) {
	const el = (id) => stage.querySelector(`#${id}`);
	const audio = el('music');
	const screenArt = el('film');
	const range = el('seek');
	const body = stage;

	// Cues are keyed to the audio clock, including seeks and replays.
	// [start, end, simplified, English, Japanese, traditional, optional original language]
	const lyrics = [
		[
			21.6,
			26.1,
			'我见过流泪祷告的神灵',
			"I've seen gods weep as they prayed",
			'涙を流して祈る神々を見た',
			'我見過流淚禱告的神靈',
		],
		[
			26.2,
			31.5,
			'竟与我一样有困惑无明',
			'As lost in the dark as I am',
			'僕と同じように 迷いを抱えていた',
			'竟與我一樣有困惑無明',
		],
		[
			31.8,
			36.2,
			'我见过鬼魅也曾为谁低眉',
			"I've seen ghosts soften their gaze for someone",
			'誰かにそっと目を伏せる魔物も見た',
			'我見過鬼魅也曾為誰低眉',
		],
		[
			36.2,
			42.8,
			'护着某寸慈悲咽下遗憾',
			'Swallowing regret to keep a little kindness alive',
			'小さな優しさを守って 悔いをのみ込んだ',
			'護著某寸慈悲嚥下遺憾',
		],
		[
			43.4,
			46,
			'日子一天天荏苒',
			'The days slip by',
			'一日 また一日と過ぎてゆく',
			'日子一天天荏苒',
		],
		[
			46,
			48.6,
			'消化着人类的平凡',
			'I take in the ordinary things that make us human',
			'人の平凡さを噛みしめて',
			'消化著人類的平凡',
		],
		[
			48.6,
			51.2,
			'在柴米油盐的戏台',
			'On the stage of everyday life',
			'暮らしという舞台で',
			'在柴米油鹽的戲台',
		],
		[
			51.2,
			53.7,
			'扮演人山人海',
			'I play a sea of faces',
			'名もない群衆を演じる',
			'扮演人山人海',
		],
		[
			53.8,
			56.4,
			'灯光总忽明忽暗',
			'The lights keep flickering',
			'明かりは灯っては消える',
			'燈光總忽明忽暗',
		],
		[
			56.4,
			59,
			'我们时而欢笑 时而感伤',
			'Sometimes we laugh, sometimes we ache',
			'笑ったり 切なくなったり',
			'我們時而歡笑 時而感傷',
		],
		[
			59,
			61.3,
			'这场戏不长不短',
			'This play is neither long nor short',
			'長くも短くもないこの劇',
			'這場戲不長不短',
		],
		[
			61.4,
			64,
			'你觉得怎么样？',
			'What do you think?',
			'君にはどう映った？',
			'你覺得怎麼樣？',
		],
		[
			64.1,
			68,
			'等我唱完这首歌',
			'When I finish this song',
			'この歌を歌い終えたら',
			'等我唱完這首歌',
		],
		[
			68,
			73.2,
			'明天我又会是什么角色',
			'What part will I play tomorrow?',
			'明日の僕は何を演じるんだろう',
			'明天我又會是什麼角色',
		],
		[
			73.4,
			76.2,
			'就算略显笨拙',
			"Even if I'm a little clumsy",
			'少しくらい不器用でも',
			'就算略顯笨拙',
		],
		[
			76.2,
			79,
			'也许不会被记得',
			'Even if no one remembers me',
			'誰の記憶にも残らなくても',
			'也許不會被記得',
		],
		[
			79,
			85.2,
			'可都是努力活着的我啊',
			'Every one of them is me, trying my best to live',
			'どれも懸命に生きている僕なんだ',
			'可都是努力活著的我啊',
		],
		[
			85.7,
			88.5,
			'是大人 或谁的小孩',
			"A grown-up, or somebody's child",
			'大人だったり 誰かの子どもだったり',
			'是大人 或誰的小孩',
		],
		[
			88.5,
			91.6,
			'赶车的路上擦身而过的 stranger',
			'A stranger you pass rushing for the train',
			'電車に急ぐ途中ですれ違う誰か',
			'趕車的路上擦身而過的 stranger',
		],
		[91.7, 93.2, '智者 愚人', 'A sage, a fool', '賢者 愚か者', '智者 愚人'],
		[
			93.2,
			95,
			'是宇宙里谁的伙伴',
			"Someone's companion in the universe",
			'この宇宙の誰かの相棒',
			'是宇宙裡誰的夥伴',
		],
		[
			95,
			96.4,
			'至亲的存在',
			'Someone held dear',
			'かけがえのない人',
			'至親的存在',
		],
		[
			96.5,
			99,
			'这些都是我的名字 我的名字',
			'These are all my names, all my names',
			'みんな僕の名前 僕の名前',
			'這些都是我的名字 我的名字',
			'en',
		],
		[
			99,
			101.4,
			'把每一张名片装订成册',
			'I bind all my name cards into a book',
			'名刺を一枚ずつ綴じて',
			'把每一張名片裝訂成冊',
		],
		[101.4, 102.9, '捻指翻开', 'I turn the pages', '指先でめくる', '捻指翻開'],
		[
			102.9,
			106,
			'字里行间写满了“是我”',
			"Between every line I read, “That's me”",
			'行間にあふれる「これが僕だ」',
			'字裡行間寫滿了「是我」',
		],
		[
			106.1,
			109,
			'生活的碎片',
			'Pieces of my life',
			'僕の日々のかけら',
			'生活的碎片',
			'en',
		],
		[
			109,
			112.2,
			'那些以为被时间敲碎了',
			'I thought time had shattered it',
			'時に砕かれたと思っていた',
			'那些以為被時間敲碎了',
		],
		[112.2, 116.8, '模糊的', 'That hazy memory', 'おぼろげな', '模糊的'],
		[
			116.8,
			121.6,
			'很微弱的勇敢',
			'Of the faintest spark of courage',
			'ほんのわずかな勇気',
			'很微弱的勇敢',
		],
		[
			121.8,
			124.4,
			'风花的自由',
			'The freedom of petals on the wind',
			'風に舞う花の自由',
			'風花的自由',
		],
		[
			124.4,
			127,
			'孩童的简单',
			'The innocence of a child',
			'子どもの素直さ',
			'孩童的簡單',
		],
		[
			127,
			129.5,
			'要温柔 要盛开',
			'Be gentle, bloom',
			'優しくあれ 咲き誇れ',
			'要溫柔 要盛開',
		],
		[
			129.5,
			132,
			'要崇高 要呐喊',
			'Aim high, cry out',
			'気高くあれ 声を上げろ',
			'要崇高 要吶喊',
		],
		[
			132,
			135.75,
			'是你教会我',
			"You're the one who taught me",
			'君が教えてくれたんだ',
			'是你教會我',
		],
		[
			135.75,
			139.5,
			'爱与被爱',
			'To love and be loved',
			'愛すること 愛されること',
			'愛與被愛',
		],
		[
			160.2,
			164,
			'等我唱完这首歌',
			'When I finish this song',
			'この歌を歌い終えたら',
			'等我唱完這首歌',
		],
		[
			164,
			169.4,
			'明天我又会是什么角色',
			'What part will I play tomorrow?',
			'明日の僕は何を演じるんだろう',
			'明天我又會是什麼角色',
		],
		[
			169.6,
			172.4,
			'就算略显笨拙',
			"Even if I'm a little clumsy",
			'少しくらい不器用でも',
			'就算略顯笨拙',
		],
		[
			172.4,
			175.2,
			'也许不会被记得',
			'Even if no one remembers me',
			'誰の記憶にも残らなくても',
			'也許不會被記得',
		],
		[
			175.2,
			180.8,
			'可都是努力活着的我啊',
			'Every one of them is me, trying my best to live',
			'どれも懸命に生きている僕なんだ',
			'可都是努力活著的我啊',
		],
		[180.8, 184.8, '每一刻', 'Every single moment', 'どの瞬間も', '每一刻'],
	];
	const captions = el('captions');
	const original = el('caption-original');
	const translation = el('caption-translation');
	const leadText = original.firstElementChild;
	const secondText = translation.firstElementChild;
	const traditional = entry === 'zh-tw';
	const zh = traditional ? 'zh-TW' : 'zh-CN';
	const zhColumn = traditional ? 5 : 2;
	const quietCaptions = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	// Short breaths keep the same backdrop. Only the sung intervals contain text.
	const captionBeats = lyrics.map((cue, i) => {
		const [start, end] = cue;
		const before = lyrics[i - 1]?.[1] ?? Number.NEGATIVE_INFINITY;
		const after = lyrics[i + 1]?.[0] ?? Number.POSITIVE_INFINITY;
		return {
			cue,
			start,
			end,
			enter: Math.min(0.19, (end - start) * 0.1),
			exit: Math.min(0.145, (end - start) * 0.08),
			open: start - before > 0.7,
			close: after - end > 0.7,
		};
	});
	let currentCue = null;
	let steadyCue = null;
	function showCaption(time) {
		const beat = captionBeats.find((item) => time < item.end);
		const active = beat && time >= beat.start;
		const cue = active ? beat.cue : null;
		const hidden = !active && (!beat || beat.open);
		if (
			active &&
			time >= beat.start + beat.enter &&
			time <= beat.end - beat.exit
		) {
			if (steadyCue === cue) return;
			steadyCue = cue;
		} else steadyCue = null;
		if (cue !== currentCue) {
			currentCue = cue;
			const english = cue?.[6] === 'en';
			const lead = english ? 3 : zhColumn;
			const second = entry === 'ja' ? 4 : english ? zhColumn : 3;
			original.lang = english ? 'en' : zh;
			translation.lang = entry === 'ja' ? 'ja' : english ? zh : 'en';
			leadText.textContent = cue?.[lead] ?? '';
			secondText.textContent = cue?.[second] ?? '';
		}
		if (captions.hidden !== hidden) captions.hidden = hidden;
		if (!active) {
			if (!hidden) captions.style.opacity = '1';
			return;
		}

		// One playhead for both lines. Only the text moves inside each window.
		const still = quietCaptions?.matches;
		const incoming = still ? 0 : clamp(1 - (time - beat.start) / beat.enter);
		const outgoing = still ? 0 : clamp(1 - (beat.end - time) / beat.exit);
		const rise = incoming ** 2;
		const lift = outgoing ** 2;
		const shift = 58 * rise - 65 * lift;
		const move = shift ? `translateY(${shift}%)` : 'none';
		const opacity = String(1 - rise - lift);
		leadText.style.transform = secondText.style.transform = move;
		leadText.style.opacity = secondText.style.opacity = opacity;
		captions.style.opacity = String(
			1 - (beat.open ? rise : 0) - (beat.close ? lift : 0),
		);
	}

	// Keep the last SVG tree while the camera, colours and pose change. Only
	// patch our own double-quoted attributes. Text, tag and structural changes
	// (and any future markup format) are handed back to the native SVG parser.
	function filmSurface(root) {
		let previous = null;
		let nodes = null;
		function patch(next) {
			if (!nodes || next.length !== previous.length || next[0] !== previous[0])
				return false;
			let n = -1;
			for (let i = 1; i < next.length; i++) {
				const tag = next[i];
				const old = previous[i];
				if (tag[0] === '/') {
					if (tag !== old) return false;
					continue;
				}
				n++;
				if (tag === old) continue;
				if (!nodes[n] || !/^[a-zA-Z]/.test(tag)) return false;
				const a = old.split('"');
				const b = tag.split('"');
				if (a.length !== b.length || !(b.length & 1)) return false;
				for (let j = 0; j < b.length; j += 2) if (a[j] !== b[j]) return false;
				for (let j = 1; j < b.length; j += 2) {
					if (a[j] === b[j]) continue;
					const before = b[j - 1];
					if (!before.endsWith('=')) return false;
					const field = before.slice(before.lastIndexOf(' ') + 1, -1);
					if (!/^[a-zA-Z][\w-]*$/.test(field) || b[j].includes('&'))
						return false;
					nodes[n].setAttribute(field, b[j]);
				}
			}
			return true;
		}
		return (markup, cache = true) => {
			const next = cache && markup ? markup.split('<') : null;
			if (!next || !patch(next)) {
				root.innerHTML = markup;
				nodes = next ? root.querySelectorAll?.('*') : null;
			}
			previous = next;
		};
	}
	const paintFilm = filmSurface(screenArt);

	// One offscreen atlas made solely from the original inline SVG. The two SVG
	// planes keep the outgoing memory and the incoming flash in their original order.
	function makeFlightLayer() {
		const canvas = el('flight-layer');
		const under = el('memory-under');
		if (typeof Image === 'undefined' || !canvas?.getContext) return null;
		const ctx = canvas.getContext('2d');
		if (!ctx) return null;
		const paintUnder = filmSurface(under);
		const slot = 320;
		const unit = 96;
		const tiles = [];
		const layer = {
			ctx,
			tiles,
			sheet: null,
			ready: false,
			used: false,
			under: '',
			alpha: 1,
			shown: false,
		};
		// Decode only our own SVG. Keep the original vector path active until the
		// complete sheet is ready. Cancel stale work after a seek, resize or exit.
		function rasterize(svg, W, H, ready) {
			const img = new Image();
			img.onload = () => {
				if (signal.aborted) return;
				const sheet = document.createElement('canvas');
				sheet.width = W;
				sheet.height = H;
				const brush = sheet.getContext('2d');
				if (!brush) return;
				brush.drawImage(img, 0, 0);
				ready(sheet);
			};
			img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
			return () => {
				img.onload = null;
				img.removeAttribute('src');
			};
		}
		let pending;
		let pendingPaper;
		let viewWidth = 0;
		layer.preparePaper = () => {
			if (pendingPaper || layer.paper) return;
			// Include the parts just outside the viewport that fly back into it.
			const span = 388 * portraitZoom(width, 3.25);
			const left = (width - span) / 2;
			const top = 450 - span * 0.375;
			const pixels = Math.min(
				1800,
				Math.ceil(
					span *
						Math.max(1, (filmHeight * (window.devicePixelRatio || 1)) / 900),
				),
			);
			const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="${left} ${top} ${span} ${span}">${badge(1, width)}</svg>`;
			pendingPaper = rasterize(svg, pixels, pixels, (sheet) => {
				layer.paper = { sheet, left, top, span, ctx };
				pendingPaper = null;
			});
		};
		layer.releasePaper = () => {
			pendingPaper?.();
			pendingPaper = null;
			if (!layer.paper) return;
			layer.paper.sheet.width = layer.paper.sheet.height = 1;
			layer.paper = null;
			canvas.width = canvas.height = 1;
			viewWidth = 0;
		};
		layer.prepare = () => {
			if (pending || layer.ready) return;
			const columns = Math.ceil(Math.sqrt(itemCount));
			const rows = Math.ceil(itemCount / columns);
			const W = slot * columns;
			const dustColumns = Math.floor(W / unit);
			const H = slot * rows + unit * Math.ceil(dustArt.length / dustColumns);
			let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
			for (let i = 0; i < itemCount + dustArt.length; i++) {
				const small = i >= itemCount;
				const size = small ? unit : slot;
				const index = small ? i - itemCount : i;
				const cols = small ? dustColumns : columns;
				const x = (index % cols) * size;
				const y = (small ? rows * slot : 0) + Math.floor(index / cols) * size;
				const half = small ? 32 : halfTile[i];
				tiles[i] = [x, y, size];
				svg += at(
					x + size / 2,
					y + size / 2,
					small ? dustArt[index] : keepsakes[i][0],
					size / (2 * half),
				);
			}
			pending = rasterize(`${svg}</svg>`, W, H, (sheet) => {
				layer.sheet = sheet;
				layer.ready = true;
				pending = null;
			});
		};
		layer.beginFrame = () => {
			layer.used = true;
			if (viewWidth !== width) {
				viewWidth = width;
				const scale = Math.min(
					1.5,
					Math.sqrt(1650000 / (width * 900)),
					(filmHeight * (window.devicePixelRatio || 1)) / 900,
				);
				canvas.width = Math.round(width * scale);
				canvas.height = Math.round(900 * scale);
				under.setAttribute('viewBox', `0 0 ${width} 900`);
			}
			ctx.setTransform(canvas.width / width, 0, 0, canvas.height / 900, 0, 0);
			ctx.globalAlpha = 1;
		};
		layer.begin = (cx, cy, zoom, _focus, radius) => {
			layer.beginFrame();
			const sky = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
			sky.addColorStop(0, '#fff9e4');
			sky.addColorStop(1, '#64cdd2');
			ctx.fillStyle = sky;
			ctx.fillRect(0, 0, width, 900);
			ctx.translate(cx, cy);
			ctx.scale(zoom, zoom);
		};
		layer.present = () => {
			if (!layer.used && !layer.shown) return;
			if (layer.under || under.style.display !== 'none')
				paintUnder(layer.under);
			under.style.display = layer.under ? 'block' : 'none';
			canvas.hidden = !layer.used;
			canvas.style.opacity = String(layer.alpha);
			layer.shown = layer.used;
		};
		layer.resize = () => {
			layer.releasePaper();
			viewWidth = 0;
		};
		layer.release = () => {
			pending?.();
			pending = null;
			if (!layer.ready) return;
			layer.ready = false;
			layer.sheet.width = layer.sheet.height = 1;
			layer.sheet = null;
			canvas.width = canvas.height = 1;
			viewWidth = 0;
		};
		return layer;
	}
	const flightLayer = makeFlightLayer();
	let emptyFilm = false;
	function drawFilm(pos) {
		const layer = flightLayer;
		const local = pos - cuts[25];
		if (layer) {
			if (local >= -9 && local < 17.69) layer.prepare();
			else layer.release();
			if (pos >= cuts[18] - 4 && pos < cuts[19]) layer.preparePaper();
			else layer.releasePaper();
			layer.used = false;
			layer.under = '';
			layer.alpha = 1;
		}
		const render = layer?.ready && local >= burstAt && local < 17.69;
		const cachedPaper = layer?.paper && pos > cuts[18] && pos < cuts[19];
		let markup;
		if (cachedPaper) {
			layer.beginFrame();
			layer.ctx.fillStyle = bg;
			layer.ctx.fillRect(0, 0, width, 900);
			markup = scatter(
				(pos - cuts[18]) / (cuts[19] - cuts[18]),
				width,
				null,
				layer.paper,
			);
		} else {
			markup = render
				? memory(local, width, layer)
				: paintAt(pos, width, entry);
		}
		// Scatter owns its live nodes and updates their transforms independently.
		if (!emptyFilm || markup)
			paintFilm(markup, !!cachedPaper || pos <= cuts[18] || pos >= cuts[19]);
		emptyFilm = !markup;
		layer?.present();
	}

	let paperNodes = null;
	let meshWidth = 0;
	let filmHeight = 900;
	let width = 1600;
	let loop = 0;
	let last = -1;
	let primedWidth = 0;
	const limit = () =>
		Number.isFinite(audio.duration) && audio.duration > 0
			? audio.duration
			: cuts[cuts.length - 1];
	const clock = (s) =>
		[Math.floor(s / 60), Math.floor(s % 60)]
			.map((n) => String(n).padStart(2, '0'))
			.join(':');
	// Use the audio clock for the pose. On slower devices, give the browser
	// a frame to breathe after repeated missed refreshes, then try full rate again.
	let nextPaint = 0;
	let lastStamp = 0;
	let misses = 0;
	let slowUntil = 0;
	function draw(force = false, stamp = 0) {
		if (stage.classList.contains('cover')) return;
		const pos = audio.currentTime || 0;
		const shredding = pos > cuts[18] && pos < cuts[19];
		if (force) {
			lastStamp = nextPaint = misses = slowUntil = 0;
		} else {
			const gap = stamp - lastStamp;
			lastStamp = stamp;
			if (stamp >= slowUntil && gap > 22 && gap < 100) {
				if (++misses >= 4) {
					slowUntil = stamp + 2000;
					misses = 0;
				}
			} else misses = 0;
		}
		showCaption(pos);
		if (!force && pos === last) return;
		if (!force && stamp < nextPaint - 1.5) return;
		const interval = 1000 / (stamp < slowUntil ? 30 : 60);
		if (stamp - nextPaint >= interval) nextPaint = stamp;
		nextPaint = stamp ? nextPaint + interval : 0;
		last = pos;
		syncInvitation(pos, limit());
		stage.classList.toggle('opening', pos < cuts[1]);
		stage.classList.toggle('light-frame', pos < cuts[1] || pos >= cuts[31]);
		const primed = pos === 0 && primedWidth === width;
		primedWidth = 0;
		if (shredding && !flightLayer?.paper && paperNodes && meshWidth === width) {
			scatter((pos - cuts[18]) / (cuts[19] - cuts[18]), width, paperNodes);
		} else if (!primed) {
			drawFilm(pos);
			paperNodes =
				shredding && !flightLayer?.paper
					? screenArt.querySelector?.('#paper-flight')?.children
					: null;
			meshWidth = width;
		}
		const when = clock(audio.ended ? Math.round(limit()) : pos);
		if (el('now').textContent !== when) {
			el('now').textContent = when;
			range.setAttribute('aria-valuetext', when);
		}
		if (force || !body.classList.contains('sleep')) syncRange(pos);
	}
	function syncRange(time) {
		range.value = String(time);
		range.style.setProperty('--position', `${100 * clamp(time / limit())}%`);
	}
	function size() {
		const h = screenArt.clientHeight || innerHeight;
		filmHeight = h;
		flightLayer?.resize();
		width = Math.max(
			320,
			Math.min(
				2150,
				Math.round((900 * (screenArt.clientWidth || innerWidth)) / h),
			),
		);
		screenArt.setAttribute('viewBox', `0 0 ${width} 900`);
		if (stage.classList.contains('cover')) {
			if (primedWidth !== width) paintFilm(paintAt(0, width, entry));
			primedWidth = width;
			return;
		}
		draw(true);
	}
	function tick(stamp) {
		loop = 0;
		if (audio.paused || audio.ended) return;
		draw(false, stamp);
		loop = requestAnimationFrame(tick);
	}
	function resume() {
		if (!loop) loop = requestAnimationFrame(tick);
	}
	function stop() {
		cancelAnimationFrame(loop);
		loop = 0;
	}
	function repaint() {
		draw(true);
	}
	const options = { signal };
	audio.addEventListener('playing', resume, options);
	audio.addEventListener(
		'pause',
		() => {
			stop();
			repaint();
		},
		options,
	);
	audio.addEventListener('seeked', repaint, options);
	audio.addEventListener('ended', repaint, options);
	quietCaptions?.addEventListener?.(
		'change',
		() => showCaption(audio.currentTime),
		options,
	);
	const resize = new ResizeObserver(size);
	resize.observe(stage);
	document.addEventListener(
		'visibilitychange',
		() => {
			if (!document.hidden) size();
		},
		options,
	);
	signal.addEventListener(
		'abort',
		() => {
			stop();
			resize.disconnect();
			flightLayer?.releasePaper();
			flightLayer?.release();
		},
		{ once: true },
	);
	size();
	return { repaint, syncRange };
}
