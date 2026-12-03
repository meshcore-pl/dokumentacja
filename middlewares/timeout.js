import createTimeout from '../global/middlewares/timeout.js';
import renderError from '../utils/renderError.js';

export default () => createTimeout({ onTimeout: res => renderError(res, 503) });
