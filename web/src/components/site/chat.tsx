"use client";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useSitePathname, useSiteT } from "@/components/site/link";
import Link from "@/components/site/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MessageCircle, Send, X, Sparkles, Loader2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/format";
import { apiUrl } from "@/lib/api-base";

type ChatProps = { assistantName: string; greeting: string; storageKey: string; suggestions?: string[] };


function safeStorage<T>(fn: () => T, fallback: T): T {
  try { return fn(); } catch { return fallback; }
}

/** Floating launcher shown on every page (except /concierge). Opens on `window.dispatchEvent(new Event("open-chat"))` or #chat links. */
export function ChatWidget({ hideOnHome, ...props }: ChatProps & { hideOnHome?: boolean }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const clearQuestion = useCallback(() => setQuestion(""), []);
  const pathname = useSitePathname();
  const { t } = useSiteT();
  useEffect(() => {
    // An "open-chat" CustomEvent may carry { question } to send straight away (e.g. the hero ask box).
    const onOpen = (e: Event) => {
      const q = (e as CustomEvent<{ question?: string } | undefined>).detail?.question?.trim();
      if (q) setQuestion(q);
      setOpen(true);
    };
    const onHash = () => window.location.hash === "#chat" && setOpen(true);
    window.addEventListener("open-chat", onOpen);
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      window.removeEventListener("open-chat", onOpen);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  // Open: Escape closes, focus moves into the panel, and on phones (where the panel covers the
  // page) the page behind stops scrolling. Closing hands focus back to the launcher.
  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const launcher = launcherRef.current;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus({ preventScroll: true });
    const phone = window.matchMedia("(max-width: 639px)").matches;
    if (phone) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      if (phone) document.body.style.overflow = "";
      launcher?.focus({ preventScroll: true });
    };
  }, [open]);
  // The lounge home page *is* the chat, so the floating launcher would duplicate it.
  const hidden = Boolean(pathname?.endsWith("/concierge") || (hideOnHome && pathname === "/"));
  // Tell the page whether the launcher is showing and the panel open (the WhatsApp button moves around them).
  useEffect(() => {
    const el = document.documentElement;
    if (hidden) delete el.dataset.chatLauncher; else el.dataset.chatLauncher = "";
    if (open && !hidden) el.dataset.chatOpen = ""; else delete el.dataset.chatOpen;
    return () => { delete el.dataset.chatLauncher; delete el.dataset.chatOpen; };
  }, [hidden, open]);
  if (hidden) return null;

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={t.common.chatWith(props.assistantName)}
          tabIndex={-1}
          className="chat-pop fixed inset-x-3 bottom-3 top-20 z-50 flex flex-col overflow-hidden rounded-[calc(var(--radius)+6px)] border bg-background shadow-2xl outline-none sm:inset-auto sm:bottom-24 sm:end-6 sm:h-[620px] sm:max-h-[calc(100dvh-8rem)] sm:w-[400px]"
        >
          <ChatPanel {...props} initialQuestion={question} onQuestionSent={clearQuestion} onClose={() => setOpen(false)} />
        </div>
      )}
      {/* On phones the open panel has its own close button; the launcher would sit on the send button. */}
      <button
        ref={launcherRef}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t.chat.close : t.common.chatWith(props.assistantName)}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 end-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition hover:scale-105 sm:bottom-6 sm:end-6",
          open && "max-sm:hidden",
        )}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
    </>
  );
}

