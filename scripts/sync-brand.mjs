// Copies brand assets from the kit into this repo (photos come from build-photos.mjs).
// Run with `npm run sync` after the kit changes, then commit the result.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const kit = path.resolve(root, process.env.MANNA_KIT ?? "../manna-academy-brand");
if (!existsSync(kit)) {
  console.error(`Brand kit not found at ${kit}. Set MANNA_KIT to its path.`);
  process.exit(1);
}

const to = (...parts) => path.join(root, ...parts);
const from = (...parts) => path.join(kit, ...parts);
const copy = (src, dest) => {
  mkdirSync(path.dirname(dest), { recursive: true });
  cpSync(src, dest);
};
const lines = (text) => text.split(/\r?\n/);

// Tokens: keep the light theme only and drop the kit's font import (fonts are declared in globals.css).
const tokens = readFileSync(from("02-Colour-and-Tokens/css/manna-tokens.css"), "utf8");
const darkStart = tokens.indexOf("@media (prefers-color-scheme: dark)");
const light = lines(darkStart > 0 ? tokens.slice(0, darkStart) : tokens)
  .filter((line) => !line.startsWith("@import"))
  .join("\n");
mkdirSync(to("src/styles/brand"), { recursive: true });
writeFileSync(to("src/styles/brand/manna-tokens.css"), light.trimEnd() + "\n");

// Tailwind mapping of the tokens, without the dark variant.
const theme = readFileSync(from("02-Colour-and-Tokens/tailwind/manna-theme.css"), "utf8");
writeFileSync(
  to("src/styles/brand/manna-theme.css"),
  lines(theme)
    .filter((line) => !line.startsWith("@custom-variant dark"))
    .join("\n"),
);

for (const name of ["source-sans-3-var.woff2", "source-sans-3-italic-var.woff2"]) {
  copy(from("03-Typography/fonts/web", name), to("public/fonts", name));
}

for (const name of ["logo-desktop", "logo-tablet", "logo-mobile", "logo-footer"]) {
  copy(from(`01-Logo/responsive/${name}.svg`), to(`public/logos/${name}.svg`));
}
copy(
  from("01-Logo/svg/crest-simplified/manna-academy-crest-simplified-full-colour.svg"),
  to("public/logos/crest.svg"),
);
copy(from("01-Logo/svg/emblem/manna-academy-emblem-full-colour.svg"), to("public/logos/emblem.svg"));

for (const name of ["rings-gold", "rings-blue", "star-gold", "iso-lattice-blue"]) {
  copy(from(`06-Graphic-Elements/svg/${name}.svg`), to(`public/devices/${name}.svg`));
}

// Share images without a photo. The rest are built by build-photos.mjs.
for (const name of ["default", "news"]) {
  copy(from(`05-Digital-Assets/open-graph/og-${name}-1200x630.jpg`), to(`public/og/${name}.jpg`));
}

for (const name of ["favicon.ico", "icon.svg", "apple-icon.png"]) {
  copy(from(`04-Favicons-and-App-Icons/nextjs-app-router/${name}`), to(`src/app/${name}`));
}

console.log("Synced tokens, fonts, logos, devices, favicons and plain share images.");
