@echo off
chcp 65001 >nul
title Souq Aldhab

:: مسار المشروع
set ROOT=C:\Users\NOUR\Desktop\souq aldhab\souq aldhab
set PHP=C:\xampp\php\php.exe

cls
echo =======================================
echo   Souq Aldhab - تشغيل التطبيق
echo =======================================
echo.

:: 1. MySQL
echo [1/3] MySQL...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I "mysqld.exe" >NUL
if errorlevel 1 (
    start /B "" "C:\xampp\mysql\bin\mysqld.exe"
    timeout /t 3 /nobreak >nul
    echo   [OK] MySQL started
) else (
    echo   [OK] MySQL already running
)

:: 2. Backend
echo [2/3] Backend...
start "Laravel" cmd /c "%PHP% %ROOT%\backend\artisan serve --host=0.0.0.0 --port=8000"
timeout /t 3 /nobreak >nul
echo   [OK] http://localhost:8000

:: 3. Frontend
echo [3/3] Frontend...
start "Vite" cmd /c "cd /d %ROOT%\frontend && npm run dev"
timeout /t 4 /nobreak >nul

:: فتح المتصفح
start http://localhost:3002

echo.
echo =======================================
echo   ✅ التطبيق يعمل!
echo   🌐 http://localhost:3002
echo   📱 من الموبايل: http://192.168.1.x:3002
echo =======================================
echo.
echo  اضغط Enter للخروج (الخوادم تستمر)
pause >nul
