import MiniSearch, { type Options as MiniSearchOptions, type SearchResult } from "minisearch";
import type { ClassCatalog } from "../classes/schema";
import {
  CATEGORY_ZH_LABELS,
  DEFENCE_TYPE_ZH_LABELS,
  RARITY_ZH_LABELS,
  SLOT_ZH_LABELS,
  type ItemCatalog,
  type ItemEntry,
} from "../items";
import type { AscendancyCatalog } from "../passive-tree/ascendancy";
import type { PassiveTreeGraph } from "../passive-tree/schema";
import { GEM_TAG_ZH_LABELS, GEM_TYPE_ZH_LABELS } from "../skills/pob-gems-parser";
import type { SkillCatalog } from "../skills/schema";
import { WIKI_CATEGORY_LABELS, type WikiArticle } from "../wiki/schema";
import { expandBilingualQuery } from "./synonyms";
import { tokenizeBilingual } from "./tokenizer";

export type SearchDocumentKind = "wiki" | "passive_node" | "ascendancy_node" | "skill_gem" | "item";

export interface SearchDocument {
  id: string;
  kind: SearchDocumentKind;
  title: string;
  subtitle: string;
  summary: string;
  category: string;
  tags: string;
  href: string;
  gameVersion: string;
}

export interface SearchIndexPayload {
  schemaVersion: "1.0.0";
  generatedAt: string;
  gameVersion: string;
  wikiCount: number;
  classCount: number;
  nodeCount: number;
  ascendancyCount: number;
  ascendancyNodeCount: number;
  skillCount: number;
  itemCount?: number;
  totalCount: number;
  indexJson: string;
}

export interface UnifiedSearchItem {
  id: string;
  kind: SearchDocumentKind;
  title: string;
  subtitle: string;
  summary: string;
  category: string;
  href: string;
  gameVersion: string;
  score: number;
}

export interface UnifiedSearchResponse {
  query: string;
  matchedSynonyms: string[];
  totalHits: number;
  items: UnifiedSearchItem[];
}

export const SEARCH_INDEX_SCHEMA_VERSION = "1.0.0" as const;
export const SEARCH_FIELDS: Array<keyof SearchDocument & string> = [
  "title",
  "subtitle",
  "tags",
  "summary",
];
export const STORE_FIELDS: Array<keyof SearchDocument & string> = [
  "kind",
  "title",
  "subtitle",
  "summary",
  "category",
  "href",
  "gameVersion",
];

const PASSIVE_KIND_LABELS: Record<string, string> = {
  class_start: "职业起点",
  small: "小型天赋",
  notable: "核心天赋",
  keystone: "基石天赋",
  mastery: "专精",
  jewel_socket: "珠宝插槽",
};

export const MINISEARCH_OPTIONS: MiniSearchOptions<SearchDocument> = {
  fields: SEARCH_FIELDS,
  storeFields: STORE_FIELDS,
  tokenize: tokenizeBilingual,
  processTerm: (term) => term.toLowerCase(),
  searchOptions: {
    boost: { title: 4, subtitle: 3, tags: 2.5, summary: 1 },
    combineWith: "AND",
    prefix: true,
    fuzzy: 0.15,
  },
};

