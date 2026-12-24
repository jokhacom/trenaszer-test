// Copies the parts of pdf.js that the browser loads by address (the worker, the
// decoders of scanned pages, fonts) to public/pdfjs. Runs before "dev" and "build",
// so they always match the installed version.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const from = dirname(createRequire(import.meta.url).resolve("pdfjs-dist/package.json"));
const to = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "pdfjs");

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(join(from, "legacy/build/pdf.worker.min.mjs"), join(to, "worker.mjs"));
for (const dir of ["wasm", "cmaps", "standard_fonts", "iccs"]) cpSync(join(from, dir), join(to, dir), { recursive: true });
