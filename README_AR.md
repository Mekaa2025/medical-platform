# منصة موقع شركة المستلزمات الطبية

مشروع Full-Stack ثنائي اللغة (عربي/إنجليزي) لموقع شركة توريدات ومستلزمات طبية بنظام B2B، مع كتالوج منتجات ولوحة تحكم لإدارة المحتوى وطلبات عروض الأسعار.

## المتطلبات

- Node.js إصدار 20.19 أو أحدث. يوصى باستخدام Node.js 22 LTS.
- npm 10 أو أحدث.
- اتصال بالإنترنت أثناء تثبيت الحزم أول مرة.

## التشغيل على جهازك

افتح Terminal أو PowerShell داخل مجلد المشروع، ثم نفّذ:

```bash
npm install
npm run setup
```

الأمر `npm run setup` ينشئ ملف `.env` من `.env.example` إذا لم يكن موجودًا، ويجهز مجلدات قاعدة البيانات ورفع الصور.

بعدها افتح `.env` وعدّل بيانات الدخول ومفتاح JWT، ثم شغّل:

```bash
npm run dev
```

العناوين:

- الموقع: http://localhost:5173
- تسجيل دخول لوحة التحكم: http://localhost:5173/admin/login
- فحص الـ API: http://localhost:4000/api/health

### دخول لوحة التحكم لأول مرة

القيم الافتراضية موجودة في `.env`:

```env
ADMIN_EMAIL=admin@medsupply.local
ADMIN_PASSWORD=ChangeThis-Admin-Password-123!
```

غيّر كلمة المرور قبل أول تشغيل، أو سجّل الدخول وغيّرها من قسم **Security** في لوحة التحكم. حساب المدير يُنشأ عند أول تهيئة لقاعدة البيانات فقط؛ تغيير `ADMIN_PASSWORD` بعد إنشاء قاعدة البيانات لا يغيّر كلمة مرور الحساب الموجود.

## إعداد Cloudflare R2

1. أنشئ Bucket داخل Cloudflare R2.
2. أنشئ R2 API Token بصلاحية **Object Read & Write**، ويفضل تقييده على الـ Bucket المطلوب.
3. احتفظ بـ Access Key ID وSecret Access Key.
4. انسخ Account ID واسم الـ Bucket.
5. أضف القيم إلى ملف `.env`:

```env
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=your_bucket_name
```

لربط الصور بدومين عام مخصص، أضف الدومين الأساسي فقط:

```env
R2_PUBLIC_URL=https://media.your-domain.com
```

لا تضع `R2_PUBLIC_URL` إلا بعد إعداد Public Custom Domain أو رابط عام صالح للـ Bucket. عند تركه فارغًا، سيعرض Express الصور من خلال `/api/media` ويمكن أن يظل الـ Bucket خاصًا.

يستخدم التطبيق تلقائيًا Endpoint بالشكل التالي:

```text
https://<ACCOUNT_ID>.r2.cloudflarestorage.com
```

يمكنك تحديد `R2_ENDPOINT` يدويًا عند استخدام نطاق R2 إقليمي أو مخصص. بعد تعديل `.env` أعد تشغيل السيرفر. لوحة التحكم تعرض نوع التخزين النشط: `cloudflare-r2` أو `local`.

> مفاتيح R2 تبقى في السيرفر فقط. لا تضعها في أي متغير يبدأ بـ `VITE_` ولا داخل ملفات React.

## ما الذي تديره لوحة التحكم؟

- إنشاء وتعديل وحذف المنتجات، وتعديل الاسم والوصف والاستخدامات والمواصفات بالعربية والإنجليزية.
- نشر وإخفاء المنتجات وتحديد المنتجات المميزة.
- إنشاء وتعديل وحذف التصنيفات، مع ترتيبها وتغيير صورها وأيقوناتها.
- رفع صور المنتجات والتصنيفات وصورة الـ Hero وصورة صفحة من نحن وشعار الشركة.
- تعديل اسم الشركة والبيانات ووسائل التواصل والعنوان ومواعيد العمل وروابط التواصل الاجتماعي والخريطة.
- متابعة طلبات عروض الأسعار ورسائل التواصل وتغيير حالتها.
- تغيير كلمة مرور المدير.

قاعدة البيانات تبدأ بثمانية تصنيفات وبعض سجلات منتجات توضيحية لتجربة شكل الكتالوج. راجع المنتجات التوضيحية واستبدلها أو احذفها قبل نشر الموقع حتى لا تظهر منتجات غير مؤكدة على أنها ضمن مخزون الشركة. لم تتم إضافة عملاء أو شهادات أو موردين أو إنجازات غير موثقة.

لا يوجد Shopping Cart أو دفع إلكتروني أو أسعار ثابتة؛ الموقع مهيأ لطلبات عروض الأسعار والتواصل التجاري المباشر.

## ربط البريد الإلكتروني وCRM (اختياري)

كل طلب عرض سعر أو رسالة تواصل يتم حفظه أولًا في SQLite. يمكن تفعيل إشعارات البريد الإلكتروني بإضافة:

```env
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASSWORD=your_smtp_password
SMTP_FROM=Website Enquiries <no-reply@your-domain.com>
NOTIFICATION_EMAIL=sales@your-domain.com
```

ويمكن ربط CRM يدعم Webhook عبر:

```env
CRM_WEBHOOK_URL=https://your-crm.example.com/integrations/medical-supplies
```

يستقبل الـ Webhook حدثين: `quote.created` و`contact.created`. الإرسال اختياري، وإذا لم يتم ضبطه تظل الطلبات محفوظة ويمكن مراجعتها من لوحة التحكم.

## تشغيل نسخة الإنتاج

```bash
npm run build
npm start
```

قبل الإنتاج تأكد من ضبط القيم التالية في `.env`:

```env
NODE_ENV=production
PORT=4000
CLIENT_ORIGIN=https://your-domain.com
JWT_SECRET=replace-with-a-unique-random-secret-at-least-32-characters
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=replace-with-a-unique-password-at-least-12-characters
```

شغّل السيرفر خلف HTTPS، واستخدم تخزينًا دائمًا لمجلد `server/data` لأن SQLite لا يناسب بيئات التشغيل ذات الملفات المؤقتة. احتفظ بنسخ احتياطية من قاعدة البيانات وملفات R2.

## ملاحظات مهمة

- ملف `.env` غير مرفق عمدًا؛ أنشئه بالأمر `npm run setup` وعدّل القيم السرية محليًا.
- مجلد `server/storage/uploads` هو بديل محلي تلقائي إذا لم تضبط R2.
- الصور والبيانات الأولية قابلة للاستبدال من لوحة التحكم.
- راجع مواصفات وموديلات المنتجات ومعلومات الشركة قبل النشر، ولا تضف ادعاءات طبية أو تنظيمية إلا بعد التحقق منها.
