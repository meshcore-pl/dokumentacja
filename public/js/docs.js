import { prepareImages } from './lightbox.js';

const SCROLL_KEY_PREFIX = 'meshcore.docs.scroll:';
const ACTIVE_TOLERANCE = 8;
const COPIED_MS = 1600;
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let firstInit = true;
let controller = null;
let saveTimer = 0;

const safeDecode = str => {
	try {
		return decodeURIComponent(str);
	} catch {
		return str;
	}
};

const highlightCode = async content => {
	try {
		const { highlightCodeBlocks } = await import(`${document.body.dataset.cdn}/js/codeBlocks.js`);
		highlightCodeBlocks(content);
	} catch (err) {
		console.error('Nie udało się załadować podświetlania składni:', err);
	}
};

const initScroll = (content, signal) => {
	const toc = document.getElementById('docs-toc');
	const linksByHash = Map.groupBy(document.querySelectorAll('#docs-toc a, #docs-sidebar__toc a'), link => link.getAttribute('href'));
	const headings = [...content.querySelectorAll('h2[id], h3[id]')].filter(heading => linksByHash.has(`#${heading.id}`));
	const title = content.querySelector('h1');

	const isWindowScroll = () => getComputedStyle(content).overflowY === 'visible';

	const targetFor = hash => hash && hash[0] === '#' && hash.length > 1
		? content.querySelector(`#${CSS.escape(safeDecode(hash.slice(1)))}`)
		: null;

	let activeId = null;
	let pinnedId = null;

	const revealInToc = link => {
		const box = toc.getBoundingClientRect();
		const rect = link.getBoundingClientRect();
		if (rect.top < box.top) toc.scrollTop -= box.top - rect.top + rect.height;
		else if (rect.bottom > box.bottom) toc.scrollTop += rect.bottom - box.bottom + rect.height;
	};

	const setActive = id => {
		if (id === activeId) return;

		for (const link of linksByHash.get(`#${activeId}`) ?? []) link.classList.remove('active');
		activeId = id;

		for (const link of linksByHash.get(`#${id}`) ?? []) {
			link.classList.add('active');
			if (toc?.contains(link)) revealInToc(link);
		}
	};

	const findCurrent = () => {
		const windowScroll = isWindowScroll();
		const scroller = windowScroll ? document.documentElement : content;
		const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
		if (atEnd && (pinnedId || scroller.scrollTop > 0)) return pinnedId ?? headings.at(-1).id;

		const base = windowScroll ? 0 : content.getBoundingClientRect().top;
		const limit = base + (parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0) + ACTIVE_TOLERANCE;
		let low = 0;
		let high = headings.length - 1;
		while (low < high) {
			const middle = Math.ceil((low + high) / 2);
			if (headings[middle].getBoundingClientRect().top > limit) high = middle - 1;
			else low = middle;
		}
		return headings[low].id;
	};

	const update = () => {
		if (headings.length) setActive(findCurrent());
	};

	const scrollToTarget = (target, behavior = 'auto') => {
		pinnedId = headings.includes(target) ? target.id : null;
		if (target === title) {
			(isWindowScroll() ? window : content).scrollTo({ top: 0, behavior });
		} else {
			target.scrollIntoView({ block: 'start', behavior });
		}
		update();
	};

	let ticking = false;
	const scheduleUpdate = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			ticking = false;
			if (!signal.aborted) update();
		});
	};

	const scrollKey = `${SCROLL_KEY_PREFIX}${location.pathname}`;
	const saveScroll = () => {
		try {
			sessionStorage.setItem(scrollKey, String(Math.round(content.scrollTop)));
		} catch (err) {
			console.warn('Nie udało się zapisać pozycji przewijania:', err);
		}
	};

	content.addEventListener('scroll', () => {
		clearTimeout(saveTimer);
		saveTimer = setTimeout(saveScroll, 150);
		scheduleUpdate();
	}, { passive: true, signal });
	window.addEventListener('scroll', scheduleUpdate, { passive: true, signal });
	window.addEventListener('pagehide', saveScroll, { signal });

	for (const type of USER_SCROLL_EVENTS) {
		window.addEventListener(type, () => {
			pinnedId = null;
		}, { passive: true, signal });
	}

	document.addEventListener('click', e => {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		const a = e.target.closest('a[href]');
		const target = targetFor(a?.getAttribute('href'));
		if (!target) return;

		e.preventDefault();
		const { hash } = new URL(a.href);
		if (hash !== location.hash) {
			history.replaceState({ ...history.state, docsScroll: content.scrollTop }, '');
			history.pushState(null, '', hash);
		}
		scrollToTarget(target, reducedMotion.matches ? 'auto' : 'smooth');
	}, { signal });

	const pagePath = location.pathname;
	window.addEventListener('popstate', e => {
		if (location.pathname !== pagePath) return;

		pinnedId = null;
		const saved = e.state?.docsScroll;
		const target = targetFor(location.hash);
		if (saved !== undefined) content.scrollTop = saved;
		else if (target) scrollToTarget(target);
		else content.scrollTop = 0;
		update();
	}, { signal });

	const restoreSavedScroll = () => {
		const navType = performance.getEntriesByType('navigation')[0]?.type;
		if (location.hash || (navType !== 'reload' && navType !== 'back_forward')) return;

		let saved = 0;
		try {
			saved = Number(sessionStorage.getItem(scrollKey)) || 0;
		} catch (err) {
			console.warn('Nie udało się odczytać pozycji przewijania:', err);
		}
		if (saved <= 0) return;

		const restore = () => {
			content.scrollTop = saved;
			update();
		};
		requestAnimationFrame(restore);
		if (document.readyState !== 'complete') window.addEventListener('load', restore, { once: true, signal });
	};

	if (firstInit) {
		firstInit = false;
		restoreSavedScroll();
	}

	const initial = targetFor(location.hash);
	if (initial) requestAnimationFrame(() => scrollToTarget(initial));
	update();
};

export const destroy = () => {
	clearTimeout(saveTimer);
	controller?.abort();
	controller = null;
};

export const init = () => {
	destroy();

	const content = document.getElementById('docs-content');
	if (!content) return;

	void highlightCode(content);
	prepareImages(content);
	controller = new AbortController();
	initScroll(content, controller.signal);
};

document.addEventListener('click', async e => {
	const button = e.target.closest('.code-block__copy');
	if (!button) return;

	try {
		await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);
	} catch (err) {
		console.error('Nie udało się skopiować kodu:', err);
		return;
	}

	button.textContent = 'Skopiowano!';
	button.classList.add('is-copied');
	setTimeout(() => {
		button.textContent = 'Kopiuj';
		button.classList.remove('is-copied');
	}, COPIED_MS);
});

init();
