import type { Site } from "@/lib/content/types";

// Values copied from the brand kit (14-Source-Files/build-scripts/brand.py), which takes them
// from the school's September 2025 letterhead. Change them there first, then here.
export const site: Site = {
  name: "Manna Academy",
  place: "Kaduna",
  motto: "Expanding minds",
  curriculum: "Nigerian-British curriculum",
  sections: "Prep-class, Nursery, Basic 1-9 and SS 1-3",
  addressLines: ["Plot C2A Hakimi Road, off Kachia Road", "Sabo GRA, Kaduna, Nigeria"],
  phones: ["0802 271 4004", "0912 904 0404", "0809 044 4402"],
  email: "info@mannaacademy.sch.ng",
  portalUrl: "https://portal.mannaacademy.sch.ng/site/login",
  geo: { lat: 10.44900227, lng: 7.46425266 },
};

export type NavLink = { label: string; href: string };

export const mainNav: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "School life", href: "/school-life" },
  { label: "Admissions", href: "/admissions" },
  { label: "News", href: "/news" },
  { label: "Parents", href: "/parents" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "The school",
    links: [
      { label: "About", href: "/about" },
      { label: "Academics", href: "/academics" },
      { label: "School life", href: "/school-life" },
      { label: "Facilities", href: "/facilities" },
      { label: "Gallery", href: "/gallery" },
    ],
  },
  {
    title: "Academics",
    links: [
      { label: "Prep-class and Nursery", href: "/academics/prep-class-and-nursery" },
      { label: "Primary", href: "/academics/primary" },
      { label: "Junior secondary", href: "/academics/junior-secondary" },
      { label: "Senior secondary", href: "/academics/senior-secondary" },
    ],
  },
  {
    title: "Families",
    links: [
      { label: "Admissions", href: "/admissions" },
      { label: "Parents", href: "/parents" },
      { label: "News", href: "/news" },
      { label: "Events", href: "/events" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
