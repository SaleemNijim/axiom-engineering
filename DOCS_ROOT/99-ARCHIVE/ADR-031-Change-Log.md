# سجل التعديلات — تطبيق قرارات ADR-031 (v2)

حالة القرار: **ACCEPTED** (أكتوبر ٢٠٢٦). المرجع الوحيد لمصدر الحقيقة: `Engineering_Document_v5.md` (النسخة ٥.٠). استُبدلت النصوص المتعارضة مع القرارات فعلياً بتوجيه المالك (لا إلحاق)، وكل تعديل موسوم بـ«(ADR-031 — مُعتمد)» وبجملة المصدر `[المصدر: قرار ADR-031 — البند X]`.

## أولاً: تعديلات القرارات

| # | الملف | الموضع | البند | الإجراء |
| --- | --- | --- | --- | --- |
| 1 | Axiom_Architecture_MVP_Proposal.docx | §4.1 صف Active Preference | 1 | «مؤجّلة إلى V1 (Capture only in MVP)» |
| 2 | Axiom_Architecture_MVP_Proposal.docx | §10 صف Human approval (MVP) | 1 | «مؤجّل إلى V1» |
| 3 | Axiom_Architecture_MVP_Proposal.docx | §10 صف Retrieval لأمثلة الأستاذ (MVP) | 1 | «مؤجّل إلى V1 (ADR-031 البند 1 — Capture only)»؛ لا صف آخر في الجدول يشير إلى الاستهلاك |
| 4 | Axiom_Architecture_MVP_Proposal.docx | §11.1 | 1 | فقرة «قرار نهائي» |
| 5 | Personal_Plan_Scope_Addendum_v2.md | بعد جدول §28.2 | 1 | تعليق «كامنة حتى V1»؛ صف `dormant` لم يتغير إلا وسمه |
| 6 | personal_subscription_mvp_roadmap.md | Out of Scope | 1 | لا تعديل (البند موجود أصلاً) |
| 7 | Engineering_Document_v5.md | §14.4 تحت جدول GeneratedQuestion | 3 | ملاحظة question_versions v1 |
| 8 | Engineering_Document_v5.md | §16.3 | 3 | سطر INSERT question_versions (v1) |
| 9 | personal_subscription_mvp_roadmap.md | M6: قاعدة البيانات / Backend / الاختبارات | 3 | ثلاث إضافات |
| 10 | personal_subscription_mvp_roadmap.md | M7 Backend | 3 | حُذف «إدراج المسودة عند أول تعديل» واستُبدل بأن v1 موجود من M6 |
| 11 | القسم_16_إعادة_التصميم_Sequence_Diagrams.md | §16.4 الشرط المصاحب | 3 | استُبدل «عند أول تعديل» بأن v1 محفوظ عند التوليد |
| 12 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.3 original_version_id | 3 | FK → v1 (يُدرَج في M6) |
| 13 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.4 المسار المتزامن | 3 | استُبدلت جملة الإدراج عند أول تعديل |
| 14 | ملحق_توسيع_خطة_الاختبار_الشاملة.md | §22.11 | 3 | صف «ذرّية الإدراج مع النسخة الأصلية» |
| 15 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.5 | 8 | جملة العتبات UNSPECIFIED |
| 16 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.10 | 8 | «مخرج إضافي» |
| 17 | personal_subscription_mvp_roadmap.md | Track PL / PL-3 | 8 | العتبات من `plans.config.preference_thresholds` |
| 18 | Engineering_Document_v5.md | §28.4 | 8 | `preference_thresholds` بقيم null |
| 19 | ملحق_التشغيل_دليل_الإقلاع_الأولي.md | §32.3 صف plans | 8 | `preference_thresholds` بقيم null |
| 20 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.3 status + §38.5 | 5 | إضافة `disabled` + فقرة التوضيح |
| 21 | Engineering_Document_v5.md | §29.3 | 5 | `getActivePreferences` ترجع `approved` فقط |
| 22 | ملحق_توسيع_خطة_الاختبار_الشاملة.md | §22.11 | 5 | صف «استبعاد disabled من التوليد» |
| 23 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.3 edit_reason | 7 | يُملأ من AI Classification |
| 24 | personal_subscription_mvp_roadmap.md | M7 Frontend | 7 | لا حقل edit_reason |
| 25 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | §38.3 | 9 | حقل `deleted_at` |
| 26 | Engineering_Document_v5.md | §5.1 و§8.5 | 9 | سياسة احتفاظ diff_json |
| 27 | ملحق_توسيع_خطة_الاختبار_الشاملة.md | §22.11 | 9 | صف «Soft delete لـ diff_json» |
| 28 | Engineering_Document_v5.md | §19.1 + نهاية §19 + KPI §12 | 10 | صف التصنيف + فقرة القرار + مؤشر التكلفة |

## ثانياً: التعديلات النهائية (القسم الرابع)

| # | الملف | الإجراء |
| --- | --- | --- |
| 29 | Engineering_Document_v5.md | العنوان ٤.٠ ← ٥.٠ + فقرة المقدمة |
| 30 | Engineering_Document_v5.md | §30.3 صف ADR-031: PROPOSED ← ACCEPTED |
| 31 | Engineering_Document_v5.md | دمج §38 كاملاً في آخر الوثيقة (هذه الوثيقة لا تحتوي §37) |
| 32 | ملحق_تعلم_تفضيلات_الأستاذ_ADR-031.md | وسم ACCEPTED، جدول §38.12 (البنود 1 و3 و5 و7 و8 و9 و10)، §38.13 ← ACCEPTED، وحُذف مقطع «PROPOSED» القديم |
| 33 | جميع الملفات (ما عدا الأرشيف) | «(ADR-031 — مقترح)» ← «(ADR-031 — مُعتمد)» و«PROPOSED» ← «ACCEPTED»؛ العدّ الفعلي: 18 في الهندسية، 5 في Plan Scope، 3 في الإقلاع، 3 في الاختبار، 3 في Sequence، وفي الروadmap 5 وسوم PROPOSED + 3 صيغ أخرى (وليس 8) |
| 34 | personal_subscription_mvp_roadmap.md | تحديث الـHeader إلى Accepted |

## ثالثاً: الأرشفة

| # | الملف | الإجراء |
| --- | --- | --- |
| 35 | Instructor_Intelligence_Engine_Addendum.md | نُقل إلى `archive/`، وأُضيف وسم أرشفة في بدايته: المحتوى مُدمج في §٢٩ من Engineering_Document_v5.0 (المرجع الوحيد). لم تُحدَّث وسومه |

الملف القديم `سجل_التعديلات_ADR-031.md` حالته PROPOSED وحلّ هذا السجل محلّه (لم يُسلَّم).

## رابعاً: البنود المفتوحة المتبقية

1. صفوف §22.11 الثلاثة (ذرّية الإدراج، disabled، Soft delete): كُتبت آلية التنفيذ «اختبار تكاملي (Integration Test)» مع وصفها اعتماداً على نطاق كل صف ومعيار نجاحه، دون وسم معلّق.
2. جميع بنود §38.12 مغلقة أو مؤجلة، والبند 8 `DEFERRED to V1`.
3. لغة إضافات الروadmap: نصوص عربية حرفية داخل ملف إنجليزي بوسم `[ADR-031 — ACCEPTED]`.
4. أُعيدت تسمية الوثيقة الهندسية إلى `Engineering_Document_v5.md`؛ بعض الملفات الأخرى لا تزال تذكر «v4.0» في نصوصها الأصلية.
