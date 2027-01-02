import { marked } from 'marked';
import { escapeXml } from '../global/utils/sitemap.js';

const DIACRITICS = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
const slugify = text => text.toLowerCase()
	.replace(/[ąćęłńóśźż]/g, c => DIACRITICS[c] || c)
	.replace(/[^\w\s-]/g, '')
	.replace(/[\s_]+/g, '-')
	.replace(/(^-|-$)/g, '');

const safeDecode = str => {
	try {
		return decodeURIComponent(str);
	} catch {
		return str;
	}
};

const PLAIN_TOKEN_TYPES = new Set(['text', 'codespan', 'escape']);
const toPlainText = tokens => tokens
	.map(t => (t.tokens ? toPlainText(t.tokens) : PLAIN_TOKEN_TYPES.has(t.type) ? t.text : ''))
	.join('');

const TOC_LABEL_RE = /\s*\{toc:\s*([^}]+)}\s*$/;
const tocLabels = new WeakMap();
const plainTexts = new WeakMap();
const headingIds = new WeakMap();

const assignHeadingIds = tokens => {
	const seen = new Map();
	marked.walkTokens(tokens, t => {
		if (t.type !== 'heading') return;

		const tocMatch = TOC_LABEL_RE.exec(t.text);
		if (tocMatch) {
			tocLabels.set(t, tocMatch[1].trim());
			t.text = t.text.slice(0, tocMatch.index);
			t.tokens = marked.Lexer.lexInline(t.text);
		}

		const plain = toPlainText(t.tokens).trim();
		plainTexts.set(t, plain);

		const base = slugify(plain) || 'sekcja';
		const count = seen.get(base) || 0;
		seen.set(base, count + 1);
		headingIds.set(t, count === 0 ? base : `${base}-${count + 1}`);
	});
};
const getPlainText = token => plainTexts.get(token) ?? toPlainText(token.tokens).trim();
const getHeadingId = token => headingIds.get(token) || slugify(getPlainText(token));
const getTocLabel = token => tocLabels.get(token) || getPlainText(token);

const MD_LINK_RE = /^\.?\/?([\w-]+)\.md(#.*)?$/;
const OWN_ORIGIN_RE = /^https?:\/\/(www\.)?docs\.meshcorepolska\.org(\/|$)/i;
const FAMILY_RE = /^https?:\/\/([a-z0-9-]+\.)*(meshcorepolska\.org|meshcore\.io|sefinek\.net|meshcoreprofiles\.com)(\/|$)/i;

const BADGES_RE = /^\{badges:\s*([^}]+)}$/;
const VERSION_RE = /^v\d+(\.\d+)+$/;
const BADGES = {
	serial: { text: 'Tylko port szeregowy', title: 'Nie działa zdalnie, wymaga połączenia przez port szeregowy' },
	dev: { text: 'Testowe', title: 'Dostępne tylko w gałęzi dev, jeszcze bez stabilnego wydania' },
	deprecated: { text: 'Przestarzałe', title: 'Może zniknąć w kolejnych wersjach firmware' },
};

const renderBadge = name => {
	if (VERSION_RE.test(name)) return `<span class="badge" title="Pierwsze wydanie firmware z tym poleceniem">Od ${name}</span>`;
	if (!Object.hasOwn(BADGES, name)) throw new Error(`Nieznana plakietka "${name}"`);

	const { text, title } = BADGES[name];
	return `<span class="badge badge--${name}" title="${title}">${text}</span>`;
};

const createRenderer = resolveSlug => {
	const renderer = new marked.Renderer();

	const baseParagraph = renderer.paragraph.bind(renderer);
	renderer.paragraph = token => {
		const match = BADGES_RE.exec(token.text.trim());
		if (!match) return baseParagraph(token);

		return `<div class="badges">${match[1].split(',').map(name => renderBadge(name.trim())).join('')}</div>\n`;
	};

	renderer.heading = token => {
		const id = getHeadingId(token);
		const content = renderer.parser.parseInline(token.tokens);
		return `<h${token.depth} id="${id}">${content}<a class="heading-anchor" href="#${id}" aria-label="Link do sekcji: ${escapeXml(getPlainText(token))}"></a></h${token.depth}>\n`;
	};

	const baseLink = renderer.link.bind(renderer);
	renderer.link = token => {
		if (token.href.startsWith('#')) return baseLink({ ...token, href: `#${slugify(safeDecode(token.href.slice(1)))}` });

		const match = MD_LINK_RE.exec(token.href);
		if (match) {
			const slug = resolveSlug(match[1]);
			if (slug !== undefined) {
				const anchor = match[2] ? `#${slugify(safeDecode(match[2].slice(1)))}` : '';
				return baseLink({ ...token, href: `/${slug}${anchor}` });
			}
		}

		const html = baseLink(token);
		if (!(/^https?:\/\//i).test(token.href) || OWN_ORIGIN_RE.test(token.href)) return html;

		const rel = FAMILY_RE.test(token.href) ? 'noopener' : 'noopener nofollow';
		return html.replace('>', ` target="_blank" rel="${rel}">`);
	};

	const baseTable = renderer.table.bind(renderer);
	renderer.table = token => `<div class="table-wrap">\n${baseTable(token)}</div>\n`;

	const baseCode = renderer.code.bind(renderer);
	renderer.code = token => `<div class="code-block"><button type="button" class="code-block__copy" aria-label="Kopiuj kod">Kopiuj</button>${baseCode(token)}</div>\n`;

	return renderer;
};

const parseDMYDate = (str, field) => {
	const [day, month, year] = String(str).split('.').map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	if (Number.isNaN(date.getTime())) throw new Error(`${field}: nieprawidłowa data "${str}" (oczekiwany format DD.MM.RRRR)`);
	return date;
};

export { marked, assignHeadingIds, getHeadingId, getTocLabel, getPlainText, createRenderer, parseDMYDate };
