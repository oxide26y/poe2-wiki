import type { Metadata } from "next";
import { Sprint03Showcase } from "./sprint-03-showcase";

export const metadata: Metadata = {
  title: "Web PC V1.0 · Sprint 03 Layout Shell（LAYOUT-001..010）",
  description:
    "PoE2 Wiki Web PC V1.0 布局壳层与工作台网格（LAYOUT-001..010）交互预览与多视口验收页。",
};

export default function Sprint03DesignSystemPage() {
  return <Sprint03Showcase />;
}
