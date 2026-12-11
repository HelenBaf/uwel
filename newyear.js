/* UWELL · новорічний режим: гірлянда під меню (блимає в ритм, коли грає музика),
   салют по кліку, відлік до 2027. Сам вимикається після 14 січня. */
(() => {
  if (window.__uwNY) return; window.__uwNY = 1;
  const now = new Date(), m = now.getMonth(), day = now.getDate();
  if (!(m === 11 || (m === 0 && day <= 14))) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'uw_ny_off'; let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const NY = new Date(now.getFullYear() + (m === 11 ? 1 : 0), 0, 1).getTime();
  const YEAR = new Date(NY).getFullYear();

  const st = document.createElement('style'); st.id = 'uw-ny-style';
  st.textContent = `#uw-gar{position:fixed;left:0;right:0;height:34px;pointer-events:none;z-index:59}
#uw-fw{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
#uw-cd{position:fixed;left:16px;bottom:16px;z-index:61;display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;border:1px solid rgba(255,75,85,.45);background:rgba(10,10,12,.78);backdrop-filter:blur(10px);color:#fff;font:700 13px Manrope,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(227,6,19,.25);transition:transform .25s,border-color .25s}
#uw-cd:hover{transform:translateY(-2px);border-color:#ff4b55}
#uw-cd i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#e30613,#ff6a3d);font-style:normal}
#uw-cd i svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round}
#uw-cd b{font-variant-numeric:tabular-nums;letter-spacing:.02em}#uw-cd small{display:block;color:rgba(255,255,255,.6);font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
#uw-cd[aria-pressed=false]{opacity:.6}
@media(max-width:600px){#uw-cd{left:10px;bottom:10px;font-size:12px}}`;
  document.documentElement.appendChild(st);

  // ── відлік (і кнопка вкл/викл) ──
  const cd = document.createElement('button'); cd.id = 'uw-cd'; cd.type = 'button';
  cd.innerHTML = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg></i><span><small></small><b></b></span>';
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const left = NY - Date.now();
    if (left > 0) { const s = Math.floor(left / 1000), d = Math.floor(s / 86400);
      cd.querySelector('small').textContent = 'До ' + YEAR;
      cd.querySelector('b').textContent = (d ? d + ' д ' : '') + pad(Math.floor(s % 86400 / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60);
    } else { cd.querySelector('small').textContent = 'UWELL'; cd.querySelector('b').textContent = 'З Новим ' + YEAR + '!'; }
  };
  tick(); setInterval(tick, 1000);

  // ── гірлянда ──
  const gar = document.createElement('canvas'); gar.id = 'uw-gar'; gar.setAttribute('aria-hidden', 'true');
  const fw = document.createElement('canvas'); fw.id = 'uw-fw'; fw.setAttribute('aria-hidden', 'true');
  document.documentElement.append(gar, fw, cd);
  const g = gar.getContext('2d'), f = fw.getContext('2d');
  const COLS = ['#ff2a36', '#ffffff', '#ffb43d', '#ff2a36', '#ff6a8a'];
  let W = 0, H = 0, dpr = 1, bulbs = [], raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    gar.width = W * dpr; gar.height = 34 * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    fw.width = W * dpr; fw.height = H * dpr; f.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = W < 600 ? 34 : 44; bulbs = [];
    for (let x = step / 2, i = 0; x < W; x += step, i++) bulbs.push({ x, i, c: COLS[i % COLS.length] });
  };
  const playing = () => document.getElementById('uwp')?.classList.contains('on');
  const headerBottom = () => { const t = document.getElementById('top'); return t ? Math.max(0, t.getBoundingClientRect().bottom) : 0; };
  const wireY = x => { const span = W < 600 ? 136 : 176, p = (x % span) / span; return 6 + Math.sin(p * Math.PI) * 9; };

  // ── салют ──
  let parts = [];
  const burst = (x, y, big) => {
    const n = big ? 140 : 85, hue = Math.random() < .5 ? 0 : 1;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.283, sp = (big ? 2.5 : 1.6) + Math.random() * (big ? 5 : 3.6);
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, dec: .012 + Math.random() * .014,
        c: [hue ? '#ffffff' : '#ff2a36', '#ffb43d', '#ff4b55', '#ffffff'][k % 4], r: 1.8 + Math.random() * 2.4 });
    }
  };

  let t0 = 0;
  const frame = (t) => {
    const dt = Math.min(3, (t - (t0 || t)) / 16.7); t0 = t;
    // гірлянда: біжучий вогник, а коли грає музика — пульс у ритмі ~118 BPM
    gar.style.top = headerBottom() + 'px';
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
    // салют
    f.clearRect(0, 0, W, H);
    if (parts.length) {
      f.globalCompositeOperation = 'lighter';
      parts = parts.filter(p => (p.life -= p.dec * dt) > 0);
      for (const p of parts) {
        p.vx *= .985; p.vy = p.vy * .985 + .06 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        f.globalAlpha = p.life; f.fillStyle = p.c; f.beginPath(); f.arc(p.x, p.y, p.r * (0.6 + p.life * .6), 0, 6.283); f.fill();
      }
      f.globalAlpha = 1; f.globalCompositeOperation = 'source-over';
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (off || raf) return; gar.style.display = fw.style.display = ''; t0 = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; parts = []; g.clearRect(0, 0, W, 34); f.clearRect(0, 0, W, H); };
  const sync = () => {
    cd.setAttribute('aria-pressed', String(!off));
    cd.setAttribute('aria-label', (off ? 'Увімкнути' : 'Вимкнути') + ' новорічні ефекти'); cd.title = cd.getAttribute('aria-label');
    gar.style.display = fw.style.display = off ? 'none' : ''; off ? stop() : start();
  };
  cd.onclick = e => { e.stopPropagation(); off = !off; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (x) {} sync(); };
  addEventListener('pointerdown', e => { if (!off && raf && e.isPrimary && !e.target.closest?.('input,textarea,select,video,.cab-modal')) burst(e.clientX, e.clientY, false); }, { passive: true });
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (!off && start()));
  size();
  if (reduce) { off = true; gar.remove(); fw.remove(); cd.onclick = null; cd.style.cursor = 'default'; cd.setAttribute('aria-pressed', 'true'); cd.removeAttribute('title'); cd.setAttribute('aria-label', cd.textContent); return; }
  sync();

  // перший візит за сесію — привітальний салют
  try { if (!off && !sessionStorage.getItem('uw_ny_fw')) { sessionStorage.setItem('uw_ny_fw', '1');
    [[.25, .35, 300], [.72, .28, 750], [.5, .42, 1200]].forEach(([px, py, ms]) => setTimeout(() => burst(W * px, H * py, true), ms)); } } catch (e) {}
})();
