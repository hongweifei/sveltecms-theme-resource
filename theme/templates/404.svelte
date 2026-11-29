<script lang="ts">
	import { link } from '../lib/links';
	import { createTranslator, type ThemeLabels } from '../lib/i18n';

	let { themeLabels = {} as ThemeLabels }: { themeLabels?: ThemeLabels } = $props();
	const t = $derived(createTranslator(themeLabels));
</script>

<section class="page-head">
	<p class="eyebrow">404</p>
	<h1>{t('notfound_title')}</h1>
	<p class="page-sub">{t('notfound_desc')}</p>
	<p><a class="button button-primary" href={link('/resource')}>{t('notfound_action')}</a></p>
</section>
