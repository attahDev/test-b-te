// Neon access for contact messages and newsletter subscribers. Tables are created on first use.
import { neon } from "@neondatabase/serverless";

export type Message = {
  id: number;
  name: string;
  email: string;
  organisation: string;
  audience: string;
  message: string;
  read: boolean;
  created_at: string;
};

export const dbEnabled = () => Boolean(process.env.DATABASE_URL);

const sql = () => neon(process.env.DATABASE_URL!);

async function ensureTable() {
  await sql()`CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    organisation TEXT NOT NULL DEFAULT '',
    audience TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}

export async function saveMessage(m: Omit<Message, "id" | "read" | "created_at">) {
  await ensureTable();
  await sql()`INSERT INTO contact_messages (name, email, organisation, audience, message)
    VALUES (${m.name}, ${m.email}, ${m.organisation}, ${m.audience}, ${m.message})`;
}

export async function listMessages(search = "", unreadOnly = false, limit = 500): Promise<Message[]> {
  await ensureTable();
  const pattern = `%${search}%`;
  return (await sql()`SELECT id, name, email, organisation, audience, message, read, created_at::text
    FROM contact_messages
    WHERE (${unreadOnly} = FALSE OR read = FALSE)
      AND (${search} = '' OR name ILIKE ${pattern} OR email ILIKE ${pattern} OR organisation ILIKE ${pattern} OR message ILIKE ${pattern})
    ORDER BY created_at DESC LIMIT ${limit}`) as Message[];
}

export async function setRead(id: number, read: boolean) {
  await sql()`UPDATE contact_messages SET read = ${read} WHERE id = ${id}`;
}

export async function deleteMessage(id: number) {
  await sql()`DELETE FROM contact_messages WHERE id = ${id}`;
}

async function ensureSubscribers() {
  await sql()`CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}

export type Subscriber = { id: number; email: string; created_at: string };

export async function listSubscribers(search = "", limit = 2000): Promise<Subscriber[]> {
  await ensureSubscribers();
  const pattern = `%${search}%`;
  return (await sql()`SELECT id, email, created_at::text FROM newsletter_subscribers
    WHERE ${search} = '' OR email ILIKE ${pattern} ORDER BY created_at DESC LIMIT ${limit}`) as Subscriber[];
}

export async function deleteSubscriber(id: number) {
  await sql()`DELETE FROM newsletter_subscribers WHERE id = ${id}`;
}

export type Stats = {
  messages: number;
  unread: number;
  subscribers: number;
  messagesWeek: number;
  subscribersWeek: number;
  days: { day: string; messages: number; subscribers: number }[];
};

export async function getStats(): Promise<Stats> {
  await Promise.all([ensureTable(), ensureSubscribers()]);
  const [counts] = await sql()`SELECT
    (SELECT COUNT(*) FROM contact_messages)::int AS messages,
    (SELECT COUNT(*) FROM contact_messages WHERE read = FALSE)::int AS unread,
    (SELECT COUNT(*) FROM newsletter_subscribers)::int AS subscribers,
    (SELECT COUNT(*) FROM contact_messages WHERE created_at > NOW() - INTERVAL '7 days')::int AS "messagesWeek",
    (SELECT COUNT(*) FROM newsletter_subscribers WHERE created_at > NOW() - INTERVAL '7 days')::int AS "subscribersWeek"`;
  const days = (await sql()`SELECT d::date::text AS day,
    (SELECT COUNT(*) FROM contact_messages WHERE created_at::date = d::date)::int AS messages,
    (SELECT COUNT(*) FROM newsletter_subscribers WHERE created_at::date = d::date)::int AS subscribers
    FROM generate_series(CURRENT_DATE - 13, CURRENT_DATE, INTERVAL '1 day') AS d ORDER BY d`) as Stats["days"];
  return { ...(counts as Omit<Stats, "days">), days };
}

export async function addSubscriber(email: string) {
  await ensureSubscribers();
  await sql()`INSERT INTO newsletter_subscribers (email) VALUES (${email}) ON CONFLICT (email) DO NOTHING`;
}
