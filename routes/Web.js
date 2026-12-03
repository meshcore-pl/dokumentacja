import { Router } from 'express';
import * as docs from '../controllers/Docs.js';
import * as pages from '../controllers/Pages.js';
import { sitemap } from '../controllers/Sitemap.js';
import { ENDPOINTS } from '../services/serviceWorker/index.js';
import { createRobots } from '../global/utils/robots.js';

const router = Router();

router.get(ENDPOINTS.serviceWorker, pages.serviceWorker);
router.get(ENDPOINTS.offline, pages.offline);
router.get('/sitemap.xml', sitemap);
router.get('/robots.txt', createRobots());

router.get('/', docs.page);
router.get('/:slug', docs.page);

export default router;
