"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: readonly SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  id?: string;
}

const HEIGHT_CLASSES: Record<NonNullable<SelectProps["size"]>, string> = {
  sm: "h-8 text-[13px]",
  md: "h-9 text-[14px]",
  lg: "h-10 text-[14px]",
};

/** UI-005: Custom dark-fantasy accessible listbox select with full keyboard navigation. */
export function Select({
  options,
  value,
  onValueChange,
  placeholder = "请选择...",
  label,
  error,
  disabled = false,
  size = "md",
  className,
  id,
}: SelectProps) {
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState<number>(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value && !opt.disabled)
    )
  );
  const rootRef = React.useRef<HTMLDivElement>(null);
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;

  const selectedOption = options.find((opt) => opt.value === value);

  React.useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function findNextEnabled(start: number, step: 1 | -1): number {
    if (options.length === 0) return -1;
    for (let i = 0; i < options.length; i += 1) {
      const idx = (start + step * (i + 1) + options.length) % options.length;
      if (!options[idx]?.disabled) return idx;
    }
    return -1;
  }

  function handleSelect(option: SelectOption) {
    if (option.disabled) return;
    onValueChange?.(option.value);
    setOpen(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        const currentIdx = options.findIndex((o) => o.value === value && !o.disabled);
        setActiveIndex(currentIdx >= 0 ? currentIdx : findNextEnabled(-1, 1));
      } else {
        setActiveIndex((prev) => findNextEnabled(prev, 1));
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(findNextEnabled(0, -1));
      } else {
        setActiveIndex((prev) => findNextEnabled(prev, -1));
      }
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      if (open) {
        event.preventDefault();
        const opt = options[activeIndex];
        if (opt && !opt.disabled) {
          handleSelect(opt);
        }
      }
    }
  }

  return (
    <div ref={rootRef} className={cn("relative w-full space-y-1.5", className)}>
      {label ? (
        <label
          id={labelId}
          htmlFor={triggerId}
          className="ds-type-small block font-medium text-[var(--ds-text-primary)]"
        >
          {label}
        </label>
      ) : null}

      <button
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        aria-invalid={error ? true : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-[var(--ds-radius-md)] border bg-[var(--ds-bg-input)] px-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-gold-primary)]",
          error
            ? "border-[var(--ds-danger)]"
            : open
              ? "border-[var(--ds-gold-primary)]"
              : "border-[var(--ds-border-default)] hover:border-[var(--ds-gold-border)]",
          disabled && "opacity-50 cursor-not-allowed",
          HEIGHT_CLASSES[size]
        )}
      >
        <span
          className={cn(
            "truncate",
            selectedOption ? "text-[var(--ds-text-primary)]" : "text-[var(--ds-text-muted)]"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[var(--ds-gold-muted)] transition-transform duration-[var(--ds-duration-fast)]",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          className="ds-scrollbar absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-[var(--ds-radius-sm)] border border-[var(--ds-gold-border)] bg-[var(--ds-bg-elevated)] p-1 shadow-[var(--ds-shadow-elevated)]"
        >
          {options.map((option, idx) => {
            const selected = option.value === value;
            const highlighted = idx === activeIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={selected}
                aria-disabled={option.disabled || undefined}
                onMouseEnter={() => !option.disabled && setActiveIndex(idx)}
                onClick={() => handleSelect(option)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-[var(--ds-radius-xs)] px-2.5 py-1.5 ds-type-small cursor-pointer select-none transition-colors",
                  option.disabled && "opacity-40 cursor-not-allowed",
                  highlighted && !option.disabled && "bg-[var(--ds-bg-hover)]",
                  selected
                    ? "text-[var(--ds-gold-bright)] font-medium"
                    : "text-[var(--ds-text-primary)]"
                )}
              >
                <span className="truncate">{option.label}</span>
                {selected ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-[var(--ds-gold-primary)]"
                    aria-hidden="true"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      {error ? <p className="ds-type-caption text-[var(--ds-danger)]">{error}</p> : null}
    </div>
  );
}
