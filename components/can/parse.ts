/** A small plain-English search reader. It runs in the page and sends nothing anywhere. */
const titles: [RegExp, string][] = [
  [/marketing (leader|head|director|manager)s?|heads? of marketing|cmos?\b/i, "Head of Marketing, Marketing Director, CMO"],
  [/sales (leader|head|director|manager)s?|heads? of sales/i, "Head of Sales, Sales Director, VP Sales"],
  [/founders?|co-?founders?|ceos?\b|owners?/i, "Founder, Co-founder, CEO, Owner"],
  [/\bhr\b|people (leader|head|manager)s?|human resources/i, "HR Manager, Head of People, HR Director"],
  [/finance (leader|head|director|manager)s?|cfos?\b/i, "CFO, Finance Director, Head of Finance"],
  [/ctos?\b|engineering (leader|head|manager)s?|tech(nical)? leaders?/i, "CTO, VP Engineering, Head of Engineering"],
  [/operations (leader|head|director|manager)s?|coos?\b/i, "COO, Head of Operations, Operations Director"],
];
const places: [RegExp, string][] = [
  [/\buk\b|united kingdom|britain|british/i, "United Kingdom"], [/\blondon\b/i, "London"], [/\busa?\b|united states|america/i, "United States"],
  [/\bindian?\b/i, "India"], [/bengaluru|bangalore/i, "Bengaluru"], [/german/i, "Germany"], [/\bfrance\b|french/i, "France"], [/\buae\b|dubai/i, "United Arab Emirates"],
  [/singapore/i, "Singapore"], [/australia/i, "Australia"], [/canad/i, "Canada"], [/\beurope/i, "Europe"], [/ireland|irish/i, "Ireland"],
];
const fields: [RegExp, string][] = [
  [/software|saas/i, "Computer software"], [/fintech|financial|banks?\b/i, "Financial services"], [/agenc(y|ies)/i, "Marketing and advertising"],
  [/health|medical|clinics?/i, "Hospital and health care"], [/retail|e-?commerce|shops?\b/i, "Retail"], [/manufactur/i, "Manufacturing"],
  [/real estate|property/i, "Real estate"], [/consult/i, "Management consulting"], [/school|education|training/i, "Education and training"], [/logistic|shipping/i, "Logistics"],
];
const all = (list: [RegExp, string][], s: string) => list.filter(([r]) => r.test(s)).map(([, v]) => v).join(", ");

function size(s: string) {
  const n = s.replace(/(\d),(\d)/g, "$1$2");
  let m = n.match(/(\d+)\s*(?:to|-|–|and)\s*(\d+)/i);
  if (m) return `${m[1]} to ${m[2]}`;
  m = n.match(/(?:under|below|fewer than|less than|up to)\s*(\d+)/i);
  if (m) return `Up to ${m[1]}`;
  m = n.match(/(?:over|above|more than|at least)\s*(\d+)/i);
  return m ? `${m[1]} or more` : "";
}

export const readSearch = (s: string) => [
  { name: "Job title", value: all(titles, s) },
  { name: "Location", value: all(places, s) },
  { name: "Industry", value: all(fields, s) },
  { name: "Employees", value: size(s) },
];

/** The parts of the sentence the reader understood, as [start, end] pairs, so they can be marked in place. */
export function understood(s: string): [number, number][] {
  const out: [number, number][] = [];
  const sizes = [/(?:under|below|fewer than|less than|up to|over|above|more than|at least)\s*[\d,]+(?: people| staff| employees)?/i, /[\d,]+\s*(?:to|-|–|and)\s*[\d,]+(?: people| staff| employees)?/i];
  for (const r of [...titles, ...places, ...fields].map(([r]) => r).concat(sizes)) {
    const m = r.exec(s);
    if (!m) continue;
    // finish the word the match stopped in
    let end = m.index + m[0].length;
    while (/[a-z]/i.test(s[end] ?? "") && /[a-z]$/i.test(m[0])) end++;
    if (!out.some(([a, b]) => m.index < b && end > a)) out.push([m.index, end]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}
