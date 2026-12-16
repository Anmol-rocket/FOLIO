import { describe, expect, it } from "vitest";
import { linesFromText, parseFromLines } from "@/lib/parser";
import { assessResume } from "@/lib/parser/detect";

function assess(text: string, pages = 1) {
  const lines = linesFromText(text);
  const r = parseFromLines({ lines, links: [] });
  return assessResume(lines, pages, [], r.profile, r.headings);
}

const RESUME = `PRIYA SHARMA
Frontend Engineer
priya.sharma@mail.com | +91 98200 11223 | linkedin.com/in/priya-sharma-demo

EXPERIENCE
Frontend Engineer at Brightlane  Jan 2023 - Present
- Built a design system used by 6 product teams.
Software Intern, Nimbus Labs  May 2022 – Aug 2022
- Shipped analytics dashboards in React.

EDUCATION
Delhi Technological University
B.Tech in Software Engineering  2019 - 2023

SKILLS
React, TypeScript, Node.js, GraphQL`;

describe("strict resume detection", () => {
  it("accepts a normal resume", () => {
    const a = assess(RESUME);
    expect(a.isResume).toBe(true);
    expect(a.signals.coreSections).toEqual(expect.arrayContaining(["experience", "education", "skills"]));
  });

  it("rejects an invoice", () => {
    const a = assess(`TAX INVOICE
Invoice No: 2024-118   Invoice Date: 12 Mar 2024
Bill To: Acme Corp, contact billing@acme.example
Ship To: Warehouse 4
Item  Qty  Unit Price  Amount
Design services  10  1,500  15,000
Subtotal 15,000
GSTIN 27ABCDE1234F1Z5
Amount Due 17,700
Payment Terms: Net 30`);
    expect(a.isResume).toBe(false);
    expect(a.reason).toMatch(/invoice/);
  });

  it("rejects a research paper", () => {
    const a = assess(`Efficient Transformers for Edge Devices
A. Researcher, B. Scientist — researcher@uni.example
Abstract
We propose a method for compressing transformers.
Keywords: pruning, quantisation
1 Introduction
Prior work (Smith et al. 2021) studied this.
2 Related Work
3 Methodology
Fig. 1 shows the architecture. Table 2 lists results.
5 Conclusion
References
[1] J. Smith et al. Proceedings of NeurIPS. doi: 10.1000/xyz`);
    expect(a.isResume).toBe(false);
    expect(a.reason).toMatch(/research paper/);
  });

  it("rejects a cover letter", () => {
    const a = assess(`Rahul Verma
rahul@mail.example | +91 99887 76655
Dear Hiring Manager,
I am writing to apply for the Software Engineer role at your company.
I have strong skills in Java and Spring.
Sincerely,
Rahul Verma`);
    expect(a.isResume).toBe(false);
  });

  it("rejects a document with contact details but no resume sections", () => {
    const a = assess(`Meeting notes
Owner: ana@team.example
We discussed the Q3 roadmap and hiring plans.
Action items were assigned to each team lead.`);
    expect(a.isResume).toBe(false);
    expect(a.reason).toMatch(/sections/);
  });

  it("rejects a structured document without any contact details", () => {
    const a = assess(`Course Outline
Skills
Python, Statistics
Projects
Mini project on regression
Education
Week 1 - Week 12`);
    expect(a.isResume).toBe(false);
    expect(a.reason).toMatch(/contact/);
  });

  it("rejects long-form prose", () => {
    const para = "The history of the region is long and complex, shaped by trade, migration and the slow growth of its cities over many centuries. ".repeat(60);
    const a = assess(`On Cities\nauthor@mail.example\n${para}\nSkills\nWriting\nEducation\nBA History 2010 - 2013`);
    expect(a.isResume).toBe(false);
  });
});
