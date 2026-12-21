@echo off
rem Avvia Qwen Code con il modello locale di Ollama (nessun account, gratis)
set PATH=C:\Users\Jaki1\tools\node-v24.19.0-win-x64;%PATH%
set OPENAI_BASE_URL=http://localhost:11434/v1
set OPENAI_API_KEY=ollama
set OPENAI_MODEL=qwen2.5-coder:1.5b
cd /d "%~dp0"
qwen.cmd --auth-type openai --model qwen2.5-coder:1.5b -i "Leggi QWEN.md e completa tutto il gioco seguendo tutte le regole, un punto alla volta, senza fermarti."
