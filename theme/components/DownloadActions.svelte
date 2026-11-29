<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { getCsrfToken } from '#lib/common/utils/csrf.ts';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';

	let {
		resourceId,
		hasFile,
		externalUrl,
		themeLabels = {} as ThemeLabels
	}: {
		resourceId: string;
		hasFile: boolean;
		externalUrl: string;
		themeLabels?: ThemeLabels;
	} = $props();

	const t = $derived(createTranslator(themeLabels));

	let stats = $state({
		downloads: 0,
		views: 0,
		likes: 0,
		favorites: 0,
		liked: false,
		favorited: false,
		canDownload: false
	});
	let ready = $state(false);
	let message = $state('');

	const api = `/api/v1/plugin/resource`;

	async function load() {
		try {
			const response = await fetch(`${api}/stats?resourceId=${encodeURIComponent(resourceId)}`, {
				headers: { accept: 'application/json' }
			});
			if (response.ok) stats = await response.json();
		} catch {
			/* 统计失败不影响下载按钮 */
		} finally {
			ready = true;
		}
	}

	async function post(path: string) {
		const response = await fetch(`${api}/${path}`, {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'x-csrf-token': getCsrfToken()
			},
			body: JSON.stringify({ resourceId })
		});
		if (!response.ok) {
			message = response.status === 401 ? t('action_login_required') : t('action_failed');
			return null;
		}
		return response.json();
	}

	async function toggleLike() {
		const result = await post('like');
		if (!result) return;
		stats.liked = Boolean(result.liked);
		stats.likes = Number(result.likes ?? stats.likes);
	}

	async function toggleFavorite() {
		const result = await post('favorite');
		if (!result) return;
		stats.favorited = Boolean(result.favorited);
		stats.favorites = Number(result.favorites ?? stats.favorites);
	}

	onMount(() => {
		void load();
		void fetch(`${api}/view`, {
			method: 'POST',
			headers: { 'content-type': 'application/json', 'x-csrf-token': getCsrfToken() },
			body: JSON.stringify({ resourceId })
		}).catch(() => {});
	});
</script>

<div class="download-panel">
	<div class="download-main">
		{#if !ready}
			<span class="download-pending">{t('action_loading')}</span>
		{:else if stats.canDownload}
			{#if hasFile}
				<a
					class="button button-primary"
					href={`${api}/download?resourceId=${encodeURIComponent(resourceId)}`}
				>
					{t('action_download')}
				</a>
			{/if}
			{#if externalUrl}
				<a class="button button-ghost" href={externalUrl} target="_blank" rel="noreferrer">
					{t('action_external')}
				</a>
			{/if}
			{#if !hasFile && !externalUrl}
				<span class="download-pending">{t('detail_no_file')}</span>
			{/if}
		{:else}
			<a
				class="button button-primary"
				href={`/login?redirect=${encodeURIComponent(page.url.pathname)}`}
			>
				{t('action_login_to_download')}
			</a>
			<span class="download-hint">{t('action_login_hint')}</span>
		{/if}
	</div>
	<div class="download-stats">
		<button type="button" class:active={stats.liked} onclick={toggleLike}>
			{stats.liked ? t('action_liked') : t('action_like')} <strong>{stats.likes}</strong>
		</button>
		<button type="button" class:active={stats.favorited} onclick={toggleFavorite}>
			{stats.favorited ? t('action_favorited') : t('action_favorite')}
			<strong>{stats.favorites}</strong>
		</button>
		<span>{t('unit_downloads', { count: stats.downloads })}</span>
		<span>{t('unit_views', { count: stats.views })}</span>
	</div>
	{#if message}<p class="download-message">{message}</p>{/if}
</div>
