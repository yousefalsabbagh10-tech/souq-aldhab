# نظام إدارة بلاغات سوق الذهب — مخفر شرطة سوق الذهب / حماة  
## النسخة المدمجة النهائية مع OCR Security Engine

---

# الهدف الرئيسي

إنشاء منصة أمنية تشغيلية متقدمة لمخفر شرطة سوق الذهب في شارع المرابط — محافظة حماة.

النظام مخصص لـ:
- تسجيل الأشخاص الذين يحاولون بيع الذهب.
- توثيق الحالات المشبوهة.
- ربط محلات الذهب بالمخفر مباشرة.
- تتبع الأشخاص والقطع الذهبية.
- كشف الأنماط المشبوهة بدون استخدام AI Generative.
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

---

# وحدة OCR الأمنية (Security OCR Engine)

هذه الوحدة تعتبر قلب النظام.

## الهدف من OCR

تقليل وقت إدخال البلاغ من:
60 ثانية
إلى:
10–15 ثانية فقط.

## يدعم OCR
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

السبب:
- ممتاز للعربية
- سريع جدًا
- Offline
- دقة عالية
- يدعم CPU/GPU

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

# OCR API

## قراءة الهوية

```http
POST /api/ocr/id-card
```

## Response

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

---

# النظام الأمني

- AES-256
- HTTPS
- Rate Limiting
- Device Tracking
- Session Monitoring
- IP Restrictions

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

هذا النظام عبارة عن منصة أمنية تشغيلية متكاملة لإدارة بلاغات سوق الذهب، تعتمد على OCR متقدم وتحليل منطقي وقواعد أمنية ذكية بدون استخدام AI Generative، مع واجهات سريعة وعملية مناسبة للاستخدام الأمني الميداني الحقيقي.
