import type { TemplateLoaderFn } from "#lib/cms/types/theme.ts";
import { NotFoundError } from "#lib/common/errors.ts";
import { translatorFor } from "../lib/i18n";
import { loadCards } from "../lib/load";
import { readSettings } from "../lib/settings";
import type { ResourceCard } from "../lib/cards";

export interface TaxonomyData {
  title: string;
  subtitle: string;
  vocabulary: string;
  term: { name: string; slug: string } | null;
  terms: { name: string; slug: string; count?: number }[];
  cards: ResourceCard[];
  pagination: { page: number; totalPages: number; total: number };
  pageMeta: { title: string; description: string; canonical: string };
}

export const loader: TemplateLoaderFn<TaxonomyData> = async (ctx) => {
  const archive = ctx.taxonomy;
  if (!archive) throw new NotFoundError("分类归档不存在");
  const t = translatorFor(ctx.locale);
  const settings = readSettings(ctx.settings);
  const entries = archive.entries.filter(
    (entry) => entry.collection === "resource",
  );
  const hrefOf = (record: Record<string, unknown>) =>
    ctx.urlFor(`/resource/${String(record.slug ?? record.id)}`);
  const { cards } = await loadCards(
    ctx.cms,
    entries.map((entry) => entry.record),
    ctx.locale,
    hrefOf,
  );
  const term = archive.term
    ? { name: archive.term.name, slug: archive.term.slug }
    : null;
  const isTag = archive.vocabulary.name === "resource_tag";
  const indexTitle = isTag ? t("tag_index_title") : t("category_index_title");
  const indexSub = isTag ? t("tag_index_sub") : t("category_index_sub");
  const title = archive.term?.name || indexTitle;
  return {
    title,
    subtitle: archive.term
      ? t("count_resources", { count: archive.total })
      : indexSub,
    vocabulary: archive.vocabulary.name,
    term,
    terms: archive.terms.map((item) => ({
      name: item.name,
      slug: item.slug,
      count: item.usageCount,
    })),
    cards,
    pagination: {
      page: archive.page,
      totalPages: archive.totalPages,
      total: archive.total,
    },
    pageMeta: {
      title,
      description: archive.term
        ? t(isTag ? "meta_tag_desc" : "meta_category_desc", {
            site: settings.siteName,
            name: title,
          })
        : settings.siteDescription,
      canonical: ctx.origin ? `${ctx.origin}${ctx.pathname}` : ctx.pathname,
    },
  };
};
