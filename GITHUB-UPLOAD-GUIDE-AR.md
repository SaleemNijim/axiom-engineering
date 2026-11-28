# رفع Axiom إلى GitHub (Private)

## 1. أنشئ مستودعًا فارغًا

افتح: https://github.com/new

استخدم الإعدادات التالية:

- Owner: `SaleemNijim`
- Repository name: `axiom-engineering`
- Visibility: **Private**
- لا تختر `Add a README file`.
- لا تضف License أو `.gitignore` من GitHub.

يجب أن يكون المستودع فارغًا حتى يكون أول Push مباشرًا دون تعارض تاريخ Git.

## 2. فك ضغط الحزمة

استخرج `Axiom-Engineering-GitHub-Ready.zip`. ادخل إلى المجلد الداخلي `Axiom-Engineering`؛ وهو جذر المستودع الذي يحتوي على `CLAUDE.md` و`DOCS_ROOT/` و`.claude/`.

## 3. شغّل سكربت الرفع

افتح PowerShell داخل مجلد `Axiom-Engineering`، ثم نفّذ:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\PUSH-TO-GITHUB.ps1
```

السكربت سيهيئ Git على فرع `main` عند الحاجة، يضيف الملفات، ويعرض قائمة الملفات المرحّلة قبل الرفع. لن ينفذ Commit وPush إلا بعد كتابة `PUSH` حرفيًا.

إذا كان Git author identity غير مضبوط، نفّذ مرة واحدة:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

استبدل القيم بمعلومات GitHub المناسبة لك. عند طلب تسجيل الدخول، أكمل المصادقة عبر Git Credential Manager أو المتصفح.

## 4. بعد الرفع

تحقق من ظهور الملفات في:

https://github.com/SaleemNijim/axiom-engineering

وتأكد أن Visibility ما زالت `Private`.

## تنبيه

الحزمة تحفظ الأرشيف التاريخي كما هو؛ لا تحذف ملفات `99-ARCHIVE/` أو `SOURCE-ARCHIVE/` ضمن عملية الرفع. راجع الملفات المرحّلة قبل كتابة `PUSH`. ملف `.gitignore` يقلل احتمال إدراج الملفات المحلية الحساسة لكنه ليس بديلًا عن مراجعة المحتوى.
