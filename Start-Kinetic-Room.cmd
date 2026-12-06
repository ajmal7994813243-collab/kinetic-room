@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20 or newer from https://nodejs.org and open this launcher again.
  pause
  exit /b 1
)
node server.mjs --open
if errorlevel 1 pause
