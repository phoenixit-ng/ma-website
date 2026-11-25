import { ApplicationForm } from "@/components/forms/application-form";
import { Block, FaqList } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Reveal } from "@/components/motion/reveal";
import { getAdmissions, getFaq, getSite } from "@/lib/content";
import { telHref } from "@/lib/links";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/admissions");

export default function AdmissionsPage() {
  const admissions = getAdmissions();
  const site = getSite();
  return (
    <>
      <PageBanner
        lead="Admissions"
        accent="How to apply"
        intro={admissions.intro}
        trail={[{ name: "Admissions", path: "/admissions" }]}
        photo="manna-campus-entrance-sign"
      />

      <Block>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="type-caps-sm text-ink">From first visit to first day</h2>
            <p className="mt-5 max-w-[40ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              Every pupil joins through the same seven steps, whichever class they are entering.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="#apply" size="lg" arrow>
                Apply now
              </Button>
              <Button href="/contact#visit" size="lg" variant="ghost">
                Book a visit
              </Button>
            </div>
          </div>
          <ol className="border-t border-blue-200">
            {admissions.steps.map((step, index) => (
              <Reveal as="li" key={step.title} order={index % 4} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-blue-200 py-6">
                <span aria-hidden className="font-display text-[1.75rem] leading-none font-extrabold text-gold">
                  {index + 1}
                </span>
                <div>
                  <h3 className="type-title text-ink">{step.title}</h3>
                  <p className="mt-1.5 max-w-[52ch] text-ink-soft">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </Block>

      <Block tint>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 className="type-caps-sm text-ink">How a class is decided</h2>
            <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              We place each child where they will learn best. Three things decide it.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {admissions.basis.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[1.125rem] font-semibold text-ink">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal order={1}>
            <h2 className="type-caps-sm text-ink">Fees</h2>
            <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              Fees differ by class. The school office will give you the current schedule and the admission form fee when you
              call or visit.
            </p>
            <ul className="mt-6 flex flex-col gap-1.5">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="text-[1.125rem] font-semibold text-brand underline-offset-4 hover:underline">
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Block>

      <section id="apply" data-shape="sphere" data-cx="0.5" data-cy="0.5" data-scale="1.5" className="relative scroll-mt-24 py-[clamp(3.5rem,8vw,7rem)]">
        <div className="wrap">
          <Panel className="mx-auto max-w-4xl p-[clamp(1.5rem,5vw,4rem)]">
            <h2 className="font-display text-[clamp(2rem,1.3rem+2.9vw,3.5rem)] leading-[1.04] font-bold text-ink">
              Apply <span className="text-brand">online</span>
            </h2>
            <p className="type-lead mt-4 mb-10 max-w-[52ch]">
              Four short steps. The school office will call you once your application arrives.
            </p>
            <ApplicationForm />
          </Panel>
        </div>
      </section>

      <Block tint>
        <FaqList items={getFaq("admissions")} />
      </Block>
    </>
  );
}
