<script lang="ts">
	import type { ResourceCard } from '../lib/cards';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';

	let {
		card,
		featured = false,
		themeLabels = {} as ThemeLabels
	}: { card: ResourceCard; featured?: boolean; themeLabels?: ThemeLabels } = $props();

	const t = $derived(createTranslator(themeLabels));
</script>

<article class="resource-card" class:resource-card--featured={featured}>
	<a class="resource-card-cover" href={card.href} aria-label={card.title}>
		{#if card.cover}
			<img src={card.cover} alt="" loading="lazy" />
		{:else}
			<span class="resource-card-placeholder">{card.title.slice(0, 1)}</span>
		{/if}
		{#if card.category}<span class="resource-card-category">{card.category.name}</span>{/if}
	</a>
	<div class="resource-card-body">
		<h3 class="resource-card-title"><a href={card.href}>{card.title}</a></h3>
		{#if card.summary}<p class="resource-card-summary">{card.summary}</p>{/if}
		<div class="resource-card-meta">
			<span>{card.date}</span>
			<span>{t('unit_downloads', { count: card.downloads })}</span>
			{#if card.version}<span>{card.version}</span>{/if}
			{#if card.size}<span>{card.size}</span>{/if}
		</div>
		{#if card.platforms.length > 0}
			<div class="resource-card-platforms">
				{#each card.platforms.slice(0, 4) as platform (platform)}
					<span>{platform}</span>
				{/each}
			</div>
		{/if}
	</div>
</article>
