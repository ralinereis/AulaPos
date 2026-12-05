@echo off
chcp 65001 >nul
title Clinica de Psicologia - Sistema de Gestao
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js nao foi encontrado neste computador.
  echo  Instale a versao LTS em https://nodejs.org e execute este arquivo novamente.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\express" (
  echo Instalando dependencias ^(somente na primeira vez^)...
  call npm install --omit=dev
  if errorlevel 1 (
    echo Falha ao instalar as dependencias. Verifique a conexao com a internet.
    pause
    exit /b 1
  )
)

if "%PORT%"=="" set PORT=3000
start "" /b cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:%PORT%"
node server.js
echo.
echo O sistema foi encerrado.
pause
