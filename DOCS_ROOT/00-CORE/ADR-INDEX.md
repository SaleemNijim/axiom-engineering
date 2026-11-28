| ADR | الحالة/التغطية المتاحة | المرجع ضمن هذه الحزمة |
|---|---|---|
| ADR-001 إلى ADR-012 | سجلات القرار التفصيلية المتاحة ضمن الوثيقة الأم | [`Engineering-Document-v5.md`، القسم 27](Engineering-Document-v5.md) |
| ADR-013 | مذكور ضمن تسلسل الاستخدام وخارطة التنفيذ، لكن ملف القرار المستقل غير موجود ضمن ZIP المرسل | [`Sequence-Diagrams.md`](appendices/Sequence-Diagrams.md) و[`MVP-Roadmap.md`](../03-PRODUCT/MVP-Roadmap.md)؛ يلزم استرجاع سجل ADR الأصلي عند الحاجة |
| ADR-014 | سجل تفصيلي مرفق | [`Day-0-Bootstrap-Runbook.md`، القسم 34](../01-OPERATIONS/Day-0-Bootstrap-Runbook.md) |
| ADR-015 | سجل تفصيلي مرفق | [`Day-0-Bootstrap-Runbook.md`، القسم 34](../01-OPERATIONS/Day-0-Bootstrap-Runbook.md) |
| ADR-016 | سجل تفصيلي مرفق | [`Day-0-Bootstrap-Runbook.md`، القسم 34](../01-OPERATIONS/Day-0-Bootstrap-Runbook.md) |
| ADR-017 إلى ADR-022 | سجلات تفصيلية داخل ملحق خطة الاختبار | [`Testing-Strategy.md`](../02-TESTING/Testing-Strategy.md) |
| ADR-023 إلى ADR-030 | **ACCEPTED / Frozen** ضمن ملحق إغلاق الفجوات الحرجة قبل تجميد المعمارية، والأحكام ذات الصلة مدمجة في v5؛ النسخ التفصيلية تُرجع إلى الملحق المستعاد المحفوظ في `99-ARCHIVE/` | [`Engineering-Document-v5.md`](Engineering-Document-v5.md) والأصل المستعاد في [`99-ARCHIVE/Pre-Freeze-Blocker-Closure-Addendum-Recovered.md`](../99-ARCHIVE/Pre-Freeze-Blocker-Closure-Addendum-Recovered.md) |
| ADR-031 | **ACCEPTED**، أكتوبر 2026. المواصفة الحالية مدمجة في الوثيقة الأم، بما فيها §38.13؛ Capture Only في MVP | [`Engineering-Document-v5.md`، القسم 38](Engineering-Document-v5.md). النسخة المنفصلة وسجل التغيير محفوظان في `99-ARCHIVE/` |
| ADR-032 | **ACCEPTED**، 2026-10-11. قرار لوحة SuperAdmin؛ يُقرأ ضمن حدود ADR-033 وADR-024. مسار القراءة العابر للمؤسسات مسموح فقط ضمن نطاق ADR-024 المغلق؛ لا Service Role إضافي | [`appendices/ADR-032-SuperAdmin-Panel.md`](appendices/ADR-032-SuperAdmin-Panel.md) والتصميم في [`SuperAdmin-Panel-Spec.md`](../04-DESIGN/SuperAdmin-Panel-Spec.md) |
| ADR-033 | **ACCEPTED**، 2026-10-11. قرار ملزم لنطاق P0 في MVP، وتعريف المقاييس المالية، وثوابت دورة الإيصال وكتابة نموذج القراءة؛ الدفع الحقيقي ما زال محجوبًا حتى تثبيت قيم §6 واختبارات القبول | [`appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md`](appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md)؛ يقيّد ADR-032 |
| ADR-034 | **ACCEPTED**، 2026-11-12. تجربة الأستاذ، بنية الواجهة ثنائية اللغة، تركيب الامتحان، لقطات الإنهاء غير القابلة للتغيير، ومخرجا Student Exam / Instructor Answer Key؛ لا يوسع SuperAdmin عن ADR-033 | [`appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`](appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md) و[`04-DESIGN/Professor-Workspace-UI-Spec.md`](../04-DESIGN/Professor-Workspace-UI-Spec.md) |

| ADR-035 | **ACCEPTED**, 2026-11-13. Confirms the existing Type-1 worker Service Role boundary; no new worker/discovery roles or SECURITY DEFINER functions. | [`ADR-035`](appendices/ADR-035-Worker-Security-Boundary.md) |
| ADR-036 | **ACCEPTED**, 2026-11-13. Multipart upload; validate Magic Bytes/limits and scan before any durable storage write. | [`ADR-036`](appendices/ADR-036-Upload-Ingress-and-Scanning.md) |
| ADR-037 | **ACCEPTED**, 2026-11-13. MVP formats PDF/DOCX/PPTX; first vertical slice text PDF; OCR deferred. | [`ADR-037`](appendices/ADR-037-Material-Formats-and-Extraction.md) |
| ADR-038 | **ACCEPTED**, 2026-11-13. Requested-scope coverage gate: 100% pass, 80–99% explicit narrower-scope confirmation, below 80% block. | [`ADR-038`](appendices/ADR-038-Requested-Scope-Coverage-Gate.md) |
| ADR-039 | **ACCEPTED**, 2026-11-13. Typed evidence and verified-PROSE-only generation eligibility in v1. | [`ADR-039`](appendices/ADR-039-Evidence-Quality-and-Eligibility.md) |
| ADR-040 | **ACCEPTED**, 2026-11-13. Per-question partial success, bounded retry and idempotent recovery. | [`ADR-040`](appendices/ADR-040-Generation-Partial-Success-and-Recovery.md) |
| ADR-041 | **ACCEPTED**, 2026-11-13. One quota unit per valid question persisted as `pending_review`; release unused/failed slots. | [`ADR-041`](appendices/ADR-041-Per-Question-Quota-Settlement.md) |
