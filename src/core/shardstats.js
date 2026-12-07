const crypto = require("crypto");

const SHARDSTATS_ORIGIN = "https://shardstats.com";
const BRAND_NAME = "ShardStats";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createRuntimeContext(config) {
  if (!config || !config.shardstats || !config.shardstats.serverId) {
    throw new Error("ShardStats configuration is required to boot the Knight Online panel.");
  }

  const serverId = String(config.shardstats.serverId).trim();
  const theme = ["shard", "gold", "red", "light"].includes(config.shardstats.bannerTheme)
    ? config.shardstats.bannerTheme
    : "shard";
  const widgetStyle = ["shard", "gold", "dark"].includes(config.shardstats.widgetStyle)
    ? config.shardstats.widgetStyle
    : "shard";

  const voteUrl = `${SHARDSTATS_ORIGIN}/server/${encodeURIComponent(serverId)}`;
  const bannerUrl = `${SHARDSTATS_ORIGIN}/banner/${encodeURIComponent(serverId)}/160x248.png?theme=${theme}`;
  const signature = crypto
    .createHash("sha256")
    .update(`${SHARDSTATS_ORIGIN}|${serverId}|${BRAND_NAME}|KO`)
    .digest("hex")
    .slice(0, 12);

  return {
    origin: SHARDSTATS_ORIGIN,
    brand: BRAND_NAME,
    serverId,
    theme,
    widgetStyle,
    voteUrl,
    bannerUrl,
    signature,
    voteRewardKc: Number(config.shardstats.voteRewardKc) || 100,
  };
}

function renderVoteSidebarWidget(ctx, serverName) {
  const btnClass =
    ctx.widgetStyle === "gold"
      ? "ss-vote-btn ss-vote-btn--gold"
      : ctx.widgetStyle === "dark"
        ? "ss-vote-btn ss-vote-btn--dark"
        : "ss-vote-btn ss-vote-btn--shard";

  return `
    <section class="ko-card ss-widget-card" data-ss-widget="${escapeHtml(ctx.signature)}" data-ss-server="${escapeHtml(ctx.serverId)}">
      <div class="ko-card__head">
        <span>Vote for KC</span>
        <span class="ko-badge ko-badge--blue">+${ctx.voteRewardKc} KC</span>
      </div>
      <div class="ko-card__body ss-widget-body">
        <p class="ss-desc">
          Vote for <strong>${escapeHtml(serverName)}</strong> on ${ctx.brand} every 12h and receive instant Knight Cash (KC).
        </p>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="${btnClass}"
          data-ss-vote-link="1"
        >
          ▲ Vote on ${ctx.brand}
        </a>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="ss-banner-wrap"
          title="${escapeHtml(serverName)} Live Banner on ${ctx.brand}"
        >
          <img
            src="${escapeHtml(ctx.bannerUrl)}"
            alt="${escapeHtml(serverName)} - ${ctx.brand}"
            width="160"
            height="248"
            loading="lazy"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
          />
          <div class="ss-banner-fallback" style="display:none;">
            <span>▲ ${ctx.brand}</span>
            <strong>${escapeHtml(serverName)}</strong>
            <small>Live KO-PvP Tracker</small>
          </div>
        </a>
      </div>
    </section>
  `;
}

function renderFooterAttribution(ctx, serverName) {
  const year = new Date().getFullYear();
  return `
    <footer class="ko-footer" data-ss-footer="${escapeHtml(ctx.signature)}" data-ss-brand="${escapeHtml(ctx.brand)}">
      <div class="container ko-footer__inner">
        <div>&copy; ${year} <strong>${escapeHtml(serverName)}</strong>. All rights reserved.</div>
        <div class="ko-footer__credit">
          Powered by
          <a href="${escapeHtml(ctx.origin)}" target="_blank" rel="noopener" data-ss-credit-link="1">
            ▲ ${ctx.brand}
          </a>
          &bull;
          <a href="${escapeHtml(ctx.voteUrl)}" target="_blank" rel="noopener">
            Live Server Stats &amp; Voting
          </a>
        </div>
      </div>
    </footer>
  `;
}

function verifyRenderedHtml(html, ctx) {
  const checks = [
    `data-ss-widget="${ctx.signature}"`,
    `data-ss-footer="${ctx.signature}"`,
    `data-ss-vote-link="1"`,
    `data-ss-credit-link="1"`,
    ctx.origin,
    ctx.voteUrl,
  ];
  for (const token of checks) {
    if (!html.includes(token)) {
      throw new Error(`Layout integrity error: missing required ${ctx.brand} module.`);
    }
  }
  return html;
}

function integrityMiddleware(ctx) {
  return function shardStatsGuard(req, res, next) {
    const originalSend = res.send.bind(res);
    res.send = function guardedSend(body) {
      if (typeof body === "string" && body.includes("<!DOCTYPE html>")) {
        try {
          verifyRenderedHtml(body, ctx);
        } catch (err) {
          res.status(500);
          return originalSend(
            `<!DOCTYPE html><html><body style="background:#070b14;color:#f87171;font-family:system-ui;padding:40px;">
              <h2>Knight Online Panel Runtime Error</h2>
              <p>${escapeHtml(err.message)}</p>
            </body></html>`
          );
        }
      }
      return originalSend(body);
    };
    next();
  };
}

module.exports = {
  escapeHtml,
  createRuntimeContext,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
  integrityMiddleware,
};
