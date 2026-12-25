import type { filmText } from '~/i18n/rewindFilm';
import { required } from './element';

type Copy = (typeof filmText)['zh-cn'];
type Action = 'play' | 'finish' | 'heart' | 'sign';
const key = 'rewind26-visitor';
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const endpoint = local
	? 'http://127.0.0.1:8796/film'
	: 'https://rewind26-counter.tito-xd.workers.dev/film';

// Independent of the site locale. In restricted storage, keep it for this tab.
function read(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}
function store(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		/* storage may be disabled */
	}
}
function newVisitor() {
	if (crypto.randomUUID) return crypto.randomUUID();
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	bytes[6] = (bytes[6] & 15) | 64;
	bytes[8] = (bytes[8] & 63) | 128;
	return Array.from(
		bytes,
		(b, i) =>
			([4, 6, 8, 10].includes(i) ? '-' : '') + b.toString(16).padStart(2, '0'),
	).join('');
}
let ephemeral: string | undefined;
function visitor() {
	const saved = read(key);
	if (saved) return saved;
	ephemeral ??= newVisitor();
	store(key, ephemeral);
	return ephemeral;
}

export function enableVisits(
	page: HTMLElement,
	audio: HTMLAudioElement,
	t: Copy,
	signal: AbortSignal,
) {
	const options = { signal };
	const heart = required<HTMLButtonElement>(page, '#heart');
	const count = required<HTMLElement>(page, '#heart-count');
	const status = required<HTMLElement>(page, '#heart-status');
	const dialog = required<HTMLDialogElement>(page, 'dialog');
	const form = required<HTMLFormElement>(dialog, 'form');
	const field = required<HTMLInputElement>(form, 'input');
	const save = required<HTMLButtonElement>(form, '.sign');
	const warn = required<HTMLElement>(form, '[role=alert]');
	const savedKey = 'rewind26-blue-heart';
	let sent = !!read(key) && read(savedKey) === read(key);
	let heartRequest: Promise<boolean> | undefined;
	let signed = false;
	let total = -1;
	let noticeTimer = 0;

	function notice(message: string) {
		clearTimeout(noticeTimer);
		status.textContent = message;
		noticeTimer = window.setTimeout(() => {
			status.textContent = '';
		}, 3200);
	}
	function retry() {
		if (dialog.open) warn.textContent = t.retry;
		else notice(t.retry);
	}
	signal.addEventListener('abort', () => clearTimeout(noticeTimer), {
		once: true,
	});

	function mark() {
		heart.setAttribute('aria-pressed', String(sent));
		heart.setAttribute('aria-label', sent ? t.left : t.heart);
	}
	async function request(action?: Action, id?: string) {
		const response = await fetch(endpoint, {
			method: action ? 'POST' : 'GET',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			...(action
				? {
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ action, visitor: visitor(), id }),
						keepalive: true,
					}
				: {}),
			signal: AbortSignal.timeout(8500),
		});
		if (!response.ok) throw new Error(String(response.status));
		const data: { hearts: number } = await response.json();
		if (!Number.isSafeInteger(data.hearts) || data.hearts < 0)
			throw new Error('Invalid count');
		if (!signal.aborted && data.hearts > total) {
			total = data.hearts;
			count.textContent = total.toLocaleString(document.documentElement.lang);
		}
	}
	mark();
	void request().catch(() => {});
	const events = new Set<'play' | 'finish'>();
	function record(action: 'play' | 'finish') {
		if (events.has(action)) return;
		events.add(action);
		void request(action).catch(() => events.delete(action));
	}
	audio.addEventListener('playing', () => record('play'), options);
	audio.addEventListener(
		'ended',
		() => {
			// The end screen is always available. Do not count a jump to the end as watching.
			let seconds = 0;
			const ranges = audio.played;
			for (let i = 0; i < ranges.length; i++)
				seconds += ranges.end(i) - ranges.start(i);
			if (seconds >= audio.duration * 0.95) record('finish');
		},
		options,
	);

	function sendHeart() {
		if (sent) return Promise.resolve(true);
		heartRequest ??= request('heart')
			.then(() => {
				sent = true;
				store(savedKey, visitor());
				mark();
				return true;
			})
			.catch(() => {
				retry();
				return false;
			})
			.finally(() => {
				heartRequest = undefined;
			});
		return heartRequest;
	}

	heart.addEventListener(
		'click',
		() => {
			if (signed) {
				notice(t.signed);
				return;
			}
			status.textContent = warn.textContent = '';
			dialog.showModal();
			void sendHeart();
		},
		options,
	);
	dialog
		.querySelector('.close')
		?.addEventListener('click', () => dialog.close(), options);
	dialog.addEventListener(
		'click',
		(e) => {
			if (e.target === dialog) dialog.close();
		},
		options,
	);
	dialog.addEventListener(
		'close',
		() => {
			form.reset();
			if (!sent && warn.textContent) notice(t.retry);
		},
		options,
	);
	form.addEventListener(
		'submit',
		async (e) => {
			e.preventDefault();
			if (save.disabled) return;
			const id = field.value.trim();
			if (!id) {
				dialog.close();
				return;
			}
			if (
				[...id].length > 32 ||
				/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(id) ||
				!/[^\p{White_Space}\p{Default_Ignorable_Code_Point}]/u.test(id)
			) {
				warn.textContent = t.invalid;
				field.focus();
				return;
			}
			save.disabled = true;
			warn.textContent = '';
			try {
				if (!(await sendHeart())) return;
				await request('sign', id);
				signed = true;
				dialog.close();
				notice(t.signed);
			} catch {
				retry();
			} finally {
				save.disabled = false;
			}
		},
		options,
	);
}
