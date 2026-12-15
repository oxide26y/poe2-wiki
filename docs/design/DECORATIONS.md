# PoE2 Wiki Desktop 装饰系统规范（DEC-001 – DEC-008）

> **任务范围**：Sprint 01 · Agent 02（Decorative System）  
> **实现目录**：[src/design-system/decorative/](../../src/design-system/decorative/index.ts) · **独立矢量资源**：[public/assets/decorations/](../../public/assets/decorations/)  
> **硬性红线**：禁止把 `desktop-home-reference.jpeg` 整图作为背景；禁止将文字烘焙进装饰 SVG/WebP 资源；仅重点路线与激活焦点允许发光。

---

## DEC-001 · `OrnateFrame`

1. **Component ID**: `DEC-001` (`OrnateFrame`)
2. **Purpose**: 通用暗黑幻想雕花外框容器，承载工作台面板、赛季横幅与重点区块。
3. **Anatomy**: 外层语义容器（`section/div/article/aside`） + 4 个可选 `CornerOrnament` + 内部内容层（`z-10`）。
4. **Design Tokens**: `--ds-bg-panel`、`--ds-border-gold-line`、`--ds-shadow-panel`、`--ds-shadow-ornate-inset`、`--ds-glow-gold`、`--ds-glow-arcane-purple`、`--ds-radius-sm`。
5. **Variants**: `plain` | `ornate` | `featured` | `astral`。
6. **Sizes (`padding`)**: `none`（`0`）| `sm`（`12px`）| `md`（`16px`）| `lg`（`24px`）。
7. **States**: `Default`（静态边框）、`Hover`（容器可扩展边框过渡）、`Focus-Within`（内部子控件保留金边焦点环）。
8. **TypeScript Props**: `{ variant?: "plain" | "ornate" | "featured" | "astral"; padding?: "none" | "sm" | "md" | "lg"; corners?: boolean; cornerSize?: "sm" | "md" | "lg"; as?: "div" | "section" | "article" | "aside"; children: ReactNode }`。
9. **Interaction**: 纯视觉容器，不拦截子元素指针事件。
10. **Responsive**: 自动随父栅格拉伸，小屏推荐配合 `padding="sm"` 或 `md`。
11. **Accessibility**: 四角装饰节点强制 `aria-hidden="true"`，语义由 `as` 与外层标题决定。
12. **Usage**: `<OrnateFrame variant="featured" padding="lg">...</OrnateFrame>`。
13. **Do & Don't**: ✅ 用于一级面板与焦点卡片；❌ 不要在高频小列表项内层层嵌套双线雕花框。
14. **Acceptance Criteria**: 4 种变体在 `/design-system/sprint-01` 正常渲染，四角贴边无遮挡正文。

---

## DEC-002 · `CornerOrnament`

1. **Component ID**: `DEC-002` (`CornerOrnament`)
2. **Purpose**: 独立 SVG 古典金属切角，替换原 V1.4 纯 CSS `2×2` 细线折角。
3. **Anatomy**: `<span>` 绝对定位容器 + 内联矢量切角线与菱形角钉。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-gold-border`、`--ds-gold-bright`、`--ds-arcane-purple`、`--ds-route-a`。
5. **Variants (`tone`)**: `gold` | `bright` | `arcane`。
6. **Sizes**: `sm`（`14px`）| `md`（`20px`）| `lg`（`28px`）。
7. **States**: 静态纯装饰（`Default`），支持随外框色调切换。
8. **TypeScript Props**: `{ position: "top-left" | "top-right" | "bottom-left" | "bottom-right"; size?: "sm" | "md" | "lg"; tone?: "gold" | "bright" | "arcane"; className?: string }`。
9. **Interaction**: `pointer-events-none select-none`。
10. **Responsive**: 尺寸固定像素，不随字体放大畸变。
11. **Accessibility**: `aria-hidden="true"`。
12. **Usage**: 一般由 `OrnateFrame` 自动管理，也可单独用于定制横幅四角。
13. **Do & Don't**: ✅ 配合 `relative overflow-hidden` 父元素使用；❌ 不要放在可点击按钮内部干扰文本。
14. **Acceptance Criteria**: 四方位旋转对齐准确（`top-right: rotate-90`, `bottom-right: rotate-180`, `bottom-left: -rotate-90`）。

---

## DEC-003 · `MetalDivider`

1. **Component ID**: `DEC-003` (`MetalDivider`)
2. **Purpose**: 渐隐暗金金属分割线，支持中心菱形、星芒徽记或全大写章节短标签。
3. **Anatomy**: 左侧渐隐金线 + 中心 SVG 菱形/星芒（或标签）+ 右侧渐隐金线。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-gold-border`、`--ds-gold-dark`、`--ds-gold-bright`、`--ds-text-caption`。
5. **Variants**: `diamond` | `star` | `plain`。
6. **Sizes**: 自适应容器宽度，垂直占位约 `16–24px`。
7. **States**: 静态语义分割线（`role="separator"`）。
8. **TypeScript Props**: `{ variant?: "diamond" | "star" | "plain"; label?: string; className?: string }`。
9. **Interaction**: 无交互。
10. **Responsive**: Flex 自适应宽度，小屏不换行溢出。
11. **Accessibility**: `role="separator"`、`aria-orientation="horizontal"`，纯装饰矢量部分 `aria-hidden="true"`。
12. **Usage**: `<MetalDivider variant="star" label="Ornamental System" />`。
13. **Do & Don't**: ✅ 用于面板内大区块分隔；❌ 不要在紧凑表格每一行之间使用。
14. **Acceptance Criteria**: 居中对称且在 `390px` 视口无横向溢出。

