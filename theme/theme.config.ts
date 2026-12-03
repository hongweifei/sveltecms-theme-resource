import type {
	ThemeConfig,
	ThemeSettingSection,
	ThemeTemplateDeclaration
} from '#lib/cms/types/theme.ts';
import DefaultLayout from './layouts/default.svelte';
import HomeTemplate from './templates/home.svelte';
import { loader as homeLoader, type HomeData } from './templates/home.loader';
import ListTemplate from './templates/list.svelte';
import { loader as listLoader, type ListData } from './templates/list.loader';
import DetailTemplate from './templates/detail.svelte';
import { loader as detailLoader, type DetailData } from './templates/detail.loader';
import TaxonomyTemplate from './templates/taxonomy.svelte';
import { loader as taxonomyLoader, type TaxonomyData } from './templates/taxonomy.loader';
import SearchTemplate from './templates/search.svelte';
import { loader as searchLoader, type SearchData } from './templates/search.loader';
import NotFoundTemplate from './templates/404.svelte';
import customizer from './theme.customizer';

/**
 * 模板声明逐条标注 ThemeTemplateDeclaration<XxxData>。
 * 这是开关而不是糖：省略标注时 TS 要同时从 component（props 逆变位）与 loader
 * （返回值协变位）推断 Data，两处冲突即退回泛型默认值 any，loader 与组件之间的
 * 约束整体消失且不报错。检查器必须是 svelte-check（pnpm check）。
 */
const home: ThemeTemplateDeclaration<HomeData> = {
	id: 'resource-home',
	type: 'home',
	label: '资源首页',
	component: HomeTemplate,
	loader: homeLoader,
	match: { pattern: '/', priority: 100 }
};

/**
 * 列表页：`match` 决定 URL 形态与优先级——同 type 的候选按 priority 逐条尝试，
 * loader 抛 NotFoundError 即「拒单」，路由器继续下一候选（最终落 404 模板）。
 * `/[collection]` 是框架的集合占位写法，loader 里再校验 collection === 'resource'。
 */
const list: ThemeTemplateDeclaration<ListData> = {
	id: 'resource-list',
	type: 'list',
	label: '资源列表',
	component: ListTemplate,
	loader: listLoader,
	match: { pattern: '/[collection]', priority: 90 }
};

const detail: ThemeTemplateDeclaration<DetailData> = {
	id: 'resource-detail',
	type: 'detail',
	label: '资源详情',
	component: DetailTemplate,
	loader: detailLoader,
	match: { pattern: '/[collection]/[slug]', priority: 88 }
};

const taxonomy: ThemeTemplateDeclaration<TaxonomyData> = {
	id: 'resource-taxonomy',
	type: 'taxonomy',
	label: '资源分类与标签',
	component: TaxonomyTemplate,
	loader: taxonomyLoader
};

/**
 * 搜索页默认挂在 `/search`，与「资源主题独占整站」的常见形态一致。
 * 搜索路径可在设置里改（`searchPath`），以便与同一站点上的其他主题共存；
 * 但模板的 match 是静态声明，读不到站点设置，故这里仍是 `/search`。
 * 走前缀形态时（如 `/resource/search`），该模板不参与匹配，由 list 模板
 * 按 `/resource` 前缀承接，搜索词经 `?q=` 传递。
 */
const search: ThemeTemplateDeclaration<SearchData> = {
	id: 'resource-search',
	type: 'search',
	label: '资源搜索',
	component: SearchTemplate,
	loader: searchLoader,
	match: { pattern: '/search', priority: 89 }
};

/** 404 无 loader：全部候选拒单后由路由器兜底渲染，并输出真实 404 状态码 */
const notFound: ThemeTemplateDeclaration = {
	id: 'resource-404',
	type: '404',
	label: '404 页面',
	component: NotFoundTemplate
};

