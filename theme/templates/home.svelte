<script lang="ts">
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import { readSettings } from '../lib/settings';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { HomeData } from './home.loader';

	let {
		heroTitle,
		heroText,
		total,
		downloads,
		views,
		featured,
		latest,
		categories,
		themeLabels = {} as ThemeLabels,
		settings = {} as Record<string, unknown>
	}: HomeData & { themeLabels?: ThemeLabels; settings?: Record<string, unknown> } = $props();

	const t = $derived(createTranslator(themeLabels));
	const site = $derived(readSettings(settings));
</script>

<section class="hero">
	<div class="hero-copy">
		<p class="eyebrow">{t('home_eyebrow')}</p>
		<h1>{heroTitle}</h1>
		<p class="hero-text">{heroText}</p>
		<form class="hero-search" action={link(site.searchPath)} method="GET" role="search">
			<input
				name="q"
				type="search"
				placeholder={t('search_placeholder')}
				aria-label={t('a11y_search')}
			/>
			<button type="submit">{t('search_submit')}</button>
		</form>
		<div class="hero-stats">
			<div><strong>{total}</strong><span>{t('home_stat_resources')}</span></div>
			<div><strong>{downloads}</strong><span>{t('home_stat_downloads')}</span></div>
			<div><strong>{views}</strong><span>{t('home_stat_views')}</span></div>
			<div><strong>{categories.length}</strong><span>{t('home_stat_categories')}</span></div>
		</div>
	</div>
</section>

{#if categories.length > 0}
	<section class="section">
		<div class="section-head">
			<h2>{t('home_categories')}</h2>
			<a href={link(site.listPath)}>{t('home_view_all')}</a>
		</div>
		<div class="category-chips">
			{#each categories as category (category.slug)}
				<a href={link(`/resource_category/${category.slug}`)}>{category.name}</a>
			{/each}
		</div>
	</section>
{/if}

{#if featured.length > 0}
	<section class="section">
		<div class="section-head">
			<h2>{t('home_featured')}</h2>
			<a href={link(site.listPath)}>{t('home_view_all')}</a>
		</div>
		<div class="resource-grid resource-grid--featured">
			{#each featured as card (card.id)}
				<ResourceCard {card} {themeLabels} featured />
			{/each}
		</div>
	</section>
{/if}

<section class="section">
	<div class="section-head">
		<h2>{t('home_latest')}</h2>
		<a href={link(site.listPath)}>{t('home_view_all')}</a>
	</div>
	{#if latest.length === 0}
		<p class="empty">{t('home_empty')}</p>
	{:else}
		<div class="resource-grid">
			{#each latest as card (card.id)}
				<ResourceCard {card} {themeLabels} />
			{/each}
		</div>
	{/if}
</section>