---

## DEC-004 · `AstralEmblem`

1. **Component ID**: `DEC-004` (`AstralEmblem`)
2. **Purpose**: 顶部左侧导航星盘徽记与展示站品牌图腾（对应参考图左上角星盘）。
3. **Anatomy**: 多层同心虚线轨道圆 + 八芒星罗盘 + 辐射中心光晕 SVG。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-gold-bright`、`--ds-gold-border`、`--ds-arcane-blue`、`--ds-arcane-purple`。
5. **Variants**: `glow={true | false}`、`decorative={true | false}`。
6. **Sizes**: `sm`（`36px`）| `md`（`64px`）| `lg`（`96px`）或任意数字像素。
7. **States**: `Default`（静止展示），外层可叠加旋转/微光动效并受 `prefers-reduced-motion` 控制。
8. **TypeScript Props**: `{ size?: "sm" | "md" | "lg" | number; glow?: boolean; decorative?: boolean; label?: string; className?: string }`。
9. **Interaction**: 纯展示图腾；若作为 Logo 入口须由外层 `<Link>` 提供语义标签。
10. **Responsive**: 紧凑侧栏（`64px`）配 `sm`（`36px`），标准侧栏（`144px`）配 `md/lg`。
11. **Accessibility**: 默认 `decorative=true` 输出 `aria-hidden="true"`；`decorative=false` 时自动设置 `role="img"` 与 `aria-label`。
12. **Usage**: `<AstralEmblem size="lg" glow decorative={false} label="流放之路 2 星盘徽记" />`。
13. **Do & Don't**: ✅ 使用独立 `useId()` 防止多实例 SVG `radialGradient` ID 冲突；❌ 禁止在 SVG 内写死文字。
14. **Acceptance Criteria**: 同页渲染多尺寸实例时渐变渲染正常，无 ID 碰撞。

---

## DEC-005 · `SurfaceTexture`

1. **Component ID**: `DEC-005` (`SurfaceTexture`)
2. **Purpose**: 为深色面板增加克制的暗金石纹、星象轨道或工程网格微纹理，避免大片死黑。
3. **Anatomy**: `aria-hidden` 全覆盖绝对定位图层。
4. **Design Tokens**: 引用独立资产 `/assets/decorations/surface-stone-noise.svg` 及 `--ds-gold-primary` 低透明线性/径向纹理。
5. **Variants (`pattern`)**: `stone` | `astral-chart` | `grid`。
6. **Sizes**: 覆盖父容器 `inset-0`，支持 `opacity`（`0..1`，默认 `0.28`）。
7. **States**: 静态背景层。
8. **TypeScript Props**: `{ pattern?: "stone" | "astral-chart" | "grid"; opacity?: number; className?: string }`。
9. **Interaction**: `pointer-events-none`。
10. **Responsive**: `stone` 按 `64×64` 平铺，`grid` 按 `24×24` 平铺，`astral-chart` 自适应覆盖。
11. **Accessibility**: `aria-hidden="true"`，透明度上限建议 `<= 0.4` 以维持前景文字对比度。
12. **Usage**: `<SurfaceTexture pattern="astral-chart" opacity={0.25} />`。
13. **Do & Don't**: ✅ 叠放在 `relative` 容器底层；❌ 不要提高透明度到遮挡正文。
14. **Acceptance Criteria**: 在浅暖白文字（`#E8E1D5`）下方不降低可读性。

---

## DEC-006 · `GothicBackground`

