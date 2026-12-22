@echo off
title Midnight Rebels - server online
cd /d "%~dp0server"
where node >nul 2>nul || set "PATH=%USERPROFILE%\tools\node-v24.19.0-win-x64;%PATH%"
where node >nul 2>nul || (echo Serve Node.js: scaricalo da https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install --omit=dev
node src/index.js
pause
