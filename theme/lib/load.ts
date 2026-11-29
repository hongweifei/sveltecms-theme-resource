import type { TaxonomyTerm, TemplateCMSAPI } from "#lib/cms/types/theme.ts";
import { toCard, type ResourceCard } from "./cards";

export interface LoadedCards {
  cards: ResourceCard[];
  termsById: Record<string, TaxonomyTerm[]>;
}

/** 一次取回本批资源的词条，避免列表 N+1；词汇表 id → name 用于分类/标签区分。 */
export async function loadCards(
  cms: TemplateCMSAPI,
  records: Record<string, unknown>[],
  locale: string,
  hrefOf: (record: Record<string, unknown>) => string,
): Promise<LoadedCards> {
  const ids = records.map((record) => String(record.id ?? "")).filter(Boolean);
  if (ids.length === 0) return { cards: [], termsById: {} };
  const vocabularies = await cms.taxonomy.listVocabularies();
  const vocabNames = new Map(
    vocabularies.map((vocab) => [vocab.id, vocab.name]),
  );
  const termsById = await cms.getTermsForRecords("resource", ids);
  return {
    cards: records.map((record) => {
      const id = String(record.id ?? "");
      return toCard(
        record,
        termsById[id] ?? [],
        vocabNames,
        hrefOf(record),
        locale,
      );
    }),
    termsById,
  };
}
