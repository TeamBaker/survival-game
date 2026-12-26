# Survival game

## Desktop app (no browser)

A real window of its own - no Chrome, no browser profile, hardware
acceleration on. Full multi-threaded physics (it serves the game from an
`app://` origin with the same isolation headers as `server.py`).

Run from source (needs Node.js):

    cd desktop
    npm install
    npm start

F11 (or View > Toggle Fullscreen) toggles fullscreen. Esc stays the game's.

Build the Windows app (works from Linux, no wine needed):

    cd desktop && npm run dist-win

That writes `desktop/dist/SurvivalGame-win-x64.zip`. Unzip it anywhere and
double-click `Survival Game.exe`. Saves live in the app's own data folder.

The hosted web link and the `play.sh` / `play.bat` browser way below are
unchanged.

## Play it locally

Clone the repo, then:

- Mac / Linux: `./play.sh`
- Windows: double-click `play.bat`

The launcher opens the game in its own browser window, pre-set to use your
graphics card and completely separate from your everyday browser profile - your
normal browser and its settings are never touched. It is at
http://localhost:8081.

If it is STILL slow in that window, tell me - that points at the machine's
graphics driver itself, which is a different fix.

Closing the server (terminal on Mac/Linux, the minimized "Survival Game"
window on Windows) stops the game.

Needs Python 3 (or Node.js). Nothing else to install. For a different port:

    PORT=9090 python3 server.py

On Windows, run `set PORT=9090` first, then `py -3 server.py`.

Playing on the same computer (localhost) gets the full multi-threaded physics.
Opening the page from a different device on your home network
(http://<your-ip>:8081) works, but the browser limits it to one-thread physics.
The hosted web link is unchanged, so phone testing works as before.

`launch.sh` is gone - it pointed at a different project. Use `play.sh` / `play.bat`.
