// Supabase Storage for textbook PDFs. The browser uploads straight to Storage
// with a one-time signed URL (a PDF is far bigger than a request to our own
// server may be); only the server can read the files back.

const BUCKET = "books";
export const MAX_BOOK_BYTES = 50 * 1024 * 1024; // Supabase free plan limit per file

export const base = () => (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
// Newer Supabase projects use "secret" and "publishable" keys instead of
// "service_role" and "anon"; the Vercel integration may set either kind.
export const serviceKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";
export const anonKey = () =>
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

/** Old keys are JWTs and go in Authorization too; new sb_… keys go in the apikey header only. */
export const keyHeaders = (key: string): Record<string, string> =>
  key.startsWith("eyJ") ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key };

/** Which parts of Supabase the site can see (for the status check; no values). */
export function supabaseParts() {
  return { url: Boolean(base()), publicKey: Boolean(anonKey()), serverKey: Boolean(serviceKey()) };
}

export function storageEnabled(): boolean {
  return Boolean(base() && serviceKey() && anonKey());
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return { ...keyHeaders(serviceKey()), ...extra };
}

let bucketReady: Promise<void> | null = null;

/** Creates the private "books" bucket once. */
function ensureBucket(): Promise<void> {
  bucketReady ??= (async () => {
    const res = await fetch(`${base()}/storage/v1/bucket`, {
      method: "POST",
      headers: headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        id: BUCKET,
        name: BUCKET,
        public: false,
        file_size_limit: MAX_BOOK_BYTES,
        allowed_mime_types: ["application/pdf"],
      }),
    });
    // "Already exists" is fine.
    if (!res.ok && res.status !== 409) {
      const text = await res.text();
      if (!/already exists|Duplicate/i.test(text)) throw new Error(`bucket ${res.status}: ${text.slice(0, 200)}`);
    }
  })().catch((e) => {
    bucketReady = null;
    throw e;
  });
  return bucketReady;
}

/** A URL the browser can PUT one PDF to (valid for 2 hours), and the public key it needs. */
export async function signedUpload(path: string): Promise<{ url: string; apikey: string }> {
  await ensureBucket();
  const res = await fetch(`${base()}/storage/v1/object/upload/sign/${BUCKET}/${path}`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: "{}",
  });
  if (!res.ok) throw new Error(`sign ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { url: string };
  return { url: `${base()}/storage/v1${data.url}`, apikey: anonKey() };
}

/** A URL the family's browser reads the PDF from, valid for `seconds`. */
export async function signedDownload(path: string, seconds: number): Promise<string> {
  const res = await fetch(`${base()}/storage/v1/object/sign/${BUCKET}/${path}`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({ expiresIn: seconds }),
  });
  if (!res.ok) throw new Error(`sign ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { signedURL: string };
  return `${base()}/storage/v1${data.signedURL}`;
}

/** Whether the PDF has arrived in Storage. */
export async function hasFile(path: string): Promise<boolean> {
  const res = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, { method: "HEAD", headers: headers() });
  return res.ok;
}

/** Deletes PDFs; the ones already gone are fine. */
export async function deleteFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const res = await fetch(`${base()}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: paths }),
  });
  if (!res.ok) throw new Error(`delete ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
