import { describe, expect, it } from "vitest";
import { warmUpFor } from "@/lib/readiness";
import { TOPICS_BY_GRADE } from "@/lib/problems";
import { feltHard } from "@/lib/reflect";
import { answerOf, choicesFor, makeFact, scaleOf, suitsGrade, tablesFor } from "@/lib/times";

describe("readiness check", () => {
  it("warms up on the earlier topic before a new one", () => {
    expect(warmUpFor(["subBorrow", "mult"], {}, 2)).toBe("addCarry");
    expect(warmUpFor(["subBorrow"], { addCarry: { tries: 3, selfSolved: 2, helpSum: 1 } }, 2)).toBeNull();
    // A topic already tried needs no warm-up.
    expect(warmUpFor(["div"], { div: { tries: 1, selfSolved: 0, helpSum: 3 } }, 3)).toBeNull();
    expect(warmUpFor(["mult", "addCarry"], {}, 2)).toBeNull();
  });

  it("never warms up on another grade's topic", () => {
    for (const grade of [1, 2, 3, 4] as const) {
      for (const topic of TOPICS_BY_GRADE[grade]) {
        const warm = warmUpFor([topic], {}, grade);
        if (warm) expect(TOPICS_BY_GRADE[grade]).toContain(warm);
      }
    }
  });
});

describe("feeling hard", () => {
  it("names topics called hard more often than easy", () => {
    expect(feltHard({ "feel:mult": { hard: 3, easy: 1 }, "feel:add10": { hard: 2, easy: 4 }, "way:mult": { guess: 5 } })).toEqual(["mult"]);
  });
});

describe("times tables", () => {
  it("follows the syllabus by grade and keeps grade 1 within 40", () => {
    expect(tablesFor(2)).toEqual([2, 3, 4, 5, 10]);
    expect(tablesFor(3)).toEqual([6, 7, 8, 9]);
    for (let i = 0; i < 300; i++) {
      const f = makeFact(1, tablesFor(1));
      expect(f.op).toBe("mul");
      expect(f.a * f.b).toBeLessThanOrEqual(40);
    }
  });

  it("always offers the answer among different positive choices", () => {
    for (const g of [1, 2, 3, 4] as const) {
      for (let i = 0; i < 300; i++) {
        const f = makeFact(g, tablesFor(g));
        const c = choicesFor(f);
        expect(c).toContain(answerOf(f));
        expect(new Set(c).size).toBe(c.length);
        expect(c.every((n) => n > 0)).toBe(true);
      }
    }
  });

  it("gives grade 4 round numbers and keeps other grades to the tables", () => {
    for (const g of [1, 2, 3, 4] as const) {
      for (let i = 0; i < 200; i++) {
        const f = makeFact(g, tablesFor(g));
        expect(scaleOf(f) > 1).toBe(g === 4);
        expect(suitsGrade(f, g)).toBe(true);
      }
    }
  });
});
