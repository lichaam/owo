/**
 * Rei - SillyTavern / TauriTavern Third-Party Extension (Modular)
 * Version: 1.0.2
 */
const REI_VERSION = "1.3.4";

const MODULE_FILES = [
  "./modules/core.js",
  "./modules/chat.js",
  "./modules/fonts.js",
  "./modules/hud.js",
  "./modules/audio.js",
  "./modules/library.js",
  "./modules/shelf.js",
  "./modules/workspace.js",
];

const REI_ENABLED_KEY = "rei.flag.enabled";
const REI_HIDE_TOPBAR_KEY = "rei.flag.hideTopbar";

function isReiEnabled() {
  try { return localStorage.getItem(REI_ENABLED_KEY) !== "0"; } catch { return true; }
}
function isHideTopbarEnabled() {
  try { return localStorage.getItem(REI_HIDE_TOPBAR_KEY) !== "0"; } catch { return true; }
}
function syncTopbarClass() {
  document.body?.classList?.toggle("rei-show-native-topbar", !isHideTopbarEnabled());
}
syncTopbarClass();


async function bootModules() {
  if (!isReiEnabled()) return;
  syncTopbarClass();
  const bust = Date.now();
  for (const modPath of MODULE_FILES) {
    try {
      await import(`${modPath}?v=${bust}`);
    } catch (err) {
      console.error(`[Rei] 模块加载失败: ${modPath}`, err);
    }
  }
}
bootModules();


(function initReiExtensionPanel() {
  function detectFolderSlug() {
    try {
      const u = new URL(import.meta.url);
      const m = u.pathname.match(/\/scripts\/extensions\/(?:third-party\/)?([^/]+)\//);
      if (m && m[1]) return decodeURIComponent(m[1]);
    } catch (e) {}
    return "rei-reader";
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
        if (statusEl) statusEl.textContent = "已是最新版本（v" + REI_VERSION + "），无需更新。";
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
    if (document.getElementById("rei-ext-settings")) return true;
    const host = document.getElementById("extensions_settings2") || document.getElementById("extensions_settings");
    if (!host) return false;

    const wrap = document.createElement("div");
    wrap.id = "rei-ext-settings";
    wrap.className = "extension_container";
    wrap.innerHTML = `
      <div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header">
          <b>Rei</b>
          <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content" style="padding: 10px 4px; display:flex; flex-direction:column; gap:10px;">
          <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
            <span style="font-size:13px;">开启 Rei 插件</span>
            <input id="rei-ext-enable-chk" type="checkbox" ${isReiEnabled() ? "checked" : ""} style="width:18px;height:18px;accent-color:#111;margin:0;">
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
            <span style="font-size:13px;">隐藏酒馆原生顶部栏</span>
            <input id="rei-ext-hidebar-chk" type="checkbox" ${isHideTopbarEnabled() ? "checked" : ""} style="width:18px;height:18px;accent-color:#111;margin:0;">
          </label>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px;border-top:1px solid rgba(128,128,128,0.16);">
            <span style="font-size:13px;opacity:.75;">当前版本：v${REI_VERSION}</span>
            <button id="rei-ext-update-btn" type="button" class="menu_button" style="width:auto;padding:6px 14px;margin:0;white-space:nowrap;">一键更新插件</button>
          </div>
          <div id="rei-ext-update-status" style="font-size:12px;opacity:.65;line-height:1.5;">覆盖上传单个模块到 GitHub 后，点此按钮即可自动拉取并刷新。</div>
        </div>
      </div>
    `;
    host.appendChild(wrap);

    const btn = document.getElementById("rei-ext-update-btn");
    const statusEl = document.getElementById("rei-ext-update-status");
    if (btn) btn.addEventListener("click", () => runOneClickUpdate(btn, statusEl));

    const enableChk = document.getElementById("rei-ext-enable-chk");
    if (enableChk) enableChk.addEventListener("change", () => {
      const on = !!enableChk.checked;
      try { localStorage.setItem(REI_ENABLED_KEY, on ? "1" : "0"); } catch {}
      if (!on) {
        document.body.classList.remove("rei-reading", "rei-side-open", "rei-bg-on");
        try { window.ReiRuntime?.reader?.disable?.(); } catch {}
        if (statusEl) statusEl.textContent = "已关闭插件，刷新页面后完全恢复酒馆原生界面。";
        setTimeout(() => location.reload(), 450);
      } else {
        if (statusEl) statusEl.textContent = "已开启插件，正在刷新加载...";
        setTimeout(() => location.reload(), 300);
      }
    });

    const hideBarChk = document.getElementById("rei-ext-hidebar-chk");
    if (hideBarChk) hideBarChk.addEventListener("change", () => {
      const hide = !!hideBarChk.checked;
      try { localStorage.setItem(REI_HIDE_TOPBAR_KEY, hide ? "1" : "0"); } catch {}
      syncTopbarClass();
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
