// A picture sent by the browser: a photo of a task or a page of a textbook.

export type MediaType = "image/jpeg" | "image/png" | "image/webp";

const MAX_BASE64 = 7_000_000; // ~5 MB image; the browser shrinks pictures before sending

export function parsePicture(dataUrl: unknown): { data: string; mediaType: MediaType } | null {
  if (typeof dataUrl !== "string") return null;
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  return m && m[2].length <= MAX_BASE64 ? { data: m[2], mediaType: m[1] as MediaType } : null;
}
