import Link from "next/link";

export const metadata = {
  title: "Wiki 词条占位",
};

interface WikiDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function WikiDetailPage({ params }: WikiDetailPageProps) {
  const { slug } = await params;

  return (
    <article className="space-y-6">
      <header className="space-y-2 border-b border-zinc-800 pb-4">
        <p className="text-xs uppercase tracking-wider text-amber-400">Wiki 详情占位页</p>
        <h1 className="text-2xl font-bold text-zinc-50 break-words">词条标识：{slug}</h1>
        <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
          <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5">
            状态：未接入已审核内容
          </span>
          <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5">
            gameVersion：待核实
          </span>
        </div>
      </header>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 text-sm text-zinc-300 leading-relaxed space-y-2">
        <p>
          当前为 v0.1.0 路由占位页。正式内容系统（v0.2.0）上线后，此处将渲染通过 Frontmatter
          校验且状态为已发布的 Markdown 文章正文、资料来源与关联词条。
        </p>
        <p className="text-zinc-400">
          <Link href="/mechanics" className="text-amber-400 underline underline-offset-4">
            返回机制百科
          </Link>
        </p>
      </section>
    </article>
  );
}
