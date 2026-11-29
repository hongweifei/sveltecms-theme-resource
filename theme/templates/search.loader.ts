import type { TemplateLoaderFn } from "#lib/cms/types/theme.ts";
import { translatorFor } from "../lib/i18n";
import { loadCards } from "../lib/load";
import { readSettings } from "../lib/settings";
import type { ResourceCard } from "../lib/cards";

export interface SearchData {
  query: string;
  cards: ResourceCard[];
  total: number;
  pageMeta: { title: string; description: string; canonical: string };
}

export const loader: TemplateLoaderFn<SearchData> = async (ctx) => {
  const t = translatorFor(ctx.locale);
  const settings = readSettings(ctx.settings);
  const query = (ctx.query.get("q") ?? "").trim();
  const page = Math.max(1, Number(ctx.query.get("page") ?? 1) || 1);
  const result = query
    ? await ctx.cms.content.query("resource", {
        page,
        limit: settings.perPage,
        search: query,
        sort: "-date",
      })
    : { data: [], meta: { total: 0 } };
  const hrefOf = (record: Record<string, unknown>) =>
    ctx.urlFor(`/resource/${String(record.slug ?? record.id)}`);
  const { cards } = await loadCards(ctx.cms, result.data, ctx.locale, hrefOf);
  return {
    query,
    cards,
    total: result.meta.total,
    pageMeta: {
      title: query ? t("meta_search", { query }) : t("search_title"),
      description: settings.siteDescription,
      canonical: ctx.origin ? `${ctx.origin}${ctx.pathname}` : ctx.pathname,
    },
  };
};
