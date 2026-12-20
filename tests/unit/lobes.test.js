import { describe, it, expect } from 'vitest';
import { regionAt, PAGE_OF_REGION, SDF_W, SDF_H, PICK_H } from '../../src/stage/brain.js';
import { STOPS } from '../../src/lib/stops.js';

const map = () => new Uint8Array(SDF_W * SDF_H), put = (m, x, y, r) => { m[y * SDF_W + x] = r; return m; };
const box = [100, 50, SDF_W * 4, SDF_H * 4];            // four page px to a millimetre
describe('which region is under the pointer', () => {
  it('reads the texel the pointer is over', () => { expect(regionAt(put(map(), 10, 20, 3), box, 100 + 41, 50 + 82)).toBe(3); });
  it('is nothing off the brain, and off the picture', () => {
    expect(regionAt(put(map(), 10, 20, 3), box, 500, 500)).toBe(0); expect(regionAt(map().fill(1), box, 10, 10)).toBe(0); expect(regionAt(null, box, 200, 200)).toBe(0);
  });
  it('follows the cord down past the bottom of the brain', () => {
    const tall = new Uint8Array(SDF_W * PICK_H); tall[(SDF_H + 40) * SDF_W + 10] = 9;
    expect(PICK_H).toBeGreaterThan(SDF_H + 60); expect(regionAt(tall, box, 100 + 41, 50 + (SDF_H + 40) * 4 + 1)).toBe(9);
  });
  it('forgives a pointer just outside an edge', () => { expect(regionAt(put(map(), 10, 20, 8), box, 100 + 4 * 12 + 1, 50 + 82)).toBe(8); });
});
describe('what each region opens', () => {
  it('every page but About has exactly one region, and each is a real page', () => {
    const pages = PAGE_OF_REGION.filter(Boolean);
    expect([...pages].sort()).toEqual(STOPS.map(s => s.id).filter(id => id !== 'about').sort());
  });
  it('keeps his choice: the frontal lobe opens Clinical Experience', () => { expect(PAGE_OF_REGION[1]).toBe('clinical-experience'); });
});
