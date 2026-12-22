"use client";

import * as React from "react";
import { Check, Download, FileJson, Plus, RotateCcw, Share2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { DropdownMenu, OrnateButton, type DropdownMenuItem } from "../components";

export interface PlannerActionsProps {
  onCreatePlan?: () => void;
  onImportJson?: () => void;
  onExportJson?: () => void;
  onExportSummary?: () => void;
  onResetPlans?: () => void;
  onShare?: () => void;
  shareCopied?: boolean;
  disableExport?: boolean;
  disableShare?: boolean;
  className?: string;
}

/** PLAN-003: Workbench action cluster providing 新建方案, 导入导出 DropdownMenu, 分享, and 导出. */
export function PlannerActions({
  onCreatePlan,
  onImportJson,
  onExportJson,
  onExportSummary,
  onResetPlans,
  onShare,
  shareCopied = false,
  disableExport = false,
  disableShare = false,
  className,
}: PlannerActionsProps) {
  const menuItems: DropdownMenuItem[] = [
    {
      id: "import-json",
      label: "导入 JSON 方案",
      icon: <Upload className="h-3.5 w-3.5" />,
      disabled: !onImportJson,
      onSelect: () => onImportJson?.(),
    },
    {
      id: "export-json",
      label: "导出 JSON 方案",
      icon: <FileJson className="h-3.5 w-3.5" />,
      disabled: disableExport || !onExportJson,
      onSelect: () => onExportJson?.(),
    },
  ];

  if (onResetPlans) {
    menuItems.push({
      id: "reset-plans",
      label: "清空全部方案",
      icon: <RotateCcw className="h-3.5 w-3.5" />,
      danger: true,
      dividerBefore: true,
      onSelect: onResetPlans,
    });
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <OrnateButton
        variant="primary"
        size="sm"
        leftIcon={<Plus className="h-3.5 w-3.5" />}
        onClick={onCreatePlan}
        disabled={!onCreatePlan}
      >
        新建方案
      </OrnateButton>

      <DropdownMenu
        triggerLabel="导入导出"
        triggerVariant="secondary"
        triggerSize="sm"
        align="right"
        items={menuItems}
      />

      <OrnateButton
        variant="secondary"
        size="sm"
        leftIcon={
          shareCopied ? (
            <Check className="h-3.5 w-3.5 text-[var(--ds-success)]" />
          ) : (
            <Share2 className="h-3.5 w-3.5" />
          )
        }
        onClick={onShare}
        disabled={disableShare || !onShare}
      >
        {shareCopied ? "已复制链接" : "分享"}
      </OrnateButton>

      <OrnateButton
        variant="ghost"
        size="sm"
        leftIcon={<Download className="h-3.5 w-3.5" />}
        onClick={onExportSummary ?? onExportJson}
        disabled={disableExport || (!onExportSummary && !onExportJson)}
      >
        导出
      </OrnateButton>
    </div>
  );
}
