import { describe, expect, it } from "vitest";
import { linesFromText, parseFromLines } from "@/lib/parser";
import { findDates, looksLikeLocation, splitList, splitParts } from "@/lib/parser/patterns";
import { groundAndMerge } from "@/lib/pipeline";
import { emptyProfile } from "@/lib/types";

const TEXT_RESUME = `JOHN DOE
Backend Engineer | Open Source Contributor
john.doe@mail.com | (555) 123-4567 | San Francisco, CA | github.com/johndoe-demo

SUMMARY
Backend engineer focused on reliable distributed systems and developer tooling.

EXPERIENCE
Backend Engineer at Paycrest  2021 - Present
- Built a payments ledger handling 2M transactions per day with
  strict idempotency guarantees.
- Reduced p99 latency by 35% by redesigning the caching layer.
Software Engineer Intern, Acme Robotics  Jun 2020 – Aug 2020
- Wrote telemetry ingestion services in Go.

EDUCATION
University of California, Berkeley
B.S. in Computer Science  GPA: 3.8/4.0  2017 - 2021

TECHNICAL SKILLS
Languages: Python, Go, TypeScript
Infrastructure: Kubernetes, AWS (EKS, S3), PostgreSQL

PROJECTS
Kite — Structured log explorer (Go, Cobra, SQLite)
- Terminal UI to query JSON logs with SQL.

AWARDS
- Dean's List, 2019 and 2020

VOLUNTEERING
Mentor, Code for Good`;

describe("rule-based parser (plain text)", () => {
  const { profile, detected } = parseFromLines({ lines: linesFromText(TEXT_RESUME), links: [] });

  it("extracts identity and contact", () => {
    expect(profile.name).toBe("John Doe");
    expect(profile.headline).toBe("Backend Engineer | Open Source Contributor");
    expect(profile.contact.email).toBe("john.doe@mail.com");
    expect(profile.contact.phone).toContain("123-4567");
    expect(profile.contact.location).toBe("San Francisco, CA");
    expect(profile.links[0]).toMatchObject({ kind: "github", url: "https://github.com/johndoe-demo" });
  });

  it("extracts experience entries with dates and merged bullet wraps", () => {
    expect(profile.experience).toHaveLength(2);
    expect(profile.experience[0]).toMatchObject({ role: "Backend Engineer", company: "Paycrest", startDate: "2021", endDate: "Present" });
    expect(profile.experience[0].bullets[0]).toContain("strict idempotency guarantees");
    expect(profile.experience[1]).toMatchObject({ role: "Software Engineer Intern", company: "Acme Robotics", type: "internship" });
  });

  it("extracts education, skills, projects and extras", () => {
    expect(profile.education[0].institution).toContain("University of California");
    expect(profile.education[0].degree).toContain("B.S. in Computer Science");
    expect(profile.education[0].grade).toContain("3.8");
    expect(profile.skills.find((s) => s.category === "Infrastructure")?.items).toContain("AWS (EKS, S3)");
    expect(profile.projects[0]).toMatchObject({ name: "Kite", description: "Structured log explorer" });
    expect(profile.projects[0].tech).toEqual(["Go", "Cobra", "SQLite"]);
    expect(profile.achievements[0]).toContain("Dean's List");
    expect(profile.extras[0].title).toBe("Volunteering");
    expect(detected.certifications).toBe(false);
  });

  it("never invents data for missing sections", () => {
    expect(profile.certifications).toEqual([]);
  });
});

describe("patterns", () => {
  it("parses date ranges", () => {
    expect(findDates("Jan 2023 – Present")).toMatchObject({ start: "Jan 2023", end: "Present" });
    expect(findDates("06/2021 - 08/2021")).toMatchObject({ start: "06/2021", end: "08/2021" });
    expect(findDates("Expected May 2026")?.end).toBe("Expected May 2026");
  });
  it("keeps date ranges intact when splitting parts", () => {
    expect(splitParts("Acme  |  Jan 2023 - Mar 2024")).toEqual(["Acme", "Jan 2023 – Mar 2024"]);
  });
  it("splits lists without breaking parentheses", () => {
    expect(splitList("AWS (EC2, S3), Docker")).toEqual(["AWS (EC2, S3)", "Docker"]);
  });
  it("detects locations", () => {
    expect(looksLikeLocation("Bengaluru, India")).toBe(true);
    expect(looksLikeLocation("Remote")).toBe(true);
    expect(looksLikeLocation("Software Engineer, Google")).toBe(false);
  });
});

describe("LLM grounding", () => {
  it("drops hallucinated contact details and links", () => {
    const ai = emptyProfile();
    ai.name = "Jane Roe";
    ai.contact.email = "invented@fake.com";
    ai.links = [{ kind: "github", label: "GitHub", url: "https://github.com/not-in-resume" }];
    const rules = emptyProfile();
    rules.contact.email = "jane@real.dev";
    const merged = groundAndMerge(ai, rules, "Jane Roe\njane@real.dev", []);
    expect(merged.contact.email).toBe("jane@real.dev");
    expect(merged.links).toHaveLength(0);
  });
});
