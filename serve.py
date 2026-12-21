"""Local server for the Multiverse Watch Guide that never lets the browser cache files.
Run:  python serve.py   then open http://localhost:8642
"""
import http.server
import functools
import os


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(NoCacheHandler, directory=here)
    port = int(os.environ.get("PORT", 8642))  # set PORT to run a second copy alongside
    print(f"Serving on http://localhost:{port}", flush=True)
    http.server.ThreadingHTTPServer(("", port), handler).serve_forever()
