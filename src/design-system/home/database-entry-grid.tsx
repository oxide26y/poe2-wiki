import { cn } from "@/lib/utils";
import { DatabaseEntryCard, type DatabaseEntryCardProps } from "./database-entry-card";

export interface DatabaseEntryGridProps {
  items: readonly DatabaseEntryCardProps[];
  className?: string;
}

/** HOME-004: Three-column Web PC database entry grid collapsing cleanly to single-column on mobile. */
export function DatabaseEntryGrid({ items, className }: DatabaseEntryGridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 md:grid-cols-3", className)}>
      {items.map((item) => (
        <div key={item.href} data-testid="home-005" className="min-w-0">
          <DatabaseEntryCard {...item} />
        </div>
      ))}
    </div>
  );
}
