# نظام إدارة بلاغات سوق الذهب — مخفر شرطة سوق الذهب / حماة

## الهدف الرئيسي
إنشاء نظام أمني عملي وسريع لمخفر الشرطة المسؤول عن سوق الذهب في شارع المرابط — محافظة حماة.

النظام يساعد في:
- تسجيل الأشخاص الذين يحاولون بيع الذهب داخل المحلات.
- توثيق بيانات القطع الذهبية المشكوك بها.
- معرفة أي محل قام بالتبليغ.
- تتبع الحالات المتكررة.
- كشف الأنماط اليدوية بدون استخدام AI.
- تسريع الاستجابة الأمنية.
- بناء قاعدة بيانات مركزية للمشتبه بهم والبلاغات.

---

# Stack Architecture

## Backend
- Laravel 12
- Laravel Sanctum
- Laravel Queue
- Laravel Events & Listeners
- Laravel Policies
- MySQL
- Redis (Caching + Sessions + Queues)

## Frontend
- React 19
- Vite
- TypeScript
- TailwindCSS
- shadcn/ui
- React Query
- Zustand

## Theme
- Vercel Design System
- Minimal Dark/Light
- Ultra Fast UI
- Keyboard Friendly
- Touch Friendly

---

# الفكرة الجوهرية للنظام

بدل بناء نظام يعتمد على الذكاء الصناعي:

نستخدم:
- Rule Engine
- Smart Pattern Matching
- Risk Scoring
- Duplicate Detection
- Device Fingerprinting
- Similarity Algorithms
- Behavioral Rules
- Graph Relations
- Temporal Analysis

كلها تعمل بخوارزميات منطقية وقواعد ثابتة.

---

# أنواع المستخدمين

## 1. عنصر الشرطة
صلاحيات:
- مراجعة البلاغات
- البحث عن الأشخاص
- مشاهدة الحالات المشبوهة
- طباعة التقارير
- إدارة التحقيقات

## 2. صاحب محل الذهب
صلاحيات:
- إرسال بلاغ جديد
- تسجيل بيانات البائع
- رفع صور الهوية
- رفع صور الذهب
- متابعة حالة البلاغ

## 3. المشرف الأمني
صلاحيات:
- إدارة النظام
- إدارة الصلاحيات
- إدارة المحلات
- مراقبة النشاطات
- إدارة إعدادات النظام

---

# الوحدات الأساسية

# 1. وحدة المحلات

## بيانات المحل
- اسم المحل
- اسم المالك
- رقم السجل
- رقم الهاتف
- الموقع
- حالة الترخيص
- مستوى الثقة
- عدد البلاغات
- نسبة البلاغات الصحيحة

## ميزات ذكية

### Risk Index
حساب مؤشر موثوقية المحل:

معادلة:
- البلاغات الصحيحة
- البلاغات الكاذبة
- سرعة التبليغ
- تاريخ المحل

الناتج:
- موثوق
- متوسط
- يحتاج مراقبة

---

# 2. وحدة الأشخاص

## البيانات المطلوبة
- الاسم الكامل
- اسم الأم
- اسم الأب
- الرقم الوطني
- تاريخ الولادة
- مكان السكن
- رقم الهاتف
- صورة الهوية
- صورة الشخص
- البصمة الاختيارية
- ملاحظات أمنية

## Smart Duplicate Detection
بدون AI.

باستخدام:
- Levenshtein Distance
- Soundex Arabic
- Phone Normalization
- National ID Validation
- Similar Face Hash Matching

مثال:
إذا تم إدخال:
- محمد الأحمد
- محمد الاحمد
- محمد أحمد

النظام يعتبرهم متشابهين.

---

# 3. وحدة البلاغات

## البلاغ يحتوي
- المحل المبلّغ
- الموظف المبلّغ
- الشخص البائع
- تفاصيل القطعة
- سبب الاشتباه
- حالة الفاتورة
- الصور
- وقت البلاغ
- مستوى الخطورة
- حالة المعالجة

