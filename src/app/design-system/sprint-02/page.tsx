import type { Metadata } from "next";
import { Sprint02Showcase } from "./sprint-02-showcase";

export const metadata: Metadata = {
  title: "Desktop V1.0 · Sprint 02 UI Kit（20 个基础组件）",
  description:
    "PoE2 Wiki Desktop Design System V1.0 Basic Components（UI-001..020）交互展示与验收页。",
};

export default function Sprint02DesignSystemPage() {
  return <Sprint02Showcase />;
}
