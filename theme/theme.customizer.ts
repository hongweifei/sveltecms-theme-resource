import type { ThemeCustomizerConfig } from '#lib/cms/types/theme.ts';

/**
 * 定制器：把 settings 字段分面板暴露给站长实时预览。
 * fields 里的每一项必须是 theme.config.ts 中真实存在的字段 key——写错不会报错，
 * 只会在面板里消失，所以 theme.test.ts 专门断言了这一点。
 */
const customizer: ThemeCustomizerConfig = {
	panels: [
		{
			key: 'general',
			label: '站点',
			fields: ['siteName', 'siteDescription', 'footerText']
		},
		{ key: 'hero', label: '首页', fields: ['heroTitle', 'heroText'] },
		{ key: 'style', label: '样式', fields: ['accent', 'perPage'] },
		{ key: 'paths', label: '路径', fields: ['listPath', 'searchPath'] }
	]
};

export default customizer;
