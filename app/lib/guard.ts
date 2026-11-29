// Abuse guards for public forms and the admin login: strict email check and a per-IP attempt limiter.
import { headers } from "next/headers";

export const validEmail = (value: string) => /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(value) && value.length <= 200;

const attempts = new Map<string, number[]>();

export async function tooManyAttempts(scope: string, limit: number, windowSeconds: number) {
  const forwarded = (await headers()).get("x-forwarded-for") ?? "";
  const key = `${scope}:${forwarded.split(",")[0].trim() || "unknown"}`;
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < windowSeconds * 1000);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) for (const [k, v] of attempts) if (now - v[v.length - 1] > windowSeconds * 1000) attempts.delete(k);
  return recent.length > limit;
}