1. **Component ID**: `DEC-006` (`GothicBackground`)
2. **Purpose**: 顶栏与赛季 Hero 横幅的分层哥特尖拱门廊 × 星界夜空氛围背景。
3. **Anatomy**: 夜空渐变底层 + 独立 SVG 哥特尖拱剪影（`/assets/decorations/gothic-arch-backdrop.svg`）+ 底部暗角过渡层。
4. **Design Tokens**: `--ds-bg-base`、`--ds-arcane-purple`、`--ds-arcane-blue`、`--ds-gold-border`。
5. **Variants**: `header` | `hero` | `panel`。
6. **Sizes**: 填充外层容器 `inset-0`。
7. **States**: 静态分层背景。
8. **TypeScript Props**: `{ variant?: "header" | "hero" | "panel"; className?: string }`。
9. **Interaction**: `pointer-events-none`。
10. **Responsive**: 背景保持右对齐裁切，确保左侧核心标题文字区始终处于深色稳态区域。
11. **Accessibility**: `aria-hidden="true"`，前景文字必须配合 `ArtworkOverlay` 或独立 `z-10` 层。
12. **Usage**: 配合 `OrnateFrame` 与 `ArtworkOverlay` 构建 `DesktopHeader` 与 `SeasonHeroBanner`。
13. **Do & Don't**: ✅ 保持建筑剪影与星云仅作氛围烘托；❌ 禁止把完整参考图截屏塞入背景。
14. **Acceptance Criteria**: SVG 不含 `<text>`，桌面/手机视口下不引发横向溢出。

---

## DEC-007 · `MagicGlow`

1. **Component ID**: `DEC-007` (`MagicGlow`)
2. **Purpose**: 为焦点路线、赛季主题或精选卡片提供可控的星界紫/蓝/金/路线光晕。
3. **Anatomy**: 单层径向渐变光斑。
4. **Design Tokens**: `--ds-gold-primary`、`--ds-arcane-purple`、`--ds-arcane-blue`、`--ds-route-a`、`--ds-route-b`。
5. **Variants (`tone` & `intensity` & `position`)**: `tone`: `gold | arcane-purple | arcane-blue | route-a | route-b`；`intensity`: `subtle | medium | strong`；`position`: `center | top-right | bottom-left`。
6. **Sizes**: 填充父容器 `inset-0`。
7. **States**: 默认微光，可由父级激活态控制显示与否。
8. **TypeScript Props**: `{ tone?: MagicGlowTone; intensity?: MagicGlowIntensity; position?: MagicGlowPosition; className?: string }`。
9. **Interaction**: `pointer-events-none`。
10. **Responsive**: 百分比坐标，全分辨率自适应。
11. **Accessibility**: `aria-hidden="true"`。
12. **Usage**: `<MagicGlow tone="arcane-purple" intensity="medium" position="top-right" />`。
13. **Do & Don't**: ✅ 仅用于焦点路线、赛季横幅或精选 BD；❌ 禁止在普通列表项大面积滥用。
14. **Acceptance Criteria**: 5 种色系在暗底板上均呈现柔和边缘过渡，无硬边色块。

---

## DEC-008 · `ArtworkOverlay`

1. **Component ID**: `DEC-008` (`ArtworkOverlay`)
2. **Purpose**: 为数据库入口卡片、赛季横幅及精选 BD 插画提供深色遮罩渐变，保障文字在任意亮色插画前清晰可读。
3. **Anatomy**: 方向性暗角渐变层 + 可选微量暗金边缘染色。
4. **Design Tokens**: `--ds-bg-base`、`--ds-bg-panel`、`--ds-gold-primary`。
5. **Variants (`direction` & `scrim`)**: `direction`: `left | right | bottom | radial`；`scrim`: `light | medium | heavy`；`goldTint?: boolean`。
6. **Sizes**: 填充父容器 `inset-0`。
7. **States**: 静态对比度保护层。
8. **TypeScript Props**: `{ direction?: "left" | "right" | "bottom" | "radial"; scrim?: "light" | "medium" | "heavy"; goldTint?: boolean; className?: string }`。
9. **Interaction**: `pointer-events-none`。
10. **Responsive**: 覆盖图片容器全区域。
11. **Accessibility**: `aria-hidden="true"`；与 `text-primary`（`#E8E1D5`）配合保障 `>= 4.5:1` 文本可读性。
12. **Usage**: 置入带插画的 `SeasonHeroBanner`、`DatabaseEntryCard`、`FeaturedBuildBanner` 之中位于图片与文本之间。
13. **Do & Don't**: ✅ 文本所在侧使用 `medium` 或 `heavy` 遮罩；❌ 禁止在无遮罩的明亮魔法特效图上直接放文字。
14. **Acceptance Criteria**: 4 个方向遮罩在展示站演示卡片上清晰区分渐变方向且正文对比度充足。
