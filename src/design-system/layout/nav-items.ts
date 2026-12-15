export interface WebNavItem {
  href: string;
  label: string;
  shortLabel: string;
  iconName: "home" | "search" | "mechanics" | "classes" | "skills" | "items" | "passive-tree";
  description: string;
}

/**
 * Canonical 7 Web routes preserved across Web PC Sidebar, Footer, and <768px Mobile Bottom Nav (ADR-007 C-03).
 */
export const WEB_NAV_ITEMS: readonly WebNavItem[] = [
  {
    href: "/",
    label: "首页",
    shortLabel: "首页",
    iconName: "home",
    description: "Web 工作台与核心资料入口",
  },
  {
    href: "/search",
    label: "搜索",
    shortLabel: "搜索",
    iconName: "search",
    description: "全站模糊检索技能、装备、天赋与机制",
  },
  {
    href: "/mechanics",
    label: "机制",
    shortLabel: "机制",
    iconName: "mechanics",
    description: "伤害计算、防御层、异常与终局规则",
  },
  {
    href: "/classes",
    label: "职业",
    shortLabel: "职业",
    iconName: "classes",
    description: "基础职业与升华分支路线总览",
  },
  {
    href: "/skills",
    label: "技能",
    shortLabel: "技能",
    iconName: "skills",
    description: "主动技能、辅助宝石与标签检索",
  },
  {
    href: "/items",
    label: "装备",
    shortLabel: "装备",
    iconName: "items",
    description: "基底、传奇装备与词缀范围",
  },
  {
    href: "/passive-tree",
    label: "天赋树",
    shortLabel: "天赋树",
    iconName: "passive-tree",
    description: "交互式天赋画布与最优路径规划",
  },
];
