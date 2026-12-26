@echo off
setlocal
title Kasse - Anruf-Helfer einrichten
rem ================================================================
rem  Richtet die Anruferkennung (FRITZ!Box) fuer die Kasse ein:
rem  1. installiert Node.js, falls noetig
rem  2. laedt den Anruf-Helfer nach %LOCALAPPDATA%\KasseAnrufe
rem  3. startet ihn unsichtbar bei jedem Windows-Start
rem ================================================================
set "DIR=%LOCALAPPDATA%\KasseAnrufe"
set "URL=https://longle-cmd.github.io/songsinh-kasse/anrufe.js"
if not exist "%DIR%" mkdir "%DIR%"

echo.
echo [1/3] Node.js pruefen ...
set "NODE="
for /f "delims=" %%i in ('where node 2^>nul') do if not defined NODE set "NODE=%%i"
if not defined NODE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE (
  echo      Node.js wird installiert - bitte ggf. mit "Ja" bestaetigen ...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
)
if not defined NODE (
  echo      Node.js konnte nicht installiert werden. Bitte von https://nodejs.org "LTS" installieren
  echo      und diese Datei danach noch einmal starten.
  pause
  exit /b 1
)

echo [2/3] Anruf-Helfer laden ...
if exist "%~dp0anrufe.js" (
  copy /y "%~dp0anrufe.js" "%DIR%\anrufe.js" >nul
) else (
  powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing '%URL%' -OutFile '%DIR%\anrufe.js'"
)
if not exist "%DIR%\anrufe.js" (
  echo      Download fehlgeschlagen. Internetverbindung pruefen.
  pause
  exit /b 1
)

echo [3/3] Autostart einrichten und starten ...
> "%DIR%\start.vbs" echo CreateObject("WScript.Shell").Run """%NODE%"" ""%DIR%\anrufe.js""", 0, False
copy /y "%DIR%\start.vbs" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Kasse-Anrufe.vbs" >nul
wscript "%DIR%\start.vbs"
timeout /t 2 /nobreak >nul

echo.
echo  Fertig! Der Anruf-Helfer laeuft jetzt und startet automatisch mit Windows.
echo.
echo  Noch einmalig noetig: an einem Telefon der FRITZ!Box  #96*5*  waehlen
echo  (schaltet den Anrufmonitor der FRITZ!Box ein).
echo.
echo  Danach in der Kasse: Einstellungen - Anrufe - Haken setzen - Speichern.
echo.
pause
