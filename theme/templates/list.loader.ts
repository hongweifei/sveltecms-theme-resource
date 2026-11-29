import type { TemplateLoaderFn } from "#lib/cms/types/theme.ts";
import { NotFoundError } from "#lib/common/errors.ts";
import { translatorFor } from "../lib/i18n";
import { loadCards } from "../lib/load";
import { readSettings } from "../lib/settings";
import type { ResourceCard } from "../lib/cards";

export interface ListData {
  title: string;
  active: "all" | "category" | "tag";
  activeName: string;
  categorySlug: string;
  tagSlug: string;
  query: string;
  sort: string;
  cards: ResourceCard[];
  categories: { name: string; slug: string }[];
  tags: { name: string; slug: string }[];
  pagination: { page: number; totalPages: number; total: number; base: string };
  pageMeta: { title: string; description: string; canonical: string };
}

function pageOf(value: string | null): number {
  const page = Number(value ?? 1);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export const loader: TemplateLoaderFn<ListData> = async (ctx) => {
  if (ctx.params.collection !== "resource") {
    throw new NotFoundError(`非资源列表路径：${ctx.params.collection}`);
  }
  const t = translatorFor(ctx.locale);
  const settings = readSettings(ctx.settings);
  const categorySlug = ctx.query.get("category") ?? "";
  const tagSlug = ctx.query.get("tag") ?? "";
  const query = (ctx.query.get("q") ?? "").trim();
  const sortParam = ctx.query.get("sort") ?? "latest";
  const sort =
    sortParam === "downloads"
      ? "-downloadCount"
      : sortParam === "likes"
        ? "-likeCount"
        : "-date";
  const page = pageOf(ctx.query.get("page"));

  const [categories, tags] = await Promise.all([
    ctx.cms.taxonomy.listTerms("resource_category"),
    ctx.cms.taxonomy.listTerms("resource_tag"),
  ]);

  let ids: string[] | null = null;
  if (categorySlug) {
    const rows = await ctx.cms.getRecordsByTerm(
      "resource_category",
      categorySlug,
      { limit: 1000 },
    );
    ids = rows
      .filter((row) => row.collection === "resource")
      .map((row) => row.recordId);
    if (ids.length === 0) ids = [];
  } else if (tagSlug) {
    const rows = await ctx.cms.getRecordsByTerm("resource_tag", tagSlug, {
      limit: 1000,
    });
    ids = rows
      .filter((row) => row.collection === "resource")
      .map((row) => row.recordId);
    if (ids.length === 0) ids = [];
  }

  const filter: Record<string, unknown> = {};
  if (ids) filter.id = { $in: ids };
  const result =
    ids && ids.length === 0
      ? {
          data: [],
          meta: { total: 0, page, limit: settings.perPage, totalPages: 0 },
        }
      : await ctx.cms.content.query("resource", {
          page,
          limit: settings.perPage,
          sort,
          search: query || undefined,
          filter,
        });

  const hrefOf = (record: Record<string, unknown>) =>
    ctx.urlFor(`/resource/${String(record.slug ?? record.id)}`);
  const { cards } = await loadCards(ctx.cms, result.data, ctx.locale, hrefOf);
  const active = categorySlug ? "category" : tagSlug ? "tag" : "all";
  const activeName =
    categorySlug || tagSlug
      ? (categories
          .concat(tags)
          .find((term) => term.slug === (categorySlug || tagSlug))?.name ??
        categorySlug)
      : t("list_title");
  const total = result.meta.total;
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (categorySlug) params.set("category", categorySlug);
  if (tagSlug) params.set("tag", tagSlug);
  if (sortParam !== "latest") params.set("sort", sortParam);
  const base =
    ctx.urlFor("/resource") +
    (params.toString() ? `?${params.toString()}` : "");

  return {
    title: activeName,
    active,
    activeName,
    categorySlug,
    tagSlug,
    query,
    sort: sortParam,
    cards,
    categories: categories.map((term) => ({
      name: term.name,
      slug: term.slug,
    })),
    tags: tags.map((term) => ({ name: term.name, slug: term.slug })),
    pagination: {
      page,
      total,
      totalPages: Math.max(1, Math.ceil(total / settings.perPage)),
      base,
    },
    pageMeta: {
      title: activeName,
      description: settings.siteDescription,
      canonical: ctx.origin ? `${ctx.origin}${ctx.pathname}` : ctx.pathname,
    },
  };
};
