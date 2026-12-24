// The version that is live now. An app left open compares it with its own (components/ServiceWorker.tsx).
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ build: process.env.NEXT_PUBLIC_BUILD ?? "" }, { headers: { "Cache-Control": "no-store" } });
}
