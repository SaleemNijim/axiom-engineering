# سجل التغييرات البنيوية — Axiom

> **تاريخ الإنشاء:** 2026-10-11
> **الغرض:** توثيق كل تغيير بنيوي (نقل، إعادة تسمية، حذف مجلد فارغ، إنشاء ملف ملاحي).
> **القاعدة:** كل تغيير يتطلب إدخالاً هنا.

---

## 2026-10-11 — إعادة تنظيم الهيكلية الأولى

### استثناء مطبَّق
"الخيار 2 المعدَّل": يُسمح بتحديث الملفات الملاحية بشرط نقل أي محتوى معماري داخلها إلى مكانه الصحيح.

### الملفات المنشأة
| الملف | الغرض |
|---|---|
| `00-CORE/ADR-INDEX.md` | فهرس ADRs (نُقل من `01-DECISIONS/INDEX.md` مع إزالة الفقرات الوصفية) |
| `00-CORE/appendices/Sequence-Diagrams.md` | ملحق تسلسل العمليات (نُقل من الجذر) |
| `04-DESIGN/UI-Prototype-Brief.md` | موجز تصميم الواجهة |
| `05-GLOSSARY/Terminology.md` | المصطلحات التنفيذية |
| `_meta/STRUCTURAL-RULES.md` | هذا الملف — قواعد البنية |
| `_meta/KNOWN-GAPS.md` | الفجوات المعروفة |
| `_meta/STRUCTURAL-CHANGES.md` | سجل التغييرات (هذا الملف) |

### الملفات المنقولة
| من | إلى |
|---|---|
| `01-DECISIONS/INDEX.md` | `00-CORE/ADR-INDEX.md` (بعد النقل، قسم "القواعد" و"الفجوات" إلى `_meta/`) |
| `02-OPERATIONS/` | `01-OPERATIONS/` |
| `03-TESTING/` | `02-TESTING/` |
| `04-PRODUCT/` | `03-PRODUCT/` |
| `SOURCE-FILES.sha256` | `_meta/SOURCE-FILES.sha256` |
| `سجل_التعديلات_ADR-031_v2.md` | `99-ARCHIVE/ADR-031-Change-Log.md` |
| `05-PREFERENCE-LEARNING/README.md` | `99-ARCHIVE/Preference-Learning-Pointer.md` |

### الملفات المحذوفة (مجلدات فارغة فقط)
| المجلد | السبب |
|---|---|
| `01-DECISIONS/` | أصبح فارغاً بعد نقل INDEX.md |
| `05-PREFERENCE-LEARNING/` | أصبح فارغاً بعد نقل README.md |

**ملاحظة:** لم يُحذف أي ملف محتوى. كل النقل مُوثَّق.

### النسخ الاحتياطية
| الملف الأصلي | النسخة الاحتياطية |
|---|---|
| `01-DECISIONS/INDEX.md` | `_meta/backups/INDEX.md.original` |
| `05-PREFERENCE-LEARNING/README.md` | `_meta/backups/README-preference.original` |
| `README.md` (الجذر) | `_meta/backups/README.md.original` |
| `SOURCE-FILES.sha256` | `_meta/backups/SOURCE-FILES.original.sha256` |

---

## 2026-10-11 — إضافة ADR-032 (لوحة SuperAdmin) بحالة PROPOSED

### الملفات المنشأة
| الملف | الغرض |
|---|---|
| `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` | القرار المعماري والفجوات والبيانات والأمان وخارطة التنفيذ |
| `04-DESIGN/SuperAdmin-Panel-Spec.md` | مواصفة الشاشات والتجربة |

### الملفات الملاحية المحدَّثة (فئة 2)
`00-CORE/ADR-INDEX.md` (صف ADR-032)، `README.md` (جدول المصدر + قسم الحالة)، `05-GLOSSARY/Terminology.md` (مصطلحات جديدة)، `_meta/KNOWN-GAPS.md` (قسم 4)، `04-DESIGN/UI-Prototype-Brief.md` (إشارة).

