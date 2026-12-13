import Link from "next/link";
import { RenderBenchmark } from "@/features/passive-tree/render-benchmark";

export const metadata = {
  title: "T01 天赋树渲染选型基准",
};

export default function PassiveTreeBenchmarkPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-zinc-50">T01 天赋树渲染选型基准</h1>
        <Link href="/passive-tree" className="text-xs text-amber-400 underline underline-offset-4">
          返回天赋树示例校验页
        </Link>
      </div>
      <p className="text-sm text-zinc-300 leading-relaxed">
        用于对比 SVG DOM 与 HTML5 Canvas 2D 在代表性天赋树规模（最高 1,600 节点 / ~2,489
        连线）下的渲染 DOM 开销、60 帧平移缩放帧率及指针/触屏交互体验。
      </p>
      <RenderBenchmark />
    </div>
  );
}