## أسباب الاشتباه
- بدون فاتورة
- سلوك مريب
- سعر منخفض جدًا
- معلومات متناقضة
- قطعة مطابقة لبلاغ سابق
- محاولة بيع متكررة
- رفض إعطاء معلومات

---

# 4. وحدة القطع الذهبية

## بيانات القطعة
- النوع
- الوزن
- العيار
- اللون
- النقوش
- الرقم التسلسلي
- الصور
- وصف يدوي
- حالة القطعة

## Smart Gold Matching
بدون AI.

يتم عبر:
- Hash للصور
- مقارنة الوزن
- مقارنة النقوش
- مقارنة العيار
- مقارنة الوصف
- Similarity Score

إذا تجاوز التشابه 80%:
يظهر تنبيه.

---

# 5. نظام التنبيهات الذكية

## أمثلة

### تنبيه تكرار الشخص
إذا زار أكثر من 3 محلات خلال 7 أيام.

### تنبيه قطعة مشابهة
إذا تشابهت قطعة مع قطعة مبلغ عنها سابقًا.

### تنبيه محل مريب
إذا كان المحل يرسل بلاغات كثيرة غير صحيحة.

### تنبيه نشاط ليلي
إذا حصلت عمليات بعد ساعات معينة.

### تنبيه رقم هاتف مكرر
إذا استخدم نفس الرقم مع أسماء مختلفة.

---

# 6. محرك القواعد الأمنية (Security Rule Engine)

## الفكرة
بدل AI.

يتم بناء Rules ثابتة.

مثال:

IF:
- لا توجد فاتورة
- الوزن أعلى من 100g
- الشخص جديد
- يوجد بلاغ سابق

THEN:
- Risk = HIGH
- Notify Police Immediately

---

# 7. نظام تقييم الخطورة

## Risk Score

يتم حسابه بناء على:
- عدد البلاغات السابقة
- تكرار الزيارة
- تشابه القطع
- وقت النشاط
- سجل المحل
- وجود فاتورة
- تطابق الهوية

الناتج:
0-30 منخفض
31-70 متوسط
71-100 عالي

---

# 8. Dashboard أمنية

## تعرض
- البلاغات المباشرة
- الأشخاص الأكثر تكرارًا
- المحلات الأكثر تبليغًا
- القطع المتشابهة
- خريطة النشاط
- حالات اليوم
- إحصائيات أسبوعية

---

# 9. سجل التحقيقات

## Features
- فتح قضية
- ربط عدة بلاغات
- ربط عدة أشخاص
- ربط عدة محلات
- إضافة محاضر
- رفع ملفات
- تتبع الحالة

---

# 10. Audit System

كل حركة يتم تسجيلها:
- من دخل
- ماذا عدّل
- متى
- من حذف
- من شاهد البلاغ

مهم جدًا قانونيًا.

---

# 11. Offline First Mode

بعض المحلات قد ينقطع الإنترنت.

النظام:
- يخزن محليًا
- يعمل Sync تلقائي
- يستخدم IndexedDB
- Queue System

---

# 12. QR Verification

كل بلاغ يمتلك QR.

يمكن للشرطة:
- فتح الحالة بسرعة
- مسح QR من الهاتف
- متابعة البلاغ ميدانيًا

---

# أفكار ذكية بدون AI

# 1. Graph Relationship Engine

يبني علاقات بين:
- الأشخاص
- المحلات
- أرقام الهواتف
- القطع
- المناطق

ويكشف الشبكات المشبوهة.

---

# 2. Time Pattern Detection

إذا شخص يبيع دائمًا:
- بعد المغرب
- نهاية الأسبوع
- في محلات محددة

يظهر Pattern.

---

# 3. Similarity Engine

مكتبة Java أو Python:
- Apache Commons Text
- FuzzyWuzzy
- RapidFuzz

لمقارنة:
- الأسماء
- الوصف
- القطع

---

# 4. Smart Phone Validation

Normalize:
- +963
- 09
- 963

واكتشاف التكرار.

---

# 5. Image Hashing

استخدام:
- pHash
- dHash
- aHash

لكشف الصور المتشابهة.

بدون AI.

