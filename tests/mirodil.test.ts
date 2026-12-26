import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATARS, guideOf, hasPicture, heroOf, HERO_NAMES } from "../lib/heroes";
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

describe("the hero of a subject", () => {
  it("has a picture for every mood, small and big", () => {
    for (const guide of ["kubik", "kitob", "globusik", "karavan"] as const)
      for (const mood of MOODS) for (const size of [56, 250]) expect(existsSync(`public${pictureOf(mood, size, guide)}`), `${guide} ${mood} ${size}`).toBe(true);
  });

  it("stands in his own subject, and Mirodil everywhere else", () => {
    expect(["topics", "session", "practice", "times", "read", "world", "english"].map(guideOf)).toEqual(["kubik", "kubik", "kubik", "kubik", "kitob", "globusik", "karavan"]);
    expect(["home", "photo", "rewards", "books", "parents", "toString"].map(guideOf)).toEqual([null, null, null, null, null, null]);
  });
});

describe("heroes", () => {
  it("have a picture each", () => {
    for (const id of Object.keys(HERO_NAMES)) expect(existsSync(`public/heroes/${id}.webp`), id).toBe(true);
  });

  it("are told from the emoji of an older profile", () => {
    for (const id of AVATARS) expect(heroOf(id)).toBe(id);
    // An older profile, where nobody chose: Kubik stands there, and a touch leads to the choice.
    for (const old of ["🦁", "", "toString"]) {
      expect(heroOf(old)).toBe("kubik");
      expect(hasPicture(old)).toBe(false);
    }
    // A picture earned with the old levels stays.
    expect(heroOf("🐲")).toBeNull();
    expect(hasPicture("🐲")).toBe(true);
  });
});
