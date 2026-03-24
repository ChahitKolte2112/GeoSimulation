# GeoSim Development Setup Script (Windows)
# Run: powershell -ExecutionPolicy Bypass -File scripts/setup-dev.ps1

Write-Host "=== GeoSim Development Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "[OK] Node.js $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "[MISSING] Node.js not found. Install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check pnpm
$pnpmVersion = pnpm --version 2>$null
if ($pnpmVersion) {
    Write-Host "[OK] pnpm $pnpmVersion" -ForegroundColor Green
} else {
    Write-Host "[MISSING] pnpm not found. Run: npm install -g pnpm" -ForegroundColor Red
    exit 1
}

# Check Python
$pythonVersion = python --version 2>$null
if ($pythonVersion) {
    Write-Host "[OK] $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "[MISSING] Python not found. Install from https://python.org/" -ForegroundColor Red
    exit 1
}

# Check PostgreSQL
$pgVersion = psql --version 2>$null
if ($pgVersion) {
    Write-Host "[OK] PostgreSQL: $pgVersion" -ForegroundColor Green
    Write-Host "     Creating database 'geosim' if not exists..." -ForegroundColor Yellow
    psql -U postgres -c "CREATE DATABASE geosim;" 2>$null
} else {
    Write-Host "[WARN] PostgreSQL not found." -ForegroundColor Yellow
    Write-Host "     Option 1: Install from https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    Write-Host "     Option 2: Set DATABASE_FALLBACK=sqlite in .env for zero-dep dev" -ForegroundColor Yellow
}

# Check Redis
$redisCheck = redis-cli ping 2>$null
if ($redisCheck -eq "PONG") {
    Write-Host "[OK] Redis is running" -ForegroundColor Green
} else {
    Write-Host "[WARN] Redis not available." -ForegroundColor Yellow
    Write-Host "     Option 1: Install Redis for Windows (Memurai or WSL)" -ForegroundColor Yellow
    Write-Host "     Option 2: App will use in-memory cache as fallback" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "--- Setting up environment ---" -ForegroundColor Cyan

# Copy .env.example to .env if not exists
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "[OK] Created .env from .env.example" -ForegroundColor Green
    Write-Host "     Edit .env and set your OPENAI_API_KEY" -ForegroundColor Yellow
} else {
    Write-Host "[OK] .env already exists" -ForegroundColor Green
}

# Install Node dependencies
Write-Host ""
Write-Host "--- Installing Node.js dependencies ---" -ForegroundColor Cyan
pnpm install

# Setup Python virtual environment
Write-Host ""
Write-Host "--- Setting up Python environment ---" -ForegroundColor Cyan
Push-Location services/geoengine
if (-not (Test-Path ".venv")) {
    python -m venv .venv
    Write-Host "[OK] Created Python virtual environment" -ForegroundColor Green
}
& .venv/Scripts/activate
pip install -r requirements.txt 2>$null
Pop-Location

# Build shared types
Write-Host ""
Write-Host "--- Building shared types ---" -ForegroundColor Cyan
pnpm --filter @geosim/shared-types build

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Start development:" -ForegroundColor Cyan
Write-Host "  API:      pnpm dev:api" -ForegroundColor White
Write-Host "  Web:      pnpm dev:web" -ForegroundColor White
Write-Host "  GeoEngine: cd services/geoengine && .venv\Scripts\activate && uvicorn main:app --reload --port 8000" -ForegroundColor White
Write-Host "  All:      pnpm dev" -ForegroundColor White
