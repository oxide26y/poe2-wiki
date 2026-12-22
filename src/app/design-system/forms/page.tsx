"use client";

import * as React from "react";
import { Shield, Sparkles } from "lucide-react";
import {
  Checkbox,
  GameBadge,
  Input,
  MetalDivider,
  OrnateButton,
  OrnatePanel,
  RadioGroup,
  SearchInput,
  Select,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export default function DesignSystemFormsPage() {
  const [buildTitle, setBuildTitle] = React.useState("风暴编织者 · 电弧导雷");
  const [pointBudget, setPointBudget] = React.useState("108");
  const [searchQuery, setSearchQuery] = React.useState("Zealot's Oath");
  const [lastSearch, setLastSearch] = React.useState("Zealot's Oath");
  const [selectedClass, setSelectedClass] = React.useState("sorceress");
  const [selectedLeague, setSelectedLeague] = React.useState("ea-0-1");
  const [routeA, setRouteA] = React.useState(true);
  const [routeB, setRouteB] = React.useState(true);
  const [routeC, setRouteC] = React.useState(false);
  const [routeD, setRouteD] = React.useState(false);
  const [solverMode, setSolverMode] = React.useState("steiner");

  const budgetNum = Number(pointBudget);
  const budgetError =
    Number.isNaN(budgetNum) || budgetNum < 1 || budgetNum > 123
      ? "预算点数需在 1 – 123 之间（PoE2 主树上限）"
      : undefined;

  return (
    <ShowcaseShell
      title="表单控件 Forms（UI-003 – UI-007）"
      subtitle="Input、SearchInput、暗黑键盘 Select、路线色 Checkbox 与 RadioGroup 完整交互演示"
      showId="SHOW-005"
      badgeText="5 Form Controls"
      testId="show-005"
    >
      {/* Input & SearchInput */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="ornate"
          title="UI-003 · Input（文本与数值输入）"
          subtitle="支持 sm / md / lg 尺寸、label、hint、error 与左右插槽"
        >
          <div className="space-y-4">
            <Input
              label="构筑名称"
              size="md"
              value={buildTitle}
              onChange={(e) => setBuildTitle(e.target.value)}
              leftSlot={<Sparkles className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" />}
              hint="将用于本地收藏夹与导出 JSON 文件名"
            />
            <Input
              label="主天赋树点数上限"
              size="sm"
              value={pointBudget}
              onChange={(e) => setPointBudget(e.target.value)}
              error={budgetError}
              hint={budgetError ? undefined : "输入 >123 可实时预览错误校验态"}
              rightSlot={
                <span className="ds-type-numeric text-xs text-[var(--ds-gold-primary)]">pts</span>
              }
            />
            <Input
              label="禁用态输入框"
              size="lg"
              defaultValue="PoE2 Early Access 0.1.x"
              disabled
              leftSlot={<Shield className="h-3.5 w-3.5 text-[var(--ds-text-muted)]" />}
            />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="ornate"
          title="UI-004 · SearchInput（带清除与提交动作）"
          subtitle="用于技能、装备与天赋节点快速过滤，支持一键清空"
        >
          <div className="space-y-4">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              actionLabel="检索"
              onSubmitAction={() => setLastSearch(searchQuery || "(空)")}
              placeholder="搜索核心天赋、技能宝石或暗金装备..."
            />

            <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--ds-text-muted)]">实时输入值</span>
                <code className="text-[var(--ds-gold-bright)]">{searchQuery || "(空)"}</code>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--ds-text-muted)]">最近提交关键词</span>
                <code className="text-[var(--ds-route-a)]">{lastSearch}</code>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Mind over Matter", "Chaos Inoculation", "Eldritch Battery"].map((preset) => (
                <OrnateButton
                  key={preset}
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setSearchQuery(preset);
                    setLastSearch(preset);
                  }}
                >
                  填入：{preset}
                </OrnateButton>
              ))}
            </div>
          </div>
        </OrnatePanel>
      </div>

      {/* Select, Checkbox, RadioGroup */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrnatePanel
          variant="plain"
          title="UI-005 · Select（暗黑键盘下拉）"
          subtitle="支持 ArrowUp/Down、Enter 选中与 Esc 收起"
        >
          <div className="space-y-4">
            <Select
              label="基础职业起点"
              value={selectedClass}
              onValueChange={setSelectedClass}
              options={[
                { value: "warrior", label: "战士 Warrior" },
                { value: "sorceress", label: "魔巫 Sorceress" },
                { value: "witch", label: "女巫 Witch" },
                { value: "monk", label: "武僧 Monk" },
                { value: "ranger", label: "游侠 Ranger" },
                { value: "mercenary", label: "佣兵 Mercenary" },
              ]}
            />
            <Select
              label="数据适用版本"
              value={selectedLeague}
              onValueChange={setSelectedLeague}
              options={[
                { value: "ea-0-1", label: "Early Access 0.1.x（当前）" },
                { value: "ea-0-2", label: "Early Access 0.2.x（预告）" },
              ]}
            />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="UI-006 · Checkbox（路线指示复选框）"
          subtitle="支持 gold / route-a / route-b / route-c / route-d 五色指示"
        >
          <div className="space-y-3">
            <Checkbox
              tone="route-a"
              label="显示方案 A（主路线）"
              description="青蓝高亮 · 102 点"
              checked={routeA}
              onChange={(e) => setRouteA(e.target.checked)}
            />
            <Checkbox
              tone="route-b"
              label="显示方案 B（高伤对照）"
              description="紫电高亮 · 111 点"
              checked={routeB}
              onChange={(e) => setRouteB(e.target.checked)}
            />
            <Checkbox
              tone="route-c"
              label="显示方案 C（低造价过渡）"
              checked={routeC}
              onChange={(e) => setRouteC(e.target.checked)}
            />
            <Checkbox
              tone="route-d"
              label="显示方案 D（生存向护盾）"
              checked={routeD}
              onChange={(e) => setRouteD(e.target.checked)}
            />
            <Checkbox
              tone="gold"
              label="锁定只读示例（disabled）"
              disabled
              checked={false}
              onChange={() => {}}
            />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="UI-007 · RadioGroup（单选策略组）"
          subtitle="用于互斥路径算法或排序方式切换"
        >
          <RadioGroup
            name="showcase-solver-mode"
            label="天赋树路径求解策略"
            value={solverMode}
            onValueChange={setSolverMode}
            options={[
              {
                value: "steiner",
                label: "多目标 Steiner 近似",
                description: "共享公共节点去重，优先节省总点数",
              },
              {
                value: "dijkstra",
                label: "Dijkstra 加权最短路",
                description: "按属性权重优先经过高收益过路点",
              },
              {
                value: "bfs",
                label: "BFS 最少跳数",
                description: "纯拓扑最短路径，适合快速验证连通性",
              },
            ]}
          />
        </OrnatePanel>
      </div>

      {/* Live Form Telemetry */}
      <OrnatePanel
        variant="plain"
        title="实时表单状态摘要"
        subtitle="验证 5 类受控表单组件双向绑定与状态同步"
        headerActions={<GameBadge tone="gold">Live State</GameBadge>}
      >
        <MetalDivider variant="plain" className="mb-3" />
        <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2">
            <div className="text-[var(--ds-text-muted)]">构筑 / 点数</div>
            <div className="mt-0.5 truncate font-medium text-[var(--ds-gold-bright)]">
              {buildTitle} ({pointBudget} pts)
            </div>
          </div>
          <div className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2">
            <div className="text-[var(--ds-text-muted)]">职业 / 版本</div>
            <div className="mt-0.5 font-medium text-[var(--ds-text-primary)]">
              {selectedClass} · {selectedLeague}
            </div>
          </div>
          <div className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2">
            <div className="text-[var(--ds-text-muted)]">激活路线</div>
            <div className="mt-0.5 font-medium text-[var(--ds-route-a)]">
              {[routeA && "A", routeB && "B", routeC && "C", routeD && "D"]
                .filter(Boolean)
                .join(" / ") || "无"}
            </div>
          </div>
          <div className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2">
            <div className="text-[var(--ds-text-muted)]">求解算法</div>
            <div className="mt-0.5 font-medium text-[var(--ds-arcane-purple)]">{solverMode}</div>
          </div>
        </div>
      </OrnatePanel>
    </ShowcaseShell>
  );
}
