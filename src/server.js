const path = require("path");
const express = require("express");
const config = require("../config");
const { createRuntimeContext, integrityMiddleware, escapeHtml } = require("./core/shardstats");
const { createDataService } = require("./core/db");
const { renderPage } = require("./core/layout");

const ssCtx = createRuntimeContext(config);
const db = createDataService(config, ssCtx);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(integrityMiddleware(ssCtx));

app.get("/", async (req, res) => {
  const [status, news, rankings] = await Promise.all([
    db.getServerStatus(),
    db.getNews(),
    db.getRankings(),
  ]);

  const newsHtml = news
    .map(
      (n) => `
      <article class="ko-news">
        <div class="ko-news__meta">
          <span class="ko-badge ko-badge--blue">${escapeHtml(n.tag)}</span>
          <span class="ko-muted">${escapeHtml(n.date)}</span>
        </div>
        <h3>${escapeHtml(n.title)}</h3>
        <p>${escapeHtml(n.summary)}</p>
      </article>
    `
    )
    .join("");

  const top5Html = rankings.players
    .slice(0, 5)
    .map(
      (p) => `
      <tr>
        <td class="col-rank">#${escapeHtml(p.rank)}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td><span class="nat-pill nat-pill--${p.nation === "El Morad" ? "elmorad" : "karus"}">${escapeHtml(p.nation)}</span></td>
        <td>${escapeHtml(p.clan)}</td>
        <td class="text-elmorad">${Number(p.np).toLocaleString("en-US")} NP</td>
      </tr>
    `
    )
    .join("");

  const content = `
    <section class="ko-card">
      <div class="ko-card__head">
        <span>Server Announcements</span>
        ${config.demoMode ? '<span class="ko-badge">DEMO MODE</span>' : ""}
      </div>
      <div class="ko-card__body ko-news-list">${newsHtml}</div>
    </section>

    <section class="ko-card">
      <div class="ko-card__head">
        <span>Top 5 National Points (NP)</span>
        <a href="/rankings" class="ko-link">View All →</a>
      </div>
      <div class="ko-card__body">
        <table class="ko-table">
          <thead><tr><th>#</th><th>Knight</th><th>Nation</th><th>Clan</th><th>NP</th></tr></thead>
          <tbody>${top5Html}</tbody>
        </table>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "home", title: "Home", content }));
});

app.get("/rankings", async (req, res) => {
  const [status, rankings] = await Promise.all([db.getServerStatus(), db.getRankings()]);

  const pRows = rankings.players
    .map(
      (p) => `
      <tr>
        <td class="col-rank">#${escapeHtml(p.rank)}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td><span class="nat-pill nat-pill--${p.nation === "El Morad" ? "elmorad" : "karus"}">${escapeHtml(p.nation)}</span></td>
        <td>${escapeHtml(p.level)}</td>
        <td>${escapeHtml(p.clan)}</td>
        <td class="text-elmorad">${Number(p.np).toLocaleString("en-US")}</td>
      </tr>
    `
    )
    .join("");

  const cRows = rankings.clans
    .map(
      (c) => `
      <tr>
        <td class="col-rank">#${escapeHtml(c.rank)}</td>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td><span class="nat-pill nat-pill--${c.nation === "El Morad" ? "elmorad" : "karus"}">${escapeHtml(c.nation)}</span></td>
        <td>${escapeHtml(c.members)}</td>
        <td class="text-elmorad">${Number(c.np).toLocaleString("en-US")}</td>
      </tr>
    `
    )
    .join("");

  const content = `
    <section class="ko-card">
      <div class="ko-card__head">
        <span>National Points Rankings</span>
        <div class="tab-group" data-tabs="rankings">
          <button type="button" class="tab-btn is-active" data-tab-target="players">Knights</button>
          <button type="button" class="tab-btn" data-tab-target="clans">Clans</button>
        </div>
      </div>
      <div class="ko-card__body">
        <div class="tab-pane is-active" data-tab-pane="players">
          <table class="ko-table">
            <thead><tr><th>#</th><th>Knight</th><th>Nation</th><th>Lv</th><th>Clan</th><th>NP</th></tr></thead>
            <tbody>${pRows}</tbody>
          </table>
        </div>
        <div class="tab-pane" data-tab-pane="clans">
          <table class="ko-table">
            <thead><tr><th>#</th><th>Clan</th><th>Nation</th><th>Members</th><th>Total NP</th></tr></thead>
            <tbody>${cRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "rankings", title: "NP Rankings", content }));
});

function renderRegisterForm(feedback = null) {
  const alertHtml = feedback
    ? `<div class="ko-alert ${feedback.ok ? "ko-alert--ok" : "ko-alert--err"}">${escapeHtml(feedback.message)}</div>`
    : "";

  return `
    <section class="ko-card">
      <div class="ko-card__head"><span>Create Knight Online Account</span></div>
      <div class="ko-card__body">
        ${alertHtml}
        <form method="POST" action="/register" class="ko-form">
          <label class="ko-field">
            <span>Account ID</span>
            <input type="text" name="username" required minlength="4" maxlength="16" placeholder="e.g. KralRogue" />
          </label>
          <label class="ko-field">
            <span>Email Address</span>
            <input type="email" name="email" required placeholder="you@example.com" />
          </label>
          <label class="ko-field">
            <span>Password</span>
            <input type="password" name="password" required minlength="6" placeholder="Minimum 6 characters" />
          </label>
          <button type="submit" class="ko-btn ko-btn--blue">Create Account</button>
        </form>
      </div>
    </section>
  `;
}

app.get("/register", async (req, res) => {
  const status = await db.getServerStatus();
  res.send(renderPage({ config, ssCtx, status, activeNav: "register", title: "Register", content: renderRegisterForm() }));
});

app.post("/register", async (req, res) => {
  const status = await db.getServerStatus();
  const result = await db.registerAccount(req.body);
  res.send(renderPage({ config, ssCtx, status, activeNav: "register", title: "Register", content: renderRegisterForm(result) }));
});

app.get("/download", async (req, res) => {
  const status = await db.getServerStatus();
  const linksHtml = config.server.downloadLinks
    .map(
      (d) => `
      <div class="dl-row">
        <div>
          <strong>${escapeHtml(d.label)}</strong>
          <small>${escapeHtml(d.mirror)} • ${escapeHtml(d.size)}</small>
        </div>
        <a href="${escapeHtml(d.url)}" class="ko-btn ko-btn--blue">Download</a>
      </div>
    `
    )
    .join("");

  const content = `
    <section class="ko-card">
      <div class="ko-card__head"><span>Download Client</span></div>
      <div class="ko-card__body dl-list">${linksHtml}</div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "download", title: "Download", content }));
});

// ShardStats Vote Webhook — grants Knight Cash (KC) automatically
app.post("/webhook/shardstats", async (req, res) => {
  const secret = req.headers["x-shardstats-secret"] || req.body?.secret;
  if (secret !== config.shardstats.webhookSecret) {
    return res.status(401).json({ ok: false, error: "Invalid webhook secret" });
  }
  const playerName = String(req.body?.playerName || req.body?.username || "").trim();
  if (!playerName) {
    return res.status(400).json({ ok: false, error: "Missing playerName" });
  }
  try {
    const granted = await db.grantVoteKc(playerName, ssCtx.voteRewardKc);
    return res.json({ ok: true, ...granted });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(config.port, () => {
  console.log(`[${config.server.name}] Knight Online Panel running at http://localhost:${config.port}`);
  console.log(`[ShardStats] Vote URL: ${ssCtx.voteUrl}`);
});
