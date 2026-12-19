/* UWELL · кабінет студії: проєкти, оплати, дедлайни, сесії */
(() => {
'use strict';
const root = document.getElementById('cab');
if (!root) return;

/* ── довідники ── */
const STAGES = ['Домовленість', 'Демо', 'Запис', 'Зведення', 'Мастеринг', 'Обкладинка / відео', 'Реліз', 'Готово', 'Триває', 'На паузі'];
const BRAND_STAGES = ['Домовленість', 'Триває', 'Готово', 'На паузі'];
const FLOW = STAGES.slice(0, 8);
const STAGE_HUE = { 'Домовленість': 'gray', 'Демо': 'purple', 'Запис': 'red', 'Зведення': 'orange', 'Мастеринг': 'yellow', 'Обкладинка / відео': 'teal', 'Реліз': 'blue', 'Готово': 'green', 'Триває': 'blue', 'На паузі': 'gray' };
const KINDS = ['Запис', 'Зведення', 'Мастеринг', 'Зйомка', 'Зустріч'];
const SSTATUS = ['Заплановано', 'Проведено', 'Скасовано'];
const METHODS = ['Картка', 'Готівка', 'Рахунок / ФОП', 'Рахунок ТОВ', 'Інше'];
const ROLES = { admin: 'Адмін', staff: 'Команда', producer: 'Саунд-продюсер', engineer: 'Мікс / мастер-інженер', videographer: 'Відеограф', client: 'Артист' };
const TEAM_ROLES = ['admin', 'staff', 'producer', 'engineer', 'videographer'];
const TAB_ICO = {
  overview: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  projects: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  payments: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  sessions: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  releases: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  artists: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.8 3.5 6"/>',
  team: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  leads: '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  my: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
};
const RKINDS = ['Сингл', 'EP', 'Альбом', 'Кліп'];
const RSTATUS = ['В роботі', 'Заплановано', 'Вийшов'];
const RS_HUE = { 'В роботі': 'yellow', 'Заплановано': 'blue', 'Вийшов': 'green' };
const PLATFORMS = ['Spotify', 'Apple Music', 'YouTube', 'YouTube Music', 'Deezer', 'TikTok', 'Інше'];
const num = n => new Intl.NumberFormat('uk-UA').format(Math.round(+n || 0));
const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';

/* ── дрібниці ── */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 }).format(Math.round(+n || 0)) + ' ₴';
const pad = n => String(n).padStart(2, '0');
const isoDay = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => isoDay(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDay(d); };
const fDate = s => s ? new Date(s.length > 10 ? s : s + 'T12:00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }) : '—';
const fDay = s => new Date(s + 'T12:00:00').toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
const fTime = s => new Date(s).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
const dayOf = s => isoDay(new Date(s));
const daysTo = s => Math.round((new Date(s + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
const rel = s => { const n = daysTo(s); return n === 0 ? 'сьогодні' : n === 1 ? 'завтра' : n === -1 ? 'вчора' : n < 0 ? `${-n} дн. тому` : `через ${n} дн.`; };
const pill = (t, hue) => `<span class="pl-${hue || 'gray'} pill">${esc(t)}</span>`;
const by = k => (a, b) => (a[k] ?? '') < (b[k] ?? '') ? -1 : (a[k] ?? '') > (b[k] ?? '') ? 1 : 0;

/* ── дані: Supabase або демо ── */
const cfg = window.UWELL_CABINET || {};
let demo = false;
try { if (location.hash === '#demo') sessionStorage.setItem('cab_demo', '1'); demo = sessionStorage.getItem('cab_demo') === '1'; } catch (e) { demo = location.hash === '#demo'; }
const live = !!(cfg.url && cfg.key && window.supabase);
if (!live && !demo) { root.innerHTML = notReady(); bindNotReady(); return; }
const api = demo ? demoApi() : supaApi();

function supaApi() {
  const sb = window.supabase.createClient(cfg.url, cfg.key);
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const redirect = location.origin + location.pathname;
  return {
    sb,
    async user() { const { data } = await sb.auth.getSession(); return data.session?.user || null; },
    onAuth(cb) { sb.auth.onAuthStateChange((ev, s) => cb(ev, s?.user || null)); },
    signIn: (email, password) => sb.auth.signInWithPassword({ email, password }).then(ok),
    signUp: (email, password, full_name) => sb.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: redirect } }).then(ok),
    reset: email => sb.auth.resetPasswordForEmail(email, { redirectTo: redirect }).then(ok),
    setPassword: password => sb.auth.updateUser({ password }).then(ok),
    signOut: () => sb.auth.signOut(),
    list: t => sb.from(t).select('*').then(ok),
    insert: (t, row) => sb.from(t).insert(row).select().single().then(ok),
    update: (t, id, patch) => sb.from(t).update(patch).eq('id', id).select().single().then(ok),
    remove: (t, id) => sb.from(t).delete().eq('id', id).then(ok),
    cal: body => sb.functions.invoke('calendar-sync', { body }).then(({ data, error }) => { if (error) throw error; return data; }),
    upsert: (t, row) => sb.from(t).upsert(row).select().single().then(ok),
    async fn(name, body) {
      const { data, error } = await sb.functions.invoke(name, { body });
      if (error) { let m = error.message; try { const j = await error.context.json(); if (j?.error) m = j.error; } catch (e) {} if (/Failed to send|not found|404/i.test(m)) m = 'функцію ще не розгорнуто в Supabase'; throw new Error(m); }
      if (data?.error) throw new Error(data.error);
      return data;
    },
  };
}

function demoApi() {
  const uid = () => Math.random().toString(36).slice(2, 10);
  const t = today(), at = (d, h, m = 0) => { const x = new Date(addDays(t, d) + 'T00:00:00'); x.setHours(h, m); return x.toISOString(); };
  const A = [['NOVA', 'Олена', '+380 67 000 00 01', '@nova.music'], ['KRAIT', 'Максим', '+380 50 000 00 02', '@krait'], ['Сонячні', 'Ірина', '+380 63 000 00 03', '@sonyachni.band'], ['DIMA FLOW', 'Дмитро', '+380 93 000 00 04', '@dimaflow']]
    .map(([name, contact, phone, social]) => ({ id: uid(), name, contact, phone, social, email: '', notes: '' }));
  const P = [[0, 'Сингл «Небо»', 'Трек під ключ', 'Зведення', 5, 18000, 'Саша'], [0, 'Кліп «Небо»', 'Відеокліп', 'Домовленість', 30, 45000, 'Влад'], [1, 'EP «Ніч»', 'Запис + зведення 4 треків', 'Запис', 12, 32000, 'Саша'],
    [2, 'Пісня до весілля', 'Аранжування', 'Мастеринг', -2, 9000, 'Олег'], [3, 'Трек «Квартал»', 'Зведення і мастеринг', 'Готово', -10, 6000, 'Олег'], [3, 'Альбом', 'Запис 8 треків', 'На паузі', null, 60000, 'Саша']]
    .map(([a, title, service, stage, dl, price, responsible]) => ({ id: uid(), kind: 'studio', artist_id: A[a].id, title, service, stage, deadline: dl == null ? null : addDays(t, dl), price, responsible, notes: '' }));
  P.push({ id: uid(), kind: 'brand', artist_id: A[3].id, title: 'Амбасадорство «Polaris Wear»', service: '3 пости, 6 сторіз, зйомка кампанії', stage: 'Триває', deadline: addDays(t, 150), price: 120000, payer: 'ТОВ «Поларіс Веар» (демо)', payer_code: '12345678', artist_share: 60000, responsible: 'Олена', notes: 'Договір № 7 від 01.12' });
  const Y = [[0, 9000, null, -20, 'Картка'], [0, 9000, 3, null, ''], [1, 15000, null, -12, 'Готівка'], [1, 15000, 9, null, ''], [2, 16000, null, -15, 'Рахунок / ФОП'], [2, 16000, -1, null, ''], [3, 4500, null, -25, 'Картка'], [3, 4500, -4, null, ''], [4, 6000, null, -9, 'Картка'], [5, 20000, null, -60, 'Готівка']]
    .map(([p, amount, due, paid, method]) => ({ id: uid(), direction: 'in', project_id: P[p].id, amount, due_date: due == null ? null : addDays(t, due), paid_at: paid == null ? null : addDays(t, paid), method, note: '' }));
  Y.push({ id: uid(), direction: 'in', project_id: P[6].id, amount: 60000, due_date: null, paid_at: addDays(t, -7), method: 'Рахунок ТОВ', note: 'Рахунок № 3' }, { id: uid(), direction: 'in', project_id: P[6].id, amount: 60000, due_date: addDays(t, 25), paid_at: null, method: '', note: 'Рахунок № 4' }, { id: uid(), direction: 'out', project_id: P[6].id, amount: 30000, due_date: null, paid_at: addDays(t, -3), method: 'Рахунок / ФОП', note: 'Перша частина' });
  const S = [[1, 2, 0, 12, 15, 'Запис', 'Саша', 'Заплановано'], [0, 0, 0, 17, 20, 'Зведення', 'Саша', 'Заплановано'], [2, 3, 1, 11, 13, 'Мастеринг', 'Олег', 'Заплановано'], [1, 2, 3, 14, 18, 'Запис', 'Саша', 'Заплановано'], [0, 1, 6, 10, 12, 'Зустріч', 'Влад', 'Заплановано'], [3, 4, -3, 15, 17, 'Мастеринг', 'Олег', 'Проведено']]
    .map(([a, p, d, h1, h2, kind, engineer, status]) => ({ id: uid(), artist_id: A[a].id, project_id: P[p].id, starts_at: at(d, h1), ends_at: at(d, h2), kind, engineer, status, note: '' }));
  const R = [{ id: 'me', email: 'demo@uwell.kyiv.ua', full_name: 'Демо-адмін', role: 'admin', artist_id: null }, { id: uid(), email: 'sasha@uwell.kyiv.ua', full_name: 'Саша', role: 'staff', artist_id: null }, { id: uid(), email: 'nova@gmail.com', full_name: 'Олена (NOVA)', role: 'client', artist_id: A[0].id }];
  const L = [[0, 'Небо', 'Сингл', 'Заплановано', 18], [0, 'Світанок', 'Сингл', 'Вийшов', -75], [1, 'Ніч', 'EP', 'В роботі', 40], [3, 'Квартал', 'Сингл', 'Вийшов', -40]]
    .map(([a, title, kind, status, d]) => ({ id: uid(), artist_id: A[a].id, title, kind, status, release_date: addDays(t, d), spotify_url: status === 'Вийшов' ? 'https://open.spotify.com/' : null, youtube_url: null, apple_url: null, other_url: null, cover_url: null, notes: '' }));
  const mo = k => { const d = new Date(t + 'T12:00:00'); d.setDate(1); d.setMonth(d.getMonth() - k); return isoDay(d); };
  const T = [];
  [[1, [[2, 'Spotify', 4200, 1900], [2, 'YouTube', 2600, null], [1, 'Spotify', 6100, 2500], [1, 'Apple Music', 900, 400], [1, 'YouTube', 3100, null], [0, 'Spotify', 5300, 2200], [0, 'Apple Music', 750, 330], [0, 'YouTube', 2800, null]]], [3, [[1, 'Spotify', 1800, 800], [0, 'Spotify', 2400, 1100], [0, 'TikTok', 5200, null]]]]
    .forEach(([ri, rows]) => rows.forEach(([k, platform, streams, listeners]) => T.push({ id: uid(), release_id: L[ri].id, period: mo(k), platform, streams, listeners })));
  Y.forEach(y => { y.pay_code = 'UW-' + y.id.slice(0, 6).toUpperCase(); });
  const B = [[0, 9000, 'Олена К.', 'Оплата за трек', Y[0].pay_code], [-2, 15000, 'Максим Д.', 'Запис EP', ''], [-5, 4500, 'Ірина С.', 'Аранжування ' + Y[7].pay_code, '']]
    .map(([d, amount, counter_name, comment, code], k) => ({ id: 'tx' + k, account: 'demo', time: addDays(t, d) + 'T12:00:00', amount, counter_name, description: 'Від: ' + counter_name, comment: (comment + ' ' + code).trim(), payment_id: null }));
  B[0].payment_id = Y[0].id;
  const G = [{ key: 'iban', value: 'UA21 3220 0100 0002 6007 2335 6600 1' }, { key: 'recipient', value: 'ТОВ «Демо Рекордс»' }, { key: 'tax_id', value: '12345678' }];
  const LD = [{ id: uid(), created_at: new Date(Date.now() - 36e5).toISOString(), name: 'Марина (демо)', phone: '+380 67 000 00 00', service: 'Запис треку / пісня під ключ', social: '@marina_demo', message: 'Розрахунок з калькулятора:\n• Пісня під ключ — 45 000 ₴\nРазом: від 45 000 ₴', status: 'new' }];
  const db = { leads: LD, artists: A, projects: P, payments: Y, sessions: S, profiles: R, releases: L, release_stats: T, bank_tx: B, app_settings: G };
  const wait = v => new Promise(r => setTimeout(() => r(v), 60));
  return {
    demo: true,
    user: () => wait({ id: 'me', email: 'demo@uwell.kyiv.ua' }),
    onAuth() {}, signIn: wait, signUp: wait, reset: wait, setPassword: wait,
    signOut() { try { sessionStorage.removeItem('cab_demo'); } catch (e) {} location.hash = ''; location.reload(); return wait(); },
    list: t => wait(db[t].map(r => ({ ...r }))),
    insert: (t, row) => { const r = { id: uid(), ...row }; db[t].push(r); return wait({ ...r }); },
    update: (t, id, patch) => { const r = db[t].find(x => x.id === id); Object.assign(r, patch); return wait({ ...r }); },
    remove: (t, id) => { db[t] = db[t].filter(x => x.id !== id); if (t === 'projects') { db.payments = db.payments.filter(x => x.project_id !== id); } if (t === 'releases') { db.release_stats = db.release_stats.filter(x => x.release_id !== id); } if (t === 'artists') { db.releases = db.releases.filter(r => r.artist_id !== id); const ps = db.projects.filter(p => p.artist_id === id).map(p => p.id); db.projects = db.projects.filter(p => p.artist_id !== id); db.payments = db.payments.filter(x => !ps.includes(x.project_id)); db.sessions = db.sessions.filter(x => x.artist_id !== id); } return wait(); },
    cal: () => wait({ ok: true, demo: true }),
    upsert: (t, row) => { const k = t === 'app_settings' ? 'key' : 'id'; const r = db[t].find(x => x[k] === row[k]); if (r) Object.assign(r, row); else db[t].push({ ...row }); return wait({ ...row }); },
    fn: (name, body) => wait(name === 'mono-pay' ? { url: 'demo' } : { ok: true, accounts: 1, imported: 3, matched: 1 }),
  };
}

/* ── стан ── */
const S = { user: null, profile: null, artists: [], projects: [], payments: [], sessions: [], profiles: [], releases: [], release_stats: [], noReleases: false, leads: [], noLeads: false, bankTx: [], settings: {}, noBank: false, asClient: false, view: '', f: { q: '', artist: '', stage: 'active', pay: 'due', past: false, rel: 'all' } };
const isStaff = () => !S.asClient && S.profile && TEAM_ROLES.includes(S.profile.role);
const isAdmin = () => !S.asClient && S.profile?.role === 'admin';
const artist = id => S.artists.find(a => a.id === id);
const project = id => S.projects.find(p => p.id === id);
const aName = id => artist(id)?.name || '—';
const isOut = x => x?.direction === 'out';
const isBrand = p => p?.kind === 'brand';
const paidOf = pid => S.payments.filter(x => x.project_id === pid && x.paid_at && !isOut(x)).reduce((s, x) => s + +x.amount, 0);
const paidOutOf = pid => S.payments.filter(x => x.project_id === pid && x.paid_at && isOut(x)).reduce((s, x) => s + +x.amount, 0);
const recvOf = p => Math.max(0, +p.price - paidOf(p.id));
const debtOf = p => isBrand(p) ? 0 : recvOf(p);
const shareDueOf = p => isBrand(p) ? Math.max(0, +p.artist_share - paidOutOf(p.id)) : 0;
const brandTag = p => isBrand(p) ? `<span class="pl-purple pill">Партнерство${p.payer ? ' · ' + esc(p.payer) : ''}</span>` : '';
const projLabel = p => p ? `${aName(p.artist_id)} — ${p.title}` : '—';
const statsOf = rid => S.release_stats.filter(x => x.release_id === rid);
const streamsOf = rid => statsOf(rid).reduce((s, x) => s + +x.streams, 0);

async function loadAll() {
  const [artists, projects, payments, sessions] = await Promise.all(['artists', 'projects', 'payments', 'sessions'].map(t => api.list(t)));
  Object.assign(S, { artists: artists.sort(by('name')), projects, payments, sessions });
  try { const [rl, rs] = await Promise.all([api.list('releases'), api.list('release_stats')]); S.releases = rl; S.release_stats = rs; S.noReleases = false; }
  catch (e) { S.releases = []; S.release_stats = []; S.noReleases = true; }
  try { const st = await api.list('app_settings'); S.settings = Object.fromEntries(st.map(x => [x.key, x.value])); } catch (e) { S.settings = {}; }
  S.profiles = await api.list('profiles');
  S.profile = S.profiles.find(p => p.id === S.user.id) || null;
  if (S.profile && TEAM_ROLES.includes(S.profile.role)) { try { S.leads = (await api.list('leads')).sort((a, b) => b.created_at.localeCompare(a.created_at)); S.noLeads = false; } catch (e) { S.leads = []; S.noLeads = true; } }
  if (S.profile && TEAM_ROLES.includes(S.profile.role)) { try { S.bankTx = (await api.list('bank_tx')).sort((a, b) => b.time.localeCompare(a.time)); S.noBank = false; } catch (e) { S.bankTx = []; S.noBank = true; } }
}

/* календар: тихо, помилка лише в рядку стану */
async function cal(body) {
  if (!isStaff()) return;
  try { const r = await api.cal(body); if (r && r.error) throw new Error(r.error); }
  catch (e) { toast('Збережено, але Google Календар не оновився: ' + (e.message || e), true); }
}

/* ── каркас ── */
function notReady() {
  return `<div class="cab-auth"><div class="cab-box"><span class="eyebrow">Кабінет</span><h1 class="cab-h">Кабінет ще підключається</h1>
  <p class="cab-mute">Сайт поки не з'єднаний з базою даних. Як тільки адміністратор додасть ключі, тут з'явиться вхід для команди й артистів.</p>
  <button class="btn" id="cab-demo">Подивитися демо</button></div></div>`;
}
function bindNotReady() { document.getElementById('cab-demo').onclick = () => { location.hash = '#demo'; location.reload(); }; }

function authScreen(mode = 'in', msg = '') {
  const t = { in: ['Вхід у кабінет', 'Увійти'], up: ['Створити акаунт', 'Зареєструватися'], forgot: ['Відновити пароль', 'Надіслати посилання'], newpw: ['Новий пароль', 'Зберегти пароль'] }[mode];
  root.innerHTML = `<div class="cab-auth"><form class="cab-box" id="af" novalidate>
   <span class="eyebrow">UWELL · Кабінет</span><h1 class="cab-h">${t[0]}</h1>
   ${mode === 'up' ? '<label class="cab-f">Ім\'я або назва артиста<input name="name" autocomplete="name" required></label>' : ''}
   ${mode !== 'newpw' ? '<label class="cab-f">Пошта<input name="email" type="email" autocomplete="email" required></label>' : ''}
   ${mode === 'in' || mode === 'up' || mode === 'newpw' ? `<label class="cab-f">Пароль<span class="pwrap"><input name="pw" type="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" minlength="6" required><button type="button" class="eye" aria-label="Показати пароль" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/></svg></button></span></label>${mode !== 'in' ? '<small class="cab-mute cab-small">Щонайменше 6 символів</small>' : ''}` : ''}
   <p class="cab-msg" id="am" role="alert">${esc(msg)}</p>
   <button class="btn" type="submit">${t[1]}</button>
   <div class="cab-links">${mode === 'in' ? '<a href="#" data-m="up">Створити акаунт</a><a href="#" data-m="forgot">Забули пароль?</a>' : mode === 'newpw' ? '' : '<a href="#" data-m="in">Я вже маю акаунт</a>'}</div>
   ${mode === 'up' ? '<p class="cab-mute cab-small">Після реєстрації студія відкриє вам доступ до ваших проєктів.</p>' : ''}
  </form></div>`;
  root.querySelectorAll('[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); authScreen(a.dataset.m); });
  const f = root.querySelector('#af'), m = root.querySelector('#am');
  root.querySelectorAll('.eye').forEach(b => b.onclick = () => { const i = b.previousElementSibling, show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Сховати пароль' : 'Показати пароль'); i.focus(); });
  f.onsubmit = async e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(f)); const b = f.querySelector('button'); b.disabled = true; m.className = 'cab-msg';
    try {
      if (mode === 'in') { await api.signIn(v.email.trim(), v.pw); await boot(); }
      else if (mode === 'up') { const r = await api.signUp(v.email.trim(), v.pw, v.name.trim()); if (r?.session) await boot(); else authScreen('in', 'Готово! Підтвердіть пошту за посиланням у листі, потім увійдіть.'); }
      else if (mode === 'forgot') { await api.reset(v.email.trim()); m.classList.add('ok'); m.textContent = 'Посилання для нового пароля надіслано на пошту.'; }
      else { await api.setPassword(v.pw); history.replaceState(null, '', location.pathname); await boot(); }
    } catch (x) { m.textContent = humanErr(x); } finally { b.disabled = false; }
  };
}
const humanErr = x => { const s = String(x.message || x); return /Invalid login/i.test(s) ? 'Неправильна пошта або пароль.' : /Email not confirmed/i.test(s) ? 'Спершу підтвердіть пошту за посиланням у листі.' : /already registered/i.test(s) ? 'Така пошта вже зареєстрована. Увійдіть або відновіть пароль.' : /least 6/i.test(s) ? 'Пароль — щонайменше 6 символів.' : /rate limit/i.test(s) ? 'Забагато спроб. Спробуйте за кілька хвилин.' : s; };

function shell() {
  const tabs = isStaff()
    ? [['overview', 'Огляд'], ['leads', 'Заявки' + (S.leads.filter(x => x.status === 'new').length ? ' · ' + S.leads.filter(x => x.status === 'new').length : '')], ['projects', 'Проєкти'], ['payments', 'Оплати'], ['sessions', 'Сесії'], ['releases', 'Релізи'], ['artists', 'Артисти'], ...(isAdmin() ? [['team', 'Команда']] : []), ...(S.profile?.artist_id ? [['my', 'Мої проєкти']] : [])]
    : [['my', 'Мої проєкти']];
  if (!tabs.some(t => t[0] === S.view)) S.view = tabs[0][0];
  const who = S.asClient ? (S.artists[0]?.contact || S.artists[0]?.name || 'артист') : (S.profile?.full_name || S.user.email);
  root.innerHTML = `${api.demo ? `<div class="cab-demo"><p><b>Демо-режим:</b> вигадані дані, нічого не зберігається.</p><span><button data-as="staff" aria-pressed="${!S.asClient}">Як команда</button><button data-as="client" aria-pressed="${S.asClient}">Як артист</button></span></div>` : ''}
  <div class="cab-top"><div><span class="eyebrow">Кабінет</span><h1 class="cab-h">${isStaff() ? 'Студія UWELL' : 'Привіт, ' + esc(who.split(' ')[0])}</h1></div>
   <div class="cab-me"><span>${esc(who)}<small>${esc(S.asClient ? 'Артист' : ROLES[S.profile?.role] || '')}</small></span><button class="cab-ghost" id="out">Вийти</button></div></div>
  ${tabs.length > 1 ? `<nav class="cab-tabs" aria-label="Розділи кабінету">${tabs.map(([k, l]) => `<a href="#${k}" ${k === S.view ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICO[k] || ''}</svg><span>${l}</span></a>`).join('')}</nav>` : ''}
  <div id="cv"></div><div class="cab-toast" id="toast" role="status"></div>`;
  root.querySelector('#out').onclick = () => api.signOut().then(() => authScreen('in'));
  root.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { S.asClient = b.dataset.as === 'client'; if (S.asClient) S.view = 'my'; else S.view = 'overview'; history.replaceState(null, '', '#' + S.view); shell(); });
  view();
}

function view() {
  const v = root.querySelector('#cv'); if (!v) return;
  root.querySelectorAll('.cab-tabs a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + S.view));
  if (!isStaff() || S.view === 'my') { v.innerHTML = clientView(); bindClient(v); return; }
  v.innerHTML = ({ overview, leads: leadsView, projects: projectsView, payments: paymentsView, sessions: sessionsView, releases: releasesView, artists: artistsView, team: teamView })[S.view]();
  bind(v);
}
const VIEWS = ['overview', 'leads', 'projects', 'payments', 'sessions', 'releases', 'artists', 'team', 'my'];
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS.includes(h) && root.querySelector('#cv')) { S.view = h; shell(); } });

