import { expect, it } from "vitest";
import { cleanHeard, fillGap } from "../lib/heard";

it("keeps a clear task as it is", () => {
  expect(cleanHeard({ heard: true, title: " Яблоки ", text: " 25 + 7 ", doubts: [] })).toEqual({ heard: true, title: "Яблоки", text: "25 + 7", doubts: [] });
});

it("asks about every gap, also when the AI forgot the question", () => {
  const out = cleanHeard({ heard: true, title: "", text: "У Азиза {1} яблок, у Малики {2}.", doubts: [{ question: "Сколько?", options: ["15", "50", "15", " "] }] });
  expect(out.doubts).toEqual([{ question: "Сколько?", options: ["15", "50"] }, { question: "", options: [] }]);
});

it("drops a question without a gap and numbers the gaps in reading order", () => {
  const out = cleanHeard({ heard: true, title: "", text: "Было {2}, стало {1}, опять {2}.", doubts: [{ question: "a", options: [] }, { question: "b", options: [] }, { question: "c", options: [] }] });
  expect(out.text).toBe("Было {1}, стало {2}, опять {1}.");
  expect(out.doubts.map((d) => d.question)).toEqual(["b", "a"]);
});

it("asks to read again when nothing or almost nothing was clear", () => {
  expect(cleanHeard({ heard: false, text: "мяу" }).heard).toBe(false);
  expect(cleanHeard({ heard: true, text: "  " }).heard).toBe(false);
  expect(cleanHeard({ heard: true, text: "{1} {2} {3} {4} {5}", doubts: [] }).heard).toBe(false);
});

it("fills one gap", () => {
  expect(fillGap("{1} + {2} = {1}", 1, " 15 ")).toBe("15 + {2} = 15");
});
