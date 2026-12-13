import type { Metadata } from "next";
import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "POE2 Wiki｜流放之路 2 中文知识库与规划器",
    template: "%s | POE2 Wiki",
  },
  description:
    "移动优先的《流放之路 2》（PoE2 1.0.0）中文游戏机制百科、双语全局搜索与交互式天赋树规划器。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
