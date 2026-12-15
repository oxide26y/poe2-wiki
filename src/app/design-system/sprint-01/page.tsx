import type { Metadata } from "next";
import React from "react";
import {
  ArtworkOverlay,
  AstralEmblem,
  CornerOrnament,
  DESKTOP_BREAKPOINTS,
  DESKTOP_COLOR_TOKENS,
  DESKTOP_GAME_COLORS,
  DESKTOP_RADIUS_TOKENS,
  DESKTOP_SPACING_TOKENS,
  DESKTOP_TYPOGRAPHY_SCALE,
  GothicBackground,
  MagicGlow,
  MetalDivider,
  OrnateFrame,
  SurfaceTexture,
} from "@/design-system";

export const metadata: Metadata = {
  title: "Desktop V1.0 · Sprint 01 UI Kit（Tokens 与装饰系统）",
  description:
    "PoE2 Wiki Desktop Design System V1.0 Foundations（TOKEN-001..010）与 Ornamental System（DEC-001..008）独立验收展示页。",
};

const COLOR_GROUPS: Array<{
  key: (typeof DESKTOP_COLOR_TOKENS)[number]["group"];
  title: string;
}> = [
  { key: "surface", title: "背景层级（7 色）" },
  { key: "gold", title: "古铜暗金（5 色）" },
  { key: "text", title: "文字阶梯（3 色）" },
  { key: "border", title: "边框系统（2 色）" },
  { key: "arcane", title: "星界魔法（2 色）" },
  { key: "route", title: "规划路线（4 色）" },
  { key: "semantic", title: "语义状态（3 色）" },
];

