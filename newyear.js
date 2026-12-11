/* UWELL · новорічний режим: гірлянда під меню (блимає в ритм, коли грає музика),
   сніг по краях. Сам вимикається після 14 січня. */
(() => {
  if (window.__uwNY) return; window.__uwNY = 1;
  const now = new Date(), m = now.getMonth(), day = now.getDate();
  if (!(m === 11 || (m === 0 && day <= 14))) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = false;
  const NY = new Date(now.getFullYear() + (m === 11 ? 1 : 0), 0, 1).getTime();
  const YEAR = new Date(NY).getFullYear();

  const st = document.createElement('style'); st.id = 'uw-ny-style';
  st.textContent = `#uw-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:58;-webkit-mask:linear-gradient(90deg,#000 0,#000 9%,transparent 24%,transparent 76%,#000 91%,#000);mask:linear-gradient(90deg,#000 0,#000 9%,transparent 24%,transparent 76%,#000 91%,#000)}
@media(max-width:600px){#uw-snow{-webkit-mask:linear-gradient(90deg,#000 0,transparent 16%,transparent 84%,#000);mask:linear-gradient(90deg,#000 0,transparent 16%,transparent 84%,#000)}}
#uw-gar{position:absolute;left:0;right:0;height:34px;pointer-events:none;z-index:49}`;
  document.documentElement.appendChild(st);

  // ── гірлянда ──
  const gar = document.createElement('canvas'); gar.id = 'uw-gar'; gar.setAttribute('aria-hidden', 'true');
  const sn = document.createElement('canvas'); sn.id = 'uw-snow'; sn.setAttribute('aria-hidden', 'true');
  document.documentElement.append(sn, gar);
  const g = gar.getContext('2d'), sx = sn.getContext('2d');
  let flakes = [];
  const edgeX = () => { const z = W < 600 ? .16 : .24, r = Math.random() * z * W; return Math.random() < .5 ? r : W - r; };
  const flake = top => ({ x: edgeX(), y: top ? -10 : Math.random() * H, r: 3 + Math.random() * 6, vy: .25 + Math.random() * .55, a: Math.random() * 6.28, sw: .3 + Math.random() * .8, o: .3 + Math.random() * .45, rot: Math.random() * 6.28, vr: -.008 + Math.random() * .016 });
  const flakeShape = (c, p) => {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath();
    const r = p.r, b = r * .45, t = r * .3;
    for (let i = 0; i < 6; i++) { c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -b); c.lineTo(t, -b - t); c.moveTo(0, -b); c.lineTo(-t, -b - t); if (r > 6) { c.moveTo(0, -r * .75); c.lineTo(t * .7, -r * .75 - t * .7); c.moveTo(0, -r * .75); c.lineTo(-t * .7, -r * .75 - t * .7); } c.rotate(Math.PI / 3); }
    c.lineWidth = r > 6 ? 1.3 : 1; c.stroke(); c.restore();
  };
  const COLS = ['#ff2a36', '#ffffff', '#ffb43d', '#ff2a36', '#ff6a8a'];
  let W = 0, H = 0, dpr = 1, bulbs = [], raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = document.documentElement.clientWidth || innerWidth; H = innerHeight;
    if (scrollY < 5) gar.style.top = headerBottom() + 'px';
    gar.width = W * dpr; gar.height = 34 * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sn.width = W * dpr; sn.height = H * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(60, H / (W < 600 ? 30 : 15))); flakes = Array.from({ length: n }, () => flake(false));
    const step = W < 600 ? 34 : 44; bulbs = [];
    for (let x = step / 2, i = 0; x < W; x += step, i++) bulbs.push({ x, i, c: COLS[i % COLS.length] });
  };
  const playing = () => document.getElementById('uwp')?.classList.contains('on');
  const headerBottom = () => { const t = document.getElementById('top'); return t ? Math.max(0, t.getBoundingClientRect().bottom) : 0; };
  const wireY = x => { const span = W < 600 ? 136 : 176, p = (x % span) / span; return 6 + Math.sin(p * Math.PI) * 9; };


  let t0 = 0;
  const frame = (t) => {
    const dt = Math.min(3, (t - (t0 || t)) / 16.7); t0 = t;
    // гірлянда: біжучий вогник, а коли грає музика — пульс у ритмі ~118 BPM
    g.clearRect(0, 0, W, 34);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x <= W; x += 4) { const y = wireY(x); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const beat = playing() ? Math.pow(Math.max(0, Math.cos((t / 1000) * (118 / 60) * Math.PI)), 6) : 0;
    for (const b of bulbs) {
      const y = wireY(b.x) + 7;
      const chase = playing() ? (b.i % 2 === Math.floor(t / 508) % 2 ? .55 + beat * .45 : .25 + beat * .3)
                              : .35 + .65 * Math.max(0, Math.sin(t / 380 - b.i * .55));
      g.globalAlpha = chase * .55; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, y, 7 + beat * 5, 0, 6.283); g.fill();
      g.globalAlpha = .4 + chase * .6; g.beginPath(); g.ellipse(b.x, y, 3.2, 4.4, 0, 0, 6.283); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#2a2a2e'; g.fillRect(b.x - 2, y - 7, 4, 3);
    }
    g.globalAlpha = 1;
    sx.clearRect(0, 0, W, H); sx.strokeStyle = '#fff'; sx.lineCap = 'round';
    for (const p of flakes) {
      p.a += .01 * dt; p.y += p.vy * dt; p.x += Math.sin(p.a) * p.sw * .3 * dt;
      if (p.y > H + 10) Object.assign(p, flake(true));
      p.rot += p.vr * dt; sx.globalAlpha = p.o; flakeShape(sx, p);
    }
    sx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (off || raf) return; gar.style.display = sn.style.display = ''; t0 = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; g.clearRect(0, 0, W, 34); sx.clearRect(0, 0, W, H); };
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  size();
  if (reduce) { gar.remove(); sn.remove(); return; }
  start();

})();
