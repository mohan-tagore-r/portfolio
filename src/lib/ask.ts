/** Keyword search over resume facts. It only ever returns text that is already in the profile. */
export interface Fact {
  text: string;
  source: string;
  href: string;
  /** Extra words that should match this fact. */
  tags?: string;
}

/** A set answer, used when one of its phrases appears in the question. */
export interface SetAnswer {
  phrases: string[];
  lines: string[];
  href: string;
}

const STOP = new Set(
  'a an and are as at be been by can could did do does for from had has have he her him his how i in into is it its me mohan my of on or r she tagore tell that the their them they this to us was were what when where which who why will with would you your about any much many experience experienced know knows use used work worked'.split(' '),
);

const SYNONYMS: Record<string, string> = {
  k8s: 'kubernetes', postgres: 'postgresql', mongo: 'mongodb', elastic: 'elasticsearch', rabbit: 'rabbitmq',
  queue: 'rabbitmq', lead: 'leadership', leader: 'leadership', led: 'leadership', manage: 'leadership',
  manager: 'leadership', people: 'team', llm: 'ai', genai: 'ai', job: 'role', jobs: 'role', roles: 'role',
  position: 'role', company: 'employer', companies: 'employer', college: 'education', degree: 'education',
  university: 'education', study: 'education', studied: 'education', hire: 'contact', reach: 'contact',
  mail: 'email', speed: 'latency', fast: 'latency', performance: 'latency', scale: 'users', outage: 'incident',
  outages: 'incident', db: 'database', databases: 'database', award: 'awards', before: 'previous', earlier: 'previous', previously: 'previous', skill: 'skills', stack: 'skills',
};

const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);

export const tokenize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w));

const PERSON: Record<string, string> = { mohan: 'you', he: 'you', she: 'you', they: 'you', him: 'you', them: 'you', his: 'your', her: 'your', their: 'your' };

export function findSetAnswer(question: string, answers: SetAnswer[]): SetAnswer | undefined {
  const words = question
    .toLowerCase()
    .replace(/mohan( tagore( r)?)?['’]s/g, 'your')
    .replace(/mohan tagore( r\b)?/g, 'mohan')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => PERSON[w] ?? w);
  const text = ` ${words.join(' ')} `;
  return answers.find((a) =>
    a.phrases.some((p) => (p.endsWith('$') ? text.endsWith(` ${p.slice(0, -1)} `) : text.includes(` ${p} `))));
}

/** Speech recognition splits names: "rabbit mq" becomes "rabbitmq" if the facts know the joined word. */
function joinSplitWords(words: string[], known: Set<string>): string[] {
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const pair = words[i]! + (words[i + 1] ?? '');
    const joined = SYNONYMS[pair] ?? pair;
    if (i + 1 < words.length && known.has(joined)) {
      out.push(joined);
      i++;
    } else out.push(words[i]!);
  }
  return out;
}

export function ask(question: string, facts: Fact[], limit = 3): Fact[] {
  const known = new Set(facts.flatMap((f) => tokenize(`${f.text} ${f.tags ?? ''}`)));
  const terms = [...new Set(joinSplitWords(tokenize(question), known))].map((w) => [stem(w), ...(SYNONYMS[w] ? [stem(SYNONYMS[w])] : [])]);
  if (!terms.length) return [];

  const docs = facts.map((f) => ({
    fact: f,
    body: new Set(tokenize(f.text).map(stem)),
    tags: new Set(tokenize(f.tags ?? '').map(stem)),
  }));
  const rarity = (alts: string[]) => {
    const n = docs.filter((d) => alts.some((a) => d.body.has(a) || d.tags.has(a))).length;
    return n ? Math.log(1 + docs.length / n) : 0;
  };
  const weights = terms.map(rarity);

  const scored = docs
    .map((d) => ({
      fact: d.fact,
      score: terms.reduce((sum, alts, i) => {
        const hit = alts.some((a) => d.tags.has(a)) ? 1.5 : alts.some((a) => d.body.has(a)) ? 1 : 0;
        return sum + hit * weights[i]!;
      }, 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  const best = scored[0]?.score ?? 0;
  return scored.filter((s) => s.score >= best * 0.6).slice(0, limit).map((s) => s.fact);
}
