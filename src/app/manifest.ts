import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "POE2 Wiki｜流放之路 2 百科与天赋树规划器",
    short_name: "POE2 Wiki",
    description:
      "支持离线查阅与版本缓存失效的《流放之路 2》（PoE2 1.0.0）中文机制百科、全量双语搜索与天赋树规划器。",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#09090b",
    theme_color: "#f59e0b",
    lang: "zh-CN",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
