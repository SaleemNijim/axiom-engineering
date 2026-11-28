# مراجعة هندسية: القسم ١٦ — تسلسل العمليات الأساسية
### إعادة تصميم كاملة بصيغة UML/Mermaid (بدل الرسوم النصية ASCII)

*يُقرأ هذا الملف كبديل كامل للقسم ١٦ بالوثيقة الهندسية (النسخة ٤.٠). كل تسلسل رُوجع أولاً معمارياً مقابل بقية أقسام الوثيقة (٤.٤، ٤.٦، ٤.٧، ٥.٤، ٦.٢، ٦.٤، ٨.١، ٨.٣، ٩.٤، ١٤.٣، ١٧، وADR-007/ADR-008) قبل تحويله لمخطط — لا مجرد ترجمة الأسهم النصية لصيغة UML. أي فجوة معمارية اكتُشفت أثناء المراجعة مذكورة صراحة قبل المخطط المصحَّح، وأثرها على بقية الوثيقة مُلخَّص بالقسم الأخير.*

---

## منهجية المراجعة

لكل تسلسل من الستة الأصليين، طُرح نفس السؤال: **هل هذا التسلسل، كما هو مكتوب، يُطبِّق فعلياً القواعد التي حسمتها بقية الوثيقة؟** تحديداً:

| السؤال المعماري | القسم المرجعي |
| --- | --- |
| هل تُسجَّل حالة المهمة الخلفية بجدول `background_jobs` فعلياً بكل انتقال؟ | ٤.٤ |
| هل تُطبَّق سياسة إعادة المحاولة والتحويل للمزوّد الاحتياطي فعلياً لا وصفاً فقط؟ | ٤.٦، ٦.٢ |
| هل يُتحقَّق من ترويسة Idempotency-Key فعلياً، وأين تُخزَّن نتيجتها؟ | ٤.٧ |
| هل يُطبَّق القفل التفاؤلي (Optimistic Locking) فعلياً عند أي تعديل على `generated_questions`؟ | ٥.٤ |
| هل تمر كل استدعاءات نماذج الذكاء الاصطناعي (شاملة التضمين) عبر AI Provider Gateway فعلياً؟ | ٦.٢، ٤.٣ |
| هل تُفحص الملفات المرفوعة أمنياً (Magic Bytes + فيروسات) ضمن التسلسل نفسه؟ | ٨.٣ |
| هل يوجد تحقق تفويض (RBAC) صريح على مستوى الفعل، لا الاعتماد على RLS وحده؟ | ٨.١ |
| هل يعكس التسلسل المسار الفعلي النشط بمرحلة الـMVP (لا القدرة الكامنة فقط)؟ | ٩.٤، ADR-007 |
| هل تُطبَّق قاعدة عدم القراءة المباشرة عبر حدود الوحدات (Bounded Contexts)؟ | ١٤.٣ |
| هل تنعكس قواعد الأمان بالـWebhooks (توقيع + نافذة زمنية + Idempotency بـpaymentId) فعلياً؟ | ١٧ |

**النتيجة:** أربعة من الستة تسلسلات تحتاج إعادة تصميم حقيقية لا تجميلاً بصرياً فقط — أهمها ١٦.٦ (الدفع)، الذي كان يوثّق مساراً غير نشط أصلاً (بوابة إلكترونية) بينما تجاهل المسار الفعلي المُقرَّر بـ٩.٤/ADR-007 (تحصيل مؤسسي يدوي). التفاصيل أدناه.

### دليل الرموز المستخدم بكل المخططات

| العنصر | المعنى |
| --- | --- |
| 🟦 مربع أزرق (`rect rgb(230,245,255)`) | **حدود Idempotency** — تحقق من مفتاح/معرّف يمنع التنفيذ المزدوج |
| 🟩 مربع أخضر (`rect rgb(230,255,230)`) | **حدود معاملة ذرية (Transaction)** — الكل أو لا شيء |
| 🟧 مربع برتقالي (`rect rgb(255,245,230)`) | **بوابة أمان/تحقق إلزامية** قبل المتابعة |
| `loop` | **منطق إعادة المحاولة (Retry)** |
| `alt / else` | **مسار فشل بديل (Failure Path)** |
| `break` | **إنهاء صريح للتسلسل** (فشل نهائي لا رجعة عنه بهذا الطلب) |
| `Note over` | **إحالة معمارية** لقسم آخر بالوثيقة أو تفسير قرار |

---

## ١٦.١ رفع ملف → التحقق الأمني → المعالجة → بناء الـEmbeddings

### ما الذي كان ناقصاً بالتسلسل الأصلي

1. **لا فحص أمني ظاهر بالتسلسل إطلاقاً** — Magic Bytes وفحص الفيروسات (٨.٣، خطر ٩) موجودان كنص بقسم الأمان لكن التسلسل الفعلي كان يكتب الملف للتخزين مباشرة دون أي بوابة تحقق.
2. **فجوة موثوقية حقيقية بين الكتابة للتخزين والدخول بالطابور**: الترتيب الأصلي (تخزين → إدراج بقاعدة البيانات → enqueue) يترك نافذة: لو نجح إدراج `CourseMaterial` لكن فشل الاتصال بالطابور، يبقى الصف بحالة "uploaded" للأبد بلا أي مهمة تعالجه — لا إعادة محاولة، لا اكتشاف. هذه فجوة لم تُذكر بأي مكان بالوثيقة.
3. **استدعاء التضمين (Embedder) لا يمر عبر AI Provider Gateway** رغم أن ٦.٢ ينص صراحة: "كل استدعاء لنموذج ذكاء اصطناعي بالنظام يمر عبر واجهة موحدة" — والتضمين نموذج ذكاء اصطناعي بالتعريف.
4. **لا تحقق من Hash المحتوى لإعادة استخدام Embeddings قائمة** رغم أن ١٩.١ يذكرها صراحة كاستراتيجية تخفيض تكلفة ("إعادة استخدام Embedding القائم إذا أُعيد رفع نفس الملف").
5. **لا معاملة ذرية واضحة** لحفظ الـEmbeddings مع تحديث حالة الملف.

