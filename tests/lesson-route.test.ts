// A declined task: the AI's own words stay in the server log, not on the child's screen.
import { expect, it, vi } from "vitest";

vi.mock("@/lib/server/auth", () => ({ requireLogin: async () => null }));
vi.mock("@/lib/server/db", () => ({ db: () => null }));
vi.mock("@/lib/server/store", () => ({
  allow: () => true,
  clientIp: () => "1.2.3.4",
  fingerprint: () => "f",
  getLesson: async () => undefined,
  putLesson: async () => {},
}));
vi.mock("@/lib/server/ai", () => ({
  aiEnabled: () => true,
  AiError: class extends Error {},
  buildDrill: vi.fn(),
  buildLesson: async () => ({ ok: false, reason: "Это задание на соотнесение сразу 14 пар" }),
}));

it("does not send the reason for declining to the browser", async () => {
  const log = vi.spyOn(console, "warn").mockImplementation(() => {});
  const { POST } = await import("@/app/api/lesson/route");
  const res = await POST(new Request("http://test/api/lesson", { method: "POST", body: JSON.stringify({ text: "Нарисуй кота", lang: "ru", grade: 4 }) }));
  expect(res.status).toBe(422);
  expect(await res.json()).toEqual({ error: "unsupported" });
  expect(log).toHaveBeenCalledWith("lesson declined", "Это задание на соотнесение сразу 14 пар");
  log.mockRestore();
});
