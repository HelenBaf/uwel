# Кабінет UWELL: як підключити

Кабінет на сайті живе за адресою **uwell.kyiv.ua/cabinet**. Поки його не підключено до бази, там можна подивитися демо з вигаданими даними: **uwell.kyiv.ua/cabinet#demo**.

## Частина 1. База даних (≈10 хвилин)

1. Зайдіть на **supabase.com** → **Start your project** → увійдіть через GitHub або пошту.
2. **New project**: назва `uwell`, придумайте й збережіть пароль бази, регіон **Central EU (Frankfurt)** → **Create new project**. Зачекайте 1–2 хвилини.
3. Ліворуч **SQL Editor** → **New query** → вставте весь вміст файлу `supabase/schema.sql` → **Run**. Має написати `Success`.
4. Ліворуч **Authentication** → **URL Configuration**:
   - **Site URL**: `https://uwell.kyiv.ua/cabinet`
   - **Redirect URLs** → **Add URL**: `https://uwell.kyiv.ua/cabinet`
5. **Project Settings** (шестерня) → **API** (або **Data API**). Скопіюйте:
   - **Project URL** (виглядає як `https://abcd1234.supabase.co`)
   - ключ **anon public** (довгий рядок, починається з `eyJ`)

   Надішліть ці два значення Claude, і він вставить їх у `cabinet-app/config.js`. Ключ `anon` не секретний: доступ до даних обмежують правила в базі. Ключ **service_role** нікому не надсилайте.
6. Коли сайт оновиться, відкрийте **uwell.kyiv.ua/cabinet** → **Створити акаунт** → підтвердіть пошту за посиланням у листі.
7. Зробіть себе адміністратором: **SQL Editor** → **New query** → виконайте (зі своєю поштою):
   ```sql
   update public.profiles set role = 'admin' where email = 'ваша@пошта.com';
   ```
8. Готово. Тепер працівники й артисти реєструються самі, а ви у вкладці **Команда** даєте їм роль:
   - **Команда** бачить і змінює все;
   - **Артист** бачить тільки проєкти, оплати й сесії свого артиста (його вибирають там же).

## Частина 2. Спільний Google Календар (≈15 хвилин, можна пізніше)

Після цього сесії, дедлайни й очікувані оплати самі з'являтимуться в календарі «UWELL Студія» з нагадуваннями.

**Google (робот, який записує події):**
1. **console.cloud.google.com** → вгорі **Select a project** → **New project** → назва `uwell-calendar` → **Create**.
2. Пошук угорі: **Google Calendar API** → **Enable**.
3. Меню → **IAM & Admin** → **Service Accounts** → **Create service account** → назва `uwell-calendar` → **Done**.
4. Відкрийте створений акаунт → вкладка **Keys** → **Add key** → **Create new key** → **JSON** → файл завантажиться. Скопіюйте з нього адресу `client_email`.

**Календар:**
5. **calendar.google.com** → ліворуч «Інші календарі» **+** → **Створити календар** → назва `UWELL Студія`.
6. Налаштування цього календаря → **Надати доступ певним людям** → додайте `client_email` з кроку 4 з правом **Вносити зміни в події**. Тут же додайте пошти команди.
7. Там же, розділ **Інтегрувати календар** → скопіюйте **Ідентифікатор календаря**.

**Supabase:**
8. **Edge Functions** → **Deploy a new function** → **Via Editor** → назва `calendar-sync` → вставте вміст `supabase/functions/calendar-sync/index.ts` → **Deploy**.
9. **Edge Functions** → **Secrets** → додайте два:
   - `GOOGLE_SERVICE_ACCOUNT` — увесь вміст JSON-файлу з кроку 4;
   - `GOOGLE_CALENDAR_ID` — ідентифікатор з кроку 7.
10. У кабінеті: **Команда** → **Синхронізувати все з календарем**.

Нагадування: кожен у своєму Google Календарі може відкрити налаштування календаря «UWELL Студія» → **Сповіщення про події** і поставити, наприклад, «за 1 годину» та «за 1 день».
