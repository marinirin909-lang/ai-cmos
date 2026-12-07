/* AI-CMOS real app — API-driven frontend (no embedded dummy data) */
const $ = (s, el = document) => el.querySelector(s);
const view = $("#view");

const PILLAR_LABEL = { relatable: "Relatable", trend: "Trend", bilingual: "Bilingual", interactive: "Interactive", lore: "Lore", brand: "Brand" };
const IDEA_STATUSES = ["IDEA", "PLANNED", "PRODUCTION", "KILLED"];
const DOCS = [
  { label: "Business Profile", path: "../kb/BUSINESS_PROFILE.md" },
  { label: "Brand Voice", path: "../kb/BRAND_VOICE.md" },
  { label: "Content Pillars", path: "../kb/CONTENT_PILLARS.md" },
  { label: "Content Strategy", path: "../strategy/CONTENT_STRATEGY.md" },
  { label: "Campaign — BREAKOUT SZN", path: "../campaigns/BREAKOUT_SZN_CAMPAIGN.md" },
  { label: "Calendar — Month 1 (v2)", path: "../calendar/MONTH1_CALENDAR.md" },
  { label: "Idea Bank (33)", path: "../ideas/IDEA_BANK.md" },
  { label: "Competitor Analysis", path: "../research/COMPETITOR_ANALYSIS.md" },
  { label: "Publishing Policy (POL-PUB-001)", path: "../approvals/PUBLISHING_POLICY.md" },
  { label: "Approval Queue", path: "../approvals/APPROVAL_QUEUE.md" },
  { label: "Day 1 Report", path: "../reports/DAY1_REPORT_2026-12-06.md" },
  { label: "Script — PR-001", path: "../production/PR-001_ONE_MORE_EPISODE.md" },
  { label: "Script — PR-002", path: "../production/PR-002_AUNTY_JOB_INTERVIEW.md" },
  { label: "Script — PR-003", path: "../production/PR-003_BM_SUBTITLES.md" }
];

let S = null; // live server state
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pillarTag = id => `<span class="pillar" style="--c:var(--${id})">${PILLAR_LABEL[id] || id}</span>`;
const fmtDate = d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const nf = n => (n === null || n === undefined ? "—" : Number(n).toLocaleString());

/* ── API ── */
async function api(path, method = "GET", body) {
  const res = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new Error((data && data.error) || `HTTP ${res.status}`);
  return data;
}
async function refresh() { S = await api("/api/state"); }

let toastTimer;
function toast(msg, ok = true) {
  const t = $("#toast");
  t.textContent = msg;
  t.style.borderColor = ok ? "var(--ok)" : "var(--danger)";
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3000);
}

/* ── countdown ── */
function tickCountdown() {
  if (!S) return;
  const b = S.settings.brand;
  const now = new Date();
  const launch = new Date(b.launchDate + "T00:00:00");
  const end = new Date(b.campaignEnd + "T23:59:59");
  let txt;
  if (now < launch) {
    const d = Math.ceil((launch - now) / 864e5);
    txt = `🚀 Launch in ${d} day${d === 1 ? "" : "s"}`;
  } else if (now <= end) {
    const day = Math.floor((now - launch) / 864e5) + 1;
    const total = Math.ceil((end - launch) / 864e5);
    txt = `⚔️ Day ${day}/${total}`;
  } else txt = "📊 Campaign complete";
  $("#countdown").textContent = txt;
}

/* ── routes ── */
const routes = {
  dashboard: { title: "Dashboard", render: renderDashboard },
  calendar: { title: "Content Calendar", render: renderCalendar },
  ideas: { title: "Idea Bank", render: renderIdeas },
  production: { title: "Production", render: renderProduction },
  campaign: { title: "Campaign · BREAKOUT SZN", render: renderCampaign },
  performance: { title: "Performance", render: renderPerformance },
  approvals: { title: "Approvals", render: renderApprovals },
  docs: { title: "Docs", render: renderDocs }
};

