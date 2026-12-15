import * as React from "react";
import { cn } from "@/lib/utils";
import { GameBadge, type GameBadgeTone } from "../components";

export interface SeasonBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  label?: string;
  tone?: GameBadgeTone;
  diamond?: boolean;
  className?: string;
}

/** HOME-002: Antique-gold diamond badge identifying the active PoE2 dataset/season milestone. */
export function SeasonBadge({
  label = "官方导出核实",
  tone = "gold",
  diamond = true,
  className,
  ...rest
}: SeasonBadgeProps) {
  return (
    <GameBadge
      tone={tone}
      size="sm"
      diamond={diamond}
      className={cn("tracking-wider uppercase", className)}
      {...rest}
    >
      {label}
    </GameBadge>
  );
}
