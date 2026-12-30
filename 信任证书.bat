@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在安装证书，Windows 会弹出一个确认框，点「是」就行。
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\trust-cert.ps1"
pause
