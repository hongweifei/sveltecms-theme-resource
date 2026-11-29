<script lang="ts">
	import ThemePluginSlot from '#lib/cms/components/slots/ThemePluginSlot.svelte';
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import DownloadActions from '../components/DownloadActions.svelte';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { DetailData } from './detail.loader';

	let {
		resource,
		related,
		themeLabels = {} as ThemeLabels
	}: DetailData & { themeLabels?: ThemeLabels } = $props();

	const t = $derived(createTranslator(themeLabels));
</script>

<nav class="breadcrumb" aria-label={t('breadcrumb_resources')}>
	<a href={link('/')}>{t('breadcrumb_home')}</a>
	<span>/</span>
	<a href={link('/resource')}>{t('breadcrumb_resources')}</a>
	{#if resource.category}
		<span>/</span>
		<a href={link(`/resource_category/${resource.category.slug}`)}>
			{resource.category.name}
		</a>
	{/if}
</nav>

<article class="resource-detail">
	<header class="resource-detail-head">
		<div class="resource-detail-title">
			{#if resource.category}
				<span class="resource-detail-category">{resource.category.name}</span>
			{/if}
			<h1>{resource.title}</h1>
			{#if resource.summary}<p class="resource-detail-summary">{resource.summary}</p>{/if}
			<div class="resource-detail-meta">
				<span>{t('detail_updated', { date: resource.date })}</span>
				{#if resource.version}
					<span>{t('detail_version', { version: resource.version })}</span>
				{/if}
				{#if resource.size}<span>{resource.size}</span>{/if}
				{#if resource.license}<span>{resource.license}</span>{/if}
			</div>
		</div>
		{#if resource.cover}
			<img class="resource-detail-cover" src={resource.cover} alt="" />
		{/if}
	</header>

	<div class="resource-detail-actions">
		<DownloadActions
			resourceId={resource.id}
			hasFile={resource.hasFile}
			externalUrl={resource.externalUrl}
			{themeLabels}
		/>
	</div>

	{#if resource.platforms.length > 0}
		<div class="platform-row">
			<span>{t('detail_platforms')}</span>
			{#each resource.platforms as platform (platform)}
				<em>{platform}</em>
			{/each}
		</div>
	{/if}

	<div class="resource-content">
		{@html resource.content}
	</div>

	{#if resource.tags.length > 0}
		<div class="tag-row">
			{#each resource.tags as tag (tag.slug)}
				<a href={link(`/resource_tag/${tag.slug}`)}>#{tag.name}</a>
			{/each}
		</div>
	{/if}

	<section class="comments-section">
		<ThemePluginSlot name="frontend:content-after" />
	</section>

	{#if related.length > 0}
		<section class="section">
			<div class="section-head"><h2>{t('detail_related')}</h2></div>
			<div class="resource-grid">
				{#each related as card (card.id)}<ResourceCard {card} {themeLabels} />{/each}
			</div>
		</section>
	{/if}
</article>
