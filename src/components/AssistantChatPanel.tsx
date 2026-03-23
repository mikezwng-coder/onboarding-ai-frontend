import type { FormEvent, Ref, RefObject } from "react";
import type { ChatMessage } from "../api/client";

function formatMessageTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

function AssistantAvatar({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-brand-600 to-indigo-600 text-white ${className}`}
      aria-hidden
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.847a4.5 4.5 0 003.09 3.09L15.75 12l-2.847.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
        />
      </svg>
    </div>
  );
}

function UserAvatar({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-600 ${className}`}
      aria-hidden
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <AssistantAvatar />
      <div className="rounded-lg rounded-bl-md border border-slate-200 bg-white px-3 py-2.5">
        <div className="flex items-center gap-1.5" aria-label="Assistant is typing">
          <span className="assistant-typing-dot h-2 w-2 rounded-full bg-brand-400" />
          <span className="assistant-typing-dot h-2 w-2 rounded-full bg-brand-400" />
          <span className="assistant-typing-dot h-2 w-2 rounded-full bg-brand-400" />
        </div>
      </div>
    </div>
  );
}

type AssistantChatPanelProps = {
  messages: ChatMessage[];
  draft: string;
  onDraftChange: (v: string) => void;
  onSend: (e: FormEvent) => void;
  chatting: boolean;
  chatError: string | null;
  bottomRef: RefObject<HTMLDivElement | null>;
};

export function AssistantChatPanel({
  messages,
  draft,
  onDraftChange,
  onSend,
  chatting,
  chatError,
  bottomRef,
}: AssistantChatPanelProps) {
  const canSend = draft.trim().length > 0 && !chatting;

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-3 py-3 sm:px-4">
        <AssistantAvatar />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-slate-900">Assistant</h2>
          <p className="text-xs text-slate-500">Profile help</p>
        </div>
      </div>

      {chatError && (
        <div className="shrink-0 border-b border-red-100 bg-red-50 px-4 py-2.5 text-sm text-red-800" role="alert">
          {chatError}
        </div>
      )}

      {/* Thread */}
      <div className="assistant-chat-scroll flex min-h-0 flex-1 flex-col overflow-y-auto bg-slate-50 px-3 py-4 sm:px-4">
        {messages.length === 0 && !chatting && (
          <div className="m-auto flex max-w-sm flex-col items-center px-4 py-8 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-800">Message the assistant</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Ask for help with company, role, or how to finish your profile. Edits still happen in the
              form — this is your thinking partner.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {messages.map((m) => {
            const isUser = m.role === "user";
            const time = formatMessageTime(m.created_at);
            return (
              <div
                key={m.id}
                className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                {isUser ? <UserAvatar /> : <AssistantAvatar />}
                <div className={`min-w-0 max-w-full ${isUser ? "items-end" : "items-start"} flex flex-col`}>
                  <div className={`mb-1 flex items-center gap-2 px-0.5 ${isUser ? "flex-row-reverse" : ""}`}>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {isUser ? "You" : "Assistant"}
                    </span>
                    {time && (
                      <span className="text-[11px] text-slate-400 tabular-nums">{time}</span>
                    )}
                  </div>
                  <div
                    className={`rounded-lg px-3 py-2 text-[15px] leading-relaxed ${
                      isUser
                        ? "rounded-tr-sm bg-gradient-to-br from-brand-600 to-indigo-600 text-white"
                        : "rounded-tl-sm border border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.content}</p>
                  </div>
                </div>
              </div>
            );
          })}
          {chatting && <TypingIndicator />}
          <div ref={bottomRef as Ref<HTMLDivElement>} className="h-px shrink-0" />
        </div>
      </div>

      {/* Composer */}
      <form
        onSubmit={onSend}
        className="shrink-0 border-t border-slate-200 bg-white p-3 sm:p-4"
      >
        <div className="flex items-end gap-2 rounded-lg border border-slate-200 bg-white p-1 transition focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
          <label htmlFor="assistant-chat-input" className="sr-only">
            Message to assistant
          </label>
          <textarea
            id="assistant-chat-input"
            rows={1}
            className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            placeholder="Message the assistant…"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            disabled={chatting}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend(e as unknown as FormEvent);
              }
            }}
          />
          <button
            type="submit"
            disabled={!canSend}
            className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm transition hover:from-brand-500 hover:to-indigo-500 disabled:pointer-events-none disabled:opacity-40"
            aria-label="Send message"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-400">
          Only saves from the profile form apply to your account.
        </p>
      </form>
    </div>
  );
}
