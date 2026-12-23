@echo off
chcp 65001 >nul
rem retirer l'assistant commutateur d'antennes de la Remote Station (demande les droits administrateur)
net session >nul 2>&1 || (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
title Remote Station - retirer l'assistant antennes
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0installer-antennes.ps1" -Retirer
echo.
pause
