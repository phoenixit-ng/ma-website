import type { Facility, Faq } from "@/lib/content/types";

// Draft copy. Facts come from the school's letterhead and the old website's own pages
// (docs/source/old-site-pages.txt). Items the school must confirm are in docs/content-to-confirm.md.

export const about = {
  intro:
    "Manna Academy is a Nigerian-British curriculum school in Sabo GRA, Kaduna. Prep-class, Nursery, Primary and Secondary share one campus, so a child can start here at the very beginning and stay until the final examinations.",
  story: [
    "The school grew out of Micro Manna Limited, an ICT company in Kaduna that spent years teaching young people to use computers through the Chima and Precious Foundation. Former students kept coming back with good news, and the founders wanted to reach more children than a training room could hold.",
    "That is why technology runs through the school today, from the computer hall to robotics sessions and student-built projects.",
  ],
  vision:
    "To create learner-centred teaching that lets children blossom in a lively academic setting where they feel at home.",
  mission:
    "To expand the minds of young people through quality education and exposure, in an environment that encourages technological invention.",
  values: [
    { letter: "M", word: "Motivated", text: "Pupils are given work that interests and stretches them." },
    { letter: "A", word: "Affectionate", text: "Every child should feel safe, happy, valued and proud to belong." },
    { letter: "N", word: "Neat", text: "Care for yourself, your work and the place you share with others." },
    { letter: "N", word: "Nurturing", text: "Staff teach each child in the way that suits how they learn." },
    { letter: "A", word: "Advancement", text: "Each pupil is helped to reach their full potential, in class and beyond it." },
  ],
  welcome: {
    name: "Mrs Precious Nnaedozie",
    role: "Proprietress",
    // Verbatim from the proprietress's welcome note on the old website.
    quote: "Manna Academy is a safe and conducive environment for children to develop mentally, physically and socially.",
  },
  aims: [
    "Confidence in themselves and in their own judgement.",
    "The independence to manage their own learning.",
    "Self-discipline, and a clear sense of right and wrong.",
    "Respect for their community, the environment and the wider world.",
    "The resilience to adapt as the world around them changes.",
  ],
};

export const facilities: Facility[] = [
  {
    slug: "campus",
    name: "Campus and gardens",
    summary: "The main building on Hakimi Road, with lawns, flower beds and benches around it and covered bays for the school bus.",
    photos: ["campus-building-walkway", "campus-flower-bed", "school-bus"],
  },
  {
    slug: "early-years",
    name: "Early years and playground",
    summary: "Play houses, soft mats and small chairs indoors. Outside, slides, swings and trampolines under a shade canopy.",
    photos: ["early-years-room", "playground-slide", "playground-climbing-frame"],
  },
  {
    slug: "classrooms",
    name: "Classrooms",
    summary: "Bright rooms with a whiteboard and projector, and a business classroom and a drawing room for specialist lessons.",
    photos: ["classroom-rows", "business-classroom", "drawing-room"],
  },
  {
    slug: "computers",
    name: "Computer rooms",
    summary: "Desktop computers along the walls, with murals of a circuit board and a giant keyboard above them.",
    photos: ["computer-room", "keyboard-wall", "computer-room-side"],
  },
  {
    slug: "trades",
    name: "Trade and skills rooms",
    summary: "Rooms fitted out for fashion, cooking, haircraft and footwear, so that pupils learn with the real tools.",
    photos: ["fashion-studio", "culinary-room", "footwear-workshop"],
  },
  {
    slug: "arts",
    name: "Art and photography studios",
    summary: "Easels and craft displays in the art studio, and a photography studio with lights and backdrops.",
    photos: ["art-studio", "photography-studio", "craft-model-house"],
  },
  {
    slug: "music",
    name: "Music room",
    summary: "Keyboards, guitars and a drum kit for lessons and the music club.",
    photos: ["music-keyboards", "music-drums"],
  },
  {
    slug: "sport",
    name: "Sports courts",
    summary: "A marked basketball court with a covered stand, and a second court for volleyball and badminton.",
    photos: ["basketball-court", "volleyball-court", "grandstand"],
  },
  {
    slug: "assembly-hall",
    name: "Assembly hall",
    summary: "A high, light hall with a stepped stage.",
    photos: ["assembly-hall"],
  },
];

/** On campus but not in the school's current photographs. */
export const alsoOnCampus = [
  "Science laboratories",
  "Library and e-library",
  "Sick bay",
  "Computer and conference hall",
  "Nursery computer room",
  "Multipurpose hall",
  "Dining hall",
  "Football pitch",
  "Parents' waiting area",
  "Standby power: solar, inverter and generator",
];

