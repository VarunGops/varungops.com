import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { FIBRE_CORNERS } from '../../src/stage/gl.js';
import { GLOW_CUT } from '../../src/stage/clock.js';
import { createPacer } from '../../src/stage/pacer.js';
import { glowBox } from '../../src/stage/brain.js';

// The home page dropped most of its frames on a large Retina screen. Two things did it: a fragment shader that wrote
// gl_FragDepth (which switches off the GPU's early depth rejection for half a million overlapping fibre strips), and
// a glow pass that re-drew every fibre while an impulse was out, even fibres the impulse was nowhere near.
describe('the brain stays fast', () => {
  const src = readFileSync('src/stage/brain.js', 'utf8').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');

  it('no brain shader writes gl_FragDepth', () => { expect(src).not.toMatch(/gl_FragDepth\s*=/); });

  // Without the gl_FragDepth write, multisampling resolves fibre overlaps per sample and the strands blur into each
  // other. With multisampling off, each pixel goes to one fibre whole, which is how the strands looked before.
  it('the stage draws without multisampling, so overlapping strands stay crisp', () => {
    expect(src).toMatch(/getContext\('webgl2', \{[^}]*antialias: false/);
  });

  it('cuts each fibre strip into a core with a halo band either side, in strip order', () => {
    expect(FIBRE_CORNERS.length).toBe(16);
    const ys = []; for (let i = 1; i < 16; i += 2) ys.push(FIBRE_CORNERS[i]);
    expect(ys).toEqual([-2, -2, -1, -1, 1, 1, 2, 2]);
    const xs = []; for (let i = 0; i < 16; i += 2) xs.push(FIBRE_CORNERS[i]);
    expect(xs).toEqual([0, 1, 0, 1, 0, 1, 0, 1]);
  });

  it('skips the glow only where it is too faint to see', () => {
    expect(Math.exp(-GLOW_CUT.front * GLOW_CUT.front)).toBeLessThan(0.0025);   // ahead of the front: exp(-d²/w²)
    expect(Math.exp(-GLOW_CUT.tail)).toBeLessThan(0.0025);                     // behind it: exp(d/tail)
    expect(src).toMatch(/GLOW_CUT\.front/);
    expect(src).toMatch(/GLOW_CUT\.tail/);
  });
});

describe('the glow buffer', () => {
  const G = { W: 1440, fieldH: 1800, sc: 1.6, box: [300, 100, 800, 700] };
  it('covers the brain\'s outline field with a margin, at half the canvas resolution', () => {
    const b = glowBox(G);
    expect(b.x).toBeLessThan(300); expect(b.y).toBeLessThan(100);
    expect(b.x + b.bw).toBeGreaterThan(1100); expect(b.y + b.bh).toBeGreaterThan(800);
    expect(b.w).toBe(Math.ceil(b.bw * G.sc / 2)); expect(b.h).toBe(Math.ceil(b.bh * G.sc / 2));
  });
  it('never reaches past the stage', () => {
    const b = glowBox({ ...G, box: [-50, -20, 1600, 2000] });
    expect(b.x).toBe(0); expect(b.y).toBe(0); expect(b.bw).toBe(1440); expect(b.bh).toBe(1800);
  });
});

describe('the pacer: a slow device is moved to the lighter fibre set once, and only for good reason', () => {
  const run = (pacer, ms, n) => { let fired = 0; for (let i = 0; i < n; i++) if (pacer.tick(ms)) fired++; return fired; };

  it('leaves a smooth device alone', () => { expect(run(createPacer(), 16.7, 2000)).toBe(0); });

  it('steps down once when frames stay slow', () => { const p = createPacer(); expect(run(p, 33.3, 400)).toBe(1); expect(p.lite).toBe(true); });

  it('does not react to a single slow stretch shorter than its two windows', () => { expect(run(createPacer(), 33.3, 70)).toBe(0); });

  it('ignores pauses such as a tab switch or a garbage-collection hitch', () => {
    const p = createPacer(); let fired = 0;
    for (let i = 0; i < 2000; i++) if (p.tick(i % 10 === 0 ? 400 : 16.7)) fired++;
    expect(fired).toBe(0);
  });

  it('is not triggered on a device that is already light', () => { expect(run(createPacer({ lite: true }), 50, 1000)).toBe(0); });
});
