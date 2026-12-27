@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" -Style ascii
if errorlevel 1 (
 echo Wex requires Node.js 20 or newer.
 pause
)
