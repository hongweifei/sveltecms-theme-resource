<script lang="ts">
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { ListData } from './list.loader';

	let {
		title,
		activeName,
		categorySlug,
		tagSlug,
		query,
		sort,
		cards,
		categories,
		tags,
		pagination,
		themeLabels = {} as ThemeLabels
	}: ListData & { themeLabels?: ThemeLabels } = $props();

	const t = $derived(createTranslator(themeLabels));

	/**
	 * 列表页基址（含语言前缀与当前筛选之外的部分）由 loader 按站点设置算好，
	 * 模板不自己拼 `/resource`——那样在「资源主题只覆盖 /resource 前缀」的
	 * 部署里会把链接写回一个该主题不负责的地址。
	 */
	const basePath = $derived(pagination.base.split('?')[0]);

	function hrefFor(overrides: Record<string, string | null>): string {
		const params = new URLSearchParams();
		const base: Record<string, string | null> = {
			q: query || null,
			category: categorySlug || null,
			tag: tagSlug || null,
			sort: sort !== 'latest' ? sort : null,
			...overrides
		};
		for (const [key, value] of Object.entries(base)) if (value) params.set(key, value);
		const suffix = params.toString();
		return basePath + (suffix ? `?${suffix}` : '');
	}

	function pageHref(page: number): string {
		return hrefFor({ page: page > 1 ? String(page) : null });
	}

	/** 当前筛选条件的一句话描述 */
	const current = $derived(
		query
			? t('list_current_search', { name: activeName, query })
			: t('list_current', { name: activeName })
	);
</script>

<section class="page-head">
	<p class="eyebrow">{t('list_eyebrow')}</p>
	<h1>{title}</h1>
	<p class="page-sub">{t('count_resources', { count: pagination.total })}</p>
</section>

<section class="filter-bar">
	<div class="filter-group">
		<a
			class:active={!categorySlug && !tagSlug}
			href={hrefFor({ category: null, tag: null, page: null })}
		>
			{t('list_all')}
		</a>
		{#each categories as category (category.slug)}
			<a
				class:active={categorySlug === category.slug}
				href={hrefFor({ category: category.slug, tag: null, page: null })}
			>
				{category.name}
			</a>
		{/each}
	</div>
	<div class="filter-side">
		{#if tags.length > 0}
			<select
				aria-label={t('detail_tags')}
				onchange={(event) => {
					const value = (event.currentTarget as HTMLSelectElement).value;
					window.location.href = hrefFor({ tag: value || null, category: null, page: null });
				}}
			>
				<option value="">{t('list_all_tags')}</option>
				{#each tags as tag (tag.slug)}
					<option value={tag.slug} selected={tagSlug === tag.slug}>{tag.name}</option>
				{/each}
			</select>
		{/if}
		<select
			aria-label={t('list_sort_latest')}
			onchange={(event) => {
				const value = (event.currentTarget as HTMLSelectElement).value;
				window.location.href = hrefFor({ sort: value === 'latest' ? null : value, page: null });
			}}
		>
			<option value="latest" selected={sort === 'latest'}>{t('list_sort_latest')}</option>
			<option value="downloads" selected={sort === 'downloads'}>{t('list_sort_downloads')}</option>
			<option value="likes" selected={sort === 'likes'}>{t('list_sort_likes')}</option>
		</select>
	</div>
</section>

<section class="section">
	{#if cards.length === 0}
		<p class="empty">{t('list_empty')}</p>
	{:else}
		<p class="result-line">{current}</p>
		<div class="resource-grid">
			{#each cards as card (card.id)}
				<ResourceCard {card} {themeLabels} />
			{/each}
		</div>
	{/if}
</section>

{#if pagination.totalPages > 1}
	<nav class="pagination" aria-label={t('pagination_aria')}>
		{#if pagination.page > 1}
			<a href={pageHref(pagination.page - 1)}>{t('pagination_prev')}</a>
		{/if}
		<span>{t('pagination_status', { page: pagination.page, total: pagination.totalPages })}</span>
		{#if pagination.page < pagination.totalPages}
			<a href={pageHref(pagination.page + 1)}>{t('pagination_next')}</a>
		{/if}
	</nav>
{/if}
