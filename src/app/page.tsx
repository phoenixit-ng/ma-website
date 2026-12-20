import { AdmissionSteps } from "@/components/scenes/admission-steps";
import { ContactCard } from "@/components/scenes/contact-card";
import { GrowingCard } from "@/components/scenes/growing-card";
import { HeroRings } from "@/components/scenes/hero-rings";
import { LatestNews } from "@/components/scenes/latest-news";
import { PhotoRail } from "@/components/scenes/photo-rail";
import { StageCube } from "@/components/scenes/stage-cube";
import { Statement } from "@/components/scenes/statement";
import { getAdmissions, getStages } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/");

const CAMPUS = [
  { stem: "campus-building-walkway", label: "The campus" },
  { stem: "computer-room", label: "The computer room" },
  { stem: "basketball-court", label: "The sports courts" },
];

const INSIDE = [
  { stem: "campus-entrance-garden", title: "Front garden", note: "Lawn, benches and flags at the entrance" },
  { stem: "early-years-room", title: "Early years", note: "Play houses, soft mats and small chairs" },
  { stem: "fashion-studio", title: "Fashion studio", note: "Sewing machines and a long cutting table" },
  { stem: "art-studio", title: "Art studio", note: "Easels set out for painting" },
  { stem: "playground-slide", title: "Playground", note: "Slides, swings and trampolines in the shade" },
  { stem: "school-bus", title: "School bus", note: "Parked under the covered bays" },
  { stem: "graduation-caps", title: "Graduation day", note: "Caps in the air at the end of the year" },
];

export default function HomePage() {
  const stages = getStages().map(({ slug, name, heading, summary, photo, years }) => ({ slug, name, heading, summary, photo, years }));
  return (
    <>
      <HeroRings />
      <Statement />
      <GrowingCard items={CAMPUS} />
      <StageCube stages={stages} />
      <PhotoRail items={INSIDE} />
      <AdmissionSteps steps={getAdmissions().summary} />
      <LatestNews />
      <ContactCard />
    </>
  );
}