### إعادة التصميم

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ (Professor)"
    participant FE as "Frontend (Next.js)"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(UploadMaterialUseCase)"
    participant DOM as "Domain Layer<br/>(CourseMaterial Aggregate)"
    participant STG as "Storage (Supabase Storage)"
    participant DB as "Database (Postgres + RLS)"
    participant QUEUE as "Queue (background_jobs)"
    participant WRK as "Background Worker"
    participant AIGW as "AI Provider Gateway"
    participant EXT as "مزوّد التضمين + فحص الفيروسات"
    participant NOTIF as "Notifications"

    Prof->>FE: اختيار ملف ورفعه
    FE->>API: POST /materials (multipart)<br/>Header: Idempotency-Key
    activate API

    rect rgb(255, 245, 230)
        Note over API,EXT: بوابة أمان إلزامية (٨.٣، خطر ٩) — قبل أي تخزين
        API->>API: فحص Magic Bytes (لا الامتداد فقط)
        API->>API: فحص الحجم/عدد الصفحات (≤50MB / ≤300 صفحة — ١٨)
        API->>EXT: فحص فيروسات (ClamAV أو مكافئ)
        alt الملف مرفوض (نوع غير مدعوم / فيروس / تجاوز حجم)
            EXT-->>API: مرفوض
            API-->>FE: 422 Unprocessable Entity
            FE-->>Prof: رسالة رفض صريحة
        end
    end

    API->>APP: handle(UploadMaterialCommand)
    APP->>DOM: create(courseId, fileMeta)
    DOM-->>APP: CourseMaterial(status=validating)

    rect rgb(230, 245, 255)
        Note over APP,QUEUE: حدود Idempotency (٤.٧) + معاملة ذرية للإدراج والجدولة معاً
        APP->>DB: SELECT idempotency_keys WHERE key=?
        alt مفتاح مكرر خلال 24 ساعة
            DB-->>APP: نتيجة محفوظة سابقاً
            APP-->>API: إعادة نفس materialId دون تنفيذ جديد
        else طلب جديد
            APP->>STG: حفظ الملف الخام
            STG-->>APP: fileRef
            APP->>DB: BEGIN TRANSACTION
            APP->>DB: INSERT CourseMaterial(status=uploaded)
            APP->>DB: INSERT idempotency_keys(key, response)
            APP->>DB: INSERT OutboxEvent(ProcessMaterial, materialId)
            APP->>DB: COMMIT
            Note right of DB: نمط Outbox — يضمن عدم فقدان المهمة<br/>لو فشل الاتصال بالطابور لحظياً (Relay دوري عبر pg_cron، اتساقاً مع ٤.٤)
            DB-->>QUEUE: Relay ينشر المهمة بأمان (At-Least-Once)
        end
    end

    API-->>FE: 202 Accepted + materialId
    deactivate API
    FE-->>Prof: تأكيد الاستلام، جاري المعالجة

    QUEUE->>WRK: تسليم مهمة ProcessMaterial(materialId)
    activate WRK
    WRK->>DB: UPDATE background_jobs(status=running)
    WRK->>STG: تحميل الملف
    WRK->>WRK: حساب Content Hash

    WRK->>DB: SELECT embeddings WHERE content_hash=?
    alt محتوى مكرر (نفس Hash — ١٩.١)
        DB-->>WRK: فهرس قائم فعلاً
        WRK->>DB: ربط CourseMaterial بالفهرس القائم، status=ready
    else محتوى جديد
        WRK->>WRK: Extractor: استخراج النص
        WRK->>WRK: Chunker: تجزئة دلالية + حفظ رقم الصفحة

        loop حتى 3 محاولات، فاصل زمني متصاعد (٤.٤)
            WRK->>AIGW: Embed(chunks)
            AIGW->>EXT: استدعاء نموذج التضمين
            EXT-->>AIGW: متجهات أو خطأ
            AIGW-->>WRK: نتيجة أو خطأ
        end

        alt نجح التضمين خلال المحاولات
            Note over WRK: استخدام آخر نتيجة ناجحة
            rect rgb(230, 255, 230)
                Note over WRK,DB: معاملة ذرية واحدة
                WRK->>DB: BEGIN TRANSACTION
                WRK->>DB: INSERT Embeddings[] (مع embedding_model_version — ٦.٦)
                WRK->>DB: UPDATE CourseMaterial(status=ready)
                WRK->>DB: UPDATE background_jobs(status=succeeded)
                WRK->>DB: COMMIT
            end
            WRK->>QUEUE: publish(MaterialProcessed)<br/>[Idempotency: materialId + content_hash]
            QUEUE->>NOTIF: إشعار الأستاذ بجاهزية الملف
        else فشلت كل المحاولات الثلاث
            break توقف — فشل نهائي لهذا الملف
                WRK->>DB: UPDATE CourseMaterial(status=failed)
                WRK->>DB: UPDATE background_jobs(status=failed)
                WRK->>NOTIF: إشعار الأستاذ لإعادة الرفع (١٧)
            end
        end
    end
    deactivate WRK
