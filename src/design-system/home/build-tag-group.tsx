import { cn } from "@/lib/utils";
import { Tag, type TagTone } from "../components";

export interface BuildTagItem {
  label: string;
  tone?: TagTone;
  active?: boolean;
}

export interface BuildTagGroupProps {
  tags: readonly BuildTagItem[];
  maxVisible?: number;
  className?: string;
}

/** HOME-008: Semantic build tag group rendering balanced attribute/archetype pills. */
export function BuildTagGroup({ tags, maxVisible, className }: BuildTagGroupProps) {
  const visible = typeof maxVisible === "number" ? tags.slice(0, maxVisible) : tags;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {visible.map((tag) => (
        <Tag key={tag.label} tone={tag.tone ?? "default"} active={tag.active}>
          {tag.label}
        </Tag>
      ))}
    </div>
  );
}
