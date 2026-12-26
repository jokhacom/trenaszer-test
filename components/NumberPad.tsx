"use client";

import { tr } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import Icon from "./Icon";

const LONGEST = 9;

/** Big keys for a number, so that the phone's keyboard does not cover the task. The green key sends the form. */
export default function NumberPad({ lang, form, value, onChange, decimals }: { lang: Lang; form: string; value: string; onChange: (v: string) => void; decimals?: boolean }) {
  const type = (c: string) => value.length < LONGEST && onChange(value + c);
  const key = (c: string) => (
    <button key={c} type="button" onClick={() => type(c)}>
      {c}
    </button>
  );
  const erase = (
    <button type="button" onClick={() => onChange(value.slice(0, -1))} aria-label={tr(lang, "erase")}>
      <Icon name="erase" size={28} />
    </button>
  );
  return (
    <div className="pad">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(key)}
      {decimals ? (
        <button type="button" disabled={!value || value.includes(",")} onClick={() => type(",")}>
          ,
        </button>
      ) : (
        erase
      )}
      {key("0")}
      {decimals && erase}
      <button type="submit" form={form} className={decimals ? "pad-check wide" : "pad-check"} disabled={!value.trim()} aria-label={tr(lang, "check")}>
        <Icon name="check" size={32} />
      </button>
    </div>
  );
}
