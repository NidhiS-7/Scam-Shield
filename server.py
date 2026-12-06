"""Scam Shield server (Python standard library only, no pip packages).

- Serves the static site from ./public
- POST /api/chat    proxies chat to Google Gemini (key stays on the server)
- GET  /api/status  tells the page whether Gemini is configured
- GET  /healthz     health check for Render

Environment variables
  GEMINI_API_KEY   your Google AI Studio key (required for live chat)
  GEMINI_MODEL     default: gemini-2.5-flash
  PORT             set automatically by Render (default 8000)
  HOST             default 0.0.0.0
"""
import json, os, time, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

KEY = os.environ.get("GEMINI_API_KEY", "").strip()
MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
PORT = int(os.environ.get("PORT", "8000"))
HOST = os.environ.get("HOST", "0.0.0.0")
ROOT = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "public"))

TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".js": "application/javascript; charset=utf-8", ".svg": "image/svg+xml",
         ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json",
         ".txt": "text/plain; charset=utf-8"}
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; "
       "frame-ancestors 'none'; base-uri 'none'")

SYSTEM = """You are Shield, a calm scam-safety assistant inside the Scam Shield app.
Help ordinary people understand phishing, fake offers, fraudulent websites, impersonation and social-engineering scams, and decide what to do next.
Rules: be concise (under 150 words unless asked), plain language, short steps. Never ask for or accept OTPs, passwords, PINs or card numbers.
Never claim certainty: say 'likely' or 'matches common scam patterns', and tell the user to verify through the official app, website or number they find themselves.
Default to India-relevant guidance (call 1930, cybercrime.gov.in, the bank helpline on the card) but adapt if the user is elsewhere.
Do not help create scams, phishing content or evade fraud controls; politely decline and offer defensive help.
If scan context is provided, use it. If someone is in active danger or has lost money, lead with the most urgent action."""

HITS = {}


def rate_ok(ip, limit=20, window=60):
    now = time.time()
    if len(HITS) > 5000:
        HITS.clear()
    recent = [t for t in HITS.get(ip, []) if now - t < window]
    recent.append(now)
    HITS[ip] = recent
    return len(recent) <= limit


def ask_gemini(messages, context):
    contents = []
    for m in messages[-10:]:
        role = "model" if m.get("role") == "model" else "user"
        text = str(m.get("text", ""))[:1000]
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    if not contents or contents[-1]["role"] != "user":
        raise ValueError("Send a question first.")
    system = SYSTEM + ("\n\n" + context[:2500] if context else "")
    body = json.dumps({
        "system_instruction": {"parts": [{"text": system}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 700},
    }).encode()
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=body, headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    cand = (data.get("candidates") or [{}])[0]
    text = "".join(p.get("text", "") for p in cand.get("content", {}).get("parts", [])).strip()
    return text or "I couldn’t produce an answer for that. Try rephrasing."


class Handler(BaseHTTPRequestHandler):
    server_version = "ScamShield"

    def _send(self, code, payload, ctype="application/json", extra=None):
        raw = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if ctype.startswith("text/html"):
            self.send_header("Content-Security-Policy", CSP)
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def _ip(self):
        fwd = self.headers.get("X-Forwarded-For", "").split(",")[0].strip()
        return fwd or self.client_address[0]

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/healthz":
            return self._send(200, b"ok", "text/plain")
        if path == "/api/status":
            return self._send(200, {"gemini": bool(KEY), "model": MODEL})
        rel = "index.html" if path == "/" else path.lstrip("/")
        full = os.path.realpath(os.path.join(ROOT, rel))
        ext = os.path.splitext(full)[1].lower()
        if not full.startswith(ROOT + os.sep) or not os.path.isfile(full) or ext not in TYPES:
            return self._send(404, {"error": "Not found"})
        with open(full, "rb") as f:
            cache = "no-cache" if ext == ".html" else "public, max-age=3600"
            self._send(200, f.read(), TYPES[ext], {"Cache-Control": cache})

    def do_POST(self):
        if urlparse(self.path).path != "/api/chat":
            return self._send(404, {"error": "Not found"})
        if not KEY:
            return self._send(503, {"error": "Live chat isn’t configured yet. The server needs a GEMINI_API_KEY."})
        if not rate_ok(self._ip()):
            return self._send(429, {"error": "Too many questions. Wait a minute and try again."})
        try:
            n = int(self.headers.get("Content-Length", 0))
            if n > 20000:
                raise ValueError("Message too large.")
            data = json.loads(self.rfile.read(n) or b"{}")
            msgs = data.get("messages", [])
            if not isinstance(msgs, list):
                raise ValueError("Bad request.")
            self._send(200, {"reply": ask_gemini(msgs, str(data.get("context", "")))})
        except urllib.error.HTTPError as e:
            self._send(502, {"error": f"Gemini returned an error ({e.code}). Check the API key and model name."})
        except (ValueError, json.JSONDecodeError) as e:
            self._send(400, {"error": str(e) or "Bad request."})
        except Exception:
            self._send(502, {"error": "Couldn’t reach Gemini. Try again shortly."})

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    print(f"Scam Shield listening on {HOST}:{PORT} (model {MODEL}, Gemini key {'set' if KEY else 'MISSING'})", flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