```

---

## ١٦.٢ إنشاء بصمة الأسلوب (Style Fingerprint)

### ما الذي كان ناقصاً

1. لا تسجيل بجدول `background_jobs` رغم أن ٤.٤ ينص أن **كل** مهمة خلفية تُسجَّل بحالتها.
2. `Worker` يقرأ نماذج الامتحانات من `DB` مباشرة ثم يمررها لـ`Engine` — هذا يخالف قاعدة ١٤.٣ الصريحة ("لا تكتب أي وحدة مباشرة إلى جداول وحدة أخرى... أي تفاعل يمر عبر حدث أو عقد واجهة صريح"). القراءة يجب أن تتم عبر واجهة معرَّفة من Course Management، لا استعلام SQL مباشر من داخل منطق Worker/Engine.
3. لا Retry/Failover فعلي مرسوم لاستدعاء Claude — النص يقول "AI Gateway" لكن آلية التحويل للمزوّد الاحتياطي (٦.٢) غير موجودة بالتسلسل.
4. لا خطوة تحقق Zod/Schema (٦.٣) قبل الحفظ — أي مخرج غير مطابق بنيوياً كان سيُحفَظ كما هو.
5. لا Idempotency-Key رغم أن هذا الطلب يُكلِّف استدعاء Claude Sonnet 5 فعلياً (٦.١) — نقرة مزدوجة تعني استدعاءً مزدوجاً بلا داعٍ.

### إعادة التصميم

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ"
    participant FE as "Frontend"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(BuildStyleProfileUseCase)"
    participant DB as "Database"
    participant QUEUE as "Queue"
    participant WRK as "Background Worker"
    participant ENGINE as "Instructor Intelligence Engine<br/>(Domain — سياق محدود، ٢٩)"
    participant COURSE as "Course Management<br/>(واجهة قراءة معرَّفة — ١٤.٣)"
    participant AIGW as "AI Provider Gateway"
    participant EXT as "Claude API (أساسي)"
    participant EXT2 as "مزوّد احتياطي"
    participant NOTIF as "Notifications"

    Prof->>FE: طلب بناء بصمة الأسلوب
    FE->>API: POST /style-profiles<br/>Header: Idempotency-Key
    activate API

    rect rgb(230, 245, 255)
        Note over API,QUEUE: حدود Idempotency (٤.٧)
        API->>DB: SELECT idempotency_keys WHERE key=?
        alt مفتاح مكرر خلال 24 ساعة
            DB-->>API: نتيجة/jobId سابق
            API-->>FE: إعادة نفس jobId
        else طلب جديد
            API->>DB: INSERT background_jobs(type=BuildStyleProfile, status=queued)
            API->>DB: INSERT idempotency_keys(key)
            API->>QUEUE: enqueue(BuildStyleProfile, courseId)
        end
    end
    API-->>FE: 202 Accepted + jobId
    deactivate API

    QUEUE->>WRK: تسليم المهمة
    activate WRK
    WRK->>DB: UPDATE background_jobs(status=running)
    WRK->>ENGINE: buildStyleProfile(courseId)
    activate ENGINE

    ENGINE->>COURSE: getPastExamSamples(courseId)
    Note right of COURSE: عبر واجهة قراءة معرَّفة، لا استعلام جدول مباشر (١٤.٣)
    COURSE-->>ENGINE: نماذج الامتحانات السابقة

    loop حتى محاولتين قبل التحويل (٤.٦)
        ENGINE->>AIGW: analyzeStyle(samples, promptVersion)
        AIGW->>EXT: استدعاء Claude Sonnet 5
        EXT-->>AIGW: نتيجة أو خطأ/Timeout
    end

    alt نجح المزوّد الأساسي
        AIGW-->>ENGINE: تحليل الأسلوب (JSON)
    else فشل المزوّد الأساسي بعد المحاولتين
        AIGW->>EXT2: Failover تلقائي (٦.٢)
        alt نجح المزوّد الاحتياطي
            EXT2-->>AIGW: تحليل الأسلوب (JSON)
            AIGW-->>ENGINE: النتيجة
        else فشل المزوّدين معاً
            break توقف — فشل نهائي (مهمة نادرة تستحق تدخلاً بشرياً — ١٧)
                AIGW-->>ENGINE: فشل نهائي
                ENGINE->>DB: UPDATE background_jobs(status=failed)
                ENGINE->>NOTIF: تنبيه تشغيلي + إشعار الأستاذ يدوياً
            end
        end
    end

    ENGINE->>ENGINE: Zod Schema Validation (٦.٣)
    alt فشل التحقق البنيوي من JSON
        ENGINE->>DB: UPDATE background_jobs(status=failed, reason=schema_invalid)
        ENGINE->>NOTIF: تنبيه تشغيلي
    else مخرج صالح
        rect rgb(230, 255, 230)
            Note over ENGINE,DB: معاملة ذرية + Versioning (نسخة جديدة لا استبدال — ١٤.٤)
            ENGINE->>DB: BEGIN TRANSACTION
            ENGINE->>DB: INSERT style_profiles(courseId, version=n+1)
            ENGINE->>DB: UPDATE background_jobs(status=succeeded)
            ENGINE->>DB: COMMIT
        end
        ENGINE->>QUEUE: publish(StyleProfileBuilt)<br/>[Idempotency: courseId + profileVersion]
        QUEUE->>NOTIF: إشعار الأستاذ بجاهزية بصمة الأسلوب
    end
    deactivate ENGINE
    deactivate WRK
```

---

## ١٦.٣ توليد امتحان (المسار الأكثر حساسية بالوثيقة)

### ما الذي كان ناقصاً — وهذا الأهم

1. **فحص حد الاستخدام (UsageLimit) يحدث بواجهة API، لكن الخصم الفعلي لا يحدث إلا بعد اكتمال المهمة بالكامل بـ`Worker`** (انظر جدول الأحداث بـ١٧: خصم UsageLimit مرتبط بـ`ExamGenerationCompleted` لا بلحظة الطلب). ADR-008 يفترض أن أثر هذا السباق محدود بـ"طلب توليد واحد إضافي" — لكن هذا غير دقيق: بما أن الخصم يحدث فقط عند **الاكتمال** (وقد يستغرق حتى 30 ثانية — ١٨)، فإن أي عدد من الطلبات المتزامنة المُقدَّمة خلال هذه النافذة الزمنية تجتاز الفحص جميعها لأن لا شيء خُصم بعد — الأثر غير محدود بـ"واحد فقط" كما افترض ADR-008 الأصلي.
   **الإصلاح:** نمط "حجز ثم تثبيت" (Reserve-then-Confirm) عبر عبارة SQL ذرية واحدة (`UPDATE ... WHERE used + reserved < limit`) — يغلق الثغرة كاملة بكلفة هندسية شبه معدومة (لا يحتاج قفلاً موزَّعاً). هذا يُضيِّق افتراض ADR-008 الأصلي (راجع "الأثر على الوثيقة" أدناه).
