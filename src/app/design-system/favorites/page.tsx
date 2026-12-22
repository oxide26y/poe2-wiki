import type { Metadata } from "next";
import { FavoritesShowcase } from "./favorites-showcase";

export const metadata: Metadata = {
  title: "收藏夹组件 Showcase（SHOW-011） · PoE2 Wiki 设计系统",
  description:
    "展示 Web PC V1.0 本地收藏面板与卡片体系：FavoritesPanel、FavoritesTabs、FavoriteBuildItem、FavoriteEquipmentItem 与 FavoritePassivePlanItem。",
};

export default function DesignSystemFavoritesShowcasePage() {
  return <FavoritesShowcase />;
}
