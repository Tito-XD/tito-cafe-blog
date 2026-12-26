import { commentText } from '~/i18n/comments';
import type { Locale } from '~/i18n/config';
import { challenge } from './commentChallenge';

type Message = {
	id: string;
	parentId: string | null;
	name: string;
	body: string;
	createdAt: number;
	githubLogin: string | null;
	sourceUrl: string | null;
	reactions: Record<string, number> | null;
};
type Thread = {
	comments: Message[];
	user: { login: string } | null;
	githubEnabled: boolean;
	turnstileKey: string | null;
};
const icons: Record<string, string> = {
	THUMBS_UP: '👍',
	THUMBS_DOWN: '👎',
	LAUGH: '😄',
	HOORAY: '🎉',
	CONFUSED: '😕',
	HEART: '❤️',
	ROCKET: '🚀',
	EYES: '👀',
};
const api = '/api/comments';
const get = <T extends HTMLElement = HTMLElement>(
	root: ParentNode,
	selector: string,
) => {
	const node = root.querySelector<T>(selector);
	if (!node) throw new Error(selector);
	return node;
};

// Preserve emphasis in archived comments without trusting HTML or embedding remote media.
function fillBody(target: HTMLElement, comment: Message) {
	if (!comment.sourceUrl) {
		target.append(comment.body);
		return;
	}
	for (const [i, part] of comment.body.split(/\*\*([^*\n]+)\*\*/g).entries()) {
		if (i % 2 === 0) target.append(part);
		else {
			const strong = document.createElement('strong');
			strong.textContent = part;
			target.append(strong);
		}
	}
}

