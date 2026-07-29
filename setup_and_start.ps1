# setup_and_start.ps1
# Installs Chocolatey, PHP, Composer (if needed), then sets up backend and frontend.
# Run this script from the project root as Administrator.

function Test-IsElevated {
    $current = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    return $current.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if (-not (Test-IsElevated)) {
    Write-Error "This script must be run as Administrator. Right-click PowerShell and 'Run as administrator'."
    exit 1
}

$ErrorActionPreference = 'Stop'

Write-Host "==> Running setup_and_start.ps1 (Administrator)"

# Install Chocolatey if missing
if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "Chocolatey not found — installing..."
    Set-ExecutionPolicy Bypass -Scope Process -Force
    Invoke-Expression ((New-Object Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))
} else {
    Write-Host "Chocolatey already installed."
}

# Ensure choco global confirmation enabled
choco feature enable -n=allowGlobalConfirmation 2>$null | Out-Null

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

$phpExe = Get-PhpPath
if (-not $phpExe) {
    Write-Host "PHP not found on PATH. Installing PHP via Chocolatey (may take several minutes)..."
    choco install php -y --no-progress
    if (Get-Command refreshenv -ErrorAction SilentlyContinue) { refreshenv }
    $phpExe = Get-PhpPath
}

if (-not $phpExe) {
    Write-Error "php CLI not found after installation or auto-detect. Please install PHP and add it to PATH or place it in a known location."
    exit 1
}

Write-Host "Using PHP executable: $phpExe"
& "$phpExe" -v | Write-Host

# Install Composer if missing
$composerCommand = Get-Command composer -ErrorAction SilentlyContinue
if (-not $composerCommand) {
    Write-Host "Composer not found on PATH. Installing Composer via Chocolatey..."
    choco install composer -y --no-progress
    if (Get-Command refreshenv -ErrorAction SilentlyContinue) { refreshenv }
    $composerCommand = Get-Command composer -ErrorAction SilentlyContinue
}

if (-not $composerCommand) {
    Write-Warning "composer not found on PATH. The script will continue and may attempt to use composer.phar if available."
} else {
    Write-Host "Using Composer executable: $($composerCommand.Source)"
}

$composerExe = if ($composerCommand) { $composerCommand.Source } else { $null }

# Define project paths
$projectRoot = Split-Path -Path $MyInvocation.MyCommand.Path -Parent
$backendDir = Join-Path $projectRoot 'backend'
$frontendDir = Join-Path $projectRoot 'frontend'

# Define a wrapper for running Composer (uses approved verb and avoids automatic var names)
function Invoke-Composer([string[]]$composerArgs) {
    if ($composerExe) {
        & "$composerExe" @composerArgs
    } elseif (Test-Path "$projectRoot\composer.phar") {
        & "$phpExe" "$projectRoot\composer.phar" @composerArgs
    } else {
        throw "Composer is not available.";
    }
}

if (-not (Test-Path $backendDir)) {
    Write-Error "Backend folder not found at $backendDir"
    exit 1
}

# Backend: install deps, migrate, seed, run check_db
Write-Host "==> Setting up backend..."
Push-Location $backendDir
try {
    if (Test-Path composer.json) {
        Invoke-Composer @('install', '-n')
    } else {
        Write-Warning "composer.json not found in backend; skipping composer install."
    }

    & "$phpExe" artisan migrate --force
    & "$phpExe" artisan db:seed --force
} catch {
    Write-Warning "One or more backend setup steps failed: $_"
}

# Run check_db.php if present
if (Test-Path (Join-Path $backendDir 'check_db.php')) {
    Write-Host "Running check_db.php"
    & "$phpExe" check_db.php
}

# Start backend server in new window
Write-Host "Starting backend server on port 8003 in a new PowerShell window..."
Start-Process -FilePath $phpExe -ArgumentList "artisan serve --host=0.0.0.0 --port=8003" -WorkingDirectory $backendDir -WindowStyle Normal

Pop-Location

# Frontend: install deps and run dev server in new window
if (Test-Path $frontendDir) {
    Write-Host "==> Setting up frontend..."
    Start-Process -FilePath powershell -ArgumentList "-NoExit","-Command","Set-Location -LiteralPath '$frontendDir'; npm install; npm run dev -- --port 3002"
} else {
    Write-Warning "Frontend folder not found at $frontendDir; skipping frontend setup."
}

Write-Host "Setup script finished. Backend and frontend processes started in new windows (if successful)."
Write-Host "If any step failed, open the new windows to see errors and share them so I can help."