2. لا Idempotency-Key رغم أن هذا الطلب "يخصم رصيداً" بالتعريف الحرفي لـ٤.٧.
3. الفشل الجزئي لسؤال واحد ضمن الدفعة (٤.٦) موصوف نصياً لكن غير مرسوم كتفرّع فعلي.
4. تصنيف "بحاجة مراجعة يدوية دقيقة" عند فشل مطابقة الاستشهاد (٦.٤) لم يكن ظاهراً كتفرّع بالتسلسل الأصلي.
5. لا معاملة ذرية تربط حفظ الأسئلة بتثبيت الحجز.

### إعادة التصميم

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ"
    participant FE as "Frontend"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(GenerateExamUseCase)"
    participant DB as "Database"
    participant QUEUE as "Queue"
    participant WRK as "Background Worker"
    participant RET as "Retriever (بحث هجين)"
    participant ENGINE as "Instructor Intelligence Engine"
    participant AIGW as "AI Provider Gateway"
    participant EXT as "Claude API (أساسي)"
    participant EXT2 as "مزوّد احتياطي"
    participant NOTIF as "Notifications"

    Prof->>FE: طلب توليد (فصل ١، ٣ مقالي + ٥ اختيار من متعدد)
    FE->>API: POST /exams/generate<br/>Header: Idempotency-Key
    activate API

    rect rgb(230, 245, 255)
        Note over API,DB: Idempotency + حجز ذري لحصة الاستخدام<br/>(يُضيِّق خطر السباق الموصوف بـADR-008)
        API->>DB: SELECT idempotency_keys WHERE key=?
        alt مفتاح مكرر
            DB-->>API: نتيجة/jobId سابق
            API-->>FE: إعادة نفس jobId
        else طلب جديد
            API->>DB: UPDATE usage_limits<br/>SET reserved = reserved + 1<br/>WHERE used + reserved < limit<br/>(عبارة ذرية واحدة — لا Race)
            alt الحد مستنفَد فعلياً (شاملاً الحجوزات المعلَّقة)
                DB-->>API: 0 صفوف مُحدَّثة
                API-->>FE: 429 تجاوز حد الباقة
            else حجز ناجح
                API->>DB: INSERT background_jobs(status=queued)
                API->>DB: INSERT idempotency_keys(key)
                API->>QUEUE: enqueue(GenerateExam, params)
            end
        end
    end
    API-->>FE: 202 Accepted + jobId
    deactivate API

    QUEUE->>WRK: تسليم المهمة
    activate WRK
    WRK->>DB: UPDATE background_jobs(status=running)
    WRK->>RET: استرجاع المقاطع (ضمن الفصل/الصفحات المطلوبة تحديداً)
    RET-->>WRK: مقاطع مرشَّحة
    WRK->>ENGINE: getStyleProfile(courseId)
    ENGINE-->>WRK: بصمة الأسلوب الحالية
    WRK->>WRK: PromptBuilder: دمج المقاطع + الأسلوب + المواصفات

    loop حتى محاولتين قبل التحويل (٤.٦)
        WRK->>AIGW: generate(prompt, promptVersion)
        AIGW->>EXT: استدعاء Claude Sonnet/Haiku
        EXT-->>AIGW: نتيجة أو خطأ/Timeout
    end

    alt نجح المزوّد الأساسي
        AIGW-->>WRK: أسئلة JSON + استشهاد لكل سؤال
    else فشل المزوّد الأساسي بعد محاولتين
        AIGW->>EXT2: Failover تلقائي
        alt نجح المزوّد الاحتياطي
            EXT2-->>AIGW: أسئلة JSON
            AIGW-->>WRK: النتيجة
        else فشل المزوّدين معاً
            break توقف — فشل نهائي، تحرير الحجز
                AIGW-->>WRK: فشل نهائي
                WRK->>DB: UPDATE usage_limits SET reserved = reserved - 1<br/>(تحرير الحجز — لا خصم فعلي)
                WRK->>DB: UPDATE background_jobs(status=failed)
                WRK->>NOTIF: إشعار الأستاذ بفشل التوليد + خيار إعادة المحاولة
            end
        end
    end

    loop لكل سؤال بالدفعة (فشل سؤال واحد لا يُفشل الدفعة — ٤.٦)
        WRK->>ENGINE: scoreCitationConfidence(question, chunk)
        ENGINE-->>WRK: درجة الثقة
        WRK->>ENGINE: suggestDifficulty(questionDraft)
        ENGINE-->>WRK: مستوى الصعوبة المقترح
        alt الاستشهاد لا يطابق المصدر فعلياً
            WRK->>WRK: تصنيف "بحاجة مراجعة يدوية دقيقة" (٦.٤) — لا رفض تلقائي
        end
        alt فشل بنيوي بمخطط JSON لسؤال واحد
            WRK->>WRK: استبعاد هذا السؤال فقط من الدفعة
        end
    end

    rect rgb(230, 255, 230)
        Note over WRK,DB: معاملة ذرية واحدة — تثبيت الحجز + الحفظ معاً
        WRK->>DB: BEGIN TRANSACTION
        WRK->>DB: INSERT generated_questions[] (status=pending_review)
        WRK->>DB: INSERT AIUsage + INSERT PromptHistory
        WRK->>DB: UPDATE usage_limits SET used = used + 1, reserved = reserved - 1
        WRK->>DB: UPDATE background_jobs(status=succeeded)
        WRK->>DB: COMMIT
    end

    WRK->>QUEUE: publish(ExamGenerationCompleted) [Idempotency: jobId]
    QUEUE->>NOTIF: إشعار الأستاذ بجاهزية الأسئلة للمراجعة<br/>(يتضمن عدد الأسئلة الناجحة/المستبعدة)
    deactivate WRK
