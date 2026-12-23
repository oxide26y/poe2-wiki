import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Home, Layers, Sparkles } from "lucide-react";
import {
  BuildTagGroup,
  CharacterArtwork,
  DatabaseEntryCard,
  DatabaseEntryGrid,
  DesktopAppShell,
  FeaturedBuildBanner,
  GameBadge,
  OrnatePanel,
  SeasonBadge,
  SeasonHeroBanner,
  SeasonQuickLinks,
  SectionHeader,
} from "@/design-system";
import {
  getOfficialAscendancyCatalog,
  getOfficialClassCatalog,
  getOfficialItemCatalog,
  getOfficialPassiveTreeGraph,
  getOfficialSkillCatalog,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

export const metadata: Metadata = {
  title: "首页组件 Showcase（SHOW-008） · PoE2 Wiki 设计系统",
  description:
    "展示 Web PC V1.0 首页核心业务组件：SeasonHeroBanner、DatabaseEntryGrid、FeaturedBuildBanner、CharacterArtwork、BuildTagGroup 与 SectionHeader。",
};

const SHOWCASE_NAV_LINKS = [
  { label: "总览", href: "/design-system" },
  { label: "UI Kit", href: "/design-system/ui-kit" },
  { label: "首页组件", href: "/design-system/home", active: true },
  { label: "天赋树", href: "/design-system/passive-tree" },
  { label: "工作台", href: "/design-system/workspace" },
  { label: "收藏夹", href: "/design-system/favorites" },
] as const;

export default async function DesignSystemHomeShowcasePage() {
  const [treeGraph, ascendancyCatalog, classCatalog, skillCatalog, itemCatalog, articles] =
    await Promise.all([
      getOfficialPassiveTreeGraph(),
      getOfficialAscendancyCatalog(),
      getOfficialClassCatalog(),
      getOfficialSkillCatalog(),
      getOfficialItemCatalog(),
      getPublishedWikiArticles(),
    ]);

  const gameVersion = treeGraph.metadata.gameVersion;
  const nodeCount = treeGraph.nodes.length;
  const classCount = classCatalog.classes.length;
  const ascendancyCount = ascendancyCatalog.ascendancies.length;
  const ascendancyNodeCount = ascendancyCatalog.ascendancies.reduce(
    (sum, item) => sum + item.graph.nodes.length,
    0
  );
  const skillCount = skillCatalog.gems.length;
  const itemCount = itemCatalog.items.length;
  const articleCount = articles.length;

  const statsSummary = `${nodeCount.toLocaleString("en-US")} 天赋节点 · ${classCount} 职业 / ${ascendancyCount} 升华 · ${skillCount.toLocaleString("en-US")} 技能 · ${itemCount.toLocaleString("en-US")} 装备`;

  const quickLinks = [
    { label: "机制百科", href: "/mechanics", badge: `${articleCount}` },
    { label: "技能宝石", href: "/skills", badge: `${skillCount.toLocaleString("en-US")}` },
    { label: "装备暗金", href: "/items", badge: `${itemCount.toLocaleString("en-US")}` },
    { label: "职业升华", href: "/classes", badge: `${classCount}` },
  ];

  const databaseEntries = [
    {
      title: "技能数据库",
      description: "主动技能、辅助宝石、标签检索与技能链精力消耗模拟",
      href: "/skills",
      countLabel: `${skillCount.toLocaleString("en-US")} 宝石`,
      badgeTone: "cyan" as const,
      artworkSrc: "/assets/home/entry-skills-art.jpg",
      artworkAlt: "技能宝石与闪电法术能量插画",
    },
    {
      title: "装备数据库",
      description: "武器防具基底、属性门槛、词缀与传奇暗金图鉴",
      href: "/items",
      countLabel: `${itemCount.toLocaleString("en-US")} 物品`,
      badgeTone: "gold" as const,
      artworkSrc: "/assets/home/entry-items-art.jpg",
      artworkAlt: "流放之路 2 古典流金头盔暗金装备插画",
    },
    {
      title: "百科与职业全书",
      description: "护盾护甲、异常公式、受击回馈及 12 基础职业升华分支",
      href: "/mechanics",
      countLabel: `${articleCount} 词条 · ${classCount} 职业`,
      badgeTone: "arcane" as const,
      artworkSrc: "/assets/home/entry-wiki-art.jpg",
      artworkAlt: "古老暗金机制典籍与星象符文插画",
    },
  ];

  return (
    <DesktopAppShell
      activeHref="/"
      maxWidth="2560"
      headerProps={{
        eyebrow: "DESIGN SYSTEM SHOWCASE · SHOW-008",
        title: "首页业务组件规范（Homepage Components）",
        subtitle:
          "接入真实 wiki-repository 数据源验证 Hero 横幅、数据库入口网格、构筑推荐与分节标题",
        badgeText: `PoE2 ${gameVersion}`,
      }}
      footerProps={{
        versionLabel: `Design System Showcase · SHOW-008 · PoE2 ${gameVersion}`,
      }}
    >
      <div data-testid="show-008" className="min-w-0 space-y-6">
        {/* Compact Showcase Breadcrumb */}
        <nav
          aria-label="设计系统 Showcase 导航"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-panel)] px-3.5 py-2"
        >
          <div className="flex flex-wrap items-center gap-1.5 ds-type-caption text-[var(--ds-text-muted)]">
            <Home className="h-3.5 w-3.5 text-[var(--ds-gold-primary)]" aria-hidden="true" />
            <Link href="/design-system" className="hover:text-[var(--ds-gold-bright)]">
              设计系统总览
            </Link>
            <span>/</span>
            <Link href="/design-system/ui-kit" className="hover:text-[var(--ds-gold-bright)]">
              UI Kit
            </Link>
            <span>/</span>
            <span className="font-medium text-[var(--ds-gold-bright)]">SHOW-008 首页组件</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SHOWCASE_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "active" in item && item.active
                    ? "rounded-[var(--ds-radius-xs)] border border-[var(--ds-gold-primary)] bg-[var(--ds-bg-elevated)] px-2 py-0.5 ds-type-caption font-medium text-[var(--ds-gold-bright)]"
                    : "rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2 py-0.5 ds-type-caption text-[var(--ds-text-secondary)] hover:border-[var(--ds-gold-border)] hover:text-[var(--ds-gold-bright)]"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* 1. SeasonHeroBanner + SeasonBadge + SeasonQuickLinks */}
        <section aria-label="版本主视觉与快捷直达" className="space-y-4">
          <SectionHeader
            title="1. SeasonHeroBanner · SeasonBadge · SeasonQuickLinks"
            subtitle="HOME-001 ~ HOME-003 · 版本标识、统计摘要与底部竖线分隔快捷入口"
            badgeText="真实仓库统计"
            icon={<Sparkles className="h-4 w-4" />}
            moreHref="/passive-tree"
            moreLabel="前往天赋规划器"
          />

          <SeasonHeroBanner
            badgeLabel={`PoE2 ${gameVersion} 官方导出已核实`}
            title="星界工作台 · 中文百科与构筑门户"
            subtitle={`完整接入 ${nodeCount.toLocaleString("en-US")} 个官方主树节点、${ascendancyCount} 支升华（${ascendancyNodeCount} 节点）、${skillCount.toLocaleString("en-US")} 颗技能宝石与 ${itemCount.toLocaleString("en-US")} 件装备图鉴。`}
            statsSummary={statsSummary}
            ctaLabel="进入天赋树规划器"
            ctaHref="/passive-tree"
            quickLinks={quickLinks}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <OrnatePanel
              title="SeasonBadge 独立变体（HOME-002）"
              subtitle="菱形版本徽章与语义色调"
              padding="sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <SeasonBadge label={`PoE2 ${gameVersion} 官方核实`} tone="gold" />
                <SeasonBadge label="路线数据已同步" tone="cyan" />
                <SeasonBadge label="奥术升华图鉴" tone="arcane" />
                <SeasonBadge label="构建门禁通过" tone="success" diamond={false} />
              </div>
            </OrnatePanel>

            <OrnatePanel
              title="SeasonQuickLinks 独立导航条（HOME-003）"
              subtitle="竖线分隔 + 真实词条计数"
              padding="sm"
            >
              <SeasonQuickLinks items={quickLinks} />
            </OrnatePanel>
          </div>
        </section>

        {/* 2. DatabaseEntryGrid + DatabaseEntryCard */}
        <section aria-label="数据库三栏入口网格" className="space-y-4">
          <SectionHeader
            title="2. DatabaseEntryGrid · DatabaseEntryCard"
            subtitle="HOME-004 ~ HOME-005 · 32% 暗黑奇幻插画左栏 + 右侧衬线标题与实时数量徽章"
            badgeText={`${skillCount + itemCount + articleCount} 条数据`}
            icon={<Layers className="h-4 w-4" />}
            moreHref="/search"
            moreLabel="全站检索"
          />

          <DatabaseEntryGrid items={databaseEntries} />

          <OrnatePanel
            title="DatabaseEntryCard 独立单卡示例"
            subtitle="支持独立复用在侧栏或专题页入口"
            padding="sm"
          >
            <div className="max-w-md">
              <DatabaseEntryCard
                title="官方天赋树主盘"
                description={`支持 ${nodeCount.toLocaleString("en-US")} 节点搜索、A* 最短路径与多方案路线对比`}
                href="/passive-tree"
                countLabel={`${nodeCount.toLocaleString("en-US")} 节点`}
                badgeTone="cyan"
                artworkSrc="/assets/home/entry-wiki-art.jpg"
                artworkAlt="流放之路 2 天赋树星盘与典籍插画"
              />
            </div>
          </OrnatePanel>
        </section>

        {/* 3. FeaturedBuildBanner + CharacterArtwork + BuildTagGroup */}
        <section aria-label="推荐构筑横幅与立绘组件" className="space-y-4">
          <SectionHeader
            title="3. FeaturedBuildBanner · CharacterArtwork · BuildTagGroup"
            subtitle="HOME-006 ~ HOME-008 · 构筑推荐横幅、分离式角色立绘框与构筑属性标签组"
            badgeText={`${classCount} 职业`}
            icon={<Compass className="h-4 w-4" />}
            moreHref="/classes"
            moreLabel="职业升华总览"
          />

          <FeaturedBuildBanner
            badgeLabel="构筑示例 · 官方升华路线"
            title="魔巫 Sorceress · 风暴编织者（Stormweaver）法术构筑导览"
            description="结合官方 PoE2 升华天赋盘与主树基石「狂热誓言 Zealot's Oath (#52) / 异灵之体 CI (#56349)」，可直接跳转到交互画布检验最优连接路线。"
            tags={[
              { label: "Sorceress · 魔巫", tone: "arcane", active: true },
              { label: "元素 / 法术", tone: "cyan" },
              { label: "能量护盾 ES", tone: "gold" },
              { label: `PoE2 ${gameVersion} 已核实`, tone: "default" },
            ]}
            ctaLabel="打开升华天赋盘"
            ctaHref="/passive-tree?asc=Sorceress1"
            secondaryLabel="查看魔巫职业页"
            secondaryHref="/classes/sorceress"
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <OrnatePanel
              title="CharacterArtwork 独立立绘框（HOME-007）"
              subtitle="分离式暗黑遮罩 + 受控魔法辉光"
              padding="sm"
            >
              <div className="grid grid-cols-3 gap-3">
                <CharacterArtwork
                  src="/assets/home/featured-sorceress-art.jpg"
                  alt="魔巫奥术蓝辉光立绘"
                  tone="arcane-blue"
                  className="h-28 w-full [&_img]:object-cover [&_img]:object-top"
                />
                <CharacterArtwork
                  src="/assets/home/entry-skills-art.jpg"
                  alt="技能宝石青色路线辉光"
                  tone="route-a"
                  className="h-28 w-full"
                />
                <CharacterArtwork
                  src="/assets/home/entry-items-art.jpg"
                  alt="暗金装备流金辉光"
                  tone="gold"
                  className="h-28 w-full"
                />
              </div>
            </OrnatePanel>

            <OrnatePanel
              title="BuildTagGroup 独立标签组（HOME-008）"
              subtitle="语义色调 + 截断数量控制（maxVisible）"
              padding="sm"
            >
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="ds-type-caption text-[var(--ds-text-muted)]">完整标签组</div>
                  <BuildTagGroup
                    tags={[
                      { label: "风暴编织者", tone: "arcane", active: true },
                      { label: "感电连锁", tone: "cyan" },
                      { label: "能量护盾", tone: "gold" },
                      { label: "开荒友好", tone: "default" },
                    ]}
                  />
                </div>
                <div className="space-y-1">
                  <div className="ds-type-caption text-[var(--ds-text-muted)]">
                    已核实机制词条示例（前 3 篇）
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {articles.slice(0, 3).map((article) => (
                      <GameBadge key={article.frontmatter.id} tone="gold" size="sm">
                        {article.frontmatter.title}
                      </GameBadge>
                    ))}
                  </div>
                </div>
              </div>
            </OrnatePanel>
          </div>
        </section>
      </div>
    </DesktopAppShell>
  );
}
