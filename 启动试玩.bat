@echo off
cd /d "%~dp0"
if not exist "dist\index.html" call npm run build
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\lan-hint.ps1"
