# منظومة أمن سوق الذهب - حماة
## Gold Market Security System - Hama

نظام متكامل لمراقبة وتتبع حركة الذهب والزبائن في سوق الذهب بمدينة حماة، بالتعاون مع قيادة الشرطة.

### المكونات الأساسية:
1. **Backend (Laravel 11)**: نظام إدارة البيانات، محرك القواعد، ونظام الصلاحيات.
2. **Frontend (React + Vite + Tailwind v4)**: واجهة مستخدم احترافية تدعم اللغة العربية (RTL).
3. **OCR Service (Python FastAPI + PaddleOCR)**: محرك قراءة الهويات والوثائق باللغة العربية.

### تعليمات التشغيل:

#### 1. تشغيل التطبيق الكامل عبر السكربت:
```powershell
cd "c:\Users\NOUR\Desktop\souq aldhab\souq aldhab"
./setup_and_start.ps1
```

هذا السكربت يحاول اكتشاف PHP وComposer تلقائياً ثم يبدأ Backend وFrontend في نوافذ PowerShell جديدة.

#### 2. تشغيل Frontend فقط:
```bash
cd frontend
npm install
npm run dev
```

#### 2. تشغيل Frontend:
```bash
cd frontend
npm install
npm run dev
```

#### 3. تشغيل OCR Service:
```bash
cd ocr-service
pip install -r requirements.txt
python main.py
```

### الحسابات الافتراضية (Seeded):
- **المشرف الأمني**: `admin@souq-aldhab.sy` / `Admin@2026!`
- **عنصر الشرطة**: `officer@souq-aldhab.sy` / `Police@2026!`
- **صاحب المحل**: `shop@souq-aldhab.sy` / `Shop@2026!`

---
تم التطوير بواسطة **Antigravity AI**.
