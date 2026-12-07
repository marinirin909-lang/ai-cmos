#!/usr/bin/env python3
"""AI-CMOS server — real backend for the Punchline Republic dashboard.

Stdlib only. Serves the app + a JSON API backed by ai-cmos/data/*.json.
Every mutation is appended to data/execution_log.jsonl (audit trail).
Metrics are accepted ONLY when the owner supplies real numbers.
"""
import json
import threading
from datetime import datetime, timezone
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
LOCK = threading.Lock()

CALENDAR_TRANSITIONS = {
    "PLANNED": ["IN_PRODUCTION", "REVISION_REQUIRED"],
    "IN_PRODUCTION": ["IN_REVIEW"],
    "IN_REVIEW": ["PENDING_APPROVAL", "REVISION_REQUIRED"],
    "REVISION_REQUIRED": ["IN_PRODUCTION"],
    "PENDING_APPROVAL": ["APPROVED", "REVISION_REQUIRED"],
    "APPROVED": ["SCHEDULED", "PUBLISHED"],
    "SCHEDULED": ["PUBLISHED", "PLANNED"],
    "PUBLISHED": ["ANALYZING"],
    "ANALYZING": ["ARCHIVED"],
    "ARCHIVED": [],
}
IDEA_STATUSES = ["IDEA", "PLANNED", "PRODUCTION", "KILLED"]
METRIC_FIELDS = ["views", "likes", "comments", "shares", "new_followers"]

MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".zip": "application/zip",
}


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def load(name: str):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


