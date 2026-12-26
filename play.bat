@echo off
cd /d "%~dp0"
rem Pick a runtime: Python launcher, then python, then node.
set RUN=
where py >nul 2>nul && set "RUN=py -3 server.py"
if not defined RUN where python >nul 2>nul && set "RUN=python server.py"
if not defined RUN where node >nul 2>nul && set "RUN=node server.js"
if not defined RUN (
  echo Install Python 3 or Node.js
  pause
  exit /b 1
)
start "Survival Game" /min cmd /c "%RUN%"
timeout /t 2 /nobreak >nul
start "" http://localhost:8081
echo playing at http://localhost:8081 - closing the server window stops the game
