import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <section data-shape="star" data-cx="0.8" data-cy="0.45" data-scale="0.9" className="relative flex min-h-[80dvh] items-center pt-(--header-h)">
      <div className="wrap">
        <SectionHeading as="h1" lead="We could not" accent="find that page" />
        <p className="type-lead mt-6 max-w-[44ch]">
          The page may have moved when the website was rebuilt. The links below will get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/" size="lg">
            Go to the home page
          </Button>
          <Button href="/contact" size="lg" variant="ghost">
            Contact the school
          </Button>
        </div>
      </div>
    </section>
  );
}
