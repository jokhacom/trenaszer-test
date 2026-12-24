// Shrinks a phone photo before upload: smaller request, fewer AI tokens.
// 1600 px on the long side keeps small textbook print readable (also on a
// sideways photo) while the upload stays small.

const MAX_SIDE = 1600;

export async function shrinkPhoto(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

/** Turns a photo clockwise. */
export async function turnPhoto(dataUrl: string, degrees: 90 | 180 | 270): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const side = degrees !== 180;
  const canvas = document.createElement("canvas");
  canvas.width = side ? img.naturalHeight : img.naturalWidth;
  canvas.height = side ? img.naturalWidth : img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas.toDataURL("image/jpeg", 0.9);
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// A little more than the frame shows, so that a letter on its edge is not cut.
const FRAME_MARGIN = 0.04;

/**
 * The part of a camera picture that the child sees inside the frame.
 * `view` is the preview on screen, filled by the picture as with CSS `object-fit: cover`;
 * `frame` is in the same units, from the preview's corner.
 */
export function frameCrop(picture: { width: number; height: number }, view: { width: number; height: number }, frame: Box): Box {
  const scale = Math.max(view.width / picture.width, view.height / picture.height);
  const hiddenX = (picture.width * scale - view.width) / 2;
  const hiddenY = (picture.height * scale - view.height) / 2;
  const mx = frame.width * FRAME_MARGIN;
  const my = frame.height * FRAME_MARGIN;
  const left = Math.max(0, (frame.x - mx + hiddenX) / scale);
  const top = Math.max(0, (frame.y - my + hiddenY) / scale);
  const right = Math.min(picture.width, (frame.x + frame.width + mx + hiddenX) / scale);
  const bottom = Math.min(picture.height, (frame.y + frame.height + my + hiddenY) / scale);
  return { x: Math.round(left), y: Math.round(top), width: Math.round(right - left), height: Math.round(bottom - top) };
}
