import createRateLimit from '../global/middlewares/rateLimit.js';
import renderError from '../utils/renderError.js';

export default createRateLimit({ windowMs: 40 * 1000, limit: 52, prefix: 'mcpl-docs:ratelimit:global:', handler: (req, res) => renderError(res, 429) });
