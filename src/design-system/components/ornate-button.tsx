import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const ornateButtonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--ds-radius-sm)] border font-medium transition-all duration-[var(--ds-duration-fast)] ease-[var(--ds-ease-standard)] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-bg-base)] active:translate-y-px disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "border-[var(--ds-gold-primary)] bg-gradient-to-b from-[#2f261b] to-[#1a1510] text-[var(--ds-gold-bright)] shadow-[inset_0_1px_0_rgba(240,216,164,0.2)] hover:border-[var(--ds-gold-bright)] hover:from-[#3d3122] hover:to-[#241c14] hover:shadow-[var(--ds-glow-gold)]",
        secondary:
          "border-[var(--ds-gold-border)] bg-[var(--ds-bg-card)] text-[var(--ds-text-primary)] hover:border-[var(--ds-gold-primary)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-gold-bright)]",
        arcane:
          "border-[var(--ds-arcane-purple)]/80 bg-gradient-to-b from-[#261a3b] to-[#141122] text-[var(--ds-text-primary)] shadow-[inset_0_1px_0_rgba(152,96,217,0.28)] hover:border-[var(--ds-route-b)] hover:shadow-[var(--ds-glow-arcane-purple)]",
        ghost:
          "border-transparent bg-transparent text-[var(--ds-text-secondary)] hover:border-[var(--ds-border-default)] hover:bg-[var(--ds-bg-hover)]/70 hover:text-[var(--ds-gold-bright)]",
        danger:
          "border-[var(--ds-danger)]/75 bg-[#2a1518] text-[#f5c2c2] hover:border-[var(--ds-danger)] hover:bg-[#3a1b20]",
      },
      size: {
        xs: "h-[26px] px-2.5 text-[12px]",
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-4 text-[14px]",
        lg: "h-11 px-5 text-[14px] font-semibold",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface OrnateButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof ornateButtonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/** UI-001: Dark-fantasy bordered button with 5 semantic variants, 4 desktop sizes, and loading state. */
export const OrnateButton = React.forwardRef<HTMLButtonElement, OrnateButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(ornateButtonVariants({ variant, size, className }))}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        <span>{children}</span>
        {!loading && rightIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </button>
    );
  }
);

OrnateButton.displayName = "OrnateButton";
