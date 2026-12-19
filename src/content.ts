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
  caseStudy?: CaseStudySection[];
};

export type CaseStudySection = {
  title: string;
  text?: string;
  items?: string[];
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
    tag: "Fintech",
    summary:
      "Fintech administration platform for customer management, savings products, referrals, transactions, bills, and operational workflows.",
    contribution: `- Developed customer management and detailed customer views.
- Built savings product, referral, transaction, and bills workflows.
- Developed content scheduling and SMS-provider management interfaces.`,
    engineering:
      "Frontend development across these workflows using reusable React/Next.js components and API integration.",
    technologies: ["React", "Next.js"],
    caseStudy: [
      {
        title: "Project Overview",
        text: "A fintech administration platform for customer operations, financial products, transactions, and internal business workflows.",
      },
      {
        title: "Product Context",
        text: "The platform brings together day-to-day operations across customer management, savings products, referrals, transactions, bills, content scheduling, and SMS-provider management.",
      },
      {
        title: "My Role",
        text: "Frontend development across the platform's administrative workflows.",
      },
      {
        title: "Key Workflows",
        items: [
          "Customer management and detailed customer views",
          "Savings product configuration and management",
          "Referral management",
          "Transactions and bills",
          "Content scheduling and SMS-provider management",
        ],
      },
      {
        title: "Frontend Engineering Contributions",
        text: "Developed reusable React/Next.js components and integrated APIs across the listed workflows.",
      },
      {
        title: "Technical Stack",
        items: ["React", "Next.js", "API integration"],
      },
      {
        title: "Challenges and Technical Decisions",
        text: "To be completed: add a non-confidential technical challenge and the decision made to address it.",
      },
      {
        title: "Outcomes",
        text: "To be completed: add a verifiable delivery or product outcome. Do not include confidential data.",
      },
    ],
  },
  {
    id: "cloud-clinic",
    name: "Cloud Clinic",
    // url: "https://cloudclinic.ng/",
    image: "/images/cloudclinic.png",
    tag: "Healthcare",
    summary:
      "Healthcare product for Cloud Clinic in Lagos. Contributed patient-facing interfaces using React, Redux Toolkit, and Shadcn UI; the product uses Node.js and MongoDB for clinical data.",
    technologies: ["React", "Redux Toolkit", "Shadcn UI", "Node.js", "MongoDB"],
  },
  {
    id: "future-save",
    name: "Future Save",
    // url: "https://app.futuresavemcps.com/",
    image: "/images/futuresave.png",
    tag: "Finance",
    summary:
      "Digital savings product for Future Save MPCS, presenting its savings offering through a web interface.",
  },
  {
    id: "verify",
    name: "Verify Your Customer",
    url: "https://vyc-c5zkr.ondigitalocean.app/",
    image: "/images/verify.png",
    tag: "Identity",
    summary:
      "Customer identity-verification interface for onboarding and verification checks.",
  },
  {
    id: "mech",
    name: "Mech Xpress",
    url: "https://mechxpress.vercel.app/",
    image: "/images/mech-express.PNG",
    tag: "Services",
    summary:
      "Mechanic-booking interface for finding a workshop and arranging a vehicle service.",
  },
  {
    id: "tanta",
    name: "Tanta Innovatives",
    url: "https://tantainnovatives.com/",
    image: "/images/tanta.png",
    tag: "Company",
    summary:
      "Responsive company website presenting Tanta Innovatives and its services.",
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
      "Develop frontend workflows for a fintech administration platform, covering customer management, savings products, referrals, transactions, bills, content scheduling, and SMS-provider management. Build reusable React/Next.js components and integrate APIs.",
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

export const ENGINEERING_EXPERTISE = [
  {
    title: "Complex product workflows",
    summary:
      "Frontend work across fintech administration and healthcare product experiences.",
    includes: [
      "Customer, savings, and referral management",
      "Transaction, bills, and operational interfaces",
      "Patient-facing healthcare experiences",
    ],
  },
  {
    title: "Frontend implementation",
    summary:
      "Build and maintain responsive web interfaces with the frontend tools used across my product work.",
    includes: [
      "React and Next.js",
      "TypeScript and JavaScript",
      "Reusable components and state management",
    ],
  },
  {
    title: "Integration & maintainability",
    summary:
      "Connect frontend workflows to application data and work with product, design, and backend teammates.",
    includes: [
      "API integration",
      "Redux and Redux Toolkit",
      "Maintainable interface structure",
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
  "I build React and Next.js interfaces for product workflows across fintech, healthcare, and business platforms. My experience includes customer management, savings products, referral workflows, transaction and bills interfaces, and patient-facing experiences.",
  "I develop reusable components and integrate APIs, collaborating with product, design, and backend teammates to deliver maintainable interfaces for real product needs.",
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
