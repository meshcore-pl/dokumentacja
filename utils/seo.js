import { createSeo, ORGANIZATIONS } from '../global/utils/seo.js';
import { toStandaloneHtml } from './html.js';

export const SITE_NAME = 'Dokumentacja MeshCore Polska';
const site = { name: SITE_NAME, description: 'Nieoficjalna dokumentacja MeshCore po polsku.' };
const ORIGINAL_AUTHOR = { '@type': 'Organization', name: 'MeshCore', url: 'https://meshcore.io' };

const standaloneFaqs = new WeakMap();
const toStandaloneFaq = (faq, baseUrl) => {
	let cached = standaloneFaqs.get(faq);
	if (!cached) {
		cached = faq.map(({ question, answerHtml }) => ({ question, answerHtml: toStandaloneHtml(answerHtml, baseUrl) }));
		standaloneFaqs.set(faq, cached);
	}
	return cached;
};

export default (domain, { title, description, canonical, noindex, breadcrumbs, faq, articleTitle, articleSection, datePublished, dateModified, sourceUrl }) => createSeo({
	domain,
	organization: ORGANIZATIONS.pl,
	site,
	title,
	description,
	canonical,
	noindex,
	breadcrumbs,
	faq: faq && toStandaloneFaq(faq, `${domain}${canonical}`),
	article: datePublished ? {
		title: articleTitle,
		section: articleSection,
		datePublished,
		dateModified,
		sourceUrl,
		sourceType: 'TechArticle',
		author: sourceUrl ? ORIGINAL_AUTHOR : undefined,
	} : undefined,
});
