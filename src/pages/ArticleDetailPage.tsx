import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Article, getArticle } from "../api/client";
import { Layout } from "../components/Layout";
import { USER_ID_STORAGE_KEY } from "../constants";

function tagList(tags: string): string[] {
  return tags
    .split(/[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function ArticleDetailPage() {
  const { articleId: rawId } = useParams();
  const id = Number(rawId);
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const storedUser = localStorage.getItem(USER_ID_STORAGE_KEY);

  useEffect(() => {
    if (!rawId || Number.isNaN(id)) {
      setError("Invalid article");
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const a = await getArticle(id);
        if (!cancelled) setArticle(a);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Not found");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [rawId, id]);

  if (loading) {
    return (
      <Layout>
        <div className="page-shell">
          <div className="page-sheet">
            <div className="mx-auto max-w-3xl space-y-4 p-6 sm:p-8">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-4/5 animate-pulse rounded-lg bg-slate-200" />
              <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !article) {
    return (
      <Layout>
        <div className="page-shell">
          <div className="card-muted mx-auto max-w-md text-center">
          <p className="text-red-700">{error ?? "Not found"}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:text-brand-500">
            Back home
          </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const backTo =
    storedUser && !Number.isNaN(Number(storedUser)) ? `/articles/u/${storedUser}` : "/";

  return (
    <Layout>
      <div className="page-shell">
        <Link
          to={backTo}
          className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
        >
          <span aria-hidden>←</span> Back
        </Link>
        <div className="page-sheet">
          <article className="page-body-padding">
            <div className="mx-auto max-w-3xl">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {article.title}
              </h1>
              <p className="page-lede mt-4 text-base">{article.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {tagList(article.tags).map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-10 space-y-4 text-[15px] leading-[1.75] text-slate-700">
                {(article.content?.trim()
                  ? article.content.split(/\n\s*\n/)
                  : [article.summary]
                )
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </Layout>
  );
}
