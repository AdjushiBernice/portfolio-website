import {
  useEffect,
  lazy,
  useRef,
  Suspense,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  BIO,
  EDUCATION,
  ENGINEERING_EXPERTISE,
  JOBS,
  NOTES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from "../content";
import { unlockAudio } from "../audio";
import type { OrbitMotion } from "../scene/OrbitHero";
import { useGame } from "../state";
import { Bot } from "./Bot";
import { CaseStudy, ProjectDetails } from "./ProjectDetails";
import { Scrub } from "./Scrub";

let portfolioAnchor = "";

function markPortfolioAnchor(id: string) {
  portfolioAnchor = id;
}

function takePortfolioAnchor() {
  const id = portfolioAnchor;
  portfolioAnchor = "";
  return id;
}

const LINKS = [
  ["about", "About"],
  ["expertise", "Expertise"],
  ["work", "Projects"],
  ["experience", "Experience"],
  ["contact", "Contact"],
] as const;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

const OrbitHero = lazy(() =>
  import("../scene/OrbitHero").then((module) => ({
    default: module.OrbitHero,
  })),
);

export function Site({ reducedMotion }: { reducedMotion: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [solidNav, setSolidNav] = useState(false);
  const [narrow, setNarrow] = useState(
    () => window.matchMedia("(max-width: 800px)").matches,
  );
  const [current, setCurrent] = useState("top");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [orbitReady, setOrbitReady] = useState(false);
  const motion = useRef<OrbitMotion>({ yaw: 0, dragging: false });
  const dragX = useRef(0);
  const project = PROJECTS[index];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOrbitReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const id = takePortfolioAnchor();
    const node = id ? document.getElementById(id) : null;
    if (!node || !scroller.current) return;
    const top =
      node.getBoundingClientRect().top -
      scroller.current.getBoundingClientRect().top +
      scroller.current.scrollTop;
    scroller.current.scrollTop = Math.max(0, top - 12);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const onChange = () => setNarrow(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const onScroll = () => {
      setSolidNav(root.scrollTop > 20);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const sections = LINKS.map(([id]) => document.getElementById(id)).filter(
      (node): node is HTMLElement => !!node,
    );
    const watcher = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit?.target.id) setCurrent(hit.target.id);
      },
      { root, threshold: [0.25, 0.45] },
    );
    sections.forEach((section) => watcher.observe(section));
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const root = scroller.current;
    const stage = root?.querySelector(".stage");
    if (!root || !stage) return;
    const watcher = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { root, threshold: 0 },
    );
    watcher.observe(stage);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const work = document.getElementById("work");
      const target = event.target as Node | null;
      if (!work || !target || !work.contains(target)) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      setIndex((item) => {
        const step = event.key === "ArrowRight" ? 1 : -1;
        return (item + step + PROJECTS.length) % PROJECTS.length;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enterCity = () => {
    markPortfolioAnchor("cab");
    unlockAudio();
    useGame.getState().setMode("city");
  };

  const enterStudio = () => {
    markPortfolioAnchor("studio");
    unlockAudio();
    useGame.getState().setMode("studio");
  };

  const showProject = (next: number) => {
    setIndex(next);
    setOpen(false);
    document
      .getElementById("work")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const body = `${message}\n\n— ${name}\n${email}`;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Project note from ${name || "the site"}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <div className="world-fixed" aria-hidden="true">
        {orbitReady && (
          <Suspense fallback={null}>
            <OrbitHero
              layer="back"
              active={index}
              onPick={setIndex}
              narrow={narrow}
              motionRef={motion}
              reducedMotion={reducedMotion}
              visible={heroVisible}
            />
          </Suspense>
        )}
      </div>
      <div className="site" ref={scroller} id="top">
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <header
          className={`site-nav${open ? " open" : ""}${solidNav ? " solid" : ""}`}
        >
          <a
            className="logo"
            href="#top"
            aria-label="Favour Akpevwe Favour, home"
            onClick={() => setOpen(false)}
          >
            FA
          </a>
          <nav id="site-navigation" aria-label="Primary navigation">
            {LINKS.map(([id, label], item) => (
              <a
                key={id}
                href={`#${id}`}
                className={current === id ? "current" : ""}
                aria-current={current === id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                <span>{pad(item + 1)}</span>
                {label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="site-navigation"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </header>

        <main id="main-content">
          <section
            className="stage"
            aria-labelledby="hero-title"
            onPointerDown={(event) => {
              if (reducedMotion) return;
              if ((event.target as HTMLElement).closest("a, button")) return;
              motion.current.dragging = true;
              dragX.current = event.clientX;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (reducedMotion) return;
              if (!motion.current.dragging) return;
              const dx = event.clientX - dragX.current;
              dragX.current = event.clientX;
              motion.current.yaw += dx * 0.008;
            }}
            onPointerUp={() => {
              motion.current.dragging = false;
            }}
            onPointerCancel={() => {
              motion.current.dragging = false;
            }}
          >
            <div className="stage-copy">
              <p className="live-pill">
                <i /> Available for remote opportunities
              </p>
              <h1 id="hero-title">
                Senior Frontend Engineer
                <span className="hero-focus">
                  building fintech and healthcare products.
                </span>
              </h1>
              <p className="hero-summary">
                6+ years building React, Next.js, and TypeScript interfaces for
                complex product workflows, integrating APIs, and creating
                maintainable frontend systems.
              </p>
              <ul className="hero-stack" aria-label="Technology stack">
                <li>React</li>
                <li>Next.js</li>
                <li>TypeScript</li>
                <li>JavaScript</li>
                <li>React Native</li>
              </ul>
              <div className="boot-actions">
                <a className="solid" href="#work">
                  Explore My Work
                </a>
                <a href={PROFILE.resume} download>
                  Download CV
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </div>
              <p className="where">
                {PROFILE.city} · Open to senior frontend opportunities with
                remote and international product teams.
              </p>
            </div>
            <p className="scroll-cue">Scroll to explore</p>
          </section>

          <section className="block" id="about">
            <div className="wrap about-grid">
              <div className="block-head">
                <p className="eyebrow">About</p>
                <Scrub as="h2" text="Engineering for real product workflows." />
                <figure className="portrait-frame">
                  <img
                    src={PROFILE.portrait}
                    alt="Favour, smiling, in a peach sweater"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>
                    <span>{PROFILE.short}</span>
                    <span>Lagos</span>
                  </figcaption>
                </figure>
              </div>
              <div>
                <p className="kicker">Who I am</p>
                <h3>{PROFILE.name}</h3>
                <p className="place">{PROFILE.city}</p>
                {BIO.map((line) => (
                  <Scrub key={line} text={line} />
                ))}
                {/* <ol className="roles">
                {JOBS.map((job, item) => (
                  <li key={job.id}>
                    <span>{pad(item + 1)}</span>
                    <strong>
                      {job.role}
                      <small>{job.place}</small>
                    </strong>
                    <em>{job.dates}</em>
                  </li>
                ))}
              </ol> */}
                <div className="boot-actions">
                  <a className="solid" href="#contact">
                    Start a project
                  </a>
                  <a href="#work">See the work</a>
                </div>
              </div>
            </div>
            <div className="wrap">
              <dl className="facts">
                <div>
                  <dt>Since 2018</dt>
                  <dd>Building interfaces</dd>
                </div>
                <div>
                  <dt>{PROJECTS.length}</dt>
                  <dd>Projects on this page</dd>
                </div>
                <div>
                  <dt>Lagos</dt>
                  <dd>Where the work is based</dd>
                </div>
                <div>
                  <dt>UI + APIs</dt>
                  <dd>From interface to integration</dd>
                </div>
              </dl>
            </div>
          </section>

          <section
            className="block toolkit"
            id="toolkit"
            aria-labelledby="toolkit-title"
          >
            <div className="wrap block-head">
              <p className="eyebrow">Technical expertise</p>
              <h2 id="toolkit-title">
                A practical, production-minded toolkit.
              </h2>
              <p className="lede">
                Tools and technologies used across product interfaces, APIs, and
                application systems.
              </p>
            </div>
            <div className="wrap skill-grid">
              {SKILL_GROUPS.map((group) => (
                <section className="skill-group" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <section className="block" id="expertise">
            <div className="wrap block-head">
              <p className="eyebrow">Engineering expertise</p>
              <h2>Frontend work across complex product workflows.</h2>
            </div>
            <div className="expertise-grid wrap">
              {ENGINEERING_EXPERTISE.map((service, item) => (
                <article className="expertise-card" key={service.title}>
                  <p className="kicker">0{item + 1}</p>
                  <h3>{service.title}</h3>
                  <p>{service.summary}</p>
                  <ul>
                    {service.includes.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="block selected-work" id="work">
            <div className="wrap">
              <div className="block-head">
                <p className="eyebrow">
                  Selected projects · {pad(PROJECTS.length)}
                </p>
                <h2>Selected work.</h2>
                <p className="lede">
                  Product interfaces across fintech, healthcare, identity,
                  services, and blockchain gaming.
                </p>
              </div>
              <div className="work-layout">
                <div className="project-panel">
                  <div className="project-meta">
                    <p className="kicker">
                      {pad(index + 1)} / {pad(PROJECTS.length)}
                    </p>
                    <span className="tag">{project.tag}</span>
                  </div>
                  <h3
                    className="work-title"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {project.name}
                  </h3>
                  <p className="project-summary">{project.summary}</p>
                  <ProjectDetails project={project} />
                  {project.url && (
                    <div className="boot-actions">
                      <a
                        className="solid"
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View live project
                      </a>
                      {project.caseStudy?.length ? (
                        <a href={`#${project.id.toLowerCase()}-case-study`}>
                          Read case study
                        </a>
                      ) : null}
                    </div>
                  )}
                  {!project.url && (
                    <p className="demo-note">
                      No public demo linked.
                      {project.caseStudy?.length ? (
                        <>
                          {" "}
                          <a href={`#${project.id.toLowerCase()}-case-study`}>
                            Read the {project.name} case study
                          </a>
                        </>
                      ) : null}
                    </p>
                  )}
                  <div
                    className="work-nav"
                    role="group"
                    aria-label="Project navigation"
                  >
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() =>
                        setIndex(
                          (item) =>
                            (item - 1 + PROJECTS.length) % PROJECTS.length,
                        )
                      }
                    >
                      ←
                    </button>
                    <span aria-live="polite" aria-atomic="true">
                      {pad(index + 1)} / {pad(PROJECTS.length)}
                    </span>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() =>
                        setIndex((item) => (item + 1) % PROJECTS.length)
                      }
                    >
                      →
                    </button>
                  </div>
                </div>
                {project.url ? (
                  <a
                    className="work-shot"
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.name} live project`}
                  >
                    <img
                      key={project.id}
                      src={project.image}
                      alt={`${project.name} project interface`}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                ) : (
                  <div className="work-shot">
                    <img
                      key={project.id}
                      src={project.image}
                      alt={`${project.name} project interface`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
              </div>
              <div className="film" role="group" aria-label="Choose a project">
                {PROJECTS.map((item, next) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Show ${item.name}`}
                    aria-pressed={next === index}
                    onClick={() => setIndex(next)}
                  >
                    <img src={item.image} alt="" loading="lazy" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
              {PROJECTS.filter((item) => item.caseStudy?.length).map((item) => (
                <CaseStudy
                  key={item.id}
                  id={`${item.id.toLowerCase()}-case-study`}
                  project={item}
                  sections={item.caseStudy!}
                />
              ))}
            </div>
          </section>

          <section className="block" id="experience">
            <div className="wrap">
              <div className="block-head">
                <p className="eyebrow">Experience</p>
                <h2>A record of shipping.</h2>
              </div>
              <ol className="timeline">
                {JOBS.map((job) => (
                  <li key={job.id}>
                    <p className="kicker">{job.dates}</p>
                    <div>
                      <h3>{job.role}</h3>
                      <p className="place">{job.place}</p>
                      <Scrub text={job.summary} />
                      {job.technologies && (
                        <ul
                          className="technology-list"
                          aria-label={`${job.place} technologies`}
                        >
                          {job.technologies.map((technology) => (
                            <li key={technology}>{technology}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="school">
                {EDUCATION.map((item) => (
                  <article key={item.title}>
                    <h3>{item.title}</h3>
                    <p className="place">{item.place}</p>
                    <p className="prose-line">{item.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="block" id="notes">
            <div className="wrap notes-grid">
              <div className="block-head">
                <p className="eyebrow">Before you write</p>
                <h2>Good to know.</h2>
                <p className="lede">A few answers, then the form.</p>
              </div>
              <div className="notes">
                {NOTES.map((note) => (
                  <details key={note.q}>
                    <summary>{note.q}</summary>
                    <p>{note.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="block" id="contact">
            <div className="wrap contact-grid">
              <div>
                <p className="eyebrow">Let's talk</p>
                <h2>Let's build something meaningful.</h2>
                <p className="prose-line">
                  Send a short note. I read it myself.
                </p>
                <ul className="contact-list">
                  <li>
                    <span>Email</span>
                    <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                    <button type="button" className="texty" onClick={copyEmail}>
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </li>
                  <li>
                    <span>Phone</span>
                    {PROFILE.phones.map((phone) => (
                      <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`}>
                        {phone}
                      </a>
                    ))}
                  </li>
                  <li>
                    <span>Based in</span>
                    <strong>{PROFILE.city}</strong>
                  </li>
                </ul>
                <div className="boot-actions">
                  <a href={PROFILE.resume} download>
                    Download CV
                  </a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                  <a href={PROFILE.github} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </div>
              </div>
              <form className="brief" onSubmit={send}>
                <h3>A short brief</h3>
                <label>
                  Your name
                  <input name="name" required autoComplete="name" />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                </label>
                <label>
                  What are you building?
                  <textarea name="message" required rows={5} />
                </label>
                <button type="submit" className="solid">
                  Send message
                </button>
                <p className="hint-line">
                  This opens your email app with the note ready to send.
                </p>
              </form>
            </div>
          </section>

          <section
            className="block optional-work"
            aria-labelledby="optional-title"
          >
            <div className="wrap">
              <div className="block-head">
                <p className="eyebrow">Optional experiences</p>
                <h2 id="optional-title">A little beyond the product work.</h2>
              </div>
              <div className="optional-grid">
                <article id="studio">
                  <p className="kicker">Interactive studio</p>
                  <h3>Walk through a small 3D portfolio space.</h3>
                  <p>
                    Projects, career history, and a few small interactive
                    experiments, collected in one place.
                  </p>
                  <button type="button" onClick={enterStudio}>
                    Enter the studio
                  </button>
                </article>
                <article id="cab">
                  <p className="kicker">City driving game</p>
                  <h3>Take a short drive through a fictional Lagos.</h3>
                  <p>
                    An optional interactive experiment, separate from the
                    professional portfolio.
                  </p>
                  <button type="button" onClick={enterCity}>
                    Explore the city
                  </button>
                </article>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-foot">
          <div className="wrap foot-grid">
            <div>
              <p className="mark">{PROFILE.short}</p>
              <p className="prose-line">
                {PROFILE.role}. {PROFILE.city}.
              </p>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </div>
            <div>
              <p className="kicker">Pages</p>
              {LINKS.map(([id, label]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </div>
            <div>
              <p className="kicker">Work</p>
              {PROJECTS.map((item, next) => (
                <button
                  key={item.id}
                  type="button"
                  className="texty"
                  onClick={() => showProject(next)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <p className="giant" aria-hidden="true">
            Favour
          </p>
          <p className="legal">
            © {new Date().getFullYear()} {PROFILE.name}
          </p>
        </footer>
        {createPortal(<Bot />, document.body)}
      </div>
    </>
  );
}