/* ── огляд ── */
function overview() {
  const t = today(), wk = addDays(t, 7), hz = addDays(t, 14);
  const debt = S.projects.reduce((s, p) => s + debtOf(p), 0);
  const brands = S.projects.filter(p => isBrand(p) && p.stage !== 'На паузі'), bRecv = brands.reduce((s, p) => s + recvOf(p), 0), bShare = brands.reduce((s, p) => s + shareDueOf(p), 0);
  const unpaid = S.payments.filter(x => !x.paid_at && x.due_date && !isOut(x));
  const late = unpaid.filter(x => x.due_date < t);
  const dls = S.projects.filter(p => p.deadline && p.stage !== 'Готово' && p.stage !== 'На паузі');
  const todayS = S.sessions.filter(s => dayOf(s.starts_at) === t && s.status !== 'Скасовано');
  const monthPaid = S.payments.filter(x => x.paid_at && !isOut(x) && x.paid_at.slice(0, 7) === t.slice(0, 7)).reduce((s, x) => s + +x.amount, 0);
  const items = [
    ...S.payments.filter(x => !x.paid_at && x.due_date && isOut(x) && x.due_date <= hz).map(x => ({ d: x.due_date, k: 'pay', late: x.due_date < t, t: `Виплата артисту ${money(x.amount)}`, s: projLabel(project(x.project_id)), go: 'payments' })),
    ...unpaid.filter(x => x.due_date <= hz).map(x => ({ d: x.due_date, k: 'pay', late: x.due_date < t, t: `${isBrand(project(x.project_id)) ? 'Від бренду' : 'Оплата'} ${money(x.amount)}`, s: projLabel(project(x.project_id)), go: 'payments' })),
    ...dls.filter(p => p.deadline <= hz).map(p => ({ d: p.deadline, k: 'dl', late: p.deadline < t, t: `Дедлайн: ${p.title}`, s: `${aName(p.artist_id)} · ${p.stage}`, go: 'projects' })),
    ...S.releases.filter(r => r.release_date && r.status !== 'Вийшов' && r.release_date <= hz).map(r => ({ d: r.release_date, k: 'rel', late: r.release_date < t, t: `Реліз: ${r.title}`, s: `${aName(r.artist_id)} · ${r.kind} · ${r.status}`, go: 'releases' })),
    ...S.sessions.filter(s => s.status === 'Заплановано' && dayOf(s.starts_at) >= t && dayOf(s.starts_at) <= hz).map(s => ({ d: dayOf(s.starts_at), k: 'ses', t: `${fTime(s.starts_at)} ${s.kind}`, s: `${aName(s.artist_id)}${s.engineer ? ' · ' + s.engineer : ''}`, go: 'sessions' })),
  ].sort((a, b) => (b.late ? 1 : 0) - (a.late ? 1 : 0) || a.d.localeCompare(b.d));
  const ico = { pay: '₴', dl: '!', ses: '●', rel: '♪' };
  const counts = STAGES.map(st => [st, S.projects.filter(p => p.stage === st).length]).filter(x => x[1]);
  const max = Math.max(1, ...counts.map(x => x[1]));
  return `<div class="kpis">
    ${kpi('Борг артистів', money(debt), `${S.projects.filter(p => debtOf(p) > 0).length} проєктів не оплачено повністю`, debt > 0 ? 'warn' : '')}
    ${kpi('Прострочені оплати', late.length, late.length ? money(late.reduce((s, x) => s + +x.amount, 0)) : 'усе вчасно', late.length ? 'bad' : 'good')}
    ${kpi('Дедлайни за 7 днів', dls.filter(p => p.deadline >= t && p.deadline <= wk).length, dls.filter(p => p.deadline < t).length ? `${dls.filter(p => p.deadline < t).length} уже прострочено` : 'прострочених немає', dls.some(p => p.deadline < t) ? 'bad' : '')}
    ${kpi('Сесії сьогодні', todayS.length, todayS.length ? todayS.map(s => fTime(s.starts_at)).join(', ') : 'студія вільна')}
    ${brands.length ? kpi('Партнерства', money(bRecv), `очікуємо від брендів · артистам до виплати ${money(bShare)}`, bRecv || bShare ? 'warn' : 'good') : ''}
  </div>
  <div class="cab-2">
   <section class="panel"><div class="ph"><h2>Найближчі 2 тижні</h2><span class="cab-mute">Отримано цього місяця: <b>${money(monthPaid)}</b></span></div>
    ${items.length ? `<ul class="agenda">${items.map(i => `<li class="${i.late ? 'late' : ''}"><a href="#${i.go}"><i class="ai-${i.k}">${ico[i.k]}</i><span class="ad">${fDate(i.d)}<small>${i.late ? 'прострочено, ' : ''}${rel(i.d)}</small></span><span class="at">${esc(i.t)}<small>${esc(i.s)}</small></span></a></li>`).join('')}</ul>` : empty('На два тижні вперед нічого не заплановано.')}
   </section>
   <section class="panel"><div class="ph"><h2>Проєкти за стадіями</h2><a class="cab-link" href="#projects">Усі проєкти →</a></div>
    ${counts.length ? `<ul class="bars">${counts.map(([st, n]) => `<li><span>${esc(st)}</span><span class="bar"><i class="pl-${STAGE_HUE[st]}" style="width:${n / max * 100}%"></i></span><b>${n}</b></li>`).join('')}</ul>` : empty('Проєктів ще немає.')}
   </section>
  </div>`;
}
const kpi = (l, v, s, tone = '') => `<div class="kpi ${tone}"><span>${l}</span><b>${typeof v === 'number' ? v : esc(v)}</b><small>${esc(s)}</small></div>`;
const empty = t => `<p class="cab-empty">${esc(t)}</p>`;

