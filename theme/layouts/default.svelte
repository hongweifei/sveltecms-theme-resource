<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import { readSettings } from '../lib/settings';
	import type { ResourceSettings } from '../lib/settings';
	import '../assets/app.css';

	let {
		children,
		meta = {} as { title?: string; description?: string; canonical?: string },
		settings = {} as Record<string, unknown>,
		navItems = [] as { key: string; label: string; href?: string }[],
		themeLabels = {} as ThemeLabels
	}: {
		children: Snippet;
		meta?: { title?: string; description?: string; canonical?: string };
		settings?: Record<string, unknown>;
		navItems?: { key: string; label: string; href?: string }[];
		themeLabels?: ThemeLabels;
	} = $props();

	/** 主题文案：宿主按当前 locale 选好词条后经 themeLabels 注入，取词见 ../lib/i18n */
	const t = $derived(createTranslator(themeLabels));
	const site: ResourceSettings = $derived(readSettings(settings));
	const pageTitle = $derived(meta.title ? `${meta.title} — ${site.siteName}` : site.siteName);
	const nav = $derived(
		navItems.length > 0
			? navItems
			: [
					{ key: 'home', label: t('nav_home'), href: link('/') },
					{ key: 'resources', label: t('nav_resources'), href: link(site.listPath) },
					{ key: 'categories', label: t('nav_categories'), href: link('/resource_category') },
					{ key: 'tags', label: t('nav_tags'), href: link('/resource_tag') }
				]
	);
	const currentPath = $derived(page.url.pathname);
</script>

<svelte:head>
	<title>{pageTitle}</title>
	{#if meta.description}
		<meta name="description" content={meta.description} />
	{/if}
	{#if meta.canonical}
		<link rel="canonical" href={meta.canonical} />
	{/if}
</svelte:head>

<div class="site" style={`--accent: ${site.accent}`}>
	<header class="site-header">
		<div class="site-header-inner">
			<a class="site-brand" href={link('/')}>
				<span class="site-brand-mark">R</span>
				<span>{site.siteName}</span>
			</a>
			<nav class="site-nav" aria-label={t('a11y_primary_nav')}>
				{#each nav as item (item.key)}
					<a
						href={item.href ?? '#'}
						class:active={item.href === currentPath ||
							(Boolean(item.href) && currentPath.startsWith(`${item.href}/`))}
					>
						{item.label}
					</a>
				{/each}
			</nav>
			<form class="site-search" action={link(site.searchPath)} method="GET" role="search">
				<input
					name="q"
					type="search"
					placeholder={t('search_placeholder')}
					aria-label={t('a11y_search')}
				/>
				<button type="submit" aria-label={t('a11y_search')}>⌕</button>
			</form>
		</div>
	</header>

	<main class="site-main">
		{@render children()}
	</main>

	<footer class="site-footer">
		<div class="site-footer-inner">
			<p>© {new Date().getFullYear()} {site.siteName}</p>
			<p>{site.footerText || site.siteDescription}</p>
		</div>
	</footer>
</div>
