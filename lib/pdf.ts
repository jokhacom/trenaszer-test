// Opening textbooks (PDF) in the browser with pdf.js. The library is loaded only
// when a book is opened; its worker and decoders are in public/pdfjs (scripts/pdfjs.mjs).

import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

export type Pdf = PDFDocumentProxy;

const ASSETS = "/pdfjs/";
/** Phones refuse bigger canvases. */
const MAX_PIXELS = 12_000_000;

export interface OpenPdf {
  pdf: Pdf;
  close: () => void;
}

export async function openPdf(source: { url: string } | { data: ArrayBuffer }): Promise<OpenPdf> {
  const lib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  lib.GlobalWorkerOptions.workerSrc = `${ASSETS}worker.mjs`;
  const task = lib.getDocument({
    ...source,
    wasmUrl: `${ASSETS}wasm/`,
    cMapUrl: `${ASSETS}cmaps/`,
    standardFontDataUrl: `${ASSETS}standard_fonts/`,
    iccUrl: `${ASSETS}iccs/`,
    // Where the storage can send parts of a file, only the opened pages are loaded.
    disableAutoFetch: true,
    disableStream: true,
  });
  return { pdf: await task.promise, close: () => void task.destroy() };
}

/** Draws a page so wide on a new canvas. `signal` stops a drawing nobody waits for any more. */
export async function drawPage(page: PDFPageProxy, width: number, signal?: AbortSignal): Promise<HTMLCanvasElement> {
  const full = page.getViewport({ scale: 1 });
  const scale = Math.min(width / full.width, Math.sqrt(MAX_PIXELS / (full.width * full.height)));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const work = page.render({ canvas, viewport });
  const stop = () => work.cancel();
  signal?.addEventListener("abort", stop);
  try {
    await work.promise;
  } finally {
    signal?.removeEventListener("abort", stop);
  }
  return canvas;
}

/** The picture of a page for the AI: as sharp as a shrunk photo of it. */
export async function pagePicture(pdf: Pdf, n: number): Promise<string> {
  const page = await pdf.getPage(n);
  const { width, height } = page.getViewport({ scale: 1 });
  const canvas = await drawPage(page, (1600 * width) / Math.max(width, height));
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** The number of pages and a small picture of the first one, for a file the parent has chosen. Throws when it does not open. */
export async function lookInside(file: Blob): Promise<{ pages: number; cover: string }> {
  const { pdf, close } = await openPdf({ data: await file.arrayBuffer() });
  try {
    const canvas = await drawPage(await pdf.getPage(1), 220);
    return { pages: pdf.numPages, cover: canvas.toDataURL("image/jpeg", 0.75) };
  } finally {
    close();
  }
}
