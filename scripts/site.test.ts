import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createLucy, suggestions, type Playbook } from '../src/lib/ask.ts';
import { profile } from '../src/data/profile.ts';
import { pickVoice, sentences, speakable } from '../src/lib/voice.ts';
import { curlCard, llmsTxt, resumeJson } from '../src/lib/text.ts';

const book: Playbook = JSON.parse(readFileSync(new URL('../src/data/lucy-playbook.json', import.meta.url), 'utf8'));
const reply = createLucy(book);
const got = (q: string) => { const r = reply(q); return r.id ?? r.kind; };

test('Lucy picks the right playbook entry', () => {
  const cases: [string, string][] = [
    ['prometheus', 'L6'], ['how do you monitor services', 'L6'], ['does he know kafka', 'L19'], ['java 21', 'L7'], ['rabbitmq', 'L5'],
    ['team size', 'L11'], ['has he led teams', 'L11'], ['aws', 'L21'], ['search', 'L16'], ['tell me about go digit', 'L9'],
    ['who are you', 'self'], ['are you a bot', 'self'], ['Are you an AI?', 'self'], ['hi', 'self'],
    ["what's his salary", 'offLimits'], ['notice period', 'offLimits'], ['why is he leaving', 'offLimits'],
    ['design a url shortener', 'noMatch'], ['xyz123', 'noMatch'], ['', 'noMatch'],
    ['does he know python', 'noMatch'], ['kubernetes', 'noMatch'], ['scala', 'noMatch'], ['who is the president', 'noMatch'],
    ['what is the speciality of mohan', 'L1'], ['What does Mohan do?', 'L1'], ['is he good at Java', 'L13'], ['why should I hire him', 'L14'],
    ['rabbit mq', 'L5'], ['postgressql', 'L20'], ['hands on experience with kafka', 'L19'], ['on-call', 'L8'],
  ];
  for (const [q, want] of cases) assert.equal(got(q), want, q);
});

test('every question in the playbook finds its own entry', () => {
  for (const e of book.entries) for (const q of e.questionVariants) assert.equal(got(q), e.id, q);
});

test('microservices leads with the design decision and links to the Go Digit work', () => {
  for (const q of ['microservices', 'microservice', 'tell me about microservices']) {
    const r = reply(q);
    assert.deepEqual([r.id, r.related?.reply.id], ['L3', 'L22'], q);
  }
  assert.equal(got('Has he worked with microservices?'), 'L22');
  assert.equal(reply('why a monolith').related, undefined);
});

test('contact questions point to the contact section', () => {
  for (const q of ['how can I contact him', 'what is his email', 'phone number', 'can I see his resume']) assert.equal(reply(q).link, '#contact', q);
});

test('Lucy describes the source the same way everywhere', () => {
  const label = readFileSync(new URL('../src/components/About.astro', import.meta.url), 'utf8');
  for (const s of [label, book.voice.intro, book.voice.self.answer]) assert.match(s, /answers? only from his resume[.,]/);
  assert.doesNotMatch(JSON.stringify(book), /playbook/);
});

test('Lucy repeats the playbook word for word', () => {
  for (const e of book.entries) {
    const r = reply(e.questionVariants[0]!);
    assert.deepEqual([r.short, r.detail, r.link], [e.shortAnswer, e.detail, e.sectionLink]);
    assert.equal(sentences(e.shortAnswer).join(' '), e.shortAnswer);
  }
  assert.equal(reply('salary').short, book.fallback.answer);
  assert.equal(reply('xyz123').short, book.fallback.noMatch);
  assert.ok(suggestions(book).length >= 4);
});


test('generated files never publish placeholders or TODOs', () => {
  const site = 'https://example.com';
  const out = llmsTxt(site) + curlCard(site) + JSON.stringify(resumeJson(site)) + JSON.stringify(book);
  assert.doesNotMatch(out, /EMAIL_HERE|_URL|DESIGN_LINK|TODO|Confirm/);
});

test('every surface uses the current resume wording', () => {
  const site = 'https://example.com';
  const all = llmsTxt(site) + curlCard(site) + JSON.stringify(resumeJson(site)) + JSON.stringify(book) + JSON.stringify(profile);
  assert.doesNotMatch(all, /team of 10|leading 10|Best Performer/i);
  assert.match(llmsTxt(site), /Built and led a team of up to 10/);
  assert.match(JSON.stringify(resumeJson(site)), /Built and led a team of up to 10/);
  assert.deepEqual(profile.awards.map((a) => a.title), ['Wall of Awesomeness', 'Tech Titan ×3', 'Face of the Month ×2']);
});

test('the playbook keeps vendor names and network details out', () => {
  assert.doesNotMatch(JSON.stringify(book), /\b(Meta|Google)\b|private address/i);
});

test('case studies name no employer, internal system or product', () => {
  assert.doesNotMatch(
    JSON.stringify(profile.caseStudies),
    /Zuari|FarmHub|Digit|Accenture|AWS|RabbitMQ|Spring|Postgre|Mongo|Redis|Grafana|Prometheus|Dynatrace|Meta|Google|Gemini|Claude/,
  );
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
  for (const e of book.entries) assert.doesNotMatch(speakable(e.shortAnswer), /[~<→×_+]/);
});

test('Lucy prefers a known English voice and falls back safely', () => {
  const v = (name: string, lang: string) => ({ name, lang, default: false });
  assert.equal(pickVoice([v('Hans', 'de-DE'), v('David', 'en-US'), v('Microsoft Zira', 'en-US')])!.name, 'Microsoft Zira');
  assert.equal(pickVoice([v('Hans', 'de-DE'), v('Other', 'en_GB')])!.name, 'Other');
  assert.equal(pickVoice([]), undefined);
});
