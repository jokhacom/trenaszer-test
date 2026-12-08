// "Report this lesson": checks the input, keeps the report and stops sharing
// the lesson. The database and the lesson store are faked.
import { beforeEach, describe, expect, it, vi } from "vitest";

const forgotten: string[] = [];
const rows: unknown[][] = [];

vi.mock("@/lib/server/auth", () => ({ requireLogin: async () => null }));
vi.mock("@/lib/server/db", () => {
  const sql = (strings: TemplateStringsArray, ...values: unknown[]) => {
    rows.push([strings.join("?"), ...values]);
    return Promise.resolve([]);
  };
  sql.json = (v: unknown) => v;
  return { db: () => sql, migrate: async () => {} };
});
vi.mock("@/lib/server/store", () => ({
  allow: () => true,
  clientIp: () => "1.2.3.4",
  getLesson: async (key: string) => (key === "v3|known" ? { title: "lesson" } : undefined),
  forgetLesson: async (key: string) => {
    forgotten.push(key);
  },
}));

const req = (body: unknown) => new Request("http://test/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

describe("/api/report", () => {
  beforeEach(() => {
    forgotten.length = 0;
    rows.length = 0;
  });

  it("refuses an unknown reason or a missing key", async () => {
    const { POST } = await import("@/app/api/report/route");
    expect((await POST(req({ key: "v3|known", reason: "spam" }))).status).toBe(400);
    expect((await POST(req({ reason: "wrong" }))).status).toBe(400);
    expect(forgotten).toEqual([]);
  });

  it("keeps the report with the lesson and stops sharing it", async () => {
    const { POST } = await import("@/app/api/report/route");
    const res = await POST(req({ key: "v3|known", reason: "unsuitable", lang: "ru" }));
    expect(res.status).toBe(200);
    expect(rows[0].slice(1)).toEqual(["v3|known", "unsuitable", "ru", { title: "lesson" }]);
    expect(forgotten).toEqual(["v3|known"]);
  });
});
