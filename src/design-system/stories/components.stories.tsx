import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Flame, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import {
  Checkbox,
  EmptyState,
  ErrorState,
  GameBadge,
  GameTabs,
  IconButton,
  Input,
  OrnateButton,
  OrnatePanel,
  RadioGroup,
  SearchInput,
  Select,
  Skeleton,
  Tag,
  Toast,
  Tooltip,
} from "@/design-system";

function ButtonsAndFeedbackShowcase() {
  const [tab, setTab] = React.useState("overview");

  return (
    <div className="space-y-6">
      <OrnatePanel
        variant="ornate"
        title="按钮体系（OrnateButton & IconButton）"
        subtitle="5 语义变体 × 桌面工具栏图标按钮"
      >
        <div className="flex flex-wrap items-center gap-3">
          <OrnateButton variant="primary" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
            Primary 主操作
          </OrnateButton>
          <OrnateButton variant="secondary">Secondary 次级</OrnateButton>
          <OrnateButton variant="arcane" leftIcon={<Flame className="h-3.5 w-3.5" />}>
            Arcane 推荐路线
          </OrnateButton>
          <OrnateButton variant="ghost">Ghost 工具</OrnateButton>
          <OrnateButton variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
            Danger 删除
          </OrnateButton>
          <Tooltip content="新建路线方案">
            <IconButton aria-label="新建方案" icon={<Plus className="h-4 w-4" />} />
          </Tooltip>
        </div>
      </OrnatePanel>

      <OrnatePanel variant="plain" title="标签、徽章与切换页签">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <GameBadge tone="gold">PoE2 0.4.0g</GameBadge>
            <GameBadge tone="arcane">星界核心</GameBadge>
            <GameBadge tone="cyan">方案 A</GameBadge>
            <GameBadge tone="success">已核实</GameBadge>
            <GameBadge tone="warning">预算超限</GameBadge>
            <GameBadge tone="danger">不可达</GameBadge>
            <Tag tone="gold">闪电法术</Tag>
            <Tag tone="arcane">能量护盾</Tag>
          </div>
          <GameTabs
            value={tab}
            onValueChange={setTab}
            items={[
              { value: "overview", label: "总览" },
              { value: "nodes", label: "核心节点" },
              { value: "compare", label: "方案对比" },
            ]}
          />
        </div>
      </OrnatePanel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Toast
          tone="success"
          title="方案已保存至本地"
          description="当前天赋规划记录已写入浏览器持久化存储。"
        />
        <div className="space-y-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-4">
          <Skeleton variant="rect" className="h-5 w-40" />
          <Skeleton variant="text" className="w-full" />
          <Skeleton variant="text" className="w-3/4" />
        </div>
      </div>
    </div>
  );
}

function FormsAndStatesShowcase() {
  const [query, setQuery] = React.useState("");
  const [ascendancy, setAscendancy] = React.useState("stormweaver");
  const [checked, setChecked] = React.useState(true);
  const [mode, setMode] = React.useState("shortest");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <OrnatePanel variant="ornate" title="表单控件（Input / Select / Checkbox / Radio）">
        <div className="space-y-4">
          <Input
            label="方案名称"
            placeholder="例如：风暴编织者 · 92 级电球开荒"
            leftSlot={<Search className="h-4 w-4" />}
          />
          <SearchInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery("")}
            placeholder="搜索天赋节点、技能宝石或装备词缀..."
          />
          <Select
            label="目标升华职业"
            value={ascendancy}
            onValueChange={setAscendancy}
            options={[
              { value: "stormweaver", label: "风暴编织者 Stormweaver" },
              { value: "chronomancer", label: "时术师 Chronomancer" },
              { value: "deadeye", label: "锐眼 Deadeye" },
            ]}
          />
          <Checkbox
            label="优先保留能量护盾与魔力回复节点"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />
          <RadioGroup
            name="route-mode"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: "shortest", label: "最少点数最短路" },
              { value: "balanced", label: "攻防收益均衡" },
            ]}
          />
        </div>
      </OrnatePanel>

      <div className="space-y-4">
        <EmptyState
          title="尚未添加对比方案"
          description="点击下方按钮创建第一条天赋树路线，系统将自动计算最短路径与收益评分。"
          action={<OrnateButton variant="primary">新建示例方案</OrnateButton>}
        />
        <ErrorState
          title="数据校验异常"
          message="示例错误态：导入的 JSON 缺少必需字段 startNodeId。"
          onRetry={() => undefined}
        />
      </div>
    </div>
  );
}

const meta: Meta<typeof ButtonsAndFeedbackShowcase> = {
  title: "Design System/02 Core Components",
  component: ButtonsAndFeedbackShowcase,
};

export default meta;

type Story = StoryObj<typeof ButtonsAndFeedbackShowcase>;

export const ButtonsBadgesAndFeedback: Story = {};

export const FormsAndStates: Story = {
  render: () => <FormsAndStatesShowcase />,
};
