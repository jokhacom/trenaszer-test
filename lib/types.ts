export type Lang = "uz" | "ru" | "en";
export const LANGS: Lang[] = ["uz", "ru", "en"];

export type Grade = 1 | 2 | 3 | 4;

/** School subjects the AI can help with (built-in tasks are all maths). */
export type Subject = "math" | "language" | "reading" | "english" | "world";

/**
 * How the child gives the final answer: a number, a choice among options
 * (`answer` is then the index of the right option), or a word or phrase
 * checked against `accepted`.
 */
export type AnswerKind = "number" | "choice" | "text";

export type Topic =
  | "add10"
  | "addCarry"
  | "subBorrow"
  | "wordTotal"
  | "wordRemain"
  | "wordMore"
  | "wordLess"
  | "mult"
  | "div"
  | "mult2d"
  | "sub10"
  | "addBig"
  | "subBig"
  | "multBig"
  | "divBig"
  | "wordTimes"
  | "wordShare"
  | "wordTwo"
  | "bonds"
  | "add3"
  | "addEasy"
  | "subEasy"
  | "place"
  | "pattern"
  | "evenOdd"
  | "groups"
  | "shareOut"
  | "divRem"
  | "mult22"
  | "round"
  | "factor"
  | "multiple"
  | "wordDiff"
  | "wordUnits"
  | "fracPart"
  | "fracCompare"
  | "fracEq"
  | "fracSimple"
  | "fracAdd"
  | "mixed"
  | "fracSet"
  | "fracOrder"
  | "ordinal"
  | "money"
  | "change"
  | "length"
  | "scale"
  | "units"
  | "clock"
  | "duration"
  | "shapes"
  | "solids"
  | "shapePattern"
  | "angles"
  | "parallel"
  | "perimeter"
  | "area"
  | "missingSide"
  | "composite"
  | "degrees"
  | "symmetry"
  | "nets"
  | "pictograph"
  | "barGraph"
  | "table"
  | "lineGraph"
  | "pieChart"
  | "decPlace"
  | "decFrac"
  | "decCompare"
  | "decRound"
  | "decAdd"
  | "decMult"
  | "decDiv";

export type ShapeKind = "circle" | "halfCircle" | "triangle" | "square" | "pentagon" | "hexagon" | "cube" | "cylinder" | "cone" | "sphere";

/** One interactive step: the child answers with a number or picks an option. */
export interface Step {
  prompt: string;
  expect: number;
  /** When set, the child picks one of these instead of typing. */
  options?: { label: string; value: number }[];
  visual?: Visual;
}

/** A row of place-value blocks: tens as rods, ones as cubes. */
export interface BlockRow {
  label?: string;
  tens: number;
  ones: number;
  /** Rods / cubes shown crossed out (taken away). */
  crossTens?: number;
  crossOnes?: number;
  /** Ring around the first 10 cubes: "10 ones make 1 ten". */
  ringTen?: boolean;
  /** How many of the cubes came from breaking a ten (drawn in another colour). */
  fromTen?: number;
}

/**
 * Pictures for the concrete → pictorial → abstract steps. They show the
 * numbers of a task, never the answer of the child's own task.
 */
