// Wrapper every admin route renders inside: page background plus a Suspense boundary around the signed-in content.
import type { ReactNode } from "react";
import { Suspense } from "react";
import AdminFrame, { type AdminSection } from "./AdminFrame";

export default function AdminPage({ active, title, children }: { active: AdminSection; title: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#0b090d] px-6 py-10 text-white md:px-14">
      <Suspense fallback={<p className="mt-10 text-center text-white/50">Loading…</p>}>
        <AdminFrame active={active} title={title}>{children}</AdminFrame>
      </Suspense>
    </main>
  );
}
