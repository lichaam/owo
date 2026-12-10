/**
 * Folio Reader - SillyTavern / TauriTavern Third-Party Extension (Modular)
 * Version: 1.0.0
 */
const FOLIO_VERSION = "1.0.0";

const MODULE_FILES = [
  "./modules/01-core.js",
  "./modules/02-chat.js",
  "./modules/03-font.js",
  "./modules/04-hud.js",
  "./modules/05-music.js",
  "./modules/06-txt.js",
  "./modules/07-shelf.js",
  "./modules/08-sidebar.js",
];

// 1. 按严格顺序加载 8 个模块（带时间戳防 iOS WebView 缓存旧文件）
(async function bootModules() {
  const bust = Date.now();
  for (const modPath of MODULE_FILES) {
    try {
      await import(`${modPath}?v=${bust}`);
    } catch (err) {
      console.error(`[Folio Reader] 模块加载失败: ${modPath}`, err);
    }
  }
})();

// 2. 在扩展面板注入「Folio Reader」与「一键更新插件」按钮
(function initFolioExtensionPanel() {
  function detectExtensionName() {
    try {
      const u = new URL(import.meta.url);
      const m = u.pathname.match(/\/scripts\/extensions\/(third-party\/[^/]+)/);
      if (m && m[1]) return decodeURIComponent(m[1]);
    } catch (e) {}
    return "third-party/folio-reader";
  }

  async function runOneClickUpdate(btn, statusEl) {
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    const origText = btn.textContent;
    btn.textContent = "正在更新...";
    if (statusEl) statusEl.textContent = "正在从 GitHub 拉取最新版本...";

    const extName = detectExtensionName();
    const ctx = window.SillyTavern && window.SillyTavern.getContext ? window.SillyTavern.getContext() : null;
    const headers = (ctx && typeof ctx.getRequestHeaders === "function")
      ? ctx.getRequestHeaders()
      : { "Content-Type": "application/json" };

    async function tryUpdate(isGlobal) {
      const res = await fetch("/api/extensions/update", {
        method: "POST",
        headers,
        body: JSON.stringify({ extensionName: extName, global: isGlobal }),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || ("HTTP " + res.status));
      }
      return await res.json().catch(() => ({}));
    }

    try {
      let data;
      try {
        data = await tryUpdate(false);
      } catch (err) {
        data = await tryUpdate(true);
      }
      if (data && data.isUpToDate) {
        if (statusEl) statusEl.textContent = "已是最新版本（v" + FOLIO_VERSION + "），无需更新。";
        btn.disabled = false;
        btn.textContent = origText;
      } else {
        if (statusEl) statusEl.textContent = "更新成功，即将自动刷新页面...";
        setTimeout(() => location.reload(), 900);
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = "更新失败：" + (e && e.message ? e.message : "请检查网络或扩展目录");
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  function mountPanel() {
    if (document.getElementById("folio-ext-settings")) return true;
    const host = document.getElementById("extensions_settings2") || document.getElementById("extensions_settings");
    if (!host) return false;

    const wrap = document.createElement("div");
    wrap.id = "folio-ext-settings";
    wrap.className = "extension_container";
    wrap.innerHTML = `
      <div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header">
          <b>Folio Reader</b>
          <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content" style="padding: 10px 4px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
            <span style="font-size:13px;opacity:.75;">当前版本：v${FOLIO_VERSION}</span>
            <button id="folio-ext-update-btn" type="button" class="menu_button" style="width:auto;padding:6px 14px;margin:0;white-space:nowrap;">一键更新插件</button>
          </div>
          <div id="folio-ext-update-status" style="font-size:12px;opacity:.65;line-height:1.5;">覆盖上传单个模块到 GitHub 的 modules/ 目录后，点此按钮即可拉取并刷新。</div>
        </div>
      </div>
    `;
    host.appendChild(wrap);

    const btn = document.getElementById("folio-ext-update-btn");
    const statusEl = document.getElementById("folio-ext-update-status");
    if (btn) btn.addEventListener("click", () => runOneClickUpdate(btn, statusEl));
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    if (mountPanel() || ++tries > 40) clearInterval(timer);
  }, 500);
  if (document.readyState !== "loading") mountPanel();
  else document.addEventListener("DOMContentLoaded", mountPanel);
})();
