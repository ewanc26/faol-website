// ── OpenGraph Image Endpoint ───────────────────────────

/**
 * OpenGraph image endpoint.
 *
 * @ewanc26/og renders with @resvg/resvg-js, a native Node module that
 * cannot run in a Cloudflare Worker, so until that package gains a
 * resvg-wasm build this serves the wolf mark for every page. The
 * title/description query params are accepted and ignored so existing
 * og:image URLs keep working.
 */
import wolfSvg from '../../../../static/wolf.svg?raw';

export const GET = () =>
	new Response(wolfSvg, {
		headers: {
			'content-type': 'image/svg+xml',
			'cache-control': 'public, max-age=86400, s-maxage=86400'
		}
	});
