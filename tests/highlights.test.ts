import { describe, expect, it } from "vitest";
import { ProfileSchema } from "@/lib/types";
import { highlights, keyFacts, parseMonth, statusLine, visibility } from "@/templates/shared";

const NOW = new Date(2026, 11, 16); // 16 Dec 2026

const base = (extra: object) => ProfileSchema.parse({ name: "Test Person", ...extra });

describe("parseMonth", () => {
  it("reads the common resume date formats", () => {
    expect(parseMonth("Jul 2024")).toBe(2024 * 12 + 6);
    expect(parseMonth("September 2023")).toBe(2023 * 12 + 8);
    expect(parseMonth("Sept. 2023")).toBe(2023 * 12 + 8);
    expect(parseMonth("03/2022")).toBe(2022 * 12 + 2);
    expect(parseMonth("2021-11")).toBe(2021 * 12 + 10);
    expect(parseMonth("2020")).toBe(2020 * 12);
    expect(parseMonth("Present", NOW)).toBe(2026 * 12 + 11);
    expect(parseMonth("sometime")).toBeNull();
  });
});

describe("highlights", () => {
  it("finds the current role and counts full-time years (not internships)", () => {
    const p = base({
      experience: [
        { role: "ML Engineer", company: "Northwind", startDate: "Jul 2024", endDate: "Present", type: "work" },
        { role: "Data Intern", company: "Helix", startDate: "Jan 2024", endDate: "Jun 2024", type: "internship" },
      ],
    });
    const h = highlights(p, NOW);
    expect(h.now).toEqual({ role: "ML Engineer", company: "Northwind", since: "Jul 2024" });
    expect(h.years).toBe(2);
    expect(h.internships).toBe(1);
    expect(statusLine(h)).toEqual({ lead: "Currently", role: "ML Engineer", company: "Northwind" });
  });

  it("merges overlapping jobs instead of double counting", () => {
    const p = base({
      experience: [
        { role: "A", company: "X", startDate: "Jan 2020", endDate: "Dec 2022", type: "work" },
        { role: "B", company: "Y", startDate: "Jun 2021", endDate: "Dec 2021", type: "work" },
      ],
    });
    expect(highlights(p, NOW).years).toBe(3);
  });

  it("says 'Previously' for finished roles and never invents years for interns", () => {
    const p = base({ experience: [{ role: "SWE Intern", company: "Finlytics", startDate: "May 2025", endDate: "Jul 2025", type: "internship" }] });
    const h = highlights(p, NOW);
    expect(h.years).toBeUndefined();
    expect(statusLine(h)?.lead).toBe("Previously");
  });

  it("parses CGPA / percentage grades", () => {
    expect(highlights(base({ education: [{ institution: "IIIT", degree: "B.Tech", grade: "CGPA 8.7/10" }] }), NOW).score).toEqual({ value: "8.7/10", label: "CGPA" });
    expect(highlights(base({ education: [{ institution: "DPS", degree: "XII", grade: "Percentage 94.2%" }] }), NOW).score).toEqual({ value: "94.2%", label: "Score" });
  });

  it("keyFacts only uses visible sections and real numbers", () => {
    const p = base({
      experience: [{ role: "Dev", company: "Z", startDate: "2019", endDate: "Present", type: "work" }],
      projects: [{ name: "One" }, { name: "Two" }],
    });
    const facts = keyFacts(p, visibility(p, { template: "studio", accent: "#000", hidden: ["projects"] }), 4, highlights(p, NOW));
    expect(facts.map((f) => f.label)).toEqual(["Years experience"]);
    expect(facts[0].value).toBe("8+"); // Jan 2019 → Dec 2026, inclusive
  });

  it("returns nothing for an empty resume", () => {
    const p = base({});
    expect(statusLine(highlights(p, NOW))).toBeNull();
    expect(keyFacts(p, visibility(p, { template: "studio", accent: "#000", hidden: [] }))).toEqual([]);
  });
});
