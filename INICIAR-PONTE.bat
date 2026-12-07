@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Ponte ChatGPT - Estudio Short Cartoon
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Instale a versao LTS em https://nodejs.org e rode este arquivo de novo.
  start https://nodejs.org
  pause
  exit /b 1
)
if not exist ponte\cloudflared.exe (
  echo Baixando o cloudflared ^(cria o endereco publico para o ChatGPT^)...
  powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile 'ponte\cloudflared.exe' } catch { Write-Host $_.Exception.Message }"
)
echo.
echo Deixe esta janela ABERTA enquanto usar o ChatGPT com o estudio.
echo.
node ponte\servidor.mjs
pause
