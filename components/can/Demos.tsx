"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoId } from "@/content/can";
import { readSearch, understood } from "./parse";

/** Six things to try. All names and numbers in them are made up, and each says so. Nothing leaves the page. */

const examples = [
  "Marketing leaders at UK software companies with 50 to 200 people",
  "Founders of agencies in Dubai, under 30 people",
  "HR managers in India at manufacturing companies with over 500 people",
];

/** The sentence with the understood words marked. It lies exactly under the text field. */
function Marked({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const [a, b] of understood(text)) { out.push(text.slice(at, a), <mark key={text.slice(a, b)}>{text.slice(a, b)}</mark>); at = b; }
  return <div className="d-marks" aria-hidden="true">{out}{text.slice(at)}</div>;
}

function Search({ live }: { live: boolean }) {
  const [text, setText] = useState(examples[0]);
  const [mine, setMine] = useState(false);
  const found = readSearch(text);

  // The first time it comes into view, the example types itself. Touching the field stops that.
  useEffect(() => {
    if (!live || mine) return;
    let n = 0;
    const t = setInterval(() => { n += 1; setText(examples[0].slice(0, n)); if (n >= examples[0].length) clearInterval(t); }, 32);
    return () => clearInterval(t);
  }, [live, mine]);
  const write = (s: string) => { setMine(true); setText(s); };
  return (
    <div className="sheet d-search">
      <label htmlFor="d-search" className="d-q">Who do you want to reach?</label>
      <div className="d-field">
        <Marked text={text} />
        <textarea id="d-search" rows={2} maxLength={160} spellCheck={false} value={text} onFocus={() => { if (!mine) write(examples[0]); }} onChange={(e) => write(e.target.value.replace(/\n/g, " "))} />
      </div>
      <dl aria-live={mine ? "polite" : "off"}>
        {found.map((f) => <div key={f.name}><dt>{f.name}</dt><dd key={f.value} data-empty={!f.value}>{f.value || "Any"}</dd></div>)}
      </dl>
      <p className="d-try">Try: {examples.slice(1).map((x) => <button key={x} type="button" onClick={() => write(x)}>{x}</button>)}</p>
    </div>
  );
}

const mails = {
  came: { subject: "The template from Thursday", body: ["Hi Maya,", "Thanks for staying to the end on Thursday. Here is the template we worked through.", "You asked how it fits a team of six. Shall we look at yours together for 20 minutes?"], button: "Choose a time" },
  missed: { subject: "The 12 minutes worth watching", body: ["Hi Maya,", "You couldn't make it on Thursday, so I won't send you the whole hour.", "This is the part people asked about most. If it's useful, the next session is on the 14th."], button: "Watch 12 minutes" },
};
function Webinar() {
  const [who, setWho] = useState<keyof typeof mails>("came");
  const m = mails[who];
  return (
    <div className="d-webinar">
      <div className="d-seg" role="group" aria-label="Did Maya come to the webinar?">
        <button type="button" aria-pressed={who === "came"} onClick={() => setWho("came")}>Maya came</button>
        <button type="button" aria-pressed={who === "missed"} onClick={() => setWho("missed")}>Maya missed it</button>
      </div>
      <div className="sheet d-mail" key={who} aria-live="polite">
        <p className="d-subject">{m.subject}</p>
        {m.body.map((b) => <p key={b}>{b}</p>)}
        <p><span className="d-fake">{m.button}</span></p>
      </div>
    </div>
  );
}

const replies = [
  { from: "Daniel", text: "Sounds useful. Can you show me how it works?", verdict: "Interested", draft: "Happy to. Would a 20-minute call on Thursday suit you?", next: "Alert the team now" },
  { from: "Aisha", text: "Not this quarter. Maybe after March.", verdict: "Later", draft: "That makes sense. Shall I write again in April?", next: "Remind me in April" },
  { from: "Tom", text: "I don't handle this, sorry.", verdict: "Wrong person", draft: "Thanks for telling me. Who would be the right person to ask?", next: "Look for the right contact" },
];
function Replies() {
  const [i, setI] = useState(0);
  const r = replies[i];
  return (
    <div className="d-replies">
      <ul>
        {replies.map((x, n) => (
          <li key={x.from}><button type="button" aria-pressed={n === i} onClick={() => setI(n)}><span>{x.from}</span>{x.text}</button></li>
        ))}
      </ul>
      <div className="sheet" aria-live="polite" key={i}>
        <p className="d-verdict">{r.verdict}</p>
        <p className="d-draft">{r.draft}</p>
        <p className="d-note">Draft, waiting for a person. Next: {r.next.toLowerCase()}</p>
      </div>
    </div>
  );
}

