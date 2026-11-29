import type { TaxonomyTerm } from "#lib/cms/types/theme.ts";

export interface ResourceCard {
  id: string;
  title: string;
  href: string;
  summary: string;
  cover: string;
  date: string;
  dateIso: string;
  version: string;
  size: string;
  platforms: string[];
  downloads: number;
  views: number;
  likes: number;
  favorites: number;
  category: { name: string; slug: string } | null;
  tags: { name: string; slug: string }[];
}

export interface TermRef {
  name: string;
  slug: string;
}

export function textOf(record: Record<string, unknown>, key: string): string {
  return String(record[key] ?? "").trim();
}

export function mediaUrl(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return String(obj.url ?? obj.src ?? obj.path ?? "");
  }
  return "";
}

export function parsePlatforms(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  const raw = String(value ?? "").trim();
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
    } catch {
      /* fall through */
    }
  }
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function dateDisplay(
  value: unknown,
  locale: string,
): { display: string; iso: string } {
  const raw = String(value ?? "").trim();
  if (!raw) return { display: "", iso: "" };
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return { display: raw, iso: raw };
  const tag = locale.startsWith("en") ? "en" : "zh-CN";
  return {
    display: new Intl.DateTimeFormat(tag, { dateStyle: "medium" }).format(date),
    iso: date.toISOString().slice(0, 10),
  };
}

export function termRef(term: TaxonomyTerm): TermRef {
  return { name: term.name || term.slug, slug: term.slug };
}

export function toCard(
  record: Record<string, unknown>,
  terms: TaxonomyTerm[],
  vocabNames: Map<string, string>,
  href: string,
  locale: string,
): ResourceCard {
  const date = dateDisplay(record.date, locale);
  const categoryTerm = terms.find(
    (term) => vocabNames.get(term.taxonomyId) === "resource_category",
  );
  const tags = terms
    .filter((term) => vocabNames.get(term.taxonomyId) === "resource_tag")
    .map(termRef);
  return {
    id: String(record.id ?? ""),
    title: textOf(record, "title") || String(record.slug ?? ""),
    href,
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
    category: categoryTerm ? termRef(categoryTerm) : null,
    tags,
  };
}
