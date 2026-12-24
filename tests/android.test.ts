// The Android (TWA) app opens the site full screen only when the site vouches
// for it in /.well-known/assetlinks.json. A typo here silently brings back the
// browser address bar in the app, so the two files are checked against each other.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => JSON.parse(fs.readFileSync(p, "utf8"));
const links = read("public/.well-known/assetlinks.json") as {
  relation: string[];
  target: { namespace: string; package_name: string; sha256_cert_fingerprints: string[] };
}[];
const twa = read("android/twa-manifest.json") as { packageId: string; host: string; startUrl: string; additionalTrustedOrigins: string[] };

describe("Android app and assetlinks.json", () => {
  it("vouches for the app's package", () => {
    const app = links.find((l) => l.target.namespace === "android_app");
    expect(app?.relation).toContain("delegate_permission/common.handle_all_urls");
    expect(app?.target.package_name).toBe(twa.packageId);
  });

  it("lists well-formed SHA-256 fingerprints, no duplicates", () => {
    const prints = links.flatMap((l) => l.target.sha256_cert_fingerprints);
    expect(prints.length).toBeGreaterThan(0);
    for (const p of prints) expect(p).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
    expect(new Set(prints).size).toBe(prints.length);
  });

  it("opens the app page of the site, on both site addresses", () => {
    expect(twa.startUrl).toBe("/app");
    expect([twa.host, ...twa.additionalTrustedOrigins].sort()).toEqual(["mirodil.site", "www.mirodil.site"]);
  });
});