/* ── проєкти ── */
function projectsView() {
  const f = S.f, t = today();
  let rows = S.projects.filter(p => (f.stage === 'all' || (f.stage === 'brand' ? isBrand(p) : f.stage === 'active' ? !['Готово', 'На паузі'].includes(p.stage) : p.stage === f.stage)) && (!f.artist || p.artist_id === f.artist) && (!f.q || (p.title + ' ' + aName(p.artist_id) + ' ' + (p.service || '') + ' ' + (p.payer || '')).toLowerCase().includes(f.q.toLowerCase())));
  rows.sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  return `<div class="toolbar">${search()}${artistFilter()}<button class="btn sm" data-new="project">+ Проєкт</button></div>
  <div class="cchips">${[['active', 'Активні'], ['all', 'Усі'], ['brand', 'Партнерства'], ...STAGES.map(s => [s, s])].map(([k, l]) => { const n = k === 'all' ? S.projects.length : k === 'brand' ? S.projects.filter(isBrand).length : k === 'active' ? S.projects.filter(p => !['Готово', 'На паузі'].includes(p.stage)).length : S.projects.filter(p => p.stage === k).length; return n || ['active', 'all'].includes(k) || f.stage === k ? `<button data-stage="${esc(k)}" aria-pressed="${f.stage === k}">${esc(l)} <small>${n}</small></button>` : ''; }).join('')}</div>
  ${rows.length ? `<div class="tbl"><table class="ct cstack pcards"><thead><tr><th>Проєкт</th><th>Стадія</th><th>Дедлайн</th><th>Оплата</th><th class="r">Залишок</th></tr></thead><tbody>
  ${rows.map(p => { const paid = paidOf(p.id), pr = +p.price, pc = pr ? Math.min(100, paid / pr * 100) : 0, late = p.deadline && p.deadline < t && p.stage !== 'Готово';
    return `<tr data-edit="project" data-id="${p.id}" tabindex="0"><td data-l="Проєкт"><b>${esc(p.title)}</b><small>${esc(aName(p.artist_id))}${p.service ? ' · ' + esc(p.service) : ''}</small>${brandTag(p)}</td>
    <td data-l="Стадія"><select class="stsel pl-${STAGE_HUE[p.stage]}" data-stagefor="${p.id}" aria-label="Стадія">${(isBrand(p) ? BRAND_STAGES : STAGES).map(s => `<option ${s === p.stage ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
    <td data-l="Дедлайн" class="${late ? 'bad' : ''}">${p.deadline ? fDate(p.deadline) + `<small>${rel(p.deadline)}</small>` : '—'}</td>
    <td data-l="${isBrand(p) ? 'Від бренду' : 'Оплата'}"><span class="cprog"><i style="width:${pc}%"></i></span><small>${money(paid)} з ${money(pr)}</small>${isBrand(p) && +p.artist_share ? `<small>Артисту: ${money(paidOutOf(p.id))} з ${money(p.artist_share)}</small>` : ''}</td>
    <td data-l="Залишок" class="r ${recvOf(p) ? 'warn' : 'good'}"><b>${recvOf(p) ? money(recvOf(p)) : 'оплачено'}</b>${shareDueOf(p) ? `<small>виплатити артисту ${money(shareDueOf(p))}</small>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>` : empty(S.projects.length ? 'Нічого не знайдено за цими фільтрами.' : 'Проєктів ще немає. Додайте перший.')}`;
}
const search = () => `<label class="srch"><span class="vh">Пошук</span><input type="search" id="q" placeholder="Пошук" value="${esc(S.f.q)}"></label>`;
const artistFilter = () => `<label class="srch"><span class="vh">Артист</span><select id="fa"><option value="">Усі артисти</option>${S.artists.map(a => `<option value="${a.id}" ${a.id === S.f.artist ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>`;

/* ── оплати ── */
function paymentsView() {
  const t = today(), f = S.f;
  const match = x => { const p = project(x.project_id); return (!f.artist || p?.artist_id === f.artist) && (!f.q || projLabel(p).toLowerCase().includes(f.q.toLowerCase())); };
  const due = S.payments.filter(x => !x.paid_at && match(x)).sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'));
  const paid = S.payments.filter(x => x.paid_at && match(x)).sort((a, b) => b.paid_at.localeCompare(a.paid_at));
  const list = f.pay === 'due' ? due : paid;
  const sumIn = a => a.filter(x => !isOut(x)).reduce((s, x) => s + +x.amount, 0);
  return `<div class="toolbar">${search()}${artistFilter()}<button class="btn sm" data-new="payment">+ Оплата</button></div>
  <div class="cchips"><button data-pay="due" aria-pressed="${f.pay === 'due'}">Очікуються <small>${due.length} · ${money(sumIn(due))}</small></button><button data-pay="paid" aria-pressed="${f.pay === 'paid'}">Оплачені <small>${paid.length} · ${money(sumIn(paid))}</small></button></div>
  ${list.length ? `<div class="tbl"><table class="ct cstack pcards"><thead><tr><th>${f.pay === 'due' ? 'Термін' : 'Дата'}</th><th>Проєкт</th><th class="r">Сума</th><th>Статус</th><th></th></tr></thead><tbody>
  ${list.map(x => { const p = project(x.project_id), late = !x.paid_at && x.due_date && x.due_date < t;
    return `<tr data-edit="payment" data-id="${x.id}" tabindex="0"><td data-l="${f.pay === 'due' ? 'Термін' : 'Дата'}" class="${late ? 'bad' : ''}">${fDate(x.paid_at || x.due_date)}<small>${x.paid_at ? esc(x.method || '') : x.due_date ? rel(x.due_date) : 'без дати'}</small></td>
    <td data-l="Проєкт"><b>${esc(p?.title || '—')}</b><small>${esc(isOut(x) ? 'Виплата артисту ' + aName(p?.artist_id) : isBrand(p) ? 'Від бренду ' + (p.payer || '') : aName(p?.artist_id))}${x.note ? ' · ' + esc(x.note) : ''}</small></td>
    <td data-l="Сума" class="r"><b>${isOut(x) ? '−' : ''}${money(x.amount)}</b></td>
    <td data-l="Статус">${x.paid_at ? pill(isOut(x) ? 'Виплачено' : 'Оплачено', isOut(x) ? 'purple' : 'green') : late ? pill('Прострочено', 'red') : pill(isOut(x) ? 'До виплати' : 'Очікується', 'yellow')}</td>
    <td data-l="">${x.paid_at ? '' : `<span class="pbtns">${isOut(x) || isBrand(p) ? '' : `<button class="cab-ghost sm" data-qr="${x.id}" title="QR і посилання для оплати переказом без комісії">QR</button>${CARD_PAY ? `<button class="cab-ghost sm" data-paylink="${x.id}" title="Посилання на оплату карткою">Картка</button>` : ''}`}<button class="cab-ghost sm" data-paid="${x.id}">${isOut(x) ? '✓ Виплатили' : '✓ Отримали'}</button></span>`}</td></tr>`; }).join('')}
  </tbody></table></div>` : empty(f.pay === 'due' ? 'Очікуваних оплат немає.' : 'Оплат ще не було.')}${bankBlock()}`;
}

/* ── сесії ── */
function sessionsView() {
  const t = today(), f = S.f;
  const list = S.sessions.filter(s => (f.past ? dayOf(s.starts_at) < t : dayOf(s.starts_at) >= t) && (!f.artist || s.artist_id === f.artist)).sort(by('starts_at'));
  if (f.past) list.reverse();
  const days = [...new Set(list.map(s => dayOf(s.starts_at)))];
  return `<div class="toolbar">${artistFilter()}<button class="btn sm" data-new="session">+ Сесія</button></div>
  <div class="cchips"><button data-past="0" aria-pressed="${!f.past}">Наступні</button><button data-past="1" aria-pressed="${f.past}">Минулі</button></div>
  ${days.length ? days.map(d => `<section class="day"><h3>${esc(fDay(d))}<small>${rel(d)}</small></h3>
   ${list.filter(s => dayOf(s.starts_at) === d).map(s => `<div class="ses ${s.status === 'Скасовано' ? 'off' : ''}" data-edit="session" data-id="${s.id}" tabindex="0"><span class="st">${fTime(s.starts_at)}<small>до ${fTime(s.ends_at)}</small></span>
    <span class="sb"><b>${esc(s.kind)} · ${esc(aName(s.artist_id))}</b><small>${esc([project(s.project_id)?.title, s.engineer && 'звукорежисер ' + s.engineer, s.note].filter(Boolean).join(' · '))}</small></span>
    ${pill(s.status, s.status === 'Проведено' ? 'green' : s.status === 'Скасовано' ? 'gray' : 'blue')}</div>`).join('')}</section>`).join('') : empty(f.past ? 'Минулих сесій немає.' : 'Найближчих сесій немає.')}`;
}

/* ── артисти ── */
function artistsView() {
  const q = S.f.q.toLowerCase();
  const list = S.artists.filter(a => !q || (a.name + ' ' + (a.contact || '')).toLowerCase().includes(q));
  return `<div class="toolbar">${search()}<button class="btn sm" data-new="artist">+ Артист</button></div>
  ${list.length ? `<div class="agrid">${list.map(a => { const ps = S.projects.filter(p => p.artist_id === a.id), d = ps.reduce((s, p) => s + debtOf(p), 0), acc = S.profiles.filter(p => p.artist_id === a.id);
    return `<article class="acard" data-edit="artist" data-id="${a.id}" tabindex="0"><h3>${esc(a.name)}</h3><p>${esc([a.contact, a.phone].filter(Boolean).join(' · ') || 'Контакти не додано')}</p>${a.social ? `<p class="cab-mute">${esc(a.social)}</p>` : ''}
    <div class="arow"><span>${ps.filter(p => !['Готово', 'На паузі'].includes(p.stage)).length} активн. з ${ps.length}</span><span class="${d ? 'warn' : 'good'}">${d ? 'борг ' + money(d) : 'без боргу'}</span></div>
    <small class="cab-mute">${acc.length ? 'Кабінет: ' + esc(acc.map(p => p.email).join(', ')) : 'Кабінет не підключено'}</small></article>`; }).join('')}</div>` : empty('Артистів ще немає.')}`;
}

/* ── команда (адмін) ── */
/* ── банк і оплата ── */
function bankBlock() {
  if (S.noBank) return `<section class="panel"><div class="ph"><h2>Надходження на рахунок</h2></div><p class="cab-mute">Щоб бачити перекази з monobank, виконайте в Supabase файл <b>supabase/payments_mono.sql</b>.</p></section>`;
  const tx = S.bankTx.slice(0, 30), unpaid = S.payments.filter(x => !x.paid_at && !isOut(x));
  const opts = t => unpaid.slice().sort((a, b) => (Math.abs(+a.amount - +t.amount) - Math.abs(+b.amount - +t.amount))).map(x => `<option value="${x.id}">${esc(money(x.amount) + ' · ' + projLabel(project(x.project_id)))}</option>`).join('');
  return `<section class="panel bankp"><div class="ph"><h2>Надходження на рахунок</h2><span class="cab-mute cab-small">${S.settings.mono_accounts ? 'monobank підключено' : 'виписку ще не підключено (вкладка «Команда»)'}</span></div>
   ${tx.length ? `<ul class="plist">${tx.map(t => { const p = S.payments.find(x => x.id === t.payment_id);
     return `<li><span>${fDate(t.time)} · <b>${money(t.amount)}</b><small>${esc([t.counter_name, t.comment].filter(Boolean).join(' · ') || t.description || '')}</small></span>${p ? pill('Зараховано', 'green') + `<small class="cab-mute">${esc(projLabel(project(p.project_id)))}</small>` : `<label class="srch"><span class="vh">Зарахувати до оплати</span><select data-tx="${esc(t.id)}"><option value="">Зарахувати до…</option>${opts(t)}</select></label>`}</li>`; }).join('')}</ul>` : empty('Надходжень ще немає.')}</section>`;
}
/* QR для переказу за стандартом НБУ (формат 002), без комісії еквайрингу */
const CARD_PAY = false; // оплата карткою через еквайринг monobank (з комісією) — вимкнено
const W1251 = (() => { const m = {}; for (let k = 0; k < 64; k++) m[String.fromCharCode(0x410 + k)] = 0xC0 + k;
  Object.assign(m, { 'Ё': 0xA8, 'ё': 0xB8, 'Є': 0xAA, 'є': 0xBA, 'І': 0xB2, 'і': 0xB3, 'Ї': 0xAF, 'ї': 0xBF, 'Ґ': 0xA5, 'ґ': 0xB4, '№': 0xB9, '«': 0xAB, '»': 0xBB, '—': 0x97, '–': 0x96, '’': 0x92, 'ʼ': 0x92, '‘': 0x91, '“': 0x93, '”': 0x94 }); return m; })();
const toW1251 = str => [...String(str)].map(ch => { const c = ch.charCodeAt(0); return c < 128 ? c : (W1251[ch] ?? 0x3F); });
const amountStr = n => { const v = Math.round(+n * 100) / 100; return Number.isInteger(v) ? String(v) : v.toFixed(2); };
function nbuLink(x) {
  const g = S.settings, iban = String(g.iban || '').replace(/\s/g, '').toUpperCase(), code = String(g.tax_id || '').replace(/\D/g, '');
  if (!g.recipient || !/^UA\d{27}$/.test(iban) || !code) return '';
  const p = project(x.project_id);
  const purpose = `${x.pay_code || ''} Оплата за послуги студії звукозапису: ${p ? p.title : ''}`.trim().slice(0, 140);
  const lines = ['BCD', '002', '2', 'UCT', '', String(g.recipient).slice(0, 70), iban, 'UAH' + amountStr(x.amount), code.slice(0, 10), '', '', purpose];
  const bytes = toW1251(lines.join('\r\n') + '\r\n');
  const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return 'https://bank.gov.ua/qr/' + b64;
}
function qrSvg(text) {
  if (!window.UWQR || !text) return '';
  const q = window.UWQR(text), n = q.n, pad = 4, size = n + pad * 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.dark(r, c)) d += `M${c + pad} ${r + pad}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR-код для оплати" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
function payInfo(x) {
  const g = S.settings, link = nbuLink(x);
  const card = CARD_PAY ? `<button class="cab-ghost paynow" data-paynow="${x.id}">Оплатити карткою<small>Apple Pay · Google Pay · комісія банку</small></button>` : '';
  if (!g.iban) return `<div class="payinfo">${card}<p class="cab-mute cab-small">Реквізити для оплати ще не додані — зверніться до студії.</p></div>`;
  return `<div class="payinfo">
   ${link ? `<a class="btn sm paybank" href="${esc(link)}" target="_blank" rel="noopener">Оплатити в застосунку банку<small>без комісії</small></a>
   <div class="qrbox">${qrSvg(link)}<p class="cab-mute cab-small">Або відскануйте камерою телефона чи сканером у застосунку банку — реквізити, сума й призначення заповняться самі.</p></div>` : ''}
   ${card}
   <details ${link ? '' : 'open'}><summary>Реквізити вручну</summary><dl>
     <dt>Отримувач</dt><dd>${esc(g.recipient || '—')}</dd>
     ${g.tax_id ? `<dt>ІПН / ЄДРПОУ</dt><dd>${esc(g.tax_id)} <button type="button" class="cab-ghost sm" data-copy="${esc(String(g.tax_id).replace(/\s/g, ''))}">Копіювати</button></dd>` : ''}
     <dt>IBAN</dt><dd><code>${esc(g.iban)}</code> <button type="button" class="cab-ghost sm" data-copy="${esc(g.iban.replace(/\s/g, ''))}">Копіювати</button></dd>
     <dt>Сума</dt><dd>${money(x.amount)} <button type="button" class="cab-ghost sm" data-copy="${esc(amountStr(x.amount))}">Копіювати</button></dd>
     <dt>Призначення</dt><dd><code>${esc(x.pay_code || '')}</code> ${x.pay_code ? `<button type="button" class="cab-ghost sm" data-copy="${esc(x.pay_code)}">Копіювати</button>` : ''}<small class="cab-mute">Обов'язково вкажіть цей код у призначенні — так студія швидко знайде вашу оплату.</small></dd></dl></details></div>`;
}
function showQr(x) {
  const link = nbuLink(x), p = project(x.project_id);
  const wrap = document.createElement('div'); wrap.className = 'cab-modal'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'QR для оплати');
  wrap.innerHTML = `<div class="cab-sheet qrsheet"><div class="ph"><h2>QR для оплати</h2><button type="button" class="cab-x" aria-label="Закрити">×</button></div>
   <p><b>${money(x.amount)}</b> · ${esc(projLabel(p))}</p>
   ${link ? `${qrSvg(link)}<p class="cab-mute cab-small">Покажіть артисту: він сканує QR у застосунку банку, і всі реквізити заповняться самі. Або надішліть посилання в месенджер.</p>
   <div class="btns2"><button type="button" class="btn sm" data-copy="${esc(link)}">Скопіювати посилання</button></div>` : `<p class="cab-mute">Щоб створити QR, адміністратор має заповнити реквізити: отримувача, ІПН/ЄДРПОУ та IBAN (вкладка «Команда»).</p>`}</div>`;
  document.body.appendChild(wrap); document.body.style.overflow = 'hidden';
  const close = () => { wrap.remove(); document.body.style.overflow = ''; };
  wrap.querySelector('.cab-x').onclick = close; wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); }); wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  bindCopy(wrap); wrap.querySelector('.cab-x').focus();
}
async function getPayLink(id) {
  const r = await api.fn('mono-pay', { action: 'create', payment_id: id, return_hash: 'my' });
  if (!r?.url) throw new Error('monobank не повернув посилання');
  return r.url;
}

function teamView() {
  return `<section class="panel"><div class="ph"><h2>Доступи</h2></div>
   <p class="cab-mute">Людина реєструється на сторінці кабінету сама, потім тут ви даєте їй роль. <b>Адмін</b> керує доступами й реквізитами. <b>Команда, Саунд-продюсер, Мікс / мастер-інженер і Відеограф</b> бачать і змінюють проєкти, оплати, сесії й релізи. <b>Артист</b> бачить лише проєкти, оплати й сесії вибраного артиста. Якщо адміну чи члену команди теж вибрати артиста, у нього з'явиться ще вкладка «Мої проєкти».</p>
   <div class="tbl"><table class="ct cstack"><thead><tr><th>Людина</th><th>Роль</th><th>Артист</th></tr></thead><tbody>
   ${S.profiles.slice().sort(by('email')).map(p => `<tr><td data-l="Людина"><b>${esc(p.full_name || '—')}</b><small>${esc(p.email)}</small></td>
    <td data-l="Роль"><select data-role="${p.id}" ${p.id === S.user.id ? 'disabled' : ''}>${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${p.role === k ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
    <td data-l="Артист"><select data-art="${p.id}"><option value="">${p.role === 'client' ? '— не вибрано —' : '— не артист —'}</option>${S.artists.map(a => `<option value="${a.id}" ${a.id === p.artist_id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></td></tr>`).join('')}
   </tbody></table></div></section>
  <section class="panel"><div class="ph"><h2>Оплати monobank</h2>${S.settings.mono_accounts ? pill('Виписку підключено', 'green') : ''}</div>
   <p class="cab-mute">З цих реквізитів для кожної оплати створюється QR-код за стандартом НБУ: артист сканує його в застосунку банку й платить без комісії. Заповніть усі три поля.</p>
   <form class="fgridc" id="setf"><label class="cab-f">Отримувач<input name="recipient" placeholder="ФОП Прізвище Ім'я або ТОВ «…»" value="${esc(S.settings.recipient || '')}"></label><label class="cab-f">ІПН / ЄДРПОУ<input name="tax_id" inputmode="numeric" value="${esc(S.settings.tax_id || '')}"></label><label class="cab-f full">IBAN рахунку ФОП<input name="iban" placeholder="UA…" value="${esc(S.settings.iban || '')}"></label></form>
   <div class="btns2"><button class="btn sm" id="saveset">Зберегти реквізити</button><button class="cab-ghost" id="bankset">${S.settings.mono_accounts ? 'Оновити виписку monobank' : 'Підключити виписку monobank'}</button></div></section>
  <section class="panel"><div class="ph"><h2>Google Календар</h2></div><p class="cab-mute">Сесії, дедлайни й очікувані оплати самі потрапляють у спільний календар студії при кожному збереженні. Якщо календар підключили пізніше або подію видалили вручну, синхронізуйте все заново.</p>
   <button class="cab-ghost" id="resync">Синхронізувати все з календарем</button></section>`;
}

/* ── кабінет артиста ── */
/* ── релізи ── */
const noRelMsg = () => `<section class="panel"><h2>Потрібне оновлення бази</h2><p class="cab-mute">Щоб увімкнути релізи й статистику, виконайте в Supabase файл <b>supabase/releases.sql</b> (SQL Editor → + → Create a new snippet → вставити → Run) і оновіть сторінку.</p></section>`;
const relLinks = r => [['Spotify', r.spotify_url], ['Apple Music', r.apple_url], ['YouTube', r.youtube_url], ['Посилання', r.other_url]].filter(x => safeUrl(x[1])).map(([l, u]) => `<a class="rlink" href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${l}</a>`).join('');
const relCover = r => safeUrl(r.cover_url) ? `<img class="rcov" src="${esc(safeUrl(r.cover_url))}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'rcov ph0',textContent:'♪'}))">` : `<span class="rcov ph0">♪</span>`;
function relCard(r, showArtist) {
  const st = streamsOf(r.id);
  return `<article class="rcard" ${showArtist ? `data-edit="release" data-id="${r.id}" tabindex="0"` : ''}>${relCover(r)}<div class="rbody"><div class="ph"><h3>${esc(r.title)}</h3>${pill(r.status, RS_HUE[r.status])}</div>
   <p class="cab-mute">${showArtist ? esc(aName(r.artist_id)) + ' · ' : ''}${esc(r.kind)}${r.release_date ? ' · ' + fDate(r.release_date) + (r.status !== 'Вийшов' ? ` (${rel(r.release_date)})` : '') : ''}</p>
   <div class="arow"><span>Прослуховування: <b>${st ? num(st) : '—'}</b></span></div><div class="rlinks">${relLinks(r)}</div></div></article>`;
}
function statsBlock(rs) {
  const all = S.release_stats.filter(x => rs.some(r => r.id === x.release_id));
  if (!all.length) return '';
  const byP = {}, byM = {};
  all.forEach(x => { byP[x.platform] = (byP[x.platform] || 0) + +x.streams; const m = x.period.slice(0, 7); byM[m] = (byM[m] || 0) + +x.streams; });
  const P = Object.entries(byP).sort((a, b) => b[1] - a[1]), M = Object.entries(byM).sort().slice(-6), mx = Math.max(...P.map(x => x[1])), mm = Math.max(...M.map(x => x[1]));
  const mName = m => new Date(m + '-15T12:00:00').toLocaleDateString('uk-UA', { month: 'short', year: '2-digit' });
  return `<div class="cab-2"><section class="panel"><div class="ph"><h2>За платформами</h2></div><ul class="bars">${P.map(([p, n]) => `<li><span>${esc(p)}</span><span class="bar"><i class="pl-red" style="width:${n / mx * 100}%"></i></span><b class="wide">${num(n)}</b></li>`).join('')}</ul></section>
   <section class="panel"><div class="ph"><h2>По місяцях</h2></div><ul class="bars">${M.map(([m, n]) => `<li><span>${mName(m)}</span><span class="bar"><i class="pl-blue" style="width:${n / mm * 100}%"></i></span><b class="wide">${num(n)}</b></li>`).join('')}</ul></section></div>`;
}
function releasesView() {
  if (S.noReleases) return noRelMsg();
  const f = S.f, q = f.q.toLowerCase();
  const list = S.releases.filter(r => (f.rel === 'all' || r.status === f.rel) && (!f.artist || r.artist_id === f.artist) && (!q || (r.title + ' ' + aName(r.artist_id)).toLowerCase().includes(q)))
    .sort((a, b) => (b.release_date || '9999').localeCompare(a.release_date || '9999'));
  const total = list.reduce((s, r) => s + streamsOf(r.id), 0);
  return `<div class="toolbar">${search()}${artistFilter()}<button class="btn sm" data-new="release">+ Реліз</button></div>
  <div class="cchips">${[['all', 'Усі'], ...RSTATUS.map(x => [x, x])].map(([k, l]) => `<button data-rel="${esc(k)}" aria-pressed="${f.rel === k}">${esc(l)} <small>${k === 'all' ? S.releases.length : S.releases.filter(r => r.status === k).length}</small></button>`).join('')}</div>
  ${list.length ? `<p class="cab-mute">Прослуховувань у вибраних релізах: <b>${num(total)}</b></p><div class="rgrid">${list.map(r => relCard(r, true)).join('')}</div>${statsBlock(list)}` : empty(S.releases.length ? 'Нічого не знайдено за цими фільтрами.' : 'Релізів ще немає. Додайте перший.')}`;
}
function releaseStatsEditor(r) {
  const rows = statsOf(r.id).sort((a, b) => b.period.localeCompare(a.period) || a.platform.localeCompare(b.platform));
  return `<div class="ppay" id="rstats"><div class="ph"><h3>Статистика · ${num(streamsOf(r.id))} прослуховувань</h3></div>
   <p class="cab-mute cab-small">Додавайте цифри зі звіту дистриб'ютора або Spotify for Artists: місяць, платформа, кількість прослуховувань.</p>
   ${rows.length ? `<ul class="plist">${rows.map(x => `<li><span>${new Date(x.period + 'T12:00:00').toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })}<small>${esc(x.platform)}${x.listeners ? ' · слухачів ' + num(x.listeners) : ''}</small></span><b>${num(x.streams)}</b><button type="button" class="cab-x sm" data-delstat="${x.id}" aria-label="Видалити рядок">×</button></li>`).join('')}</ul>` : ''}
   <div class="statadd"><label class="cab-f">Місяць<input name="st_period" type="month" value="${today().slice(0, 7)}"></label><label class="cab-f">Платформа<select name="st_platform">${PLATFORMS.map(p => `<option>${p}</option>`).join('')}</select></label><label class="cab-f">Прослуховування<input name="st_streams" type="number" min="0" inputmode="numeric"></label><label class="cab-f">Слухачі<input name="st_listeners" type="number" min="0" inputmode="numeric" placeholder="необов'язково"></label><button type="button" class="cab-ghost" id="addstat">+ Додати</button></div></div>`;
}

function clientView() {
  const aid = S.asClient ? S.artists[0]?.id : S.profile?.artist_id;
  if (!aid) return `<section class="panel"><h2>Доступ ще не відкрито</h2><p class="cab-mute">Ви зареєстровані. Студія UWELL підключить ваш профіль до ваших проєктів, і тут з'являться стадії, дедлайни, оплати й сесії. Питання — <a href="tel:+380633164656">+38 063 316 46 56</a>.</p></section>`;
  const t = today(), ps = S.projects.filter(p => p.artist_id === aid).sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  const pays = S.payments.filter(x => ps.some(p => p.id === x.project_id) && !isBrand(project(x.project_id)));
  const due = pays.filter(x => !x.paid_at).sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'));
  const ses = S.sessions.filter(s => s.artist_id === aid && dayOf(s.starts_at) >= t && s.status === 'Заплановано').sort(by('starts_at'));
  const debt = ps.reduce((s, p) => s + debtOf(p), 0), nextDl = ps.find(p => p.deadline && p.deadline >= t && p.stage !== 'Готово');
  return `${S.asClient ? `<p class="cab-mute">Так кабінет бачить артист <b>${esc(aName(aid))}</b>.</p>` : ''}<div class="kpis">
   ${kpi('До оплати', money(debt), due[0]?.due_date ? `наступна: ${fDate(due[0].due_date)}, ${money(due[0].amount)}` : debt ? 'дату оплати узгодимо зі студією' : 'усе оплачено', debt ? 'warn' : 'good')}
   ${kpi('Найближчий дедлайн', nextDl ? fDate(nextDl.deadline) : '—', nextDl ? nextDl.title + ' · ' + rel(nextDl.deadline) : 'немає')}
   ${kpi('Наступна сесія', ses[0] ? fDate(ses[0].starts_at) : '—', ses[0] ? `${fTime(ses[0].starts_at)} · ${ses[0].kind}` : 'не заплановано')}</div>
  ${myReleases(aid)}
  <h2 class="cab-h2">Проєкти</h2>
  ${ps.length ? ps.map(p => { const i = FLOW.indexOf(p.stage), paid = paidOf(p.id);
    if (isBrand(p)) { const outs = S.payments.filter(x => x.project_id === p.id && isOut(x)).sort((a, b) => (a.paid_at || a.due_date || '').localeCompare(b.paid_at || b.due_date || ''));
      return `<article class="panel proj"><div class="ph"><h3>${esc(p.title)}</h3>${pill(p.stage, STAGE_HUE[p.stage])}</div>${brandTag(p)}${p.service ? `<p class="cab-mute">${esc(p.service)}</p>` : ''}
      <div class="arow"><span>Діє до: <b>${p.deadline ? fDate(p.deadline) : '—'}</b></span><span>Ваша частка: <b>${money(paidOutOf(p.id))}</b> з ${money(p.artist_share)} виплачено</span></div>
      ${outs.length ? `<ul class="plist">${outs.map(x => `<li><span>${fDate(x.paid_at || x.due_date)}<small>${esc(x.note || 'Виплата')}</small></span><b>${money(x.amount)}</b>${x.paid_at ? pill('Виплачено', 'green') : pill('Заплановано', 'yellow')}</li>`).join('')}</ul>` : ''}</article>`; }
    return `<article class="panel proj"><div class="ph"><h3>${esc(p.title)}</h3>${pill(p.stage, STAGE_HUE[p.stage])}</div>${p.service ? `<p class="cab-mute">${esc(p.service)}</p>` : ''}
    <ol class="csteps">${FLOW.map((s, k) => `<li class="${i >= 0 && (k < i || p.stage === 'Готово') ? 'is-done' : k === i ? 'is-now' : ''}"><span>${esc(s)}</span></li>`).join('')}</ol>
    <div class="arow"><span>Дедлайн: <b>${p.deadline ? fDate(p.deadline) : '—'}</b></span><span>Оплачено <b>${money(paid)}</b> з ${money(p.price)}</span></div></article>`; }).join('') : empty('Проєктів поки немає.')}
  <div class="cab-2"><section class="panel"><div class="ph"><h2>Оплати</h2></div>${due.length ? `<div class="topay">${due.map(x => `<div class="topay1"><div class="arow"><span><b>${money(x.amount)}</b> · ${esc(project(x.project_id)?.title)}</span><span class="${x.due_date && x.due_date < t ? 'bad' : ''}">${x.due_date ? 'до ' + fDate(x.due_date) : ''}</span></div>${payInfo(x)}</div>`).join('')}</div>` : ''}${pays.some(x => x.paid_at) ? `<ul class="plist">${[...pays.filter(x => x.paid_at).sort((a, b) => b.paid_at.localeCompare(a.paid_at))].map(x => `<li><span>${fDate(x.paid_at || x.due_date)}<small>${esc(project(x.project_id)?.title)}</small></span><b>${money(x.amount)}</b>${x.paid_at ? pill('Оплачено', 'green') : x.due_date && x.due_date < t ? pill('Прострочено', 'red') : pill('До оплати', 'yellow')}</li>`).join('')}</ul>` : due.length ? '' : empty('Оплат ще немає.')}</section>
  <section class="panel"><div class="ph"><h2>Сесії на студії</h2></div>${ses.length ? `<ul class="plist">${ses.map(s => `<li><span>${fDate(s.starts_at)}<small>${fTime(s.starts_at)}–${fTime(s.ends_at)}</small></span><b>${esc(s.kind)}</b>${pill(rel(dayOf(s.starts_at)), 'blue')}</li>`).join('')}</ul>` : empty('Найближчих сесій немає.')}<p class="cab-mute cab-small">Студія: Київ, вул. Євгена Чикаленка, 8Б</p></section></div>`;
}
function myReleases(aid) {
  if (S.noReleases) return '';
  const rs = S.releases.filter(r => r.artist_id === aid).sort((a, b) => (b.release_date || '9999').localeCompare(a.release_date || '9999'));
  if (!rs.length) return '';
  const total = rs.reduce((s, r) => s + streamsOf(r.id), 0), next = rs.filter(r => r.status !== 'Вийшов' && r.release_date).sort(by('release_date'))[0];
  return `<h2 class="cab-h2">Релізи</h2><div class="kpis kgrid2">${kpi('Прослуховувань усього', num(total), `${rs.filter(r => r.status === 'Вийшов').length} релізів вийшло`)}${kpi('Наступний реліз', next ? fDate(next.release_date) : '—', next ? next.title + ' · ' + rel(next.release_date) : 'не заплановано')}</div>
   <div class="rgrid">${rs.map(r => relCard(r, false)).join('')}</div>${statsBlock(rs)}`;
}
function bindClient(v) {
  v.querySelectorAll('[data-paynow]').forEach(b => b.onclick = async () => {
    b.disabled = true; const t0 = b.textContent; b.textContent = 'Відкриваю оплату…';
    try { const url = await getPayLink(b.dataset.paynow); if (url === 'demo') toast('Демо: тут відкрилася б сторінка оплати monobank'); else location.href = url; }
    catch (e) { toast('Оплата карткою недоступна: ' + (e.message || e), true); }
    b.disabled = false; b.textContent = t0;
  });
  bindCopy(v);
}
function bindCopy(v) {
  v.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Скопійовано'); } catch (e) { toast('Не вдалося скопіювати', true); } });
}

/* ── події ── */
function bind(v) {
  const q = v.querySelector('#q'); if (q) q.oninput = () => { S.f.q = q.value; const pos = q.selectionStart; view(); const n = root.querySelector('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  const fa = v.querySelector('#fa'); if (fa) fa.onchange = () => { S.f.artist = fa.value; view(); };
  v.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => { S.f.stage = b.dataset.stage; view(); });
  v.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => { S.f.pay = b.dataset.pay; view(); });
  v.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { S.f.rel = b.dataset.rel; view(); });
  v.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { S.f.lead = b.dataset.lf; view(); });
  v.querySelectorAll('[data-ls]').forEach(b => b.onclick = async () => { await save('leads', b.dataset.ls, { status: b.dataset.v }, 'Статус заявки змінено'); shell(); });
  v.querySelectorAll('[data-past]').forEach(b => b.onclick = () => { S.f.past = b.dataset.past === '1'; view(); });
  v.querySelectorAll('[data-new]').forEach(b => b.onclick = () => edit(b.dataset.new));
  v.querySelectorAll('[data-edit]').forEach(r => { const go = () => edit(r.dataset.edit, r.dataset.id); r.onclick = e => { if (!e.target.closest('select,button,a')) go(); }; r.onkeydown = e => { if (e.key === 'Enter' && e.target === r) go(); }; });
  v.querySelectorAll('[data-stagefor]').forEach(s => s.onchange = () => save('projects', s.dataset.stagefor, { stage: s.value }, 'Стадію змінено'));
  v.querySelectorAll('[data-paid]').forEach(b => b.onclick = () => save('payments', b.dataset.paid, { paid_at: today() }, isOut(S.payments.find(x => x.id === b.dataset.paid)) ? 'Позначено як виплачено' : 'Позначено як оплачено'));
  v.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => showQr(S.payments.find(x => x.id === b.dataset.qr)));
  v.querySelectorAll('[data-paylink]').forEach(b => b.onclick = async () => {
    b.disabled = true; b.textContent = '…';
    try { const url = await getPayLink(b.dataset.paylink); if (url === 'demo') { toast('Демо: тут було б посилання monobank'); } else { try { await navigator.clipboard.writeText(url); toast('Посилання на оплату скопійовано — надішліть артисту'); } catch (e) { prompt('Посилання на оплату:', url); } } }
    catch (e) { toast('Не вдалося: ' + (e.message || e), true); }
    b.disabled = false; b.textContent = 'Картка';
  });
  v.querySelectorAll('[data-tx]').forEach(sel => sel.onchange = async () => {
    const pid = sel.value; if (!pid) return; const tx = S.bankTx.find(t => t.id === sel.dataset.tx);
    try { await api.update('bank_tx', tx.id, { payment_id: pid }); tx.payment_id = pid; await save('payments', pid, { paid_at: dayOf(tx.time), method: 'Переказ (monobank)' }, 'Надходження зараховано'); }
    catch (e) { toast('Не вдалося: ' + (e.message || e), true); view(); }
  });
  const sf = v.querySelector('#saveset'); if (sf) sf.onclick = async () => {
    const f = v.querySelector('#setf'); sf.disabled = true;
    try { for (const k of ['recipient', 'tax_id', 'iban']) { const val = f[k].value.trim() || null; await api.upsert('app_settings', { key: k, value: val }); S.settings[k] = val; } toast('Реквізити збережено'); }
    catch (e) { toast('Не збережено: ' + (e.message || e), true); }
    sf.disabled = false;
  };
  const bs = v.querySelector('#bankset'); if (bs) bs.onclick = async () => {
    bs.disabled = true; bs.textContent = 'Підключаю…';
    try { const r = await api.fn('mono-bank', { action: 'setup' }); await loadAll(); view(); toast(`monobank підключено: ${r.imported ?? 0} надходжень за місяць, автоматично зараховано ${r.matched ?? 0}`); }
    catch (e) { toast('Не вдалося: ' + (e.message || e), true); bs.disabled = false; bs.textContent = 'Підключити виписку monobank'; }
  };
  bindCopy(v);
  v.querySelectorAll('[data-role]').forEach(s => s.onchange = () => save('profiles', s.dataset.role, { role: s.value }, 'Роль змінено'));
  v.querySelectorAll('[data-art]').forEach(s => s.onchange = () => save('profiles', s.dataset.art, { artist_id: s.value || null }, 'Доступ оновлено'));
  const rs = v.querySelector('#resync'); if (rs) rs.onclick = async () => { rs.disabled = true; rs.textContent = 'Синхронізую…'; try { const r = await api.cal({ action: 'resync' }); if (r?.error) throw new Error(r.error); toast(`Готово: ${r?.synced ?? 0} записів у календарі`); } catch (e) { toast('Не вдалося: ' + (e.message || e), true); } rs.disabled = false; rs.textContent = 'Синхронізувати все з календарем'; };
}

