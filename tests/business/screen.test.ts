import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projects } from "@/business/projects";
import { settledAt } from "@/business/stops";

const file = (address: string) => `public${address}`;

/** Width and height of a lossy WebP, read from its header. */
const sizeOf = (path: string) => {
  const bytes = readFileSync(path);
  const start = bytes.indexOf("VP8 ") + 14;
  return [bytes.readUInt16LE(start) & 0x3fff, bytes.readUInt16LE(start + 2) & 0x3fff];
};

describe("the pictures and videos of the projects", () => {
  it("all have the shape of the frame, so nothing is cropped", () => {
    for (const { poster } of projects) {
      const [width, height] = sizeOf(file(poster));
      expect(width / height, poster).toBeCloseTo(1.6, 2);
    }
    for (const { tall } of projects) {
      const [width, height] = sizeOf(file(tall!.poster));
      expect(width / height, tall!.poster).toBeCloseTo(1.2, 2);
    }
  });

  it("have every video in place and light enough for a phone", () => {
    const videos = projects.flatMap((p) => [p.video!, p.tall!.video]);
    for (const video of videos) {
      expect(existsSync(file(video)), video).toBe(true);
      expect(statSync(file(video)).size, video).toBeLessThan(4 * 1024 * 1024);
    }
  });

  it("start only once their card has come to rest in front", () => {
    expect(settledAt(2 / 7, 2, 7)).toBe(true);
    expect(settledAt(1.6 / 7, 2, 7)).toBe(false);
    expect(settledAt(2.2 / 7, 2, 7)).toBe(false);
    expect(settledAt(3 / 7, 2, 7)).toBe(false);
  });
});
