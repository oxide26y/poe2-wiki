"use client";

import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "./input";
import { OrnateButton } from "./ornate-button";

export interface SearchInputProps extends Omit<
  InputProps,
  "type" | "leftSlot" | "rightSlot" | "size"
> {
  size?: "md" | "lg";
  loading?: boolean;
  onClear?: () => void;
  actionLabel?: string;
  onSubmitAction?: () => void;
  inputTestId?: string;
  submitTestId?: string;
}

/** UI-004: Search input with 18px icon, clear trigger, loading indicator, and optional submit CTA. */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      size = "lg",
      loading = false,
      value,
      onChange,
      onClear,
      actionLabel,
      onSubmitAction,
      inputTestId,
      submitTestId,
      placeholder = "搜索技能、装备、天赋、机制、词缀...",
      className,
      containerClassName,
      disabled,
      ...props
    },
    ref
  ) => {
    const hasValue = typeof value === "string" ? value.length > 0 : false;

    const rightControls = (
      <div className="flex items-center gap-1.5">
        {loading ? (
          <Loader2
            className="h-4 w-4 animate-spin text-[var(--ds-gold-primary)]"
            aria-hidden="true"
          />
        ) : null}
        {hasValue && onClear && !disabled ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="清空搜索"
            className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--ds-radius-xs)] text-[var(--ds-text-muted)] transition-colors hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {actionLabel ? (
          <OrnateButton
            type={onSubmitAction ? "button" : "submit"}
            size={size === "lg" ? "sm" : "xs"}
            variant="primary"
            disabled={disabled}
            onClick={onSubmitAction}
            data-testid={submitTestId}
          >
            {actionLabel}
          </OrnateButton>
        ) : null}
      </div>
    );

    return (
      <Input
        ref={ref}
        type="search"
        size={size}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        leftSlot={<Search className="h-[18px] w-[18px] text-[var(--ds-gold-muted)]" />}
        rightSlot={rightControls}
        className={cn("[&::-webkit-search-cancel-button]:hidden", className)}
        containerClassName={containerClassName}
        {...(inputTestId ? { "data-testid": inputTestId } : {})}
        {...props}
      />
    );
  }
);

SearchInput.displayName = "SearchInput";
