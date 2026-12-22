import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Compass } from "lucide-react";
import {
  BuildTagGroup,
  DatabaseEntryGrid,
  FeaturedBuildBanner,
  SeasonHeroBanner,
  SectionHeader,
} from "@/design-system";

const DATABASE_ENTRIES = [
  {
    title: "技能数据库",
    description: "主动技能、辅助宝石、标签检索与技能链精力消耗模拟",
    href: "/skills",
    countLabel: "691 宝石",
    badgeTone: "cyan" as const,
    artworkSrc: "/assets/home/entry-skills-art.svg",
    artworkAlt: "技能宝石插画",
  },
  {
    title: "装备数据库",
    description: "武器防具基底、属性门槛、词缀与传奇暗金图鉴",
    href: "/items",
    countLabel: "1,105 物品",
    badgeTone: "gold" as const,
    artworkSrc: "/assets/home/entry-items-art.svg",
    artworkAlt: "装备暗金插画",
  },
  {
    title: "百科与职业全书",
    description: "护盾护甲、异常公式、受击回馈及 12 基础职业升华分支",
    href: "/mechanics",
    countLabel: "12 词条 · 12 职业",
    badgeTone: "arcane" as const,
    artworkSrc: "/assets/home/entry-wiki-art.svg",
    artworkAlt: "百科典籍插画",
  },
];

function HomeComponentsShowcase() {
  return (
    <div className="space-y-8">
      <SeasonHeroBanner
        badgeLabel="PoE2 0.4.0g · The Third Edict"
        title="流放之路 2 暗黑编年史与天赋工作台"
        subtitle="一站式检索官方 4,481 节点天赋树、职业升华、技能宝石、暗金装备与多方案路径规划。"
        statsSummary="4,481 天赋节点 · 12 职业 · 691 技能 · 1,105 装备"
        ctaLabel="进入天赋规划器"
        ctaHref="/passive-tree"
        quickLinks={[
          { label: "机制百科", href: "/mechanics", badge: "12" },
          { label: "技能宝石", href: "/skills", badge: "691" },
          { label: "装备暗金", href: "/items", badge: "1,105" },
          { label: "职业升华", href: "/classes", badge: "12" },
        ]}
      />

      <SectionHeader
        title="核心数据库入口"
        subtitle="基于项目真实数据快照驱动的三大检索入口"
        badgeText="DATABASE"
        icon={<Compass className="h-4 w-4" />}
      />

      <DatabaseEntryGrid items={DATABASE_ENTRIES} />

      <FeaturedBuildBanner
        badgeLabel="构筑示例 · 女巫 / 风暴编织者"
        title="风暴编织者 · 双重感电电球开荒"
        description="兼顾能量护盾与高频率感电覆盖，适合 0.4.0g 异界开荒与首领攻坚。"
        ctaLabel="在天赋树中查看路线"
        ctaHref="/passive-tree"
        secondaryLabel="查看升华详情"
        secondaryHref="/classes"
        tags={[
          { label: "闪电法术", tone: "cyan" },
          { label: "能量护盾", tone: "arcane" },
          { label: "开荒推荐", tone: "gold" },
        ]}
      />

      <BuildTagGroup
        tags={[
          { label: "开荒 BD", tone: "gold" },
          { label: "高频感电", tone: "cyan" },
          { label: "星界护盾", tone: "arcane" },
          { label: "低造价", tone: "default" },
        ]}
      />
    </div>
  );
}

const meta: Meta<typeof HomeComponentsShowcase> = {
  title: "Design System/03 Home & Layout",
  component: HomeComponentsShowcase,
};

export default meta;

type Story = StoryObj<typeof HomeComponentsShowcase>;

export const HomepageModules: Story = {};
