import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sessionTopics } from "@/lib/progress";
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

describe("order of the programme", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  });
  afterEach(() => vi.unstubAllGlobals());
  const learned = { tries: 5, selfSolved: 5, helpSum: 0 };
  const save = (p: object) => store.set("mirodil:progress", JSON.stringify(p));

  it("starts a new child with the first topics of the grade", () => {
    for (const grade of [1, 2, 3, 4] as const) {
      const first = TOPICS_BY_GRADE[grade].slice(0, 3);
      expect(sessionTopics(grade, 5)).toEqual([...first, first[0], first[1]]);
    }
  });

  it("goes on to the next topics and brings learned ones back", () => {
    const [a, b, c, d, e] = TOPICS_BY_GRADE[2];
    save({ [a]: learned, [b]: learned });
    const plan = sessionTopics(2, 5);
    expect(plan.slice(0, 3)).toEqual([c, d, e]);
    expect(plan.slice(3).sort()).toEqual([a, b].sort());
  });

  it("puts a weak topic first", () => {
    const last = TOPICS_BY_GRADE[3].at(-1)!;
    save({ [last]: { tries: 4, selfSolved: 1, helpSum: 9 } });
    expect(sessionTopics(3, 5)[0]).toBe(last);
  });

  it("works when every topic is learned", () => {
    save(Object.fromEntries(TOPICS_BY_GRADE[1].map((t) => [t, learned])));
    expect(sessionTopics(1, 5)).toHaveLength(5);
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
