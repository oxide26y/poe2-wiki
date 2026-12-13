import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, ExternalLink, GitFork, Tag } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { WIKI_CATEGORY_LABELS } from "@/domain/wiki";
import {
  getOfficialPassiveTreeGraph,
  getPublishedWikiArticleBySlug,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

interface WikiDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const published = await getPublishedWikiArticles();
  return published.map((article) => ({ slug: article.frontmatter.id }));
}

export async function generateMetadata({ params }: WikiDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedWikiArticleBySlug(slug);
  if (!article) {
    return {
      title: "词条不存在",
    };
  }
  return {
    title: article.frontmatter.englishTitle
      ? `${article.frontmatter.title} (${article.frontmatter.englishTitle})`
      : article.frontmatter.title,
    description: article.frontmatter.summary,
  };
}

export default async function WikiDetailPage({ params }: WikiDetailPageProps) {
  const { slug } = await params;
  const article = await getPublishedWikiArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const [allPublished, officialGraph] = await Promise.all([
    getPublishedWikiArticles(),
    getOfficialPassiveTreeGraph(),
  ]);

  const publishedById = new Map(allPublished.map((item) => [item.frontmatter.id, item]));
  const nodesById = new Map(officialGraph.nodes.map((node) => [node.id, node]));

  const fm = article.frontmatter;
  const relatedArticles = fm.relatedIds
    .map((id) => publishedById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const relatedNodes = fm.relatedNodeIds
    .map((id) => nodesById.get(id))
    .filter((node): node is NonNullable<typeof node> => Boolean(node));

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          href="/mechanics"
          className="inline-flex items-center gap-1.5 text-amber-400 hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>返回游戏机制百科</span>
        </Link>
        <span className="text-zinc-400">预计阅读 {article.readingTimeMinutes} 分钟</span>
      </div>

      <header className="space-y-3 border-b border-zinc-800 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 font-medium text-amber-300">
            {WIKI_CATEGORY_LABELS[fm.category]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            适用版本：PoE2 {fm.gameVersion}
          </span>
          {fm.lastVerifiedAt ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-0.5 text-zinc-300">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden />
              核实日期：{fm.lastVerifiedAt}
            </span>
          ) : null}
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-50 sm:text-3xl break-words">{fm.title}</h1>
          {fm.englishTitle ? (
            <p className="text-sm text-zinc-400">
              英文原名：{fm.englishTitle}
              {fm.aliases.length > 0 ? ` · 常用别名：${fm.aliases.join(" / ")}` : ""}
            </p>
          ) : null}
        </div>

        <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-200 leading-relaxed">
          {fm.summary}
        </p>

        {fm.tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Tag className="h-3.5 w-3.5 text-zinc-400" aria-hidden />
            {fm.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      {/* Markdown body */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6 space-y-4">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => (
              <h2 className="pt-2 text-lg font-bold text-amber-300 border-b border-zinc-800/80 pb-1.5">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="pt-1 text-base font-semibold text-zinc-100">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="text-sm text-zinc-200 leading-relaxed break-words">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-200 leading-relaxed">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-zinc-200 leading-relaxed">
                {children}
              </ol>
            ),
            li: ({ children }) => <li className="break-words">{children}</li>,
            code: ({ children }) => (
              <code className="rounded bg-zinc-950 px-1.5 py-0.5 text-xs text-amber-300 border border-zinc-800">
                {children}
              </code>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-amber-500/60 pl-4 text-sm text-zinc-300 italic">
                {children}
              </blockquote>
            ),
            table: ({ children }) => (
              <div className="overflow-x-auto rounded-lg border border-zinc-800">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="bg-zinc-950 text-zinc-300 border-b border-zinc-800">
                {children}
              </thead>
            ),
            th: ({ children }) => <th className="px-3 py-2 font-semibold">{children}</th>,
            td: ({ children }) => (
              <td className="border-t border-zinc-800/80 px-3 py-2 text-zinc-200 align-top">
                {children}
              </td>
            ),
            a: ({ href, children }) => (
              <Link
                href={href ?? "#"}
                className="text-amber-400 underline underline-offset-4 hover:text-amber-300"
              >
                {children}
              </Link>
            ),
          }}
        >
          {article.body}
        </ReactMarkdown>
      </section>

      {/* Related official passive tree nodes */}
      {relatedNodes.length > 0 ? (
        <section
          data-testid="wiki-related-nodes"
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3"
        >
          <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-100">
            <GitFork className="h-4 w-4 text-amber-400" aria-hidden />
            <span>关联官方天赋节点（PoE2 {officialGraph.metadata.gameVersion}）</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedNodes.map((node) => (
              <Link
                key={node.id}
                href={`/passive-tree?node=${encodeURIComponent(node.id)}`}
                data-testid={`related-node-link-${node.id}`}
                className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 hover:border-amber-500/50 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-100">{node.name}</span>
                  <span className="text-amber-300">
                    ID {node.id} · {node.kind}
                  </span>
                </div>
                {node.description ? (
                  <p className="text-xs text-zinc-400 line-clamp-2">{node.description}</p>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Related wiki articles */}
      {relatedArticles.length > 0 ? (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <h2 className="text-base font-semibold text-zinc-100">关联机制词条</h2>
          <div className="flex flex-wrap gap-2">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.frontmatter.id}
                href={`/wiki/${rel.frontmatter.id}`}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 hover:border-amber-500/50 hover:text-amber-300"
              >
                {rel.frontmatter.title}
                {rel.frontmatter.englishTitle ? ` (${rel.frontmatter.englishTitle})` : ""}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Verified sources */}
      <section
        data-testid="wiki-sources"
        className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2.5"
      >
        <h2 className="text-base font-semibold text-zinc-100">数据来源与署名</h2>
        <ul className="space-y-2 text-xs text-zinc-300">
          {fm.sources.map((src, idx) => (
            <li
              key={`${src.name}-${idx}`}
              className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-zinc-100">{src.name}</span>
                {src.url ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-amber-400 hover:underline"
                  >
                    <span>查看上游仓库</span>
                    <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                ) : null}
              </div>
              {src.attribution ? <p className="text-zinc-400">{src.attribution}</p> : null}
              <p className="text-zinc-500">
                {src.license ? `许可：${src.license}` : null}
                {src.accessedAt ? ` · 核对时间：${src.accessedAt}` : null}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
