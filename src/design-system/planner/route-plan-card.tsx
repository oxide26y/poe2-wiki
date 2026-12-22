"use client";

import * as React from "react";
import { Check, Copy, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Checkbox,
  DropdownMenu,
  GameBadge,
  IconButton,
  Input,
  type DropdownMenuItem,
} from "../components";
import { ROUTE_COLOR_LABELS, ROUTE_COLOR_TOKENS, type RoutePlanRecord } from "./plan-storage";

export interface RoutePlanCardProps {
  plan: RoutePlanRecord;
  isActive?: boolean;
  allocatedPoints?: number;
  onSelect?: (id: string) => void;
  onToggleVisibility?: (id: string, visible: boolean) => void;
  onRename?: (id: string, nextName: string) => void;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

/** PLAN-005 / PLAN-006..010: Route plan item card with active selection, route-colored visibility Checkbox, and rename/duplicate/delete controls. */
export function RoutePlanCard({
  plan,
  isActive = false,
  allocatedPoints,
  onSelect,
  onToggleVisibility,
  onRename,
  onDuplicate,
  onDelete,
  className,
}: RoutePlanCardProps) {
  const [editing, setEditing] = React.useState(false);
  const [draftName, setDraftName] = React.useState(plan.name);

  const colorToken = ROUTE_COLOR_TOKENS[plan.colorSlot];

  function commitRename() {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== plan.name) {
      onRename?.(plan.id, trimmed);
    }
    setEditing(false);
  }

  function cancelRename() {
    setDraftName(plan.name);
    setEditing(false);
  }

  const menuItems: DropdownMenuItem[] = [];
  if (onRename) {
    menuItems.push({
      id: "rename",
      label: "重命名方案",
      icon: <Pencil className="h-3.5 w-3.5" />,
      onSelect: () => {
        setDraftName(plan.name);
        setEditing(true);
      },
    });
  }
  if (onDuplicate) {
    menuItems.push({
      id: "duplicate",
      label: "复制方案",
      icon: <Copy className="h-3.5 w-3.5" />,
      onSelect: () => onDuplicate(plan.id),
    });
  }
  if (onDelete) {
    menuItems.push({
      id: "delete",
      label: "删除方案",
      icon: <Trash2 className="h-3.5 w-3.5" />,
      danger: true,
      dividerBefore: menuItems.length > 0,
      onSelect: () => onDelete(plan.id),
    });
  }

  const pointLabel =
    typeof allocatedPoints === "number"
      ? `${allocatedPoints}${plan.pointBudget !== null ? ` / ${plan.pointBudget}` : ""} 点`
      : plan.pointBudget !== null
        ? `预算 ${plan.pointBudget} 点`
        : "不限预算";

  return (
    <article
      data-plan-id={plan.id}
      data-color-slot={plan.colorSlot}
      className={cn(
        "relative rounded-[var(--ds-radius-sm)] border p-2.5 transition-colors duration-[var(--ds-duration-fast)]",
        isActive
          ? "border-[var(--ds-gold-primary)] bg-[var(--ds-bg-elevated)] shadow-[var(--ds-shadow-card)]"
          : "border-[var(--ds-border-subtle)] bg-[var(--ds-bg-card)] hover:border-[var(--ds-gold-border)]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-2 left-0 w-1 rounded-r-[var(--ds-radius-xs)]"
        style={{ backgroundColor: colorToken }}
      />

      <div className="pl-2 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {editing ? (
              <div className="flex items-center gap-1">
                <Input
                  size="sm"
                  value={draftName}
                  aria-label="编辑方案名称"
                  maxLength={60}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitRename();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      cancelRename();
                    }
                  }}
                />
                <IconButton
                  aria-label="确认重命名"
                  size="xs"
                  variant="primary"
                  icon={<Check className="h-3.5 w-3.5" />}
                  onClick={commitRename}
                />
                <IconButton
                  aria-label="取消重命名"
                  size="xs"
                  variant="ghost"
                  icon={<X className="h-3.5 w-3.5" />}
                  onClick={cancelRename}
                />
              </div>
            ) : (
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect?.(plan.id)}
                className="group flex w-full items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] rounded-[var(--ds-radius-xs)]"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
                  style={{ backgroundColor: colorToken }}
                  title={ROUTE_COLOR_LABELS[plan.colorSlot]}
                />
                <span
                  className={cn(
                    "ds-type-small font-medium truncate transition-colors",
                    isActive
                      ? "text-[var(--ds-gold-bright)]"
                      : "text-[var(--ds-text-primary)] group-hover:text-[var(--ds-gold-bright)]"
                  )}
                >
                  {plan.name}
                </span>
              </button>
            )}
          </div>

          {!editing && menuItems.length > 0 ? (
            <DropdownMenu
              triggerLabel="更多"
              triggerVariant="ghost"
              triggerSize="xs"
              align="right"
              items={menuItems}
              className="shrink-0"
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Checkbox
            tone={plan.colorSlot}
            checked={plan.visible}
            label={plan.visible ? "画布可见" : "已隐藏"}
            aria-label={`切换 ${plan.name} 在画布上的显示状态`}
            onChange={(e) => onToggleVisibility?.(plan.id, e.target.checked)}
          />

          <div className="flex items-center gap-1.5">
            <GameBadge tone={isActive ? "gold" : "neutral"} size="sm">
              <span className="ds-type-numeric">{pointLabel}</span>
            </GameBadge>
            <span className="ds-type-caption ds-type-numeric text-[var(--ds-text-muted)]">
              {plan.targetNodeIds.length} 目标
            </span>
          </div>
        </div>

        {!editing && (onDuplicate || onDelete || onRename) ? (
          <div className="flex items-center justify-end gap-1 border-t border-[var(--ds-border-subtle)] pt-1.5">
            {onRename ? (
              <IconButton
                aria-label={`重命名 ${plan.name}`}
                size="xs"
                variant="ghost"
                icon={<Pencil className="h-3 w-3" />}
                onClick={() => {
                  setDraftName(plan.name);
                  setEditing(true);
                }}
              />
            ) : null}
            {onDuplicate ? (
              <IconButton
                aria-label={`复制 ${plan.name}`}
                size="xs"
                variant="ghost"
                icon={<Copy className="h-3 w-3" />}
                onClick={() => onDuplicate(plan.id)}
              />
            ) : null}
            {onDelete ? (
              <IconButton
                aria-label={`删除 ${plan.name}`}
                size="xs"
                variant="ghost"
                icon={<Trash2 className="h-3 w-3 text-[var(--ds-danger)]" />}
                onClick={() => onDelete(plan.id)}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