### النسخ الاحتياطية
كل ملف محدَّث له نسخة بلاحقة `.before-adr-032` في `_meta/backups/`.

**ملاحظة:** لم يُعدَّل أي ملف مجمَّد (فئة 1) ولا تشغيلي (فئة 3). تحديثاتها المطلوبة مدرجة في ADR-032 §13 وتُطبَّق عند الاعتماد.


---

## 2026-10-11 — مراجعة SuperAdmin وحصرها في MVP

### الملفات المنشأة
| الملف | الغرض |
|---|---|
| `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` | قرار مكمّل مقترح يحدد P0 للـMVP، ودلالات المقاييس المالية، وثوابت دورة الدفع ومصدر كتابة نموذج القراءة |
| `_meta/MVP-REVIEW-REPORT.md` | سجل نتيجة المراجعة، والتغييرات، والنقاط التي بقيت مفتوحة

### الملفات المحدَّثة
| الملف | التحديث |
|---|---|
| `04-DESIGN/SuperAdmin-Panel-Spec.md` | تضييق الواجهة إلى P0، إزالة صافي الربح والأقسام خارج MVP، وتوضيح الحالات المالية/التفاعلية |
| `04-DESIGN/UI-Prototype-Brief.md` | استبدال TODO بموجز Replit واضح يطلب HTML واحدًا تجريبيًا يطابق MVP |
| `00-CORE/ADR-INDEX.md` | إضافة مرجع ADR-033 |
| `README.md` | إضافة مصدر الحقيقة الجديد وشرح أن القرارين ما زالا PROPOSED |
| `05-GLOSSARY/Terminology.md` | تعريف «كلفة AI المسجلة» و«الإيراد بعد كلفة AI المسجلة»، ومنع الخلط مع صافي الربح |
| `_meta/KNOWN-GAPS.md` | تصحيح حالة ADR-032، وتوثيق مرجع Runbook الصحيح والفجوات الجديدة |

### النسخ الاحتياطية
أُنشئت نسخ `*.before-mvp-review` للملفات الملاحية/التصميمية التي عُدّلت في `_meta/backups/`. لم يُعدّل ADR-032 أو الوثيقة الهندسية v5 أو ملفات التشغيل/خارطة الطريق أو الاختبار، التزامًا بقواعد البنية الحالية. لم يُعدّل `SOURCE-FILES.sha256` لأن هذه المراجعة لم تغيّر مسارات الملفات الأصلية التي يغطيها الملف ولم تُعد تنظيمها.

### تصحيح ترميز اسم ملف أرشيف
تمت إعادة تسمية ملف ADR-031 العربي في `99-ARCHIVE/` إلى الاسم Unicode الوارد حرفيًا في `_meta/SOURCE-FILES.sha256`. لم يتغير محتوى الملف أو بصمته، ولم تتغير قائمة البصمات أو قيمها.

### حد النطاق
كل من ADR-032 وADR-033 ما زال `PROPOSED`. التعديلات الحالية وثائق مواصفة ومراجعة؛ لا تعني أن لوحة الإدارة أو الدفع قد نُفّذا.


---

## 2026-10-11 — اعتماد SuperAdmin MVP وتصحيح مرجع v5 بطلب المالك

### حالة القرارات
- سُجّل `ADR-032` على أنه `ACCEPTED`، ثم أُغلق O1 بعد استرجاع ملحق إغلاق ما قبل التجميد والتحقق من ADR-023/024/027. أُبقي التنفيذ مقيداً حرفياً بسجل ADR-024 المغلق، من دون Service Role إضافي أو استثناء ثالث.
- سُجّل `ADR-033` على أنه `ACCEPTED`، وهو المرجع الملزم لنطاق SuperAdmin في الـMVP ودلالات المؤشرات المالية. تبقى قيم §6 شرطًا قبل فتح الدفع الحقيقي في Production.
- حُدّثت حالة مواصفة الواجهة وموجز النموذج إلى `APPROVED FOR MVP PROTOTYPE` فقط؛ لا يعني ذلك اعتماد كود إنتاجي.

