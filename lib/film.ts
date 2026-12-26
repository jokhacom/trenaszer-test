// The short film for Stories: seven seconds, 1080 × 1920, made on the phone
// itself, picture by picture, so it is smooth even where drawing is slow.
// Nothing is sent anywhere.

import { BufferTarget, CanvasSource, canEncodeVideo, Mp4OutputFormat, Output } from "mediabunny";

export const WIDTH = 1080;
export const HEIGHT = 1920;
const FPS = 30;
const SECONDS = 7;
const BITRATE = 9_000_000;

/** Instagram and Telegram take H.264 in mp4; without it only the picture is offered. */
export const canFilm = () => (typeof VideoEncoder === "undefined" ? Promise.resolve(false) : canEncodeVideo("avc", { width: WIDTH, height: HEIGHT, bitrate: BITRATE }).catch(() => false));

export async function makeFilm(draw: (ctx: CanvasRenderingContext2D, t: number) => void, progress: (share: number) => void, stop: AbortSignal): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, { codec: "avc", bitrate: BITRATE });
  output.addVideoTrack(source, { frameRate: FPS });
  try {
    await output.start();
    const all = FPS * SECONDS;
    for (let i = 0; i < all; i++) {
      if (stop.aborted) throw new Error("stopped");
      draw(ctx, i / FPS);
      await source.add(i / FPS, 1 / FPS);
      progress((i + 1) / all);
      // The page keeps answering.
      if (i % 3 === 2) await new Promise((r) => setTimeout(r));
    }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  }
  return new Blob([target.buffer!], { type: "video/mp4" });
}
