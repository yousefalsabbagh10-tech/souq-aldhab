# نظام إدارة بلاغات سوق الذهب — مخفر شرطة سوق الذهب / حماة
## النسخة النهائية المدمجة مع OCR + Security Analytics Engine

---

# الهدف الرئيسي

إنشاء منصة أمنية تشغيلية متقدمة لمخفر شرطة سوق الذهب في شارع المرابط — محافظة حماة.

النظام مخصص لـ:
- تسجيل الأشخاص الذين يحاولون بيع الذهب.
- توثيق الحالات المشبوهة.
- ربط محلات الذهب بالمخفر مباشرة.
- تتبع الأشخاص والقطع الذهبية.
- تحليل نشاط البائعين والمحلات.
- كشف الأنماط المشبوهة بدون AI Generative.
- تسريع عمليات البلاغ والتحقيق.
- استخدام OCR سريع واحترافي لاستخراج البيانات تلقائيًا.

---

# Tech Stack

## Backend
- Laravel 12
- Laravel Sanctum
- Laravel Queue
- Laravel Events
- Laravel Policies
- MySQL
- Redis

## Frontend
- React 19
- Vite
- TypeScript
- TailwindCSS
- shadcn/ui
- Zustand
- React Query

## Theme
- Vercel Design System
- Minimal Security UI
- Dark/Light Mode
- Ultra Fast Interface

---

# البنية الجوهرية للنظام

النظام لا يعتمد على الذكاء الصناعي التوليدي.

بل يعتمد على:
- OCR Engines
- Rule Engines
- Pattern Matching
- Risk Scoring
- Similarity Detection
- Image Hashing
- Graph Relations
- Smart Search
- Security Rules
- SQL Analytics
- Time Analysis

---

# وحدة المحلات

## بيانات المحل
- اسم المحل
- اسم المالك
- رقم السجل
- الهاتف
- الموقع
- حالة الترخيص
- مستوى الثقة
- عدد البلاغات

---

# Shop Reporting History

كل محل يمتلك سجل أمني وتحليلي كامل.

يعرض:
- إجمالي البلاغات
- البلاغات المقبولة
- البلاغات الخاطئة
- البلاغات قيد التحقيق
- آخر بلاغ
- متوسط الخطورة
- الأشخاص المتكررين
- أكثر أنواع البلاغات
- النشاط الشهري

---

# Shop Trust Score

يتم حساب موثوقية المحل بناءً على:
- نسبة البلاغات الصحيحة
- نسبة البلاغات الخاطئة
- سرعة التبليغ
- عدد البلاغات المؤكدة
- تاريخ المحل

---

# وحدة الأشخاص

## بيانات الأشخاص
- الاسم الكامل
- اسم الأب
- اسم الأم
- الرقم الوطني
- تاريخ الولادة
- العنوان
- الهاتف
- صورة الهوية
- صورة الشخص
- ملاحظات أمنية

---

# Person Security Timeline

لكل شخص Timeline أمني كامل.

يعرض:
- عدد مرات البيع
- عدد البلاغات
- عدد المحلات
- آخر ظهور
- مستوى الخطورة
- القطع المباعة
- أرقام الهواتف
- التواريخ
- سجل النشاط

---

# Smart Duplicate Detection

بدون AI.

باستخدام:
- Levenshtein Distance
- RapidFuzz
- Arabic Soundex
- Phone Normalization
- National ID Validation

---

# وحدة البلاغات

## البلاغ يحتوي
- المحل المبلّغ
- الموظف
- الشخص البائع
- صور الهوية
- صور الذهب
- سبب الاشتباه
- حالة الفاتورة
- مستوى الخطورة
- حالة التحقيق

---

# أسباب الاشتباه

- بدون فاتورة
- سعر منخفض جدًا
- سلوك مريب
- معلومات متناقضة
- قطعة مشابهة لبلاغ سابق
- تكرار البيع
- رفض إعطاء معلومات

