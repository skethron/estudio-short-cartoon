@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Instalar ferramentas - Estudio Short Cartoon
echo Instala: Python 3.11, librosa (batida), whisperx (fala), yt-dlp (baixar links), edge-tts (voz do Antonio) e ffmpeg (video).
echo Leva de 10 a 30 minutos e usa uns 4 GB. So precisa rodar uma vez.
echo.
where py >nul 2>nul
if errorlevel 1 (
  echo Instalando o Python 3.11...
  winget install -e --id Python.Python.3.11 --accept-source-agreements --accept-package-agreements
  if errorlevel 1 ( echo Nao consegui instalar o Python pelo winget. Instale o Python 3.11 em https://www.python.org/downloads/ marcando "Add to PATH" e rode de novo. & start https://www.python.org/downloads/ & pause & exit /b 1 )
)
if not exist venv\Scripts\python.exe (
  echo Criando o ambiente das ferramentas...
  py -3.11 -m venv venv || py -m venv venv
)
venv\Scripts\python -m pip install --upgrade pip
echo Instalando librosa, whisperx e yt-dlp (o whisperx traz o torch, demora)...
venv\Scripts\python -m pip install librosa soundfile yt-dlp whisperx edge-tts
if errorlevel 1 ( echo Falhou a instalacao das bibliotecas. Veja a mensagem acima. & pause & exit /b 1 )
if not exist ffmpeg\bin\ffmpeg.exe (
  echo Baixando o ffmpeg...
  powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip' -OutFile 'ffmpeg.zip'; Expand-Archive -Force 'ffmpeg.zip' 'ffmpeg-tmp'; $d = Get-ChildItem 'ffmpeg-tmp' -Directory | Select-Object -First 1; Move-Item $d.FullName 'ffmpeg'; Remove-Item -Recurse -Force 'ffmpeg-tmp','ffmpeg.zip' } catch { Write-Host $_.Exception.Message }"
)
if not exist ffmpeg\bin\ffmpeg.exe ( echo Nao consegui baixar o ffmpeg. Tentando pelo winget... & winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements )
echo.
echo Pronto. Agora de dois cliques em INICIAR-FERRAMENTAS.bat sempre que for usar o estudio.
pause
