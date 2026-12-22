import type { Metadata } from "next";
import {
  DESKTOP_BREAKPOINTS,
  DESKTOP_COLOR_TOKENS,
  DESKTOP_GAME_COLORS,
  DESKTOP_RADIUS_TOKENS,
  DESKTOP_SPACING_TOKENS,
  DESKTOP_TYPOGRAPHY_SCALE,
  GameBadge,
  MetalDivider,
  OrnateFrame,
  OrnatePanel,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export const metadata: Metadata = {
  title: "Tokens 设计变量 · PoE2 Wiki Desktop V1.0",
  description:
    "PoE2 Wiki Desktop Design System V1.0（SHOW-002）色彩、字体、间距、圆角、阴影、断点与游戏专属色板展示。",
};

const COLOR_GROUPS: Array<{
  key: (typeof DESKTOP_COLOR_TOKENS)[number]["group"];
  title: string;
  subtitle: string;
}> = [
  { key: "surface", title: "背景层级 Surface", subtitle: "7 级深空黑蓝画布与容器明度阶梯" },
  { key: "gold", title: "古铜暗金 Gold", subtitle: "5 级主强调金属与雕花描边" },
  { key: "text", title: "文字阶梯 Text", subtitle: "3 级羊皮暖白高对比可读文本" },
  { key: "border", title: "边框系统 Border", subtitle: "常规容器与精细分隔线" },
  { key: "arcane", title: "星界魔法 Arcane", subtitle: "星盘光晕与选中高亮" },
  { key: "route", title: "规划路线 Route", subtitle: "多方案天赋路径对比区分色" },
  { key: "semantic", title: "语义状态 Semantic", subtitle: "核实、预警与错误反馈" },
];

const ELEVATION_TOKENS = [
  { name: "shadow-panel", cssVar: "--ds-shadow-panel", usage: "常规面板与卡片立体深度" },
  { name: "shadow-elevated", cssVar: "--ds-shadow-elevated", usage: "弹窗、抽屉与浮层菜单" },
  { name: "glow-gold", cssVar: "--ds-glow-gold", usage: "暗金焦点态与主操作按钮悬浮" },
  {
    name: "glow-arcane-purple",
    cssVar: "--ds-glow-arcane-purple",
    usage: "星界高亮卡与路线 B 激活态",
  },
] as const;

export default function DesignSystemTokensPage() {
  return (
    <ShowcaseShell
      title="Tokens 设计变量体系"
      subtitle="复用 DESKTOP_COLOR_TOKENS 与 --ds-* CSS Custom Properties 的单一事实来源"
      showId="SHOW-002"
      badgeText={`${DESKTOP_COLOR_TOKENS.length} Colors · ${DESKTOP_TYPOGRAPHY_SCALE.length} Type Steps`}
      testId="show-002"
    >
      {/* Colors */}
      <OrnatePanel
        variant="ornate"
        title="色彩系统（TOKEN-001 · 26 色）"
        subtitle="全部色块直接读取 var(--ds-*) 运行时变量，严禁硬编码旧主题色值"
        headerActions={
          <GameBadge tone="gold" diamond>
            --ds-* Runtime
          </GameBadge>
        }
        data-testid="tokens-color-section"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {COLOR_GROUPS.map((group) => {
            const tokens = DESKTOP_COLOR_TOKENS.filter((token) => token.group === group.key);
            return (
              <div
                key={group.key}
                className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] p-3.5 space-y-3"
              >
                <div>
                  <div className="ds-type-small font-semibold text-[var(--ds-gold-primary)]">
                    {group.title}（{tokens.length}）
                  </div>
                  <p className="ds-type-caption text-[var(--ds-text-muted)]">{group.subtitle}</p>
                </div>

                <div className="space-y-2">
                  {tokens.map((token) => (
                    <div
                      key={token.cssVar}
                      className="flex items-center justify-between gap-2.5 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-2.5 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-7 w-7 shrink-0 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-default)]"
                          style={{ backgroundColor: `var(${token.cssVar})` }}
                        />
                        <div className="min-w-0">
                          <code className="block truncate text-xs font-medium text-[var(--ds-text-primary)]">
                            {token.cssVar}
                          </code>
                          <span className="block truncate text-[11px] text-[var(--ds-text-muted)]">
                            {token.usage}
                          </span>
                        </div>
                      </div>
                      <code className="ds-type-numeric shrink-0 text-[11px] text-[var(--ds-gold-bright)]">
                        {token.hex}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </OrnatePanel>

      {/* Typography + Spacing & Radius */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="plain"
          title="字体与 9 级字号阶梯（TOKEN-002）"
          subtitle="展示标题 Cinzel + 思源宋体 / 正文 Inter + 思源黑体 / 数值 JetBrains Mono"
          data-testid="tokens-typography-section"
        >
          <div className="space-y-3">
            {DESKTOP_TYPOGRAPHY_SCALE.map((spec) => (
              <div
                key={spec.key}
                className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--ds-border-subtle)] pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className={`${spec.className} truncate text-[var(--ds-text-primary)]`}>
                    流放之路 2 · PoE2 Codex ({spec.key})
                  </div>
                  <div className="ds-type-caption text-[var(--ds-text-muted)]">
                    .{spec.className} · {spec.usage}
                  </div>
                </div>
                <code className="ds-type-numeric shrink-0 text-xs text-[var(--ds-gold-primary)]">
                  {spec.sizePx}/{spec.lineHeightPx}px · {spec.family}
                </code>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 bg-[var(--ds-bg-input)] px-3 py-2.5">
              <span className="ds-type-small text-[var(--ds-text-secondary)]">
                等宽数值 .ds-type-numeric
              </span>
              <span className="ds-type-numeric text-sm font-semibold text-[var(--ds-route-a)]">
                102 / 123 pts · +142.5% DPS · 35 Divine
              </span>
            </div>
          </div>
        </OrnatePanel>

        <div className="space-y-4">
          <OrnatePanel
            variant="plain"
            title="间距阶梯（TOKEN-003）与圆角（TOKEN-004）"
            subtitle="4px 基准栅格与克制硬朗微圆角（2px–6px）"
            data-testid="tokens-spacing-radius-section"
          >
            <div className="space-y-4">
              <div className="space-y-2">
                {DESKTOP_SPACING_TOKENS.map((px) => (
                  <div key={px} className="flex items-center gap-3">
                    <code className="ds-type-numeric w-12 text-xs text-[var(--ds-text-secondary)]">
                      {px}px
                    </code>
                    <div
                      className="h-3 rounded-[var(--ds-radius-xs)] bg-[var(--ds-gold-primary)]"
                      style={{ width: `${Math.min(px * 4.5, 240)}px` }}
                    />
                  </div>
                ))}
              </div>

              <MetalDivider variant="plain" />

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {DESKTOP_RADIUS_TOKENS.map((rad) => (
                  <div
                    key={rad.name}
                    className="flex flex-col items-center justify-center gap-1 border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] p-3 text-center"
                    style={{ borderRadius: `var(${rad.cssVar})` }}
                  >
                    <span className="ds-type-caption font-medium text-[var(--ds-text-primary)]">
                      {rad.name}
                    </span>
                    <code className="ds-type-numeric text-xs text-[var(--ds-gold-bright)]">
                      {rad.px}px
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </OrnatePanel>

          <OrnatePanel
            variant="plain"
            title="阴影与受控光晕（TOKEN-005 / TOKEN-006）"
            subtitle="暗黑层次与暗金/星界高亮反馈"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ELEVATION_TOKENS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-panel)] p-3"
                  style={{ boxShadow: `var(${item.cssVar})` }}
                >
                  <code className="block text-xs font-semibold text-[var(--ds-gold-bright)]">
                    {item.cssVar}
                  </code>
                  <p className="ds-type-caption mt-1 text-[var(--ds-text-muted)]">{item.usage}</p>
                </div>
              ))}
            </div>
          </OrnatePanel>
        </div>
      </div>

      {/* Breakpoints & Game Colors */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnateFrame variant="plain" padding="md" corners={false}>
          <div className="space-y-3">
            <h2 className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
              全端响应式断点（TOKEN-008）
            </h2>
            <div className="space-y-2">
              {DESKTOP_BREAKPOINTS.map((bp) => (
                <div
                  key={bp.name}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <GameBadge tone="gold" size="sm">
                      {bp.name}
                    </GameBadge>
                    <span className="ds-type-small text-[var(--ds-text-primary)]">
                      {bp.behavior}
                    </span>
                  </div>
                  <code className="ds-type-numeric text-xs text-[var(--ds-text-muted)]">
                    {bp.minWidthPx}px{bp.maxWidthPx ? ` – ${bp.maxWidthPx}px` : "+"}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </OrnateFrame>

        <OrnateFrame variant="plain" padding="md" corners={false}>
          <div className="space-y-4">
            <h2 className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
              游戏专属语义色（TOKEN-009）
            </h2>
            <div className="space-y-2">
              <div className="ds-type-caption font-semibold text-[var(--ds-text-secondary)]">
                天赋规划路线色（Route A–D）
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DESKTOP_GAME_COLORS.routes.map((route) => (
                  <div
                    key={route.key}
                    className="flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: route.hex }}
                      />
                      <span className="ds-type-caption truncate text-[var(--ds-text-primary)]">
                        {route.label}
                      </span>
                    </div>
                    <code className="ds-type-numeric text-[11px] text-[var(--ds-text-muted)]">
                      {route.hex}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <MetalDivider variant="plain" />

            <div className="space-y-2">
              <div className="ds-type-caption font-semibold text-[var(--ds-text-secondary)]">
                装备稀有度与通货色（PoE2 Rarity）
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DESKTOP_GAME_COLORS.rarities.map((rarity) => (
                  <div
                    key={rarity.key}
                    className="flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 rounded-[var(--ds-radius-xs)]"
                        style={{ backgroundColor: rarity.hex }}
                      />
                      <span className="ds-type-caption truncate text-[var(--ds-text-primary)]">
                        {rarity.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </OrnateFrame>
      </div>
    </ShowcaseShell>
  );
}
