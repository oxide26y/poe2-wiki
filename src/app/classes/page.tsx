import { CheckCircle2, Shield } from "lucide-react";
import { ClassesDirectory } from "@/features/classes/classes-directory";
import { getOfficialClassCatalog } from "@/services/wiki-repository";

export const metadata = {
  title: "职业与升华图鉴",
  description:
    "PoE2 1.0.0 官方 12 大职业基础三维属性（STR/DEX/INT）与 26 门升华分支图鉴，支持直达天赋树规划器。",
};

export default async function ClassesPage() {
  const catalog = await getOfficialClassCatalog();
  const totalAscendancies = catalog.classes.reduce((acc, c) => acc + c.ascendancies.length, 0);

  return (
    <div className="space-y-6">
      <header className="space-y-2 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#684d2f]/70 bg-[#2b2417]/75 px-3 py-1 text-xs font-medium text-[#e6d2aa]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            已核实官方数据（PoE2 {catalog.gameVersion}）
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1e1e24] px-3 py-1 text-xs text-zinc-300">
            <Shield className="h-3.5 w-3.5 text-[#d3bc8e]" aria-hidden />
            {catalog.classes.length} 个职业 · {totalAscendancies} 门升华分支
          </span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-50">职业与升华图鉴</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          所有职业基础力量/敏捷/智慧数值、起点节点、升华背景文案及核心大点均直接提取自 Grinding Gear
          Games 官方 PoE2 <code className="text-[#d3bc8e]">{catalog.gameVersion}</code>{" "}
          导出仓库，零虚构数据。
        </p>
      </header>

      <ClassesDirectory classes={catalog.classes} />
    </div>
  );
}
