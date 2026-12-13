import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GitFork,
  Tag,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArticleToc, type ArticleTocItem } from "@/components/wiki/article-toc";
import { ResponsiveMarkdownTable } from "@/components/wiki/responsive-markdown-table";
import { WIKI_CATEGORY_LABELS } from "@/domain/wiki";
import {
  getOfficialPassiveTreeGraph,
  getPublishedWikiArticleBySlug,
  getPublishedWikiArticles,
} from "@/services/wiki-repository";

interface WikiDetailPageProps {
  params: Promise<{ slug: string }>;
}

function stripInlineMarkdown(markdownText: string): string {
  return markdownText
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .trim();
}

function extractReactNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractReactNodeText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractReactNodeText(node.props.children);
  }
  return "";
}

function makeUniqueHeadingId(text: string, seenCounts: Map<string, number>): string {
  const normalized = text
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  const baseId = normalized ? `section-${normalized}` : "section";
  const count = (seenCounts.get(baseId) ?? 0) + 1;
  seenCounts.set(baseId, count);
  return count === 1 ? baseId : `${baseId}-${count}`;
}

function extractArticleHeadings(markdownBody: string): ArticleTocItem[] {
  const headings: ArticleTocItem[] = [];
  const seenCounts = new Map<string, number>();
  let inCodeFence = false;

  for (const rawLine of markdownBody.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^##\s+(.+?)\s*#*\s*$/.exec(trimmed);
    if (!match) continue;

    const cleanText = stripInlineMarkdown(match[1]);
    if (!cleanText) continue;

    headings.push({
      id: makeUniqueHeadingId(cleanText, seenCounts),
      text: cleanText,
    });
  }

  return headings;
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

  const headings = extractArticleHeadings(article.body);
  const renderHeadingCounts = new Map<string, number>();

  return (
    <article id="top" className="space-y-6 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          href="/mechanics"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-[#d3bc8e] hover:text-[#e6d2aa] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>返回游戏机制百科</span>
        </Link>
        <span className="text-zinc-400">预计阅读 {article.readingTimeMinutes} 分钟</span>
      </div>

      <header className="space-y-3 border-b border-white/10 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#684d2f]/70 bg-[#2b2417]/75 px-3 py-0.5 font-medium text-[#e6d2aa]">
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
            <p className="text-sm text-zinc-400 break-words">
              英文原名：{fm.englishTitle}
              {fm.aliases.length > 0 ? ` · 常用别名：${fm.aliases.join(" / ")}` : ""}
            </p>
          ) : null}
        </div>

        <p className="rounded-xl border border-white/10 bg-[#17171c] p-4 text-sm text-zinc-200 leading-relaxed break-words">
          {fm.summary}
        </p>

        {fm.tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Tag className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden />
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

      <ArticleToc items={headings} />

      {/* Markdown body */}
      <section className="rounded-xl border border-white/10 bg-[#17171c] p-4 sm:p-6 space-y-4">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => {
              const headingText = extractReactNodeText(children).trim();
              const headingId = makeUniqueHeadingId(headingText, renderHeadingCounts);
              return (
                <h2
                  id={headingId}
                  className="scroll-mt-20 pt-2 text-lg font-bold text-[#e6d2aa] border-b border-white/10 pb-1.5 break-words"
                >
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => (
              <h3 className="pt-1 text-base font-semibold text-zinc-100 break-words">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="text-sm text-zinc-200 leading-7 break-words">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc pl-5 space-y-2 text-sm text-zinc-200 leading-7">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal pl-5 space-y-2 text-sm text-zinc-200 leading-7">
                {children}
              </ol>
            ),
            li: ({ children }) => <li className="leading-7 break-words">{children}</li>,
            code: ({ children }) => (
              <code className="rounded bg-[#111112] px-1.5 py-0.5 text-xs text-[#e6d2aa] border border-white/10 break-words">
                {children}
              </code>
            ),
            pre: ({ children }) => (
              <pre className="overflow-x-auto rounded-lg border border-white/10 bg-[#111112] p-3 text-xs leading-relaxed">
                {children}
              </pre>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-[#d3bc8e]/60 pl-4 text-sm text-zinc-300 leading-7 italic break-words">
                {children}
              </blockquote>
            ),
            table: ({ children }) => <ResponsiveMarkdownTable>{children}</ResponsiveMarkdownTable>,
            a: ({ href, children }) => {
              const targetHref = href ?? "#";
              const isExternal = /^https?:\/\//i.test(targetHref);
              if (isExternal) {
                return (
                  <a
                    href={targetHref}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-400 underline underline-offset-4 hover:text-amber-300 break-all sm:break-words"
                  >
                    {children}
                  </a>
                );
              }
              return (
                <Link
                  href={targetHref}
                  className="text-amber-400 underline underline-offset-4 hover:text-amber-300 break-words"
                >
                  {children}
                </Link>
              );
            },
          }}
        >
          {article.body}
        </ReactMarkdown>

        <div className="flex justify-end border-t border-zinc-800/70 pt-3">
          <a
            href="#top"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-amber-500/50 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            <span>返回顶部</span>
          </a>
        </div>
      </section>

      {/* Related official passive tree nodes */}
      {relatedNodes.length > 0 ? (
        <section
          data-testid="wiki-related-nodes"
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-3"
        >
          <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-100">
            <GitFork className="h-4 w-4 text-amber-400 shrink-0" aria-hidden />
            <span>关联官方天赋节点（PoE2 {officialGraph.metadata.gameVersion}）</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedNodes.map((node) => (
              <Link
                key={node.id}
                href={`/passive-tree?node=${encodeURIComponent(node.id)}`}
                data-testid={`related-node-link-${node.id}`}
                className="flex min-h-[40px] min-w-0 flex-col justify-center rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 hover:border-amber-500/50 transition-colors space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-100 break-words">{node.name}</span>
                  <span className="shrink-0 text-amber-300">
                    ID {node.id} · {node.kind}
                  </span>
                </div>
                {node.description ? (
                  <p className="text-xs leading-relaxed text-zinc-400 line-clamp-2 break-words">
                    {node.description}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Related wiki articles */}
      {relatedArticles.length > 0 ? (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-semibold text-zinc-100">关联机制词条</h2>
          <div className="flex flex-wrap gap-2">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.frontmatter.id}
                href={`/wiki/${rel.frontmatter.id}`}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-200 hover:border-amber-500/50 hover:text-amber-300 break-words"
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
        className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-2.5"
      >
        <h2 className="text-base font-semibold text-zinc-100">数据来源与署名</h2>
        <ul className="space-y-2 text-xs text-zinc-300">
          {fm.sources.map((src, idx) => (
            <li
              key={`${src.name}-${idx}`}
              className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 space-y-1.5 break-words"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-zinc-100 break-words">{src.name}</span>
                {src.url ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 text-amber-400 hover:underline break-all sm:break-words"
                  >
                    <span>查看上游仓库</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
                  </a>
                ) : null}
              </div>
              {src.attribution ? (
                <p className="text-zinc-400 leading-relaxed break-words">{src.attribution}</p>
              ) : null}
              <p className="text-zinc-500 break-words">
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
