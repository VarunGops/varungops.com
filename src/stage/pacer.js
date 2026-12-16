/* The pacer: watches how long the home stage's frames take, and if a device cannot keep up it says so once, so the
   stage can move to the lighter fibre set phones already use. It never steps back up (that would flicker between the
   two), and it ignores pauses longer than 100 ms, which are tab switches or the browser tidying memory, not drawing. */
export function createPacer({ window = 60, slowMs = 22, windows = 2, lite = false } = {}) {
  let buf = [], slowRuns = 0;
  return {
    get lite() { return lite; },
    // one frame's interval in ms; true exactly once, on the frame the stage should step down
    tick(ms) {
      if (lite || !(ms > 0) || ms > 100) return false;
      buf.push(ms);
      if (buf.length < window) return false;
      const median = [...buf].sort((a, b) => a - b)[window >> 1];
      buf = [];
      slowRuns = median > slowMs ? slowRuns + 1 : 0;
      if (slowRuns < windows) return false;
      lite = true;
      return true;
    },
  };
}
