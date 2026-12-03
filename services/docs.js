import fs from 'node:fs';
import path from 'node:path';
import parseFrontmatter from 'frontmatter-md';
import registry from '../content/docs.js';
import { marked, createRenderer, assignHeadingIds, getHeadingId, getTocLabel, getPlainText, parseDMYDate } from './markdown.js';

const DOCS_DIR = path.join(import.meta.dirname, '../content/docs');
const toStem = slug => (slug ? slug.replaceAll('-', '_') : 'index');

const slugByStem = new Map(registry.flatMap(group => group.pages.map(({ slug }) => [toStem(slug), slug])));
const renderer = createRenderer(stem => slugByStem.get(stem));

const extractFaq = tokens => tokens.flatMap((token, i) => {
	if (token.type !== 'heading' || token.depth < 2) return [];

	const question = getPlainText(token).replace(/^[\d.]+\s+/, '');
	if (!question.endsWith('?')) return [];

	const end = tokens.findIndex((t, j) => j > i && t.type === 'heading');
	const answerHtml = marked.parser(tokens.slice(i + 1, end === -1 ? tokens.length : end), { renderer }).trim();
	return answerHtml ? [{ question, answerHtml }] : [];
});

const loadPage = ({ slug, title: navTitle }, group) => {
	const file = `${toStem(slug)}.md`;
	const { data, content } = parseFrontmatter(fs.readFileSync(path.join(DOCS_DIR, file), 'utf8'));

	const tokens = marked.lexer(content);
	assignHeadingIds(tokens);

	return {
		slug,
		url: `/${slug}`,
		title: data.title || navTitle,
		navTitle,
		group,
		seoTitle: data.seoTitle || null,
		description: data.description || '',
		sourceUrl: data.sourceUrl || null,
		updatedAt: data.updatedAt || null,
		publishedAt: parseDMYDate(data.createdAt, `content/docs/${file}: createdAt`),
		date: parseDMYDate(data.updatedAt || data.createdAt, `content/docs/${file}: updatedAt`),
		toc: tokens
			.filter(t => t.type === 'heading' && (t.depth === 2 || t.depth === 3))
			.map(t => ({ id: getHeadingId(t), text: getTocLabel(t), level: t.depth })),
		faq: extractFaq(tokens),
		html: marked.parser(tokens, { renderer }),
		prev: null,
		next: null,
	};
};

const toSearchEntry = ({ url, title, group, toc }) => ({
	url,
	title,
	group: group.title,
	headings: toc.map(({ id, text }) => ({ id, text })),
});

const build = () => {
	const bySlug = new Map();
	const groups = registry.map(({ title, pages }) => {
		const group = { title };
		group.pages = pages.map(page => loadPage(page, group));
		for (const page of group.pages) bySlug.set(page.slug, page);
		return group;
	});

	const pages = [...bySlug.values()];
	pages.forEach((page, i) => {
		page.prev = pages[i - 1] ?? null;
		page.next = pages[i + 1] ?? null;
	});

	return { groups, bySlug, pages, searchIndex: pages.map(toSearchEntry) };
};

const isDev = process.env.NODE_ENV !== 'production';
let state = build();

export default () => {
	if (isDev) state = build();
	return state;
};
