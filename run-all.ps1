#Requires -RunAsAdministrator
<#
.SYNOPSIS
    تشغيل كامل التطبيق - Frontend + Backend
.DESCRIPTION
    يشغل جميع الخدمات في Terminal منفصل
.USAGE
    .\run-all.ps1
#>

param(
    [switch]$NoAdmin,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
استخدام: .\run-all.ps1 [OPTIONS]

OPTIONS:
    -NoAdmin    عدم طلب صلاحيات المسؤول
    -Help       عرض هذه الرسالة

الميزات:
    ✓ تشغيل تلقائي لـ Docker Desktop
    ✓ بدء جميع الخدمات (MySQL, Redis, Backend)
    ✓ تشغيل Frontend في Terminal منفصل
    ✓ معالجة الأخطاء التلقائية
    ✓ عرض URLs جاهزة

الاختصارات:
    Frontend: http://localhost:3002
    Backend:  http://localhost:8003
"@
    exit 0
}

$Info = 'Cyan'
$Success = 'Green'
$Error = 'Red'
$Warning = 'Yellow'

Clear-Host
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Info
Write-Host "║     🎯 تشغيل تطبيق Souq Aldhab كاملاً                     ║" -ForegroundColor $Info
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Info

$projectPath = "c:\Users\NOUR\Desktop\souq aldhab\souq aldhab"

# ===== التحقق من Docker =====
Write-Host "`n[1/5] التحقق من Docker..." -ForegroundColor $Info

$dockerRunning = $false
try {
    $docker = docker ps 2>$null
    $dockerRunning = $LASTEXITCODE -eq 0
}
catch {}

if (-not $dockerRunning) {
    Write-Host "⚠️  Docker لم يتم تشغيله - جاري البدء..." -ForegroundColor $Warning
    
    $dockerExe = "C:\Program Files\Docker\Docker\Docker.exe"
    if (Test-Path $dockerExe) {
        Start-Process $dockerExe
        Write-Host "⏳ جاري انتظار Docker (الرجاء الانتظار)..." -ForegroundColor $Warning
        
        for ($i = 1; $i -le 60; $i++) {
            Start-Sleep -Seconds 1
            $check = docker ps 2>$null
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ Docker جاهز!" -ForegroundColor $Success
                $dockerRunning = $true
                break
            }
            
            if ($i % 10 -eq 0) {
                Write-Host "⏳ لا يزال الانتظار ($i/60)..." -ForegroundColor $Warning
            }
        }
    }
}

if ($dockerRunning) {
    Write-Host "✅ Docker يعمل بشكل طبيعي" -ForegroundColor $Success
}
else {
    Write-Host "❌ فشل بدء Docker - تحقق من التثبيت" -ForegroundColor $Error
    exit 1
}

# ===== تشغيل Backend =====
Write-Host "`n[2/5] تشغيل Backend (MySQL + Redis + Laravel)..." -ForegroundColor $Info

try {
    Set-Location $projectPath
    
    # إيقاف الخدمات السابقة
    Write-Host "🛑 إيقاف الخدمات السابقة..." -ForegroundColor $Warning
    docker-compose down 2>$null
    
    # بدء الخدمات
    Write-Host "🚀 بدء الخدمات..." -ForegroundColor $Info
    docker-compose up -d
    
    if ($LASTEXITCODE -ne 0) {
        throw "فشل بدء docker-compose"
    }
    
    Write-Host "✅ تم بدء الخدمات بنجاح" -ForegroundColor $Success
}
catch {
    Write-Host "❌ خطأ في Backend: $_" -ForegroundColor $Error
    exit 1
}

# ===== الانتظار قليلاً =====
Write-Host "`n[3/5] الانتظار لتهيئة الخدمات..." -ForegroundColor $Info
Start-Sleep -Seconds 3

# ===== التحقق من الخدمات =====
Write-Host "`n[4/5] التحقق من الخدمات..." -ForegroundColor $Info

$backendReady = $false
for ($i = 1; $i -le 30; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8003" -TimeoutSec 2 -ErrorAction SilentlyContinue
        $backendReady = $true
        Write-Host "✅ Backend يستجيب على المنفذ 8003" -ForegroundColor $Success
        break
    }
    catch {
        if ($i % 10 -eq 0) {
            Write-Host "  ⏳ انتظار Backend ($i/30)..." -ForegroundColor $Warning
        }
        Start-Sleep -Seconds 1
    }
}

if (-not $backendReady) {
    Write-Host "⚠️  Backend لم يبدأ بعد - قد تحتاج وقتاً إضافياً" -ForegroundColor $Warning
}

# ===== تشغيل Frontend =====
Write-Host "`n[5/5] تشغيل Frontend..." -ForegroundColor $Info

try {
    # افتح Frontend في Terminal جديد
    $frontendScript = @"
cd `$PSScriptRoot
cd `"$projectPath\frontend`"
npm run dev -- --port 3002
pause
"@
    
    $scriptPath = "$projectPath\temp-frontend.ps1"
    $frontendScript | Out-File -FilePath $scriptPath -Encoding UTF8 -Force
    
    Start-Process -FilePath "pwsh" -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$scriptPath`"" -NoNewWindow
    
    Write-Host "✅ تم بدء Frontend" -ForegroundColor $Success
    
    # تنظيف الملف المؤقت
    Start-Sleep -Seconds 2
    Remove-Item $scriptPath -Force -ErrorAction SilentlyContinue
}
catch {
    Write-Host "⚠️  خطأ في تشغيل Frontend: $_" -ForegroundColor $Warning
}

# ===== الملخص النهائي =====
Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Success
Write-Host "║  ✅ التطبيق بدأ بنجاح!                                   ║" -ForegroundColor $Success
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Success

Write-Host "`n📍 الخوادم المتاحة:" -ForegroundColor $Info
Write-Host "  🌐 Frontend:  http://localhost:3002" -ForegroundColor $Success
Write-Host "  🔌 Backend:   http://localhost:8003" -ForegroundColor $Success
Write-Host "  🗄️  MySQL:     localhost:3306" -ForegroundColor $Success
Write-Host "  📦 Redis:     localhost:6379" -ForegroundColor $Success

Write-Host "`n🔐 بيانات الدخول:" -ForegroundColor $Info
Write-Host "  👤 Admin:" -ForegroundColor $Warning
Write-Host "     📧 admin@souq-aldhab.sy" -ForegroundColor $Info
Write-Host "     🔑 Admin@2026!" -ForegroundColor $Info

Write-Host "`n💡 نصائح مهمة:" -ForegroundColor $Info
Write-Host "  • إذا لم يفتح Frontend، افتح: http://localhost:3002 يدوياً" -ForegroundColor $Warning
Write-Host "  • للعودة إلى الكود، لا تغلق هذا الـ Terminal" -ForegroundColor $Warning
Write-Host "  • لعرض سجلات Backend: docker-compose logs -f backend" -ForegroundColor $Warning
Write-Host "  • لإيقاف كل شيء: docker-compose down" -ForegroundColor $Warning

Write-Host "`n✨ استمتع بالعمل!" -ForegroundColor $Success
Write-Host ""

# الحفاظ على Terminal مفتوح
Read-Host "اضغط Enter للخروج (لكن يفضل الاحتفاظ بـ Terminal مفتوحاً)"
