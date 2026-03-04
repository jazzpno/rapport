#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qsl, urlencode, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
import argparse
import json
import os

TAGO_BASE = "https://apis.data.go.kr/1613000/SuburbsBusInfoService"
KEY_FILE = "tago_service_key.txt"


def load_server_service_key():
    key_from_env = os.environ.get("TAGO_SERVICE_KEY", "").strip()
    if key_from_env:
        return key_from_env

    if os.path.exists(KEY_FILE):
        with open(KEY_FILE, "r", encoding="utf-8") as f:
            key_from_file = f.read().strip()
            if key_from_file:
                return key_from_file

    return ""


class TravelExpenseHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        parsed = urlparse(getattr(self, "path", "") or "")
        if not parsed.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/config":
            self.handle_config()
            return
        if parsed.path.startswith("/api/tago/"):
            self.handle_tago_proxy(parsed)
            return
        super().do_GET()

    def handle_config(self):
        server_key = load_server_service_key()
        payload = json.dumps(
            {"hasServerServiceKey": bool(server_key)},
            ensure_ascii=False,
        ).encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(payload)

    def handle_tago_proxy(self, parsed):
        operation = parsed.path.removeprefix("/api/tago/").strip("/")
        if not operation or "/" in operation:
            self.send_error(400, "Invalid operation")
            return

        server_key = load_server_service_key()
        query_pairs = parse_qsl(parsed.query, keep_blank_values=True)
        has_service_key = any(k == "serviceKey" and v.strip() for k, v in query_pairs)
        if not has_service_key and server_key:
            query_pairs.append(("serviceKey", server_key))
        if not any(k == "_type" for k, _ in query_pairs):
            query_pairs.append(("_type", "json"))

        has_service_key = any(k == "serviceKey" and v.strip() for k, v in query_pairs)
        if not has_service_key:
            payload = json.dumps(
                {
                    "error": "serviceKey missing",
                    "message": "TAGO_SERVICE_KEY 환경변수 또는 tago_service_key.txt 설정이 필요합니다.",
                },
                ensure_ascii=False,
            ).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(payload)
            return

        upstream_query = urlencode(query_pairs, doseq=True)
        upstream_url = f"{TAGO_BASE}/{operation}?{upstream_query}"

        req = Request(
            upstream_url,
            headers={
                "User-Agent": "gcaf-travel-expense-proxy/1.0",
                "Accept": "application/json, text/plain, */*",
            },
        )

        try:
            with urlopen(req, timeout=20) as resp:
                payload = resp.read()
                status_code = resp.getcode()
                content_type = resp.headers.get("Content-Type", "application/json; charset=utf-8")
        except HTTPError as error:
            payload = error.read() or json.dumps({"error": f"HTTP {error.code}"}).encode("utf-8")
            status_code = error.code
            content_type = error.headers.get("Content-Type", "application/json; charset=utf-8")
        except URLError as error:
            payload = json.dumps({"error": f"Upstream unavailable: {error.reason}"}).encode("utf-8")
            status_code = 502
            content_type = "application/json; charset=utf-8"

        self.send_response(status_code)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()


def main():
    parser = argparse.ArgumentParser(description="GCAF travel expense calculator local server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), TravelExpenseHandler)
    key_mode = "ON" if load_server_service_key() else "OFF"
    print(f"Serving on http://{args.host}:{args.port} (server key: {key_mode})")
    server.serve_forever()


if __name__ == "__main__":
    main()
