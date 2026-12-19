import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useProgress } from "@react-three/drei";
import {
  BIO,
  EDUCATION,
  JOBS,
  PROFILE,
  PROJECTS,
  SKILLS,
  jobById,
  naira,
  projectById,
} from "../content";
import { DISTRICTS } from "../cityData";
import { live, touch } from "../live";
import { STATIONS, useGame } from "../state";
import { MemoryGame, OrbitGame } from "./ArcadeGames";
import { ProjectDetails } from "./ProjectDetails";

function studioPlace(x: number, z: number) {
  if (z < -8.4) return "Projects";
  if (z > 8.4) return "The desk";
  if (x > 8.4) return "The jobs";
  if (x < -8.4) return "Arcade";
  return "Hub";
}

const STUDIO_NOTES: Record<string, string> = {
  Hub: "North, the work. East, the jobs. West, the arcade. South, the desk.",
  Projects: "Walk up to a stand and open it.",
  "The jobs": "Four roles, along the east wall.",
  Arcade: "Orbit and Memory, on the machines.",
  "The desk": "Email and the CV. The city gate is just behind.",
};

function cityPlace(x: number, z: number) {
  let name = "Central Lagos";
  let best = 18;
  for (const district of DISTRICTS) {
    const dist = Math.hypot(district.x - x, district.z - z);
    if (dist < best) {
      best = dist;
      name = district.name;
    }
  }
  return name;
}

function useCoarse() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse), (max-width: 860px)");
    const apply = () => setOn(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return on;
}

export function Overlay() {
  const mode = useGame((s) => s.mode);
  const panel = useGame((s) => s.panel);
  const paused = useGame((s) => s.paused);
  const heat = useGame((s) => s.heat);
  const toast = useGame((s) => s.toast);
  const coarse = useCoarse();
  const { active, progress } = useProgress();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const game = useGame.getState();
      if (game.panel) game.setPanel(null);
      else if (game.mode !== "boot") game.togglePause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className={`overlay${mode === "studio" ? " is-studio" : ""}${coarse ? " coarse" : ""}`}
    >
      <div className={`vignette ${heat > 0 ? "hot" : ""}`} />
      {active && (
        <div className="world-load">
          <p>Opening the world</p>
          <b>{Math.round(progress)}%</b>
        </div>
      )}
      {mode !== "boot" && <Hud />}
      {panel && <Panels />}
      {paused && !panel && <Pause />}
      {toast && <div className="toast">{toast}</div>}
      {mode !== "boot" && !panel && !paused && <TouchControls />}
    </div>
  );
}

