import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { currentJob, currentJobFromDoc, CURRENT_ROLE_LINE } from "@/data/currentRole";
import { fillCurrentRole } from "@/data/currentRoleHtml";
import { makeDefaultDoc } from "@/cms/defaults";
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

  it("is named in the static text files", () => {
    expect(read("README.md")).toContain(currentJob.company);
    expect(read("public/llms.txt")).toContain(currentJob.company);
  });

  it("fills index.html: no placeholders left, JSON-LD valid with the current company", () => {
    const out = fillCurrentRole(read("index.html"), currentJob);
    expect(out).not.toMatch(/%CURRENT_/);
    expect(out).not.toMatch(/\bTRY\b/);
    const ld = [...out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const person = ld.find(d => d["@type"] === "Person");
    expect(person.worksFor.name).toBe(currentJob.company);
    expect(person.jobTitle).toBe(currentJob.role);
  });

  it("escapes awkward names per context", () => {
    const job = { role: 'Lead "R&D"', company: 'A&B <Co> "X"' };
    const out = fillCurrentRole(read("index.html"), job);
    expect(out).toContain('content="Lead &quot;R&amp;D&quot; at A&amp;B &lt;Co&gt; &quot;X&quot;.');
    const person = [...out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(m => JSON.parse(m[1])).find(d => d["@type"] === "Person");
    expect(person.worksFor.name).toBe(job.company);
    expect(person.jobTitle).toBe(job.role);
  });

  it("takes the current job from the CMS document when present", () => {
    const doc = makeDefaultDoc();
    const exp = doc.sections.find(s => s.type === "experience");
    if (exp?.type === "experience") exp.data.jobs[0] = { ...exp.data.jobs[0], company: "Other AS" };
    expect(currentJobFromDoc(doc).company).toBe("Other AS");
  });
});
