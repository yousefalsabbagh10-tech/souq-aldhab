
<#
.SYNOPSIS
    تشغيل المشروع الكامل - Frontend + Backend - سوق الذهب
.DESCRIPTION
    يشغل Backend على المنفذ 8003 و Frontend على المنفذ 3002
#>

$Info = 'Cyan'
$Success = 'Green'
$Warning = 'Yellow'

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Info
Write-Host "║       🚀 تشغيل المشروع الكامل - سوق الذهب                ║" -ForegroundColor $Info
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Info
Write-Host ""

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $projectRoot "backend"
$frontendPath = Join-Path $projectRoot "frontend"

# تشغيل Backend في نافذة جديدة
Write-Host "[1/2] تشغيل Backend على المنفذ 8003..." -ForegroundColor $Info
Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPath'; php artisan serve --host=127.0.0.1 --port=8003"
Start-Sleep -Seconds 3
Write-Host "  ✅ Backend يعمل على http://localhost:8003" -ForegroundColor $Success

# تشغيل Frontend في نافذة جديدة
Write-Host "[2/2] تشغيل Frontend على المنفذ 3002..." -ForegroundColor $Info
Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; npm run dev"
Start-Sleep -Seconds 3
Write-Host "  ✅ Frontend يعمل على http://localhost:3002" -ForegroundColor $Success

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Success
Write-Host "║  ✅ المشروع يعمل بالكامل!                                ║" -ForegroundColor $Success
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Success
Write-Host ""
Write-Host "  🌐 افتح المتصفح على: http://localhost:3002" -ForegroundColor $Info
Write-Host ""
Write-Host "  🔐 بيانات الدخول:" -ForegroundColor $Warning
Write-Host "    📧 admin@souq.sy   🔑 password" -ForegroundColor $Info
Write-Host "    📧 police@souq.sy  🔑 password" -ForegroundColor $Info
Write-Host "    📧 shop@souq.sy    🔑 password" -ForegroundColor $Info
Write-Host ""
