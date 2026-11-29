<script lang="ts">
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { TaxonomyData } from './taxonomy.loader';

	let {
		title,
		subtitle,
		vocabulary,
		term,
		terms,
		cards,
		pagination,
		themeLabels = {} as ThemeLabels
	}: TaxonomyData & { themeLabels?: ThemeLabels } = $props();

	const t = $derived(createTranslator(themeLabels));

	/** 分类与标签都用标签法自身的归档路由，词条链接由词汇表名派生 */
	function termHref(slug: string): string {
		return link(`/${vocabulary}/${slug}`);
	}
</script>

<section class="page-head">
	<p class="eyebrow">{vocabulary === 'resource_tag' ? t('tag_eyebrow') : t('category_eyebrow')}</p>
	<h1>{title}</h1>
	<p class="page-sub">{subtitle}</p>
</section>

{#if terms.length > 0}
	<div class="category-chips">
		{#each terms as item (item.slug)}
			<a class:active={term?.slug === item.slug} href={termHref(item.slug)}>
				{item.name}{#if item.count}<span>{item.count}</span>{/if}
			</a>
		{/each}
	</div>
{/if}

<section class="section">
	{#if !term}
		<p class="empty">{t('taxonomy_pick')}</p>
	{:else if cards.length === 0}
		<p class="empty">{t('taxonomy_empty')}</p>
	{:else}
		<div class="resource-grid">
			{#each cards as card (card.id)}<ResourceCard {card} {themeLabels} />{/each}
		</div>
	{/if}
</section>

{#if pagination.totalPages > 1}
	<nav class="pagination" aria-label={t('pagination_aria')}>
		{#if pagination.page > 1}<a href="?page={pagination.page - 1}">{t('pagination_prev')}</a>{/if}
		<span>{t('pagination_status', { page: pagination.page, total: pagination.totalPages })}</span>
		{#if pagination.page < pagination.totalPages}<a href="?page={pagination.page + 1}">
				{t('pagination_next')}
			</a>{/if}
	</nav>
{/if}