---

# اقتراح هيكلية Backend

# Modules

## Auth Module
- Login
- Roles
- Permissions
- MFA Optional

## Shops Module
- CRUD
- Reports
- Trust Index

## Persons Module
- Search
- Matching
- History

## Reports Module
- Create Report
- Investigation
- Attachments

## Gold Module
- Gold Registry
- Similarity Engine

## Alerts Module
- Rule Engine
- Notifications

## Audit Module
- Activity Logs

---

# قاعدة البيانات المقترحة

# Core Tables

## users
## roles
## permissions
## shops
## shop_employees
## persons
## person_phones
## reports
## report_images
## gold_items
## investigations
## alerts
## risk_scores
## activity_logs
## blacklists
## watchlists
## device_sessions

---

# APIs الرئيسية

## Authentication
POST /api/auth/login
POST /api/auth/logout

## Reports
POST /api/reports
GET /api/reports
GET /api/reports/{id}

## Persons
GET /api/persons/search
POST /api/persons

## Gold Matching
POST /api/gold/match

## Alerts
GET /api/alerts/live

---

# أفكار UX مهمة جدًا

## السرعة أهم من الجمال

الشرطي أو صاحب المحل يجب أن ينهي البلاغ خلال:
30-60 ثانية فقط.

---

# Quick Report Mode

واجهة مختصرة:
1. تصوير الهوية
2. تصوير الذهب
3. اختيار سبب الاشتباه
4. إرسال

انتهى.

---

# Keyboard Navigation

اختصارات:
- Enter
- Ctrl+S
- Quick Search

---

# Live Search

أثناء كتابة الاسم:
يظهر الأشخاص المشابهون فورًا.

---

# النظام الأمني

## تشفير
- AES-256
- HTTPS
- Encrypted Storage

## حماية
- Rate Limiting
- Device Tracking
- Session Monitoring
- IP Restrictions

## صلاحيات
RBAC كامل.

---

# سكربتات ذكية مقترحة

# Python Scripts

## 1. Similarity Detection
- RapidFuzz
- difflib

## 2. Image Hash Checker
- imagehash
- Pillow

## 3. Phone Normalizer
- phonenumbers

## 4. Risk Calculator
- Custom Rule Engine

---

# Java Services

## Apache Lucene
للبحث السريع.

## Elasticsearch Optional
للبحث المتقدم.

---

# مراحل التطوير

# Phase 1
- Authentication
- Shops
- Persons
- Reports

# Phase 2
- Gold Matching
- Alerts
- Risk Engine

# Phase 3
- Investigation System
- Analytics
- Offline Sync

# Phase 4
- Graph Analysis
- Smart Similarity
- Advanced Security

---

# أفضل Libraries

## Laravel
- spatie/laravel-permission
- spatie/laravel-activitylog
- laravel/sanctum
- intervention/image

## React
- TanStack Query
- React Hook Form
- Zod
- Zustand
- Framer Motion

---

# التصميم المقترح

## الواجهة
- شبيهة Vercel
- Minimal
- Dark Gray
- White Cards
- Fast Navigation

## عناصر مهمة
- Sidebar ثابت
- Global Search
- Live Notifications
- Fullscreen Tables
- Command Palette

---

# فكرة قوية جدًا

# Black Market Tracking

إذا نفس الشخص:
- يبيع كثيرًا
- يستخدم أسماء مختلفة
- يزور محلات مختلفة

النظام يربط كل شيء.

حتى بدون AI.

---

# فكرة إضافية ممتازة

# Shared Shop Network

كل محلات الذهب مرتبطة بنفس النظام.

أي بلاغ يظهر فورًا للمخفر.

---

# الخلاصة

هذا النظام ليس مجرد CRUD.

بل منصة أمنية تشغيلية Operational Security Platform.

تعتمد على:
- Rule Engines
- Pattern Matching
- Similarity Algorithms
- Relationship Analysis
- Risk Scoring
- Smart Search

بدون AI.

لكن بنتائج عملية وقوية جدًا ومناسبة للبيئة الأمنية الحقيقية.

