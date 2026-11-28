#!/usr/bin/env python3
"""Start the bundled game locally. Python 3, no extra packages needed."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import threading
import webbrowser


def main():
    root = Path(__file__).resolve().parent / 'dist'
    if not (root / 'index.html').is_file():
        raise SystemExit('Extract the entire ZIP first; dist/index.html is missing.')
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    server = None
    for port in range(8000, 8011):
        try:
            server = ThreadingHTTPServer(('127.0.0.1', port), handler)
            break
        except OSError:
            continue
    if server is None:
        raise SystemExit('Ports 8000-8010 are busy. Close an older game server and retry.')
    url = f'http://127.0.0.1:{server.server_port}/'
    print('Alsakaker is ready:', url, flush=True)
    print('Keep this window open. Press Ctrl+C to stop.', flush=True)
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
