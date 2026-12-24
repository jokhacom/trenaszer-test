import { describe, expect, it } from "vitest";
import { keepTogether, splitEquation } from "@/lib/equation";
import { makeLesson, TOPICS_BY_GRADE } from "@/lib/problems";
import { LANGS, type Grade } from "@/lib/types";

describe("splitEquation", () => {
  it("puts the equation on its own line", () => {
    expect(splitEquation("Прибавляем 50. 300 + 50 = 350.")).toEqual({ words: "Прибавляем 50.", equations: ["300 + 50 = 350"] });
    expect(splitEquation("24 ÷ 4 = 6")).toEqual({ words: "", equations: ["24 ÷ 4 = 6"] });
    expect(splitEquation("24 : 4 = 6")).toEqual({ words: "", equations: ["24 : 4 = 6"] });
    expect(splitEquation("24:4=6")).toEqual({ words: "", equations: ["24:4=6"] });
    expect(splitEquation("Рисуем группы.")).toEqual({ words: "Рисуем группы.", equations: [] });
  });

  it("keeps decimals whole", () => {
    expect(splitEquation("Делим. 3,6 : 4 = 0,9")).toEqual({ words: "Делим.", equations: ["3,6 : 4 = 0,9"] });
  });

  it("does not take a colon after a number for division", () => {
    expect(splitEquation("В первой рамке 10, во второй 1: 10 + 1 = 11")).toEqual({ words: "В первой рамке 10, во второй 1:", equations: ["10 + 1 = 11"] });
  });

  it("gives every equation of a list its own line", () => {
    expect(splitEquation("30 × 3 = 90,   8 × 3 = 24")).toEqual({ words: "", equations: ["30 × 3 = 90", "8 × 3 = 24"] });
  });

  it("never leaves a sentence of a built-in example without its end", () => {
    for (const grade of [1, 2, 3, 4] as Grade[])
      for (const topic of TOPICS_BY_GRADE[grade])
        for (const lang of LANGS)
          for (let i = 0; i < 30; i++)
            for (const f of makeLesson(topic, lang, grade).exampleFrames ?? []) {
              const { words, equations } = splitEquation(f.text);
              if (words && equations.length) expect(words, f.text).toMatch(/[.:!?]$/);
            }
  });
});

it("keepTogether joins an equation inside a sentence", () => {
  expect(keepTogether("Сложим: 8 + 3 = 11. Из 10 кубиков")).toBe("Сложим: 8\u00a0+\u00a03\u00a0=\u00a011. Из 10 кубиков");
});

describe("make ten example", () => {
  it("shows the task, the split of the second number and the ten", () => {
    for (const lang of LANGS)
      for (let i = 0; i < 100; i++) {
        const frames = makeLesson("add10", lang, 1).exampleFrames!;
        const v = frames[0].visual;
        if (v?.kind !== "tenframe") throw new Error("no ten frames");
        const k = 10 - v.a;
        const last = frames.map((f) => splitEquation(f.text).equations[0]);
        expect(last).toEqual([`${v.a} + ${v.b} = ?`, undefined, `${v.a} + ${k} = 10`, `10 + ${v.b - k} = ${v.a + v.b}`, `${v.a} + ${v.b} = ${v.a + v.b}`]);
        expect(frames.map((f) => (f.visual?.kind === "tenframe" ? f.visual.bond : null))).toEqual([undefined, "split", "ten", "ten", "ten"]);
      }
  });

  it("the child's own picture has no split", () => {
    expect(makeLesson("add10", "ru", 1).own).not.toHaveProperty("bond");
  });
});
