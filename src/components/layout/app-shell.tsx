"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitFork } from "lucide-react";
import { DesktopAppShell, OrnateButton, type DesktopHeaderProps } from "@/design-system";
import { BackToTopButton } from "./back-to-top-button";
import { PwaRegistrar } from "./pwa-registrar";

export interface AppShellProps {
  children: React.ReactNode;
}

const STANDALONE_DESIGN_SYSTEM_RE =
  /^\/design-system(?:\/(?:tokens|decorations|buttons|forms|navigation|panels|home|passive-tree|workspace|favorites|ui-kit|sprint-03|sprint-04|sprint-05)(?:\/|$)|\/?$)/;

function getRouteHeaderProps(pathname: string): DesktopHeaderProps {
  const plannerAction = (
    <Link href="/passive-tree">
      <OrnateButton variant="secondary" size="sm" leftIcon={<GitFork className="h-3.5 w-3.5" />}>
        天赋规划器
      </OrnateButton>
    </Link>
  );

  if (pathname === "/") {
    return {
      title: "POE2 Wiki 知识库与规划器",
      subtitle: "中文机制百科 · 双语全局检索 · 4,481 节点天赋树规划工作台（Web 版）",
      eyebrow: "PATH OF EXILE 2 · WEB EDITION",
      badgeText: "v1.7.0 · PoE2 1.0.0",
      searchProps: {
        placeholder: "检索机制、技能、装备、职业或基石（如 ES / 狂热誓言）...",
        actionLabel: "搜索",
        inputTestId: "home-search-input",
        submitTestId: "home-search-submit",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/search" || pathname.startsWith("/search/")) {
    return {
      title: "双语检索工作台",
      subtitle: "支持中英文缩写、词缀与官方天赋节点全站毫秒检索",
      eyebrow: "UNIFIED BILINGUAL SEARCH",
      badgeText: "v1.7.0 · PoE2 1.0.0",
      searchProps: {
        placeholder: "输入关键词快速跳转检索（如 ES / 狂热誓言）...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/mechanics" || pathname.startsWith("/mechanics/")) {
    return {
      title: "机制资料库",
      subtitle: "流放之路 2 防御层、异常状态、伤害公式与机制百科",
      eyebrow: "MECHANICS CODEX",
      badgeText: "PoE2 1.0.0 已核实",
      searchProps: {
        placeholder: "搜索机制词条、公式或术语...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname.startsWith("/wiki/")) {
    return {
      title: "机制百科词条",
      subtitle: "官方导出核验机制文档与关联天赋节点深链",
      eyebrow: "WIKI ENTRY",
      badgeText: "PoE2 1.0.0 已核实",
      searchProps: {
        placeholder: "搜索其他机制词条或天赋节点...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/classes" || pathname.startsWith("/classes/")) {
    return {
      title: "职业升华总览",
      subtitle: "12 基础职业与升华分支路线与官方节点数据",
      eyebrow: "CLASSES & ASCENDANCIES",
      badgeText: "PoE2 1.0.0 已核实",
      searchProps: {
        placeholder: "搜索职业、升华或天赋节点...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/skills" || pathname.startsWith("/skills/")) {
    return {
      title: "技能宝石数据库",
      subtitle: "主动技能、辅助宝石与标签属性检索",
      eyebrow: "SKILL GEM DATABASE",
      badgeText: "PoE2 1.0.0 已核实",
      searchProps: {
        placeholder: "搜索技能宝石、辅助宝石或标签...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/items" || pathname.startsWith("/items/")) {
    return {
      title: "装备与传奇数据库",
      subtitle: "武器防具底材、属性门槛与暗金装备图鉴",
      eyebrow: "ITEM & UNIQUE DATABASE",
      badgeText: "PoE2 1.0.0 已核实",
      searchProps: {
        placeholder: "搜索底材、暗金装备或词缀...",
        actionLabel: "搜索",
      },
      actions: plannerAction,
    };
  }

  if (pathname === "/passive-tree" || pathname.startsWith("/passive-tree/")) {
    return {
      title: "交互式天赋规划工作台",
      subtitle: "PoE2 1.0.0 官方主树与升华天赋盘交互画布",
      eyebrow: "PASSIVE TREE WORKBENCH",
      badgeText: "PoE2 1.0.0 官方导出",
      searchProps: {
        placeholder: "搜索全站词条或基石节点...",
        actionLabel: "搜索",
      },
    };
  }

  return {
    title: "POE2 Wiki 知识库与规划器",
    subtitle: "Path of Exile 2 · 中文机制百科与构筑工作台",
    eyebrow: "PATH OF EXILE 2 · WEB EDITION",
    badgeText: "v1.7.0 · PoE2 1.0.0",
    searchProps: {
      placeholder: "检索机制、技能、装备、职业或基石...",
      actionLabel: "搜索",
    },
    actions: plannerAction,
  };
}

/** Responsive Web PC V1.0 + Mobile Web application shell powered by DesktopAppShell. */
export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname() || "/";

  if (STANDALONE_DESIGN_SYSTEM_RE.test(pathname)) {
    return <>{children}</>;
  }

  const headerProps = getRouteHeaderProps(pathname);

  return (
    <>
      <PwaRegistrar />
      <DesktopAppShell
        activeHref={pathname}
        headerProps={headerProps}
        footerProps={{
          versionLabel: "PoE2 Wiki · Web PC V1.0 · v1.7.0 · PoE2 1.0.0",
        }}
      >
        {children}
      </DesktopAppShell>
      <BackToTopButton />
    </>
  );
}
