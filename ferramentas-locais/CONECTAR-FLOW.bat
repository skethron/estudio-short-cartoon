@echo off
chcp 65001 >nul
setlocal
echo === Conectar Google Flow (flow-mcp) ao Claude Code ===
set "PASTA="
for %%D in ("%USERPROFILE%\flow-mcp" "%USERPROFILE%\Downloads\flow-mcp" "%USERPROFILE%\Desktop\flow-mcp" "%USERPROFILE%\Documents\flow-mcp" "%~dp0..\flow-mcp" "C:\flow-mcp") do (
  if exist "%%~D\package.json" if not defined PASTA set "PASTA=%%~fD"
)
if not defined PASTA (
  echo Nao achei a pasta flow-mcp. Arraste a pasta aqui e tecle Enter:
  set /p PASTA=
)
set "PASTA=%PASTA:"=%"
echo Pasta: %PASTA%
cd /d "%PASTA%" || (echo Pasta invalida & pause & exit /b 1)
if not exist dist\index.js (
  echo Instalando e compilando...
  call npm install || (echo Falhou npm install ^(precisa Node 22+^) & pause & exit /b 1)
  call npm run build || (echo Falhou build & pause & exit /b 1)
)
call claude mcp remove flow --scope user >nul 2>&1
call claude mcp add --scope user flow -- node "%PASTA%\dist\index.js" || (echo Falhou claude mcp add & pause & exit /b 1)
echo.
echo Agora faca o login do Google (abre o Chrome do flow-mcp):
call npm run login
echo.
echo Pronto. Abra uma NOVA conversa no Claude Code e peca: "Verifique minha sessao do Flow".
pause
