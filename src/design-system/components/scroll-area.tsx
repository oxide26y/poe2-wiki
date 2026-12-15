import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  maxHeight?: string | number;
  orientation?: "vertical" | "horizontal" | "both";
}

const OVERFLOW_CLASSES: Record<NonNullable<ScrollAreaProps["orientation"]>, string> = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

/** UI-018: Styled scrollable region applying thin antique-gold desktop scrollbars. */
export function ScrollArea({
  maxHeight = 280,
  orientation = "vertical",
  className,
  style,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      className={cn("ds-scrollbar pr-1", OVERFLOW_CLASSES[orientation], className)}
      style={{ maxHeight, ...style }}
      {...props}
    >
      {children}
    </div>
  );
}
