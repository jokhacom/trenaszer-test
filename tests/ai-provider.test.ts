import { afterEach, describe, expect, it, vi } from "vitest";

const anthropicCreate = vi.fn();
const filesUpload = vi.fn();
vi.mock("@anthropic-ai/sdk", () => {
  class APIError extends Error {
    status?: number;
  }
  class Anthropic {
    static APIError = APIError;
    static APIConnectionTimeoutError = class extends APIError {};
    static RateLimitError = class extends APIError {};
    beta = { messages: { create: anthropicCreate } };
    files = { upload: filesUpload };
  }
  return { default: Anthropic, toFile: async (b: Blob, name: string, o: { type: string }) => ({ b, name, type: o.type }) };
});

const { findInBook, hearTask, provider, readTask, uploadBookFile } = await import("../lib/server/ai");
const Anthropic = (await import("@anthropic-ai/sdk")).default;

const KEYS = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "GEMINI_API_KEY", "AI_PROVIDER"];
function env(vars: Record<string, string>) {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, vars);
}

afterEach(() => {
  env({});
  anthropicCreate.mockReset();
  filesUpload.mockReset();
});

describe("AI provider", () => {
  it("is Claude when its key is set, and never Gemini", () => {
    env({});
    expect(provider()).toBeNull();
    env({ GEMINI_API_KEY: "g" });
    expect(provider()).toBeNull();
    env({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g", AI_PROVIDER: "gemini" });
    expect(provider()).toBe("claude");
  });
});

const answer = (json: unknown) => ({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(json) }] });

describe("Claude requests", () => {
  it("sends the photo with a JSON schema and reads the tasks", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    anthropicCreate.mockResolvedValue(answer({ readable: true, tasks: [{ number: "№ 5", instruction: "Вычисли.", text: " № 5. Вычисли. 35 + 27 " }, { number: "", text: "" }] }));
    const out = await readTask("AAAA", "image/jpeg");
    expect(out).toEqual({ readable: true, tasks: [{ title: "№ 5. Вычисли.", text: "№ 5. Вычисли. 35 + 27" }] });
    const req = anthropicCreate.mock.calls[0][0];
    expect(req.model).toBe("claude-haiku-5-5");
    expect(req.messages[0].content[0]).toEqual({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "AAAA" } });
    expect(req.output_config.format.type).toBe("json_schema");
    // Haiku does not take the server-side fallback option.
    expect(req).not.toHaveProperty("fallbacks");
  });

  it("reads the photo again more carefully when the quick read finds nothing", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    anthropicCreate.mockResolvedValueOnce(answer({ readable: false, tasks: [] })).mockResolvedValueOnce(answer({ readable: true, tasks: ["8 + 5"] }));
    const out = await readTask("AAAA", "image/png");
    expect(out.tasks).toEqual([{ title: "8 + 5", text: "8 + 5" }]);
    const [quick, careful] = anthropicCreate.mock.calls.map((c) => c[0].output_config.effort);
    expect([quick, careful]).toEqual(["low", "medium"]);
  });

  it("reports a short error code", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    const e = new (Anthropic.APIError as unknown as new (m: string) => Error & { status?: number })("overloaded");
    e.status = 529;
    anthropicCreate.mockRejectedValue(e);
    await expect(readTask("AAAA", "image/png")).rejects.toMatchObject({ message: "ai_error", code: "claude-529" });
  });

  it("turns a hung request into a timeout code", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    const abort = new Error("aborted");
    abort.name = "AbortError";
    anthropicCreate.mockRejectedValue(abort);
    await expect(readTask("AAAA", "image/png")).rejects.toMatchObject({ code: "claude-timeout" });
  });
});

describe("exercises on a photo of a textbook page", () => {
  const ex3 = {
    number: "Упражнение 3.",
    instruction: "Прочитайте. Правильно соотнесите нарицательные имена существительные с собственными.",
    text: "Упражнение 3. Прочитайте. Правильно соотнесите нарицательные имена существительные с собственными.\nкот, площадь\nРегистан, Пушок\nплощадь – Регистан",
    whole: true,
    gaps: true,
  };
  const ex4 = {
    number: "Упражнение 4",
    instruction: "Прочитайте. Спишите. Подчеркните имена собственные.",
    text: "Упражнение 4. Прочитайте. Спишите. Подчеркните имена собственные.\nЛегенда узбекского спорта",
    whole: false,
    gaps: false,
  };
  const nextPage = { number: "", instruction: "", text: "Назовите города", whole: false, gaps: false };
  const read = async (reply: unknown) => {
    env({ ANTHROPIC_API_KEY: "a" });
    anthropicCreate.mockResolvedValue(answer(reply));
    return readTask("AAAA", "image/jpeg");
  };

  it("offers only the whole exercise, named as in the book, and says what is cut off", async () => {
    const out = await read({ readable: true, top: "left", tasks: [ex3, ex4, nextPage] });
    expect(out.tasks.map((x) => x.title)).toEqual(["Упражнение 3. Прочитайте. Правильно соотнесите нарицательные имена существительные с собственными."]);
    expect(out.cut).toEqual(["Упражнение 4"]);
    expect(out.turn).toBe(90);
  });

  it("keeps cut-off exercises when there is nothing else", async () => {
    const out = await read({ readable: true, top: "up", tasks: [ex4] });
    expect(out.tasks).toHaveLength(1);
    expect(out).not.toHaveProperty("cut");
    expect(out).not.toHaveProperty("turn");
  });

  it("does not show a name the book does not have", async () => {
    const out = await read({ readable: true, top: "up", tasks: [{ ...ex3, instruction: "Соотнесите имена" }] });
    expect(out.tasks[0].title).toBe(ex3.text.split("\n")[0]);
  });
});

describe("a task read aloud", () => {
  it("sends every reading of what was heard, as text only", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    anthropicCreate.mockResolvedValue(answer({ heard: true, title: "Olma", text: "Azizda {1} ta olma bor.", doubts: [{ question: "Nechta olma?", options: ["15", "50"] }] }));
    const out = await hearTask([["Azizda o‘n besh", "Azizda ellik"], ["ta olma bor"]], "uz");
    expect(out.doubts[0].options).toEqual(["15", "50"]);
    const [content] = anthropicCreate.mock.calls[0][0].messages[0].content;
    expect(content.type).toBe("text");
    expect(content.text).toContain("Uzbek");
    expect(content.text).toContain("1. Azizda o‘n besh\n   or: Azizda ellik\n2. ta olma bor");
  });
});

describe("textbooks", () => {
  it("uploads the PDF to Claude's file store and searches it by file id", async () => {
    env({ ANTHROPIC_API_KEY: "a" });
    filesUpload.mockResolvedValue({ id: "file_abc" });
    expect(await uploadBookFile(new Blob(["%PDF"]), "Matematika 2/1")).toBe("file_abc");
    expect(filesUpload.mock.calls[0][0].file).toMatchObject({ name: "Matematika 21.pdf", type: "application/pdf" });

    anthropicCreate.mockResolvedValue(answer({ readable: true, tasks: [{ number: "5", instruction: "", text: "12 + 5" }] }));
    const out = await findInBook("file_abc", "21", "5");
    expect(out.tasks).toEqual([{ title: "12 + 5", text: "12 + 5" }]);
    expect(anthropicCreate.mock.calls[0][0].messages[0].content[0]).toMatchObject({ type: "document", source: { type: "file", file_id: "file_abc" } });
  });
});

