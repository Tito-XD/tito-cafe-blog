import type { Locale } from '~/i18n/config';
import { filmText } from '~/i18n/rewindFilm';
import { required } from './element';
import { mountFilm } from './film-v21.js';
import { enableVisits } from './visits';

export function mountRewind(page: HTMLElement) {
	const locale = page.dataset.locale as Locale;
	const t = filmText[locale];
	const stage = required<HTMLElement>(page, '#stage');
	const audio = required<HTMLAudioElement>(page, 'audio');
	const button = (id: string) => required<HTMLButtonElement>(page, `#${id}`);
	const start = button('start');
	const again = button('again');
	const sound = button('sound');
	const toggle = button('toggle');
	const full = button('expand');
	const error = button('play-error');
	const range = required<HTMLInputElement>(page, '#seek');
	const bar = required<HTMLElement>(page, '#bar');
	const after = required<HTMLElement>(page, '#after');
	const heart = required<HTMLElement>(page, '.heart-group');
	const controller = new AbortController();
	const { signal } = controller;
	const options = { signal };
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	const film = mountFilm(stage, locale, signal, syncInvitation);
	let timer = 0;
	let dragging = false;
	const label = (button: HTMLButtonElement, text: string) => {
		button.title = text;
		button.setAttribute('aria-label', text);
	};
	function wake() {
		clearTimeout(timer);
		if (stage.classList.contains('sleep')) film.syncRange(audio.currentTime);
		stage.classList.remove('sleep');
		if (!audio.paused && !audio.ended && !dragging) {
			timer = window.setTimeout(() => stage.classList.add('sleep'), 2450);
		}
	}
	function update() {
		stage.classList.toggle('playing', !audio.paused);
		stage.classList.toggle('muted', audio.muted);
		label(toggle, audio.paused ? t.play : t.pause);
		label(sound, audio.muted ? t.unmute : t.mute);
		wake();
	}
	// The last five seconds remain playable. Only the actual ended event
	// switches the controls to replay or records completion.
	function revealInvitation(smooth: boolean) {
		requestAnimationFrame(() => {
			if (signal.aborted || after.hidden) return;
			const target = document.fullscreenElement === page ? page : window;
			target.scrollTo({
				top: Math.min(
					after.offsetHeight,
					Math.max(52, Math.round(innerHeight * 0.15)),
				),
				behavior: smooth && !reduced.matches ? 'smooth' : 'instant',
			});
		});
	}
	function syncInvitation(time: number, duration: number) {
		const visible = time >= duration - 5;
		if (visible === !after.hidden) return;
		after.hidden = !visible;
		page.classList.toggle('inviting', visible);
		if (visible) {
			after.querySelector('.heart-home')?.append(heart);
			revealInvitation(!audio.seeking);
		} else {
			page.append(heart);
			page.scrollTo({ top: 0, behavior: 'instant' });
			window.scrollTo({ top: 0, behavior: 'instant' });
		}
	}
	function play() {
		page.classList.remove('ended');
		if (audio.error) audio.load();
		if (audio.ended) audio.currentTime = 0;
		error.hidden = true;
		stage.classList.remove('cover');
		page.classList.add('started');
		audio.play().catch((reason) => {
			if (!signal.aborted && reason.name !== 'AbortError') error.hidden = false;
		});
		film.repaint();
		update();
	}
	function playPause() {
		if (audio.paused || audio.ended) play();
		else audio.pause();
	}
	function seek(seconds: number) {
		page.classList.remove('ended');
		audio.currentTime = Math.max(
			0,
			Math.min(audio.duration || 200.75, seconds),
		);
		film.repaint();
		wake();
	}
	function fullscreen() {
		if (document.fullscreenElement)
			void document.exitFullscreen().catch(() => {});
		else
			void page.requestFullscreen?.().catch(() => {
				full.hidden = true;
			});
	}
	function syncScreen() {
		const large = !!document.fullscreenElement;
		stage.classList.toggle('full', large);
		if (!after.hidden) revealInvitation(false);
		label(full, large ? t.exit : t.full);
	}
	full.hidden = !page.requestFullscreen || !document.fullscreenEnabled;
	document.addEventListener('fullscreenchange', syncScreen, options);
	page.querySelector('header a')?.setAttribute('data-astro-reload', '');
	for (const element of [start, again, error])
		element.addEventListener('click', play, options);
	toggle.addEventListener('click', playPause, options);
	sound.addEventListener(
		'click',
		() => {
			audio.muted = !audio.muted;
		},
		options,
	);
	full.addEventListener('click', fullscreen, options);
	audio.addEventListener(
		'loadedmetadata',
		() => {
			range.max = String(audio.duration);
		},
		options,
	);
	for (const name of ['play', 'playing', 'pause', 'volumechange'])
		audio.addEventListener(name, update, options);
	audio.addEventListener(
		'error',
		() => {
			if (!stage.classList.contains('cover')) error.hidden = false;
		},
		options,
	);
	audio.addEventListener(
		'ended',
		async () => {
			update();
			if (document.fullscreenElement === page)
				await document.exitFullscreen().catch(() => {});
			if (signal.aborted || !audio.ended) return;
			page.classList.add('ended');
			if (stage.contains(document.activeElement))
				again.focus({ preventScroll: true });
		},
		options,
	);
	stage.querySelector('#film')?.addEventListener(
		'click',
		() => {
			if (audio.ended || stage.classList.contains('cover')) return;
			if (stage.classList.contains('sleep')) wake();
			else playPause();
		},
		options,
	);
	range.addEventListener('input', () => seek(range.valueAsNumber), options);
	bar.addEventListener(
		'pointerdown',
		() => {
			dragging = true;
			wake();
		},
		options,
	);
	for (const name of ['pointerup', 'pointercancel'])
		window.addEventListener(
			name,
			() => {
				if (dragging) {
					dragging = false;
					wake();
				}
			},
			options,
		);
	stage.addEventListener('focusin', wake, options);
	stage.addEventListener(
		'pointermove',
		(e) => {
			if (e.pointerType !== 'touch') wake();
		},
		options,
	);
	window.addEventListener(
		'keydown',
		(e) => {
			if (
				e.ctrlKey ||
				e.altKey ||
				e.metaKey ||
				e.defaultPrevented ||
				page.querySelector('dialog[open]')
			)
				return;
			if (e.target instanceof Element && e.target.closest('input')) return;
			if (e.key === 'Tab') {
				wake();
				return;
			}
			if (e.key === ' ' || e.key === 'Enter') {
				if (e.target instanceof Element && e.target.closest('button,a')) return;
				if (!e.repeat) playPause();
			} else if (stage.classList.contains('cover')) return;
			else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
				seek(audio.currentTime + (e.key === 'ArrowLeft' ? -5 : 5));
			else if (e.key.toLowerCase() === 'm') sound.click();
			else if (e.key.toLowerCase() === 'f' && !full.hidden) fullscreen();
			else return;
			e.preventDefault();
		},
		options,
	);
	window.addEventListener('pagehide', () => audio.pause(), options);
	start.disabled = false;
	enableVisits(page, audio, t, signal);
	return () => {
		controller.abort();
		clearTimeout(timer);
		audio.pause();
	};
}
