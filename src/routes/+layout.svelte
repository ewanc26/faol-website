<script lang="ts">
	// ── Root Layout (Shell) ─────────────────────────────────
	// Wraps every page in header, main content area, and footer.
	// Registers the crossfade view transition for SvelteKit navigation.
	import './layout.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Margins from '$lib/components/Margins.svelte';
	import { page, updated } from '$app/state';
	import { beforeNavigate, onNavigate } from '$app/navigation';

	let { children }: { children: any } = $props();

	// Per-page meta, canonical, Open Graph, Twitter and structured data all
	// come from the shared Seo component; the shell only advertises the feed.

	// A tab left open across a deploy holds a route manifest pointing at
	// chunks that no longer exist. Version polling only sets
	// updated.current; without this, navigating from that tab (for
	// example to /mood) lands on a 500. Force a full-page load instead.
	beforeNavigate(({ willUnload, to }) => {
		if (updated.current && !willUnload && to?.url) {
			location.href = to.url.href;
		}
	});

	onNavigate((navigation) => {
		// SvelteKit view transition: crossfade between pages.
		// Only fires when the browser supports startViewTransition,
		// and never for visitors who asked for reduced motion.
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="alternate" type="application/rss+xml" title="faol — notes" href="/rss.xml" />
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<Margins />

<div class="shell">
	<div class="container">
		<Header current={page.url.pathname} />
	</div>
	<main id="main" class="main container" tabindex="-1">
		<div class="content">
			{@render children()}
		</div>
	</main>
	<div class="container">
		<Footer />
	</div>
</div>

<style>
	/* Keyboard bypass for the repeated header nav (WCAG 2.4.1).
	   Off-screen until focused, then pinned to the top-left. */
	.skip-link {
		position: absolute;
		left: -9999px;
		top: 0;
		z-index: 100;
		padding: 0.5rem 1rem;
		font-size: 0.8rem;
		color: var(--color-bg);
		background: var(--color-accent);
		border-radius: 0 0 6px 0;
		text-decoration: none;
	}

	.skip-link:focus {
		left: 0;
	}

	/* The global focus outline is accent-coloured, which vanishes on
	   this link's accent background. Use the text colour instead. */
	.skip-link:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: -3px;
	}

	/* The skip target takes focus so keyboard and screen-reader
	   users land in the content; it is not itself interactive. */
	.main:focus {
		outline: none;
	}

	.shell {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	.container {
		width: 100%;
		max-width: 40rem;
		margin: 0 auto;
		padding: 0 1.5rem;
	}

	.main {
		flex: 1;
		padding: 2.5rem 1.5rem;
	}

	.content {
		max-width: 100%;
	}

	@media (max-width: 640px) {
		.container {
			padding: 0 max(1rem, env(safe-area-inset-right));
		}

		.main {
			padding: 1.5rem max(1rem, env(safe-area-inset-right));
		}
	}
</style>
