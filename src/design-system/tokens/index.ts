export interface ColorTokenSpec {
  cssVar: string;
  name: string;
  hex: string;
  group: "surface" | "gold" | "text" | "border" | "arcane" | "route" | "semantic";
  usage: string;
}

export const DESKTOP_COLOR_TOKENS: readonly ColorTokenSpec[] = [
  {
    cssVar: "--ds-bg-base",
    name: "bg-base",
    hex: "#080B10",
    group: "surface",
    usage: "最底层深空画布背景",
  },
  {
    cssVar: "--ds-bg-sidebar",
    name: "bg-sidebar",
    hex: "#0C1016",
    group: "surface",
    usage: "左侧导航栏背景",
  },
  {
    cssVar: "--ds-bg-panel",
    name: "bg-panel",
    hex: "#10151C",
    group: "surface",
    usage: "一级面板与工作台容器",
  },
  {
    cssVar: "--ds-bg-card",
    name: "bg-card",
    hex: "#151B23",
    group: "surface",
    usage: "二级卡片与列表条目",
  },
  {
    cssVar: "--ds-bg-elevated",
    name: "bg-elevated",
    hex: "#1C222B",
    group: "surface",
    usage: "弹窗、浮层与下拉面板",
  },
  {
    cssVar: "--ds-bg-input",
    name: "bg-input",
    hex: "#0B1016",
    group: "surface",
    usage: "输入框与搜索框底色",
  },
  {
    cssVar: "--ds-bg-hover",
    name: "bg-hover",
    hex: "#242B34",
    group: "surface",
    usage: "交互悬浮态底色",
  },
  {
    cssVar: "--ds-gold-primary",
    name: "gold-primary",
    hex: "#D4B780",
    group: "gold",
    usage: "主强调暗金、主按钮与高亮下划线",
  },
  {
    cssVar: "--ds-gold-bright",
    name: "gold-bright",
    hex: "#F0D8A4",
    group: "gold",
    usage: "高亮标题与激活文案",
  },
  {
    cssVar: "--ds-gold-muted",
    name: "gold-muted",
    hex: "#A48B61",
    group: "gold",
    usage: "次要金属图标与辅助标签",
  },
  {
    cssVar: "--ds-gold-border",
    name: "gold-border",
    hex: "#786044",
    group: "gold",
    usage: "金属描边与雕花外框",
  },
  {
    cssVar: "--ds-gold-dark",
    name: "gold-dark",
    hex: "#453727",
    group: "gold",
    usage: "深铜底色与徽章底座",
  },
  {
    cssVar: "--ds-text-primary",
    name: "text-primary",
    hex: "#E8E1D5",
    group: "text",
    usage: "高对比羊皮暖白主文本",
  },
  {
    cssVar: "--ds-text-secondary",
    name: "text-secondary",
    hex: "#B4B0A8",
    group: "text",
    usage: "次要描述与辅助说明",
  },
  {
    cssVar: "--ds-text-muted",
    name: "text-muted",
    hex: "#8B9097",
    group: "text",
    usage: "弱提示与占位符",
  },
  {
    cssVar: "--ds-border-default",
    name: "border-default",
    hex: "#35383D",
    group: "border",
    usage: "常规面板与控件边框",
  },
  {
    cssVar: "--ds-border-subtle",
    name: "border-subtle",
    hex: "#242932",
    group: "border",
    usage: "精细分割线",
  },
  {
    cssVar: "--ds-arcane-purple",
    name: "arcane-purple",
    hex: "#9860D9",
    group: "arcane",
    usage: "星界魔法光晕与选中渐变",
  },
  {
    cssVar: "--ds-arcane-blue",
    name: "arcane-blue",
    hex: "#637CE8",
    group: "arcane",
    usage: "星盘辅色与法术标签",
  },
  {
    cssVar: "--ds-route-a",
    name: "route-a",
    hex: "#61D8D6",
    group: "route",
    usage: "方案 A 路线与数值对照色",
  },
  {
    cssVar: "--ds-route-b",
    name: "route-b",
    hex: "#B879ED",
    group: "route",
    usage: "方案 B 路线与数值对照色",
  },
  { cssVar: "--ds-route-c", name: "route-c", hex: "#E1AD63", group: "route", usage: "方案 C 路线" },
  { cssVar: "--ds-route-d", name: "route-d", hex: "#76B981", group: "route", usage: "方案 D 路线" },
  {
    cssVar: "--ds-success",
    name: "success",
    hex: "#A6C66B",
    group: "semantic",
    usage: "核实通过与起点状态",
  },
  {
    cssVar: "--ds-warning",
    name: "warning",
    hex: "#D7AC61",
    group: "semantic",
    usage: "预算超限或注意事项",
  },
  {
    cssVar: "--ds-danger",
    name: "danger",
    hex: "#CF6666",
    group: "semantic",
    usage: "不可达或校验失败",
  },
];

