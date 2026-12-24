import { describe, expect, it } from "vitest";
import { slideText } from "@/lib/slides";

describe("slideText", () => {
  it("drops the slide number the AI writes in front", () => {
    expect(slideText("Слайд 1. Смотрю на слово «озеро».")).toBe("Смотрю на слово «озеро».");
    expect(slideText("Slide 2 of 4: look at the word.")).toBe("Look at the word.");
    expect(slideText("1-slayd. So‘zga qaraymiz.")).toBe("So‘zga qaraymiz.");
    expect(slideText("(Слайд 3) вспоминаем правило")).toBe("Вспоминаем правило");
  });

  it("leaves other texts alone", () => {
    for (const s of ["300 + 50 = 350.", "3 яблока и 2 груши", "Слайды лежат на столе.", "Слайд 1", "Шаг 1. Сложим."]) expect(slideText(s)).toBe(s);
  });
});
