// The medals from before the living stickers. They are counted one last time
// (beginStickers) and stay in the album of a child who earned them.

import type { IconName } from "@/components/Icon";
import type { Tone } from "@/components/Art";
import type { Key } from "./i18n";
import { activeDays, loadPhotoStat, loadProgress, loadReading, tasksSolved, TOPIC_GOAL } from "./progress";

export interface MedalInfo {
  id: string;
  icon: IconName;
  tone: Tone;
  title: Key;
  have: number;
  need: number;
}

export function medals(): MedalInfo[] {
  const solved = tasksSolved();
  const topics = Object.values(loadProgress()).filter((s) => (s?.selfSolved ?? 0) >= TOPIC_GOAL).length;
  const list: MedalInfo[] = [
    { id: "first", icon: "star", tone: "amber", title: "medalFirst", have: solved, need: 1 },
    { id: "story", icon: "book", tone: "teal", title: "medalStory", have: loadReading().stories, need: 1 },
    { id: "ten", icon: "check", tone: "violet", title: "medalTen", have: solved, need: 10 },
    { id: "topic", icon: "math", tone: "pink", title: "medalTopic", have: topics, need: 1 },
    { id: "photo", icon: "photo", tone: "green", title: "medalPhoto", have: loadPhotoStat().selfSolved, need: 3 },
    { id: "week", icon: "calendar", tone: "amber", title: "medalWeek", have: activeDays(60), need: 7 },
    { id: "reader", icon: "book", tone: "green", title: "medalReader", have: loadReading().stories, need: 5 },
    { id: "fifty", icon: "trophy", tone: "violet", title: "medalFifty", have: solved, need: 50 },
    { id: "master", icon: "math", tone: "blue", title: "medalMaster", have: topics, need: 4 },
  ];
  return list;
}

export const earned = (m: MedalInfo) => m.have >= m.need;