const drafts = [
  "Most lead lists fail before the first email. Here are three checks to run first.",
  "We asked who should not be on the list. It was the best question of the project.",
  "A small list you trust beats a big one you don't.",
];
function Content() {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="d-drafts" data-picked={pick !== null}>
      {drafts.map((d, n) => (
        <button key={d} type="button" className="sheet" aria-pressed={pick === n} onClick={() => setPick(pick === n ? null : n)}>
          {pick === n ? <span className="d-stamp" aria-hidden="true">Approved</span> : null}
          <span className="d-post">{d}</span>
          <span className="d-note">{pick === null ? "Approve this one" : pick === n ? "Approved. Goes out Tuesday, 9:00" : "Not used"}</span>
        </button>
      ))}
    </div>
  );
}

const plan = [
  { day: "Mon", channel: "Email", text: "A short note about her team's hiring page" },
  { day: "Wed", channel: "LinkedIn", text: "A connection request that mentions the note" },
  { day: "Fri", channel: "WhatsApp", text: "One question, only if she has agreed to it" },
];
function Channels() {
  const [at, setAt] = useState<number | null>(null);
  return (
    <div className="sheet d-week">
      <p className="d-q">Maya, Head of Operations</p>
      <ol>
        {plan.map((p, n) => {
          const off = at !== null && n > at;
          return (
            <li key={p.day} data-off={off}>
              <span>{p.day}</span>
              <div><p className="d-ch">{p.channel}</p><p>{off ? "Not sent. She has already answered" : p.text}</p></div>
              <button type="button" aria-pressed={at === n} onClick={() => setAt(at === n ? null : n)} disabled={off}>{at === n ? "She replied" : "She replies here"}</button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const pay = 36000, days = 30;
const money = (n: number) => Math.round(n).toLocaleString("en-IN");
function Tool() {
  const [leave, setLeave] = useState(2);
  const cut = (pay / days) * leave;
  return (
    <div className="sheet d-tool">
      <p className="d-bar">Payroll, December</p>
      <div>
        <p className="d-q">Unpaid leave</p>
        <div className="d-step">
          <button type="button" aria-label="One day less" onClick={() => setLeave(Math.max(0, leave - 1))} disabled={leave === 0}>&minus;</button>
          <output aria-live="polite">{leave} {leave === 1 ? "day" : "days"}</output>
          <button type="button" aria-label="One day more" onClick={() => setLeave(Math.min(10, leave + 1))} disabled={leave === 10}>+</button>
        </div>
        <dl>
          <div><dt>Monthly salary</dt><dd>₹{money(pay)}</dd></div>
          <div><dt>Deduction</dt><dd>₹{money(cut)}</dd></div>
          <div><dt>To pay</dt><dd>₹{money(pay - cut)}</dd></div>
        </dl>
      </div>
    </div>
  );
}

const map: Record<DemoId, { el: (p: { live: boolean }) => React.ReactNode; note: string }> = {
  search: { el: Search, note: "Try it: change the sentence. This is a small version that reads common words. The full one uses AI." },
  webinar: { el: Webinar, note: "Try it: made-up people and messages" },
  replies: { el: Replies, note: "Try it: choose a reply. Made-up messages" },
  content: { el: Content, note: "Try it: approve a draft. Made-up posts" },
  channels: { el: Channels, note: "Try it: an example of how the week changes when she replies" },
  tool: { el: Tool, note: "Try it: a drawing of the idea, with made-up figures" },
};

export function Demo({ id }: { id: DemoId }) {
  const D = map[id].el;
  const set = useRef<HTMLDivElement>(null);
  // The coloured paper rolls down once, when the section arrives. Without JavaScript or with reduced motion it is simply there.
  const [paper, setPaper] = useState<"there" | "up" | "down">("there");
  useEffect(() => {
    const el = set.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.6) return;
    setPaper("up");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPaper("down"); io.disconnect(); } }, { rootMargin: "0px 0px -28% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={set} className="set" data-demo={id} data-paper={paper}>
      <span className="set-paper" aria-hidden="true" />
      <D live={paper === "down"} />
      <p className="set-note">{map[id].note}</p>
    </div>
  );
}
