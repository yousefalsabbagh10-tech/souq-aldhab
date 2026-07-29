@echo off
chcp 65001 >nul
title Souq Aldhab - تشغيل التطبيق
cls

echo ═══════════════════════════════════════
echo   تشغيل سوق الذهب - Souq Aldhab
echo ═══════════════════════════════════════
echo.

:: 1. تشغيل MySQL
echo [1/3] تشغيل MySQL...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe" >NUL
if "%ERRORLEVEL%"=="0" (
    echo   ✓ MySQL يعمل
) else (
    echo   جاري تشغيل MySQL...
    start /B "" "C:\xampp\mysql\bin\mysqld.exe"
    timeout /t 3 /nobreak >nul
    echo   ✓ MySQL قيد التشغيل
)

:: 2. تشغيل Backend
echo [2/3] تشغيل Backend (Laravel) على port 8000...
start "Laravel Backend" cmd /c "cd /d "C:\Users\NOUR\Desktop\souq aldhab\souq aldhab\backend" && C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000"
echo   ✓ Backend: http://127.0.0.1:8000

timeout /t 3 /nobreak >nul

:: 3. تشغيل Frontend
echo [3/3] تشغيل Frontend (Vite) على port 3002...
start "Vite Frontend" cmd /c "cd /d "C:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend" && npm run dev"
echo   ✓ Frontend: http://localhost:3002

echo.
echo ═══════════════════════════════════════
echo   ✅ تم تشغيل جميع الخدمات!
echo   🌐 Frontend: http://localhost:3002
echo   🔌 Backend:  http://127.0.0.1:8000
echo ═══════════════════════════════════════
echo.
echo  الخوادم تعمل في نوافذ منفصلة - لا تغلقها
echo  اضغط أي مفتاح لإغلاق هذه النافذة فقط
pause >nul