function Hud() {
  const mode = useGame((s) => s.mode);
  const fares = useGame((s) => s.fares);
  const earnings = useGame((s) => s.earnings);
  const heat = useGame((s) => s.heat);
  const ride = useGame((s) => s.ride);
  const visited = useGame((s) => Object.keys(s.visited).length);
  const escaped = useGame((s) => s.escaped);
  const cleared = useGame((s) => s.cleared);
  const [prompt, setPrompt] = useState("");
  const [place, setPlace] = useState("Hub");
  const [speed, setSpeed] = useState(0);

  useEffect(() => {
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (live.prompt !== prompt) setPrompt(live.prompt);
      const nextPlace =
        mode === "city"
          ? cityPlace(live.x, live.z)
          : studioPlace(live.x, live.z);
      if (nextPlace !== place) setPlace(nextPlace);
      const nextSpeed = Math.round(
        Math.abs(live.speed) * (mode === "city" ? 4 : 0),
      );
      if (nextSpeed !== speed) setSpeed(nextSpeed);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [mode, place, prompt, speed]);

  if (mode === "studio") return <StudioChrome place={place} prompt={prompt} />;

  return (
    <>
      <header className="topbar">
        <div>
          <strong>FAVOUR</strong>
          <span>{place}</span>
        </div>
        <ol className="goals">
          {cleared ? (
            <li className="done">Map cleared</li>
          ) : (
            <>
              <li className={fares >= 3 ? "done" : ""}>
                Fares {Math.min(fares, 3)}/3
              </li>
              <li className={visited >= 4 ? "done" : ""}>
                Districts {Math.min(visited, 4)}/4
              </li>
              <li className={escaped ? "done" : ""}>Lose the police</li>
            </>
          )}
        </ol>
      </header>
      <div className="prompt-wrap">
        {prompt ? (
          <div className="prompt">
            <kbd>E</kbd> {prompt}
          </div>
        ) : (
          <div className="hint">Drive. Pick people up. Don’t get caught.</div>
        )}
      </div>
      <footer className="bottombar">
        <Minimap />
        <div className="meters">
          <div className="stars" aria-label="Wanted level">
            {[0, 1, 2, 3, 4].map((index) => (
              <i key={index} className={index < heat ? "on" : ""} />
            ))}
          </div>
          <b>{speed}</b>
          <span>{naira(earnings)}</span>
          {ride && <em>{ride}</em>}
          <div className="meter-actions">
            <button
              type="button"
              className="texty"
              onClick={() => useGame.getState().setMode("boot")}
            >
              Portfolio
            </button>
            <button
              type="button"
              className="texty"
              onClick={() => useGame.getState().togglePause()}
            >
              Pause
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

function StudioChrome({ place, prompt }: { place: string; prompt: string }) {
  return (
    <>
      <header className="studio-top">
        <div>
          <p className="studio-place">
            <i />
            {place}
          </p>
          <p className="studio-note">{STUDIO_NOTES[place]}</p>
        </div>
        <div className="studio-actions">
          <button
            type="button"
            onClick={() => useGame.getState().togglePause()}
          >
            Pause
          </button>
          <button
            type="button"
            className="pill"
            onClick={() => useGame.getState().setMode("boot")}
          >
            Exit
          </button>
        </div>
      </header>
      <div className="reticle" aria-hidden="true" />
      {prompt && (
        <div className="prompt-wrap">
          <div className="prompt">
            <kbd>E</kbd>
            {prompt}
          </div>
        </div>
      )}
      <footer className="studio-foot">
        <p className="studio-keys">
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd>
          <span>walk</span>
          <kbd>E</kbd>
          <span>open</span>
        </p>
        <Minimap />
      </footer>
    </>
  );
}

function Minimap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mode = useGame((s) => s.mode);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const canvas = ref.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const size = canvas.width;
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "rgba(8, 10, 14, 0.92)";
      if (mode !== "studio") ctx.fillRect(0, 0, size, size);
      const project = (x: number, z: number, span: number) => [
        size / 2 + (x / span) * (size * 0.46),
        size / 2 + (z / span) * (size * 0.46),
      ];
      if (mode === "studio") {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(247, 243, 234, 0.16)";
        ctx.lineWidth = 1;
        ctx.stroke();
        const marks = [
          { x: 0, z: -16, color: "#7ed9cb", label: "Work" },
          { x: 16, z: 0, color: "#f0b45c", label: "Jobs" },
          { x: -16, z: 0, color: "#e7a3b8", label: "Play" },
          { x: 0, z: 16, color: "#9ec9ee", label: "Desk" },
        ];
        ctx.font = "600 13px Outfit, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const mark of marks) {
          const [mx, mz] = project(mark.x, mark.z, 34);
          ctx.fillStyle = mark.color;
          ctx.beginPath();
          ctx.arc(mx, mz, 4, 0, Math.PI * 2);
          ctx.fill();
          const lx = size / 2 + (mx - size / 2) * 1.55;
          const lz = size / 2 + (mz - size / 2) * 1.55;
          ctx.fillText(mark.label, lx, lz);
        }
        const [px, pz] = project(live.x, live.z, 34);
        ctx.save();
        ctx.translate(px, pz);
        ctx.rotate(-live.yaw);
        ctx.fillStyle = "#f7f3ea";
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(4.5, 6);
        ctx.lineTo(-4.5, 6);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.strokeStyle = "rgba(226,161,74,0.35)";
        ctx.lineWidth = 2;
        for (const step of [-65, -39, -13, 13, 39, 65]) {
          const [x1, y1] = project(-90, step, 120);
          const [x2, y2] = project(90, step, 120);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const [vx1, vy1] = project(step, -90, 120);
          const [vx2, vy2] = project(step, 90, 120);
          ctx.beginPath();
          ctx.moveTo(vx1, vy1);
          ctx.lineTo(vx2, vy2);
          ctx.stroke();
        }
        for (const marker of live.markers) {
          const [mx, mz] = project(marker.x, marker.z, 120);
          ctx.fillStyle =
            marker.k === "c"
              ? "#ff5a4a"
              : marker.k === "d"
                ? "#e2a14a"
                : "#8ee0d4";
          ctx.fillRect(mx - 2, mz - 2, 4, 4);
        }
        const [px, pz] = project(live.x, live.z, 120);
        ctx.save();
        ctx.translate(px, pz);
        ctx.rotate(-live.yaw);
        ctx.fillStyle = "#f4efe4";
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(-4.5, -6);
        ctx.lineTo(4.5, -6);
        ctx.fill();
        ctx.restore();
      }
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [mode]);
  return (
    <canvas
      ref={ref}
      className={mode === "studio" ? "minimap compass" : "minimap"}
      width={168}
      height={168}
    />
  );
}

