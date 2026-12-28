import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import * as content from "@/business/content";
import { projects } from "@/business/projects";

const everything = JSON.stringify({ ...content, projects });

describe("what the page says", () => {
  it("opens WhatsApp with a message ready", () => {
    const url = new URL(content.whatsapp);
    expect(url.hostname).toBe("wa.me");
    expect(decodeURIComponent(url.search)).toContain("Oi, Ageu");
  });

  it("introduces him as Software Engineer only", () => {
    expect(content.role).toBe("Software Engineer");
    expect(everything).not.toMatch(/AI Engineer|Front-End Engineer/i);
  });

  it("never names the confidential client", () => {
    // Kept as a hash, so the name is not in the repository either.
    const secret = "fa4c634c8fbae08eca7174538479d11ccd74fec82741bcf11966c8bf5665e527";
    const words = everything.toLowerCase().match(/\p{L}+/gu)!;
    expect(words.map((word) => createHash("sha256").update(word).digest("hex"))).not.toContain(secret);
  });

  it("uses no long dashes", () => expect(everything).not.toMatch(/[—–]/));

  it("has something to show in both lists of projects", () => {
    for (const group of ["sistema", "site"]) expect(projects.some((p) => p.group === group)).toBe(true);
  });

  it("puts skills on every stop of the path and never repeats one", () => {
    const all = content.path.flatMap(({ focus, skills }) => {
      expect(focus).not.toBe("");
      expect(skills).toHaveLength(6);
      return skills;
    });
    expect(new Set(all).size).toBe(all.length);
  });

  it("gives every project its own address", () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z-]+$/));
  });
});
