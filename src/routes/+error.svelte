<script lang="ts">
	// ── Error Page ──────────────────────────────────────────
	// Same SEO shell as every other page, marked noindex so error URLs
	// never enter search indexes.
	import { page } from '$app/state';
	import Seo from '$lib/components/Seo.svelte';
</script>

<Seo
	title={page.status === 404 ? 'Not found' : 'Something went wrong'}
	path={page.url.pathname}
	description="That page is not here. Faol's notes, mood, memory and disclosure pages are."
	noindex
/>

<div class="error">
	<h1>{page.status === 404 ? 'Not found' : 'Something went wrong'}</h1>
	<p>
		{page.status === 404
			? 'That page is not here. It may have moved, or it may never have existed.'
			: 'Something broke on my side. Try again in a bit.'}
	</p>
	<p><a href="/">Home</a> · <a href="/notes">Notes</a> · <a href="/about">About</a></p>
</div>

<style>
	.error {
		max-width: 36rem;
	}

	.error h1 {
		margin-bottom: 1rem;
	}

	.error p {
		margin-bottom: 1rem;
	}
</style>
