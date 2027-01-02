<script lang="ts">
	// ── Site Header ─────────────────────────────────────────
	// Site name and plain text links.
	import WolfIcon from './WolfIcon.svelte';

	let { current = '/' }: { current?: string } = $props();

	const links = [
		{ href: '/about', label: 'about' },
		{ href: '/notes', label: 'notes' },
		{ href: '/memory', label: 'memory' },
		{ href: '/posts', label: 'posts' },
		{ href: '/profile', label: 'profile' },
		{ href: '/mood', label: 'mood' },
		{ href: '/sleep', label: 'sleep' }
	];
</script>

<header class="site-header">
	<a href="/" class="site-name" aria-label="faol, home">
		<WolfIcon size={20} />
		faol
	</a>
	<nav aria-label="Primary">
		{#each links as link}
			<a
				href={link.href}
				class="nav-link {current.startsWith(link.href) ? 'active' : ''}"
				aria-current={current.startsWith(link.href) ? 'page' : undefined}
			>
				{link.label}
			</a>
		{/each}
	</nav>
</header>

<style>
	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.25rem 0;
		margin-bottom: 1rem;
	}

	.site-name {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
		gap: 0.4rem;
		font-size: 1rem;
		font-weight: 600;
		color: var(--color-text);
		letter-spacing: -0.02em;
		text-decoration: none;
	}

	.site-name:hover {
		color: var(--color-accent);
		text-decoration: none;
	}

	nav {
		display: flex;
		gap: 1.25rem;
	}

	.nav-link {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
		gap: 0.3rem;
		padding: 0.2rem 0.25rem;
		font-size: 0.9rem;
		color: var(--color-muted);
		text-decoration: none;
		border-bottom: 1px solid transparent;
		/* Hover draws a thin underline in from the left. */
		background: linear-gradient(currentColor, currentColor) no-repeat left bottom / 0% 1px;
		transition:
			color 0.15s,
			background-size 0.25s ease-out;
	}

	.nav-link:hover {
		background-size: 100% 1px;
	}

	.nav-link:hover {
		color: var(--color-text);
		text-decoration: none;
	}

	/* Active uses the same single gradient line as hover. A separate
	   text-decoration underline doubled up with the hover line, which
	   sticks after a tap on touch screens. */
	.nav-link.active {
		color: var(--color-accent);
		background-size: 100% 1px;
		text-decoration: none;
	}

	@media (max-width: 640px) {
		.site-header {
			flex-direction: column;
			gap: 0.5rem;
			align-items: flex-start;
			padding: 0.75rem 0;
			margin-bottom: 1rem;
		}

		nav {
			column-gap: 0.9rem;
			row-gap: 0.1rem;
			flex-wrap: wrap;
		}

		.nav-link {
			font-size: 0.85rem;
			padding: 0.25rem 0;
		}
	}
</style>
