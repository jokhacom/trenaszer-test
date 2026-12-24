import { describe, expect, it } from "vitest";
import { frameCrop } from "../lib/image";

const inside = (c: ReturnType<typeof frameCrop>, w: number, h: number) => c.x >= 0 && c.y >= 0 && c.x + c.width <= w && c.y + c.height <= h;

describe("the photo is what the child sees in the frame", () => {
  it("cuts a tall phone picture whose sides are off the screen", () => {
    // 1080x1920 fills 390x844 by its height, so its sides are hidden.
    const c = frameCrop({ width: 1080, height: 1920 }, { width: 390, height: 844 }, { x: 24, y: 200, width: 342, height: 440 });
    const scale = 844 / 1920;
    expect(c.x + c.width / 2).toBeCloseTo(540, -1);
    expect(c.width).toBeCloseTo((342 * 1.08) / scale, -1);
    expect(c.y).toBeCloseTo((200 - 440 * 0.04) / scale, -1);
    expect(inside(c, 1080, 1920)).toBe(true);
  });

  it("cuts a wide picture of a computer's camera", () => {
    const c = frameCrop({ width: 1280, height: 720 }, { width: 1440, height: 900 }, { x: 290, y: 150, width: 860, height: 560 });
    expect(c.x + c.width / 2).toBeCloseTo(640, -1);
    expect(inside(c, 1280, 720)).toBe(true);
  });

  it("never goes over the edge of the picture", () => {
    const c = frameCrop({ width: 640, height: 480 }, { width: 640, height: 480 }, { x: 0, y: 0, width: 640, height: 480 });
    expect(c).toEqual({ x: 0, y: 0, width: 640, height: 480 });
  });
});
