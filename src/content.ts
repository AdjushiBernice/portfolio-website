export type Project = {
  id: string;
  name: string;
  url?: string;
  image: string;
  tag: string;
  summary: string;
  contribution?: string;
  engineering?: string;
  technologies?: string[];
};

export type Job = {
  id: string;
  role: string;
  place: string;
  dates: string;
  summary: string;
  technologies?: string[];
};

export const PROFILE = {
  name: "Adjushi Akpevwe Favour",
  short: "Favour",
  role: "Senior Frontend Engineer",
  city: "Lagos, Nigeria",
  email: "favouradjushi@gmail.com",
  phones: ["+234 812 278 8996", "+234 806 135 2904"],
  // address: "Plot 43, Road 27, Engr Kola Ajibola Street, Ajah, Lagos",
  github: "https://github.com/AdjushiBernice",
  resume: "/images/FAVOUR_ADJUSHI_CV.pdf",
  linkedin: "https://www.linkedin.com/in/favour-adjushi",
  portrait: "/images/Picsart.jpg",
};

export const PROJECTS: Project[] = [
  {
    id: "Casa-Admin",
    name: "Casa Admin",
    image: "/images/casaimage.png",
    // url: "https://casa-admin.vercel.app/",
    tag: "Fintech",
    summary:
      "An administrative platform supporting customer operations, financial products, transaction management and internal business workflows.",
    contribution: `- Developed customer management and detailed customer views.
- Implemented savings product configuration and management.
- Built referral management workflows.
- Integrated API-driven transaction and bills functionality.
  - Developed content scheduling and SMS provider management interfaces.`,
    engineering:
      "Reusable components, API integration, application state, data-driven interfaces and maintainable frontend architecture.",
    technologies: ["React", "Next.js"],
  },
  {
    id: "cloud-clinic",
    name: "Cloud Clinic",
    // url: "https://cloudclinic.ng/",
    image: "/images/cloudclinic.png",
    tag: "Healthcare",
    summary:
      "Healthcare product for Cloud Clinic in Lagos. Patient-facing interface work in React, Redux Toolkit, and Shadcn, with Node and MongoDB moving the clinical data.",
    technologies: ["React", "Redux Toolkit", "Shadcn UI", "Node.js", "MongoDB"],
  },
  {
    id: "future-save",
    name: "Future Save",
    // url: "https://app.futuresavemcps.com/",
    image: "/images/futuresave.png",
    tag: "Finance",
    summary:
      "Digital savings product developed for Future Save MPCS, presenting its savings offering through a focused interface.",
  },
  {
    id: "verify",
    name: "Verify Your Customer",
    url: "https://vyc-c5zkr.ondigitalocean.app/",
    image: "/images/verify.png",
    tag: "Identity",
    summary:
      "Identity verification interface for customer onboarding and checks.",
  },
  {
    id: "mech",
    name: "Mech Xpress",
    url: "https://mechxpress.vercel.app/",
    image: "/images/mech-express.PNG",
    tag: "Services",
    summary:
      "Mechanic booking interface for finding a workshop and arranging a service.",
  },
  {
    id: "tanta",
    name: "Tanta Innovatives",
    url: "https://tantainnovatives.com/",
    image: "/images/tanta.png",
    tag: "Company",
    summary:
      "Responsive company website for Tanta Innovatives, organizing its company and service information.",
  },
  // {
  //   id: "burtech",
  //   name: "Burtech Products",
  //   url: "https://burtechproducts.com/",
  //   image: "/images/burtech.png",
  //   tag: "Commerce",
  //   summary:
  //     "Product site for Burtech. Catalog, story, and a path to the thing being sold.",
  // },
  // {
  //   id: "hotel",
  //   name: "Hotel Booking",
  //   url: "https://hotel-booking-olive.vercel.app/",
  //   image: "/images/hotel.PNG",
  //   tag: "Travel",
  //   summary:
  //     "Hotel search and booking interface. Dates, rooms, and a decision made without friction.",
  // },
  // {
  //   id: "dress",
  //   name: "Dress Up",
  //   url: "https://clothes-shop-lilac.vercel.app/",
  //   image: "/images/dress.PNG",
  //   tag: "Fashion",
  //   summary:
  //     "Fashion shop. A catalog that feels browsable, not like a spreadsheet in a dress.",
  // },
  // {
  //   id: "phone",
  //   name: "Phone Store",
  //   url: "https://phone-store-one.vercel.app/",
  //   image: "/images/phone.PNG",
  //   tag: "Retail",
  //   summary:
  //     "Phone store. Devices, detail, and a checkout path that stays out of the way.",
  // },
  // {
  //   id: "rise",
  //   name: "Rise Vest",
  //   url: "https://bitstock-three.vercel.app/",
  //   image: "/images/rise.PNG",
  //   tag: "Investing",
  //   summary:
  //     "Investing and savings interface. Numbers first, decoration second.",
  // },
  // {
  //   id: "fivani",
  //   name: "Fivani",
  //   url: "https://frontend-qa.fivani.com/",
  //   image: "/images/fivani.png",
  //   tag: "Product",
  //   summary:
  //     "Product interface for Fivani. Layout, states, and the quiet parts users actually touch.",
  // },
];

