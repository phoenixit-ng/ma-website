import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ApplyBand, Block, FaqList, Prose } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getFaq, getStages } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/academics");

export default function AcademicsPage() {
  const stages = getStages();
  const curriculumFaq = getFaq("admissions").filter((entry) => entry.q.includes("curriculum"));
  return (
    <>
      <PageBanner
        lead="Academics"
        accent="Prep-class to SS 3"
        intro="One school for the whole of a child's education in Kaduna. Each stage builds on the last, so nothing has to be learned twice and nobody starts again among strangers."
        trail={[{ name: "Academics", path: "/academics" }]}
        photo="manna-lab-chemistry-wall"
        shape="cube"
      />

      <Block>
        <Prose
          title="A Nigerian-British curriculum"
          text={[
            "Pupils follow the Nigerian curriculum alongside the Cambridge Primary and Lower Secondary curricula. In the early years, teachers use Montessori methods and the Jolly Phonics programme. Senior students are prepared for WAEC and NECO examinations.",
            "Teaching is practical wherever it can be. Children learn best from doing things themselves, so lessons move to the laboratory, the library and the computer hall as often as the subject allows.",
          ]}
        />
      </Block>

      <Block tint>
        <h2 className="type-caps text-ink">
          The four <span className="text-brand">stages</span>
        </h2>
        <ul className="mt-12 flex flex-col gap-16">
          {stages.map((stage, index) => (
            <li key={stage.slug} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <Reveal kind="clip" className={`overflow-hidden rounded-3xl shadow-glow ${index % 2 ? "lg:order-2" : ""}`}>
                <Photo stem={stage.photo} sizes="(min-width: 1024px) 44vw, 92vw" className="aspect-[4/3]" />
              </Reveal>
              <Reveal>
                <p className="text-[0.9375rem] font-semibold text-brand">{stage.years}</p>
                <h3 className="type-caps-sm mt-2 text-ink">{stage.name}</h3>
                <p className="type-lead mt-4 max-w-[40ch]">{stage.summary}</p>
                {stage.day ? <p className="mt-3 text-ink-soft">{stage.day}</p> : null}
                <Link
                  href={`/academics/${stage.slug}`}
                  className="group/link mt-6 inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline"
                >
                  Explore {stage.name}
                  <ArrowRightIcon aria-hidden weight="bold" className="transition-transform duration-200 ease-soft group-hover/link:translate-x-1" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Block>

      {curriculumFaq.length ? (
        <Block>
          <FaqList title="About the curriculum" items={curriculumFaq} />
        </Block>
      ) : null}

      <ApplyBand />
    </>
  );
}
