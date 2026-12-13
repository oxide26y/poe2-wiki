"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { GitFork, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClassProfile, PrimaryAttribute } from "@/domain/classes";

export interface ClassesDirectoryProps {
  classes: ClassProfile[];
}

const ATTR_OPTIONS: Array<{ value: "all" | PrimaryAttribute; label: string }> = [
  { value: "all", label: "全部职业" },
  { value: "STR", label: "力量 STR" },
  { value: "DEX", label: "敏捷 DEX" },
  { value: "INT", label: "智慧 INT" },
];

/** Mobile-first filterable directory of PoE2 1.0.0 classes and 26 ascendancies. */
export function ClassesDirectory({ classes }: ClassesDirectoryProps) {
  const [attrFilter, setAttrFilter] = useState<"all" | PrimaryAttribute>("all");

  const filteredClasses = useMemo(() => {
    if (attrFilter === "all") return classes;
    return classes.filter((cls) => cls.primaryAttributes.includes(attrFilter));
  }, [attrFilter, classes]);

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-[#17171c] p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="按主属性筛选职业"
        >
          {ATTR_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={attrFilter === opt.value ? "default" : "outline"}
              data-testid={`class-filter-${opt.value}`}
              onClick={() => setAttrFilter(opt.value)}
              className="shrink-0 min-h-[40px] sm:min-h-[36px]"
            >
              {opt.label}
            </Button>
          ))}
        </div>
        <span data-testid="classes-count" className="text-xs text-zinc-400">
          显示 {filteredClasses.length} / {classes.length} 个职业
        </span>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="classes-grid">
        {filteredClasses.map((cls) => (
          <div
            key={cls.classId}
            data-testid={`class-card-${cls.classId}`}
            className="flex min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-[#1e1e24] p-4 sm:p-5 space-y-4 break-words transition-colors hover:border-[#684d2f]"
          >
            <div className="min-w-0 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-snug text-zinc-100 break-words">
                    {cls.zhName}{" "}
                    <span className="text-sm font-normal text-zinc-400">({cls.name})</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">起点节点 #{cls.startNodeId}</p>
                </div>
                <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] sm:text-xs font-medium text-amber-300">
                  <Shield className="h-3 w-3 shrink-0" aria-hidden />
                  {cls.primaryAttributes.join(" / ")}
                </span>
              </div>

              {/* Base attributes */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-2 sm:p-2">
                  <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
                    力量 STR
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold tabular-nums text-red-300">
                    {cls.baseStr}
                  </span>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-2 sm:p-2">
                  <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
                    敏捷 DEX
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold tabular-nums text-emerald-300">
                    {cls.baseDex}
                  </span>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-2 sm:p-2">
                  <span className="block whitespace-nowrap text-[11px] sm:text-xs text-zinc-400">
                    智慧 INT
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold tabular-nums text-sky-300">
                    {cls.baseInt}
                  </span>
                </div>
              </div>

              {/* Ascendancies preview */}
              <div className="space-y-2">
                <p className="flex items-center gap-1 text-xs text-zinc-400">
                  <Sparkles className="h-3 w-3 shrink-0 text-amber-400" aria-hidden />
                  <span>升华分支（{cls.ascendancies.length}）</span>
                </p>
                {cls.ascendancies.length === 0 ? (
                  <p className="text-xs leading-relaxed text-zinc-500">
                    官方 1.0.0 导出暂未开放该职业升华分支
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {cls.ascendancies.map((asc) => (
                      <Link
                        key={asc.ascendancyId}
                        href={`/passive-tree?asc=${encodeURIComponent(asc.ascendancyId)}`}
                        className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs leading-snug text-zinc-200 hover:border-amber-400 hover:text-amber-300 transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        {asc.zhName} ({asc.name})
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-2.5 text-xs">
              <Link
                href={`/classes/${cls.classId}`}
                data-testid={`class-detail-link-${cls.classId}`}
                className="inline-flex min-h-[40px] items-center font-medium text-amber-400 hover:underline underline-offset-4"
              >
                查看职业详情 →
              </Link>
              <Link
                href={`/passive-tree?start=${encodeURIComponent(cls.startNodeId)}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-zinc-300 hover:text-zinc-100"
              >
                <GitFork className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden />
                <span>从起点规划</span>
              </Link>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
