"use client";

import * as React from "react";
import {
  ArrowRight,
  Compass,
  Download,
  Flame,
  GitFork,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { GameBadge, IconButton, MetalDivider, OrnateButton, OrnatePanel } from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

const BUTTON_VARIANTS = [
  { key: "primary", label: "Primary", desc: "古铜暗金主操作（确认、导入、保存）" },
  { key: "secondary", label: "Secondary", desc: "深色金属次级操作（切换、复制、查看）" },
  { key: "arcane", label: "Arcane", desc: "星界紫电强调操作（推荐路线、天赋计算）" },
  { key: "ghost", label: "Ghost", desc: "低视觉权重工具按钮（取消、重置）" },
  { key: "danger", label: "Danger", desc: "破坏性高危操作（清空、删除方案）" },
] as const;

const BUTTON_SIZES = [
  { key: "xs", label: "XS · 26px", note: "紧凑工具栏 / 表格行内" },
  { key: "sm", label: "SM · 32px", note: "侧边面板 / 抽屉操作" },
  { key: "md", label: "MD · 36px", note: "标准桌面默认尺寸" },
  { key: "lg", label: "LG · 44px", note: "Hero CTA / 关键引导" },
] as const;

export default function DesignSystemButtonsPage() {
  const [simulatedLoading, setSimulatedLoading] = React.useState(false);
  const [activeTool, setActiveTool] = React.useState<"pan" | "path" | "fav">("path");
  const [clickCount, setClickCount] = React.useState(0);

  return (
    <ShowcaseShell
      title="按钮体系 Buttons（UI-001 / UI-002）"
      subtitle="OrnateButton 5 变体 × 4 尺寸 × 6 态与 IconButton 方形工具栏按钮"
      showId="SHOW-004"
      badgeText="OrnateButton · IconButton"
      testId="show-004"
    >
      {/* UI-001 Variants */}
      <OrnatePanel
        variant="ornate"
        title="UI-001 · OrnateButton 语义变体"
        subtitle="支持暗金焦点环、按压微位移、左右图标插槽与加载态"
        headerActions={
          <GameBadge tone="cyan" size="sm">
            已触发 {clickCount} 次点击
          </GameBadge>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {BUTTON_VARIANTS.map((variant) => (
            <div
              key={variant.key}
              className="flex flex-col justify-between gap-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3.5"
            >
              <div className="space-y-1">
                <div className="ds-type-small font-semibold text-[var(--ds-gold-bright)]">
                  {variant.label}
                </div>
                <p className="ds-type-caption text-[var(--ds-text-muted)]">{variant.desc}</p>
              </div>
              <OrnateButton
                variant={variant.key}
                leftIcon={
                  variant.key === "primary" ? (
                    <Sparkles className="h-3.5 w-3.5" />
                  ) : variant.key === "arcane" ? (
                    <Flame className="h-3.5 w-3.5" />
                  ) : variant.key === "danger" ? (
                    <Trash2 className="h-3.5 w-3.5" />
                  ) : undefined
                }
                rightIcon={
                  variant.key === "secondary" ? <ArrowRight className="h-3.5 w-3.5" /> : undefined
                }
                onClick={() => setClickCount((c) => c + 1)}
              >
                {variant.label} 操作
              </OrnateButton>
            </div>
          ))}
        </div>
      </OrnatePanel>

      {/* UI-001 Sizes & States */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="plain"
          title="OrnateButton 4 级桌面尺寸"
          subtitle="xs (26px) / sm (32px) / md (36px) / lg (44px)"
        >
          <div className="space-y-3">
            {BUTTON_SIZES.map((sz) => (
              <div
                key={sz.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2.5"
              >
                <div>
                  <div className="ds-type-small font-medium text-[var(--ds-text-primary)]">
                    {sz.label}
                  </div>
                  <div className="ds-type-caption text-[var(--ds-text-muted)]">{sz.note}</div>
                </div>
                <div className="flex items-center gap-2">
                  <OrnateButton
                    size={sz.key}
                    variant="primary"
                    onClick={() => setClickCount((c) => c + 1)}
                  >
                    主按钮
                  </OrnateButton>
                  <OrnateButton
                    size={sz.key}
                    variant="secondary"
                    onClick={() => setClickCount((c) => c + 1)}
                  >
                    次按钮
                  </OrnateButton>
                </div>
              </div>
            ))}
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="OrnateButton 交互状态矩阵"
          subtitle="Default / Loading / Disabled / Icons 组合验证"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <OrnateButton
                variant="primary"
                loading={simulatedLoading}
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => setSimulatedLoading((prev) => !prev)}
              >
                {simulatedLoading ? "正在导出构筑..." : "切换加载态演示"}
              </OrnateButton>
              <OrnateButton variant="arcane" loading>
                路径计算中
              </OrnateButton>
              <OrnateButton variant="secondary" disabled>
                已禁用按钮
              </OrnateButton>
              <OrnateButton variant="danger" disabled>
                禁用危险操作
              </OrnateButton>
            </div>

            <MetalDivider variant="plain" />

            <div className="flex flex-wrap items-center gap-2.5">
              <OrnateButton
                variant="primary"
                size="sm"
                leftIcon={<Compass className="h-3.5 w-3.5" />}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => setClickCount((c) => c + 1)}
              >
                双侧图标按钮
              </OrnateButton>
              <OrnateButton
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => setClickCount(0)}
              >
                重置点击计数
              </OrnateButton>
            </div>
          </div>
        </OrnatePanel>
      </div>

      {/* UI-002 IconButton */}
      <OrnatePanel
        variant="ornate"
        title="UI-002 · IconButton（方形工具栏按钮）"
        subtitle="强制 aria-label 无障碍名称，支持 active 激活态、loading 加载态与工具组联动"
        headerActions={
          <GameBadge tone="arcane" size="sm">
            当前工具：{activeTool}
          </GameBadge>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-4">
            <div className="ds-type-small font-semibold text-[var(--ds-gold-primary)]">
              尺寸与变体矩阵
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <IconButton
                aria-label="超小工具按钮"
                size="xs"
                icon={<Settings2 className="h-3.5 w-3.5" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
              <IconButton
                aria-label="新增路线方案"
                size="sm"
                variant="primary"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
              <IconButton
                aria-label="星界辅助分析"
                size="md"
                variant="arcane"
                icon={<Sparkles className="h-4 w-4" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
              <IconButton
                aria-label="大号危险删除"
                size="lg"
                variant="danger"
                icon={<Trash2 className="h-5 w-5" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
              <IconButton aria-label="加载中按钮" size="sm" loading icon={<Plus />} />
              <IconButton
                aria-label="禁用按钮"
                size="sm"
                disabled
                icon={<Trash2 className="h-4 w-4" />}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-4">
            <div className="ds-type-small font-semibold text-[var(--ds-gold-primary)]">
              画布工具栏联动示例（点击切换 active 态）
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <IconButton
                aria-label="画布浏览模式"
                active={activeTool === "pan"}
                icon={<Compass className="h-4 w-4" />}
                onClick={() => setActiveTool("pan")}
              />
              <IconButton
                aria-label="路径规划模式"
                active={activeTool === "path"}
                icon={<GitFork className="h-4 w-4" />}
                onClick={() => setActiveTool("path")}
              />
              <IconButton
                aria-label="收藏当前节点"
                active={activeTool === "fav"}
                icon={<Star className="h-4 w-4" />}
                onClick={() => setActiveTool("fav")}
              />
              <span className="mx-1 h-5 w-px bg-[var(--ds-border-default)]" aria-hidden="true" />
              <IconButton
                aria-label="放大画布"
                variant="ghost"
                icon={<ZoomIn className="h-4 w-4" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
              <IconButton
                aria-label="缩小画布"
                variant="ghost"
                icon={<ZoomOut className="h-4 w-4" />}
                onClick={() => setClickCount((c) => c + 1)}
              />
            </div>
          </div>
        </div>
      </OrnatePanel>
    </ShowcaseShell>
  );
}
