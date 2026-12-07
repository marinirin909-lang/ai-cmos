/* AI-CMOS Dashboard — app logic */
const D = window.DATA;
const $ = (s, el = document) => el.querySelector(s);
const view = $("#view");

const PILLAR = Object.fromEntries(D.pillars.map(p => [p.id, p]));
const PILLAR_LABEL = { relatable: "Relatable", trend: "Trend", bilingual: "Bilingual", interactive: "Interactive", lore: "Lore", brand: "Brand" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pillarTag = id => `<span class="pillar" style="--c:var(--${id})">${PILLAR_LABEL[id] || id}</span>`;

/* ── countdown ── */
function tickCountdown() {
  const now = new Date();
  const launch = new Date(D.brand.launchDate + "T00:00:00");
  const end = new Date(D.brand.campaignEnd + "T23:59:59");
  let txt;
  if (now < launch) {
    const d = Math.ceil((launch - now) / 864e5);
    txt = `🚀 Launch in ${d} day${d === 1 ? "" : "s"}`;
  } else if (now <= end) {
    const day = Math.floor((now - launch) / 864e5) + 1;
    const total = Math.ceil((end - launch) / 864e5);
    txt = `⚔️ BREAKOUT SZN · Day ${day}/${total}`;
  } else {
    txt = "📊 Campaign complete";
  }
  $("#countdown").textContent = txt;
}

/* ── routes ── */
const routes = {
  dashboard: { title: "Dashboard", render: renderDashboard },
  calendar: { title: "Content Calendar", render: renderCalendar },
  ideas: { title: "Idea Bank", render: renderIdeas },
  production: { title: "Production", render: renderProduction },
  campaign: { title: "Campaign · BREAKOUT SZN", render: renderCampaign },
  approvals: { title: "Approvals", render: renderApprovals },
  docs: { title: "Docs", render: renderDocs }
};

function go(route) {
  if (!routes[route]) route = "dashboard";
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("active", b.dataset.route === route));
  $("#page-title").textContent = routes[route].title;
  location.hash = "#/" + route;
  routes[route].render();
}
$("#nav").addEventListener("click", e => {
  const b = e.target.closest("button[data-route]");
  if (b) go(b.dataset.route);
});

