// Admin shell: sign-in gate, setup notices and the sidebar every admin page shares.
import Link from "next/link";
import type { ReactNode } from "react";
import { authConfigured, isAdmin } from "../lib/auth";
import { dbEnabled, getStats } from "../lib/db";
import { logout } from "./actions";
import LoginForm from "./LoginForm";

const links = [
  { href: "/guessthisismyadmin", label: "Overview", key: "overview" },
  { href: "/guessthisismyadmin/messages", label: "Messages", key: "messages" },
  { href: "/guessthisismyadmin/subscribers", label: "Subscribers", key: "subscribers" },
] as const;

export type AdminSection = (typeof links)[number]["key"];

async function Unread() {
  const unread = await getStats().then((stats) => stats.unread, () => 0);
  return unread ? <span className="rounded-full bg-[#E97868] px-2 py-0.5 text-[10px] font-medium tracking-normal text-[#0b090d]">{unread}</span> : null;
}

export default async function AdminFrame({ active, title, children }: { active: AdminSection; title: string; children: ReactNode }) {
  if (!authConfigured()) {
    return <Notice>Admin is not set up. Add ADMIN_PASSWORD and a SESSION_SECRET of at least 32 characters to the environment.</Notice>;
  }
  if (!(await isAdmin())) return <LoginForm />;
  if (!dbEnabled()) {
    return <Notice>No database connected. Add DATABASE_URL to the environment to store messages and subscribers.</Notice>;
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 lg:flex-row lg:gap-14">
      <aside className="lg:sticky lg:top-10 lg:h-fit lg:w-56 lg:shrink-0">
        <Link href="/" className="text-[11px] uppercase tracking-[0.24em] text-white/45 hover:text-white">← Back to site</Link>
        <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-[#E97868]">Black Tech Expo</p>
        <p className="mt-2 text-xl font-extralight uppercase tracking-[0.16em]">Admin</p>
        <nav aria-label="Admin" className="mt-6 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-current={link.key === active ? "page" : undefined}
              className={`flex items-center justify-between gap-3 whitespace-nowrap rounded-lg border px-4 py-2.5 text-[12px] uppercase tracking-[0.2em] transition-colors ${link.key === active ? "border-white/20 bg-white/[0.07] text-white" : "border-transparent text-white/50 hover:bg-white/[0.04] hover:text-white"}`}
            >
              {link.label}
              {link.key === "messages" && <Unread />}
            </Link>
          ))}
        </nav>
        <form action={logout} className="mt-6 hidden lg:block">
          <button className="text-[11px] uppercase tracking-[0.24em] text-white/45 hover:text-white">Sign out</button>
        </form>
      </aside>
      <section className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-extralight uppercase tracking-[0.16em] md:text-3xl">{title}</h1>
          <form action={logout} className="lg:hidden">
            <button className="text-[11px] uppercase tracking-[0.24em] text-white/45 hover:text-white">Sign out</button>
          </form>
        </div>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="mx-auto mt-10 max-w-xl text-center text-white/70">{children}</p>;
}