```

---

## ١٦.٤ تعديل سؤال واعتماده

### ما الذي كان ناقصاً

1. **القفل التفاؤلي (Optimistic Locking) غير مطبَّق فعلياً** رغم أن ٥.٤ يخصص فقرة كاملة له، وعمود `version` موجود بالجدول منذ اليوم الأول تحديداً لهذا الغرض. التسلسل الأصلي كان يحفظ التعديل والاعتماد دون أي تحقق من رقم الإصدار — أي أن الحماية الموصوفة نصياً لم تكن مطبَّقة عملياً بأي تسلسل موثَّق.
2. لا تحقق تفويض (RBAC) صريح — الاعتماد كلياً على RLS يغطي عزل المستأجرين لا يغطي "هل هذا المستخدم تحديداً مخوَّل بمراجعة هذا السؤال" (٨.١).
3. لا تحقق من صلاحية انتقال الحالة (مثال: اعتماد سؤال مؤرشَف مسبقاً) — دورة الحياة موصوفة بـ١٤.٤ لكن غير مُفعَّلة بالتسلسل.

### إعادة التصميم

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ"
    participant FE as "Frontend"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(ReviewQuestionUseCase)"
    participant DOM as "Domain Layer<br/>(GeneratedQuestion Aggregate)"
    participant DB as "Database"
    participant QUEUE as "Event Bus"
    participant ANALYTICS as "Analytics"
    participant ENGINE as "Instructor Intelligence Engine<br/>(حلقة التغذية الراجعة — ٦.٥)"

    Prof->>FE: فتح سؤال للمراجعة (يحمل version الحالي بالواجهة)
    FE->>API: PATCH /questions/{id}<br/>Body: {text, options, expectedVersion}
    activate API
    API->>API: تحقق RBAC — هل الأستاذ مالك المساق/له صلاحية مراجعة؟ (٨.١)
    alt غير مخوَّل
        API-->>FE: 403 Forbidden
    else مخوَّل
        API->>APP: handle(EditQuestionCommand)
        APP->>DB: SELECT generated_questions WHERE id=?
        DB-->>APP: current(status, version)
        APP->>DOM: applyEdit(current, newText, expectedVersion)
        alt expectedVersion ≠ current.version (تحرير متزامن من مستخدم آخر — ٥.٤)
            DOM-->>APP: Conflict
            APP-->>API: 409 Conflict
            API-->>FE: "عُدِّل هذا السؤال من مستخدم آخر، يرجى التحديث"
        else الحالة الحالية لا تسمح بالتعديل (مثال: مؤرشفة — ١٤.٤)
            DOM-->>APP: InvalidStateTransition
            APP-->>API: 409 Conflict
            API-->>FE: رسالة حالة غير صالحة
        else تعديل صالح
            rect rgb(230, 255, 230)
                Note over APP,DB: معاملة ذرية — تحديث السؤال + سجل الإصدار معاً
                APP->>DB: BEGIN TRANSACTION
                APP->>DB: UPDATE generated_questions SET text=?, version=version+1, status='modified'
                APP->>DB: INSERT question_versions (نسخة تاريخية، لا استبدال — ١٤.٤)
                APP->>DB: INSERT edit_observations (analysis_status=pending)<br/>+ INSERT outbox_events(QuestionEdited) [ADR-031 — مُعتمد، ٣٨.٤]
                APP->>DB: COMMIT
            end
            APP-->>API: OK(newVersion)
            API-->>FE: 200 OK + newVersion
        end
    end
    deactivate API

    Prof->>FE: اعتماد السؤال
    FE->>API: POST /questions/{id}/approve<br/>Body: {expectedVersion}
    activate API
    API->>API: تحقق RBAC
    API->>APP: handle(ApproveQuestionCommand)
    APP->>DB: SELECT generated_questions WHERE id=?
    DB-->>APP: current(status, version)
    APP->>DOM: approve(current, expectedVersion)
    alt نسخة قديمة أو حالة غير قابلة للاعتماد
        DOM-->>APP: Conflict
        APP-->>API: 409 Conflict
        API-->>FE: رسالة تعارض صريحة
    else اعتماد صالح
        DOM-->>APP: OK
        APP->>DB: UPDATE generated_questions SET status='approved', version=version+1
        APP->>QUEUE: publish(QuestionApproved)<br/>[Idempotency: questionId + decision + timestamp]
        API-->>FE: 200 OK
        deactivate API
        QUEUE->>ANALYTICS: تحديث نموذج القراءة (نسبة القبول/التعديل — ٢٤)
        QUEUE->>ENGINE: تسجيل القرار لحلقة التغذية الراجعة (٦.٥)<br/>يغذي predictDifficulty المستقبلية (٢٩.٣)
    end
```

**تحديث (ADR-031 — مُعتمد):** عند التعديل تُنشأ ملاحظة التعديل (`edit_observations`, حالة `pending`) وصف `outbox_events(QuestionEdited)` **داخل المعاملة الذرية نفسها** مع `question_versions`، فلا تُفقد بيانات التعلم ولا يُستدعى أي ذكاء اصطناعي في مسار المراجعة. التحليل (الفرق الحتمي ثم التصنيف عبر AI Provider Gateway) يجري لاحقاً في Worker؛ فشله لا يمنع الاعتماد (٣٨.٤). شرط مصاحب: المسودة الأصلية محفوظة مسبقاً كصف `question_versions` v1 عند توليد السؤال (ADR-031 — مُعتمد)، فيتوفر زوج Before/After دون إدراج إضافي في معاملة المراجعة. [المصدر: قرار ADR-031 — البند 3] التسلسل أعلاه بقي كما هو فيما عدا هذه الخطوة.

