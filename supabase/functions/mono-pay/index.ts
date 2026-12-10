// UWELL · оплата карткою через інтернет-еквайринг monobank.
// 1) Кабінет просить посилання на оплату: { action: "create", payment_id } (з токеном користувача)
// 2) monobank повідомляє про зміну статусу рахунку (webHookUrl) — функція перепитує статус у monobank
//    і, якщо оплата успішна, позначає оплату в кабінеті як отриману.
// Секрет (Edge Functions → Secrets): MONO_TOKEN — токен еквайрингу з кабінету monobank (або тестовий з api.monobank.ua).
// При розгортанні вимкніть «Verify JWT» (monobank не надсилає токен; користувача функція перевіряє сама).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const MONO = "https://api.monobank.ua";
const SITE = "https://uwell.kyiv.ua/cabinet";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const kyivDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kiev" }).format(d);

async function calendarSync(id: string) {
  try {
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/calendar-sync`, {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ table: "payments", id }),
    });
  } catch { /* календар не обов'язковий */ }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: true });
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = Deno.env.get("MONO_TOKEN") ?? "";
  const body = await req.json().catch(() => ({}));

  try {
    // ── 1. Створити посилання на оплату ──
    if (body.action === "create") {
      if (!token) return json({ error: "Оплату карткою ще не підключено (немає MONO_TOKEN)" }, 400);
      const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      });
      const { data: { user } } = await asUser.auth.getUser();
      if (!user) return json({ error: "Увійдіть у кабінет" }, 401);
      // правила бази самі перевіряють, що людина має доступ до цієї оплати
      const { data: p } = await asUser.from("payments").select("id, amount, paid_at, project_id").eq("id", body.payment_id).maybeSingle();
      if (!p) return json({ error: "Оплату не знайдено" }, 404);
      if (p.paid_at) return json({ error: "Цю оплату вже отримано" }, 400);
      const { data: pr } = await admin.from("projects").select("title, artist_id").eq("id", p.project_id).maybeSingle();
      const { data: a } = pr ? await admin.from("artists").select("name").eq("id", pr.artist_id).maybeSingle() : { data: null };
      const back = typeof body.return_hash === "string" && /^[a-z]{2,12}$/.test(body.return_hash) ? body.return_hash : "my";
      const r = await fetch(`${MONO}/api/merchant/invoice/create`, {
        method: "POST",
        headers: { "X-Token": token, "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(Number(p.amount) * 100),
          ccy: 980,
          merchantPaymInfo: { reference: p.id, destination: `UWELL: ${a?.name ?? "артист"} — ${pr?.title ?? "проєкт"}` },
          redirectUrl: `${SITE}#${back}-paid`,
          webHookUrl: `${url}/functions/v1/mono-pay`,
          validity: 7 * 24 * 3600,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.pageUrl) return json({ error: "monobank: " + (d.errText || d.errorDescription || r.status) }, 502);
      await admin.from("payments").update({ invoice_id: d.invoiceId, invoice_url: d.pageUrl }).eq("id", p.id);
      return json({ url: d.pageUrl });
    }

    // ── 2. Повідомлення від monobank ──
    const invoiceId = typeof body.invoiceId === "string" ? body.invoiceId : "";
    if (!invoiceId || !token) return json({ ok: true });
    // не віримо тілу запиту: перепитуємо статус у monobank своїм токеном
    const r = await fetch(`${MONO}/api/merchant/invoice/status?invoiceId=${encodeURIComponent(invoiceId)}`, { headers: { "X-Token": token } });
    const st = await r.json().catch(() => ({}));
    if (!r.ok) return json({ ok: false }, 500); // monobank повторить спробу
    if (st.status === "success") {
      const { data: p } = await admin.from("payments").select("id, paid_at").eq("invoice_id", invoiceId).maybeSingle();
      if (p && !p.paid_at) {
        const when = st.modifiedDate ? new Date(st.modifiedDate) : new Date();
        const card = st.paymentInfo?.maskedPan ? ` ${st.paymentInfo.maskedPan.slice(-4)}` : "";
        await admin.from("payments").update({ paid_at: kyivDay(when), method: `Картка (monobank${card ? " ·" + card : ""})` }).eq("id", p.id);
        await calendarSync(p.id);
      }
    }
    return json({ ok: true });
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
