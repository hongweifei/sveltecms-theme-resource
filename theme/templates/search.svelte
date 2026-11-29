<script lang="ts">
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import { readSettings } from '../lib/settings';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { SearchData } from './search.loader';

	let {
		query,
		cards,
		total,
		themeLabels = {} as ThemeLabels,
		settings = {} as Record<string, unknown>
	}: SearchData & { themeLabels?: ThemeLabels; settings?: Record<string, unknown> } = $props();

	const t = $derived(createTranslator(themeLabels));
	const site = $derived(readSettings(settings));
</script>

<section class="page-head">
	<p class="eyebrow">{t('search_title')}</p>
	<h1>{t('search_title')}</h1>
	<form class="hero-search" action={link(site.searchPath)} method="GET" role="search">
		<input
			name="q"
			type="search"
			value={query}
			placeholder={t('search_input_placeholder')}
			aria-label={t('a11y_search')}
		/>
		<button type="submit">{t('search_submit')}</button>
	</form>
	<p class="page-sub">
		{query ? t('search_result_count', { query, count: total }) : t('search_hint')}
	</p>
</section>

<section class="section">
	{#if cards.length === 0 && query}
		<p class="empty">{t('search_empty')}</p>
	{:else}
		<div class="resource-grid">
			{#each cards as card (card.id)}<ResourceCard {card} {themeLabels} />{/each}
		</div>
	{/if}
</section>