---

## ١٦.٥ تصدير الامتحان

### ما الذي كان ناقصاً

القاعدة التي كان يفرضها المخطط الأصلي ("لا تصدير إن وُجد سؤال غير مُراجَع") صحيحة، لكنها كانت مذكورة كخطوة تحقق عامة بواجهة API لا كقاعدة نطاق فعلية بمستوى الكيان (Domain Invariant) — الفرق مهم لأنه يحدد أين تُختبر هذه القاعدة (اختبار وحدة على الـAggregate لا اختبار تكامل فقط). كذلك لا يوجد مسار فشل لبناء الملف نفسه (قالب تصدير معطوب)، ولا توضيح صريح لماذا Idempotency-Key غير مطلوبة هنا (وهذا مطلوب توضيحه صراحة لا افتراضه ضمناً).

### إعادة التصميم

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ"
    participant FE as "Frontend"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(ExportExamUseCase)"
    participant DOM as "Domain Layer<br/>(Exam Aggregate)"
    participant DB as "Database"
    participant EXPORT as "Export Service"
    participant STG as "Storage"

    Prof->>FE: طلب تصدير (Word/PDF)
    FE->>API: POST /exams/{id}/export
    activate API
    API->>API: تحقق RBAC — ملكية المساق/الامتحان (٨.١)
    alt غير مخوَّل
        API-->>FE: 403 Forbidden
    else مخوَّل
        API->>APP: handle(ExportExamCommand)
        APP->>DB: SELECT questions WHERE examId=?
        DB-->>APP: قائمة الأسئلة بحالاتها
        APP->>DOM: assertAllApproved(questions)
        alt يوجد سؤال بحالة غير approved (قاعدة نطاق الكيان — ١٤.٤)
            DOM-->>APP: انتهاك — رفض
            APP-->>API: 409
            API-->>FE: رفض التصدير + قائمة الأسئلة المعلَّقة
        else كل الأسئلة معتمدة
            DOM-->>APP: OK
            APP->>EXPORT: build(examId, format)
            alt فشل بناء الملف (قالب معطوب/خطأ تنسيق)
                EXPORT-->>APP: خطأ
                APP->>APP: إعادة محاولة تلقائية واحدة
                alt فشل ثانٍ
                    APP-->>API: 500
                    API-->>FE: فشل التصدير، حاول لاحقاً
                end
            else نجاح
                EXPORT->>STG: حفظ الملف المُصدَّر مؤقتاً
                STG-->>EXPORT: fileRef
                EXPORT-->>APP: fileRef
                APP->>APP: توليد رابط تحميل موقّع (صلاحية ساعة واحدة)
                APP-->>API: signedUrl
                API-->>FE: 200 OK + رابط تحميل
            end
        end
    end
    deactivate API

    Note over STG: لا Idempotency-Key هنا عمداً — عملية قراءة/إنتاج بلا أثر جانبي مالي<br/>أو استهلاك رصيد (٤.٧ لا تنطبق)؛ إعادة الطلب تنتج رابطاً جديداً بأمان
