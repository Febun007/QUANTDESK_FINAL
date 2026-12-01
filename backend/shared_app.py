from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_caching import Cache
from werkzeug.middleware.proxy_fix import ProxyFix

import os

# ── Resolve the React build directory ──────────────────────────────────────
# Works both locally (frontend/build) and on Render (same relative path after
# the build step in render.yaml runs `cd frontend && npm run build`).
frontend_build = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../frontend/build")
)

app = Flask(__name__, static_folder=frontend_build, static_url_path="/")


@app.after_request
def add_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "base-uri 'self'; "
        "object-src 'none'; "
        "script-src 'self'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com data:; "
        "img-src 'self' data: blob:; "
        "media-src 'self' blob:; "
        "connect-src 'self'; "
        "frame-src 'none'; "
        "frame-ancestors 'none'; "
        "form-action 'self'"
    )
    return response


# Trust forwarded client IPs only when the deployment is behind a configured,
# trusted proxy chain. Render uses one proxy by default.
try:
    trusted_proxy_count = int(os.getenv("TRUSTED_PROXY_COUNT", "0"))
except ValueError as exc:
    raise RuntimeError("TRUSTED_PROXY_COUNT must be a non-negative integer.") from exc
if trusted_proxy_count < 0:
    raise RuntimeError("TRUSTED_PROXY_COUNT must be a non-negative integer.")
if trusted_proxy_count:
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=trusted_proxy_count)

# ── CORS — allow all origins when running locally (tunnel support) ─────────
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*")

# If wildcard or not set, allow all (needed for Cloudflare tunnel URLs)
if _raw_origins.strip() == "*" or not _raw_origins.strip():
    CORS(app, origins="*", supports_credentials=False)
else:
    _allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]
    # Also allow Render service URL automatically
    _render_url = os.getenv("RENDER_EXTERNAL_URL", "")
    if _render_url and _render_url not in _allowed_origins:
        _allowed_origins.append(_render_url)
    CORS(app, origins=_allowed_origins, supports_credentials=True)

cache = Cache(app, config={
    "CACHE_TYPE":            "SimpleCache",
    "CACHE_DEFAULT_TIMEOUT": 300,
})

# ── Security Headers ───────────────────────────────────────────────────────
_CSP_POLICY = "; ".join([
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
])


@app.after_request
def add_security_headers(response):
    """Attach standard HTTP security headers to every response."""
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault(
        "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
    )
    response.headers.setdefault("Content-Security-Policy", _CSP_POLICY)
    if request.is_secure or request.headers.get("X-Forwarded-Proto") == "https":
        response.headers.setdefault(
            "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
        )
    return response

if not os.path.exists(frontend_build):
    print(
        "[Flask] WARNING: frontend/build not found. "
        "Run `cd frontend && npm run build` first."
    )


# ── Catch-all: serve React app (supports client-side routing) ──────────────
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path):
    # Serve real static files (JS, CSS, images …)
    target = os.path.join(app.static_folder, path)
    if path and os.path.exists(target):
        return send_from_directory(app.static_folder, path)
    # Fall back to index.html for every React route
    return send_from_directory(app.static_folder, "index.html")
