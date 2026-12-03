const BUTTON_RE = /<button\b[\s\S]*?<\/button>/g;
const HEADING_ANCHOR_RE = /<a\b[^>]*\sclass="heading-anchor"[^>]*><\/a>/g;
const TAG_RE = /<[a-z][^>]*>/gi;
const URL_ATTR_RE = /(\s(?:href|src)=")([^"]*)"/gi;

const absolutizeUrls = (html, baseUrl) => html.replace(TAG_RE, element => element.replace(URL_ATTR_RE, (match, attr, value) => {
	const url = URL.parse(value, baseUrl);
	return url ? `${attr}${url.href.replaceAll('"', '%22')}"` : match;
}));

export const toStandaloneHtml = (html, baseUrl) => absolutizeUrls(html.replace(BUTTON_RE, '').replace(HEADING_ANCHOR_RE, ''), baseUrl).trim();