function formatItemSummary(item: ItemEntry): string {
  const reqParts: string[] = [];
  if (item.reqLevel > 0) reqParts.push(`Lv ${item.reqLevel}`);
  if (item.reqStr > 0) reqParts.push(`STR ${item.reqStr}`);
  if (item.reqDex > 0) reqParts.push(`DEX ${item.reqDex}`);
  if (item.reqInt > 0) reqParts.push(`INT ${item.reqInt}`);
  const reqText = reqParts.length > 0 ? `需求 ${reqParts.join(" / ")}` : "无属性/等级要求";

  const statParts: string[] = [];
  if (item.weaponStats) {
    const w = item.weaponStats;
    if (w.physicalMin !== undefined && w.physicalMax !== undefined) {
      statParts.push(`物理 ${w.physicalMin}-${w.physicalMax}`);
    }
    if (w.critChance !== undefined) statParts.push(`暴击 ${w.critChance}%`);
    if (w.attackRate !== undefined) statParts.push(`攻速 ${w.attackRate}`);
  }
  if (item.defenceStats) {
    const d = item.defenceStats;
    if (d.armour) statParts.push(`护甲 ${d.armour}`);
    if (d.evasion) statParts.push(`闪避 ${d.evasion}`);
    if (d.energyShield) statParts.push(`能量护盾 ${d.energyShield}`);
    if (d.ward) statParts.push(`护佑 ${d.ward}`);
    if (d.blockChance) statParts.push(`格挡 ${d.blockChance}%`);
  }
  if (item.flaskStats) {
    const f = item.flaskStats;
    if (f.life) statParts.push(`生命 ${f.life}`);
    if (f.mana) statParts.push(`魔力 ${f.mana}`);
    if (f.duration) statParts.push(`持续 ${f.duration}s`);
  }
  if (item.spirit) {
    statParts.push(`精魂 +${item.spirit}`);
  }

  const allMods = [...item.implicitMods, ...item.explicitMods];
  const header = [reqText, ...statParts].join(" · ");
  return allMods.length > 0 ? `${header} — ${allMods.join("；")}` : header;
}

