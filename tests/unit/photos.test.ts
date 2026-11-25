import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { photos } from "@/content/photos.generated";

const manifest: { file: string; public_use: string }[] = JSON.parse(
  readFileSync(
    path.resolve(__dirname, "../../../manna-academy-brand/00-Source-Material/photography/selects/manifest.json"),
    "utf8",
  ),
);

describe("photos", () => {
  it("holds the 24 cleared photos", () => {
    expect(Object.keys(photos)).toHaveLength(24);
  });

  it("gives every photo alt text", () => {
    for (const photo of Object.values(photos)) expect(photo.alt.length).toBeGreaterThan(0);
  });

  it("contains nothing that is not cleared for public use", () => {
    const blocked = manifest
      .filter((entry) => !entry.public_use.startsWith("cleared"))
      .map((entry) => path.basename(entry.file, ".jpg"));
    for (const stem of blocked) expect(photos[stem]).toBeUndefined();
  });
});
