const MAX_RESULTS = 8;

const wrapper = document.getElementById('topbar__search');
const input = document.getElementById('search-input');
const results = document.getElementById('topbar__search-results');
const status = document.getElementById('topbar__search-status');

let indexPromise = null;
let activeIndex = -1;

const loadIndex = () => {
	indexPromise ??= fetch('/api/v1/docs/search-index')
		.then(async res => {
			if (!res.ok) throw new Error(`Nie udało się pobrać indeksu wyszukiwania (HTTP ${res.status}).`);

			const { data } = await res.json();
			if (!Array.isArray(data)) throw new Error('Indeks wyszukiwania ma nieprawidłowy format.');
			return data;
		})
		.catch(err => {
			console.error(err);
			indexPromise = null;
			return null;
		});
	return indexPromise;
};

const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '').replaceAll('ł', 'l');

const search = (index, query) => {
	const q = normalize(query);
	const matches = text => normalize(text).includes(q);
	const found = [];

	for (const page of index) {
		if (found.length >= MAX_RESULTS) break;

		if (matches(page.title) || matches(page.group)) {
			found.push({ url: page.url, title: page.title, meta: page.group });
		}

		for (const heading of page.headings) {
			if (found.length >= MAX_RESULTS) break;
			if (matches(heading.text)) found.push({ url: `${page.url}#${heading.id}`, title: heading.text, meta: `${page.group} › ${page.title}` });
		}
	}

	return found;
};

const setOpen = open => {
	results.hidden = !open;
	input.setAttribute('aria-expanded', String(open));
	if (!open) input.removeAttribute('aria-activedescendant');
};

const clear = () => {
	results.replaceChildren();
	activeIndex = -1;
	status.textContent = '';
};

export const resetSearch = () => {
	if (!input) return;
	input.value = '';
	wrapper.classList.remove('has-value');
	clear();
	setOpen(false);
};

const setActive = i => {
	const els = [...results.querySelectorAll('.topbar__search-result')];
	if (!els.length) return;

	activeIndex = (i + els.length) % els.length;
	els.forEach((el, index) => {
		el.classList.toggle('topbar__search-result--active', index === activeIndex);
		el.setAttribute('aria-selected', String(index === activeIndex));
	});
	els[activeIndex].scrollIntoView({ block: 'nearest' });
	input.setAttribute('aria-activedescendant', els[activeIndex].id);
};

const createText = (className, text) => {
	const span = document.createElement('span');
	span.className = className;
	span.textContent = text;
	return span;
};

const createResult = ({ url, title, meta }, i) => {
	const a = document.createElement('a');
	a.href = url;
	a.id = `topbar__search-result-${i}`;
	a.className = 'topbar__search-result';
	a.setAttribute('role', 'option');
	a.setAttribute('aria-selected', 'false');
	a.append(createText('topbar__search-result-title', title), createText('topbar__search-result-meta', meta));
	return a;
};

const render = async () => {
	const typed = input.value.trim();
	wrapper.classList.toggle('has-value', typed.length > 0);
	const index = typed ? await loadIndex() : null;
	if (input.value.trim() !== typed) return;

	clear();
	if (!typed) {
		setOpen(false);
		return;
	}

	const found = index ? search(index, typed) : [];
	setOpen(true);
	if (found.length) {
		results.append(...found.map(createResult));
		status.textContent = `Znaleziono wyników: ${found.length}.`;
		setActive(0);
		return;
	}

	const empty = document.createElement('p');
	empty.id = 'topbar__search__empty';
	empty.textContent = index ? 'Brak wyników.' : 'Nie udało się pobrać indeksu wyszukiwania. Spróbuj ponownie.';
	results.append(empty);
	status.textContent = empty.textContent;
};

if (input) {
	input.addEventListener('focus', () => void loadIndex());
	input.addEventListener('input', () => void render());

	input.addEventListener('keydown', e => {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (!results.hidden) setActive(activeIndex + (e.key === 'ArrowDown' ? 1 : -1));
		} else if (e.key === 'Escape') {
			resetSearch();
			input.blur();
		} else if (e.key === 'Enter') {
			const target = results.querySelectorAll('.topbar__search-result')[Math.max(activeIndex, 0)];
			if (target) {
				e.preventDefault();
				target.click();
			}
		}
	});

	wrapper.addEventListener('focusout', e => {
		if (!wrapper.contains(e.relatedTarget)) setOpen(false);
	});

	document.addEventListener('click', e => {
		if (!wrapper.contains(e.target)) setOpen(false);
	});

	document.addEventListener('keydown', e => {
		if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
		if (e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(e.target.tagName))) return;
		e.preventDefault();
		input.focus();
	});
}
