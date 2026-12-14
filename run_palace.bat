@echo off
REM Open the Ricci Memory Palace in your default browser. Works offline.
REM Same page as run_palace.ps1 and as the phone copy (dist\ricci-palace.html is built from it).
cd /d "%~dp0"
if not exist "web\data\ricci-data.js" (
  echo web\data\ricci-data.js is missing. Run:  git pull
  pause
  exit /b 1
)
start "" "%~dp0web\index.html"
