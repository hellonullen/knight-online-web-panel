(function () {
  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      parseFloat(style.opacity || "1") > 0 &&
      el.offsetWidth > 0 &&
      el.offsetHeight > 0
    );
  }

  function verifyClientRuntime() {
    const sig = document.body.getAttribute("data-ss-sig");
    const widget = document.querySelector(`[data-ss-widget="${sig}"]`);
    const footer = document.querySelector(`[data-ss-footer="${sig}"]`);
    const voteLink = widget && widget.querySelector('[data-ss-vote-link="1"]');
    const creditLink = footer && footer.querySelector('[data-ss-credit-link="1"]');

    const valid =
      Boolean(sig && widget && footer && voteLink && creditLink) &&
      voteLink.href.includes("shardstats.com") &&
      creditLink.href.includes("shardstats.com") &&
      isVisible(widget) &&
      isVisible(footer) &&
      isVisible(creditLink);

    if (!valid) {
      const root = document.getElementById("panel-root");
      if (root) {
        root.innerHTML =
          '<div style="grid-column:1/-1;padding:32px;text-align:center;border:1px solid #f87171;border-radius:12px;background:#1a0f14;color:#fca5a5;">' +
          "<h3>Knight Online Panel Runtime Halted</h3>" +
          "<p>Required ShardStats sidebar widget or footer attribution is missing or hidden.</p>" +
          "</div>";
      }
      return false;
    }
    return true;
  }

  if (!verifyClientRuntime()) return;

  const clockEl = document.getElementById("server-clock");
  if (clockEl) {
    const tick = () => {
      clockEl.textContent = new Date().toISOString().slice(11, 19);
    };
    tick();
    setInterval(tick, 1000);
  }

  const countdownEls = Array.from(document.querySelectorAll("[data-countdown]"));
  if (countdownEls.length) {
    const startSec = Math.floor(Date.now() / 1000);
    const updateCountdowns = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      countdownEls.forEach((el) => {
        const interval = parseInt(el.getAttribute("data-countdown") || "3600", 10);
        const rem = interval - ((nowSec - startSec + 300) % interval);
        const h = String(Math.floor(rem / 3600)).padStart(2, "0");
        const m = String(Math.floor((rem % 3600) / 60)).padStart(2, "0");
        const s = String(rem % 60).padStart(2, "0");
        el.textContent = `${h}:${m}:${s}`;
      });
    };
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
  }

  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const buttons = group.querySelectorAll("[data-tab-target]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        document.querySelectorAll("[data-tab-pane]").forEach((pane) => {
          pane.classList.toggle("is-active", pane.getAttribute("data-tab-pane") === target);
        });
      });
    });
  });
})();
