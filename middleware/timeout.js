import createTimeout from '../global/middleware/timeout.js';
import renderError from '../utils/renderError.js';

export default () => createTimeout({ ms: 15 * 1000, onTimeout: (req, res) => renderError(res, 503) });
