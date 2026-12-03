import getDocs from '../services/docs.js';
import renderError from '../utils/renderError.js';
import buildSeo, { SITE_NAME } from '../utils/seo.js';

const HOME = { name: 'Dokumentacja MeshCore', url: '/' };

export const page = (req, res) => {
	const { groups, bySlug } = getDocs();
	const docsPage = bySlug.get(req.params.slug ?? '');
	if (!docsPage) return renderError(res, 404);

	if (req.path !== docsPage.url) {
		const queryStart = req.originalUrl.indexOf('?');
		return res.redirect(301, `${docsPage.url}${queryStart === -1 ? '' : req.originalUrl.slice(queryStart)}`);
	}

	const meta = {
		title: docsPage.seoTitle || `${docsPage.title} | ${SITE_NAME}`,
		description: docsPage.description || `${docsPage.title} - dokumentacja MeshCore.`,
		canonical: docsPage.url,
		breadcrumbs: docsPage.slug ? [HOME, { name: docsPage.title, url: docsPage.url }] : undefined,
		faq: docsPage.faq,
		articleTitle: docsPage.title,
		articleSection: docsPage.group.title,
		datePublished: docsPage.publishedAt.toISOString(),
		dateModified: docsPage.date.toISOString(),
		sourceUrl: docsPage.sourceUrl,
	};
	const locals = { groups, page: docsPage, meta };

	res.set({ 'Last-Modified': docsPage.date.toUTCString(), 'Cache-Control': 'no-cache' });
	res.vary('X-Docs-Fetch');
	if (req.get('X-Docs-Fetch') !== '1') return res.render('docs/page.ejs', locals);

	res.render('docs/_page-content.ejs', locals, (err, html) => {
		if (err) return renderError(res, 500, err);

		const { domain } = req.app.locals;
		res.json({
			title: meta.title,
			description: meta.description,
			canonicalUrl: `${domain}${meta.canonical}`,
			datePublished: meta.datePublished,
			dateModified: meta.dateModified,
			articleSection: meta.articleSection,
			schema: buildSeo(domain, meta).jsonLd,
			html,
		});
	});
};
