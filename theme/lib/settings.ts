export interface ResourceSettings {
  siteName: string;
  siteDescription: string;
  heroTitle: string;
  heroText: string;
  accent: string;
  perPage: number;
  footerText: string;
}

const DEFAULTS: ResourceSettings = {
  siteName: "资源分享",
  siteDescription: "整理与分享值得收藏的资源",
  heroTitle: "发现好资源",
  heroText: "软件、素材、文档与工具，按分类整理，登录后即可下载。",
  accent: "#e8663d",
  perPage: 18,
  footerText: "",
};

function text(value: unknown, fallback: string): string {
  const s = String(value ?? "").trim();
  return s || fallback;
}

/** 主题设置唯一读取入口：默认值与后台 schema 对齐。 */
export function readSettings(
  raw: Record<string, unknown> | undefined,
): ResourceSettings {
  const input = raw ?? {};
  const perPage = Number(input.perPage ?? DEFAULTS.perPage);
  return {
    siteName: text(input.siteName, DEFAULTS.siteName),
    siteDescription: text(input.siteDescription, DEFAULTS.siteDescription),
    heroTitle: text(input.heroTitle, DEFAULTS.heroTitle),
    heroText: text(input.heroText, DEFAULTS.heroText),
    accent: text(input.accent, DEFAULTS.accent),
    perPage:
      Number.isFinite(perPage) && perPage > 0
        ? Math.min(60, perPage)
        : DEFAULTS.perPage,
    footerText: text(input.footerText, DEFAULTS.footerText),
  };
}

export const DEFAULT_SETTINGS = DEFAULTS;
