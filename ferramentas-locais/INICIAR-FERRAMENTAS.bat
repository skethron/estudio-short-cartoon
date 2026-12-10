@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Ferramentas do Estudio Short Cartoon (deixe aberta)
if not exist venv\Scripts\python.exe ( echo Rode primeiro INSTALAR-FERRAMENTAS.bat & pause & exit /b 1 )
echo Deixe esta janela ABERTA enquanto usa o estudio. Na primeira transcricao o whisperx baixa o modelo de voz (uns 500 MB).
venv\Scripts\python servidor_midia.py
pause
