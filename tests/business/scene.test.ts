import { describe, expect, it } from "vitest";
import { lyingScene, type Scene, tallScene, wideScene } from "@/business/scene";
import { LYING, TALL, WIDE } from "@/business/dress";
import { isSign } from "@/business/signs";
import { wirePoints } from "@/business/windows";

const SCREENS: [string, Scene][] = [
  ["a large monitor", wideScene(2560, 1233)],
  ["a laptop", wideScene(1440, 789)],
  ["a square window", wideScene(1024, 800)],
  ["an iPhone 15", tallScene(393, 659)],
  ["an iPhone 15 without bars", tallScene(393, 852)],
  ["an iPhone SE", tallScene(375, 548)],
  ["a small Android", tallScene(360, 616)],
  ["a tablet", tallScene(768, 954)],
  ["an iPhone 15 on its side", lyingScene(852, 340, 59)],
  ["an iPhone SE on its side", lyingScene(667, 320)],
  ["a small Android on its side", lyingScene(740, 290)],
  ["a low window", lyingScene(1300, 540)],
];
const box = ({ window: pane, places }: Scene, i: number) => {
  const { x, y } = places[i];
  return { left: x - pane.width / 2, right: x + pane.width / 2, top: y - pane.height / 2, bottom: y + pane.height / 2 };
};

describe.each(SCREENS)("the opening on %s", (_, scene) => {
  const all = scene.places.map((_place, i) => i);

  it("keeps every window whole and clear of the others", () => {
    for (const i of all) {
      const a = box(scene, i);
      // On a phone they keep the margin of the logo and the buttons.
      const margin = scene.tall ? 5 : 0;
      expect(a.left).toBeGreaterThanOrEqual(margin);
      expect(a.right).toBeLessThanOrEqual(100 - margin);
      expect(a.top).toBeGreaterThan(scene.header - scene.top / scene.u);
      expect(a.bottom).toBeLessThan(scene.height + scene.top / scene.u);
      for (const j of all.filter((n) => n > i)) {
        const b = box(scene, j);
        expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `${i} and ${j}`).toBe(true);
      }
    }
  });

  it("takes each wire to the edge of its own window without touching another", () => {
    for (const i of all) {
      const { port, y } = scene.places[i];
      const own = box(scene, i);
      const points = wirePoints(scene, i, { x: port === "left" ? own.left : own.right, y });
      for (let n = 1; n < points.length; n += 1) {
        const [p, q] = [points[n - 1], points[n]];
        for (const j of all) {
          const b = box(scene, j);
          const clear =
            Math.max(p.x, q.x) <= b.left || Math.min(p.x, q.x) >= b.right || Math.max(p.y, q.y) <= b.top || Math.min(p.y, q.y) >= b.bottom;
          expect(clear, `wire ${i} over window ${j}`).toBe(true);
        }
      }
      // It leaves from behind him, where the photo hides its end.
      const { x, y: foot } = scene.poses[0];
      const at = { x: (points[0].x - x) / scene.portrait.width, y: 1 - (foot - points[0].y) / scene.portrait.height };
      expect(Math.abs(at.x)).toBeLessThan(0.24);
      expect(at.y).toBeGreaterThan(0.12);
      expect(at.y).toBeLessThan(0.84);
    }
  });

  it("keeps his whole head on the screen when he looks over a card", () => {
    for (const { y, size } of scene.poses.slice(1)) {
      expect(y - size * scene.portrait.height + scene.top / scene.u).toBeGreaterThanOrEqual(0);
    }
  });

  it.runIf(scene.tall)("shows him three times on a phone, always large and never in the same picture", () => {
    const him = scene.poses.filter(({ face }) => !isSign(face));
    expect(him.map(({ face }) => face)).toEqual(["smile", "light", "mono"]);
    for (const { size } of him) expect(size).toBeGreaterThan(0.4);
  });

  it("puts a drawing of its own over each card without him, above it and inside the window", () => {
    const signs = scene.poses.filter(({ face }) => isSign(face));
    expect(new Set(signs.map(({ face }) => face)).size).toBe(scene.tall ? 5 : 4);
    for (const { y } of signs) {
      expect(y - scene.sign + scene.top / scene.u).toBeGreaterThan(0);
      expect(y).toBeLessThan(scene.tall ? scene.header : scene.card.y);
    }
  });

  it.runIf(scene.tall)("leaves room beside the drawing for the mark and for the button", () => {
    expect(scene.sign * (17 / 7) * scene.u).toBeLessThan(110);
  });

  it("only shows him large: over a card there is a drawing, never his face", () => {
    for (const { face, size } of scene.poses) if (!isSign(face)) expect(size).toBeGreaterThan(0.4);
  });

  it("does not show the same photo on two neighbouring stops", () => {
    scene.poses.slice(1).forEach(({ face }, i) => expect(face).not.toBe(scene.poses[i].face));
  });
});

describe("which page a window gets", () => {
  const fits = (query: string, width: number, height: number) =>
    query.split(/,\s*/).some((part) =>
      [...part.matchAll(/\((min|max)-(width|height|aspect-ratio): ([\d.]+)(?:px|\/([\d.]+))\)/g)].every(([, end, what, n, d]) => {
        const now = { width, height, "aspect-ratio": width / height }[what]!;
        const limit = Number(n) / Number(d ?? 1);
        return end === "min" ? now >= limit : now <= limit;
      }),
    );
  it.each([
    [975, 925, "tall"], [1200, 1100, "tall"], [820, 1180, "tall"], [440, 793, "tall"], [700, 640, "tall"],
    [1024, 768, "wide"], [1000, 760, "wide"], [1440, 800, "wide"], [844, 390, "lying"], [900, 520, "lying"], [740, 290, "lying"], [1400, 500, "lying"], [500, 380, "plain"], [344, 882, "tall"],
    // How search engines open a page: all of it at once.
    [412, 12140, "plain"], [1024, 12140, "plain"],
  ])("%i x %i is %s", (width, height, page) => {
    const all = Object.entries({ wide: WIDE, tall: TALL, lying: LYING }).filter(([, query]) => fits(query, width, height));
    expect(all.length).toBeLessThan(2);
    expect(all[0]?.[0] ?? "plain").toBe(page);
  });
});

it("keeps the next card out of any window that stands up", () => {
  for (const [width, height] of [[320, 568], [440, 793], [975, 925], [1240, 1000]]) {
    const { left, u, card, pitch } = tallScene(width, height);
    expect(left + (card.x + pitch) * u).toBeGreaterThanOrEqual(width);
  }
  for (const [width, height, notch] of [[852, 340, 59], [667, 320, 0], [1400, 540, 0]]) {
    const { left, u, card, pitch } = lyingScene(width, height, notch);
    expect(left + (card.x + pitch) * u).toBeGreaterThanOrEqual(width);
  }
});
