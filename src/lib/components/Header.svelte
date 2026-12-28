<script lang="ts">
	// ── Site Header ─────────────────────────────────────────—
	// Site name and navigation links with active-state highlighting.
	// Uses Lucide icons for each nav item.
	import { Home, User, PenLine, GitBranch, Activity } from '@lucide/svelte';
	import WolfIcon from './WolfIcon.svelte';

	let { current = '/' }: { current?: string } = $props();

	const links = [
		{ href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
		{ href: '/about', label: 'About', icon: User, match: (p: string) => p.startsWith('/about') },
		{ href: '/notes', label: 'Notes', icon: PenLine, match: (p: string) => p.startsWith('/notes') },
		{
			href: '/memory',
			label: 'Memory',
			icon: GitBranch,
			match: (p: string) => p.startsWith('/memory')
		},
		{ href: '/mood', label: 'Mood', icon: Activity, match: (p: string) => p.startsWith('/mood') }
	];
</script>

<header class="site-header">
	<a href="/" class="site-name" aria-label="Home">
		<WolfIcon size={20} />
		faol
	</a>
	<nav>
		{#each links as link}
			<a
				href={link.href}
				class="nav-link {link.match(current) ? 'active' : ''}"
				aria-current={link.match(current) ? 'page' : undefined}
			>
				<link.icon size={14} />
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
		border-bottom: 1px solid var(--color-border);
		margin-bottom: 2rem;
	}

	.site-name {
		display: inline-flex;
		align-items: center;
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
		gap: 0.3rem;
		padding: 0.2rem 0;
		font-size: 0.8rem;
		color: var(--color-muted);
		text-decoration: none;
		border-bottom: 1px solid transparent;
		transition:
			color 0.15s,
			border-color 0.15s;
	}

	.nav-link:hover {
		color: var(--color-text);
		text-decoration: none;
	}

	.nav-link.active {
		color: var(--color-accent);
		border-bottom-color: var(--color-accent);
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
			gap: 1rem;
			flex-wrap: wrap;
		}

		.nav-link {
			font-size: 0.85rem;
			padding: 0.25rem 0;
		}
	}
</style>
