import { init, destroy } from './docs.js';
import { closeOverlays } from './topbar.js';

const DOCS_PATH = /^\/(?!offline$)[a-z0-9-]*$/;

const view = document.getElementById('docs-view');

let controller = null;
let renderedPath = location.pathname;

const syncMeta = ({ title, description, canonicalUrl, datePublished, dateModified, articleSection, schema }) => {
	document.title = title;

	const setAttr = (selector, attr, value) => {
		const el = document.querySelector(selector);
		if (el && value != null) el.setAttribute(attr, value);
	};

	setAttr('link[rel="canonical"]', 'href', canonicalUrl);
	setAttr('meta[name="description"]', 'content', description);
	setAttr('meta[property="og:title"]', 'content', title);
	setAttr('meta[property="og:description"]', 'content', description);
	setAttr('meta[property="og:url"]', 'content', canonicalUrl);
	setAttr('meta[name="twitter:title"]', 'content', title);
	setAttr('meta[name="twitter:description"]', 'content', description);
	setAttr('meta[property="article:published_time"]', 'content', datePublished);
	setAttr('meta[property="article:modified_time"]', 'content', dateModified);
	setAttr('meta[property="article:section"]', 'content', articleSection);

	const script = document.querySelector('script[type="application/ld+json"][data-seo]');
	if (script && schema) script.textContent = schema;
};

const swapView = html => {
	destroy();
	const sidebarScroll = view.querySelector('#docs-sidebar')?.scrollTop ?? 0;
	view.innerHTML = html;
	view.querySelector('#docs-sidebar').scrollTop = sidebarScroll;
};

const navigate = async (href, { push = true } = {}) => {
	const url = new URL(href, location.href);
	const fallback = () => (push ? location.assign(url.href) : location.reload());

	controller?.abort();
	const current = new AbortController();
	controller = current;

	try {
		const res = await fetch(url.pathname, { signal: current.signal, headers: { 'X-Docs-Fetch': '1' } });
		if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
			fallback();
			return;
		}

		const data = await res.json();

		syncMeta(data);
		if (push) history.pushState(null, '', url.href);
		renderedPath = url.pathname;
		closeOverlays();
		swapView(data.html);
		if (push) window.scrollTo({ top: 0, behavior: 'instant' });
		init();
		view.querySelector('#docs-content').focus({ preventScroll: true });
	} catch (err) {
		if (err.name === 'AbortError') return;
		console.error('Nie udało się przejść do dokumentu. Nastąpi pełne przeładowanie strony.', err);
		fallback();
	}
};

document.addEventListener('click', e => {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

	const a = e.target.closest('a[href]');
	if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;

	const url = new URL(a.href, location.href);
	if (url.origin !== location.origin || !DOCS_PATH.test(url.pathname)) return;

	const samePath = url.pathname === location.pathname;
	if (samePath && url.hash) return;

	e.preventDefault();
	if (samePath) view.querySelector('#docs-content').focus({ preventScroll: true });
	else void navigate(url.href);
});

window.addEventListener('popstate', () => {
	if (location.pathname === renderedPath) {
		controller?.abort();
		return;
	}
	void navigate(location.href, { push: false });
});
