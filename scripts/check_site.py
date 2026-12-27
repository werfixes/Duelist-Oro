"""Перевірка оболонки, документів, модулів і ресурсів на локальному сервері."""
import json
from html.parser import HTMLParser
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.parse import quote, urljoin, urlsplit
from urllib.request import ProxyHandler, build_opener

from site_server import HOST, Handler, SITE, inside, modules, library


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag in ("script", "img", "source", "iframe"):
            url = fields.get("src")
        elif (tag == "link" and fields.get("rel") in ("stylesheet", "icon")) or (
            tag == "a" and "download" in fields
        ):
            url = fields.get("href")
        else:
            return
        if url and not url.startswith("data:"):
            self.urls.add(url)


def check():
    items, docs = modules(), library()
    if len(items) != len(list((SITE / "modules").glob("*/manifest.json"))):
        raise AssertionError("Некоректний маніфест модуля")
    if inside(SITE, "../BUILD.md") is not None:
        raise AssertionError("Шлях виходить за межі сайту")
    with ThreadingHTTPServer((HOST, 0), Handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        origin = f"http://{HOST}:{server.server_port}"
        client = build_opener(ProxyHandler({}))
        try:
            def get(path):
                try:
                    with client.open(origin + path, timeout=5) as response:
                        data = response.read()
                except OSError as exc:
                    raise AssertionError(f"{path} — {exc}") from exc
                if not data:
                    raise AssertionError(f"Порожня відповідь для {path}")
                return data

            catalog = json.loads(get("/api/catalog"))
            if catalog != dict(app="Duelist-Oro", modules=items, docs=docs):
                raise AssertionError("Каталог не відповідає модулям і документам")
            assets = {"/app.js", "/style.css", "/assets/crest.svg",
                      "/assets/duelist.png", "/assets/profile.js"}
            for path in ["/", *(item["url"] for item in items)]:
                parser = Resources()
                parser.feed(get(path).decode("utf-8-sig"))
                parser.close()
                for ref in parser.urls:
                    url = urlsplit(urljoin(origin + path, ref))
                    if (url.scheme, url.netloc) != ("http", f"{HOST}:{server.server_port}"):
                        raise AssertionError(f"Зовнішній ресурс у {path} — {ref}")
                    assets.add(quote(url.path, safe="/%"))
            for path in sorted(assets):
                get(path)
            for name in docs:
                get("/docs/" + quote(name, safe=""))
        finally:
            server.shutdown()
            worker.join()
    print(f"OK — модулів {len(items)}, документів {len(docs)}, ресурсів {len(assets)}")


if __name__ == "__main__":
    check()