```

---

## ١٦.٦ الاشتراك والدفع — الفجوة الأهم بالمراجعة

### المشكلة الجوهرية

المخطط الأصلي (بالنسختين ٣ و٤) يوثّق **مساراً واحداً فقط: بوابة الدفع الإلكترونية**. لكن §٩.٤ وADR-007 يحسمان صراحة أن هذا المسار **كامن (Dormant)** بمرحلة الـMVP — المسار **النشط فعلياً** لأول 10–20 عميل هو **تحصيل مؤسسي يدوي** (فاتورة/تحويل بنكي) بلا أي بوابة إلكترونية إطلاقاً. بعبارة أخرى: القسم ١٦ الأصلي لم يوثّق أبداً المسار الذي سيُستخدم فعلياً عند الإطلاق — وهذا تعارض مباشر بين قسمين بنفس الوثيقة (٩.٤ مقابل ١٦.٦).

**الإصلاح:** تقسيم ١٦.٦ لمخططين مستقلين:
- **١٦.٦أ** — بوابة الدفع الإلكترونية (Adapter جاهز كودياً، لكنه **كامن** تشغيلياً).
- **١٦.٦ب** — التحصيل المؤسسي اليدوي (**المسار النشط الفعلي** بالـMVP).

كذلك أُضيفت للمخطط الإلكتروني ثلاث قواعد أمان كانت موصوفة نصياً بـ١٧ لكن غائبة عن التسلسل: (١) التحقق من نافذة التسامح الزمنية (5 دقائق) لمنع Replay Attack، (٢) التحقق من Idempotency عبر `paymentId` كمصدر الحقيقة الوحيد، (٣) مسار فشل الدفع (`PaymentFailed`) الذي كان غائباً كلياً.

### ١٦.٦أ — بوابة الدفع الإلكترونية (كامنة تشغيلياً — ADR-007)

```mermaid
sequenceDiagram
    autonumber
    actor Prof as "الأستاذ"
    participant FE as "Frontend"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(SubscribeUseCase)"
    participant DOM as "Domain Layer<br/>(Subscription Aggregate)"
    participant DB as "Database"
    participant ADAPTER as "PaymentProvider Adapter (٩.٣)"
    participant EXT as "مزوّد الدفع الإلكتروني"
    participant QUEUE as "Event Bus"
    participant NOTIF as "Notifications"
    participant BILLING as "UsageLimits"

    Note over API,EXT: مسار كامن تشغيلياً بمرحلة MVP (٢٨.٢) — الكود جاهز، غير مُفعَّل فعلياً.<br/>المسار النشط هو ١٦.٦ب أدناه.

    Prof->>FE: اختيار باقة اشتراك
    FE->>API: POST /subscriptions {planCode}<br/>Header: Idempotency-Key
    activate API
    API->>DB: SELECT idempotency_keys WHERE key=?
    alt مفتاح مكرر
        DB-->>API: نتيجة سابقة
        API-->>FE: إعادة نفس الجلسة
    else طلب جديد
        API->>APP: handle(CreateSubscriptionCommand)
        APP->>DOM: initiate(orgId, plan)
        DOM-->>APP: Subscription(status='trial'→'pending_payment')
        APP->>DB: INSERT Subscription + INSERT idempotency_keys
        APP->>ADAPTER: createPaymentSession(orgId, plan)
        ADAPTER->>EXT: إنشاء جلسة دفع
        EXT-->>ADAPTER: sessionUrl
        ADAPTER-->>APP: sessionUrl
        APP-->>API: sessionUrl
        API-->>FE: 200 OK + رابط الدفع
    end
    deactivate API

    Prof->>EXT: إتمام الدفع خارج النظام

    EXT->>API: Webhook: PaymentSucceeded | PaymentFailed
    activate API
    rect rgb(255, 245, 230)
        Note over API,DB: بوابة أمان الـWebhook (١٧) — إلزامية قبل أي معالجة
        API->>API: التحقق من توقيع HMAC
        alt توقيع غير صالح
            API-->>EXT: 401 مرفوض
        end
        API->>API: التحقق من الطابع الزمني ضمن نافذة تسامح 5 دقائق (منع Replay Attack)
        alt تجاوز النافذة الزمنية
            API-->>EXT: 400 مرفوض (Replay محتمل)
        end
        API->>DB: SELECT payments WHERE paymentId=? (Idempotency — paymentId مصدر الحقيقة الوحيد)
        alt paymentId مُعالَج مسبقاً
            DB-->>API: نتيجة سابقة
            API-->>EXT: 200 OK (بلا معالجة مكررة)
        end
    end

    alt PaymentSucceeded
        API->>DOM: activate(currentSubscriptionState)
        alt انتقال حالة غير صالح (مثال: اشتراك مُلغى مسبقاً)
            DOM-->>API: رفض
            API->>NOTIF: تنبيه تشغيلي — تعارض حالة يتطلب مراجعة يدوية
        else انتقال صالح
            DOM-->>API: Subscription(status='active')
            rect rgb(230, 255, 230)
                Note over API,DB: معاملة ذرية
                API->>DB: BEGIN TRANSACTION
                API->>DB: UPDATE Subscription(status='active')
                API->>DB: INSERT Payment(paymentId, amount, status='succeeded')
                API->>DB: COMMIT
            end
            API->>QUEUE: publish(SubscriptionActivated, PaymentSucceeded)
            API-->>EXT: 200 OK
            QUEUE->>NOTIF: إيصال دفع للأستاذ
            QUEUE->>BILLING: تفعيل حدود الباقة الجديدة
        end
    else PaymentFailed
        API->>DB: UPDATE Subscription(status='past_due') + INSERT Payment(status='failed')
        API->>NOTIF: إشعار فشل الدفع للأستاذ
        API-->>EXT: 200 OK
        Note over API,DB: أي دفعة معلَّقة > 24 ساعة → تسوية يدوية إلزامية (١٧)
    end
    deactivate API
```

### ١٦.٦ب — التحصيل المؤسسي اليدوي (المسار النشط فعلياً بمرحلة MVP — ٩.٤/ADR-007)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "مدير القسم الأكاديمي"
    actor Ops as "فريق العمليات (بشري)"
    participant FE as "لوحة إدارة داخلية"
    participant API as "API Layer"
    participant APP as "Application Layer<br/>(ManualBillingUseCase)"
    participant DOM as "Domain Layer<br/>(Subscription Aggregate)"
    participant DB as "Database"
    participant NOTIF as "Notifications"
    participant BILLING as "UsageLimits"

    Note over Admin,BILLING: المسار الفعلي النشط بمرحلة الـMVP (٩.٤، ADR-007) — لا بوابة إلكترونية

    Ops->>FE: إنشاء اشتراك يدوياً بعد الاتفاق التجاري
    FE->>API: POST /admin/subscriptions {orgId, planCode, invoiceRef}
    activate API
    API->>API: تحقق صلاحية فريق العمليات (دور Admin داخلي فقط — ٨.١)
    API->>APP: handle(CreateManualSubscriptionCommand)
    APP->>DOM: initiate(orgId, plan, source='manual_invoice')
    DOM-->>APP: Subscription(status='pending_payment')
    APP->>DB: INSERT Subscription
    APP->>DB: INSERT Payment(status='invoiced', invoiceRef, amount)
    API-->>FE: 201 Created
    deactivate API

    Note over Admin: تحويل بنكي أو شيك مؤسسي — خارج النظام تماماً

    Ops->>FE: تأكيد استلام التحويل يدوياً (بعد مطابقة كشف الحساب)
    FE->>API: PATCH /admin/payments/{id} {status='confirmed'}
    activate API
    API->>API: تحقق صلاحية فريق العمليات
    API->>APP: handle(ConfirmManualPaymentCommand)
    APP->>DOM: activate(currentSubscriptionState)
    alt حالة غير صالحة للتفعيل
        DOM-->>APP: رفض
        APP-->>API: 409
        API-->>FE: تعارض حالة — راجع الاشتراك يدوياً
    else انتقال صالح
        DOM-->>APP: OK
        rect rgb(230, 255, 230)
            Note over APP,DB: معاملة ذرية — مطابقة يدوية موثَّقة (٥.٢) + سجل تدقيق إلزامي (٨.٥)
            APP->>DB: BEGIN TRANSACTION
            APP->>DB: UPDATE Payment(status='confirmed', confirmedBy, confirmedAt)
            APP->>DB: UPDATE Subscription(status='active')
            APP->>DB: INSERT audit_logs(action='manual_payment_confirmed', actor=Ops)
            APP->>DB: COMMIT
        end
        API-->>FE: 200 OK
        API->>NOTIF: إيصال/تأكيد للأستاذ والقسم
        API->>BILLING: تفعيل حدود الباقة
    end
    deactivate API

    Note over Ops: لا Idempotency-Key تقنية هنا — الضبط بشري موثَّق بـaudit_logs<br/>بدل مفتاح عميل، وهذا فرق جوهري متعمَّد عن ١٦.٦أ
```