/** Shared chat state: session persistence, transport, send/reset. Used by the widget and the lounge home. */
export function useConciergeChat(storageKey: string) {
  const sessionKey = `chat:${storageKey}:session`;
  const msgsKey = `chat:${storageKey}:messages`;
  // Start empty on the server and first client render (hydration-safe), then restore from localStorage.
  const [sessionId, setSessionId] = useState("");
  const { locale } = useSiteT();
  // The page's language goes with every message, so the concierge answers in it.
  const transport = useMemo(() => new DefaultChatTransport({ api: apiUrl("/api/chat"), body: () => ({ sessionId, locale }) }), [sessionId, locale]);
  const { messages, sendMessage, status, error, setMessages, clearError } = useChat({ transport });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    const saved = safeStorage(() => localStorage.getItem(sessionKey), null);
    const restored = safeStorage<UIMessage[]>(() => JSON.parse(localStorage.getItem(msgsKey) ?? "[]"), []);
    /* eslint-disable react-hooks/set-state-in-effect -- syncing from an external store (localStorage) */
    setSessionId(saved ?? crypto.randomUUID());
    if (restored.length) setMessages(restored);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [sessionKey, msgsKey, setMessages]);
  useEffect(() => {
    if (sessionId) safeStorage(() => localStorage.setItem(sessionKey, sessionId), undefined);
  }, [sessionId, sessionKey]);
  useEffect(() => {
    if (status === "ready" && sessionId) safeStorage(() => localStorage.setItem(msgsKey, JSON.stringify(messages.slice(-30))), undefined);
  }, [messages, status, msgsKey, sessionId]);

  // Stable between renders while `busy` is unchanged, so effects that depend on it (the queued
  // hero question) re-run when a reply finishes, not on every streamed token.
  const send = useCallback((text: string) => {
    const t = text.trim();
    if (!t || busy) return false;
    clearError();
    sendMessage({ text: t });
    return true;
  }, [busy, clearError, sendMessage]);
  const reset = () => {
    setMessages([]);
    setSessionId(crypto.randomUUID());
    safeStorage(() => localStorage.removeItem(msgsKey), undefined);
  };
  return { messages, status, error, busy, send, reset, ready: Boolean(sessionId) };
}

