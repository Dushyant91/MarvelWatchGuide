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
    print("Serving on http://localhost:8642")
    http.server.ThreadingHTTPServer(("", 8642), handler).serve_forever()
