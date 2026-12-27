"""Exercise the shell and all registered local entries on a temporary loopback port."""
import json
from threading import Thread
from urllib.request import urlopen
from http.server import ThreadingHTTPServer
from site_server import HOST, Handler, SITE, inside, modules, library


def check():
    items = modules()
    assert len(items) == len(list((SITE / "modules").glob("*/manifest.json"))), "Invalid module"
    assert inside(SITE, "../BUILD.md") is None
    with ThreadingHTTPServer((HOST, 0), Handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            def get(path):
                with urlopen(f"http://{HOST}:{server.server_port}{path}", timeout=5) as response:
                    return response.read()
            assert json.loads(get("/api/catalog"))["modules"] == items
            for path in ["/", "/app.js", "/style.css", "/assets/crest.svg", "/assets/duelist.png"]:
                assert get(path)
            for name in library():
                assert get("/docs/" + name)
            for module in items:
                assert get(module["url"])
        finally:
            server.shutdown()
            worker.join()
    print(f"OK: {len(items)} modules, {len(library())} documents")


if __name__ == "__main__":
    check()
