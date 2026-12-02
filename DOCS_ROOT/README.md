# Axiom — خريطة الوثائق

## البنية

| المجلد | الغرض | الجمهور |
|---|---|---|
| `00-CORE/` | المرجع الثابت: الوثيقة الهندسية، فهرس ADRs، الملاحق التفصيلية | الجميع |
| `01-OPERATIONS/` | الإقلاع والتشغيل والاستعادة | أنت، وقت التشغيل |
| `02-TESTING/` | خطة الاختبار والتقييم | أنت، عند كتابة اختبار |
| `03-PRODUCT/` | خطة التنفيذ ومؤشرات النجاح | أنت، عند التخطيط |
| `04-DESIGN/` | مواصفات واجهة وتجربة المستخدم | المالك، المصمم، منفذ الواجهة |
| `05-GLOSSARY/` | المصطلحات التنفيذية | الجميع |
| `99-ARCHIVE/` | الأرشيف: مقترحات، نسخ تاريخية، سجلات | للرجوع التاريخي فقط |
| `_meta/` | سجل قرارات المالك، قواعد البنية، سلامة الملفات، الفجوات | الصيانة والتنفيذ عند الحاجة |

## من أين أبدأ؟

- **جديد على المشروع؟** → [`00-CORE/Engineering-Document-v5.md`](00-CORE/Engineering-Document-v5.md)
- **تبحث عن قرار ADR؟** → [`00-CORE/ADR-INDEX.md`](00-CORE/ADR-INDEX.md)
- **تريد تشغيل النظام؟** → [`01-OPERATIONS/Day-0-Bootstrap-Runbook.md`](01-OPERATIONS/Day-0-Bootstrap-Runbook.md)
- **تريد خريطة علاقات المشروع في Obsidian؟** → [`01-OPERATIONS/Graphify-Obsidian-Integration.md`](01-OPERATIONS/Graphify-Obsidian-Integration.md) (Graphify محلي اختياري؛ لا يحل محل المصادر الأصلية).
- **تريد مراجعة تصميم الذاكرة والسياق والتحقق؟** → [`_meta/CONTEXT-ENGINEERING-IMPLEMENTATION-REPORT.md`](_meta/CONTEXT-ENGINEERING-IMPLEMENTATION-REPORT.md).
- **تكتب اختباراً؟** → [`02-TESTING/Testing-Strategy.md`](02-TESTING/Testing-Strategy.md)
- **تبني ميزة؟** → [`03-PRODUCT/MVP-Roadmap.md`](03-PRODUCT/MVP-Roadmap.md)
- **تصمّم واجهة الأستاذ؟** → [`04-DESIGN/Professor-Workspace-UI-Spec.md`](04-DESIGN/Professor-Workspace-UI-Spec.md) ثم [`Professor-Workspace-Prototype-Brief.md`](04-DESIGN/Professor-Workspace-Prototype-Brief.md).
- **تراجع نظام التصميم المقترح لواجهة الأستاذ؟** → [`04-DESIGN/Axiom-Design-System-Proposal.md`](04-DESIGN/Axiom-Design-System-Proposal.md) (مقترح مساند؛ لا يستبدل مواصفة الواجهة ولا يعتمد خيارات التنفيذ).
- **تصمّم نموذج SuperAdmin؟** → [`04-DESIGN/UI-Prototype-Brief.md`](04-DESIGN/UI-Prototype-Brief.md) و[`SuperAdmin-Panel-Spec.md`](04-DESIGN/SuperAdmin-Panel-Spec.md).
- **تصمّم لوحة الإدارة؟** → [`04-DESIGN/SuperAdmin-Panel-Spec.md`](04-DESIGN/SuperAdmin-Panel-Spec.md)، ثم راجع [`ADR-032`](00-CORE/appendices/ADR-032-SuperAdmin-Panel.md) و[`ADR-033`](00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md)
- **تبحث عن مصطلح؟** → [`05-GLOSSARY/Terminology.md`](05-GLOSSARY/Terminology.md)
- **تراجع تغييرات هذه الجولة؟** → [`_meta/MVP-REVIEW-REPORT.md`](_meta/MVP-REVIEW-REPORT.md)

## جدول مصدر الحقيقة

كل معلومة لها **مصدر واحد** — لا تكرار.

