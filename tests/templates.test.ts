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

      it("shows its default illustrated portrait, a chosen one, or none", () => {
        const def = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: [] });
        expect(def).toContain(`/avatars/${t.avatar}.webp`);
        expect(def).toMatch(/<img[^>]+alt="Illustrated portrait of [^"]+"[^>]+width="\d+"[^>]+height="\d+"/);
        const chosen = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: [], avatar: "earbuds" });
        expect(chosen).toContain("/avatars/earbuds.webp");
        const none = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: [], avatar: "none" });
        expect(none).not.toContain("/avatars/");
      });

      it("inlines the portrait as a data URI for the exported website", () => {
        const html = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: [] }, { inlineAssets: { [`${t.avatar}.webp`]: "data:image/webp;base64,AAAA" } });
        expect(html).toContain('src="data:image/webp;base64,AAAA"');
        expect(html).not.toContain("/avatars/");
      });

      it("respects hidden sections", () => {
        const html = renderPortfolioHtml(full, { template: t.id, accent: t.accents[0], hidden: ["projects"] });
        expect(html).not.toContain(full.projects[0].bullets[0]);
      });
    });
  }
});

describe("share links keep the portrait choice", () => {
  it("round-trips avatar and rejects unknown ids", () => {
    expect(decodeShare(encodeShare(full, { template: "canvas", accent: "#0064e0", hidden: [], avatar: "lookup" }))?.settings.avatar).toBe("lookup");
    expect(decodeShare(encodeShare(full, { template: "canvas", accent: "#0064e0", hidden: [], avatar: "none" }))?.settings.avatar).toBe("none");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(decodeShare(encodeShare(full, { template: "canvas", accent: "#0064e0", hidden: [], avatar: "evil" as any }))?.settings.avatar).toBeUndefined();
  });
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
