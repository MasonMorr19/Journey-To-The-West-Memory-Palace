# Open the Ricci Memory Palace in your default browser. Works offline.
# Same page as run_palace.bat and as the phone copy (dist\ricci-palace.html is built from it).
# If scripts are blocked:  powershell -ExecutionPolicy Bypass -File .\run_palace.ps1
$page = Join-Path $PSScriptRoot 'web\index.html'
if (-not (Test-Path (Join-Path $PSScriptRoot 'web\data\ricci-data.js'))) {
    Write-Host 'web\data\ricci-data.js is missing. Run:  git pull' -ForegroundColor Red
    exit 1
}
Start-Process $page
