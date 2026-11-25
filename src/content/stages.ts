import type { Stage } from "@/lib/content/types";

// Draft copy. Facts come from the school's letterhead and the Curriculum, Admission and Rules
// pages of the old website (docs/source/old-site-pages.txt). See docs/content-to-confirm.md.
export const stages: Stage[] = [
  {
    slug: "prep-class-and-nursery",
    name: "Prep-class and Nursery",
    years: "Prep-class and Nursery",
    heading: ["Prep-class", "and Nursery"],
    summary: "A gentle start to school, built on play, language and number.",
    photo: "manna-classroom-early-years",
    photos: ["manna-classroom-early-years", "manna-classroom-yellow-wall"],
    day: "Nursery classes run from 7.30 am to 1.30 pm.",
    seoTitle: "Nursery school in Sabo GRA, Kaduna",
    seoDescription:
      "Prep-class and Nursery at Manna Academy, Kaduna: play-based early years teaching with Montessori methods and Jolly Phonics, on one campus in Sabo GRA.",
    body: [
      {
        title: "How young children learn here",
        text: [
          "Our youngest pupils learn by doing. Most of the day is play with a purpose: building, sorting, singing, drawing and talking about what they notice.",
          "Teachers use Montessori methods and the Jolly Phonics programme, so children meet letters and sounds through movement and song before they meet them on a worksheet.",
        ],
      },
      {
        title: "Four ideas that shape the early years",
        text: ["Every Nursery and Prep-class teacher plans around the same four ideas."],
        list: [
          "Each child is different, and each one is capable of learning.",
          "Children grow in confidence when the adults around them are warm and consistent.",
          "The classroom should answer a child's curiosity, with materials they can reach and use.",
          "Children learn in different ways and at different speeds.",
        ],
      },
      {
        title: "What they learn",
        text: [
          "We give equal weight to seven areas, and they overlap all day long.",
        ],
        list: [
          "Communication and language",
          "Physical development",
          "Personal, social and emotional development",
          "Literacy",
          "Mathematics",
          "Understanding the world",
          "Creative arts and culture",
        ],
      },
      {
        title: "Working with parents",
        text: [
          "We watch each child closely and move them on when they are ready. Parents see that progress in the child's learning record and at parent consultations, and we ask you to read with your child at home each week.",
        ],
      },
    ],
    faq: [
      {
        q: "What time does the Nursery day start and end?",
        a: "Nursery classes start at 7.30 am and close at 1.30 pm.",
      },
      {
        q: "How are Nursery children taught to read?",
        a: "We use the Jolly Phonics programme alongside Montessori methods. Children learn letter sounds through songs, actions and play, then begin to blend them into words.",
      },
      {
        q: "How do I apply for a Nursery or Prep-class place in Kaduna?",
        a: "Visit the school, register your interest, and bring your child's documents. Placement depends on your child's age. The admissions page sets out each step.",
      },
    ],
  },
  {
    slug: "primary",
    name: "Primary",
    years: "Basic 1 to 6",
    heading: ["Primary", "Basic 1 to 6"],
    summary: "Six years of reading, writing, mathematics and the habit of asking questions.",
    photo: "manna-library-reading",
    photos: ["manna-library-reading", "manna-classroom-yellow-wall", "manna-library-shelves"],
    day: "Primary classes run from 7.30 am to 2.00 pm.",
    seoTitle: "Primary school in Kaduna, Basic 1 to 6",
    seoDescription:
      "Primary education at Manna Academy, Kaduna: Basic 1 to 6 on a Nigerian-British curriculum, with ICT, music, French and a school library.",
    body: [
      {
        title: "A broad curriculum, taught carefully",
        text: [
          "Primary pupils follow the national curriculum alongside the Cambridge Primary curriculum. Lessons are planned so that subjects connect: a science topic turns up again in writing, and a mathematics skill gets used in ICT.",
          "Teachers check each pupil's progress closely, so a new idea is introduced when a child is ready for it and nobody is left to drift.",
        ],
      },
      {
        title: "Subjects",
        text: ["Pupils in Basic 1 to 6 study these subjects. French is added in the upper primary years."],
        list: [
          "English",
          "Mathematics",
          "Basic Science and Technology",
          "ICT",
          "Cultural and Creative Arts",
          "Religion and National Values",
          "Nigerian Languages",
          "Social Studies",
          "Music",
          "Physical Education",
          "Religious Education",
        ],
      },
      {
        title: "Reading at school and at home",
        text: [
          "Pupils change their library books regularly. We ask parents to read with their child each week and to sign the reading log, and the communication book keeps home and school in step.",
        ],
      },
    ],
    faq: [
      {
        q: "Which subjects do primary pupils study?",
        a: "English, Mathematics, Basic Science and Technology, ICT, Cultural and Creative Arts, Religion and National Values, Nigerian Languages, Social Studies, Music, Physical Education and Religious Education. French is added in the upper primary years.",
      },
      {
        q: "What time does the primary school day start and end?",
        a: "Primary classes start at 7.30 am and close at 2.00 pm.",
      },
      {
        q: "Can my child join in the middle of primary school?",
        a: "Yes, when a place is available in that class. Your child sits a placement assessment and we look at reports from the previous school.",
      },
    ],
  },
  {
    slug: "junior-secondary",
    name: "Junior secondary",
    years: "Basic 7 to 9",
    heading: ["Junior secondary", "Basic 7 to 9"],
    summary: "Laboratory science, technology and the first steps towards independent study.",
    photo: "manna-lab-benches",
    photos: ["manna-lab-benches", "manna-lab-physics-wall", "manna-lab-demo-hands"],
    day: "Secondary classes run from 7.30 am to 2.30 pm.",
    seoTitle: "Junior secondary school in Kaduna, Basic 7 to 9",
    seoDescription:
      "Junior secondary at Manna Academy, Kaduna: Basic 7 to 9 with practical science in equipped laboratories, ICT and robotics, on a Nigerian-British curriculum.",
    body: [
      {
        title: "From the textbook to the bench",
        text: [
          "In junior secondary, science becomes practical. Pupils work in the school's laboratories, handle the equipment themselves and write up what they find.",
          "Teaching follows the Nigerian curriculum together with the Cambridge Lower Secondary curriculum, so pupils are measured against both local and international standards.",
        ],
      },
      {
        title: "Technology and making",
        text: [
          "ICT runs through the school. Pupils build on it with robotics and with projects of their own, such as the hydraulic lift and model car that students have designed and built.",
        ],
      },
      {
        title: "Growing independence",
        text: [
          "These are the years when pupils learn to manage their own work: planning revision, using the library and e-library, and taking responsibility for deadlines. Teachers guide that step by step.",
        ],
      },
    ],
    faq: [
      {
        q: "Does junior secondary include practical science?",
        a: "Yes. Pupils have lessons in the school's science laboratories, where they carry out experiments themselves.",
      },
      {
        q: "Which curriculum does junior secondary follow?",
        a: "The Nigerian curriculum for Basic 7 to 9, taught together with the Cambridge Lower Secondary curriculum.",
      },
      {
        q: "What time does the secondary school day start and end?",
        a: "Secondary classes start at 7.30 am and close at 2.30 pm.",
      },
    ],
  },
  {
    slug: "senior-secondary",
    name: "Senior secondary",
    years: "SS 1 to 3",
    heading: ["Senior secondary", "SS 1 to 3"],
    summary: "Preparation for final examinations, and a plan for what comes after school.",
    photo: "manna-classroom-secondary",
    photos: ["manna-classroom-secondary", "manna-lab-chemistry-wall", "manna-library-wide"],
    day: "Secondary classes run from 7.30 am to 2.30 pm.",
    seoTitle: "Senior secondary school in Kaduna, SS 1 to 3",
    seoDescription:
      "Senior secondary at Manna Academy, Kaduna: SS 1 to 3 with preparation for WAEC and NECO examinations, laboratories, a library and careers guidance.",
    body: [
      {
        title: "Ready for examinations",
        text: [
          "Senior secondary students are prepared for the WAEC and NECO examinations, with a British (Cambridge) strand alongside. Class teaching, laboratory work and regular assessment all point towards those papers.",
        ],
      },
      {
        title: "Ready for what comes next",
        text: [
          "Good results matter, and so does knowing what to do with them. Students meet working professionals at the school's career awareness day and are encouraged to think early about university and work.",
          "We also want students to leave as confident and responsible adults who can manage their own learning and contribute to the community around them.",
        ],
      },
      {
        title: "Places to study",
        text: [
          "Students have the science laboratories, the computer hall, the library and the e-library to work in, during lessons and outside them.",
        ],
      },
    ],
    faq: [
      {
        q: "Which examinations do senior secondary students sit?",
        a: "Students are prepared for the WAEC and NECO examinations.",
      },
      {
        q: "Can a student join Manna Academy in SS 1 or SS 2?",
        a: "Yes, when a place is available. The student sits a placement assessment and attends an interview, and we ask for reports from the previous school.",
      },
      {
        q: "Does the school offer careers guidance?",
        a: "Yes. The school holds a career awareness day where students meet people working in different fields.",
      },
    ],
  },
];
