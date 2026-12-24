"use client";

import { useEffect } from "react";
import { markWeakDevice } from "@/lib/motion";

/** Turns the constant motion off on weak phones. Shows nothing. */
export default function Motion() {
  useEffect(markWeakDevice, []);
  return null;
}
