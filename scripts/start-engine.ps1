<#
.SYNOPSIS
  Start the HeyMynah engine (voice server) on this computer.

.DESCRIPTION
  Runs the Python engine from backend/venv. By default it listens on
  127.0.0.1 only, so nothing outside this computer can reach it.

  -AllowOrigin   Address of a hosted copy of the web app (for example your
                 Vercel URL) that may talk to this engine.
  -AccessToken   Require this token on every request. Use it whenever the
                 engine is reachable from other devices.
  -ListenHost    Interface to listen on (default 127.0.0.1).
  -NoDocs        Hide the interactive API docs at /docs.

.EXAMPLE
  .\scripts\start-engine.ps1 -AllowOrigin https://heymynah.vercel.app
.EXAMPLE
  .\scripts\start-engine.ps1 -AllowOrigin https://heymynah.vercel.app -AccessToken "long-random-string" -NoDocs
#>
param(
  [string[]]$AllowOrigin = @(),
  [string]$AccessToken = "",
  [string]$ListenHost = "127.0.0.1",
  [int]$Port = 17493,
  [string]$DataDir = "",
  [switch]$NoDocs
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$python = Join-Path $root "backend\venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
  Write-Host "HeyMynah engine is not installed yet. Run 'just setup' (or see README > Getting started)." -ForegroundColor Red
  exit 1
}

$origins = @($env:HEYMYNAH_CORS_ORIGINS) + $AllowOrigin | Where-Object { $_ } | ForEach-Object { $_.TrimEnd('/') }
if ($origins.Count -gt 0) {
  $env:HEYMYNAH_CORS_ORIGINS = ($origins -join ",")
  Write-Host "Allowing web app origin(s): $($env:HEYMYNAH_CORS_ORIGINS)" -ForegroundColor Cyan
}
if ($AccessToken) {
  $env:HEYMYNAH_ACCESS_TOKEN = $AccessToken
  Write-Host "Access token required on every request." -ForegroundColor Cyan
} elseif ($ListenHost -ne "127.0.0.1" -and $ListenHost -ne "localhost") {
  Write-Host "Warning: listening on $ListenHost without -AccessToken. Anyone who can reach this port can use the engine." -ForegroundColor Yellow
}
if ($NoDocs) { $env:HEYMYNAH_API_DOCS = "0" }

$engineArgs = @("-m", "backend.main", "--host", $ListenHost, "--port", "$Port")
if ($DataDir) { $engineArgs += @("--data-dir", $DataDir) }

Write-Host "Starting HeyMynah engine on http://${ListenHost}:$Port  (Ctrl+C to stop)" -ForegroundColor Green
# The engine logs to stderr; under "Stop", Windows PowerShell 5.1 would treat
# those log lines as terminating errors whenever output is redirected.
$ErrorActionPreference = "Continue"
Push-Location $root
try { & $python @engineArgs } finally { Pop-Location }
exit $LASTEXITCODE