function Panels() {
  const panel = useGame((s) => s.panel);
  if (!panel) return null;
  return (
    <div className="scrim" onClick={() => useGame.getState().setPanel(null)}>
      <div className="sheet" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="close"
          onClick={() => useGame.getState().setPanel(null)}
        >
          Close
        </button>
        {panel.kind === "project" && <ProjectPanel id={panel.id} />}
        {panel.kind === "job" && <JobPanel id={panel.id} />}
        {panel.kind === "about" && <AboutPanel />}
        {panel.kind === "contact" && <ContactPanel />}
        {panel.kind === "arcade" && (
          <>
            <p className="eyebrow">
              {panel.game === "orbit" ? "Orbit Run" : "Signal Match"}
            </p>
            {panel.game === "orbit" ? <OrbitGame /> : <MemoryGame />}
          </>
        )}
        {panel.kind === "busted" && <Busted />}
      </div>
    </div>
  );
}

function ProjectPanel({ id }: { id: string }) {
  const project = projectById(id) ?? PROJECTS[0];
  return (
    <div className="project-view">
      <article>
        <p className="eyebrow">{project.tag}</p>
        <h2>{project.name}</h2>
        <img src={project.image} alt="" />
        <p>{project.summary}</p>
        <ProjectDetails project={project} />
        {project.url && (
          <a
            className="solid"
            href={project.url}
            target="_blank"
            rel="noreferrer"
          >
            Open the site
          </a>
        )}
      </article>
      <div className="project-picks">
        {PROJECTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === project.id ? "on" : ""}
            onClick={() => useGame.getState().openProject(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function JobPanel({ id }: { id: string }) {
  const job = jobById(id) ?? JOBS[0];
  return (
    <article className="prose">
      <p className="eyebrow">{job.dates}</p>
      <h2>{job.role}</h2>
      <p className="place">{job.place}</p>
      <p>{job.summary}</p>
      <div className="job-row">
        {JOBS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === job.id ? "on" : ""}
            onClick={() => useGame.getState().openJob(item.id)}
          >
            {item.place}
          </button>
        ))}
      </div>
    </article>
  );
}

function AboutPanel() {
  return (
    <article className="prose">
      <p className="eyebrow">{PROFILE.city}</p>
      <h2>{PROFILE.short}</h2>
      {BIO.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <h3>Work</h3>
      <ul className="plain">
        {JOBS.map((job) => (
          <li key={job.id}>
            <b>{job.place}</b> · {job.role} · {job.dates}
          </li>
        ))}
      </ul>
      <h3>Education</h3>
      <ul className="plain">
        {EDUCATION.map((item) => (
          <li key={item.title}>
            <b>{item.title}</b> · {item.place}. {item.summary}
          </li>
        ))}
      </ul>
      <p className="skills">{SKILLS.join("  ·  ")}</p>
    </article>
  );
}

function ContactPanel() {
  return (
    <article className="prose">
      <p className="eyebrow">The desk</p>
      <h2>Say hello.</h2>
      <p>
        <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
      </p>
      {PROFILE.phones.map((phone) => (
        <p key={phone}>
          <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
        </p>
      ))}
      <p>{PROFILE.address}</p>
      <div className="boot-actions">
        <a
          className="solid"
          href={`mailto:${PROFILE.email}?subject=Hello%20Favour`}
        >
          Email Favour
        </a>
        <a href={PROFILE.resume} download>
          Download CV
        </a>
        <a href={PROFILE.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
    </article>
  );
}

function Busted() {
  return (
    <article className="prose busted">
      <p className="eyebrow">Pulled over</p>
      <h2>The fare can wait.</h2>
      <p>
        They caught the cab. A ₦500 dent if you had it, then you’re back at the
        studio gate.
      </p>
      <button
        type="button"
        className="solid"
        onClick={() => useGame.getState().setPanel(null)}
      >
        Drive on
      </button>
    </article>
  );
}

function Pause() {
  const muted = useGame((s) => s.muted);
  const day = useGame((s) => s.day);
  const station = useGame((s) => s.station);
  const mode = useGame((s) => s.mode);
  const game = useGame.getState();
  return (
    <div className="scrim">
      <div className="sheet pause">
        <p className="eyebrow">Paused</p>
        <h2>The world is holding.</h2>
        <div className="boot-actions column">
          <button
            type="button"
            className="solid"
            onClick={() => game.togglePause()}
          >
            Resume
          </button>
          <button type="button" onClick={() => game.setMode("boot")}>
            Back to the portfolio
          </button>
          {mode === "studio" && (
            <button type="button" onClick={() => game.setMode("city")}>
              Take the cab
            </button>
          )}
          <button type="button" onClick={() => game.toggleMute()}>
            {muted ? "Unmute" : "Mute"}
          </button>
          {mode === "city" && (
            <button type="button" onClick={() => game.toggleDay()}>
              {day ? "Night" : "Day"}
            </button>
          )}
          {mode === "city" && (
            <button type="button" onClick={() => game.cycleStation()}>
              Radio · {STATIONS[station]}
            </button>
          )}
        </div>
        {mode === "studio" ? (
          <ul className="legend">
            <li>
              <kbd>WASD</kbd> walk
            </li>
            <li>
              <kbd>Drag</kbd> look
            </li>
            <li>
              <kbd>E</kbd> open
            </li>
            <li>
              <kbd>Space</kbd> jump
            </li>
          </ul>
        ) : (
          <ul className="legend">
            <li>
              <kbd>WASD</kbd> drive
            </li>
            <li>
              <kbd>Space</kbd> brake
            </li>
            <li>
              <kbd>Shift</kbd> nitro
            </li>
            <li>
              <kbd>H</kbd> horn
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}

function TouchControls() {
  const coarse = useCoarse();
  const mode = useGame((s) => s.mode);
  if (!coarse) return null;
  return (
    <div className="touch">
      <Joystick />
      <div className="touch-actions">
        {mode === "studio" && (
          <>
            <button
              type="button"
              onPointerDown={() => {
                touch.look = 1;
              }}
              onPointerUp={() => {
                touch.look = 0;
              }}
              onPointerLeave={() => {
                touch.look = 0;
              }}
            >
              ↺
            </button>
            <button
              type="button"
              onPointerDown={() => {
                touch.look = -1;
              }}
              onPointerUp={() => {
                touch.look = 0;
              }}
              onPointerLeave={() => {
                touch.look = 0;
              }}
            >
              ↻
            </button>
            <button
              type="button"
              onPointerDown={() => {
                touch.jump = true;
              }}
              onPointerUp={() => {
                touch.jump = false;
              }}
            >
              Jump
            </button>
          </>
        )}
        {mode === "city" && (
          <>
            <button
              type="button"
              onPointerDown={() => {
                touch.brake = true;
              }}
              onPointerUp={() => {
                touch.brake = false;
              }}
            >
              Brake
            </button>
            <button
              type="button"
              onPointerDown={() => {
                touch.nitro = true;
              }}
              onPointerUp={() => {
                touch.nitro = false;
              }}
            >
              Nitro
            </button>
          </>
        )}
        <button
          type="button"
          className="solid"
          onPointerDown={() => {
            touch.interact = true;
          }}
        >
          {mode === "studio" ? "Open" : "E"}
        </button>
      </div>
    </div>
  );
}

function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (event: ReactPointerEvent) => {
    const rect = base.current?.getBoundingClientRect();
    if (!rect) return;
    let dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    let dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const mag = Math.hypot(dx, dy) || 1;
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    touch.x = dx;
    touch.y = -dy;
    setKnob({ x: dx * 28, y: dy * 28 });
  };
  const end = () => {
    touch.x = 0;
    touch.y = 0;
    setKnob({ x: 0, y: 0 });
  };
  return (
    <div
      className="stick"
      ref={base}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <i style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}
