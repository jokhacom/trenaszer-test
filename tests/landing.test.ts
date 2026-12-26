import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANDING } from "../lib/landing";
import { LANGS } from "../lib/types";

const DIR = "public/landing";
const page = readFileSync("components/Landing.tsx", "utf8");

describe("landing page", () => {
  it("has every text in all three languages", () => {
    const keys = Object.keys(LANDING.uz).sort();
    for (const l of LANGS) {
      expect(Object.keys(LANDING[l]).sort()).toEqual(keys);
      for (const [k, v] of Object.entries(LANDING[l])) expect(v.trim(), `${l}/${k}`).toBeTruthy();
    }
  });

  it("writes Uzbek o‘ and g‘ with the right sign", () => {
    for (const [k, v] of Object.entries(LANDING.uz)) expect(v, k).not.toMatch(/[oOgG]['’`ʻ]/);
  });

  it("has a script and a still picture for every hero", () => {
    const heroes = [...page.matchAll(/hero="(\w+)"/g)].map((m) => m[1]);
    expect(heroes).toHaveLength(6);
    for (const id of [...heroes, "hero", "final"]) {
      expect(existsSync(`${DIR}/${id === "hero" ? "sahna" : id}.js`), id).toBe(true);
      expect(existsSync(`${DIR}/img/still-${id}.webp`), `still-${id}`).toBe(true);
    }
  });

  it("sends the login link of an email on to the app", () => {
    expect(page).toContain("access_token=");
  });

  it("keeps no picture that nothing uses", () => {
    const js = readdirSync(DIR).filter((f) => f.endsWith(".js")).map((f) => readFileSync(`${DIR}/${f}`, "utf8")).join("\n");
    const all = js + page + readFileSync("app/landing.css", "utf8") + readFileSync("public/stickers/loops.js", "utf8");
    const unused = readdirSync(`${DIR}/img`).filter((f) => {
      if (f.startsWith("still-")) return false; // checked above
      const name = f.replace(/\.\w+$/, "").replace(/^(\w)Arm([LR])$/, "arm_$1$2");
      return !new RegExp(`["\`/]${name}["\`.]`).test(all);
    });
    expect(unused).toEqual([]);
  });
});
