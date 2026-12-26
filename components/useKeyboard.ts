"use client";

import { useSyncExternalStore } from "react";

const MOUSE = "(hover: hover) and (pointer: fine)";

function watch(changed: () => void) {
  const q = window.matchMedia(MOUSE);
  q.addEventListener("change", changed);
  return () => q.removeEventListener("change", changed);
}

/** True on a computer: a mouse or a touchpad means that there is a real keyboard too. False on phones and tablets. */
export const useKeyboard = () =>
  useSyncExternalStore(
    watch,
    () => window.matchMedia(MOUSE).matches,
    () => false,
  );
