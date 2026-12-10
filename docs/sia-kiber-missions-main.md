# SIA va Kiber stajyor missiyalarini asosiy botga o‘tkazish

Bu reja faqat foydalanuvchi ruxsat berganda bajariladi. TEST muhitda hammasi tekshirilgan (2026-12-10).

Avval PR `feat/sia-kiber-missions` ni `main` ga qo‘shing (merge), keyin `main` dan ishlang.

1. Migratsiyani asosiy Supabase ga qo‘llang (`ysibxpifzylaqtqyykij`):

   ```
   npx supabase db query --remote=ysibxpifzylaqtqyykij --yes -f supabase/migrations/0018_sia_kiber_missions.sql
   ```

   Tekshiruv: natija `true` bo‘lishi kerak.

   ```
   npx supabase db query --remote=ysibxpifzylaqtqyykij --yes "select position('kiber' in pg_get_functiondef('public.submit_mission(text,int)'::regprocedure)) > 0 as ok"
   ```

2. Ilovani asosiy saytga chiqaring (tayyorman-eight):

   ```
   node scripts/deploy-app.mjs
   ```

3. Chiqarilgandan keyin tekshiring:
   - Asosiy bazada SIA va Kiber fanlarida bog‘langan 50 ta savol borligini tekshiring (natija 50 bo‘lishi kerak; savollar ro‘yxati `src/lib/siaMissions.ts` va `src/lib/kiberMissions.ts` dagi `questions`).
   - Telegramda asosiy botni oching, Telekom guruhidagi talaba bilan «Sun’iy intellekt asoslari» va «Kiberxavfsizlik asoslari» fanlariga kiring: «Stajyor missiyalari» qatori ko‘rinishi kerak.
   - Har bir fanda 1-missiyani yeching: oxirida «+40 XP» chiqishi va 5 ta imtihon savoli ko‘rinishi kerak.
   - Algebra va Diskret missiyalari avvalgidek ochilishini tekshiring.

Orqaga qaytarish: kerak bo‘lsa `0017_diskret_missions.sql` ni qayta qo‘llang (u faqat ruxsat etilgan hikoyalar ro‘yxatini avvalgi holatiga qaytaradi), ilovaning oldingi versiyasini Vercel da qayta faollashtiring.
