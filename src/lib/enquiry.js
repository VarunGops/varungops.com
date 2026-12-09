// The enquiry on Collaborate, without the page: the topic another page sends, the email written when there is no form
// service, and the frames each tile of the theatre board flips through.

const TOPICS = { research: 'Research collaboration', teaching: 'Teaching or tutoring', collaboration: 'Collaboration' };

// only a known topic is ever filled in, never whatever is in the address
export const topicFrom = search => TOPICS[new URLSearchParams(search).get('topic') || ''] || '';

export function mailtoFor(to, { name, email, topic, message }) {
  const subject = `Website enquiry: ${topic || 'Hello'}`;
  const body = `${message}\n\n${name}${email ? ` (${email})` : ''}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Each tile runs through `spin + its place` random letters and lands on its own, so the word settles left to right;
// a space is a blank tile from the start. Seeded, so tests and replays are steady.
export function flapFrames(word, spin, seed = 5) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return [...word].map((ch, i) => ch === ' ' ? [' '] : [...Array.from({ length: spin + i }, () => A[Math.floor(rnd() * 26)]), ch]);
}
