@echo off
title Kasse als Edge-App einrichten
set "E=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%E%" set "E=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%E%" (
  echo Microsoft Edge wurde nicht gefunden.
  pause
  exit /b 1
)
powershell -NoProfile -Command "$s=New-Object -ComObject WScript.Shell; foreach($d in [Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs')){$l=$s.CreateShortcut($d+'\Kasse.lnk'); $l.TargetPath=$env:E; $l.Arguments='--app=https://longle-cmd.github.io/songsinh-kasse/'; $l.IconLocation=$env:E+',0'; $l.Description='Song Sinh Kasse'; $l.Save()}"
echo.
echo Fertig! Auf dem Desktop und im Startmenue liegt jetzt "Kasse".
echo Die Kasse oeffnet sich jetzt einmal. Zum Anheften: Rechtsklick auf das
echo Kasse-Symbol unten in der Taskleiste - "An Taskleiste anheften".
echo.
start "" "%E%" --app=https://longle-cmd.github.io/songsinh-kasse/
pause