/* ── dashboard ── */
function renderDashboard() {
  const approved = D.approvals.filter(a => !a.pending).length;
  const pending = D.approvals.filter(a => a.pending).length;
  view.innerHTML = `
    <div class="hero">
      <div>
        <h2>${esc(D.brand.name)} · ${esc(D.brand.campaign)}</h2>
        <p>${esc(D.brand.tagline)}</p>
        <p style="margin-top:8px"><strong>${esc(D.brand.mission)}</strong> · ${esc(D.brand.cadence)} · ${esc(D.brand.budget)}</p>
        <p style="margin-top:6px;font-size:.85rem">Audience: ${esc(D.brand.audience)}</p>
      </div>
      <div class="goal-ring"><div>1M+<br><span style="font-size:.6rem;color:var(--muted)">GOAL</span></div></div>
    </div>

    <div class="grid c4" style="margin-top:16px">
      <div class="card"><h3>Posts planned</h3><div class="big">${D.stats.posts}</div><div class="sub">4–5 / week · Calendar v2 ✅</div></div>
      <div class="card"><h3>Ideas in bank</h3><div class="big">${D.stats.ideas}</div><div class="sub">${D.stats.approvedAssets} promoted to production</div></div>
      <div class="card"><h3>Approvals</h3><div class="big">${approved}<span style="color:var(--muted);font-size:1.1rem">/${approved + pending}</span></div><div class="sub">${pending ? "⏳ " + pending + " pending" : "All clear ✅"}</div></div>
      <div class="card"><h3>Published</h3><div class="big">0</div><div class="sub">No channels live yet — metrics unavailable</div></div>
    </div>

    <div class="section-title">Campaign phases</div>
    <div class="phases">
      ${D.phases.map(p => `
        <div class="phase">
          <div class="dates">${esc(p.dates)}</div>
          <h4>${esc(p.name.split("—")[1] ? p.name : p.name)}</h4>
          <p>${esc(p.focus)}</p>
          <div class="gate">🎯 Gate: ${esc(p.gate)}</div>
        </div>`).join("")}
    </div>

    <div class="section-title">Next up</div>
    <div class="card" style="padding:0;overflow:auto">
      <table><tbody>
        ${D.calendar.slice(0, 4).map(c => `
          <tr>
            <td class="tid">${c.id}</td>
            <td><strong>${esc(c.title)}</strong>${c.conditional ? ' <span class="cond">⚠ conditional</span>' : ""}</td>
            <td>${pillarTag(c.pillar)}</td>
            <td>${new Date(c.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</td>
            <td><span class="status ${c.status}">${c.status}</span></td>
          </tr>`).join("")}
      </tbody></table>
    </div>`;
}

/* ── calendar ── */
function renderCalendar() {
  const weeks = {};
  D.calendar.forEach(c => (weeks[c.week] ??= []).push(c));
  view.innerHTML = `
    <div class="note">Approved Calendar v2 · ${D.stats.posts} posts · statuses are <strong>PLANNED</strong> — nothing is SCHEDULED or PUBLISHED without owner authorization (Policy C).</div>
    ${Object.entries(weeks).map(([w, items]) => `
      <div class="section-title">Week ${w} <span class="muted" style="font-weight:400">— ${items.length} posts</span></div>
      <div class="card" style="padding:0;overflow:auto">
        <table>
          <thead><tr><th>Date</th><th>ID</th><th>Title</th><th>Pillar</th><th>Prod due</th><th>Approval</th><th>Status</th></tr></thead>
          <tbody>
            ${items.map(c => `
              <tr>
                <td>${new Date(c.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</td>
                <td class="tid">${c.id}</td>
                <td><strong>${esc(c.title)}</strong>${c.conditional ? `<div class="cond">⚠ real trend only · fallback ${c.fallback}</div>` : ""}</td>
                <td>${pillarTag(c.pillar)}</td>
                <td class="muted">${c.prod}</td>
                <td class="muted">${c.appr}</td>
                <td><span class="status ${c.status}">${c.status}</span></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`).join("")}`;
}

/* ── ideas ── */
let ideaFilter = "all";
function renderIdeas() {
  view.innerHTML = `
    <div class="filters" id="idea-filters">
      ${["all", ...Object.keys(PILLAR_LABEL)].map(f => `
        <button data-f="${f}" class="${ideaFilter === f ? "on" : ""}">${f === "all" ? "All (" + D.ideas.length + ")" : PILLAR_LABEL[f]}</button>`).join("")}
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
}
function paintIdeaRows() {
  const rows = D.ideas.filter(i => ideaFilter === "all" || i.pillar === ideaFilter);
  $("#idea-rows").innerHTML = rows.map(i => `
    <tr>
      <td class="tid">${i.id}</td>
      <td><strong>${esc(i.title)}</strong>${i.conditional ? ' <span class="cond">⚠</span>' : ""}</td>
      <td>${pillarTag(i.pillar)}</td>
      <td class="muted">${esc(i.hook)}</td>
      <td><span class="status ${i.status}">${i.status}</span></td>
    </tr>`).join("");
}

/* ── production ── */
function renderProduction() {
  view.innerHTML = `
    <div class="note">✅ All three launch assets approved (2026-12-06). Covers generated · scripts shot-ready · filming due per Calendar v2.</div>
    <div class="grid c3">
      ${D.production.map(p => `
        <div class="card prod-card" style="flex-direction:column">
          <img src="${p.cover}" alt="${p.id} cover" loading="lazy">
          <div class="body">
            <div class="tid">${p.id}</div>
            <h3>${esc(p.title)}</h3>
            <div class="muted" style="font-size:.82rem">📅 ${esc(p.publish)} · ${esc(p.platform)}</div>
            <p style="font-size:.87rem;margin:8px 0 0">“${esc(p.hook)}”</p>
            <div class="twist">🌀 Twist: ${esc(p.twist)}</div>
            <div class="meta-row"><span class="status APPROVED">APPROVED</span><span class="status PLANNED">PLANNED</span></div>
            <a class="btn" href="${p.script}" target="_blank">Open full script →</a>
          </div>
        </div>`).join("")}
    </div>`;
}

/* ── campaign ── */
function renderCampaign() {
  view.innerHTML = `
    <div class="hero">
      <div>
        <h2>${esc(D.brand.campaign)}</h2>
        <p>“Scroll for the joke. Stay for the twist.”</p>
        <p style="margin-top:8px;font-size:.88rem">Mission: <strong>${esc(D.brand.mission)}</strong><br>
        Timeline: Dec 8, 2026 → Mar 8, 2027 · Audience: ${esc(D.brand.audience)}</p>
      </div>
      <div class="goal-ring"><div>3<br><span style="font-size:.6rem;color:var(--muted)">PHASES</span></div></div>
    </div>

    <div class="section-title">Audience segments</div>
    <div class="grid c3">
      ${D.segments.map(s => `
        <div class="card">
          <h3>${s.id} · ${esc(s.name)}</h3>
          <div class="big" style="font-size:1.05rem">${esc(s.role)}</div>
          <div class="sub">${esc(s.desc)}</div>
        </div>`).join("")}
    </div>

    <div class="section-title">Content pillars</div>
    <div class="card">
      ${D.pillars.filter(p => p.share > 0).map(p => `
        <div style="display:flex;align-items:center;gap:12px;margin:10px 0">
          ${pillarTag(p.id)}
          <div style="flex:1;height:10px;background:var(--panel-2);border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${p.share}%;background:var(--${p.id})"></div>
          </div>
          <strong style="width:44px;text-align:right">${p.share}%</strong>
          <span class="muted" style="width:170px;font-size:.82rem">${esc(p.role)}</span>
        </div>`).join("")}
      <div class="muted" style="font-size:.78rem;margin-top:10px">Guardrail: no pillar exceeds 40% until 30 days of real data. Rebalance at Day 30.</div>
    </div>

    <div class="section-title">Phases & gates</div>
    <div class="phases">
      ${D.phases.map(p => `
        <div class="phase">
          <div class="dates">${esc(p.dates)}</div>
          <h4>${esc(p.name)}</h4>
          <p>${esc(p.focus)}</p>
          <div class="gate">🎯 ${esc(p.gate)}</div>
        </div>`).join("")}
    </div>

    <div class="section-title">KPI framework</div>
    <div class="grid c4">
      <div class="card"><h3>North star</h3><div class="big">1M+</div><div class="sub">Breakout video ≥ 1M views</div></div>
      <div class="card"><h3>Engine</h3><div class="big">60+</div><div class="sub">Posts in 90 days</div></div>
      <div class="card"><h3>Health</h3><div class="big">20%</div><div class="sub">Top-quartile completion target</div></div>
      <div class="card"><h3>Data</h3><div class="big">—</div><div class="sub">Unavailable until channels are live (never fabricated)</div></div>
    </div>`;
}

/* ── approvals ── */
const LS_KEY = "ai-cmos-approvals-v1";
function loadDone() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } }
function saveDone(a) { localStorage.setItem(LS_KEY, JSON.stringify(a)); }

