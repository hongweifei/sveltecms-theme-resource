export interface ResourceSettings {
	siteName: string;
	siteDescription: string;
	heroTitle: string;
	heroText: string;
	accent: string;
	perPage: number;
	footerText: string;
	/**
	 * 资源列表页与搜索页的路径。
	 *
	 * 默认 `/resource` 与 `/search` 适合「整站就是这个主题」的独立站点。当资源
	 * 主题只是按路径分配给一部分页面（例如博客里的 /resource），根级的 /search
	 * 会与站点自己的搜索页抢同一个 URL——分配规则按路径匹配，两个主题都声明
	 * `/search` 时只有一个能命中，另一个页面就 404。把这里改成 `/resource/search`
	 * 之类的前缀路径，即可与既有站点共存。
	 */
	listPath: string;
	searchPath: string;
}

const DEFAULTS: ResourceSettings = {
	siteName: '资源分享',
	siteDescription: '整理与分享值得收藏的资源',
	heroTitle: '发现好资源',
	heroText: '软件、素材、文档与工具，按分类整理，登录后即可下载。',
	accent: '#e8663d',
	perPage: 18,
	footerText: '',
	listPath: '/resource',
	searchPath: '/search'
};

function text(value: unknown, fallback: string): string {
	const s = String(value ?? '').trim();
	return s || fallback;
}

/**
 * 站点内路径归一：补前导斜杠、去掉尾随斜杠，空值回退默认。
 * 值是站长填写的设置项，脏值（缺斜杠、多个斜杠）不该让页面 404。
 */
function pathOf(value: unknown, fallback: string): string {
	const raw = text(value, fallback).replace(/\/+$/, '');
	if (!raw) return fallback;
	const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
	return withLeading.replace(/\/{2,}/g, '/') || fallback;
}

/** 主题设置唯一读取入口：默认值与后台 schema 对齐。 */
export function readSettings(raw: Record<string, unknown> | undefined): ResourceSettings {
	const input = raw ?? {};
	const perPage = Number(input.perPage ?? DEFAULTS.perPage);
	return {
		siteName: text(input.siteName, DEFAULTS.siteName),
		siteDescription: text(input.siteDescription, DEFAULTS.siteDescription),
		heroTitle: text(input.heroTitle, DEFAULTS.heroTitle),
		heroText: text(input.heroText, DEFAULTS.heroText),
		accent: text(input.accent, DEFAULTS.accent),
		perPage: Number.isFinite(perPage) && perPage > 0 ? Math.min(60, perPage) : DEFAULTS.perPage,
		footerText: text(input.footerText, DEFAULTS.footerText),
		listPath: pathOf(input.listPath, DEFAULTS.listPath),
		searchPath: pathOf(input.searchPath, DEFAULTS.searchPath)
	};
}

export const DEFAULT_SETTINGS = DEFAULTS;
