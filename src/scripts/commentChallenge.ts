type Turnstile = {
	render: (target: HTMLElement, options: Record<string, unknown>) => string;
	remove: (id: string) => void;
};

let api: Promise<Turnstile> | undefined;
function load() {
	if (api) return api;
	api = new Promise<Turnstile>((resolve, reject) => {
		const script = document.createElement('script');
		script.src =
			'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
		script.async = true;
		const fail = () => {
			clearTimeout(timeout);
			api = undefined;
			script.remove();
			reject(new Error('verification'));
		};
		const timeout = window.setTimeout(fail, 15000);
		script.onload = () => {
			clearTimeout(timeout);
			const turnstile = (window as Window & { turnstile?: Turnstile })
				.turnstile;
			if (turnstile) resolve(turnstile);
			else fail();
		};
		script.onerror = fail;
		document.head.append(script);
	});
	return api;
}

// No challenge or third-party script on page load. Get a fresh token per post.
export async function challenge(
	target: HTMLElement,
	sitekey: string,
	signal: AbortSignal,
) {
	const widget = await load();
	signal.throwIfAborted();
	let id: string | undefined;
	const expire = AbortSignal.any([signal, AbortSignal.timeout(90000)]);
	try {
		return await new Promise<string>((resolve, reject) => {
			const fail = () => reject(new Error('verification'));
			expire.addEventListener('abort', fail, { once: true });
			id = widget.render(target, {
				sitekey,
				action: 'comment',
				appearance: 'interaction-only',
				size: target.clientWidth < 300 ? 'compact' : 'flexible',
				callback: resolve,
				'error-callback': fail,
				'expired-callback': fail,
				'timeout-callback': fail,
				retry: 'never',
			});
		});
	} finally {
		if (id !== undefined) widget.remove(id);
	}
}
