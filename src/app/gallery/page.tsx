import { ApplyBand, Block } from "@/components/site/blocks";
import { Gallery } from "@/components/site/gallery";
import { PageBanner } from "@/components/site/page-banner";
import { photos } from "@/content/photos.generated";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/gallery");

// Exterior first, then rooms, then learning, so the wall reads like a walk through the school.
const ORDER = ["exterior", "classroom", "science", "library", "learning", "facilities"];

export default function GalleryPage() {
  const stems = Object.values(photos)
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || a.stem.localeCompare(b.stem))
    .map((photo) => photo.stem);

  return (
    <>
      <PageBanner
        lead="Photo"
        accent="gallery"
        intro="The buildings, classrooms, laboratories and library at Manna Academy. Select a photo to see it larger."
        trail={[{ name: "Gallery", path: "/gallery" }]}
        shape="sphere"
      />
      <Block className="pt-0">
        <Gallery stems={stems} />
      </Block>
      <ApplyBand title="Photographs only show so much." text="Come and walk round the school with us." />
    </>
  );
}
