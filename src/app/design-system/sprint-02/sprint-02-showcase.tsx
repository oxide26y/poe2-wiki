"use client";

import React, { useState } from "react";
import { Download, Flame, GitFork, Plus, Settings2, Shield, Sparkles, Trash2 } from "lucide-react";
import {
  AstralEmblem,
  Checkbox,
  Dialog,
  Drawer,
  DropdownMenu,
  EmptyState,
  ErrorState,
  GameBadge,
  GameTabs,
  IconButton,
  Input,
  MetalDivider,
  OrnateButton,
  OrnateFrame,
  OrnatePanel,
  RadioGroup,
  ScrollArea,
  SearchInput,
  Select,
  Skeleton,
  SurfaceTexture,
  Tag,
  Toast,
  ToastViewport,
  Tooltip,
} from "@/design-system";

export function Sprint02Showcase() {
  const [searchValue, setSearchValue] = useState("Zealot's Oath");
  const [noteInput, setNoteInput] = useState("102");
  const [selectedClass, setSelectedClass] = useState("sorceress");
  const [showRouteA, setShowRouteA] = useState(true);
  const [showRouteB, setShowRouteB] = useState(true);
  const [algoChoice, setAlgoChoice] = useState("steiner");
  const [activeTab, setActiveTab] = useState("tree");
  const [tags, setTags] = useState(["元素", "法术", "图腾", "中高预算"]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuStatus, setMenuStatus] = useState("未触发菜单操作");
  const [showToast, setShowToast] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  return (
    <div className="ds-theme relative overflow-hidden rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)] p-4 sm:p-6 space-y-6">
      <SurfaceTexture pattern="stone" opacity={0.22} />

      <OrnateFrame variant="astral" padding="lg" cornerSize="md" as="section">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge tone="gold" diamond>
                Desktop V1.0 · Sprint 02
              </GameBadge>
              <GameBadge tone="cyan">UI-001 – UI-020 (20 Components)</GameBadge>
            </div>
            <h1 className="ds-type-hero font-bold text-[var(--ds-gold-bright)]">
              Basic Components UI Kit
            </h1>
            <p className="ds-type-body max-w-3xl text-[var(--ds-text-secondary)]">
              覆盖按钮、表单、导航标签、徽章面板、浮层弹窗、滚动区与空/错状态的 20
              个基础组件，全部支持暗金焦点环与全键盘操作。
            </p>
          </div>
          <AstralEmblem size="md" glow />
        </div>
      </OrnateFrame>

      {/* UI-001 & UI-002: Buttons */}
      <div className="grid gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="ornate"
          title="UI-001 · OrnateButton（5 变体 × 4 尺寸 × 6 态）"
          subtitle="primary / secondary / arcane / ghost / danger"
          data-testid="ui-001"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <OrnateButton variant="primary" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
                Primary
              </OrnateButton>
              <OrnateButton variant="secondary">Secondary</OrnateButton>
              <OrnateButton variant="arcane" leftIcon={<Flame className="h-3.5 w-3.5" />}>
                Arcane
              </OrnateButton>
              <OrnateButton variant="ghost">Ghost</OrnateButton>
              <OrnateButton variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                Danger
              </OrnateButton>
            </div>
            <MetalDivider variant="plain" />
            <div className="flex flex-wrap items-center gap-2">
              <OrnateButton size="xs">XS 26px</OrnateButton>
              <OrnateButton size="sm">SM 32px</OrnateButton>
              <OrnateButton size="md">MD 36px</OrnateButton>
              <OrnateButton size="lg">LG 44px</OrnateButton>
              <OrnateButton disabled>Disabled</OrnateButton>
              <OrnateButton loading>Loading</OrnateButton>
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="ornate"
          title="UI-002 · IconButton"
          subtitle="方形工具栏按钮，强制 aria-label 与激活态"
          data-testid="ui-002"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <IconButton aria-label="缩小" size="xs" icon={<Settings2 className="h-3.5 w-3.5" />} />
            <IconButton aria-label="方案管理" size="sm" icon={<Plus className="h-4 w-4" />} />
            <IconButton
              aria-label="已激活天赋节点"
              size="md"
              active
              icon={<GitFork className="h-4 w-4" />}
            />
            <IconButton
              aria-label="星界辅助"
              size="lg"
              variant="arcane"
              icon={<Sparkles className="h-5 w-5" />}
            />
            <IconButton aria-label="加载中图标按钮" size="sm" loading icon={<Plus />} />
            <IconButton
              aria-label="禁用图标按钮"
              size="sm"
              disabled
              icon={<Trash2 className="h-4 w-4" />}
            />
          </div>
        </OrnatePanel>
      </div>

      {/* UI-003, UI-004, UI-005: Inputs & Select */}
      <div className="grid gap-4 lg:grid-cols-3">
        <OrnatePanel variant="plain" title="UI-003 · Input" data-testid="ui-003">
          <div className="space-y-3">
            <Input
              label="点数预算上限"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              hint="PoE2 主树默认 123 点"
              rightSlot={
                <span className="ds-type-numeric text-xs text-[var(--ds-gold-primary)]">pts</span>
              }
            />
            <Input label="错误校验示例" defaultValue="999" error="预算超出当前版本最大可用点数" />
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-004 · SearchInput" data-testid="ui-004">
          <div className="space-y-3">
            <SearchInput
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onClear={() => setSearchValue("")}
              actionLabel="搜索"
              onSubmitAction={() => setShowToast(true)}
            />
            <p className="ds-type-caption text-[var(--ds-text-muted)]">
              当前输入值：
              <code className="text-[var(--ds-gold-bright)]">{searchValue || "(空)"}</code>
            </p>
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-005 · Select（暗黑键盘下拉）" data-testid="ui-005">
          <div className="space-y-3">
            <Select
              label="职业起点选择"
              value={selectedClass}
              onValueChange={setSelectedClass}
              options={[
                { value: "warrior", label: "战士 Warrior" },
                { value: "sorceress", label: "魔巫 Sorceress" },
                { value: "witch", label: "女巫 Witch" },
                { value: "monk", label: "武僧 Monk" },
              ]}
            />
            <p className="ds-type-caption text-[var(--ds-text-muted)]">
              已选职业：<code className="text-[var(--ds-route-a)]">{selectedClass}</code>
            </p>
          </div>
        </OrnatePanel>
      </div>

      {/* UI-006, UI-007, UI-008 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <OrnatePanel variant="plain" title="UI-006 · Checkbox" data-testid="ui-006">
          <div className="space-y-2.5">
            <Checkbox
              tone="route-a"
              label="显示方案 A 路线（主流电弧图腾）"
              description="102 点 · 青蓝高亮路径"
              checked={showRouteA}
              onChange={(e) => setShowRouteA(e.target.checked)}
            />
            <Checkbox
              tone="route-b"
              label="显示方案 B 路线（高伤进阶）"
              description="111 点 · 紫电高亮路径"
              checked={showRouteB}
              onChange={(e) => setShowRouteB(e.target.checked)}
            />
            <Checkbox
              tone="gold"
              label="禁用状态示例"
              disabled
              checked={false}
              onChange={() => {}}
            />
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-007 · RadioGroup" data-testid="ui-007">
          <RadioGroup
            name="demo-algo"
            label="路径优化策略"
            value={algoChoice}
            onValueChange={setAlgoChoice}
            options={[
              { value: "steiner", label: "多目标 Steiner 近似", description: "共享节点去重" },
              { value: "dijkstra", label: "Dijkstra 加权最短路" },
              { value: "bfs", label: "BFS 最少跳数" },
            ]}
          />
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-008 · GameTabs" data-testid="ui-008">
          <GameTabs
            tone="cyan"
            value={activeTab}
            onValueChange={setActiveTab}
            ariaLabel="天赋规划器视图切换"
            items={[
              {
                value: "tree",
                label: "天赋树",
                content: (
                  <p className="ds-type-small text-[var(--ds-text-secondary)]">
                    当前视图：主天赋树与 26 升华交互画布（支持 ArrowLeft/Right 切换）。
                  </p>
                ),
              },
              {
                value: "compare",
                label: "路线对比",
                count: 2,
                content: (
                  <p className="ds-type-small text-[var(--ds-route-a)]">
                    当前视图：方案 A vs 方案 B 点数、差异节点与属性增益对照。
                  </p>
                ),
              },
              {
                value: "budget",
                label: "预算构建",
                content: (
                  <p className="ds-type-small text-[var(--ds-gold-primary)]">
                    当前视图：核心暗金与过渡装备造价概览（示例数据）。
                  </p>
                ),
              },
            ]}
          />
        </OrnatePanel>
      </div>

      {/* UI-009, UI-010, UI-011 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <OrnatePanel variant="plain" title="UI-009 · GameBadge" data-testid="ui-009">
          <div className="flex flex-wrap gap-2">
            <GameBadge tone="gold" diamond>
              当前赛季
            </GameBadge>
            <GameBadge tone="arcane">本期精选 BD</GameBadge>
            <GameBadge tone="cyan">方案 A</GameBadge>
            <GameBadge tone="success">已核实 1.0.0</GameBadge>
            <GameBadge tone="warning">示例预算</GameBadge>
            <GameBadge tone="danger">超预算</GameBadge>
            <GameBadge tone="neutral" size="sm">
              1,248 宝石
            </GameBadge>
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-010 · Tag（支持移除）" data-testid="ui-010">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <Tag
                  key={t}
                  tone={t === "法术" ? "arcane" : t === "图腾" ? "cyan" : "gold"}
                  onRemove={() => setTags((prev) => prev.filter((item) => item !== t))}
                  removeLabel={`移除 ${t}`}
                >
                  {t}
                </Tag>
              ))}
              {tags.length === 0 ? (
                <OrnateButton
                  size="xs"
                  variant="ghost"
                  onClick={() => setTags(["元素", "法术", "图腾", "中高预算"])}
                >
                  恢复全部标签
                </OrnateButton>
              ) : null}
            </div>
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="featured"
          title="UI-011 · OrnatePanel"
          subtitle="组合标题、金属分割线与页脚"
          headerActions={
            <GameBadge tone="gold" size="sm">
              Featured
            </GameBadge>
          }
          footer={
            <div className="flex items-center justify-between ds-type-caption text-[var(--ds-text-muted)]">
              <span>页脚摘要区</span>
              <span className="ds-type-numeric text-[var(--ds-gold-bright)]">PoE2 1.0.0</span>
            </div>
          }
          data-testid="ui-011"
        >
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            OrnatePanel 为数据工作台与侧边公告区提供统一样式与信息层次。
          </p>
        </OrnatePanel>
      </div>

      {/* UI-012, UI-013, UI-014, UI-015 */}
      <OrnatePanel
        variant="ornate"
        title="UI-012 – UI-015 · Tooltip / Dialog / Drawer / DropdownMenu"
        subtitle="完整浮层、模态与键盘焦点控制"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div data-testid="ui-012">
            <Tooltip content="快捷键：按 Esc 可关闭提示" placement="top">
              <OrnateButton variant="secondary" size="sm">
                悬停或聚焦 Tooltip
              </OrnateButton>
            </Tooltip>
          </div>

          <div data-testid="ui-013">
            <OrnateButton variant="primary" size="sm" onClick={() => setDialogOpen(true)}>
              打开 Dialog 弹窗
            </OrnateButton>
          </div>

          <div data-testid="ui-014">
            <OrnateButton variant="arcane" size="sm" onClick={() => setDrawerOpen(true)}>
              打开 Drawer 收藏抽屉
            </OrnateButton>
          </div>

          <div data-testid="ui-015">
            <DropdownMenu
              triggerLabel="导入 / 导出"
              items={[
                {
                  id: "export",
                  label: "导出构筑 JSON",
                  icon: <Download className="h-3.5 w-3.5" />,
                  onSelect: () => setMenuStatus("已触发：导出构筑 JSON"),
                },
                {
                  id: "clone",
                  label: "复制当前方案",
                  icon: <Shield className="h-3.5 w-3.5" />,
                  onSelect: () => setMenuStatus("已触发：复制当前方案"),
                },
                {
                  id: "delete",
                  label: "删除方案",
                  danger: true,
                  dividerBefore: true,
                  icon: <Trash2 className="h-3.5 w-3.5" />,
                  onSelect: () => setMenuStatus("已触发：删除方案"),
                },
              ]}
            />
          </div>

          <span className="ds-type-caption text-[var(--ds-route-a)]" data-testid="menu-status">
            {menuStatus}
          </span>
        </div>
      </OrnatePanel>

      {/* UI-016, UI-017, UI-018 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <OrnatePanel variant="plain" title="UI-016 · Skeleton" data-testid="ui-016">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" className="w-3/4" />
                <Skeleton variant="text" className="w-1/2" />
              </div>
            </div>
            <Skeleton variant="card" height={64} />
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-017 · Toast" data-testid="ui-017">
          <div className="space-y-3">
            <Toast
              tone="success"
              title="方案已保存至本地收藏"
              description="Zealot's Oath 电弧图腾方案（102 点）"
            />
            <OrnateButton size="sm" variant="secondary" onClick={() => setShowToast(true)}>
              触发右上/右下悬浮 Toast
            </OrnateButton>
          </div>
        </OrnatePanel>

        <OrnatePanel variant="plain" title="UI-018 · ScrollArea" data-testid="ui-018">
          <ScrollArea maxHeight={148}>
            <div className="space-y-1.5">
              {Array.from({ length: 10 }, (_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2.5 py-1.5 ds-type-caption"
                >
                  <span className="text-[var(--ds-text-primary)]">收藏 BD 条目 #{idx + 1}</span>
                  <span className="ds-type-numeric text-[var(--ds-gold-primary)]">
                    {96 + idx} pts
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </OrnatePanel>
      </div>

      {/* UI-019 & UI-020 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div data-testid="ui-019">
          <EmptyState
            title="UI-019 · EmptyState：暂无匹配装备"
            description="尝试放宽属性需求或清空当前稀有度筛选条件。"
            action={
              <OrnateButton size="sm" variant="secondary" onClick={() => setSearchValue("")}>
                重置检索条件
              </OrnateButton>
            }
          />
        </div>

        <div data-testid="ui-020">
          <ErrorState
            title="UI-020 · ErrorState：JSON 导入校验失败"
            code="DANGLING_EDGE"
            message={`节点连线引用了不存在的目标节点（已点击重试 ${retryCount} 次）。`}
            onRetry={() => setRetryCount((c) => c + 1)}
          />
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="导入天赋树构筑 JSON"
        description="支持 D03 原始图结构与 D06 规划导出包，按 Esc 键可关闭。"
        footer={
          <>
            <OrnateButton variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
              取消
            </OrnateButton>
            <OrnateButton variant="primary" size="sm" onClick={() => setDialogOpen(false)}>
              确认导入
            </OrnateButton>
          </>
        }
      >
        <p className="ds-type-small text-[var(--ds-text-secondary)]">
          该弹窗由 <code className="text-[var(--ds-gold-bright)]">Dialog (UI-013)</code> 渲染，基于{" "}
          <code className="text-[var(--ds-gold-bright)]">OrnateFrame</code> 呈现古典暗金雕花边框。
        </p>
      </Dialog>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title="我的收藏（1024px 抽屉模式）">
        <div className="space-y-3">
          <p className="ds-type-small text-[var(--ds-text-secondary)]">
            当视口宽度降至 1024–1279px 时，右侧收藏面板自动收拢为此抽屉组件（UI-014）。
          </p>
          <OrnateButton size="sm" variant="secondary" onClick={() => setDrawerOpen(false)}>
            收起收藏抽屉
          </OrnateButton>
        </div>
      </Drawer>

      {showToast ? (
        <ToastViewport>
          <Toast
            tone="info"
            title="已触发检索演示"
            description={`关键词：${searchValue || "全部"}`}
            onDismiss={() => setShowToast(false)}
          />
        </ToastViewport>
      ) : null}
    </div>
  );
}
