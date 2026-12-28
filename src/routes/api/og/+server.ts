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

import { SITE_NAME, THEME_COLOR } from '$lib/site';

// Dark-forest-green palette matching the site design system.
export const GET = createOgEndpoint({
	siteName: SITE_NAME,
	defaultTemplate: 'blog',
	colors: {
		background: THEME_COLOR,
		text: '#e0e4de',
		accent: '#7db87d'
	},
	cacheMaxAge: 86_400 // 24 hours
});