---

# وحدة القطع الذهبية

## البيانات
- نوع القطعة
- الوزن
- العيار
- اللون
- النقوش
- الرقم التسلسلي
- الصور
- وصف القطعة

---

# Gold Similarity Engine

بدون AI.

يعتمد على:
- Image Hashing
- Similarity Score
- Weight Matching
- Engraving Matching
- Description Comparison

---

# وحدة OCR الأمنية (Security OCR Engine)

تعتبر قلب النظام.

---

# الهدف من OCR

تقليل وقت إدخال البلاغ من:
60 ثانية
إلى:
10–15 ثانية فقط.

---

# OCR يدعم

- الهوية الشخصية
- جواز السفر
- فواتير الذهب
- العقود
- أرقام القطع
- النقوش
- لوحات السيارات (اختياري)

---

# OCR Workflow

```text
Camera Capture
    ↓
Image Cleanup
    ↓
Document Detection
    ↓
Perspective Correction
    ↓
Contrast Enhancement
    ↓
OCR Extraction
    ↓
Regex Parsing
    ↓
Validation
    ↓
Auto Fill Forms
```

---

# OCR Architecture

```text
React Frontend
      ↓
Laravel API
      ↓
Python OCR Service
      ↓
PaddleOCR + OpenCV
      ↓
JSON Response
```

---

# أفضل OCR Engine

## PaddleOCR

الميزات:
- ممتاز للعربية
- سريع جدًا
- Offline
- دقة عالية
- CPU/GPU Support

---

# Python OCR Stack

```text
PaddleOCR
OpenCV
RapidFuzz
NumPy
FastAPI
Redis
Pillow
phonenumbers
imagehash
```

---

# Image Preprocessing

## إزالة الضجيج

```python
cv2.fastNlMeansDenoisingColored()
```

## تصحيح الميلان
Deskew Algorithm

## زيادة التباين

```python
cv2.equalizeHist()
```

## استخراج الحواف

```python
cv2.Canny()
```

---

# OCR APIs

```http
POST /api/ocr/id-card
POST /api/ocr/invoice
POST /api/ocr/gold
```

---

# OCR Response Example

```json
{
  "full_name": "محمد الأحمد",
  "mother_name": "فاطمة",
  "national_id": "12345678901",
  "birth_date": "1990-01-01",
  "confidence": 94
}
```

---

# OCR Confidence Engine

إذا كانت الثقة أقل من:
70%

يتم:
- طلب مراجعة بشرية
- إعادة تصوير المستند

---

# Multi Shot OCR

النظام:
- يلتقط 3 صور
- يختار أوضح صورة تلقائيًا

---

# Live OCR

قراءة مباشرة أثناء توجيه الكاميرا.

---

# Offline OCR

النظام يعمل:
- بدون إنترنت
- محليًا داخل المخفر
- داخل الشبكة الأمنية فقط

---

# نظام التنبيهات الأمنية

## أمثلة

### شخص زار عدة محلات
إذا زار:
3 محلات خلال أسبوع.

### قطعة مشابهة
إذا تشابهت مع قطعة مبلغ عنها سابقًا.

### رقم هاتف مكرر
إذا استُخدم نفس الرقم مع أسماء مختلفة.

### نشاط ليلي
إذا حدث البيع بأوقات مريبة.

---

# Security Rule Engine

بدون AI.

يعتمد على Rules ثابتة.

---

# مثال Rule

```text
IF:
- No Invoice
- Gold > 100g
- Previous Reports Exist
- New Seller

THEN:
- Risk = HIGH
- Alert Police
```

---

# Risk Scoring System

يعتمد على:
- عدد البلاغات
- عدد الزيارات
- عدد المحلات
- وجود فاتورة
- سجل الشخص
- سجل المحل
- تشابه القطع
- وقت النشاط

---

# مستويات الخطورة

- 0-30 منخفض
- 31-70 متوسط
- 71-100 عالي