---

## الأثر على بقية الوثيقة (مطلوب تحديثه)

هذا الجدول يتبع نفس نمط جداول التغيير بالقسم ٣٠ الأصلي — لا قرار معماري كبير أُلغي، لكن عدة أقسام تحتاج توسعة نصية لتعكس ما كشفته إعادة تصميم ١٦:

| القسم المتأثر | التعديل المطلوب | السبب |
| --- | --- | --- |
| **٥.٢ (الكيانات الأساسية)** | إضافة جدول `idempotency_keys` (key, response_payload, expires_at) | ٤.٧ يفرض سلوك Idempotency لكن لا جدول مخصص له بقائمة الكيانات الحالية — فجوة توثيق حقيقية |
| **٥.٢ / ٥.٤** | إضافة عمود `reserved` لجدول `usage_limits` (أو جدول `usage_reservations` منفصل) | يُطبِّق نمط الحجز الذري المستخدم بـ١٦.٣ لإغلاق ثغرة السباق |
| **٥.٢** | إضافة `outbox_events` أو توثيق نمط Outbox صراحة بـ٤.٤ | يُغلق فجوة الموثوقية بين كتابة `CourseMaterial` ودخول المهمة للطابور (١٦.١) |
| **٦.٢** | توضيح صريح أن "أي استدعاء لنموذج ذكاء اصطناعي" يشمل نموذج التضمين لا التوليد فقط | ١٦.١ المُعاد تصميمه يفترض ذلك؛ النص الحالي بـ٦.٢ يذكر أمثلة توليد فقط وقد يُقرأ بشكل ضيق |
| **٨.١** | إضافة فقرة: التفويض على مستوى الفعل (Action-Level Authorization) طبقة منفصلة عن RLS، تُنفَّذ بطبقة API/Application قبل الوصول لـDomain | RLS يعزل المستأجرين لا يحدد من يملك صلاحية الفعل المحدد داخل نفس المستأجر (١٦.٤، ١٦.٥) |
| **٩.٤ / ADR-007** | إحالة صريحة لـ١٦.٦ب كالمخطط المرجعي للمسار النشط | كان ١٦.٦ الأصلي يوثّق المسار الكامن فقط ويتجاهل المسار النشط المقرَّر بـ٩.٤ |
| **ADR-008** | إضافة ملاحظة تحديث (لا نقض): نمط الحجز الذري بـ١٦.٣ يُضيِّق نطاق الخطر الذي قبله ADR-008 أصلاً؛ يُقترح ADR-013 يوثّق هذا التحسين بدل ترك القرار الأصلي دون إشارة للتطور | تقييم الأثر بـADR-008 ("طلب واحد إضافي فقط") لم يكن دقيقاً بافتراض الخصم عند الاكتمال لا عند الطلب |
| **١٧ (جدول الأحداث)** | ربط صف `PaymentSucceeded/PaymentFailed` بالمخططين ١٦.٦أ/ب صراحة، وربط `ExamGenerationCompleted` بآلية الحجز/التثبيت الجديدة بـ١٦.٣ | القواعد كانت موصوفة نصياً بالجدول لكن لم تكن مربوطة بأي تسلسل ينفّذها فعلياً |
| **١٨ (الأداء وSLO)** | إضافة صف مؤشر أداء لعملية التصدير (مثال: p95 < 5 ثوانٍ) | لا هدف أداء معرَّف حالياً لعملية التصدير رغم وجودها كمسار مستخدم فعلي (١٦.٥) |
| **٢١ (التعافي من الكوارث)** | ربط صف "فشل مزوّد الدفع" بالمسار اليدوي (١٦.٦ب) كخط دفاع تشغيلي، لا فقط كإعادة محاولة تقنية | التعافي الفعلي من فشل بوابة إلكترونية غير مفعَّلة أصلاً هو التحويل للمسار اليدوي، لا "إعادة محاولة" تقنية |
| **٢٢ (خطة الاختبار)** | إضافة صف اختبار: "Idempotency Tests" — تكرار نفس الطلب (رفع/توليد/دفع) بنفس المفتاح يُعيد نفس النتيجة دون تنفيذ مزدوج | كانت خطة الاختبار تغطي RLS وCapability Gates لكن لا اختبار مخصص لسلوك Idempotency رغم كونه آلية أمان مالي بـ٤.٧ |
| **١٦.٤ / ٥.٢ / ١٧ / ٢٩ (ADR-031 — مُعتمد)** | إضافة خطوة `edit_observations` + `outbox_events(QuestionEdited)` داخل معاملة التعديل؛ صفّا جدولين؛ صف حدث؛ إشارتان بالعقد | يلتقط بيانات التعلم دون ذكاء اصطناعي بمسار المراجعة (ملحق §٣٨) |

**ملخص الحكم المعماري:** لا شيء بالتصميم العام (Modular Monolith، RLS، AI Provider Gateway، محرك ذكاء الأستاذ) يحتاج تغييراً — الفجوات المكتشفة كانت جميعها على مستوى **التنفيذ التفصيلي غير الموثَّق بأي تسلسل سابق**، وأبرزها فجوة ١٦.٦ (توثيق المسار غير النشط فقط) وفجوة سباق UsageLimit بـ١٦.٣ (تقييم أثر غير دقيق بـADR-008). كلا الإصلاحين قليل الكلفة الهندسية نسبياً ولا يفرض إعادة تصميم كاسرة.
