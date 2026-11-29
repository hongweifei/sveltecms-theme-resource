import type { TemplateLoaderFn } from "#lib/cms/types/theme.ts";
import { NotFoundError } from "#lib/common/errors.ts";
import { loadCards } from "../lib/load";
import { dateDisplay, mediaUrl, parsePlatforms, textOf } from "../lib/cards";
import { readSettings } from "../lib/settings";
import type { ResourceCard } from "../lib/cards";

export interface DetailData {
  resource: ResourceCard & {
    content: string;
    platforms: string[];
    license: string;
    hasFile: boolean;
    hasExternal: boolean;
    externalUrl: string;
  };
  related: ResourceCard[];
  pageMeta: { title: string; description: string; canonical: string };
}

export const loader: TemplateLoaderFn<DetailData> = async (ctx) => {
  if (ctx.params.collection !== "resource") {
    throw new NotFoundError(`非资源详情路径：${ctx.params.collection}`);
  }
  const settings = readSettings(ctx.settings);
  const slug = ctx.params.slug ?? "";
  const record = await ctx.cms.content.findBySlug("resource", slug);
  if (!record) throw new NotFoundError(`资源不存在：${slug}`);

  const [terms, relatedPage] = await Promise.all([
    ctx.cms.getTerms("resource", String(record.id)),
    ctx.cms.content.query("resource", {
      filter: { id: { $ne: record.id } },
      limit: 4,
      sort: "-date",
    }),
  ]);
  const vocabularies = await ctx.cms.taxonomy.listVocabularies();
  const vocabNames = new Map(
    vocabularies.map((vocab) => [vocab.id, vocab.name]),
  );
  const hrefOf = (item: Record<string, unknown>) =>
    ctx.urlFor(`/resource/${String(item.slug ?? item.id)}`);
  const { cards: related } = await loadCards(
    ctx.cms,
    relatedPage.data,
    ctx.locale,
    hrefOf,
  );
  const date = dateDisplay(record.date, ctx.locale);
  const categoryTerm = terms.find(
    (term) => vocabNames.get(term.taxonomyId) === "resource_category",
  );
  const tags = terms
    .filter((term) => vocabNames.get(term.taxonomyId) === "resource_tag")
    .map((term) => ({ name: term.name || term.slug, slug: term.slug }));
  const externalUrl = textOf(record, "externalUrl");
  const file = textOf(record, "file");

  return {
    resource: {
      id: String(record.id ?? ""),
      title: textOf(record, "title") || slug,
      href: ctx.urlFor(`/resource/${String(record.slug ?? record.id)}`),
      summary: textOf(record, "summary"),
      cover: mediaUrl(record.cover),
      date: date.display,
      dateIso: date.iso,
      version: textOf(record, "version"),
      size: textOf(record, "size"),
      platforms: parsePlatforms(record.platform),
      downloads: Number(record.downloadCount ?? 0),
      views: Number(record.viewCount ?? 0),
      likes: Number(record.likeCount ?? 0),
      favorites: Number(record.favoriteCount ?? 0),
      category: categoryTerm
        ? { name: categoryTerm.name, slug: categoryTerm.slug }
        : null,
      tags,
      content: textOf(record, "content"),
      license: textOf(record, "license"),
      hasFile: Boolean(file),
      hasExternal: Boolean(externalUrl),
      externalUrl,
    },
    related,
    pageMeta: {
      title: textOf(record, "title") || slug,
      description: textOf(record, "summary") || settings.siteDescription,
      canonical: ctx.origin ? `${ctx.origin}${ctx.pathname}` : ctx.pathname,
    },
  };
};
