import { describe, it, expect } from 'vitest';
import { md } from '../../src/lib/minimd.js';

describe('the small markdown used in page front matter', () => {
  it('turns blank-line blocks into paragraphs', () => { expect(md('One.\n\nTwo.')).toBe('<p>One.</p><p>Two.</p>'); });
  it('makes ## and ### headings', () => { expect(md('## A\n\n### B')).toBe('<h2>A</h2><h3>B</h3>'); });
  it('makes a list from dashed lines', () => { expect(md('- x\n- y')).toBe('<ul><li>x</li><li>y</li></ul>'); });
  it('escapes HTML, so the words can never become markup', () => { expect(md('a <b> & c')).toBe('<p>a &lt;b&gt; &amp; c</p>'); });
  it('keeps curly quotes and arrows as they are', () => { expect(md('Let’s talk →')).toBe('<p>Let’s talk →</p>'); });
  it('is empty for nothing', () => { expect(md(undefined)).toBe(''); });
});
