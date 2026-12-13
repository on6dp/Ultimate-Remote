@echo off
rem Agent SDR d'Ultimate Remote : relance l'agent s'il s'arrete (mise a jour, coupure)
cd /d "%~dp0"
:boucle
node agent-sdr.js
if %errorlevel%==3 goto fin
timeout /t 5 /nobreak >nul
goto boucle
:fin
echo Un autre agent SDR avec le meme appairage est en service : celui-ci s'arrete.
pause
