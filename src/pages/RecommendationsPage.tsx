import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { RecommendationsPayload, RecommendedArticleBrief, getRecommendations } from "../api/client";
import { Layout } from "../components/Layout";

const ARTICLES_PER_PAGE = 6;

function ArticleCard({ a, recommended }: { a: RecommendedArticleBrief; recommended?: boolean }) {
  return (
    <article className="group flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 text-lg font-semibold leading-snug text-slate-900 group-hover:text-brand-800">
          {a.title}
        </h3>
        {recommended && (
          <span
            className="shrink-0 rounded-md bg-gradient-to-r from-brand-600 to-indigo-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm"
            title="Recommended for your role"
          >
            Recommended
          </span>
        )}
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{a.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {a.tags.map((t) => (
          <span key={t} className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {t}
          </span>
        ))}
      </div>
      <Link
        to={`/articles/${a.id}`}
        className="mt-5 inline-flex items-center text-sm font-semibold text-brand-600 hover:text-brand-500"
      >
        Read article
        <span className="ml-1 transition group-hover:translate-x-0.5" aria-hidden>
          →
        </span>
      </Link>
    </article>
  );
}

export function RecommendationsPage() {
  const { userId: rawId } = useParams();
  const userId = Number(rawId);
  const [recs, setRecs] = useState<RecommendationsPayload | null>(null);
  const [allArticles, setAllArticles] = useState<RecommendedArticleBrief[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set());
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!rawId || Number.isNaN(userId)) {
      setError("Invalid user");
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = await getRecommendations(userId);
        if (cancelled) return;
        setRecs(payload);
        setAllArticles(payload.all_articles);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [rawId, userId]);

  const tagOptions = useMemo(() => {
    const s = new Set<string>();
    for (const a of allArticles) {
      for (const t of a.tags) s.add(t);
    }
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [allArticles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allArticles.filter((a) => {
      if (selectedTags.size > 0) {
        const lower = new Set(a.tags.map((t) => t.toLowerCase()));
        const matchAll = [...selectedTags].every((t) => lower.has(t.toLowerCase()));
        if (!matchAll) return false;
      }
      if (!q) return true;
      const blob = `${a.title} ${a.summary} ${a.tags.join(" ")}`.toLowerCase();
      return blob.includes(q);
    });
  }, [allArticles, search, selectedTags]);

  const displayArticles = useMemo(() => {
    if (!recs) return filteredArticles;
    const recIds = new Set(recs.recommendations.map((r) => r.id));
    const first = filteredArticles.filter((a) => recIds.has(a.id));
    const rest = filteredArticles.filter((a) => !recIds.has(a.id));
    return [...first, ...rest];
  }, [filteredArticles, recs]);

  const tagFilterKey = useMemo(() => [...selectedTags].sort().join("|"), [selectedTags]);

  useEffect(() => {
    setPage(1);
  }, [search, tagFilterKey]);

  const totalPages = Math.max(1, Math.ceil(displayArticles.length / ARTICLES_PER_PAGE));

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  const pageArticles = useMemo(() => {
    const start = (page - 1) * ARTICLES_PER_PAGE;
    return displayArticles.slice(start, start + ARTICLES_PER_PAGE);
  }, [displayArticles, page]);

  const rangeStart = displayArticles.length === 0 ? 0 : (page - 1) * ARTICLES_PER_PAGE + 1;
  const rangeEnd = Math.min(page * ARTICLES_PER_PAGE, displayArticles.length);

  const recommendedIds = useMemo(
    () => new Set(recs?.recommendations?.map((r) => r.id) ?? []),
    [recs],
  );

  function toggleTag(tag: string) {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }

  if (loading) {
    return (
      <Layout>
        <div className="page-shell">
          <div className="page-sheet">
            <div className="h-16 animate-pulse border-b border-slate-100 bg-slate-50" />
            <div className="page-muted-strip">
              <div className="h-10 max-w-xl animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="page-body-padding">
              <div className="grid gap-6 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-48 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !recs) {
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

  const hasFilters = search.trim().length > 0 || selectedTags.size > 0;

  return (
    <Layout>
      <div className="page-shell">
        <div className="page-sheet">
          <header className="page-header">
            <div className="max-w-2xl">
              <h1 className="font-display text-xl font-semibold text-slate-900 sm:text-2xl">Articles</h1>
              <p className="page-lede mt-2">
                Picks matched to your role appear first. Search and tags filter the full library.
              </p>
              {recs.matched_tags.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">Matched topics</span>
                  {recs.matched_tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </header>

      <div className="page-muted-strip space-y-4">
        <label htmlFor="rec-search" className="sr-only">
          Search articles
        </label>
        <input
          id="rec-search"
          type="search"
          placeholder="Search title, summary, or tags…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field mt-0 max-w-xl"
          autoComplete="off"
        />
        {tagOptions.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Filter by tag</p>
            <div className="flex flex-wrap gap-2">
              {tagOptions.map((t) => {
                const active = selectedTags.has(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedTags(new Set());
                }}
                className="mt-3 text-sm font-medium text-brand-600 hover:text-brand-500"
              >
                Clear search & filters
              </button>
            )}
          </div>
        )}
      </div>

      <div className="page-body-padding">
      <section aria-labelledby="articles-count">
        <p id="articles-count" className="text-sm font-medium text-slate-700">
          {filteredArticles.length === allArticles.length
            ? `${allArticles.length} articles`
            : `${filteredArticles.length} of ${allArticles.length} articles`}
          {displayArticles.length > 0 && (
            <span className="font-normal text-slate-500">
              {" "}
              · Showing {rangeStart}–{rangeEnd} of {displayArticles.length}
            </span>
          )}
        </p>
        {displayArticles.length === 0 ? (
          <div className="card-muted mt-6 border-dashed text-center">
            <p className="font-medium text-slate-800">No articles match your search or filters.</p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedTags(new Set());
                }}
                className="mt-3 text-sm font-semibold text-brand-600 hover:text-brand-500"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {pageArticles.map((a) => (
                <ArticleCard key={a.id} a={a} recommended={recommendedIds.has(a.id)} />
              ))}
            </div>
            {totalPages > 1 && (
              <nav
                className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between"
                aria-label="Article pages"
              >
                <p className="order-2 text-sm text-slate-500 sm:order-1">
                  Page {page} of {totalPages}
                </p>
                <div className="order-1 flex items-center gap-2 sm:order-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="btn-secondary px-4 py-2 text-sm disabled:pointer-events-none disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="btn-secondary px-4 py-2 text-sm disabled:pointer-events-none disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
      </div>
        </div>
      </div>
    </Layout>
  );
}
