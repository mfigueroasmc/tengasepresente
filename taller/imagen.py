"""Crea img/AAAA-MM-DD.png, la imagen que se ve al compartir la edición. Requiere playwright."""
import functools, http.server, json, sys, threading, pathlib
from playwright.sync_api import sync_playwright
raiz = pathlib.Path(__file__).resolve().parent.parent
fecha = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(raiz)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    g = b.new_page(viewport={"width": 1200, "height": 630})
    g.goto(f"http://127.0.0.1:{srv.server_port}/ediciones/{fecha}/", wait_until="load")
    g.add_style_tag(content=".cab nav,.lupa,.abre{display:none!important}*{animation:none!important}.cab{position:static;background:var(--tint)}.heroe{height:573px}.heroe .in{height:100%;padding-block:0!important}.heroe h1{font-size:54px!important}.heroe .txt p:last-child{display:none}")
    g.wait_for_timeout(500)
    g.screenshot(path=str(raiz / "img" / f"{fecha}.png"))
