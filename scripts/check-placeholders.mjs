// Stops a production build when a published page still holds a [bracketed placeholder].
//
//   node scripts/check-placeholders.mjs                  scans src/content (the build runs this)
//   node scripts/check-placeholders.mjs --dir some/folder scans that folder instead
//   node scripts/check-placeholders.mjs --fixture f.json  checks a list of { path, published, text[] }
//
// Content for pages that are not published yet lives in src/content/unpublished/ and is skipped.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];

const fixtureAt = process.argv.indexOf("--fixture");
if (fixtureAt > -1) {
  const pages = JSON.parse(readFileSync(process.argv[fixtureAt + 1], "utf8"));
  for (const page of pages) {
    if (!page.published) continue;
    for (const text of page.text) {
      if (/\[[^\]]+\]/.test(text)) problems.push(`${page.path}: ${text}`);
    }
  }
} else {
  // In source files an opening bracket followed by a letter, with no quotes before the closing
  // bracket, is a placeholder such as [Founded year]. Arrays of strings start with a quote.
  const placeholder = /\[[A-Za-z][^\]"`\n]*\]/g;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) {
        if (name !== "unpublished") walk(full);
      } else if (/\.(ts|json)$/.test(name) && !name.endsWith(".generated.ts")) {
        readFileSync(full, "utf8")
          .split(/\r?\n/)
          .forEach((line, index) => {
            if (line.trimStart().startsWith("//")) return;
            for (const match of line.match(placeholder) ?? []) {
              problems.push(`${path.relative(root, full)}:${index + 1}: ${match}`);
            }
          });
      }
    }
  };
  const dirAt = process.argv.indexOf("--dir");
  walk(dirAt > -1 ? process.argv[dirAt + 1] : path.join(root, "src", "content"));
}

if (problems.length) {
  console.error("Placeholders found in published content:\n" + problems.map((line) => "  " + line).join("\n"));
  console.error("Supply the fact, or move the content to src/content/unpublished/.");
  process.exit(1);
}