/** Build indexable search documents from published Wiki articles, official main tree, ascendancies, classes, skills, and items. */
export function buildSearchDocuments(
  articles: readonly WikiArticle[],
  officialGraph: PassiveTreeGraph,
  ascendancyCatalog?: AscendancyCatalog,
  classCatalog?: ClassCatalog,
  skillCatalog?: SkillCatalog,
  itemCatalog?: ItemCatalog
): SearchDocument[] {
  const docs: SearchDocument[] = [];

  for (const article of articles) {
    if (article.frontmatter.status !== "published") {
      continue;
    }
    const fm = article.frontmatter;
    docs.push({
      id: `wiki:${fm.id}`,
      kind: "wiki",
      title: fm.title,
      subtitle: [fm.englishTitle, ...fm.aliases].filter(Boolean).join(" · "),
      summary: fm.summary,
      category: WIKI_CATEGORY_LABELS[fm.category],
      tags: [...fm.tags, ...fm.aliases, fm.id, fm.englishTitle ?? ""].filter(Boolean).join(" "),
      href: `/wiki/${fm.id}`,
      gameVersion: fm.gameVersion,
    });
  }

  for (const node of officialGraph.nodes) {
    const kindLabel = PASSIVE_KIND_LABELS[node.kind] ?? node.kind;
    docs.push({
      id: `node:${node.id}`,
      kind: "passive_node",
      title: node.name,
      subtitle: `${kindLabel} · ID ${node.id}`,
      summary: node.description ?? `${node.name}（${kindLabel}）`,
      category: kindLabel,
      tags: [...node.tags, node.id, node.kind, kindLabel].join(" "),
      href: `/passive-tree?node=${encodeURIComponent(node.id)}`,
      gameVersion: officialGraph.metadata.gameVersion,
    });
  }

  for (const asc of ascendancyCatalog?.ascendancies ?? []) {
    for (const node of asc.graph.nodes) {
      const kindLabel = PASSIVE_KIND_LABELS[node.kind] ?? node.kind;
      docs.push({
        id: `asc:${asc.ascendancyId}:${node.id}`,
        kind: "ascendancy_node",
        title: node.name,
        subtitle: `${asc.className} · ${asc.name} 升华 · ID ${node.id}`,
        summary: node.description ?? `${node.name}（${asc.name} 升华${kindLabel}）`,
        category: `${asc.name} 升华`,
        tags: [
          ...node.tags,
          node.id,
          asc.ascendancyId,
          asc.name,
          asc.className,
          asc.classId,
          "ascendancy",
          "升华",
        ].join(" "),
        href: `/passive-tree?asc=${encodeURIComponent(asc.ascendancyId)}&node=${encodeURIComponent(node.id)}`,
        gameVersion: ascendancyCatalog?.gameVersion ?? officialGraph.metadata.gameVersion,
      });
    }
  }

  for (const cls of classCatalog?.classes ?? []) {
    const ascSummary =
      cls.ascendancies.length > 0
        ? `升华分支：${cls.ascendancies.map((a) => `${a.zhName}(${a.name})`).join(" / ")}`
        : "暂未开放升华分支";
    docs.push({
      id: `class:${cls.classId}`,
      kind: "wiki",
      title: `${cls.zhName} (${cls.name})`,
      subtitle: `职业图鉴 · STR ${cls.baseStr} / DEX ${cls.baseDex} / INT ${cls.baseInt}`,
      summary: `${cls.zhName}（${cls.name}）起点节点 #${cls.startNodeId}；${ascSummary}`,
      category: "职业图鉴",
      tags: [
        cls.classId,
        cls.name,
        cls.zhName,
        ...cls.primaryAttributes,
        ...cls.ascendancies.flatMap((a) => [a.ascendancyId, a.name, a.zhName]),
        "职业",
        "class",
      ].join(" "),
      href: `/classes/${encodeURIComponent(cls.classId)}`,
      gameVersion: classCatalog?.gameVersion ?? officialGraph.metadata.gameVersion,
    });
  }

  for (const gem of skillCatalog?.gems ?? []) {
    const categoryLabel = gem.category === "support" ? "辅助宝石" : "主动技能";
    const gemTypeZh = GEM_TYPE_ZH_LABELS[gem.gemType] ?? gem.gemType;
    const translatedTags = gem.tags.map((t) => GEM_TAG_ZH_LABELS[t] ?? t);
    const title = gem.zhName ? `${gem.zhName} (${gem.name})` : gem.name;
    const reqParts = [
      gem.reqStr > 0 ? `STR ${gem.reqStr}` : null,
      gem.reqDex > 0 ? `DEX ${gem.reqDex}` : null,
      gem.reqInt > 0 ? `INT ${gem.reqInt}` : null,
    ].filter(Boolean);
    const reqSummary = reqParts.length > 0 ? reqParts.join(" / ") : "无属性要求";

    const summaryPrefix = `${categoryLabel}（${gem.tagString || gem.gemType}），需求：${reqSummary}${gem.weaponRequirements ? `，武器限制：${gem.weaponRequirements}` : ""}`;
    docs.push({
      id: `skill:${gem.id}`,
      kind: "skill_gem",
      title,
      subtitle: `${categoryLabel} · ${gemTypeZh} · Tier ${gem.tier}`,
      summary: gem.description ? `${summaryPrefix} — ${gem.description}` : summaryPrefix,
      category: categoryLabel,
      tags: [
        gem.id,
        gem.name,
        gem.zhName ?? "",
        gem.gemType,
        gemTypeZh,
        gem.gemFamily ?? "",
        gem.primaryAttribute,
        ...gem.tags,
        ...translatedTags,
        gem.weaponRequirements ?? "",
        categoryLabel,
        "skill",
        "gem",
        "技能",
        "辅助",
      ]
        .filter(Boolean)
        .join(" "),
      href: `/skills?gem=${encodeURIComponent(gem.id)}`,
      gameVersion: skillCatalog?.gameVersion ?? officialGraph.metadata.gameVersion,
    });
  }

  for (const item of itemCatalog?.items ?? []) {
    const rarityLabel = RARITY_ZH_LABELS[item.rarity] ?? item.rarity;
    const slotZh = SLOT_ZH_LABELS[item.slot] ?? item.slot;
    const categoryZh = CATEGORY_ZH_LABELS[item.category] ?? item.category;
    const title = item.zhName ? `${item.zhName} (${item.name})` : item.name;
    const defenceZhLabels = item.defenceTypes.map((d) => DEFENCE_TYPE_ZH_LABELS[d] ?? d);

    docs.push({
      id: `item:${item.id}`,
      kind: "item",
      title,
      subtitle: `${rarityLabel} · ${categoryZh} (${item.category}) · ${item.baseType}`,
      summary: formatItemSummary(item),
      category: categoryZh,
      tags: [
        item.id,
        item.name,
        item.zhName ?? "",
        item.rarity,
        rarityLabel,
        item.rarity === "unique" ? "暗金 传奇 unique" : "底材 base",
        item.slot,
        slotZh,
        item.category,
        categoryZh,
        item.subType ?? "",
        item.baseType,
        ...item.defenceTypes,
        ...defenceZhLabels,
        item.league ?? "",
        item.dropSource ?? "",
        ...item.tags,
        "装备",
        "item",
      ]
        .filter(Boolean)
        .join(" "),
      href: `/items?item=${encodeURIComponent(item.id)}`,
      gameVersion: itemCatalog?.gameVersion ?? officialGraph.metadata.gameVersion,
    });
  }

  return docs;
}

