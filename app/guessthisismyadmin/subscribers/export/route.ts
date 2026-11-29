// CSV download of newsletter subscribers for signed-in admins, optionally filtered by the same search as the list.
import { isAdmin } from "../../../lib/auth";
import { dbEnabled, listSubscribers } from "../../../lib/db";

const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Unauthorised", { status: 401 });
  if (!dbEnabled()) return new Response("No database connected", { status: 503 });
  const search = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100) ?? "";
  const rows = await listSubscribers(search, 100000);
  const body = ["email,subscribed_at", ...rows.map((row) => `${cell(row.email)},${cell(row.created_at)}`)].join("\n");
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="bte-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
