import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { timeline, tally, course, progress, referenceCount } from '../../src/lib/panels.js';
import { createTimer } from '../../src/stage/timer.js';

describe('the figures in the panels', () => {
  const posts = [{ title: 'Junior Resident Doctor, Neurosurgery', start: '2023-12', end: '2024-12' }, { title: 'Medical Intern, Compulsory Rotating Internship', start: '2022-04', end: '2023-04' }, { title: 'Clinical Observer, Trauma and Orthopaedics', start: '2025-11' }];
  it('puts the posts in date order, named by their specialty, with observerships apart', () => {
    const t = timeline(posts);
    expect(t.bars.map(b => b.label)).toEqual(['Internship', 'Neurosurgery']); expect(t.marks).toHaveLength(1);
    expect([t.from, t.to]).toEqual([2022, 2026]);
    expect(t.bars[0].a).toBeCloseTo(0.0625, 3); expect(t.bars[0].b).toBeCloseTo((2023 + 4 / 12 - 2022) / 4, 3);
    for (const b of [...t.bars, ...t.marks]) { expect(b.a).toBeGreaterThanOrEqual(0); expect(b.b).toBeLessThanOrEqual(1); expect(b.b).toBeGreaterThan(b.a); }
  });
  it('runs a present post up to today', () => { expect(timeline([{ title: 'A, B', start: '2025-01', end: 'present' }], new Date('2026-07-01')).bars[0].b).toBeCloseTo(0.75, 2); });
  it('counts research by status and leaves out what there is none of', () => { expect(tally([{ status: 'published' }, { status: 'presented' }, { status: 'published' }])).toEqual([['Published', 2], ['Presented', 1]]); });
  it('reads the course dates from the Now page itself', () => { expect(course(readFileSync('src/content/now.md', 'utf8'))).toEqual({ start: '2026-09', end: '2027-09' }); expect(course('nothing here')).toBe(null); });
  it('says how far through the course a day is, never outside it', () => {
    const c = { start: '2026-09', end: '2027-09' };
    expect(progress(c, new Date('2026-01-01'))).toBe(0); expect(progress(c, new Date('2030-01-01'))).toBe(1); expect(progress(c, new Date('2027-03-16'))).toBeCloseTo(0.5, 1);
  });
  it('counts references from the page itself', () => { expect(referenceCount(['<li id="user-content-fn-1">a</li><li id="user-content-fn-2">b</li><a id="user-content-fnref-1">', '<li id="user-content-fn-1">'])).toBe(3); });
});

describe('when a panel opens and dissolves', () => {
  let log, t;
  beforeEach(() => { vi.useFakeTimers(); log = []; t = createTimer({ first: 60, dwell: 240, grace: 1400, open: id => log.push('open ' + id), close: () => log.push('close') }); });
  afterEach(() => vi.useRealTimers());
  const wait = ms => vi.advanceTimersByTime(ms);
  it('opens on a region and stays as long as the pointer does', () => { t.over('a'); wait(60); t.over('a'); wait(60000); expect(log).toEqual(['open a']); });
  it('waits, then dissolves, once the pointer has left', () => { t.over('a'); wait(60); t.out(); wait(1399); expect(log).toEqual(['open a']); wait(1); expect(log).toEqual(['open a', 'close']); });
  it('stays while the pointer is on the panel, and starts the wait afresh after it', () => { t.over('a'); wait(60); t.out(); wait(1000); t.hold(); wait(9000); expect(log).toEqual(['open a']); t.out(); wait(1400); expect(log.at(-1)).toBe('close'); });
  it('does not swap for a region crossed on the way to the panel', () => { t.over('a'); wait(60); t.over('b'); wait(200); t.hold(); wait(5000); expect(log).toEqual(['open a']); });
  it('does not swap for a region crossed slowly, until the pointer rests there', () => {
    t.over('a'); wait(60); for (let i = 0; i < 12; i++) { t.over('b', true); wait(100); } expect(log).toEqual(['open a']); wait(140); expect(log).toEqual(['open a', 'open b']);
  });
  it('swaps for a region rested on', () => { t.over('a'); wait(60); t.over('b'); wait(240); expect(log).toEqual(['open a', 'open b']); });
  it('a pointer that only moves about inside a region does not restart the wait to open', () => { for (let i = 0; i < 10; i++) { t.over('a'); wait(10); } expect(log).toEqual(['open a']); });
  it('crossing open space does not keep putting off the end', () => { t.over('a'); wait(60); for (let i = 0; i < 15; i++) { t.out(); wait(100); } expect(log.at(-1)).toBe('close'); });
  it('shuts at once when told, and only once', () => { t.now('a'); t.shut(); t.shut(); wait(5000); expect(log).toEqual(['open a', 'close']); });
});
