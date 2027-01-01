import { profile } from '../data/profile.ts';

/** Links still holding a placeholder such as EMAIL_HERE count as unset and are never published. */
export const isSet = (value: string) => !/^[A-Z][A-Z0-9_]*$/.test(value);

export const contactLinks = [
  { label: 'Email', placeholder: profile.links.email, href: `mailto:${profile.links.email}` },
  { label: 'LinkedIn', placeholder: profile.links.linkedin, href: profile.links.linkedin },
  { label: 'GitHub', placeholder: profile.links.github, href: profile.links.github },
].map((l) => ({ ...l, set: isSet(l.placeholder) }));

/** Only designs with a real link are shown. With none, the whole section and its diagram node are hidden. */
export const designs = profile.designs.filter((d) => isSet(d.url));

export const openTodos = () => [
  ...profile.caseStudies.flatMap((c) => c.todo.map((t) => `${c.title}: ${t}`)),
  ...[...Object.values(profile.links), ...profile.designs.map((d) => d.url)]
    .filter((v) => !isSet(v))
    .map((v) => `Fill in ${v}`),
];

/** "2023-06" -> months since year 0, for positioning and durations. */
export const toMonths = (ym: string) => {
  const [y = 0, m = 1] = ym.split('-').map(Number);
  return y * 12 + m - 1;
};

export const thisMonth = () => new Date().toISOString().slice(0, 7);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatMonth = (ym: string | null) => {
  if (!ym) return 'Present';
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1]} ${y}`;
};
export const formatRange = (start: string, end: string | null) => `${formatMonth(start)} – ${formatMonth(end)}`;

export const caseStudyParts = [
  ['Context', 'context'],
  ['Decision', 'decision'],
  ['Trade-off', 'tradeOff'],
  ['Where it breaks', 'whereItBreaks'],
  ["What I'd do at 10×", 'atTenX'],
] as const;
