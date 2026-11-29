import { localizedPath } from "#lib/cms/utils/localized-url.ts";
import { getLocale } from "#lib/paraglide/runtime.js";

/** 模板内的站内链接：按当前语言补前缀，爬虫从英文页点下去仍停在英文页。 */
export function link(href: string): string {
  return localizedPath(href, getLocale());
}
