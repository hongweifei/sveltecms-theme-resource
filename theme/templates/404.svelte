<script lang="ts">
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';
	import { readSettings } from '../lib/settings';

	let {
		themeLabels = {} as ThemeLabels,
		settings = {} as Record<string, unknown>
	}: { themeLabels?: ThemeLabels; settings?: Record<string, unknown> } = $props();

	const t = $derived(createTranslator(themeLabels));
	const site = $derived(readSettings(settings));
</script>

<section class="page-head">
	<p class="eyebrow">404</p>
	<h1>{t('notfound_title')}</h1>
	<p class="page-sub">{t('notfound_desc')}</p>
	<p><a class="button button-primary" href={link(site.listPath)}>{t('notfound_action')}</a></p>
</section>
