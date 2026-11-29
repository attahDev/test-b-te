import type { Metadata } from "next";
import Link from "next/link";
import { listMessages } from "../../lib/db";
import { remove, toggleRead } from "../actions";
import AdminPage from "../AdminPage";
import { button, field, when } from "../format";

export const metadata: Metadata = { title: "Messages - Admin - Black Tech Expo", robots: { index: false, follow: false } };

async function Messages({ search }: { search: Promise<{ q?: string; filter?: string }> }) {
  const { q = "", filter = "all" } = await search;
  const unreadOnly = filter === "unread";
  const messages = await listMessages(q.trim().slice(0, 100), unreadOnly);
  const tab = (value: string, label: string) => (
    <Link
      href={{ pathname: "/guessthisismyadmin/messages", query: { ...(q ? { q } : {}), ...(value === "unread" ? { filter: value } : {}) } }}
      aria-current={filter === value || (value === "all" && !unreadOnly) ? "page" : undefined}
      className={`rounded-full border px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] ${(value === "unread") === unreadOnly ? "border-white/25 bg-white/10 text-white" : "border-white/10 text-white/50 hover:text-white"}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <form action="/guessthisismyadmin/messages" className="flex min-w-[240px] flex-1 gap-2">
          {unreadOnly && <input type="hidden" name="filter" value="unread" />}
          <input name="q" defaultValue={q} placeholder="Search name, email, organisation or message" aria-label="Search messages" className={field} />
          <button className={button}>Search</button>
        </form>
        <div className="flex gap-2">{tab("all", "All")}{tab("unread", "Unread")}</div>
      </div>
      <p className="mt-5 text-sm text-white/50">{messages.length} {messages.length === 1 ? "message" : "messages"}{q ? ` matching “${q}”` : ""}</p>
      {messages.length === 0 ? (
        <p className="mt-8 text-white/60">{q || unreadOnly ? "Nothing matches that." : "No messages yet."}</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-xl border p-5 ${m.read ? "border-white/10 bg-white/[0.02]" : "border-[#E97868]/50 bg-white/[0.05]"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {m.name} <a href={`mailto:${m.email}`} className="ml-2 text-sm font-normal text-[#E97868] underline underline-offset-4">{m.email}</a>
                </p>
                <time dateTime={m.created_at} className="text-xs text-white/50">{when(m.created_at)}</time>
              </div>
              <p className="mt-1 text-xs text-white/50">{[m.organisation, m.audience].filter(Boolean).join(" · ") || "No organisation or type given"}</p>
              <p className="mt-3 whitespace-pre-wrap text-white/85">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Black Tech Expo")}`} className={button}>Reply</a>
                <form action={toggleRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="read" value={String(!m.read)} />
                  <button className={button}>{m.read ? "Mark unread" : "Mark read"}</button>
                </form>
                <form action={remove}>
                  <input type="hidden" name="id" value={m.id} />
                  <button className={`${button} hover:border-[#ff4764] hover:text-[#ff8a9a]`}>Delete</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function MessagesPage(props: PageProps<"/guessthisismyadmin/messages">) {
  return (
    <AdminPage active="messages" title="Messages">
      <Messages search={props.searchParams as Promise<{ q?: string; filter?: string }>} />
    </AdminPage>
  );
}
