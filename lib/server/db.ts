// Cloud database (Supabase Postgres, connected through the Vercel integration).
// Without a connection string the app keeps working on its local storage.

import postgres from "postgres";

type Sql = ReturnType<typeof postgres>;

let sql: Sql | null | undefined;
let ready: Promise<void> | null = null;

/** The database client, or null when no database is connected. */
export function db(): Sql | null {
  if (sql !== undefined) return sql;
  const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  // The Supabase pooler runs in transaction mode: prepared statements must be off.
  sql = url ? postgres(url, { prepare: false, max: 1, idle_timeout: 20, connect_timeout: 10 }) : null;
  return sql;
}

/**
 * Creates the tables on first use. Row level security is on with no policies,
 * so only the server (this connection) can read or write them — not the public
 * Supabase API.
 */
export function migrate(s: Sql): Promise<void> {
  ready ??= (async () => {
    await s`
      create table if not exists lessons (
        key text primary key,
        lesson jsonb not null,
        hits integer not null default 0,
        created_at timestamptz not null default now()
      )`;
    await s`alter table lessons enable row level security`;
    // Textbooks: the PDF lives in Supabase Storage. The ai_* columns are from the time when the AI kept a copy.
    await s`
      create table if not exists books (
        id uuid primary key default gen_random_uuid(),
        title text not null,
        grade integer not null,
        subject text not null,
        lang text not null,
        path text not null,
        size_bytes bigint not null default 0,
        ai_file text,
        ai_uri text,
        ai_expires timestamptz,
        created_at timestamptz not null default now()
      )`;
    await s`alter table books enable row level security`;
    // The parent who added the book: only their family sees it. Null: added before books had owners.
    // `ready` turns true when the PDF has arrived; `cover` is a small picture of the first page.
    await s`
      alter table books
        add column if not exists owner uuid,
        add column if not exists ready boolean not null default true,
        add column if not exists cover text,
        add column if not exists pages integer`;
    // The exercises of a page (number = 'page'): reading a page costs AI tokens once.
    await s`
      create table if not exists book_tasks (
        book_id uuid not null references books(id) on delete cascade,
        page text not null,
        number text not null,
        tasks jsonb not null,
        created_at timestamptz not null default now(),
        primary key (book_id, page, number)
      )`;
    await s`alter table book_tasks enable row level security`;
    // A family's progress, saved after a parent logs in by email.
    await s`
      create table if not exists family_data (
        user_id uuid primary key,
        email text not null,
        data jsonb not null,
        updated_at timestamptz not null default now()
      )`;
    await s`alter table family_data enable row level security`;
    // Reports about AI lessons ("something is wrong"), from the button under
    // each lesson (Google Play asks for it). No email or account is kept.
    await s`
      create table if not exists lesson_reports (
        id bigserial primary key,
        key text not null,
        reason text not null,
        lang text not null,
        lesson jsonb,
        created_at timestamptz not null default now()
      )`;
    await s`alter table lesson_reports enable row level security`;
  })().catch((e) => {
    ready = null; // try again on the next request
    throw e;
  });
  return ready;
}