/** Build an in-memory MiniSearch index for published Wiki articles and official passive nodes. */
export function createMiniSearchIndex(docs: readonly SearchDocument[]): MiniSearch<SearchDocument> {
  const miniSearch = new MiniSearch<SearchDocument>(MINISEARCH_OPTIONS);
  miniSearch.addAll([...docs]);
  return miniSearch;
}

/** Deserialize a prebuilt MiniSearch JSON index using the identical bilingual tokenizer config. */
export function loadMiniSearchIndex(indexJson: string): MiniSearch<SearchDocument> {
  return MiniSearch.loadJSON<SearchDocument>(indexJson, MINISEARCH_OPTIONS);
}

function toSearchItem(result: SearchResult, scoreOverride?: number): UnifiedSearchItem {
  return {
    id: String(result.id),
    kind: (result.kind as SearchDocumentKind) ?? "wiki",
    title: String(result.title ?? ""),
    subtitle: String(result.subtitle ?? ""),
    summary: String(result.summary ?? ""),
    category: String(result.category ?? ""),
    href: String(result.href ?? "/"),
    gameVersion: String(result.gameVersion ?? ""),
    score: scoreOverride ?? result.score,
  };
}

/** Run unified bilingual search with synonym expansion, kind filter, and deduplicated ranking. */
export function runUnifiedSearch(
  index: MiniSearch<SearchDocument>,
  query: string,
  options?: { kind?: "all" | SearchDocumentKind; limit?: number }
): UnifiedSearchResponse {
  const trimmed = query.trim();
  const limit = options?.limit ?? 30;
  const kindFilter = options?.kind && options.kind !== "all" ? options.kind : null;

  if (!trimmed) {
    return { query: "", matchedSynonyms: [], totalHits: 0, items: [] };
  }

  const expanded = expandBilingualQuery(trimmed);
  const filterFn = kindFilter
    ? (res: SearchResult) => (res.kind as SearchDocumentKind) === kindFilter
    : undefined;

  const byId = new Map<string, UnifiedSearchItem>();

  const directHits = index.search(trimmed, {
    ...(filterFn ? { filter: filterFn } : {}),
  });
  for (const hit of directHits) {
    const kindBonus = hit.kind === "wiki" ? 1.25 : 1;
    const item = toSearchItem(hit, hit.score * kindBonus * 1.4);
    byId.set(item.id, item);
  }

  for (const synTerm of expanded.expandedTerms) {
    const synHits = index.search(synTerm, {
      ...(filterFn ? { filter: filterFn } : {}),
    });
    for (const hit of synHits) {
      const kindBonus = hit.kind === "wiki" ? 1.25 : 1;
      const weightedScore = hit.score * kindBonus;
      const existing = byId.get(String(hit.id));
      if (!existing || weightedScore > existing.score) {
        byId.set(String(hit.id), toSearchItem(hit, weightedScore));
      }
    }
  }

  const sorted = Array.from(byId.values()).sort((a, b) => b.score - a.score);
  return {
    query: trimmed,
    matchedSynonyms: expanded.matchedSynonyms,
    totalHits: sorted.length,
    items: sorted.slice(0, limit),
  };
}
