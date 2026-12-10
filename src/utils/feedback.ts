const FEEDBACK_ENDPOINT = 'https://feedback.tito.cafe/api/feedback';

export function setupCafeFeedback() {
	const host = window as Window & { __cafeFeedbackCleanup?: () => void };
	host.__cafeFeedbackCleanup?.();

	const root = document.querySelector<HTMLElement>('[data-feedback-root]');
	if (!root) return;

	const dialog = root.querySelector<HTMLDialogElement>('dialog');
	const form = root.querySelector<HTMLFormElement>('[data-feedback-form]');
	const closeButton = root.querySelector<HTMLButtonElement>(
		'[data-feedback-close]',
	);
	const submitButton = root.querySelector<HTMLButtonElement>(
		'[data-feedback-submit]',
	);
	const status = root.querySelector<HTMLElement>('[data-feedback-status]');

	if (!dialog || !form || !closeButton || !submitButton || !status) {
		return;
	}

	const msgSubmit = root.dataset.msgSubmit ?? '发送';
	const msgSending = root.dataset.msgSending ?? '发送中…';
	const msgSent = root.dataset.msgSent ?? '已发送。';
	const msgFailed = root.dataset.msgFailed ?? '发送失败，请稍后重试。';

	const controller = new AbortController();
	const { signal } = controller;
	const triggers = Array.from(
		document.querySelectorAll<HTMLElement>('[data-feedback-open]'),
	);

	let submitting = false;
	let id = crypto.randomUUID();
	let motion: Animation | undefined;
	let lastTrigger: HTMLElement | null = null;

	const close = async () => {
		motion?.cancel();
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			motion = dialog.animate(
				[
					{ opacity: 1, transform: 'translateY(0)' },
					{ opacity: 0, transform: 'translateY(8px)' },
				],
				{ duration: 150, easing: 'ease-out' },
			);
			try {
				await motion.finished;
			} catch {
				return;
			}
		}
		dialog.close();
		lastTrigger?.focus({ preventScroll: true });
	};

	const open = (trigger: HTMLElement) => {
		if (dialog.open) return;
		lastTrigger = trigger;
		status.textContent = '';
		status.removeAttribute('data-state');
		dialog.showModal();
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			motion = dialog.animate(
				[
					{ opacity: 0, transform: 'translateY(10px)' },
					{ opacity: 1, transform: 'translateY(0)' },
				],
				{ duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
			);
		}
	};

	for (const trigger of triggers) {
		trigger.addEventListener(
			'click',
			() => {
				open(trigger);
			},
			{ signal },
		);
	}

	closeButton.addEventListener(
		'click',
		() => {
			void close();
		},
		{ signal },
	);

	dialog.addEventListener(
		'cancel',
		(event) => {
			event.preventDefault();
			void close();
		},
		{ signal },
	);

	dialog.addEventListener(
		'click',
		(event) => {
			if (event.target !== dialog) return;
			const box = dialog.getBoundingClientRect();
			if (
				event.clientX < box.left ||
				event.clientX > box.right ||
				event.clientY < box.top ||
				event.clientY > box.bottom
			) {
				void close();
			}
		},
		{ signal },
	);

	form.addEventListener(
		'input',
		() => {
			if (!submitting) {
				id = crypto.randomUUID();
				status.textContent = '';
				status.removeAttribute('data-state');
			}
		},
		{ signal },
	);

	form.addEventListener(
		'submit',
		async (event) => {
			event.preventDefault();
			if (submitting || !form.reportValidity()) return;

			submitting = true;
			submitButton.disabled = true;
			submitButton.textContent = msgSending;
			status.textContent = '';
			status.removeAttribute('data-state');

			const fields = new FormData(form);
			const controls = Array.from(
				form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
					'input, textarea',
				),
			);
			for (const control of controls) {
				control.disabled = true;
			}

			try {
				const response = await fetch(FEEDBACK_ENDPOINT, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						id,
						path: root.dataset.feedbackPath,
						category: 'other',
						nickname: fields.get('nickname'),
						message: fields.get('message'),
						website: fields.get('website'),
					}),
					signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
				});
				const result = (await response.json()) as {
					ok?: boolean;
					error?: string;
				};
				if (!response.ok || !result.ok) {
					throw new Error(result.error || msgFailed);
				}
				status.dataset.state = 'success';
				status.textContent = msgSent;
				form.reset();
				id = crypto.randomUUID();
			} catch (error) {
				if (signal.aborted) return;
				status.dataset.state = 'error';
				status.textContent =
					error instanceof Error &&
					!['TypeError', 'TimeoutError'].includes(error.name)
						? error.message
						: msgFailed;
			} finally {
				submitting = false;
				for (const control of controls) {
					control.disabled = false;
				}
				submitButton.disabled = false;
				submitButton.textContent = msgSubmit;
			}
		},
		{ signal },
	);

	host.__cafeFeedbackCleanup = () => {
		controller.abort();
		motion?.cancel();
		if (dialog.open) dialog.close();
	};
}
