# Souq Aldhab — API Reference
**نظام رقابة سوق الذهب — حماة**

Base URL: `http://localhost:8003/api`  
Auth: **Bearer Token** (Laravel Sanctum) — add header: `Authorization: Bearer {token}`

---

## Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | تسجيل الدخول |
| POST | `/auth/register` | إنشاء حساب |
| POST | `/auth/logout` | تسجيل الخروج |
| GET | `/auth/me` | بيانات المستخدم الحالي |

**Login Request:**
```json
{ "email": "officer@police.sy", "password": "secret" }
```
**Login Response:**
```json
{ "token": "...", "user": { "id": 1, "name": "...", "role": "police" } }
```

---

## Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | إحصائيات عامة |
| GET | `/dashboard/high-risk` | أعلى المشتبه بهم خطورة |
| GET | `/dashboard/recent-alerts` | آخر التنبيهات |
| GET | `/dashboard/trends` | مؤشر النشاط الشهري |

---

## Reports (البلاغات)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports` | قائمة البلاغات (paginated) |
| POST | `/reports` | إنشاء بلاغ جديد |
| GET | `/reports/{id}` | تفاصيل بلاغ |
| PUT | `/reports/{id}` | تعديل بلاغ |
| PUT | `/reports/{id}/status` | تغيير حالة البلاغ |
| POST | `/reports/{id}/images` | رفع صور مرتبطة |

**Query Params (GET /reports):**
- `status` — `pending | under_investigation | confirmed | false_report | closed`
- `risk_level` — `low | medium | high`
- `shop_id`, `date_from`, `date_to`, `per_page`

**Create Report Body:**
```json
{
  "shop_id": 1,
  "person_id": 3,
  "suspicion_reasons": ["no_invoice", "suspicious_behavior"],
  "has_invoice": false,
  "details": "وصف تفصيلي...",
  "gold_items": [
    { "type": "خاتم", "weight": 5.5, "karat": "21", "phash": "...", "dhash": "..." }
  ]
}
```

---

## Persons (سجل الأشخاص)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/persons` | قائمة الأشخاص |
| GET | `/persons/search?q=...` | بحث بالاسم أو الرقم الوطني |
| POST | `/persons` | إضافة شخص |
| GET | `/persons/{id}` | ملف الشخص |
| PUT | `/persons/{id}` | تعديل بيانات |
| GET | `/persons/{id}/timeline` | التسلسل الزمني لزيارات الشخص |

---

## Shops (المحلات)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/shops` | قائمة المحلات |
| POST | `/shops` | إضافة محل |
| GET | `/shops/{id}` | تفاصيل محل |
| PUT | `/shops/{id}` | تعديل |
| GET | `/shops/{id}/statistics` | إحصائيات المحل |
| GET | `/shops/{id}/trust-score` | مؤشر الثقة |

---

## Alerts (التنبيهات)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/alerts` | قائمة التنبيهات |
| GET | `/alerts/live` | التنبيهات اللحظية |
| GET | `/alerts/{id}` | تفاصيل تنبيه |
| PUT | `/alerts/{id}/resolve` | إغلاق تنبيه |

---

## Investigations (التحقيقات) — `role: police | supervisor`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/investigations` | قائمة القضايا |
| POST | `/investigations` | فتح قضية جديدة |
| GET | `/investigations/{id}` | تفاصيل قضية |
| PUT | `/investigations/{id}` | تعديل قضية |
| POST | `/investigations/{id}/reports` | ربط بلاغ بالقضية |

---

## Blacklists (القائمة السوداء) — `role: supervisor`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/blacklists` | القائمة السوداء النشطة |
| POST | `/blacklists` | إدراج شخص |
| DELETE | `/blacklists/{id}` | إزالة من القائمة |

---

## OCR (محرك الاستخبارات)

Base URL: `http://localhost:8005`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | فحص حالة الخدمة |
| POST | `/api/ocr/id-card` | استخراج بيانات بطاقة هوية |
| POST | `/api/ocr/invoice` | استخراج بيانات فاتورة ذهب |
| POST | `/api/ocr/gold` | تحليل صورة مصاغ وحساب hash التشابه |

**OCR Response (ID Card):**
```json
{
  "full_name": "محمد أحمد",
  "national_id": "01234567890",
  "birth_date": "1985-03-12",
  "confidence": 92,
  "image_hashes": { "phash": "abc123", "dhash": "def456", "ahash": "ghi789" },
  "needs_review": false
}
```

---

## Risk Levels
| Level | Description |
|-------|-------------|
| `low` | آمن نسبياً — أقل من 30 نقطة |
| `medium` | خطورة متوسطة — 30 إلى 60 |
| `high` | خطر عالي — فوق 60 |

## Suspicion Reasons
`no_invoice`, `suspicious_behavior`, `low_price`, `contradicting_info`, `similar_gold`, `repeat_seller`, `refuses_info`