export default function Sprint01DesignSystemPage() {
  return (
    <div className="ds-theme relative overflow-hidden rounded-[var(--ds-radius-md)] border border-[var(--ds-gold-border)] p-4 sm:p-6 space-y-8">
      <SurfaceTexture pattern="astral-chart" opacity={0.22} />

      {/* Header Banner */}
      <OrnateFrame
        variant="astral"
        padding="lg"
        cornerSize="md"
        as="section"
        data-testid="s01-hero-banner"
      >
        <GothicBackground variant="hero" />
        <MagicGlow tone="arcane-purple" intensity="medium" position="top-right" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ds-type-caption inline-flex h-6 items-center gap-1.5 rounded-[var(--ds-radius-badge)] border border-[var(--ds-gold-border)] bg-[var(--ds-gold-dark)]/80 px-2.5 font-medium text-[var(--ds-gold-bright)]">
                ◆ Desktop V1.0 · Sprint 01
              </span>
              <span className="ds-type-caption inline-flex h-6 items-center rounded-[var(--ds-radius-badge)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] px-2.5 text-[var(--ds-text-secondary)]">
                TOKEN-001..011 + DEC-001..008
              </span>
            </div>
            <h1 className="ds-type-hero font-bold text-[var(--ds-gold-bright)]">
              Foundations & Ornamental System UI Kit
            </h1>
            <p className="ds-type-body max-w-3xl text-[var(--ds-text-secondary)]">
              暗黑幻想 × 古典暗金 × 星界魔法 × 哥特建筑工作台视觉基线。本页隔离于{" "}
              <code className="ds-type-numeric text-[var(--ds-route-a)]">.ds-theme</code>{" "}
              作用域，不改变现网业务页面与导航结构。
            </p>
          </div>
          <div className="flex shrink-0 items-center justify-center">
            <AstralEmblem size="lg" glow decorative={false} label="PoE2 Wiki 星盘徽记" />
          </div>
        </div>
      </OrnateFrame>

      {/* Group 1: Foundations */}
      <section aria-labelledby="foundations-title" className="relative space-y-5">
        <div className="space-y-2">
          <h2
            id="foundations-title"
            className="ds-type-section font-semibold text-[var(--ds-gold-bright)]"
          >
            UI Kit Group 01 · Foundations（设计变量体系）
          </h2>
          <MetalDivider variant="star" label="Colors · Typography · Spacing · Radius" />
        </div>

        {/* Color Swatches */}
        <OrnateFrame variant="plain" padding="md" corners={false} data-testid="tokens-colors-board">
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                色彩系统（TOKEN-001 · 26 色）
              </h3>
              <span className="ds-type-caption ds-type-numeric text-[var(--ds-text-muted)]">
                bg-base #080B10 → gold-primary #D4B780 → text-primary #E8E1D5
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {COLOR_GROUPS.map((group) => {
                const items = DESKTOP_COLOR_TOKENS.filter((t) => t.group === group.key);
                return (
                  <div key={group.key} className="ds-card-surface p-3 space-y-2.5">
                    <div className="ds-type-small font-semibold text-[var(--ds-gold-primary)]">
                      {group.title}
                    </div>
                    <div className="space-y-2">
                      {items.map((token) => (
                        <div
                          key={token.cssVar}
                          className="flex items-center justify-between gap-2.5 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] px-2.5 py-1.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="h-6 w-6 shrink-0 rounded-[var(--ds-radius-xs)] border border-white/15"
                              style={{ backgroundColor: `var(${token.cssVar})` }}
                            />
                            <div className="min-w-0">
                              <div className="ds-type-caption font-medium text-[var(--ds-text-primary)] truncate">
                                {token.name}
                              </div>
                              <div className="text-[11px] text-[var(--ds-text-muted)] truncate">
                                {token.usage}
                              </div>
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
          </div>
        </OrnateFrame>

        {/* Typography & Numeric Scale */}
        <div className="grid gap-4 lg:grid-cols-2">
          <OrnateFrame
            variant="plain"
            padding="md"
            corners={false}
            data-testid="tokens-typography-board"
          >
            <div className="space-y-3">
              <h3 className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                字体与 9 级字号阶梯（TOKEN-002）
              </h3>
              <div className="space-y-2">
                {DESKTOP_TYPOGRAPHY_SCALE.map((spec) => (
                  <div
                    key={spec.key}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--ds-border-subtle)] pb-2 last:border-b-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className={`${spec.className} text-[var(--ds-text-primary)] truncate`}>
                        流放之路 2 · PoE2 Codex ({spec.key})
                      </div>
                      <div className="ds-type-caption text-[var(--ds-text-muted)]">
                        {spec.usage}
                      </div>
                    </div>
                    <span className="ds-type-numeric shrink-0 text-[11px] text-[var(--ds-gold-primary)]">
                      {spec.sizePx}/{spec.lineHeightPx}px · {spec.family}
                    </span>
                  </div>
                ))}
              </div>
              <div className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] p-3 flex items-center justify-between gap-2">
                <span className="ds-type-small text-[var(--ds-text-secondary)]">
                  等宽数值示例（JetBrains Mono）
                </span>
                <span className="ds-type-numeric text-sm font-semibold text-[var(--ds-route-a)]">
                  102 pts · +128.5% · 25–40 Divine
                </span>
              </div>
            </div>
          </OrnateFrame>

          {/* Spacing, Radius, Breakpoints & Game Colors */}
          <OrnateFrame
            variant="plain"
            padding="md"
            corners={false}
            data-testid="tokens-scale-board"
          >
            <div className="space-y-5">
              <div className="space-y-2">
                <h3 className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                  间距阶梯（TOKEN-003）与圆角（TOKEN-004）
                </h3>
                <div className="space-y-1.5">
                  {DESKTOP_SPACING_TOKENS.map((px) => (
                    <div key={px} className="flex items-center gap-3">
                      <span className="ds-type-numeric w-12 text-xs text-[var(--ds-text-secondary)]">
                        {px}px
                      </span>
                      <div
                        className="h-2.5 rounded-[var(--ds-radius-xs)] bg-[var(--ds-gold-primary)]"
                        style={{ width: `${Math.min(px * 4, 220)}px` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {DESKTOP_RADIUS_TOKENS.map((rad) => (
                    <div
                      key={rad.name}
                      className="flex items-center gap-2 border border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] px-3 py-1.5"
                      style={{ borderRadius: `${rad.px}px` }}
                    >
                      <span className="ds-type-caption text-[var(--ds-text-primary)]">
                        radius-{rad.name}
                      </span>
                      <code className="ds-type-numeric text-xs text-[var(--ds-gold-bright)]">
                        {rad.px}px
                      </code>
                    </div>
                  ))}
                </div>
              </div>

              <MetalDivider variant="plain" />

              <div className="space-y-2">
                <h4 className="ds-type-small font-semibold text-[var(--ds-gold-primary)]">
                  桌面响应式断点（TOKEN-008）与游戏路线/稀有度色（TOKEN-009）
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {DESKTOP_GAME_COLORS.routes.map((r) => (
                    <div
                      key={r.key}
                      className="flex items-center gap-2 rounded-[var(--ds-radius-badge)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] px-2.5 py-1.5"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: r.hex }}
                      />
                      <span className="ds-type-caption text-[var(--ds-text-primary)] truncate">
                        {r.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 pt-1">
                  {DESKTOP_BREAKPOINTS.map((bp) => (
                    <div
                      key={bp.name}
                      className="rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-input)] px-2.5 py-1.5"
                    >
                      <div className="ds-type-numeric text-[11px] font-semibold text-[var(--ds-gold-bright)]">
                        {bp.name} ({bp.minWidthPx}px+)
                      </div>
                      <div className="text-[11px] text-[var(--ds-text-muted)] truncate">
                        {bp.behavior}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </OrnateFrame>
        </div>
      </section>

      {/* Group 2: Ornamental System */}
      <section aria-labelledby="ornaments-title" className="relative space-y-5">
        <div className="space-y-2">
          <h2
            id="ornaments-title"
            className="ds-type-section font-semibold text-[var(--ds-gold-bright)]"
          >
            UI Kit Group 02 · Ornamental System（8 项装饰系统原语）
          </h2>
          <MetalDivider variant="diamond" label="DEC-001 through DEC-008" />
        </div>

        {/* DEC-001 OrnateFrame */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="dec-ornate-frame">
          <OrnateFrame variant="plain" padding="md">
            <div className="space-y-1">
              <div className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                DEC-001 · Plain
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                常规信息面板容器（无切角装饰）。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="ornate" padding="md" cornerSize="sm">
            <div className="space-y-1">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                DEC-001 · Ornate
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                古典双线暗金雕花框 + 四角金属折角。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="featured" padding="md" cornerSize="md">
            <div className="space-y-1">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                DEC-001 · Featured
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                高亮推荐卡边框（柔和暖金内辉光）。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="astral" padding="md" cornerSize="md">
            <div className="space-y-1">
              <div className="ds-type-panel font-semibold text-[var(--ds-arcane-purple)]">
                DEC-001 · Astral
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                星界魔法渐变边框（赛季与焦点态）。
              </p>
            </div>
          </OrnateFrame>
        </div>

        {/* DEC-002, DEC-003, DEC-004 */}
        <div className="grid gap-4 lg:grid-cols-3">
          <OrnateFrame
            variant="ornate"
            padding="md"
            corners={false}
            data-testid="dec-corner-ornament"
          >
            <div className="space-y-3">
              <div className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                DEC-002 · CornerOrnament
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["gold", "bright", "arcane"] as const).map((tone) => (
                  <div
                    key={tone}
                    className="relative h-20 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)] flex items-center justify-center"
                  >
                    <CornerOrnament position="top-left" size="md" tone={tone} />
                    <CornerOrnament position="bottom-right" size="md" tone={tone} />
                    <span className="ds-type-caption text-[var(--ds-text-secondary)]">{tone}</span>
                  </div>
                ))}
              </div>
            </div>
          </OrnateFrame>

          <OrnateFrame
            variant="ornate"
            padding="md"
            corners={false}
            data-testid="dec-metal-divider"
          >
            <div className="space-y-3">
              <div className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                DEC-003 · MetalDivider
              </div>
              <div className="space-y-3 pt-1">
                <MetalDivider variant="diamond" />
                <MetalDivider variant="star" />
                <MetalDivider variant="plain" label="Astral Section" />
              </div>
            </div>
          </OrnateFrame>

          <OrnateFrame
            variant="ornate"
            padding="md"
            corners={false}
            data-testid="dec-astral-emblem"
          >
            <div className="space-y-3">
              <div className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">
                DEC-004 · AstralEmblem
              </div>
              <div className="flex items-center justify-around py-1">
                <AstralEmblem size="sm" glow={false} />
                <AstralEmblem size="md" glow />
                <AstralEmblem size="lg" glow />
              </div>
            </div>
          </OrnateFrame>
        </div>

        {/* DEC-005, DEC-006, DEC-007, DEC-008 */}
        <div className="grid gap-4 sm:grid-cols-2">
          <OrnateFrame
            variant="plain"
            padding="md"
            corners={false}
            className="min-h-[150px]"
            data-testid="dec-surface-texture"
          >
            <SurfaceTexture pattern="stone" opacity={0.35} />
            <div className="relative space-y-2">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                DEC-005 · SurfaceTexture（stone / astral-chart / grid）
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                叠加独立矢量底纹图层，避免纯色黑块死板，同时确保前景暖白文字对比度达标。
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2">
                {(["stone", "astral-chart", "grid"] as const).map((pattern) => (
                  <div
                    key={pattern}
                    className="relative h-14 overflow-hidden rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-base)] flex items-center justify-center"
                  >
                    <SurfaceTexture pattern={pattern} opacity={0.45} />
                    <span className="relative ds-type-caption text-[var(--ds-text-primary)]">
                      {pattern}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </OrnateFrame>

          <OrnateFrame
            variant="astral"
            padding="md"
            cornerSize="sm"
            className="min-h-[150px]"
            data-testid="dec-gothic-background"
          >
            <GothicBackground variant="hero" />
            <div className="relative space-y-2">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                DEC-006 · GothicBackground
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                独立哥特尖拱剪影 SVG + 深空夜幕渐变，无任何烘焙文字，供顶栏与赛季横幅复用。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame
            variant="plain"
            padding="md"
            corners={false}
            className="min-h-[140px]"
            data-testid="dec-magic-glow"
          >
            <MagicGlow tone="route-a" intensity="medium" position="top-right" />
            <MagicGlow tone="arcane-purple" intensity="subtle" position="bottom-left" />
            <div className="relative space-y-2">
              <div className="ds-type-panel font-semibold text-[var(--ds-route-a)]">
                DEC-007 · MagicGlow（受控星界/路线发光）
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                仅用于重点路线高亮（青蓝 #61D8D6 / 紫电 #B879ED）与激活焦点氛围。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame
            variant="featured"
            padding="md"
            cornerSize="sm"
            className="min-h-[140px]"
            data-testid="dec-artwork-overlay"
          >
            <GothicBackground variant="header" />
            <ArtworkOverlay direction="left" scrim="heavy" goldTint />
            <div className="relative space-y-2">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                DEC-008 · ArtworkOverlay（插画遮罩保护）
              </div>
              <p className="ds-type-small text-[var(--ds-text-primary)]">
                左侧重度深色遮罩 +
                右侧透出星界与插画光效，确保标题、标签与按钮在复杂原画上保持高对比可读。
              </p>
            </div>
          </OrnateFrame>
        </div>
      </section>
    </div>
  );
}
