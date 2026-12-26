const path = '/api/comments/auth/';
const sessionAge = 14 * 24 * 60 * 60;
const flowAge = 600;
const headers = {
	'Cache-Control': 'no-store',
	'Referrer-Policy': 'no-referrer',
};
const validToken = /^[\w-]{43}$/;

export function githubEnabled(env) {
	if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return false;
	let url;
	try {
		url = new URL(env.SITE_ORIGIN);
	} catch {
		return false;
	}
	return (
		url.origin === env.SITE_ORIGIN &&
		(url.protocol === 'https:' ||
			(url.protocol === 'http:' &&
				['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)))
	);
}

function encode(bytes) {
	return btoa(String.fromCharCode(...bytes))
		.replaceAll('+', '-')
		.replaceAll('/', '_')
		.replaceAll('=', '');
}

const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));
const digest = async (text) =>
	encode(
		new Uint8Array(
			await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
		),
	);

function cookieName(env, key) {
	return `${env.SITE_ORIGIN?.startsWith('https://') ? '__Host-' : ''}cafe-${key}`;
}

function readCookie(request, env, key) {
	const prefix = `${cookieName(env, key)}=`;
	const raw = request.headers
		.get('Cookie')
		?.split(/;\s*/)
		.find((entry) => entry.startsWith(prefix))
		?.slice(prefix.length);
	return raw && validToken.test(raw) ? raw : null;
}

function setCookie(response, env, key, value, age) {
	const name = cookieName(env, key);
	const options = name.startsWith('__Host-')
		? 'Path=/; Secure'
		: 'Path=/api/comments';
	response.headers.append(
		'Set-Cookie',
		`${name}=${value}; ${options}; HttpOnly; SameSite=Lax; Max-Age=${age}`,
	);
	return response;
}

const redirect = (location) =>
	new Response(null, {
		status: 303,
		headers: { ...headers, Location: location },
	});
const error = (status, message) => new Response(message, { status, headers });

export async function githubUser(request, env) {
	if (!githubEnabled(env) || new URL(request.url).origin !== env.SITE_ORIGIN)
		return null;
	const token = readCookie(request, env, 'session');
	if (!token) return null;
	return env.DB.prepare(
		'SELECT github_id AS id, github_login AS login FROM comment_sessions WHERE token_hash=? AND expires_ms>?',
	)
		.bind(await digest(token), Date.now())
		.first();
}

async function begin(url, env) {
	const target = url.searchParams.get('returnTo');
	if (
		!target ||
		target.length > 2048 ||
		!/^\/(?:(?:zh-tw|en|ja)\/)?posts\/[\w-]+(?:\.html)?\/?(?:[?#].*)?$/.test(
			target,
		)
	)
		return error(400, 'Invalid article link.');
	const state = random();
	const verifier = random();
	const now = Date.now();
	await env.DB.prepare('DELETE FROM comment_oauth WHERE expires_ms<=?')
		.bind(now)
		.run();
	await env.DB.prepare('DELETE FROM comment_sessions WHERE expires_ms<=?')
		.bind(now)
		.run();
	// Only the originating browser knows the verifier, even if the callback URL leaks.
	await env.DB.prepare(
		'INSERT INTO comment_oauth(binding,return_to,expires_ms) VALUES (?,?,?)',
	)
		.bind(await digest(state + verifier), target, now + flowAge * 1000)
		.run();
	const params = new URLSearchParams({
		client_id: env.GITHUB_CLIENT_ID,
		redirect_uri: `${env.SITE_ORIGIN}${path}callback`,
		state,
		scope: '',
		code_challenge_method: 'S256',
		code_challenge: await digest(verifier),
	});
	return setCookie(
		redirect(`https://github.com/login/oauth/authorize?${params}`),
		env,
		'pkce',
		verifier,
		flowAge,
	);
}

async function identify(code, verifier, env) {
	// Workers supports manual redirects. Reject all non-2xx responses below.
	const options = { redirect: 'manual', signal: AbortSignal.timeout(10000) };
	const exchange = await fetch('https://github.com/login/oauth/access_token', {
		...options,
		method: 'POST',
		headers: { Accept: 'application/json' },
		body: new URLSearchParams({
			client_id: env.GITHUB_CLIENT_ID,
			client_secret: env.GITHUB_CLIENT_SECRET,
			redirect_uri: `${env.SITE_ORIGIN}${path}callback`,
			code,
			code_verifier: verifier,
		}),
	});
	if (!exchange.ok) return null;
	const { access_token: token } = await exchange.json();
	if (typeof token !== 'string' || !token) return null;
	const res = await fetch('https://api.github.com/user', {
		...options,
		headers: {
			Accept: 'application/vnd.github+json',
			Authorization: `Bearer ${token}`,
			'User-Agent': 'tito-cafe-comments',
		},
	});
	if (!res.ok) return null;
	const { id, login } = await res.json();
	if (
		!Number.isSafeInteger(id) ||
		id <= 0 ||
		typeof login !== 'string' ||
		!/^[\w-]{1,100}$/.test(login)
	)
		return null;
	return { id: String(id), login };
}

async function logout(request, env) {
	const token = readCookie(request, env, 'session');
	if (token)
		await env.DB.prepare('DELETE FROM comment_sessions WHERE token_hash=?')
			.bind(await digest(token))
			.run();
}

async function finish(request, url, env) {
	const state = url.searchParams.get('state');
	const code = url.searchParams.get('code');
	const verifier = readCookie(request, env, 'pkce');
	const invalid = () =>
		error(400, 'GitHub sign-in expired. Return to the article and try again.');
	if (!verifier || !state || !validToken.test(state)) return invalid();
	// A concurrent callback cannot consume this flow a second time.
	const flow = await env.DB.prepare(
		'DELETE FROM comment_oauth WHERE binding=? AND expires_ms>? RETURNING return_to',
	)
		.bind(await digest(state + verifier), Date.now())
		.first();
	if (!flow) return invalid();
	const back = new URL(flow.return_to, env.SITE_ORIGIN);
	const clear = (response) => setCookie(response, env, 'pkce', '', 0);
	const user =
		code &&
		code.length <= 512 &&
		!url.searchParams.has('error') &&
		(await identify(code, verifier, env).catch(() => null));
	if (!user) {
		back.searchParams.set('commentAuth', 'failed');
		return clear(redirect(back.href));
	}
	const session = random();
	await logout(request, env);
	await env.DB.prepare(
		'INSERT INTO comment_sessions(token_hash,github_id,github_login,expires_ms) VALUES(?,?,?,?)',
	)
		.bind(
			await digest(session),
			user.id,
			user.login,
			Date.now() + sessionAge * 1000,
		)
		.run();
	return setCookie(
		clear(redirect(back.href)),
		env,
		'session',
		session,
		sessionAge,
	);
}

export async function authRoute(request, env) {
	if (!githubEnabled(env))
		return Response.json(
			{ ok: false, error: 'github_disabled' },
			{ status: 503, headers },
		);
	const url = new URL(request.url);
	if (url.origin !== env.SITE_ORIGIN) return error(403, 'Invalid origin.');
	if (url.pathname === `${path}github` && request.method === 'GET') {
		if (request.headers.get('Sec-Fetch-Site') === 'cross-site')
			return error(403, 'Invalid origin.');
		return begin(url, env);
	}
	if (url.pathname === `${path}callback` && request.method === 'GET')
		return finish(request, url, env);
	if (url.pathname === `${path}logout` && request.method === 'POST') {
		if (request.headers.get('Origin') !== env.SITE_ORIGIN)
			return error(403, 'Invalid origin.');
		await logout(request, env);
		return setCookie(
			Response.json({ ok: true }, { headers }),
			env,
			'session',
			'',
			0,
		);
	}
	return error(404, 'Not found.');
}
