import { describe, expect, it } from "vitest";
import { PRIVACY, PRIVACY_EMAIL } from "../lib/privacy";
import { LANGS } from "../lib/types";

describe("privacy policy", () => {
  it("has every text in all three languages", () => {
    for (const b of PRIVACY) {
      for (const t of [b.h, ...(b.p ?? []), ...(b.li ?? [])]) {
        for (const l of LANGS) expect(t[l]?.trim(), `${b.id}/${l}`).toBeTruthy();
      }
    }
  });

  it("tells how to delete the account, in every language (Google Play asks for it)", () => {
    const del = PRIVACY.find((b) => b.id === "delete");
    expect(del).toBeDefined();
    for (const l of LANGS) expect(del!.p!.map((p) => p[l]).join(" ")).toContain(PRIVACY_EMAIL);
  });

  it("has unique anchors", () => {
    const ids = PRIVACY.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
