# 🚀 الخطوات التالية - Next Steps

## Phase 2: تشغيل Backend الكامل

### المتطلبات المسبقة
```powershell
# تأكد من تثبيت Docker Desktop
docker --version      # Docker version 20+
docker-compose --version  # compose 2+

# أو بديل: PHP محلي
php --version         # PHP 8.2+
```

---

## الخطوة 1: بدء Docker

### Windows Users
```powershell
# اختر واحدة من الطرق التالية:

# الطريقة 1: من قائمة ابدأ
# ابحث عن "Docker Desktop" وافتحه

# الطريقة 2: من PowerShell (Admin)
Start-Service Docker

# التحقق
docker ps
```

### Linux/Mac Users
```bash
# ابدأ Docker daemon
sudo systemctl start docker
# أو
open /Applications/Docker.app
```

---

## الخطوة 2: تشغيل الخدمات

```powershell
# انتقل إلى مجلد المشروع
cd "c:\Users\NOUR\Desktop\souq aldhab\souq aldhab"

# ابدأ جميع الخدمات (MySQL + Redis + Backend)
docker-compose up -d

# تحقق من الحالة
docker-compose ps

# تابع السجلات (اختياري)
docker-compose logs -f backend
```

**الحالة المتوقعة:**
```
NAME      COMMAND     STATUS      PORTS
mysql     mysqld      Up 2 mins   3306/tcp
redis     redis-se    Up 2 mins   6379/tcp  
backend   php artisan Up 2 mins   8000/tcp
```

---

## الخطوة 3: التحقق من الاتصال

```powershell
# اختبر Backend
Invoke-WebRequest http://localhost:8003

# اختبر MySQL
mysql -h 127.0.0.1 -u root -proot -e "SELECT 1;"

# اختبر Redis
redis-cli ping
```

**الاستجابات المتوقعة:**
- Backend: HTTP 200 (JSON response)
- MySQL: "1" 
- Redis: "PONG"

---

## الخطوة 4: اختبار API

### الحسابات الافتراضية (Seeded)
```
Email: admin@souq-aldhab.sy
Pass:  Admin@2026!
Role:  Admin (مسؤول النظام)

---

Email: officer@souq-aldhab.sy
Pass:  Police@2026!
Role:  Police Officer (ضابط شرطة)

---

Email: shop@souq-aldhab.sy
Pass:  Shop@2026!
Role:  Shop Owner (صاحب محل)
```

### اختبر في Browser

```
# تسجيل الدخول
http://localhost:3002/login

# استخدم البيانات أعلاه

# ستنتقل إلى
http://localhost:3002/dashboard
```

---

## الخطوة 5: اختبار التكامل الكامل

### في متصفح Chrome/Firefox

1. **افتح 2 علامات تبويب:**
   - Tab 1: http://localhost:3002 (Frontend)
   - Tab 2: http://localhost:8003 (Backend API)

2. **في Tab 1 - Frontend:**
   ```
   - سجل الدخول كـ admin
   - انقر على "التقارير"
   - اختر تقرير من القائمة
   - اختبر ميزات التصدير
   - جرب المشاركة والطباعة
   ```

3. **في متصفح Developer Tools:**
   ```
   - افتح Console (F12)
   - تحقق من عدم وجود أخطاء
   - شاهد requests في Network tab
   ```

---

## الخطوة 6: الأوامر المفيدة

```powershell
# عرض السجلات المباشرة
docker-compose logs -f

# إعادة تشغيل خدمة واحدة
docker-compose restart backend

# إيقاف جميع الخدمات
docker-compose down

# مسح البيانات وإعادة التشغيل
docker-compose down -v
docker-compose up -d

# دخول حاوية Backend
docker-compose exec backend bash

# عرض متغيرات البيئة
docker-compose config
```

---

## الخطوة 7: استكشاف الأخطاء

### الخطأ: "Connection refused on port 8003"
```powershell
# تحقق من أن Backend يعمل
docker-compose logs backend

# إعادة تشغيل
docker-compose restart backend

# أو أعد بناء الـ image
docker-compose up -d --build backend
```

### الخطأ: "Can't connect to MySQL"
```powershell
# تحقق من MySQL
docker-compose logs mysql

# تأكد من الوصول
mysql -h 127.0.0.1 -u root -proot

# أو من داخل الحاوية
docker-compose exec mysql mysql -u root -proot
```

### الخطأ: "CORS errors"
```
# تحقق من قيم SANCTUM_STATEFUL_DOMAINS
# يجب أن تكون في backend/.env:
SANCTUM_STATEFUL_DOMAINS=localhost:3002
```

---

## Phase 3: تحسينات إضافية

### اختبار الأداء
```powershell
# استخدم Lighthouse في Chrome DevTools
# F12 > Lighthouse > Generate report

# أهداف الأداء:
# Performance: >90
# Accessibility: >95
# Best Practices: >90
# SEO: >90
```

### اختبار المتصفحات
```
تجربة على:
✅ Chrome 120+
✅ Firefox 121+
✅ Safari 17+
✅ Edge 120+
✅ Mobile Safari (iOS)
✅ Chrome Mobile (Android)
```

### اختبار الأمان
```powershell
# OWASP Top 10 Checklist:
- Input Validation ✓
- SQL Injection Prevention ✓
- XSS Protection ✓
- CSRF Tokens ✓
- HTTPS Ready ✓
- Rate Limiting ✓
- File Upload Safety ✓
- Error Handling ✓
```

---

## مراقبة الصحة المستمرة

```powershell
# أنشئ مهمة مراقبة (Script)
# ملف: monitor.ps1

$services = @("mysql", "redis", "backend")

foreach ($service in $services) {
    $status = docker-compose ps $service | grep -c "Up"
    if ($status -eq 0) {
        Write-Host "❌ $service is DOWN!" -ForegroundColor Red
        # أرسل تنبيه
    } else {
        Write-Host "✅ $service is UP" -ForegroundColor Green
    }
}
```

---

## جدول زمني مقترح

| المرحلة | المدة | المخرجات |
|--------|------|---------|
| **Phase 2A** | 30 دقيقة | Docker setup + API testing |
| **Phase 2B** | 1 ساعة | Frontend-Backend integration |
| **Phase 2C** | 2 ساعة | Full system testing |
| **Phase 3** | 1-2 يوم | Performance optimization |
| **Phase 4** | 1 أسبوع | Production deployment |

---

## 📞 للمساعدة

| المشكلة | الحل |
|--------|------|
| Docker لا يعمل | تحقق من التثبيت والخدمة |
| Frontend خطأ | `npm install && npm run dev` |
| Backend خطأ | `docker-compose logs backend` |
| Database مشكلة | `docker-compose exec mysql mysql -u root` |
| General Help | اقرأ DEVELOPMENT_UPDATE.md |

---

## ✅ Checklist نهائي

- [ ] Docker مثبت وقيد التشغيل
- [ ] docker-compose up -d نجح
- [ ] جميع الخدمات "Up"
- [ ] Backend يستجيب على 8003
- [ ] MySQL قابل للوصول
- [ ] تسجيل الدخول يعمل
- [ ] التقارير تُحمّل من API
- [ ] التصدير يعمل
- [ ] لا توجد أخطاء في Console
- [ ] الأداء مقبولة (>90 Lighthouse)

**عند اكتمال جميع النقاط: ✨ READY FOR PRODUCTION ✨**

---

**التاريخ المحدّث:** 2026-06-03
**الحالة:** 🟢 جاهز
**الإصدار:** 2.0.0
