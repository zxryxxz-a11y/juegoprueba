@echo off
title Iniciar MiniFortnite3D
cd /d "%~dp0"
echo Iniciando juego...
npm start
if errorlevel 1 (
  echo.
  echo No se pudo iniciar el juego. Ejecuta primero install-windows.bat
  pause
  exit /b 1
)
