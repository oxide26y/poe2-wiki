"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { SearchInput } from "../components";

export interface GlobalSearchProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  actionPath?: string;
  placeholder?: string;
  actionLabel?: string;
  loading?: boolean;
  hintText?: string;
  inputTestId?: string;
  submitTestId?: string;
  className?: string;
}

/** LAYOUT-006: Web PC header global search bar wired to /search?q= or controlled callback. */
export function GlobalSearch({
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  actionPath = "/search",
  placeholder = "搜索技能、装备、职业、机制、天赋节点...",
  actionLabel = "搜索",
  loading = false,
  hintText,
  inputTestId,
  submitTestId,
  className,
}: GlobalSearchProps) {
  const router = useRouter();
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  function setNextValue(next: string) {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  function handleSubmitQuery() {
    const trimmed = currentValue.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    const target = trimmed ? `${actionPath}?q=${encodeURIComponent(trimmed)}` : actionPath;
    router.push(target);
  }

  return (
    <form
      role="search"
      aria-label="PoE2 Wiki 全站搜索"
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmitQuery();
      }}
      className={cn("w-full max-w-[560px]", className)}
    >
      <SearchInput
        size="lg"
        name="q"
        value={currentValue}
        loading={loading}
        placeholder={placeholder}
        actionLabel={actionLabel}
        inputTestId={inputTestId}
        submitTestId={submitTestId}
        onChange={(event) => setNextValue(event.target.value)}
        onClear={() => setNextValue("")}
        onSubmitAction={handleSubmitQuery}
        aria-label="搜索 PoE2 资料"
      />
      {hintText ? (
        <p className="ds-type-caption mt-1.5 text-[var(--ds-text-muted)]">{hintText}</p>
      ) : null}
    </form>
  );
}
