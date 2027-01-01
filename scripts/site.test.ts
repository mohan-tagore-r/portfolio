import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ask, findSetAnswer } from '../src/lib/ask.ts';
import { profile } from '../src/data/profile.ts';
import { facts } from '../src/lib/facts.ts';
import { pickVoice, speakable } from '../src/lib/voice.ts';
import { curlCard, llmsTxt, resumeJson } from '../src/lib/text.ts';

const top = (q: string) => ask(q, facts)[0];

test('answers common recruiter questions from the resume', () => {
  assert.match(top('Does he know Redis?')!.text, /Redis/);
  assert.match(top('How big a team has he led?')!.text, /20|team of up to 10/);
  assert.equal(top('How do I contact him?')!.source, 'Contact');
  assert.match(top('What is his current role?')!.text, /Senior Team Lead/);
  assert.match(top('incident response')!.text, /incident/i);
  assert.equal(top('education')!.source, 'Education');
});

test('understands spoken questions', () => {
  const cases: [string, RegExp][] = [
    ['has Mohan worked with rabbit MQ', /RabbitMQ/],
    ['do you know post gres', /PostgreSQL/],
    ['what about mongo DB', /MongoDB/],
    ['tell me about micro services', /microservices/i],
    ['how do I get in touch', /Get in touch/],
    ['what did Mohan do at Go Digit', /Go Digit|endorsement/i],
    ['where did Mohan study', /PSG/],
    ['what is the biggest team Mohan has led', /20/],
  ];
  for (const [q, want] of cases) assert.match(top(q)?.text ?? 'nothing', want, q);
});

test('uses set answers for common recruiter questions, and only for those', () => {
  const set = (q: string) => findSetAnswer(q, profile.lucyAnswers)?.href;
  const cases: [string, string | undefined][] = [
    ['Tell me about yourself', '#about'],
    ['tell me about Mohan', '#about'],
    ['Who are you?', '#about'],
    ['Who is Mohan Tagore R?', '#about'],
    ['Why should we hire Mohan?', '#impact'],
    ["What are Mohan's strengths?", '#impact'],
    ['How would you scale the platform?', '#ten-x-architecture'],
    ['What languages do you speak?', '#about'],
    ['does he speak Hindi', '#about'],
    ['Why are you leaving your job?', '#contact'],
    ["What's the notice period?", '#contact'],
    ['salary expectation', '#contact'],
    ['Has Mohan hired people?', undefined],
    ['Tell me about your skills', '#skills'],
    ['tell me about Mohan at Accenture', undefined],
    ['Which languages does Mohan code in?', undefined],
    ['How many users?', undefined],
    ['What was the biggest team?', undefined],
  ];
  for (const [q, want] of cases) assert.equal(set(q), want, q);
  assert.match(top('Where did Mohan work before?')!.text, /^(Go Digit|Accenture)/);
});

test('answers the everyday questions visitors ask first', () => {
  const first = (q: string) => findSetAnswer(q, profile.lucyAnswers)?.lines[0] ?? top(q)?.text ?? 'nothing';
  const cases: [string, RegExp][] = [
    ['what is the speciality of mohan', /speciality is building backend platforms/],
    ['what is mohans specialty', /speciality is/],
    ["hey Lucy, what's his speciality please", /speciality is/],
    ['What does Mohan specialize in?', /speciality is/],
    ['what is he good at', /speciality is/],
    ['what does Mohan do?', /speciality is/],
    ['is he good at Java', /Java/],
    ['what does he do at Accenture', /^Accenture/],
    ['what projects has he worked on', /agri-tech e-commerce platform/],
    ['tell me about a hard problem he solved', /overloaded/],
    ['where does he work', /Zuari FarmHub/],
    ['how long was he at Accenture', /^Accenture/],
    ['what was his first job', /Accenture/],
    ['how many people does he manage', /team of up to 10/],
    ['how many people use the platform', /400,000/],
    ['is he leading a team', /led|team/i],
    ['are you an AI?', /scripted guide/],
    ['hi', /I'm Lucy/],
    ['hello Lucy', /I'm Lucy/],
    ['rabitmq', /RabbitMQ/],
    ['postgressql', /PostgreSQL/],
  ];
  for (const [q, want] of cases) assert.match(first(q), want, q);
});

test('returns nothing for topics the resume does not cover', () => {
  for (const q of ['kubernetes', 'salary', 'k8s', 'the', '', 'does he know python', 'kafka', 'scala', 'terraform', 'typescript', 'capital of France']) assert.deepEqual(ask(q, facts), [], q);
});

test('generated files never publish placeholders or TODOs', () => {
  const site = 'https://example.com';
  const out = llmsTxt(site) + curlCard(site) + JSON.stringify(resumeJson(site)) + JSON.stringify(facts);
  assert.doesNotMatch(out, /EMAIL_HERE|_URL|DESIGN_LINK|TODO|Confirm/);
});

test('every surface uses the current resume wording', () => {
  const site = 'https://example.com';
  const all = llmsTxt(site) + curlCard(site) + JSON.stringify(resumeJson(site)) + JSON.stringify(facts) + JSON.stringify(profile);
  assert.doesNotMatch(all, /team of 10|leading 10|Best Performer/i);
  assert.match(llmsTxt(site), /Built and led a team of up to 10/);
  assert.match(JSON.stringify(resumeJson(site)), /Built and led a team of up to 10/);
  assert.deepEqual(profile.awards.map((a) => a.title), ['Wall of Awesomeness', 'Tech Titan ×3', 'Face of the Month ×2']);
});

test('case studies name no employer, internal system or product', () => {
  assert.doesNotMatch(
    JSON.stringify(profile.caseStudies),
    /Zuari|FarmHub|FarmsApp|Digit|Accenture|AWS|RabbitMQ|Spring|Postgre|Mongo|Redis|Grafana|Prometheus|Dynatrace|Razorpay|Delhivery|Firebase|Meta|Google|Gemini|Claude/,
  );
});

test('Lucy does not answer salary or notice period', () => {
  for (const q of ['What is his notice period?', "What's his salary?"])
    assert.deepEqual(findSetAnswer(q, profile.lucyAnswers)?.lines, ["That's one to ask Mohan directly. I only know what's in the resume."], q);
});

test('only curl is routed to the text card', () => {
  const { routes } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(routes.length, 1);
  assert.equal(routes[0].dest, '/card.txt');
  assert.deepEqual(routes[0].has, [{ type: 'header', key: 'user-agent', value: { pre: 'curl/' } }]);
});

test('Lucy reads symbols as words', () => {
  assert.equal(speakable('400K+ farmers, p95 < 300 ms'), 'over 400 thousand farmers, 95th percentile under 300 milliseconds');
  assert.equal(speakable('~30% → ~1%'), 'about 30% to about 1%');
  for (const t of [...profile.lucy, ...profile.lucyAnswers]) for (const l of t.lines) assert.doesNotMatch(l, /[~<→×_+]/);
});

test('Lucy prefers a known English voice and falls back safely', () => {
  const v = (name: string, lang: string) => ({ name, lang, default: false });
  assert.equal(pickVoice([v('Hans', 'de-DE'), v('David', 'en-US'), v('Microsoft Zira', 'en-US')])!.name, 'Microsoft Zira');
  assert.equal(pickVoice([v('Hans', 'de-DE'), v('Other', 'en_GB')])!.name, 'Other');
  assert.equal(pickVoice([]), undefined);
});
