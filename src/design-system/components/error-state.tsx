import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { OrnateButton } from "./ornate-button";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message: string;
  code?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** UI-020: Accessible dark-fantasy alert panel for validation failures, unreachable routes, and errors. */
export function ErrorState({
  title = "操作未能完成",
  message,
  code,
  onRetry,
  retryLabel = "重试",
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[var(--ds-radius-sm)] border border-[var(--ds-danger)]/65 bg-[#1b1115] p-4 space-y-3",
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ds-danger)]"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="ds-type-panel font-semibold text-[#f5c2c2]">{title}</h4>
            {code ? (
              <code className="ds-type-numeric rounded-[var(--ds-radius-xs)] border border-[var(--ds-danger)]/40 bg-black/30 px-1.5 py-0.5 text-[11px] text-[#f2b5b5]">
                {code}
              </code>
            ) : null}
          </div>
          <p className="ds-type-small text-[var(--ds-text-secondary)] break-words">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <div>
          <OrnateButton
            variant="danger"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={onRetry}
          >
            {retryLabel}
          </OrnateButton>
        </div>
      ) : null}
    </div>
  );
}