function go(route) {
  if (!routes[route]) route = "dashboard";
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("active", b.dataset.route === route));
  $("#page-title").textContent = routes[route].title;
  history.replaceState(null, "", "#/" + route);
  try { routes[route].render(); } catch (e) { view.innerHTML = `<div class="note">Render error: ${esc(e.message)}</div>`; }
}
$("#nav").addEventListener("click", e => {
  const b = e.target.closest("button[data-route]");
  if (b) go(b.dataset.route);
});

async function mutate(fn) {
  try {
    await fn();
    await refresh();
    tickCountdown();
    go((location.hash || "#/dashboard").replace("#/", ""));
    return true;
  } catch (e) {
    toast(e.message, false);
    return false;
  }
}

/* ── dashboard ── */
function renderDashboard() {
  const b = S.settings.brand;
  const st = S.stats;
  const upcoming = S.calendar.filter(c => c.status !== "PUBLISHED" && c.status !== "ARCHIVED").slice(0, 5);
  const done = S.approvals.filter(a => !a.pending).length;
  view.innerHTML = `
    <div class="hero">
      <div>
        <h2>${esc(b.name)} · ${esc(b.campaign)}</h2>
        <p>${esc(b.tagline)}</p>
        <p style="margin-top:8px"><strong>${esc(b.mission)}</strong> · ${esc(b.cadence)} · ${esc(b.budget)}</p>
        <p style="margin-top:6px;font-size:.85rem">Audience: ${esc(b.audience)}</p>
      </div>
      <div class="goal-ring"><div>${esc(b.goal)}<br><span style="font-size:.6rem;color:var(--muted)">GOAL</span></div></div>
    </div>
    <div class="grid c4" style="margin-top:16px">
      <div class="card"><h3>Published</h3><div class="big">${st.posts_published}<span style="color:var(--muted);font-size:1rem">/${st.posts_total}</span></div><div class="sub">Real status from calendar</div></div>
      <div class="card"><h3>Ideas in bank</h3><div class="big">${st.ideas_total}</div><div class="sub">Live from data store</div></div>
      <div class="card"><h3>Approvals pending</h3><div class="big">${st.approvals_pending}</div><div class="sub">${done} decided</div></div>
      <div class="card"><h3>Recorded views</h3><div class="big">${nf(S.performance.aggregates.views)}</div><div class="sub">${S.performance.aggregates.entries} real metric entries</div></div>
    </div>
    <div class="section-title">Next up</div>
    <div class="card" style="padding:0;overflow:auto">
      <table><tbody>
        ${upcoming.map(c => `
          <tr>
            <td class="tid">${c.id}</td>
            <td><strong>${esc(c.title)}</strong>${c.conditional ? ' <span class="cond">⚠ conditional</span>' : ""}</td>
            <td>${pillarTag(c.pillar)}</td>
            <td>${fmtDate(c.date)}</td>
            <td><span class="status ${c.status}">${c.status}</span></td>
          </tr>`).join("") || `<tr><td class="muted">All content published 🎉</td></tr>`}
      </tbody></table>
    </div>`;
}