export function connectComments(root: HTMLElement) {
	const controller = new AbortController();
	const { signal } = controller;
	const thread = root.dataset.thread ?? '';
	const t = commentText[root.dataset.locale as Locale];
	const list = get(root, '[data-list]');
	const template = get<HTMLTemplateElement>(root, 'template');
	const status = get(root, '[role=status]');
	const retry = get<HTMLButtonElement>(root, '[data-retry]');
	const login = root.querySelector<HTMLButtonElement>('[data-login]');
	const form = root.querySelector('form');
	const body = form?.querySelector('textarea');
	const name = form?.querySelector<HTMLInputElement>('[name=name]');
	const draftKey = `cafe-comment:${thread}`;
	const displayName = (c: Message) => c.githubLogin || c.name || t.anonymous;
	let data: Thread | undefined;
	let parentId: string | null = null;
	let busy = false;
	let replyButton: HTMLButtonElement | null = null;
	const date = new Intl.DateTimeFormat(document.documentElement.lang, {
		dateStyle: 'medium',
		timeStyle: 'short',
	});

	function reply(id: string | null) {
		if (!form) return;
		const parent = data?.comments.find((c) => c.id === id);
		parentId = parent?.id ?? null;
		const label = get(form, '[data-replying]');
		label.hidden = !parent;
		get(label, 'span').textContent = parent
			? `${t.reply} @${displayName(parent)}`
			: '';
	}

	function draw(comments: Message[]) {
		const byId = new Map(comments.map((item) => [item.id, item]));
		const queue: Message[] = [];
		const children = new Map<string, Message[]>();
		for (const c of comments) {
			if (!c.parentId) queue.push(c);
			else {
				const group = children.get(c.parentId) ?? [];
				group.push(c);
				children.set(c.parentId, group);
			}
		}
		const fragment = document.createDocumentFragment();
		// Newest discussions first, with each branch in reading order.
		let c = queue.pop();
		while (c) {
			const item = c;
			const block = get(
				template.content.cloneNode(true) as DocumentFragment,
				'article',
			);
			block.id = `comment-${item.id}`;
			const parent = item.parentId ? byId.get(item.parentId) : undefined;
			const stamp = get(block, '.cc-stamp');
			const author = displayName(item);
			stamp.textContent = Array.from(author)[0]?.toUpperCase() ?? '';
			if (item.githubLogin) {
				stamp.dataset.ink = '';
				const gh = get<HTMLAnchorElement>(block, 'a.cc-github');
				const source = item.sourceUrl?.startsWith(
					'https://github.com/Tito-XD/tito-cafe-blog/discussions/',
				)
					? item.sourceUrl
					: null;
				gh.href =
					source ??
					`https://github.com/${encodeURIComponent(item.githubLogin)}`;
				gh.title = source ? t.source : `GitHub @${item.githubLogin}`;
				gh.setAttribute('aria-label', gh.title);
				gh.hidden = false;
			} else if (item.name) get(block, '.cc-guest').hidden = false;
			get(block, 'bdi').textContent = author;
			const time = get<HTMLTimeElement>(block, 'time');
			time.dateTime = new Date(item.createdAt).toISOString();
			time.textContent = date.format(item.createdAt);
			const message = get(block, 'p');
			if (parent) {
				block.classList.add('cc-child');
				if (parent.parentId) {
					const link = document.createElement('a');
					link.href = `#comment-${parent.id}`;
					link.textContent = `@${displayName(parent)}`;
					message.append(link, ' ');
				}
			}
			fillBody(message, item);
			get(block, '.cc-reactions').textContent = Object.entries(
				item.reactions ?? {},
			)
				.filter(([key, n]) => Object.hasOwn(icons, key) && n > 0)
				.map(([key, n]) => `${icons[key]} ${n}`)
				.join('  ');
			const button = block.querySelector<HTMLButtonElement>('[data-reply]');
			if (button) {
				button.setAttribute('aria-label', `${t.reply} ${author}`);
				button.dataset.reply = item.id;
			}
			fragment.append(block);
			const nested = children.get(item.id);
			if (nested) queue.push(...nested.reverse());
			c = queue.pop();
		}
		get(root, '[data-count]').textContent = String(comments.length);
		list.replaceChildren(fragment);
	}

	list.addEventListener(
		'click',
		(event) => {
			const button = (event.target as Element).closest<HTMLButtonElement>(
				'[data-reply]',
			);
			if (!button || busy) return;
			replyButton = button;
			reply(button.dataset.reply ?? null);
			status.textContent = '';
			body?.focus({ preventScroll: true });
			form?.scrollIntoView({ block: 'center' });
		},
		{ signal },
	);
	form?.querySelector('[data-cancel]')?.addEventListener(
		'click',
		() => {
			if (busy) return;
			reply(null);
			replyButton?.focus();
		},
		{ signal },
	);

	function restoreDraft() {
		if (!name || !body) return;
		try {
			const saved = sessionStorage.getItem(draftKey);
			if (!saved) return;
			sessionStorage.removeItem(draftKey);
			const draft = JSON.parse(saved);
			if (Date.now() - draft.at > 900000) return;
			body.value = draft.body;
			name.value = draft.name;
			reply(draft.parentId);
		} catch {}
	}
	async function request(url: string, payload?: unknown) {
		const response = await fetch(url, {
			signal: AbortSignal.any([signal, AbortSignal.timeout(16000)]),
			cache: 'no-store',
			...(payload
				? {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify(payload),
					}
				: {}),
		});
		const result = await response.json();
		if (!response.ok) throw new Error(result.error);
		return result;
	}
	async function reload() {
		retry.hidden = true;
		try {
			const next: Thread = await request(
				`${api}?thread=${encodeURIComponent(thread)}`,
			);
			if (signal.aborted) return false;
			data = next;
			draw(data.comments);
			status.textContent = '';
			if (form && login && name) {
				form.hidden = false;
				login.hidden =
					!data.githubEnabled &&
					!['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
				get(login, 'span').textContent = data.user ? t.logout : t.login;
				login.toggleAttribute('data-guest', !data.user);
				login.setAttribute('aria-label', data.user ? t.logout : t.login);
				get(form, 'label').hidden = !!data.user;
				name.disabled = !!data.user;
				const identity = get(form, '.cc-identity');
				identity.hidden = !data.user;
				identity.textContent = data.user ? `@${data.user.login}` : '';
				reply(parentId);
			}
			return true;
		} catch {
			if (!signal.aborted) {
				status.textContent = t.unavailable;
				retry.hidden = false;
			}
			return false;
		}
	}

	login?.addEventListener(
		'click',
		async () => {
			if (!data || !name || !body || busy) return;
			if (!data.githubEnabled) {
				status.textContent = t.unconfigured;
				return;
			}
			if (data.user) {
				busy = true;
				try {
					await request(`${api}/auth/logout`, {});
					await reload();
				} catch {
					status.textContent = t.unavailable;
				} finally {
					busy = false;
				}
				return;
			}
			if (body.value || name.value || parentId) {
				try {
					sessionStorage.setItem(
						draftKey,
						JSON.stringify({
							body: body.value,
							name: name.value,
							parentId,
							at: Date.now(),
						}),
					);
				} catch {
					status.textContent = t.draftError;
					return;
				}
			}
			const params = new URLSearchParams({
				returnTo: `${location.pathname}#comments`,
			});
			location.assign(`${api}/auth/github?${params}`);
		},
		{ signal },
	);

	form?.addEventListener(
		'input',
		() => {
			if (!busy && retry.hidden) status.textContent = '';
		},
		{ signal },
	);
	form?.addEventListener(
		'submit',
		async (event) => {
			event.preventDefault();
			if (busy || !data || !body || !name) return;
			if (!body.value.trim()) {
				body.focus();
				status.textContent = t.invalid;
				return;
			}
			busy = true;
			status.textContent = '';
			const send = get<HTMLButtonElement>(form, '[type=submit]');
			send.disabled = true;
			body.readOnly = name.readOnly = true;
			get(send, 'span').textContent = t.sending;
			try {
				const token = data.turnstileKey
					? await challenge(
							get(form, '[data-challenge]'),
							data.turnstileKey,
							signal,
						)
					: undefined;
				const posted = await request(api, {
					body: body.value,
					thread,
					parentId,
					asGithub: data.user?.login ?? null,
					name: data.user ? '' : name.value,
					website: get<HTMLInputElement>(form, '[name=website]').value,
					token,
				});
				body.value = '';
				reply(null);
				if (posted.status === 'pending') status.textContent = t.pending;
				else if (await reload()) {
					status.textContent = t.posted;
					const row = document.getElementById(`comment-${posted.id}`);
					row?.focus({ preventScroll: true });
					row?.scrollIntoView({ block: 'nearest' });
				}
			} catch (e) {
				const code = e instanceof Error ? e.message : '';
				if (code === 'identity') await reload();
				status.textContent = Object.hasOwn(t, code)
					? t[code as keyof typeof t]
					: t.unavailable;
			} finally {
				busy = false;
				body.readOnly = name.readOnly = false;
				send.disabled = false;
				get(send, 'span').textContent = t.send;
			}
		},
		{ signal },
	);

	async function init() {
		const startY = window.scrollY;
		if (!(await reload())) return;
		restoreDraft();
		const url = new URL(location.href);
		if (url.searchParams.get('commentAuth') === 'failed') {
			url.searchParams.delete('commentAuth');
			history.replaceState(history.state, '', url);
			status.textContent = t.authFailed;
		}
		if (window.scrollY !== startY) return;
		if (url.hash === '#comments') {
			document
				.getElementById('comments')
				?.scrollIntoView({ behavior: 'instant' });
		} else if (url.hash.startsWith('#comment-'))
			document.getElementById(url.hash.slice(1))?.scrollIntoView();
	}
	retry.addEventListener('click', init, { signal });
	void init();
	return () => controller.abort();
}