/** Renders one message's parts (text, tool progress, lead confirmation). */
export function MessageView({ m }: { m: UIMessage }) {
  const { t } = useSiteT();
  return (
    <>
      {m.parts.map((part, i) => {
        if (part.type === "text" && part.text.trim()) {
          return <Bubble key={i} role={m.role}>{m.role === "assistant" ? renderMarkdown(part.text) : part.text}</Bubble>;
        }
        if (part.type === "tool-searchProjects" && part.state !== "output-available" && part.state !== "output-error") {
          return <Status key={i}>{t.chat.searching}</Status>;
        }
        if (part.type === "tool-captureLead" && part.state === "output-available") {
          const out = part.output as { saved?: boolean; whatsapp?: string | null };
          if (!out?.saved) return null;
          return (
            <div key={i} className="rounded-[var(--radius)] border border-primary/40 bg-primary/10 p-3 text-sm">
              {t.chat.leadSaved}
              {out.whatsapp && <a href={out.whatsapp} target="_blank" rel="noreferrer" className="btn btn-primary mt-2 w-full !py-2">{t.chat.continueWhatsapp}</a>}
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

export function ChatError({ error }: { error: Error }) {
  const { t } = useSiteT();
  return <div role="alert" className="rounded-[var(--radius)] border border-red-500/40 bg-red-500/10 p-3 text-sm">{errorText(error, t.chat.error)}</div>;
}

export function ChatPanel({ assistantName, greeting, storageKey, suggestions, onClose, initialQuestion, onQuestionSent }: ChatProps & {
  onClose?: () => void; initialQuestion?: string; onQuestionSent?: () => void;
}) {
  const { messages, status, error, busy, send, reset, ready } = useConciergeChat(storageKey);
  const { t } = useSiteT();
  const chips = suggestions?.length ? suggestions : t.chat.suggestions;
  // A question handed over by the hero box is sent once the session is ready and the concierge is
  // not mid-reply; while busy it waits, and `send` changing when the reply ends retries it once.
  useEffect(() => {
    if (initialQuestion && ready && !busy && send(initialQuestion)) onQuestionSent?.();
  }, [initialQuestion, ready, busy, send, onQuestionSent]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  // Braces matter: newer browsers return a Promise from scrollIntoView, which React would treat as a cleanup.
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, status]);
  const submit = (t: string) => { if (send(t)) setInput(""); };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Sparkles size={16} /></span>
          <div>
            <p className="font-heading leading-tight">{assistantName}</p>
            <p className="text-xs text-muted-foreground">{t.chat.repliesInstantly}</p>
          </div>
        </div>
        <div className="-me-2 flex items-center">
          {messages.length > 0 && (
            <button onClick={reset} className="flex h-11 w-11 items-center justify-center rounded text-muted-foreground hover:text-foreground" aria-label={t.chat.newConversation} title={t.chat.newConversation}><RotateCcw size={16} /></button>
          )}
          {onClose && <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded text-muted-foreground hover:text-foreground" aria-label={t.chat.close}><X size={18} /></button>}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite">
        <Bubble role="assistant">{renderMarkdown(greeting)}</Bubble>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {chips.map((s) => (
              <button key={s} onClick={() => submit(s)} className="rounded-full border px-3 py-1.5 text-sm text-muted-foreground hover:border-primary hover:text-primary">{s}</button>
            ))}
          </div>
        )}
        {messages.map((m) => <MessageView key={m.id} m={m} />)}
        {awaitingReply(status, messages) && <Typing label={t.chat.thinking} />}
        {error && <ChatError error={error} />}
        <div ref={endRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="flex items-end gap-2 border-t p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(input); } }}
          rows={1}
          maxLength={2000}
          placeholder={t.chat.placeholder}
          className="input max-h-32 min-h-[44px] flex-1 resize-none"
          aria-label={t.chat.message}
        />
        <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary !h-11 !w-11 !p-0" aria-label={t.chat.send}>
          {busy ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} className="rtl:-scale-x-100" />}
        </button>
      </form>
    </div>
  );
}

/**
 * True from sending until the reply shows something: while the request is in flight, and while the
 * stream has started but carried no words or tool step yet.
 */
export function awaitingReply(status: string, messages: UIMessage[]) {
  if (status === "submitted") return true;
  if (status !== "streaming") return false;
  const last = messages[messages.length - 1];
  if (!last || last.role !== "assistant") return true;
  return !last.parts.some((p) => (p.type === "text" && p.text.trim()) || p.type.startsWith("tool-"));
}

/** The concierge's typing bubble: three pulsing dots where its reply will appear. */
export function Typing({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label}>
      <Bubble role="assistant">
        <span className="typing-dots" aria-hidden="true"><span /><span /><span /></span>
      </Bubble>
    </div>
  );
}

function Bubble({ role, children }: { role: string; children: ReactNode }) {
  const mine = role === "user";
  return (
    <div className={cn("flex", mine && "justify-end")}>
      <div dir="auto" className={cn(
        "prose-chat max-w-[85%] whitespace-pre-wrap [overflow-wrap:anywhere] rounded-[calc(var(--radius)+4px)] px-3.5 py-2.5 text-[0.95rem] leading-relaxed",
        mine ? "bubble-user bg-primary text-primary-foreground" : "bubble-assistant bg-muted",
      )}>
        {children}
      </div>
    </div>
  );
}

export function Status({ children }: { children: ReactNode }) {
  return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" />{children}</p>;
}

/**
 * The server's own words when it sent any: a JSON body for refusals before the stream (rate limits,
 * no provider), or the stream's error text, which the API already writes for visitors.
 */
function errorText(error: Error, fallback: string) {
  const msg = error.message?.trim() ?? "";
  try {
    const parsed = JSON.parse(msg);
    if (parsed?.error) return parsed.error as string;
  } catch {}
  if (msg && msg.length <= 240 && !/^(failed to fetch|load failed|networkerror)/i.test(msg) && !msg.includes("{")) return msg;
  return fallback;
}

// Minimal, safe markdown: links, **bold**, and "- " bullets. No HTML is ever injected.
function renderMarkdown(text: string): ReactNode {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let list: ReactNode[] = [];
  const flush = () => { if (list.length) { out.push(<ul key={`ul${out.length}`}>{list}</ul>); list = []; } };
  lines.forEach((line, i) => {
    const m = line.match(/^\s*[-*•]\s+(.*)/);
    if (m) list.push(<li key={i}>{inline(m[1])}</li>);
    else { flush(); out.push(<Fragment key={i}>{inline(line)}{i < lines.length - 1 ? "\n" : ""}</Fragment>); }
  });
  flush();
  return out;
}

function inline(s: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    if (m[1]) {
      const href = m[2];
      const label = inline(m[1]); // "[**Vista 3**](…)"
      if (href.startsWith("/")) parts.push(<Link key={m.index} href={href}>{label}</Link>);
      else if (/^https?:\/\//.test(href)) parts.push(<a key={m.index} href={href} target="_blank" rel="noreferrer nofollow">{label}</a>);
      else parts.push(<Fragment key={m.index}>{label}</Fragment>);
    } else parts.push(<strong key={m.index}>{inline(m[3])}</strong>); // "**[Vista 3](…)**" keeps its link
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push(s.slice(last));
  return parts;
}
