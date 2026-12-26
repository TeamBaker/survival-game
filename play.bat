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
rem Dedicated profile = factory-default settings, so the everyday browser's GPU-off setting never applies.
set FLAGS=--no-first-run --no-default-browser-check --user-data-dir="%~dp0.game-profile" --ignore-gpu-blocklist http://localhost:8081
for %%B in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if exist %%B if not defined BROWSER set "BROWSER=%%~B"
if defined BROWSER (start "" "%BROWSER%" %FLAGS%) else start "" http://localhost:8081
echo playing at http://localhost:8081 - closing the server window stops the game