| المعلومة | المصدر الرسمي |
|---|---|
| المعمارية الكاملة | `00-CORE/Engineering-Document-v5.md` |
| تسلسل العمليات (تفصيلي) | `00-CORE/appendices/Sequence-Diagrams.md` |
| قائمة ADRs وحالتها | `00-CORE/ADR-INDEX.md` |
| تعلّم تفضيلات الأستاذ | `00-CORE/Engineering-Document-v5.md` §38 |
| تصنيف القدرات (Active / Dormant / Future / Rejected) | `00-CORE/Engineering-Document-v5.md` §28.2 |
| محرك ذكاء الأستاذ | `00-CORE/Engineering-Document-v5.md` §29 |
| خارطة المنتج الأصلية | `03-PRODUCT/MVP-Roadmap.md` (مصدر منتج؛ لا تُستبدل) |
| ملفات التنفيذ الفعلية M0–M14 وTrack SA/PL | `03-PRODUCT/IMPLEMENTATION/README.md` |
| فهرس البطاقات وبصماتها | `03-PRODUCT/IMPLEMENTATION/CARD-MANIFEST.json` (يُعاد توليده من مصادر Markdown النشطة) |
| حالة التنفيذ والأحداث والأدلة | `03-PRODUCT/IMPLEMENTATION/EXECUTION/` |
| قرارات المالك المفتوحة والمغلقة | `_meta/OWNER-DECISIONS.md` |
| قرارات DR-14…DR-20 المعتمدة | `00-CORE/ADR-INDEX.md` وADR-035…ADR-041 |
| اختبارات تعلّم التفضيلات | `02-TESTING/Testing-Strategy.md` §22.11 |
| الإقلاع الأولي | `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` |
| المصطلحات | `05-GLOSSARY/Terminology.md` |
| لوحة SuperAdmin (قرار معماري معتمد وبوابة تنفيذ أمنية) | `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` |
| حدود لوحة SuperAdmin في MVP ودلالات الحساب المالي (قرار مكمّل معتمد) | `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` |
| تجربة الأستاذ ودورة تركيب/إنهاء/تصدير الامتحان | `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` |
| مواصفة واجهة الأستاذ | `04-DESIGN/Professor-Workspace-UI-Spec.md` |
| لوحة SuperAdmin (الشاشات والتجربة ضمن MVP) | `04-DESIGN/SuperAdmin-Panel-Spec.md` |
| حدود MVP ودلالات الإيراد/كلفة AI وضوابط دورة الإيصال | `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` |

## حالة ADR-031

- **الحالة:** `ACCEPTED` (اعتُمد في أكتوبر ٢٠٢٦).
- **المرجع الرسمي:** `00-CORE/Engineering-Document-v5.md` §38.13.
- **النطاق الحالي:** الـMVP يلتقط أدلة التعديل (`Capture Only`)؛ لا استهلاك للتفضيلات في توليد الأسئلة قبل قرار مرحلة لاحقة مستند إلى بيانات حقيقية.
- **البنود المفتوحة:** `00-CORE/Engineering-Document-v5.md` §38.12.

## حالة ADR-032 وADR-033

- **ADR-032:** `ACCEPTED` بتاريخ 2026-10-11، مع بوابة تنفيذ أمنية صريحة. القرار لا يسمح بإضافة استثناء Service Role أو تجاوز RLS.
- **ADR-033:** `ACCEPTED` بتاريخ 2026-10-11، وهو ملزم لنطاق الـMVP ودلالات الأرقام المالية ودورة الإيصال.
- **المرجع:** [`ADR-032`](00-CORE/appendices/ADR-032-SuperAdmin-Panel.md) و[`ADR-033`](00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md).
- **حدود التنفيذ:** مسار القراءة العابر للمؤسسات أصبح مسموحاً فقط وفق سجل ADR-024 المغلق (صلاحيتا Ops منفصلتان، مؤسسة داخلية Singleton، والجداول الثلاثة المحددة). لا يُفتح الدفع الحقيقي في Production قبل حسم قيم ADR-033 §6 ونجاح اختبارات القبول. يسمح الاعتماد ببناء نموذج UX تجريبي أو تنفيذ مسار البيانات ضمن هذه الحدود.

## خطة التنفيذ النشطة

