/** Drawn examples with made-up data. Each says so in its caption. They show the idea, not a screenshot. */

const filters = [
  { name: "Job title", value: "Head of Marketing, Marketing Director, CMO" },
  { name: "Location", value: "United Kingdom" },
  { name: "Industry", value: "Computer software" },
  { name: "Employees", value: "50 to 200" },
];

export function SearchExample() {
  return (
    <figure className="example">
      <p className="ask-line">
        &ldquo;<mark>Marketing leaders</mark> at <mark>UK</mark> <mark>software companies</mark> with <mark>50 to 200 people</mark>&rdquo;
      </p>
      <dl className="filters mt-2">
        {filters.map((f) => (
          <div key={f.name}>
            <dt className="label">{f.name}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="flow-cap">An example: the sentence goes in, the search filters come out</figcaption>
    </figure>
  );
}

const replies = [
  { text: "Sounds useful. Can you show me how it works?", verdict: "Worth pursuing", hot: true, draft: "Happy to. Would a 20-minute call on Thursday suit you?", next: "The team is alerted" },
  { text: "Not this quarter. Maybe after March.", verdict: "Later", draft: "That makes sense. Shall I write again in April?" },
  { text: "I don't handle this, sorry.", verdict: "Wrong person", draft: "Thanks for telling me. Who would be the right person to ask?" },
];

export function RepliesExample() {
  return (
    <figure className="example">
      <ul className="replies">
        {replies.map((r) => (
          <li key={r.text}>
            <blockquote>{r.text}</blockquote>
            <div>
              <p><span className="verdict" data-hot={r.hot ?? false}>{r.verdict}</span></p>
              <p className="mt-2 text-[0.9375rem]"><span className="text-[var(--fg-3)]">Draft: </span>{r.draft}</p>
              {r.next ? <p className="small mt-1 font-medium">{r.next}</p> : null}
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="flow-cap">An example with made-up messages: the reply, what AI makes of it, and the draft</figcaption>
    </figure>
  );
}

/** One list, three channels: a drawing of the idea. */
export function ChannelsDrawing() {
  const rows = [["Email", 28], ["LinkedIn", 90], ["WhatsApp", 152]] as const;
  return (
    <svg viewBox="0 0 360 180" className="w-full max-w-[26rem]" role="img" aria-label="One list feeding email, LinkedIn and WhatsApp">
      {rows.map(([name, y]) => (
        <g key={name}>
          <path d={`M44 90 C130 90 120 ${y} 200 ${y}`} fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="208" cy={y} r="8" fill="var(--orange)" />
          <text x="230" y={y + 6} fontSize="18" fontWeight="500" fill="currentColor">{name}</text>
        </g>
      ))}
      <circle cx="30" cy="90" r="26" fill="currentColor" />
    </svg>
  );
}
