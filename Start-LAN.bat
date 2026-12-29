@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 18 or newer on this computer and reopen Start-LAN.bat.
  echo https://nodejs.org/
  pause
  exit /b 1
)
echo Open the Player 1 address below in your browser.
node host.cjs
pause
