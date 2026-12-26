import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATARS, heroOf, HERO_NAMES } from "../lib/heroes";
import { pictureOf, type Mood } from "../lib/mirodil";

const MOODS: Mood[] = ["happy", "wave", "think", "cheer", "praise"];

describe("pictureOf", () => {
  it("has a picture for every mood, small and big", () => {
    for (const mood of MOODS) for (const size of [56, 250]) expect(existsSync(`public${pictureOf(mood, size)}`), `${mood} ${size}`).toBe(true);
  });

  it("takes the small file only for a small Mirodil", () => {
    expect(pictureOf("wave", 56)).toBe("/heroes/mirodil-wave-s.webp");
    expect(pictureOf("wave", 250)).toBe("/heroes/mirodil-wave.webp");
  });
});

describe("heroes", () => {
  it("have a picture each", () => {
    for (const id of Object.keys(HERO_NAMES)) expect(existsSync(`public/heroes/${id}.webp`), id).toBe(true);
  });

  it("are told from the emoji of an older profile", () => {
    for (const id of AVATARS) expect(heroOf(id)).toBe(id);
    expect(heroOf("🦁")).toBeNull();
    expect(heroOf("toString")).toBeNull();
  });
});
