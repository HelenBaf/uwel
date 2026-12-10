// UWELL · надходження на рахунок ФОП monobank → кабінет.
// 1) Адмін натискає в кабінеті «Підключити виписку monobank» ({ action: "setup" }):
//    функція знаходить гривневий рахунок ФОП, підписується на нові операції і підтягує останні 31 день.
// 2) monobank надсилає кожну нову операцію сюди (адреса з секретним ключем ?k=...).
// Якщо в призначенні платежу є код оплати (напр. UW-3F9A1C) і сума не менша — оплата позначається отриманою.
// Інші надходження команда зараховує в кабінеті одним кліком.
// Секрет (Edge Functions → Secrets): MONO_PERSONAL_TOKEN — особистий токен з https://api.monobank.ua/ (вхід через застосунок).
// При розгортанні вимкніть «Verify JWT».
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const MONO = "https://api.monobank.ua";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const kyivDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kiev" }).format(d);

// секретний ключ адреси, похідний від службового ключа проєкту (окремий секрет не потрібен)
async function hookKey() {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode((Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "") + ":mono-bank"));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function calendarSync(id: string) {
  try {
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/calendar-sync`, {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ table: "payments", id }),
    });
  } catch { /* календар не обов'язковий */ }
}

// зберегти надходження і спробувати зарахувати за кодом оплати
async function saveTx(db: any, account: string, it: any) {
  if (!it || !it.id || !(Number(it.amount) > 0)) return { saved: false, matched: false };
  const row = {
    id: String(it.id), account, time: new Date(Number(it.time) * 1000).toISOString(), amount: Number(it.amount) / 100,
    description: it.description ?? null, comment: it.comment ?? null, counter_name: it.counterName ?? null,
  };
  await db.from("bank_tx").upsert(row, { onConflict: "id", ignoreDuplicates: true });
  const { data: tx } = await db.from("bank_tx").select("payment_id").eq("id", row.id).maybeSingle();
  if (tx?.payment_id) return { saved: true, matched: true };
  const m = `${row.comment ?? ""} ${row.description ?? ""}`.toUpperCase().match(/UW[-\s]?([0-9A-F]{6})/);
  if (!m) return { saved: true, matched: false };
  const { data: p } = await db.from("payments").select("id, amount, paid_at").eq("pay_code", `UW-${m[1]}`).maybeSingle();
  if (!p || p.paid_at || row.amount + 0.5 < Number(p.amount)) return { saved: true, matched: false };
  await db.from("payments").update({ paid_at: kyivDay(new Date(row.time)), method: "Переказ (monobank)" }).eq("id", p.id);
  await db.from("bank_tx").update({ payment_id: p.id }).eq("id", row.id);
  await calendarSync(p.id);
  return { saved: true, matched: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method === "GET") return new Response("ok", { headers: cors }); // monobank перевіряє адресу GET-запитом
  const url = Deno.env.get("SUPABASE_URL")!;
  const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const u = new URL(req.url);
  const body = await req.json().catch(() => ({}));

  try {
    // ── нова операція від monobank ──
    if (u.searchParams.has("k")) {
      if (u.searchParams.get("k") !== await hookKey()) return json({ error: "forbidden" }, 403);
      if (body.type !== "StatementItem") return json({ ok: true });
      const { data: s } = await db.from("app_settings").select("value").eq("key", "mono_accounts").maybeSingle();
      const allowed: string[] = s?.value ? JSON.parse(s.value) : [];
      if (!allowed.includes(body.data?.account)) return json({ ok: true }); // не рахунок ФОП — ігноруємо
      await saveTx(db, body.data.account, body.data.statementItem);
      return json({ ok: true });
    }

    // ── підключення (лише адмін) ──
    if (body.action === "setup") {
      const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      });
      const { data: isAdmin } = await asUser.rpc("is_admin");
      if (!isAdmin) return json({ error: "Лише для адміністратора" }, 403);
      const token = Deno.env.get("MONO_PERSONAL_TOKEN") ?? "";
      if (!token) return json({ error: "Немає секрету MONO_PERSONAL_TOKEN" }, 400);
      const ci = await fetch(`${MONO}/personal/client-info`, { headers: { "X-Token": token } });
      const info = await ci.json().catch(() => ({}));
      if (!ci.ok) return json({ error: "monobank: " + (info.errorDescription || ci.status) }, 502);
      const fop = (info.accounts ?? []).filter((a: any) => a.type === "fop" && a.currencyCode === 980);
      if (!fop.length) return json({ error: "У цьому акаунті monobank не знайдено гривневого рахунку ФОП" }, 400);
      const ids = fop.map((a: any) => a.id);
      await db.from("app_settings").upsert({ key: "mono_accounts", value: JSON.stringify(ids) });
      const hook = `${url}/functions/v1/mono-bank?k=${await hookKey()}`;
      const wh = await fetch(`${MONO}/personal/webhook`, { method: "POST", headers: { "X-Token": token, "Content-Type": "application/json" }, body: JSON.stringify({ webHookUrl: hook }) });
      if (!wh.ok) { const e = await wh.json().catch(() => ({})); return json({ error: "monobank webhook: " + (e.errorDescription || wh.status) }, 502); }
      // підтягнути останні 31 день (monobank дозволяє 1 такий запит на хвилину)
      const from = Math.floor(Date.now() / 1000) - 31 * 24 * 3600;
      const sr = await fetch(`${MONO}/personal/statement/${ids[0]}/${from}`, { headers: { "X-Token": token } });
      const items = sr.ok ? await sr.json() : [];
      let saved = 0, matched = 0;
      for (const it of items) { const r = await saveTx(db, ids[0], it); if (r.saved) saved++; if (r.matched) matched++; }
      const iban = fop[0].iban;
      if (iban) {
        const { data: cur } = await db.from("app_settings").select("value").eq("key", "iban").maybeSingle();
        if (!cur?.value) await db.from("app_settings").upsert({ key: "iban", value: iban });
      }
      return json({ ok: true, accounts: ids.length, imported: saved, matched, iban: iban ?? null });
    }

    return json({ error: "Неправильний запит" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