function renderApprovals() {
  const done = loadDone();
  view.innerHTML = `
    <div class="note">Dashboard approvals are <strong>local demo state</strong> (this browser). The permanent record lives in the AI-CMOS knowledge base — real decisions are recorded with your AI-CMOS agent in chat.</div>
    <div class="card">
      ${D.approvals.map(a => {
        const isDone = !a.pending || done.includes(a.id);
        return `
        <div class="approval-row">
          <div class="item">
            <div class="type">${a.type}${a.due ? " · due " + a.due : ""}</div>
            <strong>${esc(a.item)}</strong>
          </div>
          ${a.pending
            ? `<button class="btn-approve" data-id="${a.id}" ${isDone ? "disabled" : ""}>${isDone ? "✓ DONE (local)" : "Mark done"}</button>`
            : `<span class="status APPROVED">${a.decided}</span>`}
        </div>`;
      }).join("")}
    </div>
    <div class="section-title">Policy C reminder</div>
    <div class="card muted" style="font-size:.88rem">${esc(D.brand.policy)}. Hard limits never automated: spending, pricing claims, sensitive posts, data deletion, mass DMs.</div>`;
  view.querySelectorAll(".btn-approve:not([disabled])").forEach(btn => {
    btn.onclick = () => {
      const arr = loadDone();
      arr.push(btn.dataset.id);
      saveDone(arr);
      toast("Marked done (local demo) ✓");
      renderApprovals();
    };
  });
}

