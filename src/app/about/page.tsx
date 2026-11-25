import { ApplyBand, Block, Prose } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getAbout } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/about");

export default function AboutPage() {
  const about = getAbout();
  return (
    <>
      <PageBanner
        lead="About"
        accent="Manna Academy"
        intro={about.intro}
        trail={[{ name: "About", path: "/about" }]}
        photo="manna-campus-entrance-sign"
      />

      <Block>
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Prose title="Where the school came from" text={about.story} />
          <Reveal as="figure" className="rounded-3xl bg-tint p-[clamp(1.5rem,4vw,3rem)]">
            <blockquote className="font-display text-[clamp(1.35rem,1.1rem+1vw,1.9rem)] leading-[1.25] font-medium text-ink">
              “{about.welcome.quote}”
            </blockquote>
            <figcaption className="mt-6 text-ink-soft">
              <span className="block font-semibold text-ink">{about.welcome.name}</span>
              {about.welcome.role}
            </figcaption>
          </Reveal>
        </div>
      </Block>

      <Block tint>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 className="type-caps-sm text-ink">Our vision</h2>
            <p className="mt-5 font-display text-[clamp(1.3rem,1.1rem+0.9vw,1.8rem)] leading-[1.3] font-medium text-brand">
              {about.vision}
            </p>
          </Reveal>
          <Reveal order={1}>
            <h2 className="type-caps-sm text-ink">Our mission</h2>
            <p className="mt-5 font-display text-[clamp(1.3rem,1.1rem+0.9vw,1.8rem)] leading-[1.3] font-medium text-brand">
              {about.mission}
            </p>
          </Reveal>
        </div>
      </Block>

      <Block>
        <h2 className="type-caps text-ink">
          What <span className="text-brand">MANNA</span> stands for
        </h2>
        <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {about.values.map((value, index) => (
            <Reveal as="li" key={value.word} order={index}>
              <span aria-hidden className="font-display text-[4.5rem] leading-none font-extrabold text-gold">
                {value.letter}
              </span>
              <h3 className="type-title mt-3 text-ink">{value.word}</h3>
              <p className="mt-2 text-ink-soft">{value.text}</p>
            </Reveal>
          ))}
        </ol>
      </Block>

      <Block tint>
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow">
            <Photo stem="manna-campus-gate-crest" sizes="(min-width: 1024px) 40vw, 92vw" className="aspect-[4/3]" />
          </Reveal>
          <Prose
            title="What we want every pupil to leave with"
            text={["High marks matter to us. So does the kind of person who earns them. By the time pupils leave, we want each of them to have:"]}
            list={about.aims}
          />
        </div>
      </Block>

      <ApplyBand title="Come and meet us." />
    </>
  );
}
