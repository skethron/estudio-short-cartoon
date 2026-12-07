#!/bin/sh
# Mac, Linux ou Android (Termux): precisa do Python 3.
cd "$(dirname "$0")"
echo "Estudio Short Cartoon em http://localhost:8765/index.html  (Ctrl+C para parar)"
( sleep 1; (command -v xdg-open >/dev/null && xdg-open http://localhost:8765/index.html) || (command -v open >/dev/null && open http://localhost:8765/index.html) || (command -v termux-open-url >/dev/null && termux-open-url http://localhost:8765/index.html) ) >/dev/null 2>&1 &
python3 -m http.server 8765 --bind 127.0.0.1
