import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/");

export default function HomePage() {
  return (
    <section className="wrap flex min-h-[100dvh] flex-col justify-center pt-(--header-h)">
      <h1 className="type-hero">Expanding minds</h1>
    </section>
  );
}
