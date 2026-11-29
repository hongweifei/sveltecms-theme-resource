import zhCN from "../locales/zh-CN";
import en from "../locales/en";

/**
 * 主题 i18n 的取词层。
 *
 * 数据流：`theme.config.ts` 的 `locales` 注册语言包 → 宿主按当前请求 locale 选中
 * 一份词条（`template-router.ts` 的 loadThemeLabels）→ 以 `themeLabels` 注入布局与
 * 模板 props。模板因此不碰 locale 解析，只经这里取词。
 *
 * 约定：
 * - 词条以 `zh-CN.ts` 为唯一真源（`ThemeLabelKey` 由它推导），新增键先加中文；
 * - 缺键、空串都逐层回退（themeLabels → 基准语言），界面不会出现裸键名或空白；
 * - `{name}` 占位符由这里插值。
 */

export type ThemeLabelKey = keyof typeof zhCN;
export type ThemeLabelParams = Record<string, string | number>;
export type Translator = (
  key: ThemeLabelKey,
  params?: ThemeLabelParams,
) => string;

/** 宿主注入的 themeLabels 是「键 → 文案」的扁平字典 */
export type ThemeLabels = Record<string, string>;

const DICTIONARIES: Record<"zh-CN" | "en", Record<string, string>> = {
  "zh-CN": zhCN,
  en,
};

/**
 * 站点 locale → 主题语言包。
 * 宿主传的是站点 locale（`zh` / `en` / `en-US` …），语言包按语言前缀落盘；
 * 尚未提供语言包的语言（如 ja）回退基准语言，避免整站文案空白。
 */
export function themeLocaleOf(locale?: string): "zh-CN" | "en" {
  return (locale ?? "").toLowerCase().startsWith("en") ? "en" : "zh-CN";
}

/** 缺键与空串都按「未翻译」处理，交给下一层兜底 */
function lookup(
  dictionary: Record<string, string> | null | undefined,
  key: string,
): string | undefined {
  const value = dictionary?.[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

function interpolate(template: string, params?: ThemeLabelParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name)
      ? String(params[name])
      : whole,
  );
}

/**
 * 创建取词函数。
 * `labels` 传宿主给的 themeLabels，`locale` 用于选基准语言包——渲染层通常只传
 * labels（宿主已按 locale 选好），loader 侧只传 locale（那时还没有 themeLabels）。
 * 两者都给时以 labels 为准，`locale` 只决定缺键时的兜底语言。
 */
export function createTranslator(
  labels?: ThemeLabels | null,
  locale?: string,
): Translator {
  const base = DICTIONARIES[themeLocaleOf(locale)];
  return (key, params) => {
    const text = lookup(labels, key as string) ?? lookup(base, key as string);
    if (text !== undefined) return interpolate(text, params);
    // 基准语言包已覆盖全部键，走到这里说明新增了未落盘的键：返回键名便于定位
    return key as string;
  };
}

/** loader 侧取词：按请求 locale 选语言包（loader 拿不到渲染层的 themeLabels） */
export function translatorFor(locale?: string): Translator {
  return createTranslator(undefined, locale);
}
