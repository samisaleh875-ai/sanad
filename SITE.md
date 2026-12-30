# سند

| | |
|---|---|
| الموقع | سند |
| الرابط الحيّ | https://samisaleh875-ai.github.io/rawafed/sanad |
| مشروع Cloudflare | `sanad-c19` |
| الريبو | https://github.com/samisaleh875-ai/sanad |
| المصدر | المستودع (من 2026-12-20) |
| آخر مزامنة كاملة مع الموقع الحيّ | 2026-12-20 |
| مالك الموقع | سامي صالح |

## ⚠️ اسم مشروع Cloudflare

**الصح: `sanad-c19` بالظبط.**

مشروع `sanad` على نفس الحساب **موقع تاني خالص** («سَنَد - رفيق المعلم الذكي») ومالوش علاقة بينا. أي نشر بأمر `--project-name sanad` هيدوس على موقع بتاع حد تاني. ممنوع تلمسه.

اللينك `https://samisaleh875-ai.github.io/rawafed/sanad` بيفضل زي ما هو لأنه مربوط باسم المشروع مش بالنشرة.

## النشر

```bash
npx wrangler pages deploy . --project-name sanad-c19 --branch main
```

محتاج توكن Cloudflare بصلاحية Pages: Edit. التوكن في خزنة سامي، ومش موجود في المستودع.

- الملفات الإدارية اللي مش جزء من الموقع: `README.md`، `SITE.md`، `SNAPSHOT.sha256`، `.github/`. ما تتنشرش.
- `SNAPSHOT.sha256` بصمة كل ملف في الشجرة وقت آخر مزامنة (sha256 + الحجم + المسار).

## قاعدة

أي تعديل يبدأ من المستودع، والنشر من المستودع. مفيش تعديل مباشر على Cloudflare.
