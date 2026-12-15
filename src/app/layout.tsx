import type { Metadata, Viewport } from "next";
import React from "react";
import { Cinzel, Inter, JetBrains_Mono, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const notoSerifSc = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-sc",
  display: "swap",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansSc = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-sc",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#09090b",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://poe2-wiki-six.vercel.app"),
  title: {
    default: "POE2 Wiki｜流放之路 2 中文知识库与规划器",
    template: "%s | POE2 Wiki",
  },
  description:
    "移动优先的《流放之路 2》（PoE2 1.0.0）中文游戏机制百科、双语全局搜索与交互式天赋树规划器。",
  keywords: ["Path of Exile 2", "PoE2", "流放之路2", "天赋树规划器", "机制百科", "POE2 Wiki"],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg",
  },
  appleWebApp: {
    capable: true,
    title: "POE2 Wiki",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "POE2 Wiki｜流放之路 2 中文知识库与规划器",
    description:
      "基于官方 PoE2 1.0.0 天赋树（4,481 节点 + 26 升华分支）的中文机制百科、双语搜索与加点规划工具。",
    url: "https://poe2-wiki-six.vercel.app",
    siteName: "POE2 Wiki",
    locale: "zh_CN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`dark ${cinzel.variable} ${notoSerifSc.variable} ${inter.variable} ${notoSansSc.variable} ${jetbrainsMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
