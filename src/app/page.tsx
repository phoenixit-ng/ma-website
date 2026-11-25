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
  { stem: "manna-campus-forecourt", label: "The campus" },
  { stem: "manna-lab-chemistry-wall", label: "The laboratories" },
  { stem: "manna-library-wide", label: "The library" },
];

const INSIDE = [
  { stem: "manna-campus-entrance-sign", title: "Main entrance", note: "Hakimi Road, Sabo GRA" },
  { stem: "manna-lab-benches", title: "Science laboratory", note: "Benches set up for practical work" },
  { stem: "manna-library-shelves", title: "Library", note: "Shelves, desks and quiet corners" },
  { stem: "manna-classroom-early-years", title: "Early years", note: "Bright rooms for the youngest classes" },
  { stem: "manna-model-scissor-lift", title: "Student projects", note: "A hydraulic lift designed and built by pupils" },
  { stem: "manna-campus-front-buses", title: "School buses", note: "Waiting at the front of the main building" },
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
