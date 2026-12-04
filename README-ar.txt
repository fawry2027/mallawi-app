بناء تطبيق الأندرويد (APK) — خطوات سريعة

1) أنشئ مستودعًا جديدًا على GitHub (مثلاً mallawi-app) واجعله Public أو Private.
2) ارفع كل محتويات هذا المجلد كما هي (بما فيها المجلد المخفي .github).
   - في GitHub: Add file > Upload files، اسحب كل الملفات والمجلدات، ثم Commit.
   - تأكد أن .github/workflows/build-apk.yml ظهر في المستودع.
3) افتح تبويب Actions > Build APK > Run workflow. انتظر 5–10 دقائق.
4) بعد النجاح افتح التشغيلة، ومن Artifacts نزّل mallawi-guide-apk (ملف zip فيه app-debug.apk).
5) انقل app-debug.apk للموبايل وثبّته (اسمح بالتثبيت من مصادر غير معروفة).
6) افتح التطبيق مرة واحدة واسمح بالإشعارات والمنبهات الدقيقة. بعدها الأذان والتذكيرات تعمل والتطبيق مقفول.

استبدال الأصوات: ضع ملفات بنفس الأسماء في مجلد sounds (adhan.mp3, salawat.mp3, istighfar.mp3) ثم أعد البناء.
تحديث المحتوى: استبدل www/index.html ثم أعد البناء.
