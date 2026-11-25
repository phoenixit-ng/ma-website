import { GrowingCard } from "@/components/scenes/growing-card";
import { HeroRings } from "@/components/scenes/hero-rings";
import { Statement } from "@/components/scenes/statement";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/");

const CAMPUS = [
  { stem: "manna-campus-forecourt", label: "The campus" },
  { stem: "manna-lab-chemistry-wall", label: "The laboratories" },
  { stem: "manna-library-wide", label: "The library" },
];

export default function HomePage() {
  return (
    <>
      <HeroRings />
      <Statement />
      <GrowingCard items={CAMPUS} />
    </>
  );
}
