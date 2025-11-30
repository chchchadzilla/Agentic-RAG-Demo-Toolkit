param(
    [string]$BackendEnv = ".env",
    [string]$FrontendEnv = ".env.local"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Test-CommandExists {
    param([string]$Name,[string]$Install)
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Missing '$Name'. Install it first (${Install})."
    }
}

$root = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

Test-CommandExists -Name uv -Install "https://github.com/astral-sh/uv"
Test-CommandExists -Name npm -Install "https://nodejs.org/"

Write-Host "[bootstrap] Installing backend dependencies with uv sync..."
Push-Location $backendDir
uv sync
if ((Test-Path ".env.example") -and -not (Test-Path $BackendEnv)) {
    Write-Host "[bootstrap] Creating backend/$BackendEnv from template..."
    Copy-Item ".env.example" $BackendEnv
}
Pop-Location

Write-Host "[bootstrap] Installing frontend dependencies with npm install..."
Push-Location $frontendDir
npm install
if ((Test-Path ".env.example") -and -not (Test-Path $FrontendEnv)) {
    Write-Host "[bootstrap] Creating frontend/$FrontendEnv from template..."
    Copy-Item ".env.example" $FrontendEnv
}
Pop-Location

Write-Host "[bootstrap] Done!"
Write-Host "Update backend/$BackendEnv and frontend/$FrontendEnv with your real keys, then run:"
Write-Host "  docker compose -f infrastructure/docker-compose.yml up --build"
Write-Host "(or 'make dev' if GNU Make is available)."
