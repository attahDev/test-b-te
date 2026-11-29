import type { Metadata } from "next";
import { listSubscribers } from "../../lib/db";
import { removeSubscriber } from "../actions";
import AdminPage from "../AdminPage";
import { button, field, when } from "../format";

export const metadata: Metadata = { title: "Subscribers - Admin - Black Tech Expo", robots: { index: false, follow: false } };

async function Subscribers({ search }: { search: Promise<{ q?: string }> }) {
  const { q = "" } = await search;
  const query = q.trim().slice(0, 100);
  const subscribers = await listSubscribers(query);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <form action="/guessthisismyadmin/subscribers" className="flex min-w-[240px] flex-1 gap-2">
          <input name="q" defaultValue={q} placeholder="Search by email" aria-label="Search subscribers" className={field} />
          <button className={button}>Search</button>
        </form>
        <a href={`/guessthisismyadmin/subscribers/export${query ? `?q=${encodeURIComponent(query)}` : ""}`} className={button}>Export CSV</a>
      </div>
      <p className="mt-5 text-sm text-white/50">{subscribers.length} {subscribers.length === 1 ? "subscriber" : "subscribers"}{query ? ` matching “${query}”` : ""}</p>
      {subscribers.length === 0 ? (
        <p className="mt-8 text-white/60">{query ? "Nothing matches that." : "No subscribers yet."}</p>
      ) : (
        <ul className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
          {subscribers.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className="min-w-0 truncate text-sm">{s.email}</span>
              <span className="flex items-center gap-4">
                <time dateTime={s.created_at} className="text-xs text-white/45">{when(s.created_at)}</time>
                <form action={removeSubscriber}>
                  <input type="hidden" name="id" value={s.id} />
                  <button aria-label={`Remove ${s.email}`} className={`${button} hover:border-[#ff4764] hover:text-[#ff8a9a]`}>Remove</button>
                </form>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function SubscribersPage(props: PageProps<"/guessthisismyadmin/subscribers">) {
  return (
    <AdminPage active="subscribers" title="Subscribers">
      <Subscribers search={props.searchParams as Promise<{ q?: string }>} />
    </AdminPage>
  );
}
