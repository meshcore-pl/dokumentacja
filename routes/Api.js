import { Router } from 'express';
import * as docs from '../controllers/api/Docs.js';

const router = Router();

router.get('/docs/search-index', docs.getSearchIndex);

export default router;
