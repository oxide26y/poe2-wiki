import * as React from "react";
import { cn } from "@/lib/utils";
import { MetalDivider, OrnateFrame, type OrnateFrameVariant } from "../decorative";

export interface OrnatePanelProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  variant?: OrnateFrameVariant;
  padding?: "sm" | "md" | "lg";
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  divider?: boolean;
  as?: "div" | "section" | "article" | "aside";
  children: React.ReactNode;
}

/** UI-011: High-level semantic panel combining OrnateFrame, header bar, divider, and footer. */
export function OrnatePanel({
  variant = "ornate",
  padding = "md",
  title,
  subtitle,
  headerActions,
  footer,
  divider = true,
  as = "section",
  className,
  children,
  ...rest
}: OrnatePanelProps) {
  const hasHeader = Boolean(title || subtitle || headerActions);

  return (
    <OrnateFrame variant={variant} padding={padding} as={as} className={className} {...rest}>
      <div className="space-y-3">
        {hasHeader ? (
          <header className="space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                {title ? (
                  <h3 className="ds-type-panel font-semibold text-[var(--ds-gold-bright)] truncate">
                    {title}
                  </h3>
                ) : null}
                {subtitle ? (
                  <p className="ds-type-caption text-[var(--ds-text-muted)]">{subtitle}</p>
                ) : null}
              </div>
              {headerActions ? (
                <div className="flex shrink-0 items-center gap-1.5">{headerActions}</div>
              ) : null}
            </div>
            {divider ? <MetalDivider variant="diamond" /> : null}
          </header>
        ) : null}

        <div className={cn("min-w-0")}>{children}</div>

        {footer ? (
          <footer className="border-t border-[var(--ds-border-subtle)] pt-3">{footer}</footer>
        ) : null}
      </div>
    </OrnateFrame>
  );
}
