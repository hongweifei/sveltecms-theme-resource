import type { TemplateLoaderFn } from "#lib/cms/types/theme.ts";
import { loadCards } from "../lib/load";
import { readSettings } from "../lib/settings";
import type { ResourceCard } from "../lib/cards";

export interface HomeData {
  heroTitle: string;
  heroText: string;
  total: number;
  downloads: number;
  views: number;
  featured: ResourceCard[];
  latest: ResourceCard[];
  categories: { name: string; slug: string }[];
  pageMeta: { title: string; description: string; canonical: string };
}

export const loader: TemplateLoaderFn<HomeData> = async (ctx) => {
  const settings = readSettings(ctx.settings);
  const [latestPage, featuredPage, allPage, categoryTerms] = await Promise.all([
    ctx.cms.content.query("resource", { limit: 8, sort: "-date" }),
    ctx.cms.content.query("resource", {
      filter: { featured: true },
      limit: 6,
      sort: "-date",
    }),
    ctx.cms.content.query("resource", { limit: 1000 }),
    ctx.cms.taxonomy.listTerms("resource_category"),
  ]);

  const hrefOf = (record: Record<string, unknown>) =>
    ctx.urlFor(`/resource/${String(record.slug ?? record.id)}`);
  const [latest, featured, all] = await Promise.all([
    loadCards(ctx.cms, latestPage.data, ctx.locale, hrefOf),
    loadCards(ctx.cms, featuredPage.data, ctx.locale, hrefOf),
    loadCards(ctx.cms, allPage.data, ctx.locale, hrefOf),
  ]);
  const downloads = all.cards.reduce((sum, card) => sum + card.downloads, 0);
  const views = all.cards.reduce((sum, card) => sum + card.views, 0);
  return {
    heroTitle: settings.heroTitle,
    heroText: settings.heroText,
    total: latestPage.meta.total,
    downloads,
    views,
    featured:
      featured.cards.length > 0 ? featured.cards : latest.cards.slice(0, 4),
    latest: latest.cards,
    categories: categoryTerms.map((term) => ({
      name: term.name,
      slug: term.slug,
    })),
    pageMeta: {
      title: settings.siteName,
      description: settings.siteDescription,
      canonical: ctx.origin ? `${ctx.origin}${ctx.pathname}` : ctx.pathname,
    },
  };
};
