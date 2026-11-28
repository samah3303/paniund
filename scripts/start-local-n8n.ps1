# =========================================================
# Launch local n8n with .env.n8n variables automatically loaded
# =========================================================

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Starting paniund Local n8n Automation Engine" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$envFile = Join-Path $PSScriptRoot "..\.env.n8n"
if (Test-Path $envFile) {
    Write-Host "Loading environment variables from .env.n8n..." -ForegroundColor Yellow
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $parts = $line -split "=", 2
            $key = $parts[0].Trim()
            $val = $parts[1].Trim()
            [System.Environment]::SetEnvironmentVariable($key, $val, "Process")
            Write-Host "  [+] Loaded $key" -ForegroundColor DarkGray
        }
    }
} else {
    Write-Warning ".env.n8n not found. Using default process environment."
}

Write-Host "`nLaunching n8n..." -ForegroundColor Green
npx n8n
