// "Back" by exactly one step, the same for the on-screen button, the browser's
// Back and the Android system Back (the Play app is this site in Chrome).
//
// Every open screen, and every step inside a screen, registers how many steps
// it can go back and how to do one. The browser history gets one entry per
// step, all with the same address, so the system Back takes one of them off
// and the child lands one step earlier instead of leaving the app.

import { createContext, useContext, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { stopSpeaking } from "./speech";

interface Layer {
  /** Layers with a higher order are on top and go back first. */
  order: number;
  count: number;
  back: () => void;
}

const layers = new Set<Layer>();
const MARK = "mirodilStep";

const total = () => [...layers].reduce((n, l) => n + l.count, 0);
const place = () => Number((window.history.state as Record<string, unknown> | null)?.[MARK] ?? 0);

function top(): Layer | null {
  let found: Layer | null = null;
  for (const l of layers) if (l.count > 0 && (!found || l.order >= found.order)) found = l;
  return found;
}

/** One step back: what the on-screen button does. */
export function goBack() {
  const layer = top();
  if (!layer) return;
  stopSpeaking();
  // Shown at once, so the next "back" already sees the new step.
  flushSync(layer.back);
}

// history.go() answers later, with a popstate that is ours and not the child's.
let waiting: ReturnType<typeof setTimeout> | null = null;
let planned = false;

/** Makes the browser history as long as the number of steps on screen. */
function settle() {
  planned = false;
  if (waiting) return;
  const want = total();
  const now = place();
  for (let i = now + 1; i <= want; i++) window.history.pushState({ [MARK]: i }, "");
  if (want < now) {
    waiting = setTimeout(() => {
      waiting = null;
    }, 1000);
    window.history.go(want - now);
  }
}

function plan() {
  if (planned) return;
  planned = true;
  // After React has finished the whole change: one screen may close as another opens.
  queueMicrotask(settle);
}

function onPopState() {
  if (waiting) {
    clearTimeout(waiting);
    waiting = null;
  } else {
    // Usually one step; more when several were chosen from the browser's list.
    for (let n = total(); n > place(); n = total()) {
      goBack();
      if (total() >= n) break;
    }
  }
  plan();
}

/** Adds a layer; returns how to change its number of steps and how to remove it. */
export function addLayer(order: number, back: () => void) {
  if (layers.size === 0) {
    window.addEventListener("popstate", onPopState);
    // After a reload the entries of the closed steps are still there: drop them.
    plan();
  }
  const layer: Layer = { order, count: 0, back };
  layers.add(layer);
  return {
    setCount(count: number) {
      if (layer.count === count) return;
      layer.count = count;
      plan();
    },
    remove() {
      layers.delete(layer);
      if (layers.size === 0) window.removeEventListener("popstate", onPopState);
      if (layer.count > 0) plan();
    },
  };
}

/** Which open screen a component is in: 0 is the lowest. */
export const BackLevel = createContext(0);

/**
 * `count`: how many steps back this component has now; `back` does one of them.
 * `inner`: its place inside the screen, 0 for the screen itself, more for parts nested deeper.
 */
export function useBackSteps(inner: number, count: number, back: () => void) {
  const order = useContext(BackLevel) * 10 + inner;
  const latest = useRef(back);
  const layer = useRef<ReturnType<typeof addLayer> | null>(null);
  useLayoutEffect(() => {
    latest.current = back;
  });
  useLayoutEffect(() => {
    const l = addLayer(order, () => latest.current());
    layer.current = l;
    return () => l.remove();
  }, [order]);
  useLayoutEffect(() => layer.current?.setCount(count), [count, order]);
}
