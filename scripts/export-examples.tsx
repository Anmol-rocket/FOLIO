/**
 * Renders the synthetic sample resume into every template as standalone,
 * offline-ready HTML files (fonts embedded) under docs/examples/.
 *   npm run examples
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { processResume } from "../src/lib/pipeline";
import { renderPortfolioHtml } from "../src/lib/render";
import { TEMPLATES } from "../src/templates";
import { AVATARS } from "../src/lib/avatars";

const root = process.cwd();
const out = path.join(root, "docs", "examples");
mkdirSync(out, { recursive: true });

async function main() {
const pdf = readFileSync(path.join(root, "public/samples/aarav-mehta-resume.pdf"));
const { profile } = await processResume(new Uint8Array(pdf), "aarav-mehta-resume.pdf", { allowLlm: false });

for (const t of TEMPLATES) {
  const inlineFonts = Object.fromEntries(
    t.fonts.map((f) => [f.file, `data:font/woff2;base64,${readFileSync(path.join(root, "public/fonts", f.file)).toString("base64")}`]),
  );
  const av = AVATARS.find((a) => a.id === t.avatar)!;
  const inlineAssets = { [av.file]: `data:image/webp;base64,${readFileSync(path.join(root, "public/avatars", av.file)).toString("base64")}` };
  const html = renderPortfolioHtml(profile, { template: t.id, accent: t.accents[0], hidden: [] }, { inlineFonts, inlineAssets });
  writeFileSync(path.join(out, `${t.id}.html`), html);
  console.log(`docs/examples/${t.id}.html  ${(html.length / 1024).toFixed(0)} KB`);
}
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
