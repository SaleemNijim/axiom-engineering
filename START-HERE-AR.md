# مساحة تنفيذ مشروع Axiom — نقطة البداية المعتمدة

**الإصدار:** 2026-11-13  
**الحالة:** Engineering Finalization Package — Ready for M0-P1 (مع بقاء DR-01…DR-12 مفتوحة).

## خريطة المجلد

- `CLAUDE.md`: تعليمات Claude Code الرئيسية المختصرة.
- `.claude/`: قواعد مسارية وSkills وSubagents وصلاحيات وHooks.
- `DOCS_ROOT/`: مصدر الحقيقة الوحيد لجميع الوثائق والقرارات.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md`: فهرس التنفيذ المرحلي.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/MILESTONES/`: ملفات M0–M14.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/TRACKS/`: Track SA وTrack PL.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/INTEGRATION/`: MAT-VS-G وXR-1 وXR-2.
- `DOCS_ROOT/_meta/OWNER-DECISIONS.md`: سجل قرارات المالك المفتوحة والمغلقة.
- `DOCS_ROOT/99-ARCHIVE/`: وثائق تاريخية ونسخ أصلية ونسخ احتياطية فريدة؛ لا تُحمّل تلقائياً.
- `CODE_REPO/`: موضع كود التطبيق. يبدأ فارغاً عمداً.

## ابدأ بهذا الترتيب فقط

1. افتح **مجلد مساحة العمل الرئيسي** في Claude Code، وليس `CODE_REPO` وحده.
2. اقرأ `CLAUDE.md` ثم `DOCS_ROOT/README.md` و`DOCS_ROOT/_meta/OWNER-DECISIONS.md`.
3. تحقّق من فهرس البطاقات: `node scripts/axiom-card.mjs validate`.
4. استخرج البطاقة الأولى فقط: `node scripts/axiom-card.mjs extract M0-P1 --out .axiom/current-card.md`.
5. اقرأ الملف المستخرج `.axiom/current-card.md` مع المراجع التي يستشهد بها فقط. لا تفتح ملف M0 كاملاً عند تنفيذ بطاقة منفردة.
6. نفّذ `M0-P1` وحده. لا تنشئ كود تطبيق، ولا تبدأ `M0-P2` قبل مراجعة تقرير المالك وموافقته.
7. قبل إغلاق الجلسة أو `/clear`، استخدم `/axiom-handoff` لتحديث سجل الحالة والأدلة. اتبع `DOCS_ROOT/01-OPERATIONS/Graphify-Obsidian-Integration.md` لإعداد Graphify وObsidian اختيارياً.

## ما الذي لا يُفترض؟

- لا يوجد تطبيق برمجي داخل `CODE_REPO/` في الحزمة الحالية.
- لا توجد migrations أو اختبارات تطبيق يمكن تشغيلها قبل بناء M0/M1.
- إعداد Claude Code موجود كملفات، لكنه لم يُختبر داخل CLI على جهازك؛ ينفذ M0-P5 فحص `/status` و`/doctor` بعد تثبيت الإصدار المحلي.
- DR-01…DR-12 ما زالت مفتوحة. لا تخترع قيمها.
- DR-14…DR-20 مغلقة عبر ADR-035…ADR-041. لا تعِد فتحها دون دليل خلل جديد وADR لاحق.

## تعليمات البداية — انسخها إلى Claude Code

> اقرأ `CLAUDE.md` و`DOCS_ROOT/README.md` و`DOCS_ROOT/_meta/OWNER-DECISIONS.md`. ثم استخرج `M0-P1` وحدها بالأمر `node scripts/axiom-card.mjs extract M0-P1 --out .axiom/current-card.md` واقرأ الملف المستخرج فقط؛ لا تفتح ملف M0 كاملاً. نفّذ M0-P1 دون كتابة كود التطبيق. افحص المتطلبات السابقة الفعلية، وحدد قرارات DR-01…DR-12 التي ما زالت تمنع مراحل لاحقة، ولا تُعد سؤال المالك عن DR-14…DR-20؛ فهي معتمدة في ADR-035…ADR-041. أعد تقريراً يتضمن أدلة فعلية، وفحوصاً نُفذت فعلاً، ونتيجة PASS/FAIL/BLOCKED، ثم توقف وانتظر موافقة المالك. لا تقرأ مجلد 99-ARCHIVE أو ملفات المراحل الأخرى إلا إذا أحال إليها مصدر حالي صراحة.

## ذاكرة التنفيذ والسياق

- سجل الحالة الرسمي: `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.json` والنسخة المقروءة بجواره.
- سجل الأحداث append-only: `EXECUTION-EVENTS.jsonl`، وقوالب الأدلة والتسليم في المجلد نفسه.
- لا تفترض أن Graphify أو Obsidian يحفظان نتائج الاختبارات أو صلاحية الموافقات؛ تلك تُسجل محلياً مع مرجع commit ودليل.
- `/clear` آمن فقط بعد حفظ handoff والتحقق من أن الحالة قابلة للاسترجاع من الملفات.

## الحماية

لا تضع المفاتيح السرية داخل Markdown أو مستودع Git. لا تنفذ Deploy أو Production migration أو `git push` أو `git merge` دون موافقة صريحة. لا تعدّل الوثائق المجمدة أو الأرشيف في مهام التطبيق العادية.