/* ── calendar (real status transitions) ── */
function renderCalendar() {
  const weeks = {};
  S.calendar.forEach(c => (weeks[c.week] ??= []).push(c));
  view.innerHTML = `
    <div class="note">Live calendar — statuses persist to <code>data/calendar.json</code> with a full audit trail. Transitions follow the approved workflow; publishing requires Policy C conditions.</div>
    ${Object.entries(weeks).map(([w, items]) => `
      <div class="section-title">Week ${w} <span class="muted" style="font-weight:400">— ${items.length} posts</span></div>
      <div class="card" style="padding:0;overflow:auto">
        <table>
          <thead><tr><th>Date</th><th>ID</th><th>Title</th><th>Pillar</th><th>Status (change)</th><th>Link</th></tr></thead>
          <tbody>
            ${items.map(c => `
              <tr>
                <td>${fmtDate(c.date)}</td>
                <td class="tid">${c.id}</td>
                <td><strong>${esc(c.title)}</strong>${c.conditional ? `<div class="cond">⚠ real trend only · fallback ${esc(c.fallback || "")}</div>` : ""}</td>
                <td>${pillarTag(c.pillar)}</td>
                <td>
                  <select class="status-select" data-id="${c.id}">
                    ${[c.status, ...c.allowed_next].map(s => `<option value="${s}" ${s === c.status ? "selected" : ""}>${s}</option>`).join("")}
                  </select>
                </td>
                <td>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener" style="color:var(--ok)">open ↗</a>` : `<span class="muted">—</span>`}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`).join("")}`;
  view.querySelectorAll(".status-select").forEach(sel => {
    sel.onchange = async () => {
      const id = sel.dataset.id;
      const status = sel.value;
      let url;
      if (status === "PUBLISHED") {
        url = prompt("Published URL (paste the post link, or leave blank):") || undefined;
        if (url === null) { renderCalendar(); return; } // cancel
      }
      const ok = await mutate(() => api(`/api/calendar/${id}`, "POST", { status, url }));
      toast(ok ? `${id} → ${status} ✓` : "Update rejected — see message", ok);
    };
  });
}

/* ── ideas ── */
let ideaFilter = "all";
function renderIdeas() {
  view.innerHTML = `
    <div class="card" style="margin-bottom:16px">
      <h3>Add a real idea</h3>
      <form id="idea-form" class="form-row">
        <input name="title" placeholder="Title" required>
        <select name="pillar">
          ${Object.entries(PILLAR_LABEL).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}
        </select>
        <input name="hook" placeholder="Hook (one line)" required style="flex:2">
        <button type="submit" class="btn-approve">+ Add</button>
      </form>
    </div>
    <div class="filters" id="idea-filters">
      ${["all", ...Object.keys(PILLAR_LABEL)].map(f => `
        <button data-f="${f}" class="${ideaFilter === f ? "on" : ""}">${f === "all" ? "All (" + S.ideas.length + ")" : PILLAR_LABEL[f]}</button>`).join("")}
    </div>
    <div class="card" style="padding:0;overflow:auto">
      <table>
        <thead><tr><th>ID</th><th>Title</th><th>Pillar</th><th>Hook</th><th>Status</th></tr></thead>
        <tbody id="idea-rows"></tbody>
      </table>
    </div>`;
  paintIdeaRows();
  $("#idea-filters").onclick = e => {
    const b = e.target.closest("button[data-f]");
    if (!b) return;
    ideaFilter = b.dataset.f;
    document.querySelectorAll("#idea-filters button").forEach(x => x.classList.toggle("on", x.dataset.f === ideaFilter));
    paintIdeaRows();
  };
  $("#idea-form").onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const ok = await mutate(() => api("/api/ideas", "POST", {
      title: fd.get("title"), pillar: fd.get("pillar"), hook: fd.get("hook")
    }));
    toast(ok ? "Idea added ✓" : "Could not add idea", ok);
  };
}
function paintIdeaRows() {
  const rows = S.ideas.filter(i => ideaFilter === "all" || i.pillar === ideaFilter);
  $("#idea-rows").innerHTML = rows.map(i => `
    <tr>
      <td class="tid">${i.id}</td>
      <td><strong>${esc(i.title)}</strong>${i.conditional ? ' <span class="cond">⚠</span>' : ""}</td>
      <td>${pillarTag(i.pillar)}</td>
      <td class="muted">${esc(i.hook)}</td>
      <td>
        <select class="status-select idea-select" data-id="${i.id}">
          ${IDEA_STATUSES.map(s => `<option value="${s}" ${s === i.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
    </tr>`).join("");
  document.querySelectorAll(".idea-select").forEach(sel => {
    sel.onchange = async () => {
      const ok = await mutate(() => api(`/api/ideas/${sel.dataset.id}`, "POST", { status: sel.value }));
      toast(ok ? `${sel.dataset.id} → ${sel.value} ✓` : "Rejected", ok);
    };
  });
}

/* ── production ── */
function renderProduction() {
  view.innerHTML = `
    <div class="note">Approved launch assets — scripts and covers are real files in <code>production/</code>.</div>
    <div class="grid c3">
      ${S.production.map(p => `
        <div class="card prod-card" style="flex-direction:column">
          <img src="${esc(p.cover)}" alt="${p.id} cover" loading="lazy">
          <div class="body">
            <div class="tid">${p.id}</div>
            <h3>${esc(p.title)}</h3>
            <div class="muted" style="font-size:.82rem">📅 ${esc(p.publish)} · ${esc(p.platform)}</div>
            <p style="font-size:.87rem;margin:8px 0 0">“${esc(p.hook)}”</p>
            <div class="twist">🌀 Twist: ${esc(p.twist)}</div>
            <div class="meta-row"><span class="status APPROVED">APPROVED</span><span class="status PLANNED">PLANNED</span></div>
            <a class="btn" href="${esc(p.script)}" target="_blank">Open full script →</a>
          </div>
        </div>`).join("")}
    </div>`;
}

/* ── campaign ── */
function renderCampaign() {
  const st = S.settings;
  view.innerHTML = `
    <div class="hero">
      <div>
        <h2>${esc(st.brand.campaign)}</h2>
        <p>“${esc(st.brand.tagline)}”</p>
        <p style="margin-top:8px;font-size:.88rem">Mission: <strong>${esc(st.brand.mission)}</strong><br>
        Timeline: ${esc(st.brand.launchDate)} → ${esc(st.brand.campaignEnd)} · Audience: ${esc(st.brand.audience)}</p>
      </div>
      <div class="goal-ring"><div>3<br><span style="font-size:.6rem;color:var(--muted)">PHASES</span></div></div>
    </div>
    <div class="section-title">Audience segments</div>
    <div class="grid c3">
      ${st.segments.map(s => `
        <div class="card"><h3>${s.id} · ${esc(s.name)}</h3>
          <div class="big" style="font-size:1.05rem">${esc(s.role)}</div>
          <div class="sub">${esc(s.desc)}</div>
        </div>`).join("")}
    </div>
    <div class="section-title">Content pillars</div>
    <div class="card">
      ${st.pillars.filter(p => p.share > 0).map(p => `
        <div style="display:flex;align-items:center;gap:12px;margin:10px 0">
          ${pillarTag(p.id)}
          <div style="flex:1;height:10px;background:var(--panel-2);border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${p.share}%;background:var(--${p.id})"></div>
          </div>
          <strong style="width:44px;text-align:right">${p.share}%</strong>
          <span class="muted" style="width:170px;font-size:.82rem">${esc(p.role)}</span>
        </div>`).join("")}
    </div>
    <div class="section-title">Phases & gates</div>
    <div class="phases">
      ${st.phases.map(p => `
        <div class="phase"><div class="dates">${esc(p.dates)}</div>
          <h4>${esc(p.name)}</h4><p>${esc(p.focus)}</p>
          <div class="gate">🎯 ${esc(p.gate)}</div>
        </div>`).join("")}
    </div>`;
}

/* ── performance (real metrics only) ── */
function renderPerformance() {
  const P = S.performance;
  const A = P.aggregates;
  const calIds = S.calendar.map(c => c.id);
  view.innerHTML = `
    <div class="note">📊 ${esc(P.note)}</div>
    <div class="grid c4">
      <div class="card"><h3>North star</h3><div class="big">${A.breakouts ?? 0} / 1</div><div class="sub">Breakout videos ≥ 1M views (from recorded metrics)</div></div>
      <div class="card"><h3>Total views</h3><div class="big">${nf(A.views)}</div><div class="sub">${A.entries} metric entries</div></div>
      <div class="card"><h3>Posts published</h3><div class="big">${S.stats.posts_published}</div><div class="sub">of ${S.stats.posts_total} planned</div></div>
      <div class="card"><h3>Best video</h3><div class="big" style="font-size:1.1rem">${A.best ? esc(A.best.content_id) : "—"}</div><div class="sub">${A.best ? nf(A.best.views) + " views · " + esc(A.best.date) : "no data yet"}</div></div>
    </div>

    <div class="section-title">Record real metrics</div>
    <div class="card">
      <form id="metric-form" class="form-row">
        <select name="content_id" required>
          <option value="">Content ID…</option>
          ${calIds.map(id => `<option value="${id}">${id}</option>`).join("")}
        </select>
        <input type="date" name="date" required>
        <input type="number" name="views" min="0" placeholder="Views *" required>
        <input type="number" name="likes" min="0" placeholder="Likes">
        <input type="number" name="comments" min="0" placeholder="Comments">
        <input type="number" name="shares" min="0" placeholder="Shares">
        <input type="number" name="new_followers" min="0" placeholder="New followers">
        <button type="submit" class="btn-approve">Save entry</button>
      </form>
      <div class="muted" style="font-size:.78rem;margin-top:8px">Numbers must come from TikTok Analytics / YouTube Studio / Instagram Insights — the app stores only what you enter.</div>
    </div>

    <div class="section-title">Recorded metrics</div>
    ${P.entries.length ? `
      <div class="card" style="padding:0;overflow:auto">
        <table>
          <thead><tr><th>Date</th><th>Content</th><th>Views</th><th>Likes</th><th>Comments</th><th>Shares</th><th>New followers</th></tr></thead>
          <tbody>
            ${[...P.entries].reverse().map(e => `
              <tr><td class="muted">${esc(e.date)}</td><td class="tid">${esc(e.content_id)}</td>
              <td>${nf(e.views)}</td><td>${nf(e.likes)}</td><td>${nf(e.comments)}</td>
              <td>${nf(e.shares)}</td><td>${nf(e.new_followers)}</td></tr>`).join("")}
          </tbody>
          <tfoot><tr>
            <td><strong>TOTAL</strong></td><td></td>
            <td><strong>${nf(A.views)}</strong></td><td><strong>${nf(A.likes)}</strong></td>
            <td><strong>${nf(A.comments)}</strong></td><td><strong>${nf(A.shares)}</strong></td>
            <td><strong>${nf(A.new_followers)}</strong></td>
          </tr></tfoot>
        </table>
      </div>` : `
      <div class="empty-chart"><div>
        <div style="font-size:2rem">📈</div>
        <strong>No metrics recorded yet</strong>
        <div style="font-size:.85rem;margin-top:6px">Enter your first real numbers above after a video goes live.<br>Nothing is estimated — empty means unavailable.</div>
      </div></div>`}

    <div class="section-title">Report standard</div>
    <div class="card muted" style="font-size:.87rem;line-height:1.7">
      ${S.settings.reportStandard.map((r, i) => `${i + 1}. ${esc(r)}`).join(" · ")}
    </div>`;
  $("#metric-form").onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {};
    for (const [k, v] of fd.entries()) if (v !== "") body[k] = v;
    const ok = await mutate(() => api("/api/metrics", "POST", body));
    toast(ok ? "Real metrics recorded ✓" : "Rejected — see message", ok);
  };
}

/* ── approvals (real persistence) ── */
function renderApprovals() {
  view.innerHTML = `
    <div class="note">Real approvals — decisions persist to <code>data/approvals.json</code>, the execution log, and the <strong>APPROVAL_QUEUE.md</strong> audit trail in your knowledge base.</div>
    <div class="card">
      ${S.approvals.map(a => `
        <div class="approval-row">
          <div class="item">
            <div class="type">${a.type}${a.due ? " · due " + esc(a.due) : ""}</div>
            <strong>${esc(a.item)}</strong>
          </div>
          ${a.pending
            ? `<button class="btn-approve" data-id="${a.id}">Mark done</button>`
            : `<span class="status APPROVED">${esc(a.decided || "DECIDED")}</span>`}
        </div>`).join("")}
    </div>
    <div class="section-title">Policy C reminder</div>
    <div class="card muted" style="font-size:.88rem">${esc(S.settings.brand.policy)}. Hard limits never automated: spending, pricing claims, sensitive posts, data deletion, mass DMs.</div>`;
  view.querySelectorAll(".btn-approve").forEach(btn => {
    btn.onclick = async () => {
      const ok = await mutate(() => api(`/api/approvals/${btn.dataset.id}`, "POST", { action: "done" }));
      toast(ok ? "Decision recorded ✓" : "Failed", ok);
    };
  });
}

/* ── docs ── */
let docIdx = 0;
function renderDocs() {
  view.innerHTML = `
    <div class="docs-layout">
      <div class="docs-nav" id="docs-nav">
        ${DOCS.map((d, i) => `<button data-i="${i}" class="${i === docIdx ? "on" : ""}">${esc(d.label)}</button>`).join("")}
      </div>
      <div class="md" id="md-box">Loading…</div>
    </div>`;
  $("#docs-nav").onclick = e => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    docIdx = +b.dataset.i;
    document.querySelectorAll("#docs-nav button").forEach(x => x.classList.toggle("on", +x.dataset.i === docIdx));
    loadDoc();
  };
  loadDoc();
}
async function loadDoc() {
  const box = $("#md-box");
  try {
    const res = await fetch(DOCS[docIdx].path);
    if (!res.ok) throw new Error(res.status);
    box.innerHTML = md(await res.text());
  } catch (e) {
    box.innerHTML = `<p class="muted">Could not load <code>${esc(DOCS[docIdx].path)}</code> (${esc(e.message)}).</p>`;
  }
}
function md(src) {
  const escd = esc(src);
  const lines = escd.split("\n");
  let html = "", inCode = false, inTable = false, listType = 0;
  const flushList = () => { if (listType) { html += listType === 1 ? "</ul>" : "</ol>"; listType = 0; } };
  const flushTable = () => { if (inTable) { html += "</tbody></table>"; inTable = false; } };
  const inline = t => t
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/~~(.+?)~~/g, "<del>$1</del>");
  for (const raw of lines) {
    const l = raw;
    if (l.startsWith("```")) { flushList(); flushTable(); html += inCode ? "</pre>" : "<pre>"; inCode = !inCode; continue; }
    if (inCode) { html += l + "\n"; continue; }
    if (/^\|.*\|$/.test(l.trim())) {
      const cells = l.trim().slice(1, -1).split("|").map(c => c.trim());
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue;
      flushList();
      if (!inTable) { html += "<table>"; inTable = true; html += "<tr>" + cells.map(c => `<th>${inline(c)}</th>`).join("") + "</tr>"; }
      else html += "<tr>" + cells.map(c => `<td>${inline(c)}</td>`).join("") + "</tr>";
      continue;
    } else flushTable();
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { flushList(); html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
    else if (/^>\s?/.test(l)) { flushList(); html += `<blockquote>${inline(l.replace(/^>\s?/, ""))}</blockquote>`; }
    else if (/^\s*[-*]\s+/.test(l)) { flushTable(); if (listType !== 1) { flushList(); html += "<ul>"; listType = 1; } html += `<li>${inline(l.replace(/^\s*[-*]\s+/, ""))}</li>`; }
    else if (/^\s*\d+\.\s+/.test(l)) { flushTable(); if (listType !== 2) { flushList(); html += "<ol>"; listType = 2; } html += `<li>${inline(l.replace(/^\s*\d+\.\s+/, ""))}</li>`; }
    else if (/^---+$/.test(l.trim())) { flushList(); html += "<hr>"; }
    else if (l.trim() === "") { flushList(); }
    else { flushList(); html += `<p>${inline(l)}</p>`; }
  }
  flushList(); flushTable();
  if (inCode) html += "</pre>";
  return html;
}

/* ── theme ── */
const THEME_KEY = "ai-cmos-theme";
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const b = $("#theme-toggle");
  if (b) b.textContent = t === "light" ? "☾ Dark" : "◐ Light";
  try { localStorage.setItem(THEME_KEY, t); } catch {}
}
(function initTheme() {
  let t = "dark";
  try { t = localStorage.getItem(THEME_KEY) || "dark"; } catch {}
  applyTheme(t);
})();
$("#theme-toggle").onclick = () =>
  applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");

/* ── boot ── */
(async function boot() {
  try {
    await refresh();
  } catch (e) {
    view.innerHTML = `
      <div class="note" style="border-color:var(--danger)">
        <strong>Backend not reachable.</strong> ${esc(e.message)}<br><br>
        Start the real server: <code>python3 server.py</code> (from the <code>ai-cmos/</code> folder), then reload.
      </div>`;
    $("#countdown").textContent = "OFFLINE";
    return;
  }
  tickCountdown();
  setInterval(tickCountdown, 60000);
  go((location.hash || "#/dashboard").replace("#/", ""));
  window.addEventListener("hashchange", () => go((location.hash || "#/dashboard").replace("#/", "")));
})();
