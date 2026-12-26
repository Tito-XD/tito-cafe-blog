import { authRoute, githubEnabled, githubUser } from './auth.mjs';
import { published, save } from './storage.mjs';
import { threads } from './threads.mjs';

const root = '/api/comments';
const statuses = {
	invalid: 400,
	forbidden: 403,
	verification: 403,
	parent: 400,
	identity: 409,
	duplicate: 409,
	rate: 429,
	unavailable: 503,
};
const json = (value, status = 200) =>
	Response.json(value, {
		status,
		headers: {
			'Cache-Control': 'private, no-store',
			'X-Content-Type-Options': 'nosniff',
		},
	});
const error = (code) => json({ error: code }, statuses[code]);
const local = (url, env) =>
	env.LOCAL_PREVIEW === '1' &&
	['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);

async function parse(request) {
	if (
		request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !==
		'application/json'
	)
		return null;
	// Do not trust Content-Length, including on chunked requests.
	const reader = request.body?.getReader();
	if (!reader) return null;
	const decoder = new TextDecoder('utf-8', { fatal: true });
	let text = '';
	let size = 0;
	try {
		for (;;) {
			const { value, done } = await reader.read();
			if (done) return JSON.parse(text + decoder.decode());
			size += value.byteLength;
			if (size > 32768) {
				await reader.cancel();
				return null;
			}
			text += decoder.decode(value, { stream: true });
		}
	} catch {
		return null;
	}
}

async function verify(url, env, token) {
	if (typeof token !== 'string' || !token.trim() || token.length > 2048)
		return false;
	const response = await fetch(
		'https://challenges.cloudflare.com/turnstile/v0/siteverify',
		{
			method: 'POST',
			body: new URLSearchParams({
				secret: env.TURNSTILE_SECRET,
				response: token,
			}),
			signal: AbortSignal.timeout(8000),
			redirect: 'manual',
		},
	);
	if (!response.ok) throw new Error('Verification service unavailable');
	const result = await response.json();
	return (
		result.success === true &&
		result.hostname === url.hostname &&
		result.action === 'comment'
	);
}

const utf8 = new TextEncoder();
async function checks(secret, ip, thread, body, token) {
	const key = await crypto.subtle.importKey(
		'raw',
		utf8.encode(`cafe-comment-guards:${secret}`),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign'],
	);
	async function mac(...parts) {
		const data = utf8.encode(JSON.stringify(parts));
		const bytes = await crypto.subtle.sign('HMAC', key, data);
		return btoa(String.fromCharCode(...new Uint8Array(bytes)));
	}
	return {
		visitor: await mac('ip', ip),
		fingerprint: await mac(
			'text',
			thread,
			body.replace(/\s+/g, ' ').toLowerCase(),
		),
		challenge: token ? await mac('challenge', token) : null,
	};
}

const normalize = (value) =>
	value
		.normalize('NFKC')
		.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, '');
const hasLink = /(?:https?:|www\.|\/\/|mailto:|[\p{L}0-9-]\.[\p{L}]{2})/iu;

async function create(request, env, url) {
	const data = await parse(request);
	if (!data || !threads.has(data.thread) || data.website)
		return error('invalid');
	const { thread, parentId = null, name = '', body, asGithub = null } = data;
	if (thread === 'about') return error('forbidden');
	if (
		typeof name !== 'string' ||
		name.length > 40 ||
		/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name) ||
		typeof body !== 'string' ||
		body.length > 2000 ||
		!normalize(body).trim() ||
		body.includes('\0') ||
		(parentId !== null &&
			(typeof parentId !== 'string' || !parentId || parentId.length > 128))
	)
		return error('invalid');
	const user = await githubUser(request, env);
	if ((user?.login ?? null) !== asGithub) return error('identity');

	const preview = local(url, env);
	if (!preview) {
		if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET)
			return error('unavailable');
		if (!(await verify(url, env, data.token))) return error('verification');
	}

	const message = body.trim();
	const author = user?.login ?? name.trim();
	const normalized = normalize(message);
	const guard = await checks(
		preview ? 'preview' : env.TURNSTILE_SECRET,
		request.headers.get('CF-Connecting-IP') ?? 'local',
		thread,
		normalized,
		preview ? null : data.token,
	);
	const status =
		hasLink.test(normalized) || hasLink.test(normalize(author))
			? 'pending'
			: 'published';
	const result = await save(
		env.DB,
		{ thread, parentId, name: author, body: message, user, status },
		guard,
	);
	return result.error
		? error(result.error)
		: json(result, status === 'pending' ? 202 : 201);
}

async function handle(request, env) {
	const url = new URL(request.url);
	const origin = request.headers.get('Origin');
	if (
		url.origin !== env.SITE_ORIGIN ||
		(request.method === 'POST' && origin !== url.origin)
	)
		return error('forbidden');
	if (url.pathname.startsWith(`${root}/auth/`)) return authRoute(request, env);
	if (url.pathname !== root) return json({ error: 'invalid' }, 404);
	if (request.method === 'POST') return create(request, env, url);
	if (request.method !== 'GET') return json({ error: 'invalid' }, 405);
	if (origin !== null && origin !== url.origin) return error('forbidden');

	const thread = url.searchParams.get('thread');
	if (!threads.has(thread)) return error('invalid');
	const user = await githubUser(request, env);
	return json({
		comments: await published(env.DB, thread),
		user: user ? { login: user.login } : null,
		githubEnabled: githubEnabled(env),
		turnstileKey: local(url, env) ? null : env.TURNSTILE_SITE_KEY || null,
	});
}

export default {
	async fetch(request, env) {
		try {
			return await handle(request, env);
		} catch {
			return error('unavailable');
		}
	},
};
