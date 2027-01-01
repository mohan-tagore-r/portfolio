/**
 * Picks Lucy's reply from src/data/lucy-playbook.json. Every word Lucy says comes from that file;
 * this module only decides which entry fits, and never edits or combines answers.
 */
export interface Entry {
  id: string;
  title: string;
  keywords: string[];
  questionVariants: string[];
  shortAnswer: string;
  detail: string;
  sectionLink: string;
  /** Topics this entry answers first when asked on their own, even if another entry fits better. */
  leadsFor?: string[];
  /** Entry offered as a "Related" link after answering one of those topics. */
  related?: string;
}
export interface Playbook {
  voice: { intro: string; self: { keywords: string[]; answer: string }; pronounsMeanMohan: string[] };
  entries: Entry[];
  /** `answer` is for off-limits questions, `noMatch` for anything the playbook does not cover. */
  fallback: { triggers: string[]; answer: string; noMatch: string };
  synonyms: Record<string, string>;
}
export interface Reply { kind: 'entry' | 'self' | 'offLimits' | 'noMatch'; id?: string; short: string; detail: string; link?: string; related?: { title: string; reply: Reply } }

/** Words that carry no topic. */
const FILLER = new Set(
  'a an and any anyone are as at be been both by can could d did do does for from get give good had hand hands has have hello hey hi how i in into is it its kind know knows known knowledge like long many me mohans much my of ok okay on or please r s she should show some tagore talk tell that the their them there these they this to type us use used using was we were what whats when where which whose will with work worked working works would yourself himself experience experienced area improve improved interested still'.split(' '),
);
/** Keywords in the playbook that mean something only when nothing more specific was asked. */
const SOFT = new Set(['who', 'about', 'why']);
/** Everyday words that are also keywords. One of these is not enough when half the question is about something else. */
const GENERIC = new Set('analysis app approach data design impact infrastructure job lead management people performance personal planning platform policy production rest retry role scale search summary team threads tools traffic users values video web workflow'.split(' ').map(stem));

/** Other ways to ask for a topic the playbook covers. These steer matching only and are never shown. */
const HINTS: Record<string, string> = {
  speciality: 'profile', specialty: 'profile', specialities: 'profile', specialise: 'profile', specialize: 'profile',
  specialised: 'profile', specialized: 'profile', specialist: 'profile', specialization: 'profile', specialisation: 'profile',
  expertise: 'profile', years: 'profile', based: 'profile', located: 'profile', location: 'profile',
  strengths: 'achievements', strength: 'achievements', accomplishments: 'achievements', projects: 'built', project: 'built',
  proud: 'achievements', industry: 'profile', industries: 'profile', domain: 'profile', domains: 'profile', senior: 'profile', live: 'profile',
  summarize: 'summary', summarise: 'summary', build: 'built', led: 'lead', managed: 'management', manage: 'management', technologies: 'stack', languages: 'stack',
  contact: 'available', email: 'available', mail: 'available', phone: 'available', linkedin: 'available', github: 'available', reach: 'available',
  resume: 'available', cv: 'available',
  study: 'education', studied: 'education', mentored: 'mentor', hired: 'hiring',
};

/** The same for whole phrases. "@" stands for any way of naming Mohan. */
const PHRASES: [string, string][] = [
  ['does @ do for a living', 'profile'], ['do @ do for a living', 'profile'], ['@ best at', 'profile'], ['what is @ good at', 'profile'], ['what are @ good at', 'profile'],
  ['kind of engineer', 'profile'], ['how experienced', 'profile'], ['is @ from', 'profile'], ['are @ from', 'profile'], ['system design', 'architecture'],
];
const GREETING = /^(hi|hey|hello|good (morning|afternoon|evening))( there)?( lucy)?$/;

function stem(w: string) {
  return w.length > 3 ? w.replace(/(ing|ed|es|s|e)$/, '') : w;
}

