/**
 * Folio Reader - SillyTavern / TauriTavern Third-Party Extension (Modular)
 * Version: 1.0.2
 */
const FOLIO_VERSION = "1.0.2";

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
  function detectFolderSlug() {
    try {
      const u = new URL(import.meta.url);
      const m = u.pathname.match(/\/scripts\/extensions\/(?:third-party\/)?([^/]+)\//);
      if (m && m[1]) return decodeURIComponent(m[1]);
    } catch (e) {}
    return "folio-reader";
  }

  async function resolveExtensionTarget(headers) {
    const slug = detectFolderSlug();
    try {
      const res = await fetch("/api/extensions/discover", { method: "GET", headers });
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          const hit = list.find(item => {
            const n = String(item && item.name || "");
            return n === slug || n === `third-party/${slug}` || n.endsWith(`/${slug}`);
          });
          if (hit) {
            return {
              extensionName: hit.name,
              global: hit.type === "global",
            };
          }
        }
      }
    } catch (e) {}
    return { extensionName: `third-party/${slug}`, global: true };
  }

  async function runOneClickUpdate(btn, statusEl) {
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    const origText = btn.textContent;
    btn.textContent = "正在更新...";
    if (statusEl) statusEl.textContent = "正在查询扩展位置并从 GitHub 拉取...";

    const ctx = window.SillyTavern && window.SillyTavern.getContext ? window.SillyTavern.getContext() : null;
    const headers = (ctx && typeof ctx.getRequestHeaders === "function")
      ? ctx.getRequestHeaders()
      : { "Content-Type": "application/json" };

    try {
      const target = await resolveExtensionTarget(headers);
      const res = await fetch("/api/extensions/update", {
        method: "POST",
        headers,
        body: JSON.stringify(target),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || ("HTTP " + res.status));
      }
      const data = await res.json().catch(() => ({}));
      if (data && data.isUpToDate) {
        if (statusEl) statusEl.textContent = "已是最新版本（v" + FOLIO_VERSION + "），无需更新。";
        btn.disabled = false;
        btn.textContent = origText;
      } else {
        if (statusEl) statusEl.textContent = "更新成功，即将自动刷新页面...";
        setTimeout(() => location.reload(), 900);
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = "更新失败：" + (e && e.message ? e.message : "请检查网络或在「管理扩展」中手动点更新");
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
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <span style="font-size:13px;opacity:.75;">当前版本：v${FOLIO_VERSION}</span>
            <div style="display:flex;gap:6px;">
              <button id="folio-ext-ttbar-btn" type="button" class="menu_button" style="width:auto;padding:6px 10px;margin:0;white-space:nowrap;font-size:12px;">测试TT上下栏</button>
              <button id="folio-ext-update-btn" type="button" class="menu_button" style="width:auto;padding:6px 14px;margin:0;white-space:nowrap;">一键更新插件</button>
            </div>
          </div>
          <div id="folio-ext-update-status" style="font-size:12px;opacity:.75;line-height:1.5;white-space:pre-wrap;word-break:break-all;">覆盖上传单个模块到 GitHub 后，点此按钮即可自动拉取并刷新。</div>
        </div>
      </div>
    `;
    host.appendChild(wrap);

    const btn = document.getElementById("folio-ext-update-btn");
    const statusEl = document.getElementById("folio-ext-update-status");
    if (btn) btn.addEventListener("click", () => runOneClickUpdate(btn, statusEl));
    const ttBtn = document.getElementById("folio-ext-ttbar-btn");
    if (ttBtn) ttBtn.addEventListener("click", async () => {
      const S = window.__ST_FOLIO_SHARED__;
      if (!S) { if (statusEl) statusEl.textContent = "未就绪"; return; }
      S.setNativeBarColor?.("#111114");
      const info = await (S.debugTtBackdrop?.() || Promise.resolve("无诊断函数"));
      if (statusEl) statusEl.textContent = "已尝试染黑上下栏(3秒后恢复)：\n" + info;
      setTimeout(() => S.setNativeBarColor?.(null), 3000);
    });
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    if (mountPanel() || ++tries > 40) clearInterval(timer);
  }, 500);
  if (document.readyState !== "loading") mountPanel();
  else document.addEventListener("DOMContentLoaded", mountPanel);
})();