### تصحيح مرجع خارطة الطريق
بطلب صريح من المالك، عُدّل رأس `03-PRODUCT/MVP-Roadmap.md` من الإشارة إلى Engineering Document v4.0 إلى المصدر القانوني الحالي `00-CORE/Engineering-Document-v5.md`. حُفظت النسخة السابقة باسم `_meta/backups/MVP-Roadmap.md.before-owner-approval-v5`. هذا تعديل مرجعي محدود؛ لم يُعدّل باقي محتوى خارطة الطريق أو ملفات الاختبار/التشغيل.

### بوابة أمنية لم تُغلق بعد
الوثيقة الهندسية v5 §38.8 تمنع استثناء Service Role ثالثًا وتصرّح بأن نموذج `queue-consumer` القائم هو المسار المسموح. لذلك لا يسمح اعتماد ADR-032 بإنشاء مسار خدمة مرتفعة الصلاحيات جديد أو تجاوز RLS. لا يبدأ تنفيذ القراءة العابرة للمؤسسات حتى مراجعة النص الكامل لـADR-023/024/027 أو ملحق إغلاق ما قبل التجميد وتأكيد اتساق سياسات RLS.

### النسخ الاحتياطية
أُنشئت نسخ `*.before-owner-approval-v5` للملفات التي تغيرت في هذه الجولة قبل التعديل. لم يُغيّر عدد بصمات `SOURCE-FILES.sha256` أو قيمها؛ بقي الملف بيانًا لمصادره الأصلية.


---

## 2026-11-10 — سجل مطابقة نقاش Axiom مع وثائق المصدر

### الملفات المنشأة
| الملف | الغرض |
|---|---|
| `_meta/DISCUSSION-RECONCILIATION-REGISTER.md` | مطابقة كل قرار نقاش مع الوثيقة/الموضع المتأثر، وبيان ما هو Source-backed وما يتطلب DR/ADR وما هو مؤجل |

### الملفات الملاحية المحدَّثة (الفئة 2)
| الملف | التحديث |
|---|---|
| `README.md` | إضافة رابط لسجل المطابقة وشرح أنه سجل تنفيذي لا يحل محل ADR |

### الملفات التنفيذية المحدَّثة خارج DOCS_ROOT
| الملف | التحديث |
|---|---|
| `BUILD-PROMPTS-FINAL.md` | إلزام المنفذ وQA بقراءة سجل المطابقة قبل التنفيذ، وربط M0-P1 به |
| `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md` | ربطه بسجل المطابقة وتضييق بند الثقة العابرة للوكلاء إلى مبدأ provenance والتحقق عند الحدود، مع تأجيل النظام الأوسع |
| `START-HERE-AR.md` | جعل سجل المطابقة خطوة إلزامية قبل M0-P1 |

### الملفات الاحتياطية
- `_meta/backups/README.md.before-discussion-reconciliation-2026-11-10`
- `_meta/backups/STRUCTURAL-CHANGES.md.before-discussion-reconciliation-2026-11-10`

### حدود التعديل
لم يتم تعديل `00-CORE` أو أي ADR مقبول أو `MVP-Roadmap.md` أو `Testing-Strategy.md` أو `Day-0-Bootstrap-Runbook.md` أو `SOURCE-ARCHIVE/`. بقيت DR-14…DR-20 مفتوحة، ولم تتحول تفضيلات النقاش إلى قرارات معمارية معتمدة.


---

## 2026-11-12 — اعتماد تجربة الأستاذ ودورة الامتحان (ADR-034)

### الملفات المنشأة
| الملف | الغرض |
|---|---|
| `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` | قرار معتمد يربط UX بحدود المجال: Draft/Finalized، snapshots، Answer Key، صلاحيات الوصول، وثنائية اللغة |
| `04-DESIGN/Professor-Workspace-UI-Spec.md` | مصدر حقيقة لتجربة الأستاذ من Dashboard حتى التصدير |
| `04-DESIGN/Professor-Workspace-Prototype-Brief.md` | متطلبات نموذج UX ساكن/تفاعلي دون backend |

