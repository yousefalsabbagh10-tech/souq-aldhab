
#Requires -RunAsAdministrator
<#
.SYNOPSIS
    تشغيل Backend محلياً على Windows - سوق الذهب
.DESCRIPTION
    يشغل Laravel backend على المنفذ 8003 مع MySQL محلي
#>

$Success = 'Green'
$Error = 'Red'
$Warning = 'Yellow'
$Info = 'Cyan'

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Info
Write-Host "║       تشغيل Backend محلياً - سوق الذهب                    ║" -ForegroundColor $Info
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Info
Write-Host ""

$backendPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# الخطوة 1: التحقق من PHP
Write-Host "[1/5] التحقق من PHP..." -ForegroundColor $Info
$phpCheck = php -v 2>$null
if (-not $?) {
    Write-Host "  ❌ PHP غير مثبت!" -ForegroundColor $Error
    Write-Host "  📥 تحميل PHP من: https://windows.php.net/download/" -ForegroundColor $Warning
    Read-Host "اضغط Enter بعد تثبيت PHP"
}
else {
    Write-Host "  ✅ PHP مثبت" -ForegroundColor $Success
}

# الخطوة 2: التحقق من MySQL
Write-Host "[2/5] التحقق من MySQL..." -ForegroundColor $Info
$mysqlCheck = mysql --version 2>$null
if (-not $?) {
    Write-Host "  ⚠️  MySQL غير موجود في PATH" -ForegroundColor $Warning
    Write-Host "  💡 تأكد من تشغيل MySQL يدوياً (XAMPP أو MySQL Installer)" -ForegroundColor $Warning
}
else {
    Write-Host "  ✅ MySQL مثبت" -ForegroundColor $Success
}

# الخطوة 3: التحقق من Composer
Write-Host "[3/5] التحقق من Composer..." -ForegroundColor $Info
$composerCheck = composer --version 2>$null
if (-not $?) {
    Write-Host "  ❌ Composer غير مثبت!" -ForegroundColor $Error
    Write-Host "  📥 تحميل من: https://getcomposer.org/download/" -ForegroundColor $Warning
    Read-Host "اضغط Enter بعد تثبيت Composer"
}
else {
    Write-Host "  ✅ Composer مثبت" -ForegroundColor $Success
}

# الخطوة 4: تثبيت التبعيات وتشغيل Migration
Write-Host "[4/5] تثبيت التبعيات وإعداد قاعدة البيانات..." -ForegroundColor $Info
Set-Location $backendPath

# تثبيت التبعيات
if (-not (Test-Path "vendor")) {
    Write-Host "  📦 تثبيت حزم Composer..." -ForegroundColor $Info
    composer install --no-interaction 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ فشل تثبيت Composer" -ForegroundColor $Error
        Read-Host "اضغط Enter للمتابعة رغم ذلك"
    }
    else {
        Write-Host "  ✅ تم تثبيت الحزم" -ForegroundColor $Success
    }
}
else {
    Write-Host "  ✅ الحزم مثبتة مسبقاً" -ForegroundColor $Success
}

# إنشاء قاعدة البيانات إذا لم تكن موجودة
Write-Host "  🗄️  التحقق من قاعدة البيانات..." -ForegroundColor $Info
$createDb = mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS souq_aldhab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ قاعدة البيانات جاهزة" -ForegroundColor $Success
}
else {
    Write-Host "  ⚠️  تعذر إنشاء قاعدة البيانات تلقائياً" -ForegroundColor $Warning
    Write-Host "  💡 أنشئها يدوياً: CREATE DATABASE souq_aldhab;" -ForegroundColor $Warning
}

# تشغيل Migration
Write-Host "  🔄 تشغيل Migration..." -ForegroundColor $Info
php artisan migrate --force 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ Migration تم بنجاح" -ForegroundColor $Success
}
else {
    Write-Host "  ⚠️  فشل Migration - محاولة مع seed..." -ForegroundColor $Warning
    php artisan migrate:fresh --seed --force 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Migration + Seed تم بنجاح" -ForegroundColor $Success
    }
    else {
        Write-Host "  ❌ فشل Migration - تحقق من إعدادات قاعدة البيانات" -ForegroundColor $Error
    }
}

# الخطوة 5: تشغيل الخادم
Write-Host "[5/5] تشغيل خادم Laravel على المنفذ 8003..." -ForegroundColor $Info
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Success
Write-Host "║  ✅ الخادم جاهز للعمل!                                   ║" -ForegroundColor $Success
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Success
Write-Host ""
Write-Host "  📍 Backend:   http://localhost:8003" -ForegroundColor $Info
Write-Host "  📍 Frontend:  http://localhost:3002" -ForegroundColor $Info
Write-Host ""
Write-Host "  🔐 بيانات الدخول:" -ForegroundColor $Warning
Write-Host "    📧 admin@souq.sy   🔑 password" -ForegroundColor $Info
Write-Host "    📧 police@souq.sy  🔑 password" -ForegroundColor $Info
Write-Host "    📧 shop@souq.sy    🔑 password" -ForegroundColor $Info
Write-Host ""
Write-Host "  ⏹️  اضغط Ctrl+C لإيقاف الخادم" -ForegroundColor $Warning
Write-Host ""

php artisan serve --host=127.0.0.1 --port=8003
