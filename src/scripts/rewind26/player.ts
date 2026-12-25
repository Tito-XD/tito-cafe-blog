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
	const film = mountFilm(stage, locale, signal);
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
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
	const resetEnd = () => {
		if (after.hidden) return;
		window.scrollTo({ top: 0, behavior: 'instant' });
		page.append(heart);
		after.hidden = true;
		page.classList.remove('ended');
	};
	function matchFrame() {
		stage.classList.toggle(
			'light-frame',
			audio.currentTime < 21.6 || audio.currentTime >= 184.8,
		);
	}
	audio.addEventListener('timeupdate', matchFrame, options);
	function play() {
		matchFrame();
		resetEnd();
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
		resetEnd();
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
			void stage.requestFullscreen?.().catch(() => {
				full.hidden = true;
			});
	}
	function syncScreen() {
		const large = !!document.fullscreenElement;
		stage.classList.toggle('full', large);
		label(full, large ? t.exit : t.full);
	}
	full.hidden = !stage.requestFullscreen || !document.fullscreenEnabled;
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
			if (document.fullscreenElement === stage)
				await document.exitFullscreen().catch(() => {});
			if (signal.aborted || !audio.ended) return;
			page.classList.add('ended');
			after.hidden = false;
			after.querySelector('.heart-home')?.append(heart);
			requestAnimationFrame(() => {
				if (signal.aborted || after.hidden) return;
				const distance = Math.min(
					after.offsetHeight,
					Math.max(52, Math.round(innerHeight * 0.15)),
				);
				window.scrollTo({
					top: distance,
					behavior: reduced.matches ? 'instant' : 'smooth',
				});
				if (stage.contains(document.activeElement))
					again.focus({ preventScroll: true });
			});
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