### الملفات المحدَّثة
| الملف | التحديث |
|---|---|
| `00-CORE/ADR-INDEX.md` | إضافة ADR-034 كقرار مقبول |
| `README.md` | روابط مواصفة الأستاذ وADR-034 |
| `04-DESIGN/SuperAdmin-Panel-Spec.md` | دعم العربية/الإنجليزية وLTR/RTL، وتوضيح أن Hybrid يظل داخل P0 في ADR-033 |
| `04-DESIGN/UI-Prototype-Brief.md` | ربط موجز SuperAdmin بمواصفة الأستاذ المنفصلة |
| `_meta/DISCUSSION-RECONCILIATION-REGISTER.md` | إغلاق DR-21/DR-22 وربطهما بـADR-034، وتسجيل UX outcomes |
| `_meta/STRUCTURAL-CHANGES.md` | هذا السجل |
| `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md` | إضافة قرارات UX المتفق عليها وطريقة تطبيقها في التنفيذ |
| `BUILD-PROMPTS-FINAL.md` | تحديث M3/M4/M6/M7/M8 وبوابات QA لتطبيق المواصفة والقرار |
| `START-HERE-AR.md` | جعل ADR-034 ومواصفة الأستاذ مرجعين إلزاميين قبل تنفيذ واجهة الأستاذ/التصدير |

### نسخ احتياطية
- `_meta/backups/ADR-INDEX.md.before-ADR-034-2026-11-12`
- `_meta/backups/README.md.before-ADR-034-2026-11-12`
- `_meta/backups/SuperAdmin-Panel-Spec.md.before-ADR-034-2026-11-12`
- `_meta/backups/UI-Prototype-Brief.md.before-ADR-034-2026-11-12`
- `_meta/backups/STRUCTURAL-CHANGES.md.before-ADR-034-2026-11-12`

### حدود التعديل
لم تتغير `Engineering-Document-v5.md` أو `MVP-Roadmap.md` أو `Testing-Strategy.md` أو `Day-0-Bootstrap-Runbook.md` أو `Sequence-Diagrams.md` أو `SOURCE-ARCHIVE/`. يضيف ADR-034 قرارًا معماريًا جديدًا يكمّل دورة الامتحان ضمن M8. تبقى DR-14…DR-20 مفتوحة، ولا تتحول مناقشات الرفع/OCR/التغطية/جودة الأدلة/الاستعادة/الحصة إلى قرارات تنفيذية.

### 2026-11-12 — Supplementary UX architecture alignment

- ADR-034 D1/D3 and `Professor-Workspace-UI-Spec.md` now explicitly constrain Recent Activity to existing course/material data and place the searchable, filterable, sortable, server-paginated Materials Library read contract in the existing `courses` module. No activity/event table, new material table, or new bounded context is authorized.
- M4-P5/M4-G were updated to implement/verify the course-scoped read/query contract and materials workspace. M5-P4/M5-G were updated to verify the Style Profile UI in both English LTR and Arabic RTL.
- The 87-prompt serial sequence is unchanged. Category 1 source documents and Category 3 operational documents remain unmodified; ADR-034 remains the governing accepted decision.


### 2026-11-12 — Course-list query contract alignment

- `ADR-034` D1 / architectural consequences: the existing `courses` module owns the professor Dashboard/All Courses read-query contract; use existing records and authorization/RLS, with no dashboard projection or activity store.
- `Professor-Workspace-UI-Spec.md`: records this read boundary.
- `BUILD-PROMPTS-FINAL.md`: M3-P5 implements/uses the public query contract; M3-G verifies search/sorting and tenant authorization; M3 coverage traceability is updated.
- No new table, bounded context, prompt, or milestone is added; the 87-step sequence is preserved. Frozen and operational source documents remain unchanged.
