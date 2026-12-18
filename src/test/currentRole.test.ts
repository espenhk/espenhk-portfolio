import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { currentJob, CURRENT_ROLE_LINE } from "@/data/currentRole";
import { taglines } from "@/data/taglines";
import { siteConfig } from "@/data/siteConfig";

const read = (p: string) => readFileSync(p, "utf8");

describe("current role", () => {
  it("is the ongoing job", () => {
    expect(currentJob.period).toMatch(/ongoing|present/i);
  });

  it("feeds the tagline and the rotating taglines", () => {
    expect(siteConfig.tagline).toBe(CURRENT_ROLE_LINE);
    expect(taglines).toContain(CURRENT_ROLE_LINE);
  });

  it("is named in the static text files and index.html is filled at build time", () => {
    expect(read("README.md")).toContain(currentJob.company);
    expect(read("public/llms.txt")).toContain(currentJob.company);
    const html = read("index.html");
    expect(html).not.toMatch(/\bTRY\b/);
    expect(html).toContain("%CURRENT_COMPANY%");
  });
});
