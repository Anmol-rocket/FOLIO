/**
 * Debug helper: parse a resume PDF from the command line and print the JSON.
 *   npm run parse -- path/to/resume.pdf
 */
import { readFileSync } from "node:fs";
import { processResume } from "../src/lib/pipeline";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run parse -- <resume.pdf>");
  process.exit(1);
}
processResume(new Uint8Array(readFileSync(file)), file.split("/").pop() ?? file, { allowLlm: !process.argv.includes("--rules") })
  .then((r) => console.log(JSON.stringify(r, null, 2)))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
