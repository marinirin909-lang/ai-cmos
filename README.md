# AI-CMOS

**AI Content Management Operating System** — an autonomous AI content department workspace: research, strategy, calendars, campaigns, production assets, approvals, and reports.

> **Standalone project.** This repository was created fresh on 2026-12-06 with its own initial commit. It has **no history, no affiliation, and no connection** to any previous repository or project.

## Repository structure

| Folder | Contents |
|---|---|
| `kb/` | Knowledge base — business profile, brand voice, content pillars |
| `strategy/` | Approved content strategy |
| `campaigns/` | BREAKOUT SZN integrated campaign brief |
| `calendar/` | Month 1 editorial calendar (24 posts) |
| `ideas/` | Idea bank (33 concepts) |
| `production/` | Approved video scripts + cover assets (PR-001…003) |
| `research/` | Competitor analysis (MY/SEA comedy short-form) |
| `approvals/` | Approval queue, publishing policy (POL-PUB-001) |
| `reports/` | Management reports |

## Status

- Day 1 complete (2026-12-06) — all core artifacts approved
- Launch: **2026-12-08** · Campaign: BREAKOUT SZN (90-day, 1M+ view goal)
- **Real app live** (2026-12-07): backend + persistent data store

## Running the real app

```bash
cd ai-cmos
python3 server.py        # serves http://localhost:8080/app/
```

- **No dependencies** — Python 3 stdlib only
- State lives in `data/*.json`; every change writes an audit line to `data/execution_log.jsonl`
- Approvals also append to `approvals/APPROVAL_QUEUE.md` (permanent knowledge-base record)
- Calendar statuses follow the approved workflow (validated transitions only)
- Performance metrics are stored **only** when the owner enters real platform numbers — never estimated
- Deploy: run `server.py` on any Python host (VPS, Render, Railway) — the dashboard is the app
