const {
  escapeHtml,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
} = require("./shardstats");

function renderPage({ config, ssCtx, status, activeNav, title, content }) {
  const navItems = [
    { id: "home", href: "/", label: "Home" },
    { id: "rankings", href: "/rankings", label: "NP Rankings" },
    { id: "register", href: "/register", label: "Register" },
    { id: "download", href: "/download", label: "Download" },
  ];

  const navHtml = navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="ko-nav__link ${activeNav === item.id ? "is-active" : ""}">${item.label}</a>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ${escapeHtml(config.server.name)}</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body data-ss-sig="${escapeHtml(ssCtx.signature)}">
  <header class="ko-header">
    <div class="container ko-header__inner">
      <a href="/" class="ko-brand">
        <img src="/images/logo.jpg" alt="${escapeHtml(config.server.name)}" class="ko-brand__logo" />
        <div>
          <strong>${escapeHtml(config.server.name)}</strong>
          <small>${escapeHtml(config.server.version)} • ${escapeHtml(config.server.maxLevel)}</small>
        </div>
      </a>
      <nav class="ko-nav">${navHtml}</nav>
      <div class="ko-header__right">
        <span class="ko-online-pill">● ${status.players} Online</span>
        <a href="/register" class="ko-btn ko-btn--blue">Join Now</a>
      </div>
    </div>
  </header>

  <section class="ko-banner">
    <div class="container ko-banner__inner">
      <div>
        <span class="ko-badge ko-badge--blue">${escapeHtml(config.server.type)}</span>
        <h1>${escapeHtml(config.server.name)}</h1>
        <p>${escapeHtml(config.server.tagline)}</p>
      </div>
      <div class="nation-clash">
        <div class="nation-clash__labels">
          <span class="text-elmorad">EL MORAD ${status.elMoradPct}%</span>
          <span class="text-karus">${status.karusPct}% KARUS</span>
        </div>
        <div class="nation-clash__bar">
          <div class="nation-clash__elmorad" style="width:${status.elMoradPct}%"></div>
          <div class="nation-clash__karus" style="width:${status.karusPct}%"></div>
        </div>
        <div class="nation-clash__meta">
          <span>CSW Owner: <strong>${escapeHtml(status.cswOwner)}</strong></span>
          <span>UTC: <strong id="server-clock">--:--:--</strong></span>
        </div>
      </div>
    </div>
  </section>

  <main class="container ko-grid" id="panel-root">
    <div class="ko-main">${content}</div>

    <aside class="ko-sidebar">
      <section class="ko-card">
        <div class="ko-card__head">
          <span>War &amp; Event Schedule</span>
          <span class="ko-badge">LIVE</span>
        </div>
        <div class="ko-card__body event-list">
          <div class="event-row"><span>Castle Siege War</span><strong class="text-elmorad" data-countdown="7200">--:--:--</strong></div>
          <div class="event-row"><span>Border Defense War</span><strong data-countdown="1800">--:--:--</strong></div>
          <div class="event-row"><span>Juraid Mountain</span><strong data-countdown="3600">--:--:--</strong></div>
          <div class="event-row"><span>Forgotten Temple</span><strong data-countdown="5400">--:--:--</strong></div>
        </div>
      </section>

      ${renderVoteSidebarWidget(ssCtx, config.server.name)}
    </aside>
  </main>

  ${renderFooterAttribution(ssCtx, config.server.name)}

  <script src="/js/panel.js" defer></script>
</body>
</html>`;

  return verifyRenderedHtml(html, ssCtx);
}

module.exports = { renderPage };
