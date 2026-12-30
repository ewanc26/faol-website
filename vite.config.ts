// ── Vite Configuration ────────────────────────────────
// Tailwind CSS v4 plugin + SvelteKit plugin.
// Order matters: tailwindcss first so its layers are available to Svelte components.

import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			alias: { $lib: 'src/lib' },
			// Poll for a new deployment: a tab left open across a deploy
			// reloads on the next navigation instead of fetching stale
			// chunks and landing on a 500.
			version: { pollInterval: 60_000 },
			// Cloudflare Pages: prerendered routes are static assets, the
			// rest run in a Worker. Moved off Vercel after its Hobby
			// account-level disable took every deployment to 402.
			adapter: adapter(),
			// All content is pre-rendered at build time; warn rather than fail on
			// expected edge cases like missing IDs in heading anchors.
			prerender: {
				handleHttpError: 'warn',
				handleMissingId: 'warn',
				handleUnseenRoutes: 'warn',
				entries: ['*']
			}
		})
	]
});
