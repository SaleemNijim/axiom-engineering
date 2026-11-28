# قواعد البنية — Axiom

> **تاريخ الإنشاء:** 2026-10-11
> **السبب:** نقل قواعد بنيوية من ملفات ملاحية أُعيد تنظيمها.
> **النسخة الاحتياطية:** `_meta/backups/INDEX.md.original`, `_meta/backups/README-preference.original`

---

## تصنيف الملفات

### الفئة 1 — معماري (مجمَّد)
**الأمثلة:** `00-CORE/Engineering-Document-v5.md`، كل ADR بأي صيغة، كل ملفات `99-ARCHIVE/`.

**القاعدة:** لا تعديل مطلقاً. أي تغيير يتطلب ADR جديد صريح.

### الفئة 2 — ملاحي (قابل للتحديث بشرط)
**الأمثلة:** `README.md` (الجذر)، `00-CORE/ADR-INDEX.md`، `05-GLOSSARY/Terminology.md`، `_meta/*.md`.

**القاعدة:** تُحدَّث عند إعادة التنظيم، بشرطين:
1. أي محتوى معماري داخلها يُنقل إلى مكانه الصحيح قبل الحذف.
2. النسخة الأصلية تُحفظ في `_meta/backups/`.

### الفئة 3 — تشغيلي (يُنقل فقط)
**الأمثلة:** `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`، `02-TESTING/Testing-Strategy.md`، `03-PRODUCT/MVP-Roadmap.md`.

**القاعدة:** تُنقل كما هي — لا يُعدَّل محتواها.

---

## القاعدة الوقائية (Rule 4)

**قبل حذف أو استبدال أي ملف ملاحي:**
1. افتح الملف واقرأه كاملاً.
2. صنّف كل محتواه إلى: ملاحي / معماري / مرجعي.
3. انقل المحتوى غير الملاحي إلى مكانه الصحيح أولاً.
4. تحقق أن لا معلومة ستُفقد.
5. بعد ذلك فقط: احذف أو استبدل.

**الغرض:** منع فقدان محتوى معماري عند إعادة تنظيم ملفات ملاحية.

---

## قواعد استخدام النسخة المرجعية

1. **مصدر حقيقة واحد** لكل معلومة — لا تكرار.
2. **عند إعادة تنظيم:** حدِّث `README.md` والروابط، لكن لا تلمس `00-CORE`.
3. **عند إضافة ADR:** حدِّث `00-CORE/ADR-INDEX.md` فقط.
4. **عند إعادة ترقيم مجلدات:** حدِّث `SOURCE-FILES.sha256` والنسخة الاحتياطية.
5. **عند إضافة مصطلح جديد:** أضِفه إلى `05-GLOSSARY/Terminology.md` فقط.


## 2026-11-13 finalization overlay

- `DOCS_ROOT/` is the single canonical documentation root. No duplicate `docs/owner-decisions/` file is to be created under CODE_REPO.
- `_meta/OWNER-DECISIONS.md` is the canonical owner decision register; accepted ADRs are the normative technical record.
- `03-PRODUCT/IMPLEMENTATION/README.md` is the active prompt index. Individual Milestone/Track/Integration files are active prompt sources. The old monolithic manual is archived and must not be loaded automatically.
- Historical unique backup snapshots live in `99-ARCHIVE/WORKSPACE-BACKUPS/`. Exact duplicate snapshots were removed.
- Engineering Freeze is strict. A frozen decision may be revisited only with reproducible evidence and a new owner-approved ADR.
