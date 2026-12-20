import { describe, expect, it } from "vitest";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { photos } from "@/content/photos.generated";
import { pages } from "@/content/pages";
import { facilities, schoolLife } from "@/content/school";
import { stages } from "@/content/stages";
import { photoList, pupilConsent, pupilPhotos } from "../../scripts/photo-list.mjs";

const publicDir = path.resolve(__dirname, "../../public");
const all = Object.values(photos);

describe("photos", () => {
  it("holds the photos in the list, in the same order", () => {
    const expected = pupilConsent ? [...photoList, ...pupilPhotos] : photoList;
    expect(Object.keys(photos)).toEqual(expected.map((photo) => photo.stem));
  });

  it("gives every photo its own alt text", () => {
    for (const photo of all) expect(photo.alt.length).toBeGreaterThan(0);
    expect(new Set(all.map((photo) => photo.alt)).size).toBe(all.length);
  });

  it("serves WebP files that exist, and nothing else is left in the folder", () => {
    const used = all.flatMap((photo) => [photo.src, photo.webp800, photo.webp400]).filter((url) => url !== undefined);
    for (const url of used) {
      expect(url).toMatch(/\.webp$/);
      expect(existsSync(path.join(publicDir, url))).toBe(true);
    }
    expect(readdirSync(path.join(publicDir, "photos")).sort()).toEqual(used.map((url) => path.basename(url)).sort());
  });

  it("keeps photos of pupils out until consent is confirmed", () => {
    if (!pupilConsent) for (const { stem } of pupilPhotos) expect(photos[stem]).toBeUndefined();
  });

  it("has every photo the content asks for", () => {
    const wanted = [
      ...pages.flatMap((page) => page.photos ?? []),
      ...facilities.flatMap((facility) => facility.photos),
      ...schoolLife.strands.map((strand) => strand.photo),
      ...stages.flatMap((stage) => [stage.photo, ...stage.photos]),
    ];
    for (const stem of wanted) expect(photos[stem], stem).toBeDefined();
  });
});
