// AI-CMOS Dashboard — structured data (synced from the ai-cmos/ knowledge base, 2026-12-07)
window.DATA = {
  brand: {
    name: "Punchline Republic",
    tagline: "Scroll for the joke. Stay for the twist.",
    campaign: "BREAKOUT SZN",
    mission: "Land one 1M+ view video in 90 days",
    goal: "1M+",
    launchDate: "2026-12-08",
    campaignEnd: "2027-03-08",
    cadence: "5 posts / week",
    budget: "$0 organic",
    language: "English + Bahasa Melayu",
    platforms: ["TikTok", "YouTube Shorts", "Instagram Reels"],
    audience: "Malaysian identity, global legible · all ages · 3 platforms equal",
    policy: "Policy C — pre-approved calendar publishing (inactive until integrations exist)"
  },

  pillars: [
    { id: "relatable", name: "Relatable Skits", share: 35, role: "Share engine" },
    { id: "trend",     name: "Trend Hijack",    share: 25, role: "Reach velocity" },
    { id: "bilingual", name: "Bilingual Wordplay", share: 20, role: "Differentiator / moat" },
    { id: "interactive", name: "Interactive / Comment Corner", share: 10, role: "Engagement loop" },
    { id: "lore",      name: "Creator Lore / BTS", share: 10, role: "Fan depth / retention" },
    { id: "brand",     name: "Brand Content",   share: 0,  role: "Milestone moments" }
  ],

  segments: [
    { id: "S1", name: "MY Heart", role: "Loyalty engine", desc: "Malaysians + diaspora, all ages — shares, comments, tag-culture" },
    { id: "S2", name: "Global Stage", role: "Scale engine", desc: "Worldwide scrollers, any age — the 1M+ path" },
    { id: "S3", name: "SEA Neighbors", role: "Bonus crossover", desc: "Culturally adjacent viewers — never at S1/S2's expense" }
  ],

  phases: [
    { name: "Phase 1 — Launch", dates: "Dec 8 – Dec 20", focus: "Bank 6→10 · channels live · matrix-test formats", gate: "≥9 posts + baselines captured" },
    { name: "Phase 2 — Test & Learn", dates: "Dec 21 – Jan 10", focus: "Weekly experiments · kill losers · scale winners", gate: "Repeatable winning format (own 90th pct, twice)" },
    { name: "Phase 3 — Press the Advantage", dates: "Jan 11 – Mar 8", focus: "70% capacity on proven format · remix ladder", gate: "1M+ views 🎯 (fallback: 3×100k + 10k followers)" }
  ],

  // 24 planned posts — approved Calendar v2
  calendar: [
    { date: "2026-12-08", id: "PR-001", title: "One More Episode",        pillar: "relatable",   prod: "12-07", appr: "12-07", status: "PLANNED", week: 1 },
    { date: "2026-12-09", id: "PR-003", title: "BM Subtitles",            pillar: "bilingual",   prod: "12-07", appr: "12-08", status: "PLANNED", week: 1 },
    { date: "2026-12-11", id: "PR-002", title: "Aunty Job Interview",     pillar: "relatable",   prod: "12-09", appr: "12-10", status: "PLANNED", week: 1 },
    { date: "2026-12-13", id: "PR-009", title: "Trend Slot A",            pillar: "trend",       prod: "12-12", appr: "12-12", status: "PLANNED", week: 1, conditional: true, fallback: "PR-006" },
    { date: "2026-12-14", id: "PR-006", title: "WFH = Unemployed",        pillar: "relatable",   prod: "12-11", appr: "12-13", status: "PLANNED", week: 2 },
    { date: "2026-12-15", id: "PR-013", title: "Untranslatable Words",    pillar: "bilingual",   prod: "12-12", appr: "12-14", status: "PLANNED", week: 2 },
    { date: "2026-12-16", id: "PR-004", title: "3AM Brain Committee",     pillar: "relatable",   prod: "12-13", appr: "12-15", status: "PLANNED", week: 2 },
    { date: "2026-12-18", id: "PR-025", title: "Voice Note Olympics",     pillar: "bilingual",   prod: "12-15", appr: "12-17", status: "PLANNED", week: 2 },
    { date: "2026-12-20", id: "PR-010", title: "Trend Slot B",            pillar: "trend",       prod: "12-19", appr: "12-19", status: "PLANNED", week: 2, conditional: true, fallback: "PR-023" },
    { date: "2026-12-21", id: "PR-012", title: "Tahan? Google Translate", pillar: "bilingual",   prod: "12-18", appr: "12-20", status: "PLANNED", week: 3 },
    { date: "2026-12-22", id: "PR-005", title: "Typing… for 3 Hours",     pillar: "relatable",   prod: "12-19", appr: "12-21", status: "PLANNED", week: 3 },
    { date: "2026-12-23", id: "PR-026", title: "Language Switch by Emotion", pillar: "bilingual", prod: "12-20", appr: "12-22", status: "PLANNED", week: 3 },
    { date: "2026-12-25", id: "PR-027", title: "Exam English vs Street English", pillar: "bilingual", prod: "12-22", appr: "12-24", status: "PLANNED", week: 3 },
    { date: "2026-12-27", id: "PR-020", title: "Airport 3 Hours Early",   pillar: "relatable",   prod: "12-25", appr: "12-26", status: "PLANNED", week: 3 },
    { date: "2026-12-28", id: "PR-021", title: "Group Project Survivor",  pillar: "relatable",   prod: "12-25", appr: "12-27", status: "PLANNED", week: 4 },
    { date: "2026-12-29", id: "PR-024", title: "Camera Roll Archaeology", pillar: "relatable",   prod: "12-26", appr: "12-28", status: "PLANNED", week: 4 },
    { date: "2026-12-30", id: "PR-014", title: "Parents' Code-Switch",    pillar: "bilingual",   prod: "12-27", appr: "12-29", status: "PLANNED", week: 4 },
    { date: "2027-01-01", id: "PR-007", title: "Snooze Olympics",         pillar: "relatable",   prod: "12-29", appr: "12-31", status: "PLANNED", week: 4 },
    { date: "2027-01-03", id: "PR-011", title: "Trend Slot C",            pillar: "trend",       prod: "01-02", appr: "01-02", status: "PLANNED", week: 4, conditional: true, fallback: "PR-022" },
    { date: "2027-01-04", id: "PR-015", title: "Roast My Comments",       pillar: "interactive", prod: "01-01", appr: "01-03", status: "PLANNED", week: 5, conditional: true, fallback: "PR-028" },
    { date: "2027-01-05", id: "PR-023", title: "Buffet Strategy",         pillar: "relatable",   prod: "01-02", appr: "01-04", status: "PLANNED", week: 5 },
    { date: "2027-01-06", id: "PR-030", title: "Negotiating with the Algorithm", pillar: "lore", prod: "01-03", appr: "01-05", status: "PLANNED", week: 5 },
    { date: "2027-01-09", id: "PR-016", title: "Choose My Next Skit",     pillar: "interactive", prod: "01-06", appr: "01-08", status: "PLANNED", week: 5 },
    { date: "2027-01-10", id: "PR-032", title: "First 100 Followers",     pillar: "brand",       prod: "01-08", appr: "01-09", status: "PLANNED", week: 5 }
  ],

  // 33 ideas
  ideas: [
    { id: "PR-001", title: "One More Episode", pillar: "relatable", hook: "POV: you said “one more episode” six hours ago.", status: "PRODUCTION" },
    { id: "PR-002", title: "Aunty Job Interview", pillar: "relatable", hook: "Aunty asking what I do — different answer every time.", status: "PRODUCTION" },
    { id: "PR-003", title: "BM Subtitles", pillar: "bilingual", hook: "Mom switches to BM at full speed — even I need subtitles.", status: "PRODUCTION" },
    { id: "PR-004", title: "3AM Brain Committee", pillar: "relatable", hook: "Emergency brain meeting about what I said in 2019.", status: "IDEA" },
    { id: "PR-005", title: "Typing… for 3 Hours", pillar: "relatable", hook: "They replied after 3 hours; my draft still says typing…", status: "IDEA" },
    { id: "PR-006", title: "WFH = Unemployed", pillar: "relatable", hook: "Mom barges into the urgent meeting with kuih.", status: "IDEA" },
    { id: "PR-007", title: "Snooze Olympics", pillar: "relatable", hook: "9 alarms, 0 wake-ups — morning medal ceremony.", status: "IDEA" },
    { id: "PR-008", title: "Grocery Mission", pillar: "relatable", hook: "Sent for 1 item, returned with 5, forgot the item.", status: "IDEA" },
    { id: "PR-009", title: "Trend Template A", pillar: "trend", hook: "[trending audio] but my brain during exam week.", status: "IDEA", conditional: true },
    { id: "PR-010", title: "Trend Template B", pillar: "trend", hook: "[current format] — bilingual household edition.", status: "IDEA", conditional: true },
    { id: "PR-011", title: "Reaction Slot", pillar: "trend", hook: "Stitch a fitting trend within 48h (fill weekly).", status: "IDEA", conditional: true },
    { id: "PR-012", title: "Tahan? Google Translate", pillar: "bilingual", hook: "Translating “can you tahan?” — the app left the chat.", status: "IDEA" },
    { id: "PR-013", title: "Untranslatable Words", pillar: "bilingual", hook: "syoik. alamak. paiseh. — explaining to foreigners, badly.", status: "IDEA" },
    { id: "PR-014", title: "Parents' Code-Switch", pillar: "bilingual", hook: "Parents used language to hide secrets — now we use it on them.", status: "IDEA" },
    { id: "PR-015", title: "Roast My Comments", pillar: "interactive", hook: "Reading your worst comments out loud — reply video.", status: "IDEA", conditional: true },
    { id: "PR-016", title: "Choose My Next Skit", pillar: "interactive", hook: "Honest poll — winner becomes a named “episode”.", status: "IDEA" },
    { id: "PR-017", title: "Stitch This", pillar: "interactive", hook: "“Worst thing you said on a first date” — stitch duets.", status: "IDEA" },
    { id: "PR-018", title: "Joke in 60 Seconds", pillar: "lore", hook: "Whiteboard chaos: how a punchline actually gets built.", status: "IDEA" },
    { id: "PR-019", title: "Failed Takes", pillar: "lore", hook: "The joke that would not land — bloopers with commentary.", status: "IDEA" },
    { id: "PR-020", title: "Airport 3 Hours Early", pillar: "relatable", hook: "We don't arrive on time — we LIVE at the airport.", status: "IDEA" },
    { id: "PR-021", title: "Group Project Survivor", pillar: "relatable", hook: "Group chat: 4,000 messages. The work: one person.", status: "IDEA" },
    { id: "PR-022", title: "Corporate Jargon Translator", pillar: "relatable", hook: "“Let's take this offline” = we'll never speak of this again.", status: "IDEA" },
    { id: "PR-023", title: "Buffet Strategy", pillar: "relatable", hook: "First plate: salad. Third plate: biryani. Regret: none.", status: "IDEA" },
    { id: "PR-024", title: "Camera Roll Archaeology", pillar: "relatable", hook: "14,000 photos: 3 useful, 1 floor shot, 12,996 screenshots.", status: "IDEA" },
    { id: "PR-025", title: "Voice Note Olympics", pillar: "bilingual", hook: "Friend sends 4-minute voice notes. I reply: “k.”", status: "IDEA" },
    { id: "PR-026", title: "Language Switch by Emotion", pillar: "bilingual", hook: "English for guests, BM for rage.", status: "IDEA" },
    { id: "PR-027", title: "Exam English vs Street English", pillar: "bilingual", hook: "Test says I can't speak English — I just negotiated at the market.", status: "IDEA" },
    { id: "PR-028", title: "Rate My Order", pillar: "interactive", hook: "Here's my restaurant order. Rate 1–10. Be honest.", status: "IDEA" },
    { id: "PR-029", title: "Food Debate: THIS OR THAT", pillar: "interactive", hook: "Nasi lemak vs Roti Canai. Choose. Wrong answers exist.", status: "IDEA" },
    { id: "PR-030", title: "Negotiating with the Algorithm", pillar: "lore", hook: "Me: 1M views for consistency. Algorithm: “post more.”", status: "IDEA" },
    { id: "PR-031", title: "Reading My Old Notes", pillar: "lore", hook: "Notes app from 2023 — the jokes are crimes.", status: "IDEA" },
    { id: "PR-032", title: "First 100 Followers", pillar: "brand", hook: "100 of you found a brand-new page — here's what you signed up for.", status: "IDEA" },
    { id: "PR-033", title: "Trend Template D", pillar: "trend", hook: "Fourth weekly trend slot — filled within 48h of a live trend.", status: "IDEA", conditional: true }
  ],

  production: [
    { id: "PR-001", title: "One More Episode", publish: "Tue Dec 8", cover: "../production/PR-001_cover.png", script: "../production/PR-001_ONE_MORE_EPISODE.md",
      hook: "POV: you said “one more episode” six hours ago.", twist: "But this one's NEW… doesn't count.", platform: "TikTok-first → all 3", approved: true },
    { id: "PR-002", title: "Aunty Job Interview", publish: "Fri Dec 11", cover: "../production/PR-002_cover.png", script: "../production/PR-002_AUNTY_JOB_INTERVIEW.md",
      hook: "Aunty asking what I do — different answer every time.", twist: "Next gathering: “Ini anak saya… kerja CIA.”", platform: "Reels-first → all 3", approved: true },
    { id: "PR-003", title: "BM Subtitles", publish: "Wed Dec 9", cover: "../production/PR-003_cover.png", script: "../production/PR-003_BM_SUBTITLES.md",
      hook: "Mom switches to BM at full speed — even I need subtitles.", twist: "Full-speed BM… then flawless English: “So, you eat or not?”", platform: "TikTok-first → all 3", approved: true }
  ],

  approvals: [
    { id: "A1", item: "Pre-launch execution (accounts · brand kit · film bank)", type: "TASK", due: "Dec 7", pending: true },
    { id: "A2", item: "Publishing policy — Option C (POL-PUB-001)", type: "POLICY", pending: false, decided: "APPROVED" },
    { id: "A3", item: "Campaign BREAKOUT SZN v2", type: "CAMPAIGN", pending: false, decided: "APPROVED" },
    { id: "A4", item: "Launch assets PR-001 / PR-002 / PR-003", type: "ASSETS", pending: false, decided: "APPROVED" },
    { id: "A5", item: "Calendar v2 (launch Dec 8, 5 posts/week)", type: "CALENDAR", pending: false, decided: "APPROVED" },
    { id: "A6", item: "Content strategy + research adoption", type: "STRATEGY", pending: false, decided: "APPROVED" }
  ],

  docs: [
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
  ],

  performance: {
    sources: ["TikTok Analytics", "YouTube Studio", "Instagram Insights"],
    kpis: [
      { group: "Awareness",  items: ["Reach", "Impressions", "Views", "Audience growth"] },
      { group: "Engagement", items: ["Likes", "Comments", "Shares", "Saves", "Engagement rate"] },
      { group: "Traffic",    items: ["Link clicks", "Website sessions", "Click-through rate"] },
      { group: "Conversion", items: ["Leads", "Inquiries", "Conversion rate"] },
      { group: "Retention",  items: ["Returning viewers", "Repeat engagement"] }
    ]
  },

  stats: { ideas: 33, posts: 24, approvedAssets: 3, sources: 6, scriptsBanked: 6, bankTarget: 10 }
};
