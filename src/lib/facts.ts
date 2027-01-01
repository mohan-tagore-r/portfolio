import { profile as p } from '../data/profile.ts';
import type { Fact } from './ask.ts';
import { contactLinks, formatRange } from './content.ts';

const SKILL_TAGS: Record<string, string> = {
  data: 'database storage cache', messaging: 'queue broker async', cloud_devops: 'cloud devops deployment',
  observability: 'monitoring metrics tracing', ai_tooling: 'ai llm', working_knowledge: 'frontend mobile',
  leadership: 'leadership management', architecture: 'design', languages: 'programming', testing: 'test',
};

export const facts: Fact[] = [
  { text: p.summary, source: 'Summary', href: '#top', tags: 'summary background overview years' },
  { text: `Open to ${p.targetRoles.join(', ')} roles.`, source: 'Status', href: '#top', tags: 'open available looking role hire' },
  { text: `Based in ${p.location}.`, source: 'Summary', href: '#top', tags: 'location located live city relocate' },
  ...p.impact.map((i) => ({ text: `${i.value} ${i.label}. ${i.note}.`, source: 'Impact', href: '#impact', tags: `impact numbers ${i.label}` })),
  ...p.experience.flatMap((e) => [
    {
      text: `${e.company}: ${e.spans.map((s) => `${s.role} (${formatRange(s.start, s.end)})`).join(', ')}.`,
      source: 'Experience',
      href: '#experience',
      tags: `role employer career history years long ${e.end ? 'previous past' : 'current now today'}`,
    },
    ...e.highlights.map((h) => ({ text: h, source: e.company, href: '#experience' })),
  ]),
  ...p.caseStudies.map((c) => ({ text: `${c.title}. ${c.summary} ${c.decision}`, source: 'Case study', href: `#${c.id}`, tags: c.title })),
  ...p.skills.map((s) => ({
    text: `${s.table.replace('_', ' ')}: ${s.rows.join(', ')}.`,
    source: 'Skills',
    href: '#skills',
    tags: `skills ${SKILL_TAGS[s.table] ?? ''} ${s.rows.join(' ')}`,
  })),
  {
    text: `${p.education.degree}, ${p.education.school}, ${p.education.year}. ${p.education.grade}.`,
    source: 'Education', href: '#experience', tags: 'education cgpa',
  },
  { text: `Awards: ${p.awards.map((a) => `${a.title} (${a.by}, ${a.years})`).join('; ')}.`, source: 'Awards', href: '#experience', tags: 'awards recognition' },
  {
    text: `Get in touch through: ${[...contactLinks.filter((l) => l.set).map((l) => `${l.label} (${l.href.replace('mailto:', '')})`), 'the resume PDF'].join(', ')}.`,
    source: 'Contact', href: '#contact', tags: 'contact email linkedin github phone resume touch',
  },
];