export const FEATURED = [
  "Casa-Admin",
  "cloud-clinic",
  "future-save",
  "verify",
  "mech",
  "tanta",
];

export const BILLBOARD_IDS = [
  "Casa-Admin",
  "cloud-clinic",
  "future-save",
  "verify",
];

export const JOBS: Job[] = [
  {
    id: "casa",
    role: "Frontend Engineer",
    place: "Casa Admin",
    dates: "December 2025 — Present",
    summary:
      "Develop frontend features for a fintech administration platform, contributing to customer management, savings products, referral management, transaction workflows, content scheduling, and SMS provider management. Build reusable React and Next.js components, integrate APIs, and deliver maintainable interfaces for complex business operations.",
    technologies: ["React", "Next.js"],
  },
  {
    id: "footPrint",
    role: "Frontend Engineer",
    place: "Footprint Mentorship",
    dates: "April 2025 — November 2025",
    summary:
      "Built the mentorship platform interface with React and Next.js, integrating data from Node.js and MongoDB. Structured components to support ongoing product work.",
    technologies: ["React", "Next.js", "Node.js", "MongoDB"],
  },
  {
    id: "cloud",
    role: "Head of Engineering",
    place: "Cloud Clinic",
    dates: "March 2024 — March 2025",
    summary:
      "Led engineering contributions to a healthcare platform, building patient-facing and clinical interfaces with React, Next.js, and Redux. Worked across frontend architecture, API integration, and healthcare product workflows.",
    technologies: ["React", "Next.js", "Redux"],
  },
  {
    id: "toa",
    role: "Frontend Engineer",
    place: "Traders of Africa",
    dates: "January 2023 — February 2024",
    summary:
      "Built and maintained responsive React and Redux interfaces for a marketplace connecting buyers and sellers across Africa. Integrated third-party APIs and collaborated on live product data.",
    technologies: ["React", "Redux", "API integration"],
  },
  {
    id: "stylish",
    role: "Frontend Developer",
    place: "Stylish Piazza",
    dates: "January 2021 — December 2023",
    summary:
      "Implemented responsive fashion and lifestyle storefronts using HTML, CSS, and JavaScript. Built reusable interface components and worked with design and backend teams on performance and cross-browser behavior.",
    technologies: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: "isds",
    role: "Frontend Developer",
    place: "Integrated Software Data Services",
    dates: "December 2018 — December 2020",
    summary:
      "Shipped customer-facing sites in React, HTML, CSS, and JavaScript. The interfaces pulled more people through — about a 40% lift in interaction — because they were clearer, not louder.",
    technologies: ["React", "HTML", "CSS", "JavaScript"],
  },
];

export const EDUCATION = [
  {
    title: "BSc Computer Science",
    place: "University of Benin, Benin City · 2018",
    summary:
      "Programming, algorithms, and system design from the Faculty of Physical Sciences. The habit of taking a problem apart before writing the function.",
  },
  {
    title: "Software engineering",
    place: "Training and certification",
    summary:
      "Frontend with React and Next.js, backend with Node.js, data in MySQL, MongoDB, and Firebase, and interface systems in MUI and Bootstrap.",
  },
  // {
  //   title: "Secondary school",
  //   place: "Sacred Heart Mixed Secondary School, Sapele",
  //   summary: "Delta State.",
  // },
];

