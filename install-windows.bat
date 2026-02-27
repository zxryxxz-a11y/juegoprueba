@echo off
title Instalar dependencias - MiniFortnite3D
cd /d "%~dp0"
echo Instalando dependencias...
npm install
if errorlevel 1 (
  echo.
  echo Error al instalar dependencias.
  pause
  exit /b 1
)
echo.
echo Dependencias instaladas correctamente.
pause