const words = (s: string) =>
  s.toLowerCase().replace(/['’]s\b/g, '').replace(/['’]/g, '').replace(/[^a-z0-9+#]+/g, ' ').trim().split(' ').filter(Boolean);

/** True when one letter is wrong, missing, extra or swapped with its neighbour. */
function oneTypoApart(a: string, b: string): boolean {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
    || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

export function createLucy(book: Playbook) {
  const pronouns = new Set(book.voice.pronounsMeanMohan);
  /** Any way of naming Mohan becomes "@", so "hire you" and "hiring him" are the same phrase. */
  const sequence = (ws: string[]) => ws.flatMap((w) => (w === '@' || pronouns.has(w) ? '@' : words(book.synonyms[w] ?? w).map(stem)));
  const fillerStems = new Set([...FILLER].map(stem));
  const isTopic = (w: string) => w !== '@' && w !== 'lucy' && !fillerStems.has(w) && !SOFT.has(w);

  const entries = book.entries.map((entry) => ({
    entry,
    title: new Set(words(entry.title).map(stem)),
    keywords: [...new Set(entry.keywords.map((k) => sequence(words(k)).join(' ')))].map((k) => k.split(' ')),
    variants: entry.questionVariants.map((v) => {
      const seq = sequence(words(v));
      return { raw: words(v).join(' '), exact: seq.filter((w) => w !== '@').join(' '), topics: new Set(seq.filter(isTopic)) };
    }),
  }));
  const vocabulary = new Set(
    [...book.entries.flatMap((e) => [...e.keywords, ...e.questionVariants]), ...Object.values(book.synonyms), ...book.fallback.triggers]
      .flatMap(words).concat(Object.keys(HINTS)),
  );
  const stems = new Set([...vocabulary].map(stem));

  /** "rabitmq" and "mongo db": fix one typo in longer words, and join words that speech recognition splits. */
  const tidy = (ws: string[]) => {
    const out: string[] = [];
    for (let i = 0; i < ws.length; i++) {
      const pair = ws[i]! + (ws[i + 1] ?? '');
      if (i + 1 < ws.length && pair.length > 4 && (vocabulary.has(pair) || book.synonyms[pair])) { out.push(pair); i++; } else out.push(ws[i]!);
    }
    return out.map((w) =>
      w.length < 6 || vocabulary.has(w) || stems.has(stem(w)) || FILLER.has(w) ? w : ([...vocabulary].find((k) => k.length >= 6 && oneTypoApart(w, k)) ?? w));
  };

  const offLimits: Reply = { kind: 'offLimits', short: book.fallback.answer, detail: '', link: '#contact' };
  const noMatch: Reply = { kind: 'noMatch', short: book.fallback.noMatch, detail: '' };
  const self: Reply = { kind: 'self', short: book.voice.self.answer, detail: '' };
  const found = (e: Entry): Reply => ({ kind: 'entry', id: e.id, short: e.shortAnswer, detail: e.detail, link: e.sectionLink });
  /** Positions in `text` covered by `phrase`, or none. */
  const cover = (text: string[], phrase: string[]) => {
    const at = text.findIndex((_, i) => phrase.every((w, n) => text[i + n] === w));
    return at < 0 ? [] : phrase.map((_, n) => at + n);
  };

  return function reply(question: string): Reply {
    const raw = tidy(words(question));
    const text = raw.join(' ');
    if (!raw.length) return noMatch;

    // "Who are you working for?" is about Mohan, so it must win over "who are you".
    const asWritten = entries.find((e) => e.variants.some((v) => v.raw === text));
    if (asWritten) return found(asWritten.entry);

    const noArticles = raw.filter((w) => !/^(an?|the)$/.test(w));
    const isSelf = GREETING.test(text) || book.voice.self.keywords.some((k) => {
      const at = cover(noArticles, words(k).filter((w) => w !== 'a'));
      return at.length > 0 && !sequence(noArticles.filter((_, i) => !at.includes(i))).some(isTopic);
    });
    if (isSelf) return self;

    const has = new Set(raw);
    if (book.fallback.triggers.some((t) => words(t).every((w) => has.has(w)))) return offLimits;

    const exact = sequence(raw).filter((w) => w !== '@').join(' ');
    const known = exact && entries.find((e) => e.variants.some((v) => v.exact === exact));
    if (known) return found(known.entry);

    let hinted = raw.map((w) => (pronouns.has(w) ? '@' : w)).join(' ');
    if (/^what (does|do) @ do$/.test(hinted)) hinted = 'profile';
    for (const [phrase, word] of PHRASES) hinted = ` ${hinted} `.replace(` ${phrase} `, ` ${word} `).trim();
    const seq = sequence(hinted.split(' ').map((w) => HINTS[w] ?? w));
    const asked = seq.flatMap((w, i) => (isTopic(w) ? i : []));
    // "who" and "about" count only when nothing more specific was asked.
    const soft = !asked.length;

    const topic = [...new Set(asked.map((i) => seq[i]))].join(' ');
    const lead = topic && book.entries.find((e) => e.leadsFor?.some((t) => sequence(words(t)).join(' ') === topic));
    if (lead) {
      const next = book.entries.find((e) => e.id === lead.related);
      return { ...found(lead), ...(next && { related: { title: next.title, reply: found(next) } }) };
    }

    const scored = entries.map(({ entry, title, keywords, variants }) => {
      const covered = new Set<number>();
      let points = 0, onlyGeneric = true;
      for (const k of keywords) {
        if (!soft && k.every((w) => SOFT.has(w))) continue;
        const at = cover(seq, k);
        if (!at.length) continue;
        at.forEach((i) => covered.add(i));
        points += k.length === 1 ? 1 : k.length * 1.5;
        if (k.some((w) => title.has(w))) points += 0.5;
        if (k.length > 1 || !GENERIC.has(k[0]!)) onlyGeneric = false;
      }
      const coverage = soft ? 1 : asked.filter((i) => covered.has(i)).length / asked.length;
      const set = new Set(asked.map((i) => seq[i]!));
      const similar = Math.max(0, ...variants.map((v) => (2 * [...set].filter((w) => v.topics.has(w)).length) / (set.size + v.topics.size || 1)));
      const fits = (points > 0 && (onlyGeneric ? coverage > 0.5 : coverage >= 0.5)) || similar >= 0.75;
      // The last term prefers the more focused entry when two share a keyword.
      return { entry, score: fits ? points * coverage + similar - keywords.length / 100 : 0 };
    });
    const best = scored.reduce((a, b) => (b.score > a.score ? b : a));
    return best.score > 0.3 ? found(best.entry) : noMatch;
  };
}

/** One third-person question per entry, for the suggestion chips. The first four are the widest topics. */
export function suggestions(book: Playbook): string[] {
  const first = ['L2', 'L19', 'L6', 'L11'];
  const rank = (e: Entry) => (first.includes(e.id) ? first.indexOf(e.id) : first.length);
  return [...book.entries].sort((a, b) => rank(a) - rank(b)).flatMap((e) => e.questionVariants.find((q) => /\b(he|his|mohan)\b/i.test(q)) ?? []);
}