def save(name: str, obj) -> None:
    tmp = DATA / (name + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")
    tmp.replace(DATA / name)


def audit(action: str, target: str, detail: str = "") -> None:
    rec = {"ts": now(), "actor": "owner-ui", "action": action, "target": target, "detail": detail}
    with open(DATA / "execution_log.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def build_state() -> dict:
    calendar = load("calendar.json")
    ideas = load("ideas.json")
    approvals = load("approvals.json")
    production = load("production.json")
    performance = load("performance.json")
    settings = load("settings.json")

    for e in calendar:
        e["allowed_next"] = CALENDAR_TRANSITIONS.get(e["status"], [])

    entries = performance.get("entries", [])
    agg = {"entries": len(entries), "views": None, "likes": None, "comments": None,
           "shares": None, "new_followers": None, "breakouts": None, "best": None}
    if entries:
        for f in ["views", "likes", "comments", "shares", "new_followers"]:
            vals = [e.get(f) for e in entries if isinstance(e.get(f), (int, float))]
            agg[f] = sum(vals) if vals else None
        agg["breakouts"] = sum(1 for e in entries if (e.get("views") or 0) >= 1_000_000)
        best = max(entries, key=lambda e: e.get("views") or 0)
        agg["best"] = {"content_id": best.get("content_id"), "views": best.get("views"), "date": best.get("date")}

    published = sum(1 for e in calendar if e["status"] == "PUBLISHED")
    pending_approvals = sum(1 for a in approvals if a["pending"])

    return {
        "server_time": now(),
        "settings": settings,
        "calendar": calendar,
        "ideas": ideas,
        "approvals": approvals,
        "production": production,
        "performance": {"note": performance.get("note", ""), "entries": entries, "aggregates": agg},
        "stats": {
            "posts_total": len(calendar),
            "posts_published": published,
            "ideas_total": len(ideas),
            "approvals_pending": pending_approvals,
        },
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "AI-CMOS/1.0"

    # ── plumbing ──────────────────────────────────────────────
    def log_message(self, fmt, *args):
        pass  # quiet

    def _json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _err(self, msg, code=400):
        self._json({"error": msg}, code)

    def _body(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > 1_000_000:
            return None
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return None

    # ── GET ───────────────────────────────────────────────────
    def do_GET(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path == "/api/health":
            return self._json({"ok": True, "time": now()})
        if path == "/api/state":
            try:
                with LOCK:
                    return self._json(build_state())
            except Exception as e:
                return self._err(f"state read failed: {e}", 500)

        # static files
        if path in ("/", "/app"):
            return self._redirect("/app/")
        if path.startswith("/app/"):
            rel = path[len("/app/"):]
            base = ROOT / "app"
        else:
            rel = path.lstrip("/")
            base = ROOT
        target = (base / rel).resolve()
        if not str(target).startswith(str(ROOT.resolve())):
            return self._err("forbidden", 403)
        if target.is_dir():
            target = target / "index.html"
        if not target.is_file():
            return self._err("not found", 404)
        ctype = MIME.get(target.suffix.lower(), "application/octet-stream")
        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _redirect(self, to):
        self.send_response(302)
        self.send_header("Location", to)
        self.end_headers()

    # ── POST ──────────────────────────────────────────────────
    def do_POST(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        body = self._body()
        if body is None:
            return self._err("invalid JSON body")

        try:
            if path.startswith("/api/calendar/"):
                return self._calendar_update(path.split("/api/calendar/", 1)[1], body)
            if path.startswith("/api/approvals/"):
                return self._approval_update(path.split("/api/approvals/", 1)[1], body)
            if path == "/api/ideas":
                return self._idea_create(body)
            if path.startswith("/api/ideas/"):
                return self._idea_update(path.split("/api/ideas/", 1)[1], body)
            if path == "/api/metrics":
                return self._metrics_create(body)
        except Exception as e:
            return self._err(f"server error: {e}", 500)
        return self._err("unknown endpoint", 404)

    def _calendar_update(self, cid: str, body: dict):
        new_status = str(body.get("status", "")).upper()
        with LOCK:
            cal = load("calendar.json")
            entry = next((e for e in cal if e["id"] == cid), None)
            if not entry:
                return self._err(f"unknown content id {cid}", 404)
            allowed = CALENDAR_TRANSITIONS.get(entry["status"], [])
            if new_status == entry["status"]:
                return self._json({"ok": True, "entry": entry, "note": "unchanged"})
            if new_status not in allowed:
                return self._err(f"transition {entry['status']} → {new_status} not allowed (allowed: {allowed})")
            if new_status == "PUBLISHED":
                url = body.get("url")
                if url is not None and not isinstance(url, str):
                    return self._err("url must be a string")
                entry["url"] = url or None
                entry["published_at"] = now()
            entry["status"] = new_status
            entry["updated_at"] = now()
            save("calendar.json", cal)
            audit("calendar.status", cid, f"{entry['title']}: → {new_status}" + (f" url={entry.get('url')}" if new_status == "PUBLISHED" else ""))
        return self._json({"ok": True, "entry": entry})

    def _approval_update(self, aid: str, body: dict):
        action = body.get("action")
        if action not in ("done", "approve"):
            return self._err("action must be 'done' or 'approve'")
        with LOCK:
            approvals = load("approvals.json")
            item = next((a for a in approvals if a["id"] == aid), None)
            if not item:
                return self._err(f"unknown approval {aid}", 404)
            if not item["pending"]:
                return self._json({"ok": True, "item": item, "note": "already decided"})
            item["pending"] = False
            label = "DONE" if action == "done" else "APPROVED"
            item["decided"] = f"{label} {now()[:10]} (via dashboard)"
            save("approvals.json", approvals)
            audit("approval.decided", aid, f"{item['item']}: {label}")
            # permanent record in the knowledge base
            try:
                qpath = ROOT / "approvals" / "APPROVAL_QUEUE.md"
                line = f"- {now()} — {item['item']}: **{label}** (recorded via dashboard)\n"
                with open(qpath, "a", encoding="utf-8") as f:
                    f.write(line)
            except Exception:
                pass
        return self._json({"ok": True, "item": item})

    def _idea_create(self, body: dict):
        title = str(body.get("title", "")).strip()
        pillar = str(body.get("pillar", "")).strip()
        hook = str(body.get("hook", "")).strip()
        if not title or pillar not in IDEA_STATUSES[:0] + ["relatable", "trend", "bilingual", "interactive", "lore", "brand"]:
            return self._err("title required; pillar must be one of relatable/trend/bilingual/interactive/lore/brand")
        if not hook:
            return self._err("hook required")
        with LOCK:
            ideas = load("ideas.json")
            nums = [int(i["id"].split("-")[1]) for i in ideas if i["id"].startswith("PR-") and i["id"].split("-")[1].isdigit()]
            new_id = f"PR-{max(nums, default=0) + 1:03d}"
            idea = {"id": new_id, "title": title, "pillar": pillar, "hook": hook, "status": "IDEA"}
            ideas.append(idea)
            save("ideas.json", ideas)
            audit("idea.created", new_id, f"{title} [{pillar}]")
        return self._json({"ok": True, "idea": idea})

    def _idea_update(self, iid: str, body: dict):
        status = str(body.get("status", "")).upper()
        if status not in IDEA_STATUSES:
            return self._err(f"status must be one of {IDEA_STATUSES}")
        with LOCK:
            ideas = load("ideas.json")
            idea = next((i for i in ideas if i["id"] == iid), None)
            if not idea:
                return self._err(f"unknown idea {iid}", 404)
            old = idea["status"]
            idea["status"] = status
            save("ideas.json", ideas)
            audit("idea.status", iid, f"{idea['title']}: {old} → {status}")
        return self._json({"ok": True, "idea": idea})

    def _metrics_create(self, body: dict):
        cid = str(body.get("content_id", "")).strip()
        date = str(body.get("date", "")).strip()
        if not cid or not date:
            return self._err("content_id and date are required")
        try:
            datetime.strptime(date, "%Y-%m-%d")
        except ValueError:
            return self._err("date must be YYYY-MM-DD")
        values = {}
        for f in METRIC_FIELDS:
            if f in body and body[f] not in (None, ""):
                try:
                    v = int(body[f])
                except (TypeError, ValueError):
                    return self._err(f"{f} must be an integer")
                if v < 0:
                    return self._err(f"{f} must be >= 0")
                values[f] = v
        if "views" not in values:
            return self._err("views is required — enter real numbers from platform analytics only")
        with LOCK:
            cal = load("calendar.json")
            if not any(e["id"] == cid for e in cal):
                return self._err(f"unknown content id {cid} — metrics attach to scheduled content")
            perf = load("performance.json")
            entry = {"recorded_at": now(), "content_id": cid, "date": date, "source": "owner-entered", **values}
            perf.setdefault("entries", []).append(entry)
            save("performance.json", perf)
            audit("metrics.recorded", cid, f"{date}: views={values.get('views')}" + (f" likes={values['likes']}" if "likes" in values else ""))
        return self._json({"ok": True, "entry": entry})


def main():
    DATA.mkdir(exist_ok=True)
    for name in ("calendar.json", "ideas.json", "approvals.json", "production.json",
                 "performance.json", "settings.json"):
        if not (DATA / name).exists():
            raise SystemExit(f"missing data file: data/{name}")
    host, port = "0.0.0.0", 8080
    httpd = ThreadingHTTPServer((host, port), Handler)
    print(f"AI-CMOS server running on http://{host}:{port}  (app: /app/)")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
