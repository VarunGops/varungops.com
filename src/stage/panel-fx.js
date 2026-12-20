/* What a panel gives off: a ripple from its region as it opens, and the specks it breaks into as it goes. Plain 2D, at
   one pixel per CSS px, and idle whenever there is nothing in the air. */
export function createFx(canvas) {
  const x = canvas.getContext('2d'); let waves = [], specks = [], last = 0, running = false;
  const start = () => { if (!running) { running = true; canvas.hidden = false; last = performance.now(); requestAnimationFrame(tick); } };
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    x.clearRect(0, 0, canvas.width, canvas.height); x.globalCompositeOperation = 'lighter'; x.lineWidth = 1.1;
    waves = waves.filter(w => (w.t += dt) < 1.9);
    for (const w of waves) {
      if (w.t < 0) continue;
      const q = w.t / 1.9, R = 50 + q * w.reach; x.strokeStyle = w.c; x.globalAlpha = 0.42 * (1 - q) ** 1.6;
      for (let k = 0; k < 4; k++) {
        x.beginPath();
        for (let a = 0; a <= 6.3; a += 0.06) { const r = R + k * 7 + Math.sin(a * 5 + w.s + w.t * 2 + k) * 9 * (1 + q * 2) + Math.sin(a * 11 - w.s + k * 1.7) * 5; x.lineTo(w.x + r * Math.cos(a), w.y + r * Math.sin(a) * 0.86); }
        x.stroke();
      }
    }
    specks = specks.filter(p => (p.t += dt) < p.l);
    for (const p of specks) { if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 0.85 * (1 - p.t / p.l); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    if (waves.length || specks.length) requestAnimationFrame(tick); else { running = false; x.clearRect(0, 0, canvas.width, canvas.height); canvas.hidden = true; }   // an empty layer still costs the page something
  }
  return {
    size(w, h) { canvas.width = Math.round(w); canvas.height = Math.round(h); },
    ripple(px, py, c) { for (let i = 0; i < 3; i++) waves.push({ x: px, y: py, c, t: -i * 0.22, s: Math.random() * 9, reach: Math.min(760, canvas.width * 0.6) }); start(); },
    dissolve({ left, top, width, height }, c) { for (let i = 0; i < 150; i++) specks.push({ x: left + Math.random() * width, y: top + Math.random() * height, vx: (Math.random() - 0.5) * 34, vy: -12 - Math.random() * 46, t: -Math.random() * 0.35, l: 0.8 + Math.random() * 0.9, c, r: 0.6 + Math.random() * 1.7 }); start(); },
  };
}
