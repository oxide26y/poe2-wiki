import * as React from "react";
import { AstralEmblem, OrnateFrame } from "../decorative";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

/** UI-019: Centered empty state card with AstralEmblem fallback and optional CTA. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <OrnateFrame variant="plain" padding="lg" corners={false} className={className} {...props}>
      <div className="flex flex-col items-center justify-center text-center py-4 space-y-3">
        <div className="inline-flex items-center justify-center">
          {icon ?? <AstralEmblem size="md" glow={false} />}
        </div>
        <div className="space-y-1 max-w-md">
          <h4 className="ds-type-panel font-semibold text-[var(--ds-text-primary)]">{title}</h4>
          {description ? (
            <p className="ds-type-small text-[var(--ds-text-secondary)]">{description}</p>
          ) : null}
        </div>
        {action ? <div className="pt-1">{action}</div> : null}
      </div>
    </OrnateFrame>
  );
}
