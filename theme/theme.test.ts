import { describe, it, expect } from 'vitest';
import config from './theme.config';
import customizer from './theme.customizer';

/**
 * 主题契约自检（改名、加设置项、加模板之后跑一次即可发现问题）。
 * 这些断言对应的都是「运行时不报错」的错法：目录名冲突会让主题注册不上却只在
 * 后台列一条失败；customizer 引用不存在的字段只会静默少一项；两种语言的 key
 * 不一致只会在某语言下出现空洞文案。所以宁可在里 fail-fast。
 */
describe('主题契约自检', () => {
	it('name 是 kebab-case，且不与内置主题 default 同名', () => {
		// 宿主按 config.name 决定落地目录名，且注册表拒收「目录名 ≠ name」；
		// kebab 与宿主 zip 安装的字符集校验同口径
		expect(config.name).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);
		expect(config.name).not.toBe('default');
		expect(config.version).toMatch(/^\d+\.\d+\.\d+/);
	});

	it('layouts 非空，defaultLayout 与模板声明的 layout 都真实存在', () => {
		const layoutNames = Object.keys(config.layouts);
		expect(layoutNames.length).toBeGreaterThan(0);
		expect(layoutNames).toContain(config.defaultLayout);
		for (const t of config.templates) {
			if (t.layout) expect(layoutNames, `模板 ${t.type} 的 layout`).toContain(t.layout);
		}
	});

	it('templates 的 type 唯一，且至少覆盖 home / 404', () => {
		const types = config.templates.map((t) => t.type);
		expect(new Set(types).size).toBe(types.length);
		expect(types).toContain('home');
		expect(types).toContain('404');
	});

	it('每个模板都声明唯一 id', () => {
		const ids = config.templates.map((t) => t.id);
		expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('主题依赖资源插件', () => {
		expect(config.requires?.plugins).toContain('resource');
	});

	it('settings 字段 key 跨分组唯一', () => {
		const keys = (config.settings ?? []).flatMap((s) => s.fields.map((f) => f.key));
		expect(new Set(keys).size).toBe(keys.length);
	});

	it('customizer 引用的每个字段都真实存在于 settings', () => {
		const known = (config.settings ?? []).flatMap((s) => s.fields.map((f) => f.key));
		for (const panel of customizer.panels) {
			for (const field of panel.fields) {
				// vitest 没有 chai 的 .has 链式断言；用 toContain 才会在失败时报出字段名
				expect(known, `定制器面板 ${panel.key} 引用了不存在的字段`).toContain(field);
			}
		}
		expect(new Set(customizer.panels.map((p) => p.key)).size).toBe(customizer.panels.length);
	});

	it('各语言 locale 都 default 导出扁平 map，且 key 集合一致', async () => {
		const locales = config.locales ?? {};
		expect(Object.keys(locales).length).toBeGreaterThan(0);
		const keysets = new Map<string, string[]>();
		for (const [lang, load] of Object.entries(locales)) {
			const mod = await load();
			expect(mod.default, `${lang} 必须 default 导出`).toBeTypeOf('object');
			keysets.set(lang, Object.keys(mod.default).sort());
		}
		const [first, ...rest] = [...keysets.values()];
		for (const keys of rest) expect(keys).toEqual(first);
	});
});

describe('主题设置的多语言', () => {
	/** 主题声明的全部设置项 */
	const fields = config.settings.flatMap((section) => section.fields);

	/** 需要按语言取值的文案项；未开启 i18n 的项只有一份值 */
	const TEXT_KEYS = ['siteName', 'siteDescription', 'footerText', 'heroTitle', 'heroText'];

	it('文案类设置项都标记了 i18n，否则英文站点会显示中文默认值', () => {
		for (const key of TEXT_KEYS) {
			const field = fields.find((f) => f.key === key);
			expect(field, `设置项 ${key} 存在`).toBeDefined();
			expect(field?.i18n, `设置项 ${key} 应标记 i18n`).toBe(true);
		}
	});

	it('标记了 i18n 的设置项，默认值覆盖主题支持的每种语言', () => {
		const themeLocales = Object.keys(config.locales ?? {});
		expect(themeLocales.length).toBeGreaterThan(0);
		for (const field of fields.filter((f) => f.i18n)) {
			const value = field.default;
			expect(typeof value, `${field.key} 的默认值应是按语言的对象`).toBe('object');
			expect(value).not.toBeNull();
			for (const locale of themeLocales) {
				expect(
					Object.prototype.hasOwnProperty.call(value, locale),
					`${field.key} 缺少 ${locale} 的默认值`
				).toBe(true);
			}
		}
	});
});
