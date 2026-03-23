/**
 * API base URL:
 * - `npm run dev`: default `http://127.0.0.1:8000` (direct CORS; avoids flaky Vite proxy on some setups).
 * - Set `VITE_API_URL` in `.env` to override (use `""` to force same-origin + Vite proxy only).
 * - Production build: empty → relative `/api` (same host as the static site).
 */
function getApiBase(): string {
  const raw = import.meta.env.VITE_API_URL;
  if (typeof raw === "string") {
    const s = raw.trim();
    if (s === "" || s === "undefined" || s === "null") return "";
    return s.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) return "http://127.0.0.1:8000";
  return "";
}

const API_BASE = getApiBase();

function apiPath(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (!API_BASE) return p;
  return `${API_BASE}${p}`;
}

export type User = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  role: string | null;
  is_profile_complete: boolean;
  created_at: string;
};

export type ChatMessage = {
  id: number;
  user_id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type Article = {
  id: number;
  title: string;
  summary: string;
  content: string;
  tags: string;
  created_at: string;
};

function formatApiDetail(detail: unknown): string {
  if (detail == null) return "";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (item && typeof item === "object") {
          const o = item as Record<string, unknown>;
          if (typeof o.msg === "string") return o.msg;
          if (typeof o.message === "string") return o.message;
        }
        return JSON.stringify(item);
      })
      .filter(Boolean)
      .join(" ");
  }
  return JSON.stringify(detail);
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body?.detail !== undefined) {
        detail = formatApiDetail(body.detail) || detail;
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

const jsonHeaders = { "Content-Type": "application/json", Accept: "application/json" };

export async function signup(payload: {
  name: string;
  email: string;
  password: string;
  company?: string;
  role?: string;
}): Promise<User> {
  const res = await fetch(apiPath("/api/signup"), {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });
  return handle<User>(res);
}

export async function signIn(payload: { email: string; password: string }): Promise<User> {
  const res = await fetch(apiPath("/api/signin"), {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });
  return handle<User>(res);
}

export async function getUser(userId: number): Promise<User> {
  const res = await fetch(apiPath(`/api/users/${userId}`), { headers: { Accept: "application/json" } });
  return handle<User>(res);
}

export async function updateUser(
  userId: number,
  payload: Partial<Pick<User, "name" | "email" | "company" | "role">>,
): Promise<User> {
  const res = await fetch(apiPath(`/api/users/${userId}`), {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });
  return handle<User>(res);
}

export async function getChatHistory(userId: number): Promise<ChatMessage[]> {
  const res = await fetch(apiPath(`/api/users/${userId}/chat`), { headers: { Accept: "application/json" } });
  return handle<ChatMessage[]>(res);
}

export type ChatSendResponse = {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  updated_profile: User;
};

export async function sendChatMessage(userId: number, message: string): Promise<ChatSendResponse> {
  const res = await fetch(apiPath(`/api/users/${userId}/chat`), {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ message }),
  });
  return handle<ChatSendResponse>(res);
}

export type RecommendedArticleBrief = {
  id: number;
  title: string;
  summary: string;
  tags: string[];
};

export type RecommendationsPayload = {
  user_id: number;
  role: string | null;
  matched_tags: string[];
  recommendations: RecommendedArticleBrief[];
  all_articles: RecommendedArticleBrief[];
};

export async function getRecommendations(userId: number): Promise<RecommendationsPayload> {
  const res = await fetch(apiPath(`/api/users/${userId}/recommendations`), {
    headers: { Accept: "application/json" },
  });
  return handle<RecommendationsPayload>(res);
}

export async function getArticle(articleId: number): Promise<Article> {
  const res = await fetch(apiPath(`/api/articles/${articleId}`), { headers: { Accept: "application/json" } });
  return handle<Article>(res);
}