export const schoolLife = {
  intro:
    "Lessons are only part of the week. Pupils build things, play sport, make music and take the stage, and those are often the days they remember.",
  strands: [
    {
      title: "Robotics and making",
      text: "Pupils learn to build and program with robotics tools, then design models of their own. Past projects include a hydraulic lift and a model car.",
      photo: "workshop-tools",
    },
    {
      title: "Trade skills",
      text: "Fashion, cooking, haircraft and footwear each have a room of their own, with the machines and tools set out for practical lessons.",
      photo: "fashion-studio",
    },
    {
      title: "Enterprise",
      text: "Pupils learn to set goals, handle money sensibly and solve problems for themselves.",
      photo: "business-classroom",
    },
  ],
  sports: ["Football", "Basketball", "Volleyball", "Handball", "Tennis", "Badminton"],
  clubs: ["Robotics", "Music and drumming", "Art and painting", "Dance", "Gardening"],
  yearEvents: [
    "Inter-house sports",
    "Cultural day",
    "Country day",
    "Career awareness day",
    "Children's Day march",
    "Games and fun day",
    "Christmas carol service",
    "Graduation, speech and prize-giving day",
  ],
};

export const admissions = {
  intro:
    "Parents can apply for a place in Prep-class, Nursery, Primary or Secondary. Start with a visit: it is the quickest way to see whether Manna Academy suits your child.",
  basis: ["Your child's age", "A placement test", "An interview"],
  steps: [
    { title: "Visit the school", text: "Tour the classrooms, laboratories and library with a member of staff." },
    {
      title: "Register your interest",
      text: "Complete the application and pay the admission form fee. The school office will tell you the amount.",
    },
    { title: "Bring your documents", text: "We ask for reports from your child's previous school, along with the other documents the office lists for you." },
    { title: "Placement assessment", text: "Your child returns for an assessment, depending on the class they are joining." },
    { title: "Hear from us", text: "We tell you whether a place has been offered." },
    { title: "Receive your invoice", text: "The school bursar sends an invoice, and a receipt once it is paid." },
    { title: "Agree a start date", text: "You and the school settle the day your child begins." },
  ],
  /** Four-step summary for the home page. */
  summary: [
    { title: "Visit", text: "Tour the school with your child and see the classrooms, laboratories and library." },
    { title: "Register", text: "Complete the application and bring reports from your child's previous school." },
    { title: "Assessment", text: "Your child sits a placement assessment for the class they are joining." },
    { title: "Start", text: "We confirm the place, and you agree a start date with the school." },
  ],
  classes: [
    "Prep-class",
    "Nursery",
    "Basic 1",
    "Basic 2",
    "Basic 3",
    "Basic 4",
    "Basic 5",
    "Basic 6",
    "Basic 7 (JSS 1)",
    "Basic 8 (JSS 2)",
    "Basic 9 (JSS 3)",
    "SS 1",
    "SS 2",
    "SS 3",
  ],
};

export const schoolDay = [
  { section: "Nursery", hours: "7.30 am to 1.30 pm" },
  { section: "Primary", hours: "7.30 am to 2.00 pm" },
  { section: "Secondary", hours: "7.30 am to 2.30 pm" },
];

export const parentNotes = [
  {
    title: "Arriving on time",
    text: "Please make sure your child attends every day and arrives before lessons begin. Late arrivals are recorded in the register.",
  },
  {
    title: "Appointments",
    text: "If your child has an appointment during school hours, tell the class teacher in writing beforehand and report to the school office when you collect or return your child.",
  },
  {
    title: "Holidays",
    text: "Please do not take children out of school for holidays during term. It disrupts their learning more than most families expect.",
  },
  {
    title: "Reading at home",
    text: "Read with your child each week and sign the reading log. The communication book lets you and the teacher follow your child's progress together.",
  },
];

export const faq: Record<"admissions" | "general", Faq[]> = {
  admissions: [
    {
      q: "Which classes can my child join at Manna Academy?",
      a: "Manna Academy teaches Prep-class, Nursery, Basic 1 to 9 and SS 1 to 3. Entry to a class depends on a place being available.",
    },
    {
      q: "How does the school decide which class my child joins?",
      a: "Placement depends on your child's age, a placement test and an interview.",
    },
    {
      q: "What documents do I need to apply?",
      a: "Bring reports from your child's previous school. The school office will tell you which other documents are needed for the class you are applying to.",
    },
    {
      q: "How much are the school fees?",
      a: "Fees differ by class. Please call or visit the school office for the current schedule.",
    },
    {
      q: "Can I visit the school before applying?",
      a: "Yes, and we recommend it. A visit is the first step of the admission process. Use the form on the contact page or call the school office to arrange one.",
    },
    {
      q: "Which curriculum does Manna Academy follow?",
      a: "A Nigerian-British curriculum. Pupils follow the Nigerian curriculum alongside the Cambridge Primary and Lower Secondary curricula, and senior students are prepared for WAEC and NECO examinations.",
    },
  ],
  general: [
    {
      q: "Where is Manna Academy?",
      a: "At Plot C2A Hakimi Road, off Kachia Road, Sabo GRA, Kaduna.",
    },
    {
      q: "What are the school hours?",
      a: "The day starts at 7.30 am. Nursery closes at 1.30 pm, Primary at 2.00 pm and Secondary at 2.30 pm.",
    },
    {
      q: "How do I contact the school office?",
      a: "Call 0802 271 4004, 0912 904 0404 or 0809 044 4402, or email info@mannaacademy.sch.ng.",
    },
  ],
};
