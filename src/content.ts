export type Project = {
  id: string;
  name: string;
  url?: string;
  image: string;
  tag: string;
  summary: string;
  contribution?: string;
  engineering?: string;
};

export type Job = {
  id: string;
  role: string;
  place: string;
  dates: string;
  summary: string;
};

export const PROFILE = {
  name: "Adjushi Akpevwe Favour",
  short: "Favour",
  role: "Full-stack developer",
  city: "Lagos, Nigeria",
  email: "favouradjushi@gmail.com",
  phones: ["+234 812 278 8996", "+234 806 135 2904"],
  address: "Plot 43, Road 27, Engr Kola Ajibola Street, Ajah, Lagos",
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
  },
  {
    id: "cloud-clinic",
    name: "Cloud Clinic",
    // url: "https://cloudclinic.ng/",
    image: "/images/cloudclinic.png",
    tag: "Healthcare",
    summary:
      "Healthcare product for Cloud Clinic in Lagos. Patient-facing interface work in React, Redux Toolkit, and Shadcn, with Node and MongoDB moving the clinical data.",
  },
  {
    id: "future-save",
    name: "Future Save",
    url: "https://app.futuresavemcps.com/",
    image: "/images/futuresave.png",
    tag: "Finance",
    summary:
      "Savings product for Future Save MPCS. A clear interface for money people intend to keep.",
  },
  {
    id: "verify",
    name: "Verify Your Customer",
    url: "https://vyc-c5zkr.ondigitalocean.app/",
    image: "/images/verify.png",
    tag: "Identity",
    summary:
      "Customer verification flow. The job is to make a serious check feel straightforward.",
  },
  {
    id: "tanta",
    name: "Tanta Innovatives",
    url: "https://tantainnovatives.com/",
    image: "/images/tanta.png",
    tag: "Company",
    summary:
      "Company site for Tanta Innovatives. Structure, pace, and a first impression that holds up.",
  },
  {
    id: "burtech",
    name: "Burtech Products",
    url: "https://burtechproducts.com/",
    image: "/images/burtech.png",
    tag: "Commerce",
    summary:
      "Product site for Burtech. Catalog, story, and a path to the thing being sold.",
  },
  {
    id: "mech",
    name: "Mech Xpress",
    url: "https://mechxpress.vercel.app/",
    image: "/images/mech-express.PNG",
    tag: "Services",
    summary:
      "Mechanic booking interface. Find the shop, trust the work, book the slot.",
  },
  {
    id: "hotel",
    name: "Hotel Booking",
    url: "https://hotel-booking-olive.vercel.app/",
    image: "/images/hotel.PNG",
    tag: "Travel",
    summary:
      "Hotel search and booking interface. Dates, rooms, and a decision made without friction.",
  },
  {
    id: "dress",
    name: "Dress Up",
    url: "https://clothes-shop-lilac.vercel.app/",
    image: "/images/dress.PNG",
    tag: "Fashion",
    summary:
      "Fashion shop. A catalog that feels browsable, not like a spreadsheet in a dress.",
  },
  {
    id: "phone",
    name: "Phone Store",
    url: "https://phone-store-one.vercel.app/",
    image: "/images/phone.PNG",
    tag: "Retail",
    summary:
      "Phone store. Devices, detail, and a checkout path that stays out of the way.",
  },
  {
    id: "rise",
    name: "Rise Vest",
    url: "https://bitstock-three.vercel.app/",
    image: "/images/rise.PNG",
    tag: "Investing",
    summary:
      "Investing and savings interface. Numbers first, decoration second.",
  },
  {
    id: "fivani",
    name: "Fivani",
    url: "https://frontend-qa.fivani.com/",
    image: "/images/fivani.png",
    tag: "Product",
    summary:
      "Product interface for Fivani. Layout, states, and the quiet parts users actually touch.",
  },
];

export const FEATURED = [
  "cloud-clinic",
  "future-save",
  "verify",
  "tanta",
  "burtech",
  "mech",
];

