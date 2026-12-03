import { resetSearch } from './docs-search.js';

const sidebarToggle = document.getElementById('sidebar-toggle');
const searchToggle = document.getElementById('topbar__search-toggle');
const searchWrap = document.getElementById('topbar__search');
const searchInput = document.getElementById('search-input');

const setSidebar = open => {
	document.body.classList.toggle('sidebar-open', open);
	sidebarToggle?.setAttribute('aria-expanded', String(open));
};

const setSearchPanel = open => {
	searchWrap?.classList.toggle('is-open', open);
	searchToggle?.setAttribute('aria-expanded', String(open));
	if (!open) resetSearch();
};

export const closeOverlays = () => {
	setSidebar(false);
	setSearchPanel(false);
};

sidebarToggle?.addEventListener('click', () => {
	const open = !document.body.classList.contains('sidebar-open');
	setSidebar(open);
	if (open) setSearchPanel(false);
});

searchToggle?.addEventListener('click', () => {
	const open = !searchWrap.classList.contains('is-open');
	setSearchPanel(open);
	if (open) {
		setSidebar(false);
		searchInput.focus();
	}
});

searchInput?.addEventListener('keydown', e => {
	if (e.key === 'Escape') setSearchPanel(false);
});

document.addEventListener('click', e => {
	if (e.target.closest('#sidebar-backdrop, #docs-sidebar a')) setSidebar(false);
});

document.addEventListener('keydown', e => {
	if (e.key === 'Escape') setSidebar(false);
});
