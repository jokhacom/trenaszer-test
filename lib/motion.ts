// How much may move on the screen. Three cases:
// - the family asked its phone for less motion: nothing moves (CSS does it);
// - a weak phone: `data-motion="lite"` on <html>, only short answers to a tap
//   stay (buttons, a new message), nothing moves by itself;
// - all others: everything.

/** Chrome tells the memory in GB (rounded, at most 8); Safari and Firefox do not. */
export function isWeakDevice(d: { memory?: number; cores?: number }): boolean {
  return (d.memory !== undefined && d.memory <= 2) || (d.cores !== undefined && d.cores <= 2);
}

export function markWeakDevice() {
  const n = navigator as Navigator & { deviceMemory?: number };
  if (isWeakDevice({ memory: n.deviceMemory, cores: n.hardwareConcurrency })) document.documentElement.dataset.motion = "lite";
}

/** May things fly across the screen? */
export function fullMotion(): boolean {
  return document.documentElement.dataset.motion !== "lite" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** How long the candies fly to the counter; the number grows when they land. */
export const CANDY_FLIGHT_MS = 1000;
