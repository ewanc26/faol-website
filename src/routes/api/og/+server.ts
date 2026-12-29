// ── OpenGraph Image Endpoint ───────────────────────────

/**
 * Dynamic OG image endpoint.
 * Generates OpenGraph images on demand using @ewanc26/og.
 *
 * Query params:
 * - title: Page title (required)
 * - description: Optional one-line description
 * - image: Optional avatar/logo URL (defaults to wolf icon)
 */
import { createOgEndpoint } from '@ewanc26/og';
import { createRequire } from 'node:module';

// satori loads this file at run time. Naming it here makes Vercel's file
// tracing ship it with the function; without it every image request is a 500.
createRequire(import.meta.url).resolve('harfbuzzjs/hb.wasm');

import { SITE_NAME, THEME_COLOR } from '$lib/site';

// Dark slate palette matching the site design system.
export const GET = createOgEndpoint({
	siteName: SITE_NAME,
	defaultTemplate: 'blog',
	colors: {
		background: THEME_COLOR,
		text: '#ece8df',
		accent: '#b497c2'
	},
	cacheMaxAge: 86_400 // 24 hours
});
