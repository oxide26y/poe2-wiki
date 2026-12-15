import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ornateButtonVariants } from "./ornate-button";

const iconSizeVariants = cva("p-0 shrink-0", {
  variants: {
    size: {
      xs: "h-[26px] w-[26px]",
      sm: "h-8 w-8",
      md: "h-9 w-9",
      lg: "h-11 w-11",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export interface IconButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    VariantProps<typeof ornateButtonVariants> {
  "aria-label": string;
  icon: React.ReactNode;
  active?: boolean;
  loading?: boolean;
}

/** UI-002: Square icon-only button for toolbars, close triggers, and compact controls. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "secondary",
      size = "sm",
      active = false,
      loading = false,
      disabled,
      icon,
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
        aria-pressed={active || undefined}
        aria-busy={loading || undefined}
        className={cn(
          ornateButtonVariants({ variant, size }),
          iconSizeVariants({ size }),
          active &&
            "border-[var(--ds-gold-bright)] bg-[var(--ds-gold-dark)]/80 text-[var(--ds-gold-bright)] shadow-[var(--ds-glow-gold)]",
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <span className="inline-flex items-center justify-center" aria-hidden="true">
            {icon}
          </span>
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
