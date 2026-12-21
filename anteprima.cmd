@echo off
rem Build del gioco e apertura nel browser, per vedere i progressi
cd /d "%~dp0"
set PATH=C:\Users\Jaki1\tools\node-v24.19.0-win-x64;%PATH%
node build.mjs && start "" "Midnight Rebels.html"
