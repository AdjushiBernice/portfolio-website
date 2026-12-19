import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  BIO,
  EDUCATION,
  JOBS,
  NOTES,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILLS,
  // WORDS,
} from "../content";
import { unlockAudio } from "../audio";
import { OrbitHero, type OrbitMotion } from "../scene/OrbitHero";
import { useGame } from "../state";
import { Bot } from "./Bot";
import { ProjectDetails } from "./ProjectDetails";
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
  ["services", "Services"],
  ["work", "Work"],
  ["experience", "Experience"],
  ["contact", "Contact"],
] as const;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function Site() {
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [solidNav, setSolidNav] = useState(false);
  const [narrow, setNarrow] = useState(
    () => window.matchMedia("(max-width: 800px)").matches,
  );
  const [current, setCurrent] = useState("top");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [pinWork, setPinWork] = useState(
    () =>
      window.matchMedia("(min-width: 980px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const cursor = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLParagraphElement>(null);
  const motion = useRef<OrbitMotion>({ yaw: 0, scroll: 0, dragging: false });
  const pinWorkRef = useRef(pinWork);
  pinWorkRef.current = pinWork;
  const dragX = useRef(0);
  const project = PROJECTS[index];

  // useEffect(() => {
  //   if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  //   const id = window.setInterval(
  //     () => setWord((item) => (item + 1) % WORDS.length),
  //     2200,
  //   );
  //   return () => window.clearInterval(id);
  // }, []);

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
    const wide = window.matchMedia("(min-width: 980px)");
    const onChange = () => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      setPinWork(wide.matches && !reduce);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = scroller.current;
    const dot = cursor.current;
    if (!root) return;
    const onScroll = () => {
      const top = root.scrollTop;
      setSolidNav(top > 20);
      motion.current.scroll = top;
      const progress = Math.min(top / Math.max(root.clientHeight, 1), 1);
      if (copyRef.current) {
        copyRef.current.style.transform = `translate3d(0, ${-progress * 110}px, 0)`;
        copyRef.current.style.opacity = String(1 - progress * 0.92);
      }
      if (cueRef.current)
        cueRef.current.style.opacity = String(1 - Math.min(progress * 2.2, 1));
      root.querySelectorAll<HTMLElement>(".deck-c").forEach((card) => {
        const next = card.nextElementSibling;
        if (
          !(next instanceof HTMLElement) ||
          !next.classList.contains("deck-c")
        ) {
          card.style.setProperty("--sink", "0");
          return;
        }
        const box = card.getBoundingClientRect();
        const follow = next.getBoundingClientRect();
        const overlap = box.bottom - follow.top;
        const sink = Math.min(
          1,
          Math.max(0, overlap / Math.max(box.height, 1)),
        );
        card.style.setProperty("--sink", sink.toFixed(3));
      });
      const pin = document.getElementById("work");
      if (pinWorkRef.current && pin) {
        const start =
          pin.getBoundingClientRect().top -
          root.getBoundingClientRect().top +
          root.scrollTop;
        const span = pin.offsetHeight - root.clientHeight;
        const local = root.scrollTop - start;
        if (local >= 0 && local <= span) {
          const next = Math.min(
            PROJECTS.length - 1,
            Math.max(
              0,
              Math.floor((local / Math.max(span, 1)) * PROJECTS.length),
            ),
          );
          setIndex((current) => (current === next ? current : next));
        }
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!dot) return;
      dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove);
    return () => {
      root.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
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
        <OrbitHero
          layer="back"
          active={index}
          onPick={setIndex}
          narrow={narrow}
          motionRef={motion}
        />
      </div>
      <div className="site" ref={scroller} id="top">
        {createPortal(<div className="cursor" ref={cursor} />, document.body)}
        <a className="skip" href="#about">
          Skip to content
        </a>
        <header
          className={`site-nav${open ? " open" : ""}${solidNav ? " solid" : ""}`}
        >
          <a className="logo" href="#top" onClick={() => setOpen(false)}>
            FA
          </a>
          <nav aria-label="Page">
            {LINKS.map(([id, label], item) => (
              <a
                key={id}
                href={`#${id}`}
                className={current === id ? "current" : ""}
                onClick={() => setOpen(false)}
              >
                <span>{pad(item + 1)}</span>
                {label}
              </a>
            ))}
          </nav>
          <button type="button" className="cab" onClick={enterCity}>
            Take the cab
          </button>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </header>

        <section
          className="stage"
          onPointerDown={(event) => {
            if ((event.target as HTMLElement).closest("a, button")) return;
            motion.current.dragging = true;
            dragX.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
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
          <div className="stage-copy" ref={copyRef}>
            <p className="live-pill">
              <i /> Available for new work
            </p>
            <h1>Hi, I'm Favour</h1>
            <p className="hero-role">Frontend Engineer</p>
            <p className="hero-summary">
              Building scalable, high-performance web applications and
              intuitive digital experiences.
            </p>
            <ul className="hero-stack" aria-label="Technology stack">
              <li>React</li>
              <li>Next.js</li>
              <li>TypeScript</li>
              <li>JavaScript</li>
              <li>React Native</li>
            </ul>
            <div className="boot-actions">
              <button type="button" className="pill-cta" onClick={enterCity}>
                Take the cab
              </button>
              <a href="#work">See the work</a>
            </div>
            <p className="where">{PROFILE.city} · Scroll turns the orbit</p>
            <button
              type="button"
              className="orbit-label"
              onClick={() => showProject(index)}
            >
              {pad(index + 1)} {project.name}
            </button>
          </div>
          <p className="scroll-cue" ref={cueRef}>
            Scroll
          </p>
        </section>

        <section className="block" id="about">
          <div className="wrap about-grid">
            <div className="block-head">
              <p className="eyebrow">About</p>
              <Scrub as="h2" text="Building products people actually finish." />
              <figure className="portrait-frame">
                <img
                  src={PROFILE.portrait}
                  alt="Favour, smiling, in a peach sweater"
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
              {BIO.slice(0, 2).map((line) => (
                <Scrub key={line} text={line} />
              ))}
              <ol className="roles">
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
              </ol>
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
                <dt>Full stack</dt>
                <dd>The screen and the server</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="block toolkit" aria-labelledby="toolkit-title">
          <div className="wrap block-head">
            <p className="eyebrow">Toolkit</p>
            <h2 id="toolkit-title">One set of tools, used on the work.</h2>
            <p className="lede">
              The stack behind the projects on this page, from the interface
              through to the data.
            </p>
          </div>
          <ul className="sr-only">
            {SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...SKILLS, ...SKILLS].map((skill, item) => (
                <span key={`${skill}-${item}`}>{skill}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="services">
          <div className="wrap block-head">
            <p className="eyebrow">Services · {pad(SERVICES.length)}</p>
            <h2>What I can build with you.</h2>
          </div>
          <div className="deck wrap">
            {SERVICES.map((service, item) => (
              <article
                className="deck-c"
                key={service.title}
                style={{ "--i": item } as CSSProperties}
              >
                <div className="deck-in">
                  <div>
                    <p className="kicker">
                      0{item + 1} / 0{SERVICES.length}
                    </p>
                    <h3>{service.title}</h3>
                    <Scrub text={service.summary} />
                    <a href="#contact">Talk about this</a>
                  </div>
                  <div className="deck-side">
                    <p className="deck-num" aria-hidden="true">
                      0{item + 1}
                    </p>
                    <p className="kicker">What's included</p>
                    <ul>
                      {service.includes.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className={`block pin${pinWork ? " is-pinned" : ""}`}
          id="work"
          style={pinWork ? { height: `${PROJECTS.length * 85}vh` } : undefined}
        >
          <div className="pin-in">
            <div className="wrap pin-grid">
              <div className="pin-card">
                <div className="block-head work-head">
                  <div>
                    <p className="eyebrow">
                      Selected work · {pad(PROJECTS.length)}
                    </p>
                    <h2>Work you can open.</h2>
                  </div>
                  <div className="work-nav">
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
                    <span>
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
                <div className="pin-items">
                  {PROJECTS.map((item, next) => (
                    <article
                      className={next === index ? "pin-item on" : "pin-item"}
                      key={item.id}
                    >
                      <p className="kicker">
                        {pad(next + 1)} / {pad(PROJECTS.length)} · {item.tag}
                      </p>
                      <h3 className="work-title">{item.name}</h3>
                      <p>{item.summary}</p>
                      <ProjectDetails project={item} />
                      <p className="tag">{item.tag}</p>
                      {item.url && (
                        <div className="boot-actions">
                          <a
                            className="solid"
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Visit live
                          </a>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
                <p className="deck-num pin-odo" aria-hidden="true">
                  {pad(index + 1)}
                </p>
              </div>
              {project.url ? (
                <a
                  className="work-shot"
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    key={project.id}
                    src={project.image}
                    alt={`${project.name} homepage`}
                  />
                </a>
              ) : (
                <div className="work-shot">
                  <img
                    key={project.id}
                    src={project.image}
                    alt={`${project.name} homepage`}
                  />
                </div>
              )}
            </div>
            <div className="pin-dock">
              <div className="film" role="list">
                {PROJECTS.map((item, next) => (
                  <button
                    key={item.id}
                    type="button"
                    role="listitem"
                    aria-current={next === index}
                    onClick={() => setIndex(next)}
                  >
                    <img src={item.image} alt="" />
                    <span>
                      {pad(next + 1)} {item.name}
                    </span>
                  </button>
                ))}
              </div>
              <p className="hint-line">
                {pinWork
                  ? "Scroll moves through the work."
                  : "Arrow keys move through the work."}
              </p>
            </div>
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

        <section className="block" id="studio">
          <div className="wrap play">
            <div>
              <p className="eyebrow">The studio</p>
              <h2>Step into the studio.</h2>
              <Scrub text="A few rooms you can walk. The work is on the north wall, the jobs are to the east, two arcade machines sit to the west, and the south desk has the email and the CV. A gate in the back opens the city." />
              <div className="boot-actions">
                <button
                  type="button"
                  className="pill-cta"
                  onClick={enterStudio}
                >
                  Enter the studio
                </button>
              </div>
            </div>
            <ol>
              <li>
                <strong>01 Projects</strong> Open a piece of work from the wall.
              </li>
              <li>
                <strong>02 The jobs</strong> Cloud Clinic back to the first
                role.
              </li>
              <li>
                <strong>03 Arcade</strong> Orbit and Memory, on the machines.
              </li>
              <li>
                <strong>04 The desk</strong> Email, phone, and the CV.
              </li>
            </ol>
          </div>
        </section>

        <section className="block" id="cab">
          <div className="wrap play">
            <div>
              <p className="eyebrow">The city</p>
              <h2>Take the cab.</h2>
              <Scrub text="A city you can drive. Passengers with somewhere to be, fares in naira, four districts, and a police force that notices bad driving." />
              <div className="boot-actions">
                <button type="button" className="pill-cta" onClick={enterCity}>
                  Take the cab
                </button>
              </div>
            </div>
            <ol>
              <li>
                <strong>01 Fares</strong> Pick people up and drop them where
                they asked.
              </li>
              <li>
                <strong>02 Districts</strong> Clinic Row, Tech Quarter, Marina,
                Ajah Market.
              </li>
              <li>
                <strong>03 The police</strong> Heat rises when the driving gets
                loud.
              </li>
            </ol>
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
              <h2>Tell me what you're building.</h2>
              <p className="prose-line">Send a short note. I read it myself.</p>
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
                  <strong>{PROFILE.address}</strong>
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