/**
 * 导出形态是模板契约的一部分（ensure-host / package / npm-pkg 三个脚本都锚定
 * `export default {` 字面量来读 name 与 version）。改成先赋给常量再导出会让
 * 宿主装配期读不到主题名，pnpm dev / CI 直接失败——所以这里保持字面量导出。
 */
/**
 * 站长设置：分组 → 字段。
 *
 * 声明为 `ThemeSettingSection[]` 而不是交给 `satisfies` 推断：`i18n: true` 在
 * 字面量推断下会收窄成 `true`，与未标记 i18n 的字段并成互斥联合，赋值报错。
 * 显式类型让「有 i18n」与「无 i18n」的字段共处一个数组。
 */
const settings: ThemeSettingSection[] = [
	{
		key: 'general',
		label: '站点',
		fields: [
			{
				key: 'siteName',
				type: 'text',
				label: '站点名称',
				i18n: true,
				default: { 'zh-CN': '资源分享', en: 'Resource Hub' }
			},
			{
				key: 'siteDescription',
				type: 'textarea',
				label: '站点描述',
				i18n: true,
				default: {
					'zh-CN': '整理与分享值得收藏的资源',
					en: 'A curated collection of useful resources'
				}
			},
			{
				key: 'footerText',
				type: 'text',
				label: '页脚补充文案',
				i18n: true,
				default: { 'zh-CN': '', en: '' }
			}
		]
	},
	{
		key: 'hero',
		label: '首页',
		fields: [
			{
				key: 'heroTitle',
				type: 'text',
				label: '首页标题',
				i18n: true,
				default: { 'zh-CN': '发现好资源', en: 'Discover good resources' }
			},
			{
				key: 'heroText',
				type: 'textarea',
				label: '首页说明',
				i18n: true,
				default: {
					'zh-CN': '软件、素材、文档与工具，按分类整理，登录后即可下载。',
					en: 'Software, assets, documents and tools, organized by category. Sign in to download.'
				}
			}
		]
	},
	{
		key: 'style',
		label: '样式',
		fields: [
			{ key: 'accent', type: 'color', label: '强调色', default: '#e8663d' },
			{ key: 'perPage', type: 'number', label: '每页资源数', default: 18 }
		]
	},
	{
		/**
		 * 路径：独占整站时保持默认；作为站点的一部分（按路径分配主题）时，
		 * 把 searchPath 改到资源前缀下，避免与站点自己的 /search 抢同一 URL。
		 */
		key: 'paths',
		label: '路径',
		fields: [
			{
				key: 'listPath',
				type: 'text',
				label: '资源列表路径',
				default: '/resource'
			},
			{
				key: 'searchPath',
				type: 'text',
				// 默认指向列表页（搜索 = 列表页 + ?q=），不会与站点自己的搜索页
				// 抢根级 URL；独占整站且想用独立搜索页时改成 /search
				label: '资源搜索路径（默认同列表页，搜索以 ?q= 呈现）',
				default: '/resource'
			}
		]
	}
];

export default {
	name: 'resource',
	label: '资源分享',
	version: '0.1.0',
	description: '资源列表、分类筛选、详情下载与评论的响应式主题',
	author: 'SvelteCMS',

	layouts: { default: DefaultLayout },
	defaultLayout: 'default',
	templates: [home, list, detail, taxonomy, search, notFound],

	/**
	 */
	settings,

	customizer,

	/**
	 * 前台文案（themeLabels 注入布局与模板）。
	 * 必须 `export default` 一个扁平 map——类型已收紧为 Promise<{ default: ... }>。
	 */
	locales: {
		'zh-CN': () => import('./locales/zh-CN'),
		en: () => import('./locales/en')
	},

	/**
	 * 依赖声明：plugins 要求插件已启用。缺依赖时主题不可激活、不可分配、
	 * 渲染期转 503，后台主题页列出依赖状态。
	 */
	requires: { plugins: ['resource'] }
} satisfies ThemeConfig;
