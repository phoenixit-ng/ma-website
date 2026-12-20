import { LazyForm } from "@/components/forms/lazy-form";
import { ContactCard } from "@/components/scenes/contact-card";
import { Block } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getSite } from "@/lib/content";
import { mapLinks, telHref } from "@/lib/links";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  const site = getSite();
  return (
    <>
      <PageBanner
        lead="Contact"
        accent="and visits"
        intro="Call, write or come to the school. The office is glad to answer questions about places, classes and fees."
        trail={[{ name: "Contact", path: "/contact" }]}
      />

      <Block className="pt-0">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h2 className="type-title text-ink">Find us</h2>
              <address className="mt-3 text-[1.125rem] leading-[1.6] text-ink-soft not-italic">
                {site.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button href={mapLinks.directions} variant="brand" arrow>
                  Get directions
                </Button>
                <Button href={mapLinks.google} variant="ghost">
                  Open in Google Maps
                </Button>
              </div>
            </div>
            <div>
              <h2 className="type-title text-ink">Call or write</h2>
              <ul className="mt-3 flex flex-col gap-1">
                {site.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={telHref(phone)}
                      className="font-display text-[1.5rem] font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
                    >
                      {phone}
                    </a>
                  </li>
                ))}
              </ul>
              <a href={`mailto:${site.email}`} className="mt-2 inline-block font-semibold break-all text-brand underline-offset-4 hover:underline">
                {site.email}
              </a>
            </div>
          </div>
          <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow">
            <Photo stem="campus-building-walkway" sizes="(min-width: 1024px) 44vw, 92vw" priority className="aspect-[4/3]" />
          </Reveal>
        </div>
      </Block>

      <ContactCard id="visit" lead="Book a visit." accent="See the school for yourself." />

      <Block id="enquiry" tint className="scroll-mt-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="type-caps-sm text-ink">Send an enquiry</h2>
            <p className="mt-5 max-w-[40ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              Tell us what you need and the right person at the school will reply.
            </p>
          </div>
          <LazyForm kind="enquiry" />
        </div>
      </Block>
    </>
  );
}
