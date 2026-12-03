import renderError from '../utils/renderError.js';
import { getScript, OFFLINE_HEADER } from '../services/serviceWorker/index.js';

export const serviceWorker = async (req, res) => {
	const script = await getScript();
	res.set({
		'Content-Type': 'text/javascript; charset=utf-8',
		'Cache-Control': 'no-cache',
		'Content-Security-Policy': `default-src 'none'; connect-src 'self' ${req.app.locals.cdn} https:`,
	});
	res.send(script);
};

export const offline = (req, res) => {
	res.set('Cache-Control', 'no-store');
	if (req.get(OFFLINE_HEADER) !== '1') return renderError(res, 404);
	res.render('offline.ejs');
};
