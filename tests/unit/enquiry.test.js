import { describe, it, expect } from 'vitest';
import { topicFrom, mailtoFor, flapFrames } from '../../src/lib/enquiry.js';

describe('the enquiry on Collaborate', () => {
  it('fills the topic from the page that sent the visitor', () => {
    expect(topicFrom('?topic=research')).toBe('Research collaboration');
    expect(topicFrom('?topic=teaching')).toBe('Teaching or tutoring');
    expect(topicFrom('?topic=collaboration')).toBe('Collaboration');
    expect(topicFrom('')).toBe('');
    expect(topicFrom('?topic=<script>')).toBe('');   // only the known topics, never whatever is in the address
  });
  it('without a form service, writes the visitor an email instead', () => {
    const m = mailtoFor('me@example.org', { name: 'A B', email: 'a@b.c', topic: 'Research collaboration', message: 'Hello & welcome' });
    expect(m.startsWith('mailto:me@example.org?')).toBe(true);
    expect(decodeURIComponent(m)).toContain('subject=Website enquiry: Research collaboration');
    expect(decodeURIComponent(m)).toContain('Hello & welcome');
    expect(decodeURIComponent(m)).toContain('A B');
  });
});

describe('the flip-board letters', () => {
  it('each tile runs through other letters and lands on its own', () => {
    const f = flapFrames('SAY HELLO.', 7);
    expect(f.length).toBe(10);
    f.forEach((frames, i) => expect(frames[frames.length - 1]).toBe('SAY HELLO.'[i]));
    expect(f[0].length).toBeGreaterThan(1);
  });
  it('a space stays a space and lands first', () => { const f = flapFrames('A B', 1); expect(f[1]).toEqual([' ']); });
  it('later tiles flip longer, so the word settles left to right', () => {
    const f = flapFrames('SAYHELLO', 3); expect(f[7].length).toBeGreaterThan(f[0].length);
  });
});
