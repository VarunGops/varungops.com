import { describe, it, expect } from 'vitest';
import { span } from '../../src/lib/dates.js';

describe('a post’s dates', () => {
  it('short, as the site has them', () => { expect(span('2025-01', '2026-01')).toBe('Jan 2025 – Jan 2026'); expect(span('2025-06', '2025-08')).toBe('Jun – Aug 2025'); });
  it('in full, as Clinical Experience writes them', () => {
    expect(span('2025-01', '2026-01', true)).toBe('January 2025 – January 2026');
    expect(span('2025-06', '2025-08', true)).toBe('June – August 2025');
    expect(span('2025-11', undefined, true)).toBe('November 2025');
    expect(span('2026-09', 'present', true)).toBe('September 2026 – present');
  });
});
