"use client";

import * as React from "react";
import {
  Dialog,
  Drawer,
  EmptyState,
  ErrorState,
  GameBadge,
  OrnateButton,
  OrnatePanel,
  ScrollArea,
  Skeleton,
  Toast,
  ToastViewport,
  Tooltip,
  type ToastTone,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

const SCROLL_BUILDS = [
  { name: "风暴编织者 · 电弧导雷", points: 102, className: "Sorceress" },
  { name: "祈求者 · 冰霜掌法武僧", points: 108, className: "Monk" },
  { name: "古灵军团 · 爆破箭矢流", points: 99, className: "Mercenary" },
  { name: "血法师 · 骨刺暴击召唤", points: 112, className: "Witch" },
  { name: "泰坦 · 碎地重击眩晕", points: 105, className: "Warrior" },
  { name: "锐眼 · 闪电箭高速清图", points: 101, className: "Ranger" },
  { name: "狱火师 · 恶魔形态烈焰", points: 110, className: "Witch" },
  { name: "时空法师 · 冻结爆发控场", points: 104, className: "Sorceress" },
] as const;

export default function DesignSystemPanelsPage() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [floatingToastTone, setFloatingToastTone] = React.useState<ToastTone | null>(null);
  const [retryCount, setRetryCount] = React.useState(0);
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <ShowcaseShell
      title="面板与浮层 Panels（UI-011 – UI-020）"
      subtitle="OrnatePanel、Dialog、Drawer、Tooltip、Skeleton、Toast、ScrollArea、EmptyState 与 ErrorState"
      showId="SHOW-007"
      badgeText="9 Panel & Overlay Components"
      testId="show-007"
    >
      {/* UI-011 OrnatePanel Variants */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <OrnatePanel variant="plain" title="UI-011 · Plain" subtitle="常规工作台面板">
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            用于高频信息列表与表单区块，保持低干扰的暗黑层次。
          </p>
        </OrnatePanel>

        <OrnatePanel
          variant="ornate"
          title="UI-011 · Ornate"
          subtitle="古典双线雕花面板"
          headerActions={
            <GameBadge tone="gold" size="sm">
              Ornate
            </GameBadge>
          }
        >
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            内置金属分割线与四角金属折角，适合核心属性摘要区。
          </p>
        </OrnatePanel>

        <OrnatePanel
          variant="featured"
          title="UI-011 · Featured"
          subtitle="重点推荐面板"
          footer={
            <div className="flex items-center justify-between ds-type-caption text-[var(--ds-text-muted)]">
              <span>页脚摘要槽</span>
              <span className="ds-type-numeric text-[var(--ds-gold-bright)]">PoE2 0.1.x</span>
            </div>
          }
        >
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            柔和暖金内辉光与页脚信息栏，用于精选 BD 与版本公告。
          </p>
        </OrnatePanel>

        <OrnatePanel
          variant="astral"
          title="UI-011 · Astral"
          subtitle="星界焦点面板"
          headerActions={
            <GameBadge tone="arcane" size="sm">
              Astral
            </GameBadge>
          }
        >
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            星界紫蓝渐变边框，用于天赋树分析与对比激活态容器。
          </p>
        </OrnatePanel>
      </div>

      {/* UI-012 Tooltip + UI-013 Dialog + UI-014 Drawer */}
      <OrnatePanel
        variant="ornate"
        title="UI-012 / UI-013 / UI-014 · Tooltip、Dialog 与 Drawer"
        subtitle="支持四向悬停/聚焦提示、暗金模态弹窗与响应式侧滑抽屉"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip content="上方提示 · 按 Esc 可关闭" placement="top">
            <OrnateButton variant="secondary" size="sm">
              Tooltip (Top)
            </OrnateButton>
          </Tooltip>
          <Tooltip content="下方提示 · 适用于顶栏工具图标" placement="bottom">
            <OrnateButton variant="secondary" size="sm">
              Tooltip (Bottom)
            </OrnateButton>
          </Tooltip>
          <Tooltip content="右侧提示 · 适用于 64px 紧凑侧栏" placement="right">
            <OrnateButton variant="secondary" size="sm">
              Tooltip (Right)
            </OrnateButton>
          </Tooltip>

          <span className="mx-1 h-5 w-px bg-[var(--ds-border-default)]" aria-hidden="true" />

          <OrnateButton variant="primary" size="sm" onClick={() => setDialogOpen(true)}>
            打开 Dialog 模态弹窗
          </OrnateButton>
          <OrnateButton variant="arcane" size="sm" onClick={() => setDrawerOpen(true)}>
            打开 Drawer 侧滑抽屉
          </OrnateButton>
        </div>
      </OrnatePanel>

      {/* UI-016 Skeleton + UI-017 Toast + UI-018 ScrollArea */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrnatePanel
          variant="plain"
          title="UI-016 · Skeleton（骨架屏）"
          subtitle="circle / text / rect / card 占位符"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" className="w-3/4" />
                <Skeleton variant="text" className="w-1/2" />
              </div>
            </div>
            <Skeleton variant="rect" height={32} />
            <Skeleton variant="card" height={72} />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="UI-017 · Toast（通知反馈）"
          subtitle="info / success / warning / danger 四态通知与悬浮触发"
        >
          <div className="space-y-2.5">
            <Toast
              tone="success"
              title="构筑已保存至本地收藏"
              description="Zealot's Oath 电弧图腾（102 pts）"
            />
            <Toast
              tone="warning"
              title="预算超出默认上限"
              description="当前路线已分配 126 / 123 点"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {(["info", "success", "warning", "danger"] as const).map((tone) => (
                <OrnateButton
                  key={tone}
                  size="xs"
                  variant={tone === "danger" ? "danger" : "secondary"}
                  onClick={() => setFloatingToastTone(tone)}
                >
                  弹出 {tone}
                </OrnateButton>
              ))}
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="UI-018 · ScrollArea（暗金滚动区）"
          subtitle="自定义暗黑细滚动条，适配长列表与收藏面板"
        >
          <ScrollArea maxHeight={216}>
            <div className="space-y-1.5 pr-1">
              {SCROLL_BUILDS.map((build) => (
                <div
                  key={build.name}
                  className="flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2.5 py-2"
                >
                  <div className="min-w-0">
                    <div className="ds-type-caption truncate font-medium text-[var(--ds-text-primary)]">
                      {build.name}
                    </div>
                    <div className="text-[11px] text-[var(--ds-text-muted)]">{build.className}</div>
                  </div>
                  <span className="ds-type-numeric shrink-0 text-xs text-[var(--ds-gold-primary)]">
                    {build.points} pts
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </OrnatePanel>
      </div>

      {/* UI-019 EmptyState & UI-020 ErrorState */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <EmptyState
          title="UI-019 · EmptyState：暂无匹配装备条目"
          description={`当前筛选条件下未找到暗金装备（已重置 ${resetCount} 次）。`}
          action={
            <OrnateButton size="sm" variant="secondary" onClick={() => setResetCount((c) => c + 1)}>
              重置筛选条件
            </OrnateButton>
          }
        />

        <ErrorState
          title="UI-020 · ErrorState：构筑 JSON 校验失败"
          code="DANGLING_EDGE"
          message={`导入数据存在悬空节点连线，请核对版本后重试（已点击重试 ${retryCount} 次）。`}
          onRetry={() => setRetryCount((c) => c + 1)}
        />
      </div>

      {/* Controlled Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="导入天赋树构筑 JSON"
        description="支持 D03 原始图结构与 D06 规划导出包，按 Esc 键或点击遮罩关闭。"
        footer={
          <>
            <OrnateButton variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
              取消
            </OrnateButton>
            <OrnateButton
              variant="primary"
              size="sm"
              onClick={() => {
                setDialogOpen(false);
                setFloatingToastTone("success");
              }}
            >
              确认导入
            </OrnateButton>
          </>
        }
      >
        <p className="ds-type-small text-[var(--ds-text-secondary)]">
          该弹窗由 <code className="text-[var(--ds-gold-bright)]">Dialog (UI-013)</code> 渲染，基于{" "}
          <code className="text-[var(--ds-gold-bright)]">OrnateFrame</code>{" "}
          呈现古典暗金雕花边框与焦点管理。
        </p>
      </Dialog>

      {/* Controlled Drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title="我的收藏（1024px 抽屉模式）">
        <div className="space-y-4">
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            当视口宽度降至 1024–1279px 或移动端时，右侧收藏面板自动收拢为{" "}
            <code className="text-[var(--ds-gold-bright)]">Drawer (UI-014)</code> 侧滑抽屉。
          </p>
          <div className="space-y-2">
            {SCROLL_BUILDS.slice(0, 3).map((item) => (
              <div
                key={item.name}
                className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-2.5"
              >
                <div className="ds-type-small font-medium text-[var(--ds-text-primary)]">
                  {item.name}
                </div>
                <div className="ds-type-caption text-[var(--ds-text-muted)]">
                  {item.className} · {item.points} pts
                </div>
              </div>
            ))}
          </div>
          <OrnateButton size="sm" variant="secondary" onClick={() => setDrawerOpen(false)}>
            收起抽屉
          </OrnateButton>
        </div>
      </Drawer>

      {/* Floating Toast Viewport */}
      {floatingToastTone ? (
        <ToastViewport>
          <Toast
            tone={floatingToastTone}
            title={`悬浮 Toast 演示（${floatingToastTone}）`}
            description="通过 ToastViewport 固定定位在视口右下角并支持 aria-live 播报。"
            onDismiss={() => setFloatingToastTone(null)}
          />
        </ToastViewport>
      ) : null}
    </ShowcaseShell>
  );
}
