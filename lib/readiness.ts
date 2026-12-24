// A short readiness check before a new topic (Singapore syllabus: check the
// pre-requisite knowledge before new learning). When a child meets a topic
// for the first time and has not yet shown the topic it builds on, the
// lesson starts with one warm-up task on that earlier topic.

import { TOPICS_BY_GRADE } from "./problems";
import type { Grade, Topic } from "./types";
import type { TopicStat } from "./progress";

/** What each topic builds on. Of several, the one taught in the child's grade counts. */
export const BUILDS_ON: Partial<Record<Topic, Topic | Topic[]>> = {
  wordTotal: "add10",
  wordRemain: "sub10",
  subBorrow: "addCarry",
  wordMore: "wordTotal",
  wordLess: "wordRemain",
  subBig: "addBig",
  div: "mult",
  mult2d: "mult",
  divBig: "div",
  wordTimes: "mult",
  wordShare: "div",
  wordTwo: "multBig",
  sub10: "add10",
  add3: "add10",
  shareOut: "groups",
  subEasy: "addEasy",
  wordDiff: "wordRemain",
  divRem: "div",
  multBig: "mult2d",
  mult22: "multBig",
  multiple: "factor",
  wordUnits: "wordShare",
  fracAdd: ["fracPart", "fracEq"],
  fracSimple: "fracEq",
  fracOrder: ["fracEq", "fracPart"],
  duration: "units",
  area: "mult",
  composite: "missingSide",
  decFrac: "decPlace",
  decCompare: "decPlace",
  decRound: "decPlace",
  decAdd: "decPlace",
  decMult: "decAdd",
  decDiv: "decMult",
  pieChart: "fracSet",
};

/**
 * The warm-up topic for this lesson plan, or null when the child is ready.
 * Only topics of the child's own grade: a fourth-grader never starts with 8 + 5.
 */
export function warmUpFor(topics: Topic[], progress: Partial<Record<Topic, TopicStat>>, grade: Grade): Topic | null {
  for (const t of topics) {
    const before = [BUILDS_ON[t] ?? []].flat().find((b) => TOPICS_BY_GRADE[grade].includes(b));
    if (!before || (progress[t]?.tries ?? 0) > 0) continue;
    // Shown when solved alone at least once.
    if ((progress[before]?.selfSolved ?? 0) === 0) return before;
  }
  return null;
}
