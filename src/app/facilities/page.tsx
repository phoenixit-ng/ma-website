import { ApplyBand, Block } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { getPhoto, Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getAlsoOnCampus, getFacilities } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/facilities");

export default function FacilitiesPage() {
  const facilities = getFacilities();
  return (
    <>
      <PageBanner
        lead="Facilities"
        accent="and campus"
        intro="Nursery, Primary and Secondary share one site in Sabo GRA, with laboratories, a library, sports courts and standby power so that lessons carry on when the mains supply does not."
        trail={[{ name: "Facilities", path: "/facilities" }]}
        photo="basketball-court"
      />

      {facilities.map((facility, index) => {
        // A small photo would blur at the large size, so a set without a large one is shown as a pair.
        const large = getPhoto(facility.photos[0]).width >= 800;
        const main = large ? facility.photos[0] : null;
        const others = large ? facility.photos.slice(1) : facility.photos;
        return (
          <Block key={facility.slug} id={facility.slug} tint={index % 2 === 1}>
            <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <Reveal className="lg:sticky lg:top-28">
                <h2 className="type-caps-sm text-ink">{facility.name}</h2>
                <p className="mt-4 max-w-[40ch] text-[1.125rem] leading-[1.65] text-ink-soft">{facility.summary}</p>
              </Reveal>
              <div className="grid gap-4 sm:grid-cols-2 lg:gap-6">
                {main ? (
                  <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow sm:col-span-2">
                    <Photo stem={main} sizes="(min-width: 1024px) 52vw, 92vw" className="aspect-[3/2]" />
                  </Reveal>
                ) : null}
                {others.slice(0, 2).map((stem, position) => (
                  <Reveal
                    key={stem}
                    kind="clip"
                    order={position + 1}
                    className={`overflow-hidden rounded-3xl shadow-md ${others.length === 1 ? "sm:col-span-2" : ""}`}
                  >
                    <Photo stem={stem} sizes="(min-width: 1024px) 26vw, 46vw" className="aspect-[4/3]" />
                  </Reveal>
                ))}
              </div>
            </div>
          </Block>
        );
      })}

      <Block>
        <h2 className="type-caps text-ink">
          Also <span className="text-brand">on campus</span>
        </h2>
        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {getAlsoOnCampus().map((item, index) => (
            <Reveal as="li" key={item} order={index % 3} className="border-b border-blue-200 py-4 text-[1.125rem] font-semibold text-ink">
              {item}
            </Reveal>
          ))}
        </ul>
      </Block>

      <ApplyBand title="See it in person." text="A member of staff will show you round the classrooms, laboratories and library." />
    </>
  );
}
