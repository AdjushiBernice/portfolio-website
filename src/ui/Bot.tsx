import { useState, type FormEvent } from "react";
import { JOBS, PROFILE, PROJECTS, SKILLS } from "../content";

type Note = { from: "fa" | "you"; text: string };

const PROMPTS = [
  "Where are you based?",
  "What can you build?",
  "What is the studio?",
  "How do I reach you?",
];

function answer(raw: string) {
  const q = raw.toLowerCase();
  if (/studio|room|walk|arcade|astronaut/.test(q)) {
    return "The studio is a set of rooms you can walk: projects, jobs, two arcade machines, and a desk with the CV. Enter it from the studio section. Exit returns you to the page. The city gate inside the studio is the cab.";
  }
  if (/cab|drive|city|police|fare|taxi/.test(q)) {
    return "The city-driving experiment is optional and sits below the contact section.";
  }
  if (/where|based|lagos|live|location|ajah/.test(q)) {
    return `Favour is based in ${PROFILE.city}.`;
  }
  if (/email|phone|reach|contact|hire|call/.test(q)) {
    return `Email ${PROFILE.email}, or call ${PROFILE.phones.join(" or ")}.`;
  }
  if (/skill|stack|react|tool|build|what can/.test(q)) {
    return `Favour builds the screen and the server behind it: ${SKILLS.join(", ")}.`;
  }
  if (/job|experience|history|role|cloud clinic/.test(q)) {
    return JOBS.map(
      (job) => `${job.role} at ${job.place} (${job.dates}).`,
    ).join(" ");
  }
  const hit = PROJECTS.find((project) =>
    q.includes(project.name.toLowerCase()),
  );
  if (hit) return `${hit.name}. ${hit.summary}`;
  if (/project|work|site|portfolio/.test(q)) {
    return `Selected projects include ${PROJECTS.slice(0, 5)
      .map((project) => project.name)
      .join(
        ", ",
      )}. Choose a project in the projects section to see its details.`;
  }
  return "Ask about the work, the stack, the cab, or how to reach Favour. If you want a reply from Favour, leave a note.";
}

export function Bot() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Note[]>([
    {
      from: "fa",
      text: "Hi. I can talk about the work, the cab, and how to reach Favour.",
    },
  ]);

  const ask = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setDraft("");
    setMessages((items) => [...items, { from: "you", text: clean }]);
    window.setTimeout(() => {
      setMessages((items) => [...items, { from: "fa", text: answer(clean) }]);
    }, 280);
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const body = `${message}\n\n— ${name}\n${email}`;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Note from ${name || "the site"}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="bot">
      {open && (
        <section
          id="portfolio-assistant"
          className="bot-panel"
          aria-label="Portfolio assistant"
        >
          <header>
            <strong>FA</strong>
            <span>Favour's assistant</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the chat"
            >
              ×
            </button>
          </header>
          <div className="bot-log" aria-live="polite" aria-relevant="additions">
            {messages.map((item, index) => (
              <p key={`${item.from}-${index}`} className={item.from}>
                {item.text}
              </p>
            ))}
          </div>
          <div className="bot-chips">
            {PROMPTS.map((prompt) => (
              <button key={prompt} type="button" onClick={() => ask(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
          <form
            className="bot-ask"
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about the work"
              aria-label="Ask FA"
            />
            <button type="submit">Ask</button>
          </form>
          <button
            type="button"
            className="bot-note"
            onClick={() => setNote((value) => !value)}
          >
            {note ? "Hide the note" : "Leave a note for Favour"}
          </button>
          {note && (
            <form className="bot-brief" onSubmit={send}>
              <input
                name="name"
                required
                placeholder="Your name"
                aria-label="Your name"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                aria-label="Email"
              />
              <textarea
                name="message"
                required
                rows={3}
                placeholder="What are you building?"
                aria-label="What are you building?"
              />
              <button type="submit" className="solid">
                Send to Favour
              </button>
            </form>
          )}
        </section>
      )}
      <button
        type="button"
        className="bot-launcher"
        aria-label={
          open ? "Close portfolio assistant" : "Open portfolio assistant"
        }
        aria-controls="portfolio-assistant"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="14" y="18" width="36" height="30" rx="12" fill="#e2a14a" />
          <rect x="20" y="26" width="24" height="12" rx="6" fill="#1a1208" />
          <circle cx="28" cy="32" r="2.2" fill="#8ee0d4" />
          <circle cx="36" cy="32" r="2.2" fill="#8ee0d4" />
          <rect x="30" y="8" width="4" height="10" rx="2" fill="#f4efe4" />
          <circle cx="32" cy="7" r="3" fill="#8ee0d4" />
          <rect x="8" y="28" width="8" height="8" rx="3" fill="#f4efe4" />
          <rect x="48" y="28" width="8" height="8" rx="3" fill="#f4efe4" />
        </svg>
      </button>
    </div>
  );
}
