import type { Metadata } from "next";
import Link from "next/link";
import { getStats, listMessages, listSubscribers } from "../lib/db";
import AdminPage from "./AdminPage";
import { button, day, when } from "./format";

export const metadata: Metadata = { title: "Admin - Black Tech Expo", robots: { index: false, follow: false } };

async function Overview() {
  const [stats, messages, subscribers] = await Promise.all([getStats(), listMessages("", false, 5), listSubscribers("", 6)]);
  const peak = Math.max(1, ...stats.days.flatMap((d) => [d.messages, d.subscribers]));
  const tiles = [
    { label: "Messages", value: stats.messages, note: `${stats.messagesWeek} this week` },
    { label: "Unread", value: stats.unread, note: stats.unread ? "Waiting for a reply" : "All caught up" },
    { label: "Subscribers", value: stats.subscribers, note: `${stats.subscribersWeek} this week` },
  ];

  return (
    <div className="flex flex-col gap-10">
      <dl className="grid gap-4 sm:grid-cols-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <dt className="text-[11px] uppercase tracking-[0.26em] text-white/50">{tile.label}</dt>
            <dd className="mt-3 text-4xl font-extralight tabular-nums">{tile.value}</dd>
            <p className="mt-2 text-xs text-white/45">{tile.note}</p>
          </div>
        ))}
      </dl>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[11px] uppercase tracking-[0.26em] text-white/60">Last 14 days</h2>
          <p className="flex gap-4 text-[11px] uppercase tracking-[0.18em] text-white/50">
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#E97868]" />Messages</span>
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#9db8ff]" />Subscribers</span>
          </p>
        </div>
        <div role="img" aria-label={`Messages and subscribers per day, ${stats.messagesWeek} messages and ${stats.subscribersWeek} subscribers in the last 7 days`} className="mt-6 flex h-36 items-end gap-1.5 sm:gap-3">
          {stats.days.map((entry) => (
            <div key={entry.day} className="flex h-full flex-1 flex-col justify-end gap-1" title={`${day(entry.day)}: ${entry.messages} messages, ${entry.subscribers} subscribers`}>
              <div className="flex flex-1 items-end justify-center gap-0.5">
                <div className="w-full max-w-3 rounded-t bg-[#E97868]" style={{ height: `${(entry.messages / peak) * 100}%`, minHeight: entry.messages ? 3 : 0 }} />
                <div className="w-full max-w-3 rounded-t bg-[#9db8ff]" style={{ height: `${(entry.subscribers / peak) * 100}%`, minHeight: entry.subscribers ? 3 : 0 }} />
              </div>
              <span className="text-center text-[9px] text-white/35 max-sm:hidden">{day(entry.day).split(" ")[0]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-[0.26em] text-white/60">Latest messages</h2>
            <Link href="/guessthisismyadmin/messages" className={button}>View all</Link>
          </div>
          {messages.length === 0 ? (
            <p className="mt-5 text-sm text-white/50">No messages yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {messages.map((m) => (
                <li key={m.id} className="py-3">
                  <p className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium">{!m.read && <i className="h-1.5 w-1.5 rounded-full bg-[#E97868]" />}{m.name}</span>
                    <time dateTime={m.created_at} className="text-xs text-white/40">{when(m.created_at)}</time>
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-white/60">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-[0.26em] text-white/60">New subscribers</h2>
            <Link href="/guessthisismyadmin/subscribers" className={button}>View all</Link>
          </div>
          {subscribers.length === 0 ? (
            <p className="mt-5 text-sm text-white/50">No subscribers yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {subscribers.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="truncate">{s.email}</span>
                  <time dateTime={s.created_at} className="shrink-0 text-xs text-white/40">{when(s.created_at)}</time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminPage active="overview" title="Overview">
      <Overview />
    </AdminPage>
  );
}
