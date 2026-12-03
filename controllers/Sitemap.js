import { createSitemap } from '../global/utils/sitemap.js';
import getDocs from '../services/docs.js';

export const sitemap = createSitemap(() => getDocs().pages.map(({ url, date }) => ({ loc: url, lastmod: date })));
