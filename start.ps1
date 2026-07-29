# Souq Aldhab - Start All Services (Mobile Accessible)
# Run: right-click -> Run with PowerShell

$root = "C:\Users\NOUR\Desktop\souq aldhab\souq aldhab"
$php  = "C:\xampp\php\php.exe"

# Get local IP
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -like "192.168.*" }).IPAddress
if (-not $ip) { $ip = "localhost" }

Clear-Host
Write-Host "=======================================" -ForegroundColor Yellow
Write-Host "  Souq Aldhab - Starting Application" -ForegroundColor Yellow
Write-Host "=======================================" -ForegroundColor Yellow
Write-Host ""

# 1. MySQL
Write-Host "[1/3] MySQL..." -ForegroundColor Cyan
$mysql = Get-Process mysqld -ErrorAction SilentlyContinue
if ($mysql) {
    Write-Host "  [OK] Already running" -ForegroundColor Green
} else {
    Start-Process "C:\xampp\mysql\bin\mysqld.exe" -WindowStyle Hidden
    Start-Sleep 2
    Write-Host "  [OK] Started" -ForegroundColor Green
}

# 2. Backend
Write-Host "[2/3] Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$php' '$root\backend\artisan' serve --host=0.0.0.0 --port=8000"
Start-Sleep 2
Write-Host "  [OK] http://127.0.0.1:8000" -ForegroundColor Green

# 3. Frontend
Write-Host "[3/3] Frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev -- --host 0.0.0.0"
Start-Sleep 2

Write-Host ""
Write-Host "=======================================" -ForegroundColor Green
Write-Host "  [OK] All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "  FROM PHONE (same WiFi):" -ForegroundColor Yellow
Write-Host "  http://$ip`:3002" -ForegroundColor White
Write-Host ""
Write-Host "  FROM THIS PC:" -ForegroundColor Yellow
Write-Host "  http://localhost:3002" -ForegroundColor White
Write-Host "  http://127.0.0.1:8000 (Backend)" -ForegroundColor White
Write-Host "=======================================" -ForegroundColor Green
Write-Host ""
