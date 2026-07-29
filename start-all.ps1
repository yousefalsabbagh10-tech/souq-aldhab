# ============================================================
# Souq Aldhab Security Platform — Start All Services
# Run from the project root: .\start-all.ps1
# ============================================================

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "========================================" -ForegroundColor DarkYellow
Write-Host "  SOUQ ALDHAB SECURITY PLATFORM" -ForegroundColor Yellow
Write-Host "  Starting all services..." -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor DarkYellow
Write-Host ""

# --- Paths ---
$root     = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend  = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$ocr      = Join-Path $root "ocr-service"
$venv     = Join-Path $ocr "venv_312\Scripts\python.exe"

function Get-PhpPath {
    $phpCommand = Get-Command php -ErrorAction SilentlyContinue
    if ($phpCommand) {
        return $phpCommand.Source
    }

    $possiblePaths = @(
        'C:\xampp\php\php.exe',
        'C:\php\php.exe',
        'C:\Program Files\PHP\php.exe',
        'C:\Program Files (x86)\PHP\php.exe',
        'C:\tools\php\php.exe'
    )

    foreach ($path in $possiblePaths) {
        if (Test-Path $path) {
            return $path
        }
    }

    return $null
}

function Wait-ForPort {
    param(
        [string]$HostName = '127.0.0.1',
        [int]$Port = 8003,
        [int]$TimeoutSeconds = 15
    )

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        $result = Test-NetConnection -ComputerName $HostName -Port $Port -WarningAction SilentlyContinue
        if ($result.TcpTestSucceeded) {
            return $true
        }
        Start-Sleep -Seconds 1
    }

    return $false
}

$phpExe = Get-PhpPath
if (-not $phpExe) {
    Write-Host "PHP executable not found. Please install PHP and add it to PATH or place it in a supported location." -ForegroundColor Red
    Write-Host "Supported example paths: C:\xampp\php\php.exe, C:\php\php.exe, C:\Program Files\PHP\php.exe" -ForegroundColor Yellow
} else {
    Write-Host "Using PHP executable: $phpExe" -ForegroundColor Green
}

# --- Launch Backend (Laravel) ---
Write-Host "[1/3] Starting Laravel Backend on :8003..." -ForegroundColor Cyan
if ($phpExe) {
    Start-Process -FilePath $phpExe -ArgumentList "artisan serve --host=0.0.0.0 --port=8003" -WorkingDirectory $backend -WindowStyle Normal
    if (Wait-ForPort -HostName '127.0.0.1' -Port 8003 -TimeoutSeconds 15) {
        Write-Host "  Backend is listening on port 8003." -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] Backend did not start on port 8003 within 15 seconds." -ForegroundColor Red
        Write-Host "  Open the backend window and inspect Laravel startup logs for errors." -ForegroundColor Yellow
    }
} else {
    Write-Host "Skipping backend launch because PHP executable could not be resolved." -ForegroundColor Red
}

Start-Sleep -Seconds 2

# --- Launch OCR Service (FastAPI) ---
Write-Host "[2/3] Starting OCR Intelligence Engine on :8005..." -ForegroundColor Cyan
if (Test-Path $venv) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", `
        "Set-Location '$ocr'; & '$venv' -m uvicorn main:app --host 0.0.0.0 --port 8005 --reload" `
        -WindowStyle Normal
} else {
    Write-Host "  [WARN] venv_312 not found at: $venv" -ForegroundColor Red
    Write-Host "  Run: python -m venv venv_312 && venv_312\Scripts\pip install -r requirements.txt" -ForegroundColor Yellow
}

Start-Sleep -Seconds 2

# --- Launch Frontend (Vite/React) ---
Write-Host "[3/3] Starting Frontend (Vite) on :3002..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "Set-Location '$frontend'; npm run dev -- --port 3002" `
    -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "========================================" -ForegroundColor DarkGreen
Write-Host "  All services launched!" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend  -> http://localhost:3002" -ForegroundColor White
Write-Host "  Backend   -> http://localhost:8003" -ForegroundColor White
Write-Host "  OCR API   -> http://localhost:8005" -ForegroundColor White
Write-Host "  API Docs  -> http://localhost:8005/docs" -ForegroundColor White
Write-Host "========================================" -ForegroundColor DarkGreen
Write-Host ""
