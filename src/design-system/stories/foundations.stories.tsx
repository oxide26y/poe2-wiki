import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  AstralEmblem,
  CornerOrnament,
  DESKTOP_COLOR_TOKENS,
  DESKTOP_GAME_COLORS,
  DESKTOP_TYPOGRAPHY_SCALE,
  GothicBackground,
  MagicGlow,
  MetalDivider,
  OrnateFrame,
  SurfaceTexture,
} from "@/design-system";

function FoundationsOverview() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="ds-type-section text-[var(--ds-gold-bright)]">
          暗黑奇幻色彩令牌（Dark Fantasy Palette）
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {DESKTOP_COLOR_TOKENS.map((token) => (
            <div
              key={token.cssVar}
              className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-3"
            >
              <div
                className="mb-2 h-10 w-full rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-default)]"
                style={{ backgroundColor: `var(${token.cssVar})` }}
              />
              <div className="ds-type-small font-semibold text-[var(--ds-text-primary)]">
                {token.name}
              </div>
              <div className="ds-type-caption font-mono text-[var(--ds-gold-muted)]">
                {token.hex}
              </div>
            </div>
          ))}
        </div>
      </section>

      <MetalDivider variant="diamond" label="TYPOGRAPHY & GAME COLORS" />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-4">
          <h3 className="ds-type-panel text-[var(--ds-gold-bright)]">字阶体系</h3>
          <div className="space-y-2">
            {DESKTOP_TYPOGRAPHY_SCALE.map((scale) => (
              <div
                key={scale.key}
                className="flex items-baseline justify-between gap-4 border-b border-[var(--ds-border-subtle)] pb-2 last:border-b-0"
              >
                <span className={`${scale.className} text-[var(--ds-text-primary)]`}>
                  PoE2 流放之路 2 · {scale.key}
                </span>
                <span className="ds-type-caption shrink-0 font-mono text-[var(--ds-text-muted)]">
                  {scale.sizePx}px / {scale.lineHeightPx}px
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-panel)] p-4">
          <h3 className="ds-type-panel text-[var(--ds-gold-bright)]">装备稀有度与多方案色</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {[...DESKTOP_GAME_COLORS.routes, ...DESKTOP_GAME_COLORS.rarities].map((item) => (
              <div
                key={item.key}
                className="flex items-center gap-2.5 rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] px-3 py-2"
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-[var(--ds-border-default)]"
                  style={{ backgroundColor: item.hex }}
                />
                <span className="ds-type-small text-[var(--ds-text-primary)]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function DecorativePrimitivesPreview() {
  return (
    <div className="relative overflow-hidden rounded-[var(--ds-radius-md)] p-6">
      <GothicBackground variant="panel" />
      <div className="relative space-y-6">
        <MagicGlow tone="arcane-purple" intensity="medium" position="top-right" />
        <OrnateFrame variant="ornate" padding="lg">
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <CornerOrnament position="top-left" size="sm" tone="gold" />
            <CornerOrnament position="bottom-right" size="sm" tone="arcane" />
            <div className="flex items-center gap-4">
              <AstralEmblem size="lg" />
              <div>
                <div className="ds-type-card text-[var(--ds-gold-bright)]">
                  PoE2 Desktop V1.0 装饰原语
                </div>
                <p className="ds-type-small text-[var(--ds-text-secondary)]">
                  OrnateFrame · CornerOrnament · MetalDivider · AstralEmblem · SurfaceTexture ·
                  MagicGlow
                </p>
              </div>
            </div>
          </div>
          <div className="relative mt-4 h-12 overflow-hidden rounded-[var(--ds-radius-xs)] border border-[var(--ds-border-subtle)]">
            <SurfaceTexture pattern="astral-chart" />
          </div>
        </OrnateFrame>
        <MetalDivider variant="star" label="ARCANE & GOLD" />
      </div>
    </div>
  );
}

const meta: Meta<typeof FoundationsOverview> = {
  title: "Design System/01 Foundations & Decorations",
  component: FoundationsOverview,
};

export default meta;

type Story = StoryObj<typeof FoundationsOverview>;

export const TokensAndTypography: Story = {};

export const DecorativePrimitives: Story = {
  render: () => <DecorativePrimitivesPreview />,
};
