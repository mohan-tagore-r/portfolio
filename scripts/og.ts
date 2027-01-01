// Renders public/og.png. Run `npm run og` after changing your name, title or headline numbers.
import sharp from 'sharp';
import { profile as p } from '../src/data/profile.ts';
import { designs } from '../src/lib/content.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const nodes = ['impact', 'experience', 'case studies', 'skills', ...(designs.length ? ['designs'] : []), 'contact'];
const w = 164, gap = 20;
const left = (1200 - nodes.length * w - (nodes.length - 1) * gap) / 2;
const sans = 'font-family="Segoe UI, Arial, sans-serif"';
const mono = 'font-family="Consolas, monospace"';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#0e1318"/>
<rect x="170" y="64" width="860" height="250" rx="12" fill="#161d24" stroke="#e6ebef" stroke-width="3"/>
<text x="600" y="162" ${sans} font-size="82" font-weight="700" fill="#e6ebef" text-anchor="middle">${esc(p.name)}</text>
<text x="600" y="218" ${sans} font-size="36" fill="#f2a93b" text-anchor="middle">${esc(p.title)}</text>
<text x="600" y="274" ${mono} font-size="26" fill="#a1afbc" text-anchor="middle">${esc(p.impact.slice(0, 2).map((i) => `${i.value} ${i.label}`).join(' · '))}</text>
${nodes.map((n, i) => {
  const x = left + i * (w + gap), c = i < 3 ? '#f2a93b' : '#62bcd6';
  return `<path d="M600 314V380H${x + w / 2}V440" fill="none" stroke="#4a5a69" stroke-width="3"/><circle cx="${x + w / 2}" cy="410" r="7" fill="${c}"/>
<rect x="${x}" y="440" width="${w}" height="76" rx="8" fill="#161d24" stroke="${c}" stroke-width="3"/><text x="${x + w / 2}" y="486" ${mono} font-size="21" fill="#e6ebef" text-anchor="middle">${n}</text>`;
}).join('\n')}
<text x="600" y="580" ${mono} font-size="22" fill="#a1afbc" text-anchor="middle"><tspan fill="#55c98d">●</tspan> ${esc(p.status)}</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ palette: true }).toFile('public/og.png');
