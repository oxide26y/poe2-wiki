"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "./icon-button";

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastProps {
  title: string;
  description?: string;
  tone?: ToastTone;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<
  ToastTone,
  { border: string; iconColor: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    border: "border-[var(--ds-gold-border)]",
    iconColor: "text-[var(--ds-gold-primary)]",
    Icon: Info,
  },
  success: {
    border: "border-[var(--ds-success)]/70",
    iconColor: "text-[var(--ds-success)]",
    Icon: CheckCircle2,
  },
  warning: {
    border: "border-[var(--ds-warning)]/70",
    iconColor: "text-[var(--ds-warning)]",
    Icon: AlertTriangle,
  },
  danger: {
    border: "border-[var(--ds-danger)]/80",
    iconColor: "text-[var(--ds-danger)]",
    Icon: XCircle,
  },
};

/** UI-017: Dark-fantasy feedback toast with accessible live role and dismiss control. */
export function Toast({
  title,
  description,
  tone = "info",
  onDismiss,
  action,
  className,
}: ToastProps) {
  const { border, iconColor, Icon } = TONE_STYLES[tone];

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-[var(--ds-radius-sm)] border bg-[var(--ds-bg-elevated)] p-3 shadow-[var(--ds-shadow-elevated)]",
        border,
        className
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="ds-type-small font-semibold text-[var(--ds-text-primary)]">{title}</div>
        {description ? (
          <p className="ds-type-caption text-[var(--ds-text-secondary)]">{description}</p>
        ) : null}
        {action ? <div className="pt-1.5">{action}</div> : null}
      </div>
      {onDismiss ? (
        <IconButton
          aria-label="关闭通知"
          variant="ghost"
          size="xs"
          icon={<X className="h-3.5 w-3.5" />}
          onClick={onDismiss}
        />
      ) : null}
    </div>
  );
}

export function ToastViewport({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none [&>*]:pointer-events-auto",
        className
      )}
    >
      {children}
    </div>
  );
}
