// ── Vite Configuration ────────────────────────────────
// Tailwind CSS v4 plugin + SvelteKit plugin.
// Order matters: tailwindcss first so its layers are available to Svelte components.

import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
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
			// The runtime is pinned rather than inferred: adapter-vercel derives
			// its default from the *building* machine's Node version and hard-fails
			// on anything outside 20/22/24, so an unpinned build breaks on newer
			// local Node installs and silently drifts when Vercel bumps its default.
			adapter: adapter({ runtime: 'nodejs22.x' }),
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
