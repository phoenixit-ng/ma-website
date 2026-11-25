import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/");

export default function HomePage() {
  return (
    <section data-shape="rings" data-cx="0.72" data-cy="0.52" data-scale="1" className="wrap flex min-h-[100dvh] flex-col justify-center pt-(--header-h)">
      <h1 className="type-hero">Expanding minds</h1>
    </section>
  );
}
