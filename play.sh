#!/usr/bin/env bash
# Double-click-and-play helper: start the local server and open the browser.
cd "$(dirname "$0")" || exit 1
URL=http://localhost:8081

opener() { open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null; }
up() { curl -s -o /dev/null --max-time 1 "$URL/" 2>/dev/null; }

# Already running (e.g. started earlier): just open it.
if up; then opener; exit 0; fi

if command -v python3 >/dev/null 2>&1; then python3 server.py &
elif command -v python >/dev/null 2>&1; then python server.py &
elif command -v node >/dev/null 2>&1; then node server.js &
else echo "Install Python 3 or Node.js to play."; exit 1
fi
PID=$!

for _ in 1 2 3 4 5 6 7 8 9 10; do
  sleep 0.5
  kill -0 $PID 2>/dev/null || break
  up && break
done
if ! kill -0 $PID 2>/dev/null; then
  echo "Server failed to start - is port 8081 used by something else?"; exit 1
fi
opener
echo "Playing at $URL - close this terminal (or Ctrl+C) to stop."
# Waiting keeps the server tied to this terminal; Ctrl+C stops it too.
trap 'kill $PID 2>/dev/null' INT TERM
wait $PID
