import { LazyForm } from "@/components/forms/lazy-form";
import { Panel } from "@/components/ui/panel";
import { Reveal } from "@/components/motion/reveal";
import { getSite } from "@/lib/content";
import { telHref } from "@/lib/links";

type ContactCardProps = { id?: string; lead?: string; accent?: string; text?: string };

/** The closing card: the school's phone numbers and email beside the visit request form. */
export function ContactCard({
  id,
  lead = "Thinking about Manna?",
  accent = "Come and see it.",
  text = "Tell us a little about your child and the school office will call you to arrange a visit.",
}: ContactCardProps) {
  const site = getSite();
  return (
    <section id={id} data-scene="contact" data-shape="sphere" data-cx="0.5" data-cy="0.55" data-scale="1.6" className="relative py-28">
      <div className="wrap">
        <Reveal>
          <Panel className="grid gap-12 p-[clamp(1.5rem,5vw,4rem)] lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="font-display text-[clamp(2rem,1.3rem+2.9vw,3.75rem)] leading-[1.04] font-bold text-ink">
                {lead} <span className="block text-brand">{accent}</span>
              </h2>
              <p className="type-lead mt-5 max-w-[34ch]">{text}</p>
              <ul className="mt-9 flex flex-col gap-1">
                {site.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={telHref(phone)}
                      className="font-display text-[clamp(1.3rem,1.1rem+0.8vw,1.75rem)] font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
                    >
                      {phone}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${site.email}`}
                className="mt-3 inline-block font-semibold break-all text-brand underline-offset-4 hover:underline"
              >
                {site.email}
              </a>
            </div>
            <LazyForm kind="visit" />
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}
