import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ChatMessage,
  User,
  getChatHistory,
  getUser,
  sendChatMessage,
  updateUser,
} from "../api/client";
import { AssistantChatPanel } from "../components/AssistantChatPanel";
import { Layout } from "../components/Layout";

const SAVE_REQUIRES_COMPANY_ROLE_MSG = "Add both Company and Role before saving.";

export function ProfilePage() {
  const { userId: rawId } = useParams();
  const navigate = useNavigate();
  const userId = Number(rawId);
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [chatting, setChatting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formRole, setFormRole] = useState("");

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
        const [u, history] = await Promise.all([getUser(userId), getChatHistory(userId)]);
        if (cancelled) return;
        setUser(u);
        setFormName(u.name);
        setFormEmail(u.email);
        setFormCompany(u.company ?? "");
        setFormRole(u.role ?? "");
        setMessages(history);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load profile");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [rawId, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatting]);

  const companyOk = formCompany.trim().length > 0;
  const roleOk = formRole.trim().length > 0;
  const canSaveProfile = companyOk && roleOk;

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!canSaveProfile) {
      setError(SAVE_REQUIRES_COMPANY_ROLE_MSG);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateUser(user.id, {
        name: formName,
        email: formEmail,
        company: formCompany || null,
        role: formRole || null,
      });
      setUser(updated);
      navigate(`/articles/u/${updated.id}`, { replace: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  async function onSendChat(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !user) return;
    const text = draft.trim();
    const optimisticId = -Date.now();
    const optimistic: ChatMessage = {
      id: optimisticId,
      user_id: user.id,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setDraft("");
    setChatting(true);
    setChatError(null);
    try {
      const res = await sendChatMessage(user.id, text);
      setUser(res.updated_profile);
      setMessages((prev) => {
        const withoutOptimistic = prev.filter((m) => m.id !== optimisticId);
        return [...withoutOptimistic, res.user_message, res.assistant_message];
      });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setDraft(text);
      setChatError(err instanceof Error ? err.message : "Chat failed");
    } finally {
      setChatting(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="page-shell">
          <div className="page-sheet">
            <div className="h-20 animate-pulse border-b border-slate-100 bg-slate-50" />
            <div className="grid gap-8 p-8 lg:grid-cols-[1fr_minmax(17rem,22rem)]">
              <div className="space-y-4">
                <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              </div>
              <div className="h-[min(70vh,520px)] animate-pulse rounded-lg border border-slate-100 bg-slate-50" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error && !user) {
    return (
      <Layout>
        <div className="page-shell">
          <div className="card-muted mx-auto max-w-md text-center">
            <p className="text-red-700">{error}</p>
            <Link to="/" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:text-brand-500">
              Back home
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (!user) return null;

  return (
    <Layout>
      <div className="page-shell">
        <div className="page-sheet">
          <header className="page-header">
            <div className="max-w-2xl min-w-0">
              <h1 className="font-display text-xl font-semibold text-slate-900 sm:text-2xl">Your profile</h1>
              <p className="page-lede mt-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                Update your details below. The assistant can help with what&apos;s missing.{" "}
                <span className="whitespace-nowrap">
                  Company and role are required to save and open your article list.
                </span>
              </p>
            </div>
          </header>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(20rem,22rem)] lg:divide-x lg:divide-slate-200/80">
            {/* Form column */}
            <section className="page-body-padding">
              <form onSubmit={onSaveProfile} className="space-y-8">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">Account</h2>
                  <p className="mt-1 text-sm text-slate-500">How we&apos;ll address you and reach you.</p>
                  <div className="mt-5 space-y-4">
                    <div>
                      <label className="label-field" htmlFor="p-name">
                        Full name
                      </label>
                      <input
                        id="p-name"
                        className="input-field"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        autoComplete="name"
                      />
                    </div>
                    <div>
                      <label className="label-field" htmlFor="p-email">
                        Email
                      </label>
                      <input
                        id="p-email"
                        type="email"
                        className="input-field"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        autoComplete="email"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="font-display text-lg font-semibold text-slate-900">Work</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Company and role are required to finish onboarding and open articles.
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-1">
                      <label className="label-field" htmlFor="p-company">
                        Company
                      </label>
                      <input
                        id="p-company"
                        name="profile_company"
                        className="input-field"
                        value={formCompany}
                        onChange={(e) => {
                          setFormCompany(e.target.value);
                          if (error === SAVE_REQUIRES_COMPANY_ROLE_MSG) setError(null);
                        }}
                        placeholder="Acme Inc."
                        autoComplete="organization"
                        data-lpignore="true"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="label-field" htmlFor="p-role">
                        Role
                      </label>
                      <input
                        id="p-role"
                        name="profile_role"
                        className="input-field"
                        value={formRole}
                        onChange={(e) => {
                          setFormRole(e.target.value);
                          if (error === SAVE_REQUIRES_COMPANY_ROLE_MSG) setError(null);
                        }}
                        placeholder="e.g. Product designer"
                        autoComplete="organization-title"
                        data-lpignore="true"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={saving || !canSaveProfile}
                    className="btn-primary order-1 w-full px-8 sm:order-none sm:w-auto sm:min-w-[11rem]"
                    title={!canSaveProfile ? "Fill in Company and Role to save" : undefined}
                  >
                    {saving ? "Saving…" : "Save & continue"}
                  </button>
                  {!canSaveProfile && (
                    <p className="order-2 text-sm text-slate-500 sm:max-w-xs sm:text-right">
                      Add both company and role to enable saving.
                    </p>
                  )}
                </div>
              </form>
            </section>

            {/* Assistant */}
            <aside className="border-b border-slate-200/80 bg-slate-50/80 lg:border-b-0 lg:bg-slate-50/50">
              <div className="sticky top-24 p-4 sm:p-5 lg:top-28">
                <div className="mx-auto h-[min(58vh,560px)] w-full max-w-md lg:mx-0 lg:max-w-none">
                  <AssistantChatPanel
                    messages={messages}
                    draft={draft}
                    onDraftChange={setDraft}
                    onSend={onSendChat}
                    chatting={chatting}
                    chatError={chatError}
                    bottomRef={bottomRef}
                  />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Layout>
  );
}
