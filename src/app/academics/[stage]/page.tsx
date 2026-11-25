import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ApplyBand, Block, FaqList, Prose } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getStage, getStages } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ stage: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getStages().map((stage) => ({ stage: stage.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { stage } = await params;
  return getStage(stage) ? pageMetadata(`/academics/${stage}`) : {};
}

export default async function StagePage({ params }: Props) {
  const { stage: slug } = await params;
  const stage = getStage(slug);
  if (!stage) notFound();

  const all = getStages();
  const next = all[all.findIndex((entry) => entry.slug === stage.slug) + 1];
  const [first, ...rest] = stage.body;

  return (
    <>
      <PageBanner
        lead={stage.heading[0]}
        accent={stage.heading[1]}
        intro={stage.summary}
        trail={[
          { name: "Academics", path: "/academics" },
          { name: stage.name, path: `/academics/${stage.slug}` },
        ]}
        photo={stage.photo}
        shape="cube"
      />

      <Block>
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <Prose title={first.title} text={first.text} list={first.list} />
          {stage.day ? (
            <Reveal as="aside" className="self-start rounded-3xl bg-tint p-8">
              <h2 className="type-title text-ink">The school day</h2>
              <p className="mt-3 text-[1.0625rem] text-ink-soft">{stage.day}</p>
              <p className="mt-3 text-[1.0625rem] text-ink-soft">Lessons run Monday to Friday during term.</p>
            </Reveal>
          ) : null}
        </div>
      </Block>

      {rest.map((section, index) => {
        const photo = stage.photos[index + 1];
        return (
          <Block key={section.title} tint={index % 2 === 0}>
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <Prose title={section.title} text={section.text} list={section.list} className={index % 2 ? "lg:order-2" : ""} />
              {photo ? (
                <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow">
                  <Photo stem={photo} sizes="(min-width: 1024px) 44vw, 92vw" className="aspect-[4/3]" />
                </Reveal>
              ) : null}
            </div>
          </Block>
        );
      })}

      <Block>
        <FaqList title={`${stage.name}: questions parents ask`} items={stage.faq} />
      </Block>

      {next ? (
        <Block tint>
          <Link href={`/academics/${next.slug}`} className="group/next flex flex-wrap items-end justify-between gap-6">
            <span>
              <span className="block text-[0.9375rem] font-semibold text-brand">What comes next</span>
              <span className="type-caps mt-2 block text-ink group-hover/next:text-brand">{next.name}</span>
            </span>
            <ArrowRightIcon
              aria-hidden
              size={56}
              weight="bold"
              className="text-brand transition-transform duration-300 ease-soft group-hover/next:translate-x-2"
            />
          </Link>
        </Block>
      ) : null}

      <ApplyBand title={`Apply for a ${stage.name} place.`} />
    </>
  );
}