/* ── docs ── */
let docIdx = 0;
function renderDocs() {
  view.innerHTML = `
    <div class="docs-layout">
      <div class="docs-nav" id="docs-nav">
        ${D.docs.map((d, i) => `<button data-i="${i}" class="${i === docIdx ? "on" : ""}">${esc(d.label)}</button>`).join("")}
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
    const res = await fetch(D.docs[docIdx].path);
    if (!res.ok) throw new Error(res.status);
    box.innerHTML = md(await res.text());
  } catch (e) {
    box.innerHTML = `<p class="muted">Could not load <code>${esc(D.docs[docIdx].path)}</code> (${esc(e.message)}). Serve the app from the <code>ai-cmos/</code> folder to browse docs.</p>`;
  }
}

/* tiny markdown renderer */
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
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue; // separator row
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
    else if (l.trim() === "") { flushList(); html += ""; }
    else { flushList(); html += `<p>${inline(l)}</p>`; }
  }
  flushList(); flushTable();
  if (inCode) html += "</pre>";
  return html;
}

/* ── toast ── */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

/* ── performance (placeholder until channels live — never fabricate metrics) ── */
routes.performance = { title: "Performance", render: renderPerformance };
function renderPerformance() {
  const P = D.performance;
  view.innerHTML = `
    <div class="note">📊 <strong>No data yet</strong> — channels are not live, so every metric is <strong>Unavailable</strong> (never fabricated · AI-CMOS §11). This tab fills once analytics are connected and weekly reports begin.</div>
    <div class="grid c4">
      <div class="card"><h3>North star</h3><div class="big">0 / 1</div><div class="sub">Breakout videos ≥ 1M views</div></div>
      <div class="card"><h3>Posts published</h3><div class="big">0</div><div class="sub">${D.stats.posts} planned · launch Dec 8</div></div>
      <div class="card"><h3>Latest report</h3><div class="big">—</div><div class="sub">First weekly report after launch week</div></div>
      <div class="card"><h3>Data sources</h3><div class="big" style="font-size:.95rem;line-height:1.6">${P.sources.map(esc).join("<br>")}</div><div class="sub">Not connected yet</div></div>
    </div>
    <div class="section-title">KPI framework (values populate when data arrives)</div>
    <div class="kpi-grid">
      ${P.kpis.flatMap(g => g.items.map(k => `
        <div class="kpi"><div class="g">${esc(g.group)}</div><div class="v">—</div><div class="k">${esc(k)}</div></div>`)).join("")}
    </div>
    <div class="section-title">Performance chart</div>
    <div class="empty-chart">
      <div>
        <div style="font-size:2rem">📈</div>
        <strong>Chart area reserved</strong>
        <div style="font-size:.85rem;margin-top:6px">Views · engagement · follower growth plot here<br>once channels are live and reporting begins</div>
      </div>
    </div>
    <div class="section-title">Every future report will include</div>
    <div class="card muted" style="font-size:.87rem;line-height:1.7">
      1. Reporting period · 2. Data source · 3. Total performance · 4. Best-performing content ·
      5. Worst-performing content · 6. Comparison vs previous period · 7. Key findings ·
      8. Recommended actions · 9. Experiments for the next period
    </div>`;
}

/* ── theme toggle ── */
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
tickCountdown();
setInterval(tickCountdown, 60000);
go((location.hash || "#/dashboard").replace("#/", ""));
window.addEventListener("hashchange", () => go((location.hash || "#/dashboard").replace("#/", "")));
