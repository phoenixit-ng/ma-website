import { ApplyBand, Block } from "@/components/site/blocks";
import { Gallery } from "@/components/site/gallery";
import { PageBanner } from "@/components/site/page-banner";
import { photos } from "@/content/photos.generated";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/gallery");

export default function GalleryPage() {
  // The photo list is already in the order of a walk through the school.
  const stems = Object.keys(photos);

  return (
    <>
      <PageBanner
        lead="Photo"
        accent="gallery"
        intro="The grounds, classrooms, studios, sports courts and graduation days at Manna Academy. Select a photo to see it larger."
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
