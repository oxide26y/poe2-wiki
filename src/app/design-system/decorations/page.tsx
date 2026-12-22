import type { Metadata } from "next";
import {
  ArtworkOverlay,
  AstralEmblem,
  CornerOrnament,
  GameBadge,
  GothicBackground,
  MagicGlow,
  MetalDivider,
  OrnateFrame,
  OrnatePanel,
  SurfaceTexture,
} from "@/design-system";
import { ShowcaseShell } from "@/design-system/showcase/showcase-shell";

export const metadata: Metadata = {
  title: "装饰系统 Decorations · PoE2 Wiki Desktop V1.0",
  description:
    "PoE2 Wiki Desktop Design System V1.0（SHOW-003）8 项暗黑幻想装饰原语（DEC-001 – DEC-008）独立展示与合成舞台。",
};

export default function DesignSystemDecorationsPage() {
  return (
    <ShowcaseShell
      title="装饰系统 Decorations（DEC-001 – DEC-008）"
      subtitle="8 项独立矢量与光影原语，支持自由组合并确保前景文字高对比可读"
      showId="SHOW-003"
      badgeText="8 Ornamental Primitives"
      testId="show-003"
    >
      {/* DEC-001 OrnateFrame */}
      <section aria-labelledby="dec-001-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="dec-001-heading"
            className="ds-type-section font-semibold text-[var(--ds-gold-bright)]"
          >
            DEC-001 · OrnateFrame（4 种雕花边框变体）
          </h2>
          <GameBadge tone="gold" size="sm">
            plain / ornate / featured / astral
          </GameBadge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OrnateFrame variant="plain" padding="md">
            <div className="space-y-1.5">
              <div className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">Plain</div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                无切角克制容器，适用于常规列表与高密度数据表。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="ornate" padding="md" cornerSize="sm">
            <div className="space-y-1.5">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">Ornate</div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                古典双线暗金描边与四角金属折角，用于重要卡片与面板。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="featured" padding="md" cornerSize="md">
            <div className="space-y-1.5">
              <div className="ds-type-panel font-semibold text-[var(--ds-gold-bright)]">
                Featured
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                暖金内辉光强调框，用于本期精选 BD 与重点推荐横幅。
              </p>
            </div>
          </OrnateFrame>

          <OrnateFrame variant="astral" padding="md" cornerSize="md">
            <div className="space-y-1.5">
              <div className="ds-type-panel font-semibold text-[var(--ds-arcane-purple)]">
                Astral
              </div>
              <p className="ds-type-small text-[var(--ds-text-secondary)]">
                星界魔法渐变边框，用于赛季英雄横幅与天赋树激活焦点。
              </p>
            </div>
          </OrnateFrame>
        </div>
      </section>

      {/* DEC-002, DEC-003, DEC-004 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrnatePanel
          variant="ornate"
          title="DEC-002 · CornerOrnament"
          subtitle="四角折角 × gold / bright / arcane 色调"
        >
          <div className="grid grid-cols-3 gap-2.5">
            {(["gold", "bright", "arcane"] as const).map((tone) => (
              <div
                key={tone}
                className="relative flex h-24 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-card)]"
              >
                <CornerOrnament position="top-left" size="md" tone={tone} />
                <CornerOrnament position="top-right" size="sm" tone={tone} />
                <CornerOrnament position="bottom-left" size="sm" tone={tone} />
                <CornerOrnament position="bottom-right" size="md" tone={tone} />
                <span className="ds-type-caption font-medium text-[var(--ds-text-primary)]">
                  {tone}
                </span>
              </div>
            ))}
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="ornate"
          title="DEC-003 · MetalDivider"
          subtitle="菱形 / 星芒 / 简约标签金属分割线"
        >
          <div className="space-y-4 py-2">
            <MetalDivider variant="diamond" />
            <MetalDivider variant="star" />
            <MetalDivider variant="plain" label="Astral Section" />
            <MetalDivider variant="diamond" label="Core Mechanics" />
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="ornate"
          title="DEC-004 · AstralEmblem"
          subtitle="sm / md / lg 尺寸与星界光晕开关"
        >
          <div className="flex items-center justify-around py-3">
            <div className="flex flex-col items-center gap-2">
              <AstralEmblem size="sm" glow={false} />
              <span className="ds-type-caption text-[var(--ds-text-muted)]">sm · flat</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AstralEmblem size="md" glow />
              <span className="ds-type-caption text-[var(--ds-text-muted)]">md · glow</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AstralEmblem size="lg" glow />
              <span className="ds-type-caption text-[var(--ds-text-muted)]">lg · glow</span>
            </div>
          </div>
        </OrnatePanel>
      </div>

      {/* DEC-005 & DEC-006 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="plain"
          title="DEC-005 · SurfaceTexture"
          subtitle="stone / astral-chart / grid 独立矢量底纹图层"
        >
          <div className="grid grid-cols-3 gap-3">
            {(["stone", "astral-chart", "grid"] as const).map((pattern) => (
              <div
                key={pattern}
                className="relative flex h-28 flex-col items-center justify-center overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-base)] p-2 text-center"
              >
                <SurfaceTexture pattern={pattern} opacity={0.48} />
                <span className="relative ds-type-small font-semibold text-[var(--ds-gold-bright)]">
                  {pattern}
                </span>
                <span className="relative ds-type-caption text-[var(--ds-text-secondary)]">
                  opacity 0.48
                </span>
              </div>
            ))}
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="DEC-006 · GothicBackground"
          subtitle="hero / header / panel 三档哥特尖拱夜幕渐变"
        >
          <div className="grid grid-cols-3 gap-3">
            {(["hero", "header", "panel"] as const).map((variant) => (
              <div
                key={variant}
                className="relative flex h-28 flex-col items-center justify-center overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70 p-2 text-center"
              >
                <GothicBackground variant={variant} />
                <span className="relative ds-type-small font-semibold text-[var(--ds-gold-bright)]">
                  {variant}
                </span>
                <span className="relative ds-type-caption text-[var(--ds-text-secondary)]">
                  Gothic Arch
                </span>
              </div>
            ))}
          </div>
        </OrnatePanel>
      </div>

      {/* DEC-007 & DEC-008 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OrnatePanel
          variant="plain"
          title="DEC-007 · MagicGlow"
          subtitle="5 种受控氛围色调（gold / arcane-purple / arcane-blue / route-a / route-b）"
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {(
              [
                { tone: "gold", label: "Gold" },
                { tone: "arcane-purple", label: "Arcane Purple" },
                { tone: "arcane-blue", label: "Arcane Blue" },
                { tone: "route-a", label: "Route A" },
                { tone: "route-b", label: "Route B" },
              ] as const
            ).map((item) => (
              <div
                key={item.tone}
                className="relative flex h-20 items-center justify-center overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-default)] bg-[var(--ds-bg-base)]"
              >
                <MagicGlow tone={item.tone} intensity="strong" position="center" />
                <span className="relative ds-type-caption font-medium text-[var(--ds-text-primary)]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </OrnatePanel>

        <OrnatePanel
          variant="plain"
          title="DEC-008 · ArtworkOverlay"
          subtitle="left / right / bottom / radial 四向插画遮罩对比度保护"
        >
          <div className="grid grid-cols-2 gap-2.5">
            {(["left", "right", "bottom", "radial"] as const).map((direction) => (
              <div
                key={direction}
                className="relative flex h-20 items-center justify-center overflow-hidden rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)]/70"
              >
                <GothicBackground variant="hero" />
                <MagicGlow tone="arcane-purple" intensity="medium" position="center" />
                <ArtworkOverlay direction={direction} scrim="heavy" goldTint />
                <span className="relative ds-type-caption font-semibold text-[var(--ds-gold-bright)]">
                  direction: {direction}
                </span>
              </div>
            ))}
          </div>
        </OrnatePanel>
      </div>

      {/* Combined Composition Stage */}
      <OrnateFrame variant="featured" padding="lg" cornerSize="md" className="relative">
        <GothicBackground variant="hero" />
        <SurfaceTexture pattern="astral-chart" opacity={0.22} />
        <MagicGlow tone="route-a" intensity="medium" position="top-right" />
        <ArtworkOverlay direction="left" scrim="heavy" goldTint />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2">
            <GameBadge tone="gold" diamond>
              综合合成舞台 · DEC-001..008
            </GameBadge>
            <h3 className="ds-type-section font-bold text-[var(--ds-gold-bright)]">
              暗黑幻想层次合成规范验证
            </h3>
            <p className="ds-type-small text-[var(--ds-text-primary)]">
              底层 GothicBackground → SurfaceTexture 矢量纹理 → MagicGlow 受控光晕 → ArtworkOverlay
              左重遮罩 → OrnateFrame 雕花边框与 AstralEmblem 徽记，确保前景文案与数据始终具备 AA+
              对比度。
            </p>
          </div>
          <AstralEmblem size="lg" glow />
        </div>
      </OrnateFrame>
    </ShowcaseShell>
  );
}
