import { ExternalLink, Swords } from "lucide-react";
import {
  slugifyItemCategory,
  type AttributeFilterOption,
  type DefenceFilterOption,
  type ItemRarityFilter,
  type ItemSlotFilter,
} from "@/domain/items";
import { ItemsDirectory } from "@/features/items/items-directory";
import { getOfficialItemCatalog } from "@/services/wiki-repository";

export const metadata = {
  title: "装备底材与暗金图鉴",
  description:
    "PoE2 1.0.0 全量装备底材与暗金图鉴（2,030 件），覆盖武器、防具、饰品、药剂护符与珠宝，支持防御类型、属性需求与词缀关键词检索。",
};

interface ItemsSearchParams {
  q?: string | string[];
  item?: string | string[];
  slot?: string | string[];
  rarity?: string | string[];
  cat?: string | string[];
  def?: string | string[];
  attr?: string | string[];
}

interface ItemsPageProps {
  searchParams?: Promise<ItemsSearchParams>;
}

const VALID_SLOTS = new Set<ItemSlotFilter>([
  "all",
  "weapon",
  "armour",
  "accessory",
  "flask",
  "jewel",
]);
const VALID_RARITIES = new Set<ItemRarityFilter>(["all", "base", "unique"]);
const VALID_DEFENCES = new Set<DefenceFilterOption>([
  "all",
  "armour",
  "evasion",
  "energy_shield",
  "ward",
  "hybrid",
  "none",
]);
const VALID_ATTRIBUTES = new Set<AttributeFilterOption>(["ALL", "STR", "DEX", "INT", "NONE"]);

function readSingleParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export default async function ItemsPage({ searchParams }: ItemsPageProps) {
  const [catalog, resolvedParams] = await Promise.all([
    getOfficialItemCatalog(),
    searchParams ?? Promise.resolve<ItemsSearchParams>({}),
  ]);

  const initialQuery = readSingleParam(resolvedParams.q);
  const initialItemId = readSingleParam(resolvedParams.item);

  const rawSlot = readSingleParam(resolvedParams.slot).trim().toLowerCase() as ItemSlotFilter;
  const initialSlot: ItemSlotFilter = VALID_SLOTS.has(rawSlot) ? rawSlot : "all";

  const rawRarity = readSingleParam(resolvedParams.rarity).trim().toLowerCase() as ItemRarityFilter;
  const initialRarity: ItemRarityFilter = VALID_RARITIES.has(rawRarity) ? rawRarity : "all";

  const rawDef = readSingleParam(resolvedParams.def).trim().toLowerCase() as DefenceFilterOption;
  const initialDefence: DefenceFilterOption = VALID_DEFENCES.has(rawDef) ? rawDef : "all";

  const rawAttr = readSingleParam(resolvedParams.attr)
    .trim()
    .toUpperCase() as AttributeFilterOption;
  const initialAttribute: AttributeFilterOption = VALID_ATTRIBUTES.has(rawAttr) ? rawAttr : "ALL";

  const rawCat = readSingleParam(resolvedParams.cat).trim();
  let initialCategory = "all";
  if (rawCat && rawCat.toLowerCase() !== "all") {
    const rawCatSlug = slugifyItemCategory(rawCat);
    const matchedItem = catalog.items.find(
      (item) =>
        (initialSlot === "all" || item.slot === initialSlot) &&
        (item.category.toLowerCase() === rawCat.toLowerCase() ||
          slugifyItemCategory(item.category) === rawCatSlug)
    );
    if (matchedItem) {
      initialCategory = matchedItem.category;
    }
  }

  const baseCount = catalog.items.filter((item) => item.rarity === "base").length;
  const uniqueCount = catalog.items.length - baseCount;

  return (
    <div className="space-y-6">
      <header className="space-y-2 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#684d2f]/70 bg-[#2b2417]/75 px-3 py-1 text-xs font-medium text-[#e6d2aa]">
            <Swords className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            已核实社区结构化数据（PoE2 {catalog.gameVersion}）
          </span>
          <span className="rounded-full border border-white/10 bg-[#1e1e24] px-3 py-1 text-xs text-zinc-300 tabular-nums">
            共 {catalog.items.length} 件 · 底材 Base {baseCount} / 暗金 Unique {uniqueCount}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-50">装备底材与暗金图鉴</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          收录 PoE2 {catalog.gameVersion} 武器、防具、饰品、药剂护符与珠宝的底材数值与暗金词缀，经{" "}
          <code className="text-[#d3bc8e]">Zod</code> 校验后用于非商业社区参考。
        </p>
      </header>

      <ItemsDirectory
        key={`${initialQuery}|${initialSlot}|${initialRarity}|${initialCategory}|${initialDefence}|${initialAttribute}|${initialItemId}`}
        catalog={catalog}
        initialQuery={initialQuery}
        initialItemId={initialItemId}
        initialSlot={initialSlot}
        initialRarity={initialRarity}
        initialCategory={initialCategory}
        initialDefence={initialDefence}
        initialAttribute={initialAttribute}
      />

      <section className="rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5 space-y-2 text-xs text-zinc-300">
        <h2 className="text-sm font-semibold text-[#e6d2aa]">数据来源与非商业声明</h2>
        {catalog.sources.map((src, idx) => (
          <div
            key={`${src.name}-${idx}`}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="min-w-0 break-words">
              {src.name}（{src.accessedAt ?? catalog.updatedAt}）· {src.license}
            </span>
            {src.url ? (
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#d3bc8e] hover:text-[#e6d2aa] hover:underline"
              >
                <span>查看上游仓库</span>
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}
