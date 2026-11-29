import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS, readSettings } from './settings';

/**
 * 路径设置的契约：资源主题可以独占整站，也可以只覆盖一个路径前缀。
 * 后者要求 listPath / searchPath 可配——否则资源主题的 /search 会与站点
 * 自己的搜索页抢同一个 URL（多主题按路径分配时只有一个能命中）。
 */
describe('主题设置：路径', () => {
	it('默认值与独立站点形态一致', () => {
		expect(DEFAULT_SETTINGS.listPath).toBe('/resource');
		// 搜索默认落到列表页（?q=），不占根级 /search
		expect(DEFAULT_SETTINGS.searchPath).toBe('/resource');
	});

	it('缺省时回退默认路径', () => {
		const s = readSettings({});
		expect(s.listPath).toBe('/resource');
		expect(s.searchPath).toBe('/resource');
	});

	it('接受前缀形态，覆盖共存部署', () => {
		const s = readSettings({ listPath: '/resource', searchPath: '/resource/search' });
		expect(s.listPath).toBe('/resource');
		expect(s.searchPath).toBe('/resource/search');
	});

	it('归一脏值：补前导斜杠、去掉尾随与重复斜杠', () => {
		expect(readSettings({ listPath: 'resource' }).listPath).toBe('/resource');
		expect(readSettings({ listPath: '/resource/' }).listPath).toBe('/resource');
		expect(readSettings({ searchPath: '//resource//search/' }).searchPath).toBe('/resource/search');
	});

	it('空白值回退默认，不产生空路径', () => {
		expect(readSettings({ listPath: '   ' }).listPath).toBe('/resource');
		expect(readSettings({ searchPath: '' }).searchPath).toBe('/resource');
	});
});