---

# Repeated Seller Detection

إذا نفس الشخص:
- عاد عدة مرات
- زار عدة محلات
- استخدم أسماء مختلفة

يظهر تنبيه مباشر.

---

# Seller Frequency Engine

يقوم بحساب:
- معدل الزيارات
- معدل البلاغات
- معدل التنقل بين المحلات
- معدل تشابه القطع

ثم يولد:
## Suspicion Score

---

# Relationship Graph Engine

يبني علاقات بين:
- الأشخاص
- المحلات
- أرقام الهواتف
- القطع
- المناطق

---

# Timeline Tracking System

يعرض تسلسل زمني كامل للنشاطات الأمنية.

مثال:

```text
12/5/2026
زيارة محل الذهب

15/5/2026
بلاغ بدون فاتورة

18/5/2026
محاولة بيع قطعة مشابهة
```

---

# False Reporting Detection

إذا محل:
- يرسل بلاغات كثيرة
- لكن أغلبها خاطئة

يتم تخفيض:
## Trust Score

---

# Dashboard الأمني

يعرض:
- أكثر الأشخاص تكرارًا
- أكثر المحلات تبليغًا
- البلاغات اليومية
- الأشخاص عاليي الخطورة
- المحلات المشبوهة
- النشاط الزمني
- القطع المتشابهة

---

# Investigation System

## Features
- فتح قضية
- ربط بلاغات
- ربط أشخاص
- ربط محلات
- رفع ملفات
- تتبع القضية

---

# Audit Logs

تسجيل:
- من دخل
- ماذا عدّل
- متى
- من حذف
- من شاهد البلاغ

---

# Offline First System

إذا انقطع الإنترنت:
- تخزين محلي
- Queue Sync
- IndexedDB

---

# QR Tracking

كل بلاغ يمتلك QR.

---

# Image Hash Engine

يعتمد على:
- pHash
- dHash
- aHash

---

# قاعدة البيانات

```text
users
roles
permissions
shops
shop_employees
persons
person_phones
reports
report_images
gold_items
investigations
alerts
risk_scores
activity_logs
watchlists
blacklists
device_sessions
ocr_logs
ocr_results
shop_statistics
person_visits
report_histories
```

---

# APIs

## Authentication

```http
POST /api/auth/login
POST /api/auth/logout
```

## Reports

```http
POST /api/reports
GET /api/reports
```

## OCR

```http
POST /api/ocr/id-card
POST /api/ocr/invoice
POST /api/ocr/gold
```

## Alerts

```http
GET /api/alerts/live
```

---

# النظام الأمني

- AES-256
- HTTPS
- Rate Limiting
- Device Tracking
- Session Monitoring
- IP Restrictions

---

# أفضل Libraries

## Laravel

```text
spatie/laravel-permission
spatie/laravel-activitylog
laravel/sanctum
intervention/image
```

---

## React

```text
TanStack Query
React Hook Form
Zod
Zustand
Framer Motion
```

---

## Python OCR

```text
PaddleOCR
OpenCV
RapidFuzz
FastAPI
Redis
```

---

# Architecture النهائية

```text
React Frontend
       ↓
Laravel API Gateway
       ↓
Auth + Reports + Rules
       ↓
MySQL + Redis
       ↓
Python OCR Service
       ↓
PaddleOCR + OpenCV
```

---

# الخلاصة

هذا النظام عبارة عن:
Operational Security Platform

وليس مجرد CRUD System.

يعتمد على:
- OCR متقدم
- Rule Engines
- Similarity Detection
- Pattern Analysis
- Risk Scoring
- Security Monitoring
- Seller Tracking
- Shop Analytics

بدون AI Generative.

لكنه يقدم:
- سرعة عالية
- دقة عالية
- أمان عالي
- قابلية توسع
- سهولة استخدام ميدانية

ومناسب فعليًا للعمل الأمني الحقيقي داخل سوق الذهب في محافظة حماة.
