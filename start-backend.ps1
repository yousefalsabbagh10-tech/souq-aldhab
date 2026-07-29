#Requires -RunAsAdministrator
<#
.SYNOPSIS
    تشغيل Backend تلقائياً - يتعامل مع جميع الحالات
.DESCRIPTION
    يتحقق من Docker، يشغل الخدمات، ويتأكد من الاتصال
.AUTHOR
    Souq Aldhab Development Team
#>

# ألوان للإخراج
$Success = 'Green'
$Error = 'Red'
$Warning = 'Yellow'
$Info = 'Cyan'

Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Info
Write-Host "║       🚀 تشغيل Backend - Souq Aldhab                      ║" -ForegroundColor $Info
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Info

# الخطوة 1: التحقق من Docker
Write-Host "`n[1/4] التحقق من Docker..." -ForegroundColor $Info

$dockerCheck = docker --version 2>$null
if (-not $dockerCheck) {
    Write-Host "❌ Docker غير مثبت!" -ForegroundColor $Error
    Write-Host "📥 تحميل Docker Desktop من: https://www.docker.com/products/docker-desktop/" -ForegroundColor $Warning
    Read-Host "اضغط Enter بعد تثبيت Docker"
}
else {
    Write-Host "✅ Docker مثبت: $dockerCheck" -ForegroundColor $Success
}

# الخطوة 2: التحقق من Docker Daemon
Write-Host "`n[2/4] التحقق من خدمة Docker..." -ForegroundColor $Info

$dockerRunning = docker ps 2>$null
if (-not $?) {
    Write-Host "⚠️  Docker Desktop لم يتم تشغيله - جاري البدء..." -ForegroundColor $Warning
    
    # محاولة بدء Docker Desktop
    $dockerPath = "C:\Program Files\Docker\Docker\Docker.exe"
    if (Test-Path $dockerPath) {
        Write-Host "🔄 بدء Docker Desktop..." -ForegroundColor $Info
        & $dockerPath
        
        # الانتظار لتشغيل Docker
        Write-Host "⏳ جاري انتظار Docker (30 ثانية)..." -ForegroundColor $Info
        for ($i = 0; $i -lt 30; $i++) {
            Start-Sleep -Seconds 1
            $check = docker ps 2>$null
            if ($?) {
                Write-Host "✅ Docker جاهز!" -ForegroundColor $Success
                break
            }
            Write-Host "." -NoNewline
        }
    }
    else {
        Write-Host "⚠️  لم يتم العثور على Docker Desktop!" -ForegroundColor $Error
        Write-Host "💡 يرجى تشغيل Docker Desktop يدوياً وإعادة المحاولة" -ForegroundColor $Warning
        Read-Host "اضغط Enter بعد تشغيل Docker Desktop"
    }
}
else {
    Write-Host "✅ Docker يعمل بشكل طبيعي" -ForegroundColor $Success
}

# الخطوة 3: تشغيل docker-compose
Write-Host "`n[3/4] تشغيل خدمات Backend (MySQL + Redis + Laravel)..." -ForegroundColor $Info

try {
    # توقف أي خدمات قديمة
    Write-Host "🛑 إيقاف الخدمات القديمة..." -ForegroundColor $Warning
    docker-compose down 2>$null
    
    # بدء الخدمات الجديدة
    Write-Host "🚀 بدء الخدمات الجديدة..." -ForegroundColor $Info
    docker-compose up -d
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ تم تشغيل الخدمات بنجاح!" -ForegroundColor $Success
    }
    else {
        throw "فشل تشغيل docker-compose"
    }
}
catch {
    Write-Host "❌ خطأ: $_" -ForegroundColor $Error
    exit 1
}

# الخطوة 4: التحقق من الخدمات
Write-Host "`n[4/4] التحقق من حالة الخدمات..." -ForegroundColor $Info
Start-Sleep -Seconds 3

$services = @{
    "mysql" = "3306"
    "redis" = "6379"
    "backend" = "8000"
}

$allOk = $true

foreach ($service in $services.GetEnumerator()) {
    $status = docker-compose ps $service.Key 2>$null | Select-String "Up"
    
    if ($status) {
        Write-Host "  ✅ $($service.Key) يعمل (منفذ $($service.Value))" -ForegroundColor $Success
    }
    else {
        Write-Host "  ❌ $($service.Key) لم يبدأ" -ForegroundColor $Error
        $allOk = $false
    }
}

# النتيجة النهائية
Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Info

if ($allOk) {
    Write-Host "║  ✅ جميع الخدمات تعمل بنجاح!                         ║" -ForegroundColor $Success
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Success
    
    Write-Host "`n📍 الخوادم الجاهزة:" -ForegroundColor $Info
    Write-Host "  • Frontend:  http://localhost:3002" -ForegroundColor $Info
    Write-Host "  • Backend:   http://localhost:8003" -ForegroundColor $Info
    Write-Host "  • MySQL:     localhost:3306 (root/root)" -ForegroundColor $Info
    Write-Host "  • Redis:     localhost:6379" -ForegroundColor $Info
    
    Write-Host "`n🔐 بيانات الدخول الافتراضية:" -ForegroundColor $Info
    Write-Host "  Admin:" -ForegroundColor $Warning
    Write-Host "    📧 admin@souq-aldhab.sy" -ForegroundColor $Info
    Write-Host "    🔑 Admin@2026!" -ForegroundColor $Info
    
    Write-Host "`n💡 الأوامر المفيدة:" -ForegroundColor $Info
    Write-Host "  docker-compose logs -f backend    # عرض السجلات" -ForegroundColor $Info
    Write-Host "  docker-compose down                # إيقاف الخدمات" -ForegroundColor $Info
    Write-Host "  docker-compose ps                  # حالة الخدمات" -ForegroundColor $Info
}
else {
    Write-Host "║  ⚠️  بعض الخدمات لم تبدأ بعد!                           ║" -ForegroundColor $Warning
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Warning
    
    Write-Host "`n🔍 استكشاف الأخطاء:" -ForegroundColor $Info
    Write-Host "  docker-compose logs backend   # لعرض تفاصيل الخطأ" -ForegroundColor $Info
    Write-Host "  docker-compose down -v        # إعادة تعيين تام" -ForegroundColor $Info
}

Write-Host "`n⏳ اضغط Enter للخروج..." -ForegroundColor $Info
Read-Host
