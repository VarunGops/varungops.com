import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { FIBRE_CORNERS } from '../../src/stage/gl.js';
import { GLOW_CUT } from '../../src/stage/clock.js';
import { createPacer } from '../../src/stage/pacer.js';
import { glowBox, stageFrame, smoothField } from '../../src/stage/brain.js';

// The home page dropped most of its frames on a large Retina screen. Two things did it: a fragment shader that wrote
// gl_FragDepth (which switches off the GPU's early depth rejection for half a million overlapping fibre strips), and
// a glow pass that re-drew every fibre while an impulse was out, even fibres the impulse was nowhere near.
describe('the brain stays fast', () => {
  const src = readFileSync('src/stage/brain.js', 'utf8').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');

  it('no brain shader writes gl_FragDepth', () => { expect(src).not.toMatch(/gl_FragDepth\s*=/); });

  // Without the gl_FragDepth write, multisampling resolves fibre overlaps per sample and the strands blur into each
  // other. With multisampling off, each pixel goes to one fibre whole, which is how the strands looked before.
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

// The brain's edges were drawn as bare stair-steps: it was the one piece of anatomy without multisampling, and its canvas
// spread a capped number of pixels over the whole width of the window, most of it empty.
describe('the brain is drawn sharply', () => {
  it('asks for smoothed edges', () => { expect(readFileSync('src/stage/brain.js', 'utf8')).toMatch(/getContext\('webgl2', \{[^}]*antialias: true/); });
  it('reaches full Retina detail on a laptop, and well past the old 1.04 on a large window', () => {
    expect(stageFrame({ W: 1440, H: 900, fieldH: 1827, k: 3.62, cx: 720, dpr: 2 }).sc).toBe(2);
    expect(stageFrame({ W: 2560, H: 1300, fieldH: 2539, k: 4.6, cx: 1280, dpr: 2 }).sc).toBeGreaterThan(1.18);
  });
  it('draws a plain screen a little larger than it is shown', () => { expect(stageFrame({ W: 1920, H: 1080, fieldH: 2147, k: 4.35, cx: 960, dpr: 1 }).sc).toBe(1.5); });
  it('evens out a field over the mesh without moving its level', () => {
    const idx = [0, 1, 2, 1, 3, 2], flat = smoothField(new Int8Array([4, 4, 4, 4]), idx, 5), v = smoothField(new Int8Array([0, 9, 0, 0]), idx, 4);
    expect([...flat]).toEqual([4, 4, 4, 4]);
    expect(Math.max(...v) - Math.min(...v)).toBeLessThan(2); expect(Math.min(...v)).toBeGreaterThanOrEqual(0); expect(Math.max(...v)).toBeLessThan(9);
  });
  it('keeps the same pixel budget', () => {
    for (const [W, fieldH, k] of [[1440, 1827, 3.62], [2560, 2539, 4.6], [3840, 3600, 4.6], [390, 1673, 2.01]]) {
      const f = stageFrame({ W, H: W / 1.6, fieldH, k, cx: W / 2, dpr: 3 }); expect(f.w * fieldH * f.sc * f.sc).toBeLessThanOrEqual(7.01e6);
    }
  });
  it('holds the whole brain, centred, and stays on the page', () => {
    const f = stageFrame({ W: 2560, H: 1300, fieldH: 2539, k: 4.6, cx: 1280, dpr: 2 });
    expect(f.x).toBeLessThan(1280 - 112 * 4.6); expect(f.x + f.w).toBeGreaterThan(1280 + 112 * 4.6);
    const s = stageFrame({ W: 390, H: 844, fieldH: 1673, k: 2.01, cx: 195, dpr: 3 }); expect(s.x).toBe(0); expect(s.w).toBe(390);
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
