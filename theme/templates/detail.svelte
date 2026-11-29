<script lang="ts">
	import { browser } from '$app/env';
	import ThemePluginSlot from '#lib/cms/components/slots/ThemePluginSlot.svelte';
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import { readSettings } from '../lib/settings';
	import DownloadActions from '../components/DownloadActions.svelte';
	import ResourceCard from '../components/ResourceCard.svelte';
	import type { DetailData } from './detail.loader';

	let {
		resource,
		related,
		themeLabels = {} as ThemeLabels,
		settings = {} as Record<string, unknown>
	}: DetailData & { themeLabels?: ThemeLabels; settings?: Record<string, unknown> } = $props();

	const t = $derived(createTranslator(themeLabels));
	const site = $derived(readSettings(settings));

	/**
	 * 向插件插槽公布「当前页面绑定的是哪个内容项」。
	 *
	 * 评论、分享一类插件在挂载时读 `window.__CMS_PAGE__` 拿到 contentId /
	 * collection，据此按内容项而不是按 URL 绑定数据。不在详情模板里写入，
	 * 插件只能退回纯路径绑定——评论区会拿不到类型白名单而整块不渲染。
	 * props 变化（同路由切换条目）时用 $effect 跟随更新。
	 */
	function publishPageContext() {
		(window as unknown as { __CMS_PAGE__?: { id: string; collection?: string } }).__CMS_PAGE__ = {
			id: resource.id,
			collection: 'resource'
		};
	}

	if (browser) publishPageContext();
	$effect(publishPageContext);
</script>

<nav class="breadcrumb" aria-label={t('breadcrumb_resources')}>
	<a href={link('/')}>{t('breadcrumb_home')}</a>
	<span>/</span>
	<a href={link(site.listPath)}>{t('breadcrumb_resources')}</a>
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
