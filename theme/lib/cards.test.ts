import { describe, expect, it } from "vitest";
import type { TaxonomyTerm } from "#lib/cms/types/theme.ts";
import { dateDisplay, parsePlatforms, toCard } from "./cards";

const vocab = new Map([
  ["v1", "resource_category"],
  ["v2", "resource_tag"],
]);
const terms = [
  {
    id: "t1",
    taxonomyId: "v1",
    name: "设计素材",
    slug: "design",
    usageCount: 0,
  },
  { id: "t2", taxonomyId: "v2", name: "字体", slug: "font", usageCount: 0 },
] as unknown as TaxonomyTerm[];

describe("资源卡片投影", () => {
  it("平台字段兼容数组、JSON 与逗号分隔", () => {
    expect(parsePlatforms(["Windows", "Linux"])).toEqual(["Windows", "Linux"]);
    expect(parsePlatforms('["Windows","macOS"]')).toEqual(["Windows", "macOS"]);
    expect(parsePlatforms("Windows, Linux")).toEqual(["Windows", "Linux"]);
    expect(parsePlatforms("")).toEqual([]);
  });

  it("日期为空或非法时保留原文，不抛错", () => {
    expect(dateDisplay("", "zh").display).toBe("");
    expect(dateDisplay("not-a-date", "zh")).toEqual({
      display: "not-a-date",
      iso: "not-a-date",
    });
  });

  it("按词汇表区分分类与标签，并回填统计与链接", () => {
    const card = toCard(
      {
        id: "r1",
        title: "图标库",
        slug: "icons",
        summary: "一套图标",
        date: "2026-11-29",
        version: "v1.0",
        size: "12 MB",
        platform: '["Web","Windows"]',
        downloadCount: 12,
        viewCount: 30,
        likeCount: 4,
        favoriteCount: 2,
      },
      terms,
      vocab,
      "/resource/icons",
      "zh",
    );
    expect(card).toMatchObject({
      title: "图标库",
      href: "/resource/icons",
      downloads: 12,
      views: 30,
      likes: 4,
      favorites: 2,
      platforms: ["Web", "Windows"],
      category: { name: "设计素材", slug: "design" },
    });
    expect(card.tags).toEqual([{ name: "字体", slug: "font" }]);
  });
});
