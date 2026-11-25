import type { PageMeta } from "@/lib/content/types";
import { stages } from "./stages";

// One entry per route. `published: false` keeps a page out of the build's navigation and sitemap
// until the school supplies its content. `index: false` keeps it out of search engines.
export const pages: PageMeta[] = [
  {
    path: "/",
    title: "Manna Academy, Kaduna: Nigerian-British school in Sabo GRA",
    description:
      "Manna Academy is a private Nigerian-British curriculum school in Sabo GRA, Kaduna. Prep-class, Nursery, Primary and Secondary on one campus. Book a visit.",
    published: true,
    index: true,
    photos: ["manna-campus-dusk-garden", "manna-lab-benches", "manna-library-wide", "manna-campus-forecourt"],
  },
  {
    path: "/about",
    title: "About Manna Academy",
    description:
      "The story, vision, mission and values of Manna Academy, a Nigerian-British curriculum school in Sabo GRA, Kaduna.",
    published: true,
    index: true,
    photos: ["manna-campus-entrance-sign", "manna-campus-gate-crest"],
  },
  {
    path: "/academics",
    title: "Academics: Prep-class to SS 3",
    description:
      "How children learn at Manna Academy, Kaduna, from Prep-class and Nursery through Primary to Junior and Senior Secondary, on a Nigerian-British curriculum.",
    published: true,
    index: true,
    photos: stages.map((stage) => stage.photo),
  },
  ...stages.map((stage) => ({
    path: `/academics/${stage.slug}`,
    title: stage.seoTitle,
    description: stage.seoDescription,
    published: true,
    index: true,
    photos: stage.photos,
  })),
  {
    path: "/academics/calendar",
    title: "Academic calendar",
    description: "Term dates and key events for the current session at Manna Academy, Kaduna.",
    published: false,
    index: true,
  },
  {
    path: "/school-life",
    title: "School life: clubs, sport and events",
    description:
      "Robotics, practical science, sport, music and the events that fill the year at Manna Academy, Kaduna.",
    published: true,
    index: true,
    photos: ["manna-model-scissor-lift", "manna-lab-demo-hands", "manna-model-car"],
  },
  {
    path: "/facilities",
    title: "Facilities: laboratories, library and campus",
    description:
      "Science laboratories, a library and e-library, classrooms, a sick bay and sports courts at Manna Academy in Sabo GRA, Kaduna.",
    published: true,
    index: true,
    photos: ["manna-lab-benches", "manna-library-wide", "manna-classroom-early-years", "manna-sick-bay", "manna-campus-forecourt"],
  },
  {
    path: "/gallery",
    title: "Gallery: photographs of the campus",
    description: "Photographs of the Manna Academy campus in Kaduna: the buildings, classrooms, laboratories and library.",
    published: true,
    index: true,
  },
  {
    path: "/admissions",
    title: "Admissions: how to apply",
    description:
      "How to apply for a place at Manna Academy, Kaduna: visit the school, register, sit a placement assessment and agree a start date. Apply online.",
    published: true,
    index: true,
    photos: ["manna-campus-entrance-sign"],
  },
  {
    path: "/news",
    title: "News and announcements",
    description: "News, blog posts and announcements from Manna Academy, Kaduna.",
    published: true,
    index: true,
  },
  {
    path: "/events",
    title: "Events",
    description: "Upcoming events at Manna Academy, Kaduna.",
    published: true,
    index: true,
  },
  {
    path: "/parents",
    title: "Parents: portal, school day and results",
    description:
      "Information for Manna Academy parents: the parent portal, school hours, attendance and how to check results.",
    published: true,
    index: true,
  },
  {
    path: "/contact",
    title: "Contact and visits",
    description:
      "Call, email or visit Manna Academy at Plot C2A Hakimi Road, off Kachia Road, Sabo GRA, Kaduna. Book a visit or send an enquiry.",
    published: true,
    index: true,
    photos: ["manna-campus-gate-crest"],
  },
  {
    path: "/privacy",
    title: "Privacy notice",
    description: "How Manna Academy handles personal information.",
    published: false,
    index: true,
  },
  {
    path: "/results",
    title: "Check results",
    description: "Check your child's results.",
    published: false,
    index: false,
  },
];
