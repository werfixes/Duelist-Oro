"""Local, read-only Duelist-Oro module host. Standard library only."""
import argparse
import json
import mimetypes
import re
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
DOCS = {"build": "BUILD.md", "decisions": "DECISIONS.md",
        "todo": "TODO.md", "history": "CHANGELOG.md",
        "concept": "build/concept.md", "archive-check": "build/passive-tree/archive-check.md",
        "mechanics": "research/mechanics/02-01.md", "skill": "build/skills/infernal-step.md",
        "weapon": "build/equipment/oros-sacrifice.md", "defence": "build/defence/balance.md",
        "tests": "tests/core.md"}
HOST = "127.0.0.1"


def inside(base, relative):
    if any(c in relative for c in "\\:\0") or any(
        part.startswith(".") or part.endswith((" ", ".")) for part in relative.split("/")
    ):
        return None
    file = (base / relative).resolve()
    return file if file.is_relative_to(base) and file.is_file() else None


def modules():
    items = []
    for manifest in (SITE / "modules").glob("*/manifest.json"):
        try:
            folder = manifest.parent
            key = folder.name
            if key == "docs" or not re.fullmatch("[a-z0-9-]+", key) or not manifest.resolve().is_relative_to(SITE):
                continue
            m = json.loads(manifest.read_text(encoding="utf-8-sig"))
            if not isinstance(m, dict) or key != m.get("id") or not isinstance(m.get("title"), str):
                continue
            entry = m.get("entry", "index.html")
            if not re.fullmatch(r"[a-zA-Z0-9_-]+\.html", entry) or not inside(folder, entry):
                continue
            items.append(dict(id=key, title=m["title"], description=str(m.get("description","")),
                              version=str(m.get("version","")), order=int(m.get("order",100)),
                              url=f"/modules/{key}/{entry}"))
        except (ValueError, TypeError, OSError, OverflowError):
            continue
    return sorted(items, key=lambda x: (x["order"], x["id"]))


def library():
    docs = dict(DOCS)
    for report in sorted((ROOT / "reports").glob("*"), reverse=True):
        if report.suffix in (".md", ".docx"):
            docs[report.name] = "reports/" + report.name
    return {key: name for key, name in docs.items() if inside(ROOT, name)}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.serve(True)

    def do_HEAD(self):
        self.serve(False)

    def serve(self, body):
        if self.headers.get("Host") not in (f"{HOST}:{self.server.server_port}",
                                            f"localhost:{self.server.server_port}"):
            return self.send_error(403)
        path = unquote(urlsplit(self.path).path)
        if path == "/api/catalog":
            data = json.dumps(dict(app="Duelist-Oro", modules=modules(), docs=library()),
                              ensure_ascii=False).encode()
            kind = "application/json"
        else:
            if path.startswith("/docs/"):
                file = inside(ROOT, library().get(path[6:], ""))
            elif path in ("/", "/index.html", "/style.css", "/app.js") or path.startswith(("/assets/", "/modules/")):
                file = inside(SITE, path[1:] or "index.html")
            else:
                file = None
            if not file:
                return self.send_error(404)
            kind = {".md":"text/plain", ".js":"text/javascript", ".css":"text/css",
                    ".build":"application/octet-stream"}.get(file.suffix)
            kind = kind or mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            data = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", kind + ("; charset=utf-8" if kind.startswith("text/") else ""))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "frame-ancestors 'self'; object-src 'none'; base-uri 'self'")
        self.end_headers()
        if body:
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                # Браузер скасував завантаження під час переходу.
                self.close_connection = True


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("--open", action="store_true")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    url = f"http://{HOST}:{args.port}/"
    try:
        server = ThreadingHTTPServer((HOST, args.port), Handler)
    except OSError:
        with urlopen(url + "api/catalog", timeout=2) as response:
            if json.load(response).get("app") != "Duelist-Oro":
                raise SystemExit("Порт зайнятий іншим застосунком")
        if args.open:
            webbrowser.open(url)
        return
    print(f"Duelist-Oro   {url}   Ctrl+C для зупинки", flush=True)
    if args.open:
        webbrowser.open(url)
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    run()
