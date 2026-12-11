/* UWELL · новорічний режим: гірлянда під меню (блимає в ритм, коли грає музика),
   відлік до 2027. Сам вимикається після 14 січня. */
(() => {
  if (window.__uwNY) return; window.__uwNY = 1;
  const now = new Date(), m = now.getMonth(), day = now.getDate();
  if (!(m === 11 || (m === 0 && day <= 14))) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'uw_ny_off'; let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const NY = new Date(now.getFullYear() + (m === 11 ? 1 : 0), 0, 1).getTime();
  const YEAR = new Date(NY).getFullYear();

  const st = document.createElement('style'); st.id = 'uw-ny-style';
  st.textContent = `#uw-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:58;-webkit-mask:linear-gradient(90deg,#000 0,#000 9%,transparent 24%,transparent 76%,#000 91%,#000);mask:linear-gradient(90deg,#000 0,#000 9%,transparent 24%,transparent 76%,#000 91%,#000)}
@media(max-width:600px){#uw-snow{-webkit-mask:linear-gradient(90deg,#000 0,transparent 16%,transparent 84%,#000);mask:linear-gradient(90deg,#000 0,transparent 16%,transparent 84%,#000)}}
#uw-gar{position:fixed;left:0;right:0;height:34px;pointer-events:none;z-index:59}
#uw-cd{position:fixed;left:16px;bottom:16px;z-index:61;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 14px;border-radius:20px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(30,8,10,.88),rgba(10,10,12,.88));backdrop-filter:blur(12px);color:#fff;cursor:pointer;box-shadow:0 16px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);transition:transform .25s,border-color .25s,opacity .25s}
#uw-cd:hover{transform:translateY(-2px);border-color:rgba(255,75,85,.5)}
#uw-cd .t{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding-right:12px;border-right:1px solid rgba(255,255,255,.1)}
#uw-cd .t small{font:800 9px Manrope,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5)}
#uw-cd .t b{font:900 18px/1 Unbounded,Manrope,system-ui,sans-serif;background:linear-gradient(90deg,#ff4b55,#ffb43d);-webkit-background-clip:text;background-clip:text;color:transparent}
#uw-cd .u{display:flex;gap:6px}
#uw-cd .u span{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:34px}
#uw-cd .u b{font:800 17px/1 Unbounded,Manrope,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff}
#uw-cd .u small{font:700 9px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.45)}
#uw-cd .u i{font-style:normal;color:rgba(255,75,85,.7);font:800 15px/1 Manrope,sans-serif;align-self:flex-start;padding-top:1px}
#uw-cd .ny{font:900 15px Unbounded,Manrope,sans-serif}
#uw-cd[aria-pressed=false]{opacity:.55}
@media(max-width:600px){#uw-cd{left:10px;bottom:10px;padding:8px 10px;gap:9px;border-radius:16px}#uw-cd .t{padding-right:9px}#uw-cd .t b{font-size:14px}#uw-cd .u b{font-size:14px}#uw-cd .u span{min-width:26px}}`;
  document.documentElement.appendChild(st);

  // ── відлік (і кнопка вкл/викл) ──
  const cd = document.createElement('button'); cd.id = 'uw-cd'; cd.type = 'button';
  cd.innerHTML = '<span class="t"><small>До</small><b>' + YEAR + '</b></span><span class="u"></span>';
  const pad = n => String(n).padStart(2, '0'), U = cd.querySelector('.u');
  const tick = () => {
    const left = NY - Date.now();
    if (left <= 0) { cd.querySelector('.t small').textContent = 'UWELL'; U.innerHTML = '<span class="ny">З Новим роком!</span>'; return; }
    const s = Math.floor(left / 1000), parts = [[Math.floor(s / 86400), 'дн'], [Math.floor(s % 86400 / 3600), 'год'], [Math.floor(s % 3600 / 60), 'хв'], [s % 60, 'с']];
    U.innerHTML = parts.map(([v, l], k) => (k ? '<i>:</i>' : '') + '<span><b>' + pad(v) + '</b><small>' + l + '</small></span>').join('');
  };
  tick(); setInterval(tick, 1000);

  // ── гірлянда ──
  const gar = document.createElement('canvas'); gar.id = 'uw-gar'; gar.setAttribute('aria-hidden', 'true');
  const sn = document.createElement('canvas'); sn.id = 'uw-snow'; sn.setAttribute('aria-hidden', 'true');
  document.documentElement.append(sn, gar, cd);
  const g = gar.getContext('2d'), sx = sn.getContext('2d');
  let flakes = [];
  const edgeX = () => { const z = W < 600 ? .16 : .24, r = Math.random() * z * W; return Math.random() < .5 ? r : W - r; };
  const flake = top => ({ x: edgeX(), y: top ? -10 : Math.random() * H, r: .8 + Math.random() * 2.2, vy: .25 + Math.random() * .6, a: Math.random() * 6.28, sw: .3 + Math.random() * .8, o: .25 + Math.random() * .45 });
  const COLS = ['#ff2a36', '#ffffff', '#ffb43d', '#ff2a36', '#ff6a8a'];
  let W = 0, H = 0, dpr = 1, bulbs = [], raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    gar.width = W * dpr; gar.height = 34 * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sn.width = W * dpr; sn.height = H * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, H / (W < 600 ? 22 : 11))); flakes = Array.from({ length: n }, () => flake(false));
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
    sx.clearRect(0, 0, W, H);
    for (const p of flakes) {
      p.a += .01 * dt; p.y += p.vy * dt; p.x += Math.sin(p.a) * p.sw * .3 * dt;
      if (p.y > H + 10) Object.assign(p, flake(true));
      sx.globalAlpha = p.o; sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(p.x, p.y, p.r, 0, 6.283); sx.fill();
    }
    sx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (off || raf) return; gar.style.display = sn.style.display = ''; t0 = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; g.clearRect(0, 0, W, 34); sx.clearRect(0, 0, W, H); };
  const sync = () => {
    cd.setAttribute('aria-pressed', String(!off));
    cd.setAttribute('aria-label', (off ? 'Увімкнути' : 'Вимкнути') + ' гірлянду й сніг'); cd.title = cd.getAttribute('aria-label');
    gar.style.display = sn.style.display = off ? 'none' : ''; off ? stop() : start();
  };
  cd.onclick = e => { e.stopPropagation(); off = !off; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (x) {} sync(); };
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (!off && start()));
  size();
  if (reduce) { off = true; gar.remove(); sn.remove(); cd.onclick = null; cd.style.cursor = 'default'; cd.setAttribute('aria-pressed', 'true'); cd.removeAttribute('title'); cd.setAttribute('aria-label', cd.textContent); return; }
  sync();

})();
