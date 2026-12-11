// UWELL · синхронізація кабінету зі спільним Google Календарем.
// Кабінет викликає цю функцію після кожного збереження сесії, проєкту чи оплати.
// Секрети (Supabase → Edge Functions → Secrets):
//   GOOGLE_SERVICE_ACCOUNT — увесь JSON-ключ сервісного акаунта Google
//   GOOGLE_CALENDAR_ID     — ID календаря «UWELL Студія» (Налаштування календаря → Інтеграція)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const TZ = "Europe/Kiev";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

// ── Google: токен сервісного акаунта ──
const b64url = (buf: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof buf === "string" ? new TextEncoder().encode(buf) : new Uint8Array(buf as ArrayBuffer);
  let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
let cached: { token: string; exp: number } | null = null;
async function googleToken(): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const sa = JSON.parse(Deno.env.get("GOOGLE_SERVICE_ACCOUNT") ?? "{}");
  if (!sa.client_email || !sa.private_key) throw new Error("GOOGLE_SERVICE_ACCOUNT не налаштовано");
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/calendar.events",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64url(sig)}` }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error("Google auth: " + (d.error_description || d.error));
  cached = { token: d.access_token, exp: Date.now() + d.expires_in * 1000 };
  return cached.token;
}

async function gcal(method: string, path: string, body?: unknown) {
  const cal = encodeURIComponent(Deno.env.get("GOOGLE_CALENDAR_ID") ?? "");
  if (!cal) throw new Error("GOOGLE_CALENDAR_ID не налаштовано");
  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${cal}/events${path}`, {
    method,
    headers: { Authorization: `Bearer ${await googleToken()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (method === "DELETE") return r.ok || r.status === 404 || r.status === 410 ? null : Promise.reject(new Error(`Google ${r.status}`));
  const d = await r.json();
  if (!r.ok) throw new Error(`Google ${r.status}: ${d.error?.message ?? ""}`);
  return d;
}

const nextDay = (d: string) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
const money = (n: number) => new Intl.NumberFormat("uk-UA").format(Number(n)) + " ₴";
const SITE = "https://uwell.kyiv.ua/cabinet";

// Яку подію має мати рядок (null — події не має бути)
function eventFor(table: string, row: any, artist: string, project: string) {
  if (table === "sessions") {
    if (row.status === "Скасовано") return null;
    return {
      summary: `🎙 ${row.kind}: ${artist}${project ? " — " + project : ""}`,
      description: [row.engineer && `Звукорежисер: ${row.engineer}`, row.note, SITE + "#sessions"].filter(Boolean).join("\n"),
      start: { dateTime: row.starts_at, timeZone: TZ }, end: { dateTime: row.ends_at, timeZone: TZ },
      colorId: "11",
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 60 }, { method: "popup", minutes: 24 * 60 }] },
    };
  }
  if (table === "projects") {
    if (!row.deadline || row.stage === "Готово") return null;
    return {
      summary: `⏰ Дедлайн: ${artist} — ${row.title}`,
      description: [`Стадія: ${row.stage}`, row.responsible && `Веде: ${row.responsible}`, SITE + "#projects"].filter(Boolean).join("\n"),
      start: { date: row.deadline }, end: { date: nextDay(row.deadline) }, colorId: "6",
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 3 * 24 * 60 }, { method: "popup", minutes: 9 * 60 }] },
    };
  }
  if (table === "payments") {
    if (row.paid_at || !row.due_date) return null;
    return {
      summary: row.direction === "out" ? `💸 Виплата ${money(row.amount)} артисту: ${artist} — ${project}` : `💳 Оплата ${money(row.amount)}: ${artist} — ${project}`,
      description: [row.method && `Спосіб: ${row.method}`, row.note, SITE + "#payments"].filter(Boolean).join("\n"),
      start: { date: row.due_date }, end: { date: nextDay(row.due_date) }, colorId: "10",
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 24 * 60 }, { method: "popup", minutes: 9 * 60 }] },
    };
  }
  throw new Error("Невідома таблиця");
}

async function syncRow(db: any, table: string, id: string) {
  const { data: row } = await db.from(table).select("*").eq("id", id).maybeSingle();
  if (!row) return { skipped: true };
  let artistId = row.artist_id, project = "";
  const projectId = table === "projects" ? row.id : row.project_id;
  if (projectId) {
    const { data: p } = await db.from("projects").select("title, artist_id").eq("id", projectId).maybeSingle();
    if (p) { project = p.title; artistId = artistId ?? p.artist_id; }
  }
  const { data: a } = artistId ? await db.from("artists").select("name").eq("id", artistId).maybeSingle() : { data: null };
  const ev = eventFor(table, row, a?.name ?? "—", project);
  let eventId = row.gcal_event_id as string | null;
  if (!ev) {
    if (eventId) await gcal("DELETE", `/${encodeURIComponent(eventId)}`);
    eventId = null;
  } else if (eventId) {
    try { await gcal("PATCH", `/${encodeURIComponent(eventId)}`, ev); }
    catch { eventId = (await gcal("POST", "", ev)).id; } // подію видалили вручну — створюємо знову
  } else {
    eventId = (await gcal("POST", "", ev)).id;
  }
  if (eventId !== row.gcal_event_id) await db.from(table).update({ gcal_event_id: eventId }).eq("id", id);
  return { eventId };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    // хто викликає: лише команда студії
    const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    // інші функції студії (оплати monobank) викликають календар службовим ключем
    const internal = (req.headers.get("Authorization") ?? "") === `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`;
    const { data: ok } = internal ? { data: true } : await asUser.rpc("is_staff");
    if (!ok) return json({ error: "Лише для команди студії" }, 403);
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { action, table, id, eventIds } = await req.json();
    if (action === "delete") { // рядок уже видалено в кабінеті — прибираємо його події
      for (const e of (eventIds ?? []).filter(Boolean)) await gcal("DELETE", `/${encodeURIComponent(e)}`);
      return json({ ok: true });
    }
    if (action === "resync") { // кнопка «Синхронізувати все»
      let n = 0;
      for (const t of ["projects", "payments", "sessions"]) {
        const { data } = await db.from(t).select("id");
        for (const r of data ?? []) { await syncRow(db, t, r.id); n++; }
      }
      return json({ ok: true, synced: n });
    }
    if (!["projects", "payments", "sessions"].includes(table) || !id) return json({ error: "Неправильний запит" }, 400);
    return json({ ok: true, ...(await syncRow(db, table, id)) });
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
