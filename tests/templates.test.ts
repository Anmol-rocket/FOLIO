import { describe, expect, it } from "vitest";
import demo from "@/lib/demo-profile.json";
import { renderPortfolioHtml } from "@/lib/render";
import { decodeShare, encodeShare } from "@/lib/share";
import { ProfileSchema, emptyProfile, TEMPLATE_IDS } from "@/lib/types";
import { TEMPLATES } from "@/templates";

const full = ProfileSchema.parse(demo);

describe("portfolio templates", () => {
  it("registers every template id exactly once", () => {
    expect(TEMPLATES.map((t) => t.id).sort()).toEqual([...TEMPLATE_IDS].sort());
  });

  for (const t of TEMPLATES) {
    describe(t.name, () => {
      it("renders a complete, script-free document with the resume content", () => {
        const html = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: [] });
        expect(html.startsWith("<!doctype html>")).toBe(true);
        expect(html).toContain(full.name);
        expect(html).toContain(full.experience[0].role);
        expect(html).toContain(full.projects[0].name);
        expect(html).not.toMatch(/<script/i);
        expect(html).toContain("@font-face");
      });

      it("renders an empty profile without crashing or inventing sections", () => {
        const html = renderPortfolioHtml(emptyProfile(), { template: t.id, accent: t.accents[0], hidden: [] });
        expect(html).not.toContain('id="experience"');
        expect(html).not.toContain('id="projects"');
        expect(html).not.toContain("undefined");
      });

      it("respects hidden sections", () => {
        const html = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: ["projects"] });
        expect(html).not.toContain(full.projects[0].bullets[0]);
      });
    });
  }
});

describe("share links", () => {
  it("round-trips a portfolio through the URL fragment", () => {
    const hash = encodeShare(full, { template: "studio", accent: "#ff4d00", hidden: ["extras"] });
    const back = decodeShare(hash);
    expect(back?.profile.name).toBe(full.name);
    expect(back?.settings).toEqual({ template: "studio", accent: "#ff4d00", hidden: ["extras"] });
  });

  it("rejects corrupted links", () => {
    expect(decodeShare("not-a-real-payload")).toBeNull();
  });
});
