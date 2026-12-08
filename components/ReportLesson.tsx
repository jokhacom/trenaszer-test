"use client";

import { useState } from "react";
import { authHeader } from "@/lib/cloud";
import { tr, type Key } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const REASONS: [string, Key][] = [
  ["wrong", "reportWrong"],
  ["unsuitable", "reportUnsuitable"],
  ["other", "reportOther"],
];

/**
 * A quiet "something is wrong with this lesson" link under a lesson the AI made.
 * Google Play asks for a way to flag AI content without leaving the app; the
 * lesson then stops being shared with other children.
 */
export default function ReportLesson({ lang, lessonKey }: { lang: Lang; lessonKey: string }) {
  const t = (k: Key) => tr(lang, k);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  async function send(reason: string) {
    setState("busy");
    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ key: lessonKey, reason, lang }),
    }).catch(() => null);
    setState(res?.ok ? "sent" : "error");
  }

  if (state === "sent") {
    return (
      <p className="muted report-done" role="status">
        {t("reportThanks")}
      </p>
    );
  }
  if (!open) {
    return (
      <button className="link-btn report-link" onClick={() => setOpen(true)}>
        ⚑ {t("reportLesson")}
      </button>
    );
  }
  return (
    <div className="card stack report-box">
      <p style={{ margin: 0 }}>{t("reportAsk")}</p>
      {REASONS.map(([reason, label]) => (
        <button key={reason} className="btn btn-light" onClick={() => send(reason)} disabled={state === "busy"}>
          {t(label)}
        </button>
      ))}
      {state === "error" && <p className="muted" style={{ margin: 0 }}>{t("error")}</p>}
      <button className="link-btn" style={{ margin: 0 }} onClick={() => setOpen(false)}>
        {t("delNo")}
      </button>
    </div>
  );
}