export type Visual =
  | { kind: "blocks"; rows: BlockRow[] }
  /** Column method. `result` uses "?" for empty boxes, `carry` is the small digit over the tens, `marks` one sign per place (space = none). */
  | { kind: "column"; a: number; b: number; op: "+" | "−" | "×"; result?: string; carry?: string; marks?: string }
  /**
   * Ten frames for "make 10": a dots, b dots, `move` dots moved into the first frame.
   * `bond` draws a + b beside them with b split in two: "split" shows the parts,
   * "ten" also rings a with the part that makes ten. Only for solved examples.
   */
  | { kind: "tenframe"; a: number; b: number; move?: number; bond?: "split" | "ten" }
  | { kind: "groups"; groups: number; each: number; emoji: string }
  /** Loose objects; with `crossed`, that many from the end are crossed out. */
  | { kind: "objects"; emoji: string; counts: number[]; crossed?: number }
  /** Number bond: a whole and its parts, null = "?". */
  | { kind: "bond"; whole: number | null; parts: (number | null)[] }
  /** Place-value discs of `n`; the digits stand under them only when `digits` is set. */
  | { kind: "places"; n: number; digits?: boolean }
  /** Numbers in a row, null = "?"; `gap` is written between neighbours ("+2"). */
  | { kind: "seq"; items: (number | null)[]; gap?: string }
  /** Strips cut into equal parts, `shaded` of them coloured. `total` is written over the first strip. */
  | { kind: "fraction"; rows: { parts: number; shaded: number; label?: string }[]; total?: string }
  /** A piece of the number line with a mark on it; without `ends` the numbers at the ends are "?". */
  | { kind: "line"; from: number; to: number; mark: number; ends?: boolean; /** How to write from, mark and to (decimals). */ text?: string[] }
  /** Things in a row with an arrow at the side we count from; `mark` rings one of them. */
  | { kind: "queue"; items: string[]; from: "left" | "right"; mark?: number }
  /** Notes, or round coins, with their value written on them. */
  | { kind: "money"; items: string[]; coins?: boolean }
  /** A pencil lying on a ruler. */
  | { kind: "ruler"; from: number; to: number; max: number }
  /** Kitchen scales or a jug: numbers at every `major`, small marks at every `minor`. */
  | { kind: "gauge"; shape: "dial" | "jug"; max: number; major: number; minor: number; value: number }
  /** One clock, or two with an arrow between them. */
  | { kind: "clock"; times: { h: number; m: number }[] }
  /** Flat or solid shapes, null = "?"; `row` keeps the size and the way they face equal (patterns). */
  | { kind: "shapes"; items: (ShapeKind | null)[]; mark?: number[]; row?: boolean }
  /** A figure with straight sides on a grid. `sides` are the labels of its sides, starting from the first point. */
  | { kind: "figure"; points: [number, number][]; grid?: boolean; sides?: string[]; cuts?: [number, number][][]; right?: boolean; parallel?: boolean }
  /** An angle on a protractor, measured from the right. */
  | { kind: "angle"; deg: number }
  /** Coloured cells with a mirror line in the middle; `added` are the ones coloured to finish the picture. */
  | { kind: "cells"; cols: number; rows: number; on: [number, number][]; added?: [number, number][] }
  /** A net: squares with numbers on them. */
  | { kind: "net"; cells: { at: [number, number]; n: number; mark?: boolean }[] }
  /** Picture graph; one picture stands for `each` things. */
  | { kind: "picto"; emoji: string; each: number; rows: { label: string; n: number }[] }
  | { kind: "chart"; type: "bar" | "line"; labels: string[]; values: number[]; step: number; mark?: number[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** Slices a/b of a circle with their names. */
  | { kind: "pie"; parts: { label: string; a: number; b: number }[]; mark?: number }
  /** Hundred squares, one row for each number given in hundredths. */
  | { kind: "hundred"; rows: number[] }
  | { kind: "bar"; spec: BarSpec };

/** One slide of a solved example: a short sentence and a picture. */
export interface Frame {
  text: string;
  visual?: Visual;
}

/**
 * Bar model of a word problem (Singapore model method).
 * total: parts a and b, whole unknown (also "a increased by b");
 * remain: a, then b taken away (also "a decreased by b");
 * more / less: b more / fewer than a;
 * times: a taken b times ("increase a b times");
 * share: a split into b equal parts ("decrease a b times");
 * part: whole a, one part b known, the other part unknown (number bonds);
 * diff: a and b known, how many more a is;
 * units: a altogether, nameA has b equal pieces and nameB one, one piece unknown.
 */
export interface BarSpec {
  kind: "total" | "remain" | "more" | "less" | "times" | "share" | "part" | "diff" | "units";
  a: number;
  b: number;
  nameA: string;
  nameB: string;
}

/**
 * A task with its help ladder. The final answer is stored only to check the
 * child's input; no ladder text may contain it.
 */
export interface Lesson {
  id: string;
  topic: Topic | "other";
  lang: Lang;
  task: string;
  answer: number;
  /** Default "number". */
  answerKind?: AnswerKind;
  /** Options for answerKind "choice"; `answer` is the right index. */
  choices?: string[];
  /** Accepted spellings for answerKind "text". */
  accepted?: string[];
  subject?: Subject;
  hint: string;
  question: Step;
  example: string[];
  /** The same example as slides with pictures (built-in tasks). */
  exampleFrames?: Frame[];
  /** A picture that belongs to the task ("what part is coloured?"), always shown. */
  figure?: Visual;
  /** The child's own task as a picture, without the answer. */
  own?: Visual;
  together: Step[];
  /** Another way to solve the same task, shown after the child solved it. */
  otherWay?: string;
  bar?: BarSpec;
  source: "local" | "ai";
}

/**
 * "One rule + a mini-game": an exercise with many gaps of one kind (choose
 * б or бб in fifteen words). The rule is taught once, then the child goes
 * through every word. One AI call for the whole exercise.
 */
export interface DrillItem {
  /** The word with its gap, as printed: "су(б, бб)оту". */
  prompt: string;
  /** The sentence around it, so the child sees the word in context. */
  context?: string;
  /** Full words to choose from; `answer` is the right index. */
  options: string[];
  answer: number;
  /** A nudge for this word after a wrong choice. Never the right word. */
  hint?: string;
}

export interface Drill {
  id: string;
  /** "match": find the pair for every word of a matching exercise. Default "gaps". */
  kind?: "gaps" | "match";
  lang: Lang;
  subject?: Subject;
  task: string;
  /** The rule, explained simply on words that are not in the exercise. */
  rule: string;
  /** A pair the book itself joins as a sample: shown as done. */
  sample?: { left: string; right: string; /** Its line in `task`. */ line: string };
  /** A similar word worked through as slides. */
  example: Frame[];
  items: DrillItem[];
}

/** A textbook a parent added for their child. */
export interface Book {
  id: string;
  title: string;
  grade: Grade;
  subject: Subject;
  lang: Lang;
  /** A small picture of the first page, as a data URL. */
  cover: string | null;
  pages: number | null;
  /** The family may replace and delete it. */
  mine: boolean;
}