- فهرس التنفيذ المرحلي: [`03-PRODUCT/IMPLEMENTATION/README.md`](03-PRODUCT/IMPLEMENTATION/README.md).
- لا تُحمّل ملفات M0–M14 كلها أو Milestone كاملاً لجلسة بطاقة منفردة؛ استخرج البطاقة المطلوبة فقط عبر `node scripts/axiom-card.mjs extract <CARD_ID> --out .axiom/current-card.md`.
- تحقق من عدم وجود معرفات مكررة أو تسلسل مفقود عبر `node scripts/axiom-card.mjs validate` قبل التحضير.
- المصدر القانوني للقرارات المفتوحة والمغلقة: [`_meta/OWNER-DECISIONS.md`](_meta/OWNER-DECISIONS.md).
- الأرشيف `99-ARCHIVE/` تاريخي فقط ولا يُحمّل تلقائياً.

## قرارات المالك والتنفيذ

- سجل القرارات المفتوحة والمغلقة: [`_meta/OWNER-DECISIONS.md`](_meta/OWNER-DECISIONS.md).
- مصفوفة تتبع قرارات التنفيذ: [`03-PRODUCT/IMPLEMENTATION/TRACEABILITY-AND-DECISIONS.md`](03-PRODUCT/IMPLEMENTATION/TRACEABILITY-AND-DECISIONS.md).
- سجلات النقاش والتغييرات السابقة محفوظة في `99-ARCHIVE/` للرجوع التاريخي فقط؛ لا تُحمّل في جلسات التنفيذ العادية.

## قواعد استخدام هذه الحزمة

القواعد الكاملة موثَّقة في [`_meta/STRUCTURAL-RULES.md`](_meta/STRUCTURAL-RULES.md). فيما يلي ملخص تنفيذي:

1. **`00-CORE` مجمَّد** — لا يُعدَّل أي محتوى معماري إلا بـ ADR جديد.
2. **`99-ARCHIVE` للرجوع التاريخي** — ليس مصدر حقيقة فعّال.
3. **كل معلومة لها مصدر واحد** — لا تكرار بين الملفات.
4. **قبل أي حذف أو استبدال لملف ملاحي:** انقل المحتوى غير الملاحي إلى مكانه الصحيح أولاً، ثم احفظ نسخة احتياطية، ثم نفّذ.

## سلامة الملفات

- بصمات SHA-256 للملفات الأصلية: `_meta/SOURCE-FILES.sha256`.
- النسخ الاحتياطية التاريخية الفريدة محفوظة في `99-ARCHIVE/WORKSPACE-BACKUPS/` ولا تُحمّل تلقائياً.
- سجل التغييرات التاريخي محفوظ في `99-ARCHIVE/STRUCTURAL-CHANGES-history.md`.

## الفجوات المعروفة

ملفات مذكورة في الوثائق الأصلية لكنها غير موجودة في الحزمة الحالية (مثل `Addendum-ADR-013`، `Addendum-Pre-Freeze-Closure`): موثَّقة في [`_meta/KNOWN-GAPS.md`](_meta/KNOWN-GAPS.md).

## حالة ADR-034

- **ADR-034:** `ACCEPTED` بتاريخ 2026-11-12؛ يحكم تجربة الأستاذ، والإنجليزية/العربية، ومراجعة الأسئلة، وExam Builder، والنسخ النهائية غير القابلة للتغيير، وتصدير Student Exam وInstructor Answer Key.
- لا يوسّع ADR-034 نطاق SuperAdmin؛ تبقى حدود ADR-033 P0 ملزمة. ولا يفعّل Team Workspace أو واجهة الطلاب أو محرر القوالب.

## Claude Code execution environment

- Read [`Claude-Code-Operating-Guide.md`](01-OPERATIONS/Claude-Code-Operating-Guide.md) when configuring or troubleshooting Claude Code.
- Shared project instructions are at workspace-root `CLAUDE.md`; rules, Skills, agents, hooks and shared settings are in workspace-root `.claude/`.
- Durable execution state is Git-tracked in `03-PRODUCT/IMPLEMENTATION/EXECUTION/`; Graphify/Obsidian are optional discovery and visualization layers configured in `Graphify-Obsidian-Integration.md`.
- Historical backups under `99-ARCHIVE/WORKSPACE-BACKUPS/` are provenance only and must not be loaded in normal sessions.
