/** Names of clear English voices, best first. Anything else falls back to the browser's English default. */
const PREFERRED = [/neerja/i, /aria|jenny/i, /samantha/i, /google uk english female/i, /heera|zira/i, /google us english/i];

export function pickVoice<V extends { name: string; lang: string; default: boolean }>(voices: V[]): V | undefined {
  const english = voices.filter((v) => /^en\b/i.test(v.lang.replace('_', '-')));
  for (const re of PREFERRED) {
    const hit = english.find((v) => re.test(v.name));
    if (hit) return hit;
  }
  return english.find((v) => v.default) ?? english[0];
}

/** Rewrites symbols that speech engines misread. Captions keep the original text. */
/** One utterance per sentence, because Chrome cuts off long ones. "B.E. in" is not a sentence end. */
export const sentences = (s: string) => s.match(/.+?[.!?](?=\s+[A-Z]|$)|.+$/g)?.map((x) => x.trim()) ?? [];

export const speakable = (s: string) =>
  s
    .replace(/~\s?/g, 'about ')
    .replace(/<\s?(?=\d)/g, 'under ')
    .replace(/→/g, 'to')
    .replace(/(\d+)K\+/g, 'over $1 thousand')
    .replace(/(\d+)K\b/g, '$1 thousand')
    .replace(/(\d+)\+/g, 'over $1')
    .replace(/\b0 to 1\b/g, 'zero to one')
    .replace(/\bp(9\d)\b/gi, '$1th percentile')
    .replace(/\bms\b/g, 'milliseconds')
    .replace(/\byrs\b/g, 'years')
    .replace(/(\d+)(?:×|x\b)/g, '$1 times')
    .replace(/×(\d+)/g, ', $1 times')
    .replace(/_/g, ' ');
