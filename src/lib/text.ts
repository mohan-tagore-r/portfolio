import { profile } from '../data/profile.ts';
import { caseStudyParts, contactLinks, formatRange, isSet } from './content.ts';

/** Markdown summary served at /llms.txt. */
export function llmsTxt(site: string): string {
  const p = profile;
  const links = [
    ...contactLinks.filter((l) => l.set).map((l) => `- ${l.label}: ${l.href.replace('mailto:', '')}`),
    `- [Portfolio](${new URL('/', site)})`,
    `- [Resume (PDF)](${new URL(p.links.resume, site)})`,
    `- [Resume (JSON)](${new URL('/resume.json', site)})`,
  ];
  return [
    `# ${p.name}`,
    `> ${p.title}, ${p.location}. ${p.summary}`,
    `Open to: ${p.targetRoles.join(', ')}.`,
    '## About',
    ...p.about,
    '## Impact',
    p.impact.map((i) => `- ${i.value} ${i.label} (${i.note})`).join('\n'),
    '## Experience',
    ...p.experience.map((e) =>
      [
        `### ${e.company} (${formatRange(e.start, e.end)})`,
        `${e.descriptor}.`,
        ...e.spans.map((s) => `- Role: ${s.role}, ${formatRange(s.start, s.end)}`),
        ...e.highlights.map((h) => `- ${h}`),
      ].join('\n'),
    ),
    '## Case studies',
    ...p.caseStudies.map((c) =>
      [`### ${c.title} (${c.status.toLowerCase()})`, ...caseStudyParts.map(([label, key]) => `- ${label}: ${c[key]}`)].join('\n'),
    ),
    '## Skills',
    p.skills.map((s) => `- ${s.table.replace('_', ' ')}: ${s.rows.join(', ')}`).join('\n'),
    `Spoken languages: ${p.spokenLanguages.map((l) => `${l.language} (${l.fluency.toLowerCase()})`).join(', ')}.`,
    '## Education and awards',
    [
      `- ${p.education.degree}, ${p.education.school}, ${p.education.year}. ${p.education.grade}.`,
      ...p.awards.map((a) => `- ${a.title}, ${a.by} (${a.years})`),
    ].join('\n'),
    '## Links',
    links.join('\n'),
    '',
  ].join('\n\n');
}

/** Terminal card returned to curl. */
export function curlCard(site: string): string {
  const p = profile;
  const c = (code: string, s: string) => `\x1b[${code}m${s}\x1b[0m`;
  const row = (k: string, v: string) => `  ${c('36', k.padEnd(10))} ${v}`;
  return [
    '',
    `  ${c('1;33', p.name)}`,
    `  ${p.title} · ${p.location}`,
    '',
    `  ${c('32', '●')} ${p.status}`,
    '',
    ...p.impact.slice(0, 5).map((i) => row(i.value, i.label)),
    '',
    row('now', `${p.experience[0]!.spans[0]!.role}, ${p.experience[0]!.company}`),
    row('stack', 'Java, Spring Boot, AWS, RabbitMQ, PostgreSQL'),
    '',
    ...contactLinks.filter((l) => l.set).map((l) => row(l.label.toLowerCase(), l.href.replace('mailto:', ''))),
    row('resume', new URL(p.links.resume, site).href),
    row('json', new URL('/resume.json', site).href),
    '',
    '',
  ].join('\n');
}

/** https://jsonresume.org/schema */
export function resumeJson(site: string) {
  const p = profile;
  const { email, linkedin, github } = p.links;
  const day = (ym: string) => `${ym}-01`;
  const profiles = [
    { network: 'LinkedIn', url: linkedin },
    { network: 'GitHub', url: github },
  ].filter((x) => isSet(x.url));
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: p.name,
      label: p.title,
      ...(isSet(email) && { email }),
      url: new URL('/', site).href,
      summary: p.summary,
      location: { city: 'Bengaluru', countryCode: 'IN' },
      profiles,
    },
    work: p.experience.flatMap((e) =>
      e.spans.map((s, i) => ({
        name: e.company,
        position: s.role,
        description: e.descriptor,
        startDate: day(s.start),
        ...(s.end && { endDate: day(s.end) }),
        // The resume lists highlights per company, so they sit on the latest role only.
        highlights: i === 0 ? e.highlights : [],
      })),
    ),
    education: [
      {
        institution: p.education.school,
        area: 'Electronics and Communication Engineering',
        studyType: 'B.E.',
        endDate: String(p.education.year),
        score: '8.14/10',
      },
    ],
    languages: p.spokenLanguages,
    awards: p.awards.map((a) => ({ title: a.title, awarder: a.by, summary: a.years })),
    skills: p.skills.map((s) => ({ name: s.table.replace('_', ' '), keywords: s.rows })),
  };
}

export function personJsonLd(site: string) {
  const p = profile;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.title,
    description: p.summary,
    url: new URL('/', site).href,
    image: new URL('/og.png', site).href,
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
    worksFor: { '@type': 'Organization', name: p.experience[0]!.company },
    alumniOf: { '@type': 'CollegeOrUniversity', name: p.education.school },
    knowsAbout: p.skills.filter((s) => s.table !== 'working_knowledge').flatMap((s) => s.rows),
    sameAs: [p.links.linkedin, p.links.github].filter(isSet),
  };
}