export const SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express.js",
  "JavaScript",
  "React Native",
  "Redux",
  "Redux Toolkit",
  "MongoDB",
  "MySQL",
  "Firebase",
  "REST APIs",
  "Shadcn UI",
  "MUI",
  "Tailwind CSS",
  "Git",
  "Docker",
  "Jest",
  "Agile/Scrum",
  "HTML",
  "CSS",
];

export const SKILL_GROUPS = [
  {
    title: "Frontend engineering",
    skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS"],
  },
  { title: "Mobile development", skills: ["React Native"] },
  { title: "State management", skills: ["Redux", "Redux Toolkit"] },
  {
    title: "Backend & API integration",
    skills: ["Node.js", "Express.js", "REST APIs"],
  },
  { title: "Databases", skills: ["MongoDB", "MySQL", "Firebase"] },
  {
    title: "UI & design systems",
    skills: ["Material UI", "Shadcn UI", "Tailwind CSS"],
  },
  {
    title: "Tools & engineering practices",
    skills: ["Git", "Docker", "Jest", "Agile/Scrum"],
  },
];

export const WORDS = ["clear", "fast", "finished", "calm"];

export const SERVICES = [
  {
    title: "Frontend architecture & product UI",
    summary:
      "Build responsive product interfaces with React and Next.js, supported by reusable components and clear interaction states.",
    includes: [
      "React and Next.js application interfaces",
      "Reusable components and maintainable structure",
      "Accessible forms, feedback, and workflow states",
    ],
  },
  {
    title: "API integration & data-driven interfaces",
    summary:
      "Connect application interfaces to APIs and represent product data clearly across complex workflows.",
    includes: [
      "REST API integration",
      "Product workflows backed by live data",
      "Frontend and backend collaboration",
    ],
  },
  {
    title: "Responsive web applications",
    summary:
      "Deliver interfaces that remain clear and functional across screen sizes and real product contexts.",
    includes: [
      "Responsive layouts",
      "Fintech and healthcare product experience",
      "Cross-browser interface implementation",
    ],
  },
  {
    title: "Mobile application development",
    summary:
      "Extend product experiences to mobile with React Native when the product calls for it.",
    includes: [
      "React Native interfaces",
      "Shared product patterns across platforms",
      "Mobile-first interaction design",
    ],
  },
  {
    title: "Performance & maintainability",
    summary:
      "Keep frontend systems understandable and dependable as product requirements grow.",
    includes: [
      "Reusable component systems",
      "Performance-conscious implementation",
      "Code quality and long-term maintenance",
    ],
  },
];

export const NOTES = [
  {
    q: "Where are you based?",
    a: "Lagos. Ajah. I work with teams remotely, and I can meet in the city.",
  },
  {
    q: "What do you build?",
    a: "The front of a product and the server behind it. React, Next.js, Node, and the databases those products already use. React Native is in the toolkit when the product needs a phone.",
  },
  {
    q: "How should I reach you?",
    a: "Email favouradjushi@gmail.com, or either number on this page. The CV is here too.",
  },
  {
    q: "What is the cab?",
    a: "An optional city-driving game below the contact section. Pick up passengers, complete fares, and explore the districts.",
  },
  {
    q: "Are you taking on work?",
    a: "Yes. Send a short note about what you are building and I will read it myself.",
  },
];

export const BIO = [
  "I'm a Senior Frontend Engineer with 6+ years of experience building responsive, scalable web applications across fintech, healthcare, and business platforms.",
  "I specialize in React, Next.js, TypeScript, and JavaScript, with experience developing complex product workflows, integrating APIs, and building reusable, maintainable component systems.",
  "I enjoy translating product requirements into intuitive user experiences while paying close attention to performance, accessibility, and code quality. I also collaborate closely with product, design, and backend teams to deliver reliable features that solve real user problems.",
];

export function projectById(id: string) {
  return PROJECTS.find((project) => project.id === id);
}

export function jobById(id: string) {
  return JOBS.find((job) => job.id === id);
}

export function naira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}