export const BILLBOARD_IDS = ["hotel", "dress", "phone", "rise"];

export const JOBS: Job[] = [
  {
    id: "cloud",
    role: "Senior frontend developer",
    place: "Cloud Clinic",
    dates: "March 2024 — present",
    summary:
      "At Cloud Clinic Limited in Lagos I design and build healthcare interfaces with React, Next.js, Redux, and Shadcn. The screens have to work for clinicians and patients, the data moves through Node and MongoDB, and the components stay modular enough for the next feature.",
  },
  {
    id: "toa",
    role: "Frontend engineer",
    place: "Traders of Africa",
    dates: "Jan 2023 — Feb 2024",
    summary:
      "Built and kept responsive product interfaces in React and Redux for a marketplace connecting buyers and sellers across Africa, and wired third-party APIs so the screens could show live data.",
  },
  {
    id: "stylish",
    role: "Frontend developer",
    place: "Stylish Piazza",
    dates: "Jan 2021 — Dec 2023",
    summary:
      "Built the fashion and lifestyle shop: responsive layouts, reusable HTML, CSS, and JavaScript components, and the unglamorous pass that makes a store load faster and work across browsers. Closest collaborators were design and the backend.",
  },
  {
    id: "isds",
    role: "Frontend developer",
    place: "Integrated Software Data Services",
    dates: "Dec 2018 — Dec 2020",
    summary:
      "Shipped customer-facing sites in React, HTML, CSS, and JavaScript. The interfaces pulled more people through — about a 40% lift in interaction — because they were clearer, not louder.",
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
  {
    title: "Secondary school",
    place: "Sacred Heart Mixed Secondary School, Sapele",
    summary: "Delta State.",
  },
];

export const SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "JavaScript",
  "React Native",
  "Redux",
  "MongoDB",
  "MySQL",
  "Firebase",
  "Shadcn",
  "MUI",
  "Docker",
  "HTML",
  "CSS",
];

export const WORDS = ["clear", "fast", "finished", "calm"];

export const SERVICES = [
  {
    title: "Product interfaces",
    summary:
      "Screens a person can finish a task in. React, Next.js, and the quiet states between the first click and the last one.",
    includes: [
      "Product UI in React and Next.js",
      "Components a team can extend",
      "Empty states, errors, and the last step of a flow",
    ],
  },
  {
    title: "The server behind the screen",
    summary:
      "Node, MongoDB, MySQL, and Firebase when the interface needs a service that tells the truth.",
    includes: [
      "APIs the screen can trust",
      "Data that matches what the user sees",
      "The wiring between the two",
    ],
  },
  {
    title: "Healthcare and money",
    summary:
      "The domains already shipping: Cloud Clinic, Future Save, customer verification, and pension-fund interface work.",
    includes: [
      "Clinical and patient-facing UI",
      "Savings and verification flows",
      "Care with the serious parts",
    ],
  },
  {
    title: "Shops, bookings, and company sites",
    summary:
      "Catalogs, a mechanic booking, hotel search, a phone store, a fashion shop, and the company sites around them.",
    includes: [
      "Marketing and company sites",
      "Commerce catalogs",
      "Booking and search flows",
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
    a: "A city you can drive. Pick up passengers, finish fares, visit the districts, and stay ahead of the police. The button is Take the cab.",
  },
  {
    q: "Are you taking on work?",
    a: "Yes. Send a short note about what you are building and I will read it myself.",
  },
];

export const BIO = [
  "I'm a Frontend Engineer with 6+ years of experience building responsive, scalable and user-focused web applications.",
  "My work spans fintech, healthcare and business applications, where I've contributed to complex product workflows, API integrations, reusable component systems and data-driven interfaces.",
  "I enjoy solving engineering problems that go beyond the UI — from structuring frontend architecture and managing application state to improving performance, maintainability and user experience.",
  "I enjoy solving engineering problems that go beyond the UI — from structuring frontend architecture and managing application state to improving performance, maintainability and user experience.",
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