export interface TypographyScaleSpec {
  key: string;
  className: string;
  sizePx: number;
  lineHeightPx: number;
  family: "display" | "body";
  usage: string;
}

export const DESKTOP_TYPOGRAPHY_SCALE: readonly TypographyScaleSpec[] = [
  {
    key: "display",
    className: "ds-type-display",
    sizePx: 36,
    lineHeightPx: 48,
    family: "display",
    usage: "页面主展示标题",
  },
  {
    key: "hero",
    className: "ds-type-hero",
    sizePx: 34,
    lineHeightPx: 44,
    family: "display",
    usage: "赛季 Hero 主标题",
  },
  {
    key: "page",
    className: "ds-type-page",
    sizePx: 28,
    lineHeightPx: 38,
    family: "display",
    usage: "二级页标题",
  },
  {
    key: "section",
    className: "ds-type-section",
    sizePx: 22,
    lineHeightPx: 30,
    family: "display",
    usage: "区块头与数据库卡片标题",
  },
  {
    key: "card",
    className: "ds-type-card",
    sizePx: 20,
    lineHeightPx: 28,
    family: "display",
    usage: "卡片与子横幅标题",
  },
  {
    key: "panel",
    className: "ds-type-panel",
    sizePx: 16,
    lineHeightPx: 24,
    family: "display",
    usage: "工作台面板与弹窗标题",
  },
  {
    key: "body",
    className: "ds-type-body",
    sizePx: 14,
    lineHeightPx: 22,
    family: "body",
    usage: "常规正文与列表标题",
  },
  {
    key: "small",
    className: "ds-type-small",
    sizePx: 13,
    lineHeightPx: 20,
    family: "body",
    usage: "高密度表格与次要描述",
  },
  {
    key: "caption",
    className: "ds-type-caption",
    sizePx: 12,
    lineHeightPx: 18,
    family: "body",
    usage: "徽章、标签与注解",
  },
];

export const DESKTOP_SPACING_TOKENS = [4, 8, 12, 16, 20, 24, 32, 48] as const;

export const DESKTOP_RADIUS_TOKENS = [
  { name: "xs", cssVar: "--ds-radius-xs", px: 2 },
  { name: "badge", cssVar: "--ds-radius-badge", px: 3 },
  { name: "sm", cssVar: "--ds-radius-sm", px: 4 },
  { name: "md", cssVar: "--ds-radius-md", px: 6 },
] as const;

export const DESKTOP_BREAKPOINTS = [
  { name: "mobile", minWidthPx: 0, maxWidthPx: 767, behavior: "移动端单列与底部导航" },
  { name: "tablet", minWidthPx: 768, maxWidthPx: 1023, behavior: "分析面板浮层化" },
  { name: "laptop-compact", minWidthPx: 1024, maxWidthPx: 1279, behavior: "收藏面板抽屉化" },
  { name: "laptop", minWidthPx: 1280, maxWidthPx: 1439, behavior: "压缩导航（64px）与辅助面板" },
  { name: "desktop", minWidthPx: 1440, maxWidthPx: 1919, behavior: "标准桌面三栏布局" },
  { name: "wide", minWidthPx: 1920, maxWidthPx: 2559, behavior: "完整面板全展开" },
  { name: "ultrawide", minWidthPx: 2560, maxWidthPx: null, behavior: "扩大中央画布工作区" },
] as const;

export const DESKTOP_GAME_COLORS = {
  routes: [
    { key: "route-a", label: "方案 A（主路线）", hex: "#61D8D6" },
    { key: "route-b", label: "方案 B（对比路线）", hex: "#B879ED" },
    { key: "route-c", label: "方案 C", hex: "#E1AD63" },
    { key: "route-d", label: "方案 D", hex: "#76B981" },
  ],
  rarities: [
    { key: "normal", label: "普通 Normal", hex: "#C8C8C8" },
    { key: "magic", label: "魔法 Magic", hex: "#8888FF" },
    { key: "rare", label: "稀有 Rare", hex: "#FFFF77" },
    { key: "unique", label: "暗金 Unique", hex: "#AF6025" },
    { key: "currency", label: "通货 Currency", hex: "#D4B780" },
  ],
} as const;
