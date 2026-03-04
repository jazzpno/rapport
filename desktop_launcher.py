#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
import argparse
import os
import socket
import sys
import threading
import time
import traceback
import webbrowser


def resolve_base_dir() -> Path:
    candidates = []
    if getattr(sys, "frozen", False):
        meipass = getattr(sys, "_MEIPASS", None)
        if meipass:
            candidates.append(Path(meipass))
        executable = getattr(sys, "executable", "")
        if executable:
            candidates.append(Path(executable).resolve().parent)
    candidates.append(Path(__file__).resolve().parent)
    candidates.append(Path.cwd())

    for candidate in candidates:
        if (candidate / "index.html").exists() and (candidate / "app.js").exists():
            return candidate
    return candidates[0]


BASE_DIR = resolve_base_dir()
LOG_PATH = (
    Path(getattr(sys, "executable", "")).resolve().parent / "launcher.log"
    if getattr(sys, "frozen", False) and getattr(sys, "executable", "")
    else BASE_DIR / "launcher.log"
)


def log(message: str):
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {message}"
    try:
        if getattr(sys, "stdout", None):
            print(line, flush=True)
    except Exception:
        pass
    try:
        with LOG_PATH.open("a", encoding="utf-8") as fp:
            fp.write(line + "\n")
    except Exception:
        pass


class OfflineHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        parsed = urlparse(getattr(self, "path", "") or "")
        if not parsed.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        # In --windowed PyInstaller mode, stderr may be unavailable.
        # Avoid broken request handling caused by default stderr logging.
        try:
            message = fmt % args if args else fmt
        except Exception:
            message = str(fmt)
        log(f"{self.client_address[0]} {message}")


def pick_port(preferred_port: int) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("127.0.0.1", preferred_port))
            return preferred_port
        except OSError:
            sock.bind(("127.0.0.1", 0))
            return int(sock.getsockname()[1])


def open_browser(url: str):
    time.sleep(0.3)
    webbrowser.open(url)


def main():
    try:
        parser = argparse.ArgumentParser(description="GCAF travel expense offline launcher")
        parser.add_argument("--host", default="127.0.0.1")
        parser.add_argument("--port", type=int, default=4174)
        parser.add_argument("--no-browser", action="store_true")
        args = parser.parse_args()

        os.chdir(BASE_DIR)

        port = pick_port(args.port)
        server = ThreadingHTTPServer((args.host, port), OfflineHandler)
        url = f"http://{args.host}:{port}"

        log(f"Serving offline app on {url}")
        log(f"Base dir: {BASE_DIR}")
        log(
            "Assets: "
            f"index.html={ (BASE_DIR / 'index.html').exists() }, "
            f"styles.css={ (BASE_DIR / 'styles.css').exists() }, "
            f"app.js={ (BASE_DIR / 'app.js').exists() }"
        )

        if not args.no_browser:
            threading.Thread(target=open_browser, args=(url,), daemon=True).start()

        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.server_close()
        return 0
    except Exception:
        log("Launcher crashed with exception:")
        log(traceback.format_exc())
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
