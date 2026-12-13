"use client";

import React, { useState } from "react";
import { LayoutGrid, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExtractedCell {
  content: React.ReactNode;
  style?: React.CSSProperties;
}

interface ExtractedTableData {
  headers: ExtractedCell[];
  rows: ExtractedCell[][];
}

function matchesTag(element: React.ReactElement, tag: string): boolean {
  if (element.type === tag) return true;
  if (typeof element.type === "function") {
    return element.type.name?.toLowerCase() === tag;
  }
  return false;
}

function getElementChildren(element: React.ReactElement): React.ReactNode {
  const props = element.props as { children?: React.ReactNode } | null;
  return props?.children;
}

function getElementStyle(element: React.ReactElement): React.CSSProperties | undefined {
  const props = element.props as { style?: React.CSSProperties } | null;
  return props?.style;
}

function extractCellsFromRow(rowElement: React.ReactElement): ExtractedCell[] {
  const cells: ExtractedCell[] = [];
  for (const cellChild of React.Children.toArray(getElementChildren(rowElement))) {
    if (!React.isValidElement(cellChild)) continue;
    if (matchesTag(cellChild, "th") || matchesTag(cellChild, "td")) {
      cells.push({
        content: getElementChildren(cellChild),
        style: getElementStyle(cellChild),
      });
    }
  }
  return cells;
}

function extractTableData(children: React.ReactNode): ExtractedTableData {
  const headers: ExtractedCell[] = [];
  const rows: ExtractedCell[][] = [];

  for (const sectionChild of React.Children.toArray(children)) {
    if (!React.isValidElement(sectionChild)) continue;

    if (matchesTag(sectionChild, "thead")) {
      for (const rowChild of React.Children.toArray(getElementChildren(sectionChild))) {
        if (!React.isValidElement(rowChild) || !matchesTag(rowChild, "tr")) continue;
        if (headers.length === 0) {
          headers.push(...extractCellsFromRow(rowChild));
        } else {
          const extra = extractCellsFromRow(rowChild);
          if (extra.length > 0) rows.push(extra);
        }
      }
      continue;
    }

    if (matchesTag(sectionChild, "tbody")) {
      for (const rowChild of React.Children.toArray(getElementChildren(sectionChild))) {
        if (!React.isValidElement(rowChild) || !matchesTag(rowChild, "tr")) continue;
        const rowCells = extractCellsFromRow(rowChild);
        if (rowCells.length > 0) rows.push(rowCells);
      }
      continue;
    }

    if (matchesTag(sectionChild, "tr")) {
      const rowCells = extractCellsFromRow(sectionChild);
      if (rowCells.length > 0) rows.push(rowCells);
    }
  }

  return { headers, rows };
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (React.isValidElement(node)) {
    return extractPlainText(getElementChildren(node));
  }
  return "";
}

function isShortMetadataColumn(
  colIndex: number,
  totalColumns: number,
  headerText: string,
  cellText: string
): boolean {
  if (colIndex === 0 || totalColumns > 4) return false;
  if (cellText.length === 0 || cellText.length > 24) return false;
  // Keep the final detail column (e.g. "官方原始效果") stacked full-width when >= 3 columns.
  if (totalColumns >= 3 && colIndex === totalColumns - 1) return false;
  return headerText.length <= 12;
}

export interface ResponsiveMarkdownTableProps {
  children?: React.ReactNode;
}

/**
 * Responsive Markdown table renderer:
 * - Mobile (< 640px): defaults to readable stacked cards with a toggle to horizontal table.
 * - Desktop (>= 640px): always displays a horizontal-scroll-safe table without crushed columns.
 * - SSR-safe: server and client initial render both default `viewMode` to `"card"`.
 */
export function ResponsiveMarkdownTable({ children }: ResponsiveMarkdownTableProps) {
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const { headers, rows } = extractTableData(children);

  if (headers.length === 0 && rows.length === 0) {
    return (
      <div className="overflow-x-auto rounded-lg border border-zinc-800">
        <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
          {children}
        </table>
      </div>
    );
  }

  const totalColumns = Math.max(
    headers.length,
    rows.reduce((max, row) => Math.max(max, row.length), 0)
  );

  return (
    <div className="space-y-2.5">
      {/* Mobile-only view mode toggle bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:hidden">
        <span className="text-[11px] text-zinc-400">
          {viewMode === "table" ? "左右滑动查看完整表格" : `共 ${rows.length} 条数据`}
        </span>
        <button
          type="button"
          data-testid="wiki-table-view-toggle"
          onClick={() => setViewMode((prev) => (prev === "card" ? "table" : "card"))}
          aria-pressed={viewMode === "table"}
          aria-label={viewMode === "card" ? "切换为横向表格" : "切换为卡片视图"}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 p-1 text-[11px] font-medium transition-colors hover:border-amber-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded px-2 py-1 transition-colors",
              viewMode === "card" ? "bg-amber-500/20 text-amber-300" : "text-zinc-400"
            )}
          >
            <LayoutGrid className="h-3 w-3" aria-hidden />
            <span>卡片视图</span>
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded px-2 py-1 transition-colors",
              viewMode === "table" ? "bg-amber-500/20 text-amber-300" : "text-zinc-400"
            )}
          >
            <Table2 className="h-3 w-3" aria-hidden />
            <span>横向表格</span>
          </span>
        </button>
      </div>

      {/* Mobile stacked card view (default on < 640px) */}
      {viewMode === "card" ? (
        <div data-testid="wiki-table-mobile-cards" className="sm:hidden space-y-2.5">
          {rows.map((row, rowIndex) => {
            const titleCell = row[0];
            const pillColumns: Array<{ idx: number; header?: ExtractedCell; cell: ExtractedCell }> =
              [];
            const stackedColumns: Array<{
              idx: number;
              header?: ExtractedCell;
              cell: ExtractedCell;
            }> = [];

            for (let colIdx = 1; colIdx < row.length; colIdx += 1) {
              const cell = row[colIdx];
              const header = headers[colIdx];
              const headerText = header ? extractPlainText(header.content).trim() : "";
              const cellText = extractPlainText(cell.content).trim();

              if (isShortMetadataColumn(colIdx, totalColumns, headerText, cellText)) {
                pillColumns.push({ idx: colIdx, header, cell });
              } else {
                stackedColumns.push({ idx: colIdx, header, cell });
              }
            }

            return (
              <div
                key={rowIndex}
                className="rounded-lg border border-zinc-800 bg-zinc-950/90 p-3.5 space-y-2.5"
              >
                {titleCell ? (
                  <div className="space-y-1.5">
                    <div className="font-semibold text-sm text-zinc-100 leading-snug break-words">
                      {titleCell.content}
                    </div>
                    {pillColumns.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pillColumns.map(({ idx, header, cell }) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-700/80 bg-zinc-900 px-2.5 py-0.5 text-[11px] text-zinc-300 break-words"
                          >
                            {header ? (
                              <span className="text-zinc-400">{header.content}：</span>
                            ) : null}
                            <span className="font-medium text-zinc-100">{cell.content}</span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {stackedColumns.length > 0 ? (
                  <div className="space-y-2 border-t border-zinc-800/70 pt-2">
                    {stackedColumns.map(({ idx, header, cell }) => (
                      <div key={idx} className="space-y-0.5">
                        {header ? (
                          <div className="text-[11px] font-medium text-zinc-400">
                            {header.content}
                          </div>
                        ) : null}
                        <div className="text-xs leading-relaxed text-zinc-200 break-words">
                          {cell.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Desktop table view (always visible on >= 640px, or on mobile when toggled to "table") */}
      <div
        className={cn(
          "overflow-x-auto rounded-lg border border-zinc-800",
          viewMode === "table" ? "block" : "hidden sm:block"
        )}
      >
        <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
          {headers.length > 0 ? (
            <thead className="bg-zinc-950 text-zinc-300 border-b border-zinc-800">
              <tr>
                {headers.map((header, idx) => (
                  <th
                    key={idx}
                    style={header.style}
                    className="whitespace-nowrap px-3.5 py-2.5 font-semibold align-top leading-relaxed"
                  >
                    {header.content}
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {row.map((cell, cellIdx) => (
                  <td
                    key={cellIdx}
                    style={cell.style}
                    className="border-t border-zinc-800/80 px-3.5 py-2.5 text-zinc-200 align-top leading-relaxed break-words"
                  >
                    {cell.content}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
