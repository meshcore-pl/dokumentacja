import './loadEnv.js';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import pkg from './package.json' with { type: 'json' };

// Middleware imports
import timeout from './middleware/timeout.js';
import logger from './global/middleware/morgan.js';
import limiter from './middleware/ratelimit.js';
import renderError from './utils/renderError.js';
import noindex from './global/middleware/noindex.js';
import buildSeo, { SITE_NAME } from './utils/seo.js';

// Routes
import ApiRouter from './routes/Api.js';
import WebRouter from './routes/Web.js';

const { version } = pkg;
const { DOMAIN, NODE_ENV, PORT, CDN_SEFINEK_URL } = process.env;
const isProd = NODE_ENV === 'production';
if (!CDN_SEFINEK_URL) throw new Error('Missing required environment variable: CDN_SEFINEK_URL');

// Create an Express app
const app = express();

// Configure the app
if (isProd) app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'views'));
app.locals.domain = `${DOMAIN}${isProd ? '' : `:${PORT}`}`;
app.locals.buildSeo = buildSeo;
app.locals.siteName = SITE_NAME;
app.locals.cdn = CDN_SEFINEK_URL;
const [releaseVersion, buildMetadata = ''] = version.split('+');
app.locals.version = releaseVersion;
app.locals.versionDate = (/^\d{8}$/).test(buildMetadata) ? buildMetadata.replace(/^(\d{4})(\d{2})(\d{2})$/, '$3.$2.$1') : '';

// Use middlewares
app.use(helmet({
	crossOriginResourcePolicy: false,
	referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
	contentSecurityPolicy: {
		directives: {
			scriptSrc: ['\'self\'', CDN_SEFINEK_URL, 'https://static.cloudflareinsights.com'],
			styleSrc: ['\'self\'', CDN_SEFINEK_URL, 'https://fonts.googleapis.com'],
			fontSrc: ['\'self\'', 'https://fonts.gstatic.com'],
			imgSrc: ['\'self\'', 'data:', 'https:'],
			connectSrc: ['\'self\'', 'https://cloudflareinsights.com'],
			upgradeInsecureRequests: isProd ? [] : null,
		},
	},
}));
app.use(express.static(path.join(import.meta.dirname, 'public')));
app.use(logger);
app.use('/api', noindex);
if (isProd) app.use(limiter);
app.use(timeout());


// Routes
app.use('/api/v1', ApiRouter);
app.use(WebRouter);


// Error handling
app.use((req, res) => renderError(res, 404));
app.use((err, req, res, next) => {
	if (res.headersSent) return next(err);
	const status = err.status >= 400 && err.status < 600 ? err.status : 500;
	renderError(res, status, status >= 500 ? err : null);
});


// Start the server
app.listen(PORT, () => process.send ? process.send('ready') : console.log(`Server running at ${DOMAIN}:${PORT}`));
