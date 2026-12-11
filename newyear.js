/* UWELL · новорічний сніг. Сам вимикається після 14 січня. */
(() => {
  if (window.__uwSnow) return; window.__uwSnow = 1;
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (!((m === 11) || (m === 0 && day <= 14))) return;
  const KEY = 'uw_snow_off';
  let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const st = document.createElement('style');
  st.textContent = `#uw-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
#uw-snow-btn{position:fixed;left:16px;bottom:16px;z-index:61;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(10,10,12,.7);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .25s,transform .25s}
#uw-snow-btn:hover{background:#e30613;transform:rotate(30deg)}#uw-snow-btn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
#uw-snow-btn[aria-pressed=false]{opacity:.55}
#uw-ny{position:fixed;left:50%;top:84px;z-index:61;transform:translate(-50%,-20px);opacity:0;padding:10px 18px;border-radius:999px;background:linear-gradient(90deg,#e30613,#ff4b55);color:#fff;font:800 14px Manrope,system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 12px 30px rgba(227,6,19,.45);pointer-events:none;transition:opacity .6s,transform .6s;white-space:nowrap}
#uw-ny.on{opacity:1;transform:translate(-50%,0)}`;
  st.id = 'uw-snow-style'; document.documentElement.appendChild(st); // поза <head>: переходи між сторінками його не чіпають

  const cv = document.createElement('canvas'); cv.id = 'uw-snow'; cv.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button'); btn.id = 'uw-snow-btn'; btn.type = 'button';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l1-3.5-3.5-1M20 13.5l-1 3.5 3.5 1M4 13.5l1 3.5-3.5 1M20 10.5l-1-3.5 3.5-1"/></svg>';
  // поза <body>, щоб сніг не зникав при переходах між сторінками
  document.documentElement.append(cv, btn);
  const ctx = cv.getContext('2d');
  let W, H, dpr, flakes = [], raf = 0, t0 = 0;

  const make = (top) => {
    const big = Math.random() < .12, r = big ? 5 + Math.random() * 5 : 1 + Math.random() * 2.4;
    return { x: Math.random() * W, y: top ? -20 : Math.random() * H, r, big,
      vy: (big ? .35 : .5) + Math.random() * .9, vx: -.25 + Math.random() * .5,
      a: Math.random() * 6.28, sw: .4 + Math.random() * 1.2, rot: Math.random() * 6.28, vr: -.01 + Math.random() * .02,
      red: Math.random() < .18, o: .45 + Math.random() * .5 };
  };
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, W * H / 14000));
    while (flakes.length < n) flakes.push(make(false)); flakes.length = n;
  };
  const star = (f) => {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath();
    for (let i = 0; i < 6; i++) { ctx.moveTo(0, 0); ctx.lineTo(0, -f.r); ctx.moveTo(0, -f.r * .55); ctx.lineTo(f.r * .28, -f.r * .8); ctx.moveTo(0, -f.r * .55); ctx.lineTo(-f.r * .28, -f.r * .8); ctx.rotate(Math.PI / 3); }
    ctx.stroke(); ctx.restore();
  };
  const frame = (t) => {
    const dt = Math.min(3, (t - (t0 || t)) / 16.7); t0 = t;
    ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    for (const f of flakes) {
      f.a += .012 * dt; f.y += f.vy * dt; f.x += (f.vx + Math.sin(f.a) * f.sw * .35) * dt; f.rot += f.vr * dt;
      if (f.y > H + 20 || f.x < -30 || f.x > W + 30) Object.assign(f, make(true));
      const c = f.red ? `rgba(255,75,85,${f.o})` : `rgba(255,255,255,${f.o})`;
      if (f.big) { ctx.strokeStyle = c; star(f); }
      else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (off || reduce || raf) return; cv.style.display = ''; t0 = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); };
  const sync = () => { btn.setAttribute('aria-pressed', String(!off)); btn.setAttribute('aria-label', off ? 'Увімкнути сніг' : 'Вимкнути сніг'); btn.title = btn.getAttribute('aria-label'); cv.style.display = off ? 'none' : ''; off ? stop() : start(); };
  btn.onclick = () => { off = !off; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) {} sync(); };
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (!off && start()));
  size(); sync();
  if (reduce) btn.remove();

  // привітання — один раз за сесію
  try { if (!sessionStorage.getItem('uw_ny')) {
    sessionStorage.setItem('uw_ny', '1');
    const ny = document.createElement('div'); ny.id = 'uw-ny'; ny.setAttribute('role', 'status');
    ny.textContent = m === 11 ? 'UWELL вітає з наступаючим 2027!' : 'З Новим 2027 роком від UWELL!';
    document.documentElement.append(ny);
    setTimeout(() => ny.classList.add('on'), 600); setTimeout(() => ny.classList.remove('on'), 5200); setTimeout(() => ny.remove(), 6200);
  } } catch (e) {}
})();