const LSTAT = { new: ['Нова', 'red'], work: ['В роботі', 'yellow'], done: ['Опрацьовано', 'green'], spam: ['Спам', 'gray'] };
function leadsView() {
  if (S.noLeads) return `<div class="panel"><h3>Заявки з сайту</h3><p class="cab-mute">Таблиця заявок ще не створена. Виконайте <b>supabase/leads.sql</b> у Supabase → SQL Editor.</p></div>`;
  const BR = 'Бриф артиста', f = S.f.lead || 'open', rows = S.leads.filter(x => f === 'all' || (f === 'bryf' ? x.service === BR : f === 'open' ? ['new', 'work'].includes(x.status) : x.status === f));
  const n = k => k === 'all' ? S.leads.length : k === 'bryf' ? S.leads.filter(x => x.service === BR).length : k === 'open' ? S.leads.filter(x => ['new', 'work'].includes(x.status)).length : S.leads.filter(x => x.status === k).length;
  return `<section class="panel"><div class="ph"><h3>Бриф для нового артиста</h3></div><p class="cab-mute">Надішліть артисту після зустрічі. Відповіді з'являться тут, у фільтрі «Брифи».</p><div class="btns2"><a class="btn sm" href="bryf" target="_blank" rel="noopener">Відкрити бриф</a><button class="cab-ghost sm" data-copy="https://uwell.kyiv.ua/bryf">Скопіювати посилання</button></div></section>
  <div class="cchips">${[['open', 'Активні'], ['new', 'Нові'], ['bryf', 'Брифи'], ['done', 'Опрацьовані'], ['all', 'Усі']].map(([k, l]) => `<button data-lf="${k}" aria-pressed="${f === k}">${l} <small>${n(k)}</small></button>`).join('')}</div>
  ${rows.length ? rows.map(x => `<article class="panel lead"><div class="ph"><h3>${esc(x.name)}</h3>${pill(LSTAT[x.status][0], LSTAT[x.status][1])}</div>
   <p class="cab-mute">${new Date(x.created_at).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${x.service ? ' · ' + esc(x.service) : ''}</p>
   <p><a href="tel:${esc(x.phone.replace(/[^+\d]/g, ''))}"><b>${esc(x.phone)}</b></a>${x.social ? ` · ${/^@?[\w.]+$/.test(x.social) ? `<a href="https://t.me/${esc(x.social.replace('@', ''))}" target="_blank" rel="noopener">${esc(x.social)}</a>` : esc(x.social)}` : ''}</p>
   ${x.message ? `<p style="white-space:pre-line">${esc(x.message)}</p>` : ''}
   <div class="btns2">${x.status !== 'work' ? `<button class="cab-ghost sm" data-ls="${x.id}" data-v="work">В роботу</button>` : ''}${x.status !== 'done' ? `<button class="cab-ghost sm" data-ls="${x.id}" data-v="done">✓ Опрацьовано</button>` : ''}${x.status !== 'spam' ? `<button class="cab-ghost sm" data-ls="${x.id}" data-v="spam">Спам</button>` : ''}</div></article>`).join('') : '<div class="panel"><p class="cab-mute">Заявок немає.</p></div>'}`;
}

async function save(table, id, patch, msg) {
  try {
    const row = id ? await api.update(table, id, patch) : await api.insert(table, patch);
    const arr = S[table], i = arr.findIndex(x => x.id === row.id);
    if (i >= 0) arr[i] = row; else arr.push(row);
    const mine = table === 'profiles' && row.id === S.user.id; if (mine) S.profile = row;
    if (mine) shell(); else view(); toast(msg);
    if (['projects', 'payments', 'sessions'].includes(table)) cal({ table, id: row.id });
    return row;
  } catch (e) { toast('Не збережено: ' + (e.message || e), true); view(); throw e; }
}

async function del(table, id) {
  const r = S[table].find(x => x.id === id); if (!r) return;
  const evs = [r.gcal_event_id];
  if (table === 'projects') S.payments.filter(x => x.project_id === id).forEach(x => evs.push(x.gcal_event_id));
  if (table === 'artists') S.projects.filter(p => p.artist_id === id).forEach(p => { evs.push(p.gcal_event_id); S.payments.filter(x => x.project_id === p.id).forEach(x => evs.push(x.gcal_event_id)); }), S.sessions.filter(s => s.artist_id === id).forEach(s => evs.push(s.gcal_event_id));
  try {
    await api.remove(table, id);
    await loadAll(); view(); toast('Видалено');
    if (evs.some(Boolean)) cal({ action: 'delete', eventIds: evs.filter(Boolean) });
  } catch (e) { toast('Не видалено: ' + (e.message || e), true); }
}

/* ── форми ── */
function edit(kind, id) {
  const table = { project: 'projects', payment: 'payments', session: 'sessions', artist: 'artists', release: 'releases' }[kind];
  const r = id ? S[table].find(x => x.id === id) : null;
  const projOpts = S.projects.slice().sort((a, b) => projLabel(a).localeCompare(projLabel(b))).map(p => [p.id, projLabel(p)]);
  const artOpts = S.artists.map(a => [a.id, a.name]);
  if ((kind === 'project' || kind === 'session' || kind === 'release') && !artOpts.length) { toast('Спершу додайте артиста', true); S.view = 'artists'; history.replaceState(null, '', '#artists'); shell(); return; }
  if (kind === 'payment' && !projOpts.length) { toast('Спершу додайте проєкт', true); return; }
  let F, title;
  if (kind === 'project') { title = r ? 'Проєкт' : 'Новий проєкт'; F = [['kind', 'Тип', 'select', [['studio', 'Студія: платить артист'], ['brand', 'Партнерство: платить бренд']], 1], ['artist_id', 'Артист', 'select', artOpts, 1], ['title', 'Назва', 'text', 0, 1], ['payer', 'Бренд (хто платить)', 'text'], ['payer_code', 'ЄДРПОУ / ІПН бренду', 'text'], ['service', 'Що робимо', 'text'], ['stage', 'Стадія', 'select', STAGES.map(s => [s, s]), 1], ['deadline', 'Дедлайн', 'date'], ['price', 'Вартість, ₴', 'number', 0, 1], ['artist_share', 'Частка артиста, ₴', 'number'], ['responsible', 'Хто веде', 'text'], ['notes', 'Нотатки', 'textarea']]; }
  if (kind === 'artist') { title = r ? 'Артист' : 'Новий артист'; F = [['name', 'Ім\'я / назва', 'text', 0, 1], ['contact', 'Контактна особа', 'text'], ['phone', 'Телефон', 'tel'], ['social', 'Telegram / Instagram', 'text'], ['email', 'Пошта', 'email'], ['notes', 'Нотатки', 'textarea']]; }
  if (kind === 'payment') { title = r ? 'Оплата' : 'Нова оплата'; F = [['project_id', 'Проєкт', 'select', projOpts, 1], ['amount', 'Сума, ₴', 'number', 0, 1], ['state', 'Статус', 'select', [['paid', 'Вже оплачено'], ['due', 'Очікується (запланувати)']], 1], ['paid_at', 'Дата оплати', 'date'], ['due_date', 'Оплатити до', 'date'], ['method', 'Спосіб', 'select', [['', '—'], ...METHODS.map(m => [m, m])]], ['direction', 'Напрям', 'select', [['in', 'Надходження: платять нам'], ['out', 'Виплата артисту: платимо ми']], 1], ['note', 'Коментар', 'text']]; }
  if (kind === 'release') { title = r ? 'Реліз' : 'Новий реліз'; F = [['artist_id', 'Артист', 'select', artOpts, 1], ['title', 'Назва', 'text', 0, 1], ['kind', 'Тип', 'select', RKINDS.map(x => [x, x]), 1], ['status', 'Статус', 'select', RSTATUS.map(x => [x, x]), 1], ['release_date', 'Дата релізу', 'date'], ['cover_url', 'Обкладинка (посилання на картинку)', 'url'], ['spotify_url', 'Spotify', 'url'], ['apple_url', 'Apple Music', 'url'], ['youtube_url', 'YouTube', 'url'], ['other_url', 'Інше посилання', 'url'], ['notes', 'Нотатки', 'textarea']]; }
  if (kind === 'session') { title = r ? 'Сесія' : 'Нова сесія'; F = [['artist_id', 'Артист', 'select', artOpts, 1], ['project_id', 'Проєкт', 'select', [['', '— без проєкту —'], ...projOpts]], ['date', 'Дата', 'date', 0, 1], ['t1', 'Початок', 'time', 0, 1], ['t2', 'Кінець', 'time', 0, 1], ['kind', 'Що робимо', 'select', KINDS.map(k => [k, k]), 1], ['engineer', 'Звукорежисер', 'text'], ['status', 'Статус', 'select', SSTATUS.map(k => [k, k]), 1], ['note', 'Нотатки', 'textarea']]; }
  const val = { ...(r || {}) };
  if (!r) { if (kind === 'release') { val.kind = 'Сингл'; val.status = 'В роботі'; val.artist_id = S.f.artist || artOpts[0]?.[0]; } if (kind === 'project') { val.kind = S.f.stage === 'brand' ? 'brand' : 'studio'; val.stage = 'Домовленість'; val.artist_id = S.f.artist || artOpts[0]?.[0]; } if (kind === 'payment') { val.state = 'paid'; val.paid_at = today(); val.project_id = projOpts[0]?.[0]; val.direction = 'in'; } if (kind === 'session') { val.date = today(); val.t1 = '12:00'; val.t2 = '14:00'; val.kind = 'Запис'; val.status = 'Заплановано'; val.artist_id = S.f.artist || artOpts[0]?.[0]; } }
  if (kind === 'payment' && r) { val.state = r.paid_at ? 'paid' : 'due'; val.direction = r.direction || 'in'; }
  if (kind === 'project' && r) val.kind = r.kind || 'studio';
  if (kind === 'session' && r) { val.date = dayOf(r.starts_at); val.t1 = fTime(r.starts_at); val.t2 = fTime(r.ends_at); }
  const extra = kind === 'project' && r ? projectPays(r) : kind === 'release' && r ? releaseStatsEditor(r) : '';
  const wrap = document.createElement('div'); wrap.className = 'cab-modal'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', title);
  wrap.innerHTML = `<form class="cab-sheet" novalidate><div class="ph"><h2>${esc(title)}</h2><button type="button" class="cab-x" aria-label="Закрити">×</button></div>
   <div class="fgridc">${F.map(([k, l, type, opts, req]) => `<label class="cab-f ${type === 'textarea' ? 'full' : ''}" data-k="${k}">${esc(l)}${req ? ' *' : ''}${type === 'select' ? `<select name="${k}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(val[k] ?? '') === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : type === 'textarea' ? `<textarea name="${k}" rows="3">${esc(val[k])}</textarea>` : `<input name="${k}" type="${type}" ${type === 'number' ? 'min="0" step="any" inputmode="decimal"' : ''} ${k === 'responsible' || k === 'engineer' ? 'list="teamlist" autocomplete="off"' : ''} value="${esc(val[k] ?? '')}">`}</label>`).join('')}</div>
   <datalist id="teamlist">${S.profiles.filter(p => TEAM_ROLES.includes(p.role) && p.full_name).map(p => `<option value="${esc(p.full_name)}">${esc(ROLES[p.role] || '')}</option>`).join('')}</datalist>
   ${extra}<p class="cab-msg" role="alert"></p>
   <div class="mact">${r ? '<button type="button" class="cab-del">Видалити</button>' : ''}<button type="button" class="cab-ghost" data-close>Скасувати</button><button class="btn sm" type="submit">Зберегти</button></div></form>`;
  document.body.appendChild(wrap); document.body.style.overflow = 'hidden';
  const fm = wrap.querySelector('form'), msg = wrap.querySelector('.cab-msg'), prev = document.activeElement;
  const close = () => { wrap.remove(); document.body.style.overflow = ''; prev?.focus?.(); };
  wrap.querySelector('.cab-x').onclick = close; wrap.querySelector('[data-close]').onclick = close;
  wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const sync = () => { if (kind !== 'payment') return; const paid = fm.state.value === 'paid', out = fm.direction.value === 'out'; wrap.querySelector('[data-k=paid_at]').hidden = !paid; wrap.querySelector('[data-k=due_date]').hidden = paid;
    fm.state.options[0].text = out ? 'Вже виплатили' : 'Вже оплачено'; wrap.querySelector('[data-k=paid_at]').firstChild.textContent = out ? 'Дата виплати' : 'Дата оплати'; wrap.querySelector('[data-k=due_date]').firstChild.textContent = out ? 'Виплатити до' : 'Оплатити до'; };
  if (fm.state) { fm.state.onchange = sync; fm.direction.onchange = sync; sync(); }
  const syncKind = () => { if (kind !== 'project') return; const b = fm.kind.value === 'brand';
    ['payer', 'payer_code', 'artist_share'].forEach(k => wrap.querySelector(`[data-k=${k}]`).hidden = !b);
    wrap.querySelector('[data-k=price]').firstChild.textContent = b ? 'Сума договору з брендом, ₴' : 'Вартість, ₴';
    wrap.querySelector('[data-k=deadline]').firstChild.textContent = b ? 'Договір діє до' : 'Дедлайн';
    wrap.querySelector('[data-k=service]').firstChild.textContent = b ? 'Що входить (пости, зйомки, виходи)' : 'Що робимо';
    const cur = fm.stage.value, list = b ? BRAND_STAGES : STAGES; fm.stage.innerHTML = list.map(s => `<option ${s === cur ? 'selected' : ''}>${esc(s)}</option>`).join(''); };
  if (kind === 'project') { fm.kind.onchange = syncKind; syncKind(); }
  const bindStats = () => {
    const box = wrap.querySelector('#rstats'); if (!box) return;
    const redraw = () => { box.outerHTML = releaseStatsEditor(r); bindStats(); view(); };
    box.querySelector('#addstat').onclick = async () => {
      const p = fm.st_period.value, n = +fm.st_streams.value, l = fm.st_listeners.value;
      if (!p || !(n >= 0) || fm.st_streams.value === '') { msg.textContent = 'Вкажіть місяць і кількість прослуховувань.'; return; }
      msg.textContent = '';
      try { const row = await api.insert('release_stats', { release_id: r.id, period: p + '-01', platform: fm.st_platform.value, streams: Math.round(n), listeners: l === '' ? null : Math.round(+l) }); S.release_stats.push(row); redraw(); toast('Статистику додано'); }
      catch (e) { msg.textContent = 'Не збережено: ' + (e.message || e); }
    };
    box.querySelectorAll('[data-delstat]').forEach(b => b.onclick = async () => { try { await api.remove('release_stats', b.dataset.delstat); S.release_stats = S.release_stats.filter(x => x.id !== b.dataset.delstat); redraw(); } catch (e) { msg.textContent = 'Не видалено: ' + (e.message || e); } });
  };
  bindStats();
  wrap.querySelectorAll('[data-addpay]').forEach(b => b.onclick = () => { close(); edit('payment'); setTimeout(() => { const s = document.querySelector('.cab-modal select[name=project_id]'); if (s) s.value = r.id; const dr = document.querySelector('.cab-modal select[name=direction]'); if (dr && b.dataset.dir === 'out') dr.value = 'out'; const st = document.querySelector('.cab-modal select[name=state]'); if (st && b.dataset.addpay === 'due') st.value = 'due'; if (st) st.onchange(); }, 0); });
  const d = wrap.querySelector('.cab-del');
  if (d) d.onclick = async () => { const what = { project: 'проєкт разом з його оплатами', payment: 'цю оплату', session: 'цю сесію', artist: 'артиста разом з усіма його проєктами, оплатами, сесіями й релізами', release: 'реліз разом з його статистикою' }[kind]; if (!confirm(`Видалити ${what}? Це не можна скасувати.`)) return; close(); await del(table, r.id); };
  fm.onsubmit = async e => {
    e.preventDefault(); msg.textContent = '';
    const v = Object.fromEntries(new FormData(fm));
    const miss = F.filter(f => f[4] && !String(v[f[0]] ?? '').trim()).map(f => f[1]);
    if (miss.length) { msg.textContent = 'Заповніть: ' + miss.join(', '); return; }
    let row = {};
    if (kind === 'project') { const b = v.kind === 'brand'; if (b && !v.payer.trim()) { msg.textContent = 'Вкажіть бренд, який платить.'; return; } row = { kind: v.kind, payer: b ? v.payer.trim() : null, payer_code: b ? v.payer_code.trim() || null : null, artist_share: b ? +v.artist_share || 0 : 0, artist_id: v.artist_id, title: v.title.trim(), service: v.service.trim() || null, stage: v.stage, deadline: v.deadline || null, price: +v.price || 0, responsible: v.responsible.trim() || null, notes: v.notes.trim() || null }; }
    if (kind === 'artist') row = { name: v.name.trim(), contact: v.contact.trim() || null, phone: v.phone.trim() || null, social: v.social.trim() || null, email: v.email.trim() || null, notes: v.notes.trim() || null };
    if (kind === 'payment') { if (!(+v.amount > 0)) { msg.textContent = 'Сума має бути більшою за нуль.'; return; } if (v.state === 'paid' && !v.paid_at) { msg.textContent = 'Вкажіть дату оплати.'; return; } if (v.state === 'due' && !v.due_date) { msg.textContent = 'Вкажіть, до якої дати оплатити.'; return; } row = { project_id: v.project_id, direction: v.direction, amount: +v.amount, paid_at: v.state === 'paid' ? v.paid_at : null, due_date: v.state === 'due' ? v.due_date : (r?.due_date || null), method: v.method || null, note: v.note.trim() || null }; }
    if (kind === 'release') { const bad = ['cover_url', 'spotify_url', 'apple_url', 'youtube_url', 'other_url'].find(k => v[k].trim() && !safeUrl(v[k])); if (bad) { msg.textContent = 'Посилання мають починатися з https://'; return; } row = { artist_id: v.artist_id, title: v.title.trim(), kind: v.kind, status: v.status, release_date: v.release_date || null, cover_url: v.cover_url.trim() || null, spotify_url: v.spotify_url.trim() || null, apple_url: v.apple_url.trim() || null, youtube_url: v.youtube_url.trim() || null, other_url: v.other_url.trim() || null, notes: v.notes.trim() || null }; }
    if (kind === 'session') { const a = new Date(`${v.date}T${v.t1}`), b = new Date(`${v.date}T${v.t2}`); if (!(b > a)) { msg.textContent = 'Кінець має бути пізніше за початок.'; return; } row = { artist_id: v.artist_id, project_id: v.project_id || null, starts_at: a.toISOString(), ends_at: b.toISOString(), kind: v.kind, engineer: v.engineer.trim() || null, status: v.status, note: v.note.trim() || null }; }
    const btn = fm.querySelector('[type=submit]'); btn.disabled = true;
    try { await save(table, r?.id, row, 'Збережено'); close(); } catch (x) { msg.textContent = 'Не збережено: ' + (x.message || x); btn.disabled = false; }
  };
  (wrap.querySelector('input:not([type=hidden]),select') || wrap).focus();
}
function projectPays(p) {
  const all = S.payments.filter(x => x.project_id === p.id).sort((a, b) => (a.paid_at || a.due_date || '').localeCompare(b.paid_at || b.due_date || ''));
  const li = x => `<li><span>${fDate(x.paid_at || x.due_date)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span><b>${money(x.amount)}</b>${x.paid_at ? pill(isOut(x) ? 'Виплачено' : 'Оплачено', 'green') : pill(isOut(x) ? 'До виплати' : 'Очікується', 'yellow')}</li>`;
  const ins = all.filter(x => !isOut(x)), outs = all.filter(isOut);
  const inBlock = `<div class="ppay"><div class="ph"><h3>${isBrand(p) ? 'Від бренду' : 'Оплати'} · ${money(paidOf(p.id))} з ${money(p.price)}</h3></div>
   ${ins.length ? `<ul class="plist">${ins.map(li).join('')}</ul>` : '<p class="cab-mute">Оплат ще немає.</p>'}
   <div class="btns2"><button type="button" class="cab-ghost sm" data-addpay="paid">+ Отримали оплату</button><button type="button" class="cab-ghost sm" data-addpay="due">+ Запланувати оплату</button></div></div>`;
  if (!isBrand(p)) return inBlock;
  return inBlock + `<div class="ppay"><div class="ph"><h3>Артисту · ${money(paidOutOf(p.id))} з ${money(p.artist_share)}</h3></div>
   ${outs.length ? `<ul class="plist">${outs.map(li).join('')}</ul>` : '<p class="cab-mute">Виплат артисту ще не було.</p>'}
   <div class="btns2"><button type="button" class="cab-ghost sm" data-addpay="paid" data-dir="out">+ Виплатили артисту</button><button type="button" class="cab-ghost sm" data-addpay="due" data-dir="out">+ Запланувати виплату</button></div></div>`;
}

let tt; function toast(t, bad) { const el = root.querySelector('#toast'); if (!el) return; el.textContent = t; el.className = 'cab-toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => el.className = 'cab-toast', bad ? 6000 : 2600); }

/* ── старт ── */
async function boot() {
  root.innerHTML = '<p class="cab-empty">Завантажую…</p>';
  S.user = await api.user();
  if (!S.user) return authScreen('in');
  try { await loadAll(); } catch (e) { root.innerHTML = `<div class="cab-auth"><div class="cab-box"><h1 class="cab-h">Не вдалося завантажити дані</h1><p class="cab-mute">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">Спробувати ще раз</button></div></div>`; return; }
  const h = location.hash.slice(1); if (/-paid$/.test(h)) { const vv = h.replace(/-paid$/, ''); if (VIEWS.includes(vv)) S.view = vv; history.replaceState(null, '', '#' + S.view); setTimeout(() => toast('Дякуємо! Оплату прийнято, статус оновиться за хвилину'), 400); setTimeout(async () => { try { await loadAll(); view(); } catch (e) {} }, 5000); } else if (VIEWS.includes(h)) S.view = h; else if (/access_token|type=/.test(h)) history.replaceState(null, '', location.pathname);
  shell();
}
let recovering = false;
api.onAuth((ev, user) => { if (ev === 'PASSWORD_RECOVERY') { recovering = true; authScreen('newpw'); } else if (ev === 'SIGNED_OUT') { authScreen('in'); } });
if (/type=recovery/.test(location.hash)) { recovering = true; authScreen('newpw'); }
setTimeout(() => { if (!recovering) boot(); }, 0);
})();
