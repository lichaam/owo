(() => {
    'use strict';


    const waitRei = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.ReiRuntime?.ready ? w.ReiRuntime.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitRei(S => {
        S.unmount('hud');
        const { w, d, ICONS, DEFAULTS, THEMES, BUILTIN_STYLES, FLIPS, ALIGNS, WEIGHTS, settings, saveSettings, savedStyles, persistSavedStyles, savedBgConfigs, persistBgConfigs, getCtx, updateRangeFill, showToast, isDarkHex, cleanTxtTitle } = S;

        const VER_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';
        const verCss = d.createElement('style');
        verCss.id = 'rei-hud-ver-css';
        verCss.textContent = `
            .rk-ver-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; }
            .rk-ver-title { font-size:12.5px; font-weight:600; color:var(--rei-ui-fg); }
            .rk-ver-acts { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
            .rk-ver-btn { padding:5px 10px; border-radius:999px; border:1px solid var(--rei-ui-line); background:var(--rei-ui-surface); color:var(--rei-ui-fg); font-size:11.5px; font-weight:500; cursor:pointer; }
            .rk-ver-btn:disabled { opacity:0.35; cursor:default; }
            .rk-ver-btn.danger { color:#d93025; border-color:rgba(217,48,37,0.28); }
            .rk-ver-list { display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; -webkit-overflow-scrolling:touch; padding-right:2px; }
            .rk-ver-item { display:flex; align-items:center; gap:8px; width:100%; text-align:left; padding:8px 10px; border-radius:10px; border:1px solid var(--rei-ui-line); background:var(--rei-ui-surface); color:var(--rei-ui-fg); cursor:pointer; box-sizing:border-box; }
            .rk-ver-item.active { border-color:var(--rei-ui-fg); background:var(--rei-ui-bg); }
            .rk-ver-badge { flex:0 0 auto; font-size:11px; font-weight:600; font-variant-numeric:tabular-nums; padding:2px 6px; border-radius:6px; background:rgba(128,128,128,0.12); color:var(--rei-ui-fg2); }
            .rk-ver-item.active .rk-ver-badge { background:var(--rei-ui-fg); color:var(--rei-ui-bg); }
            .rk-ver-snip { flex:1; min-width:0; font-size:12px; color:var(--rei-ui-fg2); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        `;
        d.head.appendChild(verCss);

        function getActiveSwipeState() {
            const cur = S.reader?.active?.() || null;
            const ctx = getCtx();
            const mesId = cur ? Number(cur.getAttribute('mesid')) : -1;
            const msg = mesId >= 0 ? ctx?.chat?.[mesId] : null;
            const swipes = (Array.isArray(msg?.swipes) && msg.swipes.length) ? msg.swipes : (msg ? [msg.mes || ''] : []);
            const swTot = Math.max(1, swipes.length);
            const swIdx = Math.max(0, Math.min(swTot - 1, msg?.swipe_id ?? 0));
            const isLast = mesId >= 0 && mesId === (ctx?.chat?.length || 1) - 1;
            const canGen = !!cur && (isLast || mesId === 0) && !!cur.querySelector('.swipe_right');
            return { cur, mesId, msg, swipes, swIdx, swTot, canGen };
        }

        let hudTab = '';
        const hud = d.createElement('div');
        hud.id = 'rk-hud';
        hud.innerHTML = `
            <div id="rk-backdrop"></div>
            <div id="rk-top">
                <div class="rk-top-left">
                    <button type="button" class="rk-top-btn" data-wr="sidebar" title="侧边栏">${ICONS.sidebar}</button>
                    <button type="button" class="rk-top-btn" data-wr="shelf" title="书架">${ICONS.shelf || ICONS.book}</button>
                </div>
                <div class="rk-top-title" id="rk-top-title">微信读书</div>
                <div class="rk-top-right">
                    <button type="button" class="rk-top-btn" data-wr="txt-search" title="搜索" style="display:none;">${ICONS.search || ''}</button>
                    <button type="button" class="rk-top-btn" data-wr="txt-hub" title="编辑">${ICONS.edit || ICONS.book}</button>
                    <button type="button" class="rk-top-btn" data-wr="music-tab" title="听歌">${ICONS.note}</button>
                    <button type="button" class="rk-top-btn" data-wr="more" title="更多">${ICONS.more}</button>
                    <div id="rk-more-pop">
                        <button type="button" data-wr="info">Thinking</button>
                        <button type="button" data-wr="mes-menu">消息菜单</button>
                    </div>
                </div>
            </div>
            <div id="rk-bot">
                <div id="rk-subpanel"></div>
                <div id="rk-prog-bar">
                    <button type="button" class="rk-prog-btn" data-wr="ch-prev">上一章</button>
                    <div class="rk-prog-mid">
                        <div class="rk-prog-label" id="rk-prog-label">第 1 章</div>
                        <input type="range" class="rk-range" id="rk-prog-range" min="0" max="0" step="1" value="0">
                    </div>
                    <button type="button" class="rk-prog-btn" data-wr="ch-next">下一章</button>
                </div>
                <div class="rk-dock">
                    <button type="button" class="rk-dock-btn" data-dock="dir">${ICONS.dir}<span>目录</span></button>
                    <button type="button" class="rk-dock-btn" data-dock="bg">${ICONS.sun}<span>背景</span></button>
                    <button type="button" class="rk-dock-btn" data-dock="aa"><span class="rk-dock-aa">Aa</span><span>排版</span></button>
                </div>
            </div>
        `;
        d.body.appendChild(hud);

        function syncHudMeta() {
            const book = S.txt?.activeBook?.() || null;
            const moreBtn = hud.querySelector('[data-wr="more"]');
            if (moreBtn) moreBtn.style.display = book ? 'none' : '';
            const searchBtn = hud.querySelector('[data-wr="txt-search"]');
            if (searchBtn) searchBtn.style.display = book ? '' : 'none';
            const hubBtn = hud.querySelector('[data-wr="txt-hub"]');
            if (hubBtn) {
                hubBtn.innerHTML = book ? ICONS.book : (ICONS.edit || ICONS.book);
                hubBtn.title = book ? '书屋' : '编辑';
            }
            if (book) hud.querySelector('#rk-more-pop')?.classList.remove('open');

            const prevBtn = hud.querySelector('[data-wr="ch-prev"]');
            const nextBtn = hud.querySelector('[data-wr="ch-next"]');
            if (book) {
                const tot = book.chapters.length, idx = Math.max(0, Math.min(tot - 1, book.curChapter || 0));
                hud.querySelector('#rk-top-title').textContent = cleanTxtTitle(book.title);
                const pr = hud.querySelector('#rk-prog-range');
                pr.max = String(Math.max(0, tot - 1)); pr.value = String(idx); updateRangeFill(pr);
                hud.querySelector('#rk-prog-label').textContent = `${book.chapters[idx]?.title || ''}（${idx + 1}/${tot}）`;
                prevBtn.textContent = '上一章'; nextBtn.textContent = '下一章';
                prevBtn.disabled = idx <= 0;
                nextBtn.disabled = idx >= tot - 1;
            } else {
                const ctx = getCtx(), ch = ctx?.characters?.[ctx.characterId];
                hud.querySelector('#rk-top-title').textContent = ch?.name || ch?.data?.name || ctx?.name2 || '微信读书';
                const st = getActiveSwipeState();
                const pr = hud.querySelector('#rk-prog-range');
                pr.max = String(Math.max(0, st.swTot - 1)); pr.value = String(st.swIdx); updateRangeFill(pr);
                const floorLabel = st.mesId === 0 ? '开场白' : (st.mesId > 0 ? `第 ${st.mesId + 1} 楼` : '当前楼层');
                hud.querySelector('#rk-prog-label').textContent = st.msg ? `${floorLabel} · 版本 ${st.swIdx + 1} / ${st.swTot}` : '暂无内容';
                prevBtn.textContent = '上一版';
                nextBtn.textContent = (st.swIdx + 1 >= st.swTot && st.canGen) ? '+ 新版' : '下一版';
                prevBtn.disabled = !st.msg || st.swIdx <= 0;
                nextBtn.disabled = !st.msg || (st.swIdx + 1 >= st.swTot && !st.canGen);
            }
            hud.querySelectorAll('.rk-dock-btn').forEach(b => b.classList.toggle('active', b.dataset.dock === hudTab));
            hud.querySelector('#rk-prog-bar').classList.toggle('hidden', !!hudTab);
        }

        function applyStylePreset(st) {
            ['fontId', 'fontSize', 'fontWeight', 'textAlign', 'lineHeight', 'letterSpacing', 'paraGap', 'leftSpace', 'rightSpace', 'topSpace', 'bottomSpace', 'paraIndent', 'showWordCount', 'showPercent'].forEach(k => { if (st[k] !== undefined) settings[k] = st[k]; });
            if (st.paper) { settings.paper = st.paper; settings.backgroundEnabled = false; }
            if (st.ink) settings.ink = st.ink;
            saveSettings();
            const f = S.fonts?.getCurrent?.(); if (f?.url) S.fonts?.mount?.(f, false).catch(() => {});
            S.applyAppearance(); renderSubpanel(); showToast(`已切换样式：${st.name}`);
        }
        function applyBgPreset(cfg) {
            settings.paper = cfg.paper || '#ffffff';
            settings.ink = cfg.ink || '#1a1b1e';
            settings.backgroundId = cfg.backgroundId || null;
            settings.backgroundEnabled = !!cfg.backgroundEnabled && S.backgrounds.some(b => b.id === cfg.backgroundId);
            saveSettings(); S.applyAppearance(); renderSubpanel(); showToast(`已应用配色：${cfg.name}`);
        }

        function renderSubpanel() {
            const panel = hud.querySelector('#rk-subpanel');
            syncHudMeta();
            hud.classList.toggle('rei-mu-full', hud.classList.contains('open') && hudTab === 'music');
            if (!hudTab) { panel.classList.remove('open'); panel.replaceChildren(); return; }
            panel.classList.add('open');

            if (hudTab === 'aa') {
                const curFont = S.fonts?.getCurrent?.() || { id: 'system', name: '系统黑体', family: S.SYS_FONT };
                const allFonts = S.fonts?.getAll?.() || [curFont];
                panel.innerHTML = `
                    <div class="rk-aa-row">
                        <span class="rk-aa-label">样式</span>
                        <div class="rk-font-strip">
                            <button type="button" class="rk-chip" data-style-save="1" style="border-style:dashed;">+ 存为预设</button>
                            ${(BUILTIN_STYLES || []).map((st, i) => {
                                const act = (!st.paper || settings.paper === st.paper) && Number(settings.fontSize) === Number(st.fontSize) && Number(settings.lineHeight) === Number(st.lineHeight) && Number(settings.letterSpacing) === Number(st.letterSpacing);
                                return `<button type="button" class="rk-chip${act ? ' active' : ''}" data-builtin-style="${i}">${st.name}</button>`;
                            }).join('')}
                            ${savedStyles.map((st, i) => `<span class="rk-chip" data-style-idx="${i}"><span>${st.name}</span><span class="rk-chip-del" data-style-del="${i}">×</span></span>`).join('')}
                        </div>
                    </div>
                    <div class="rk-aa-row">
                        <span class="rk-aa-label">字号</span>
                        <div class="rk-size-pill">
                            <button type="button" data-aa-step="fontSize" data-d="-0.5">A-</button>
                            <input type="range" class="rk-range" data-aa-range="fontSize" min="12" max="32" step="0.5" value="${settings.fontSize}">
                            <button type="button" data-aa-step="fontSize" data-d="0.5">A+</button>
                        </div>
                        <span class="rk-aa-val" data-aa-out="fontSize">${settings.fontSize}</span>
                    </div>
                    <div class="rk-aa-row">
                        <span class="rk-aa-label">字体</span>
                        <div class="rk-font-strip">
                            ${allFonts.map(f => `<button type="button" class="rk-chip${curFont.id === f.id ? ' active' : ''}" data-aa-font="${f.id}" style="font-family:${f.family.replace(/"/g, "'")}">${f.name}</button>`).join('')}
                            <button type="button" class="rk-chip" data-aa-allfonts="1">全部 / 导入 ›</button>
                        </div>
                    </div>
                    <div class="rk-aa-row">
                        <span class="rk-aa-label">字重</span>
                        <div class="rk-seg">${WEIGHTS.map(([v, l]) => `<button type="button" class="${String(settings.fontWeight) === v ? 'active' : ''}" data-aa-weight="${v}">${l}</button>`).join('')}</div>
                    </div>
                    <div class="rk-aa-row">
                        <span class="rk-aa-label">对齐</span>
                        <div class="rk-seg">${ALIGNS.map(([v, l]) => `<button type="button" class="${settings.textAlign === v ? 'active' : ''}" data-aa-align="${v}">${l}</button>`).join('')}</div>
                    </div>
                    <div class="rk-aa-row"><span class="rk-aa-label">行距</span><input type="range" class="rk-range" data-aa-range="lineHeight" min="1.2" max="2.6" step="0.05" value="${settings.lineHeight}"><span class="rk-aa-val" data-aa-out="lineHeight">${Number(settings.lineHeight).toFixed(2)}</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">字距</span><input type="range" class="rk-range" data-aa-range="letterSpacing" min="-0.02" max="0.15" step="0.01" value="${settings.letterSpacing}"><span class="rk-aa-val" data-aa-out="letterSpacing">${Number(settings.letterSpacing).toFixed(2)}em</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">段距</span><input type="range" class="rk-range" data-aa-range="paraGap" min="0" max="2" step="0.05" value="${settings.paraGap}"><span class="rk-aa-val" data-aa-out="paraGap">${Number(settings.paraGap).toFixed(2)}em</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">左边距</span><input type="range" class="rk-range" data-aa-range="leftSpace" min="8" max="72" step="2" value="${settings.leftSpace}"><span class="rk-aa-val" data-aa-out="leftSpace">${settings.leftSpace}px</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">右边距</span><input type="range" class="rk-range" data-aa-range="rightSpace" min="8" max="72" step="2" value="${settings.rightSpace}"><span class="rk-aa-val" data-aa-out="rightSpace">${settings.rightSpace}px</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">上边距</span><input type="range" class="rk-range" data-aa-range="topSpace" min="0" max="90" step="2" value="${settings.topSpace}"><span class="rk-aa-val" data-aa-out="topSpace">${settings.topSpace}px</span></div>
                    <div class="rk-aa-row"><span class="rk-aa-label">下边距</span><input type="range" class="rk-range" data-aa-range="bottomSpace" min="0" max="90" step="2" value="${settings.bottomSpace}"><span class="rk-aa-val" data-aa-out="bottomSpace">${settings.bottomSpace}px</span></div>
                    <div class="rk-toggle-row"><span>首行缩进</span><input type="checkbox" class="rei-switch" data-aa-chk="paraIndent" ${settings.paraIndent ? 'checked' : ''}></div>
                    <div class="rk-toggle-row"><span>显示进度</span><input type="checkbox" class="rei-switch" data-aa-chk="showPercent" ${settings.showPercent ? 'checked' : ''}></div>
                    <button type="button" class="rei-ghost-btn" data-aa-reset="1" style="margin-top:6px;">重置排版</button>
                `;
            } else if (hudTab === 'bg') {
                panel.innerHTML = `
                    <div style="font-size:12px;color:var(--rei-ui-muted);margin-bottom:6px;">翻页方式</div>
                    <div class="rk-seg" style="border-radius:12px;margin-bottom:12px;">
                        ${FLIPS.map(([m, l]) => `<button type="button" class="${settings.flipMode === m ? 'active' : ''}" data-flip-mode="${m}" style="padding:7px 4px;">${l}</button>`).join('')}
                    </div>
                    <div class="rk-toggle-row" style="padding-top:2px;">
                        <span>纸色与墨色</span>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--rei-ui-fg2);">纸色<input type="color" data-bg-color="paper" value="${settings.paper}" style="width:22px;height:22px;border:0;background:transparent;"></label>
                            <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--rei-ui-fg2);">字色<input type="color" data-bg-color="ink" value="${settings.ink}" style="width:22px;height:22px;border:0;background:transparent;"></label>
                        </div>
                    </div>
                    <div class="rk-paper-grid">
                        ${THEMES.map((t, i) => {
                            const act = !settings.backgroundEnabled && t.paper === settings.paper && t.ink === settings.ink;
                            return `<button type="button" class="rk-paper-btn${act ? ' active' : ''}" data-bg-theme="${i}" style="background:${t.paper};color:${t.ink};"><span>Aa</span><span>${t.name}</span></button>`;
                        }).join('')}
                    </div>
                    <div class="rk-aa-row" style="padding:2px 0 8px;">
                        <span class="rk-aa-label">配置</span>
                        <div class="rk-font-strip">
                            <button type="button" class="rk-chip" data-bg-save="1" style="border-style:dashed;">+ 存为预设</button>
                            ${savedBgConfigs.map((c, i) => `<span class="rk-chip" data-bg-preset="${i}"><span>${c.name}</span><span class="rk-chip-del" data-bg-del="${i}">×</span></span>`).join('')}
                        </div>
                    </div>
                    <div style="font-size:12px;color:var(--rei-ui-muted);">底图 · ${S.backgrounds.length}</div>
                    <div class="rei-bg-grid" id="rk-bg-grid"></div>
                    ${settings.backgroundEnabled ? `
                    <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--rei-ui-line);display:flex;flex-direction:column;gap:8px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                            <span style="font-size:12px;color:var(--rei-ui-muted);">底图对齐微调</span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rk-chip" id="rk-bg-pos-copy" style="padding:3px 9px;font-size:11px;">复制参数</button>
                                <button type="button" class="rk-chip" id="rk-bg-pos-reset" style="padding:3px 9px;font-size:11px;">重置</button>
                            </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;font-size:12px;">
                            <span style="width:28px;color:var(--rei-ui-muted);">缩放</span>
                            <button type="button" class="rk-chip" data-bg-nudge="bgScale:-1" style="padding:2px 7px;font-size:12px;min-width:24px;">-</button>
                            <input type="range" class="rk-range" id="rk-bg-scale" min="50" max="200" step="1" value="${settings.bgScale ?? 100}" style="flex:1;">
                            <button type="button" class="rk-chip" data-bg-nudge="bgScale:1" style="padding:2px 7px;font-size:12px;min-width:24px;">+</button>
                            <span id="rk-bg-scale-v" style="width:42px;text-align:right;font-variant-numeric:tabular-nums;color:var(--rei-ui-muted);">${settings.bgScale ?? 100}%</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;font-size:12px;">
                            <span style="width:28px;color:var(--rei-ui-muted);">上下</span>
                            <button type="button" class="rk-chip" data-bg-nudge="bgY:-1" style="padding:2px 7px;font-size:12px;min-width:24px;">-</button>
                            <input type="range" class="rk-range" id="rk-bg-y" min="-200" max="200" step="1" value="${settings.bgY ?? 0}" style="flex:1;">
                            <button type="button" class="rk-chip" data-bg-nudge="bgY:1" style="padding:2px 7px;font-size:12px;min-width:24px;">+</button>
                            <span id="rk-bg-y-v" style="width:42px;text-align:right;font-variant-numeric:tabular-nums;color:var(--rei-ui-muted);">${settings.bgY ?? 0}px</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;font-size:12px;">
                            <span style="width:28px;color:var(--rei-ui-muted);">左右</span>
                            <button type="button" class="rk-chip" data-bg-nudge="bgX:-1" style="padding:2px 7px;font-size:12px;min-width:24px;">-</button>
                            <input type="range" class="rk-range" id="rk-bg-x" min="-200" max="200" step="1" value="${settings.bgX ?? 0}" style="flex:1;">
                            <button type="button" class="rk-chip" data-bg-nudge="bgX:1" style="padding:2px 7px;font-size:12px;min-width:24px;">+</button>
                            <span id="rk-bg-x-v" style="width:42px;text-align:right;font-variant-numeric:tabular-nums;color:var(--rei-ui-muted);">${settings.bgX ?? 0}px</span>
                        </div>
                    </div>` : ''}
                `;
                const grid = panel.querySelector('#rk-bg-grid');
                S.backgrounds.forEach(item => {
                    const tile = d.createElement('div'); tile.className = 'rei-bg-tile';
                    tile.style.backgroundImage = `url("${item.url}")`;
                    tile.setAttribute('aria-pressed', String(settings.backgroundEnabled && settings.backgroundId === item.id));
                    tile.addEventListener('click', () => { settings.backgroundId = item.id; settings.backgroundEnabled = true; saveSettings(); S.applyAppearance(); renderSubpanel(); });
                    const del = d.createElement('button'); del.type = 'button'; del.className = 'rei-bg-del'; del.textContent = '×';
                    del.addEventListener('click', e => { e.stopPropagation(); S.bgs?.remove?.(item); });
                    tile.appendChild(del); grid.appendChild(tile);
                });
                const add = d.createElement('button'); add.type = 'button'; add.className = 'rei-bg-add'; add.textContent = '+ 添加底图';
                add.addEventListener('click', () => S.bgs?.pickFile?.());
                grid.appendChild(add);
                const bindBgRange = (id, key, unit) => {
                    const inp = panel.querySelector(id);
                    const lbl = panel.querySelector(id + '-v');
                    if (!inp) return;
                    updateRangeFill(inp);
                    inp.addEventListener('input', () => {
                        settings[key] = Number(inp.value);
                        if (lbl) lbl.textContent = inp.value + unit;
                        updateRangeFill(inp);
                        saveSettings();
                        S.applyAppearance();
                    });
                };
                bindBgRange('#rk-bg-scale', 'bgScale', '%');
                bindBgRange('#rk-bg-y', 'bgY', 'px');
                bindBgRange('#rk-bg-x', 'bgX', 'px');
                const bgMap = {
                    bgScale: { id: '#rk-bg-scale', unit: '%', min: 50, max: 200 },
                    bgY: { id: '#rk-bg-y', unit: 'px', min: -200, max: 200 },
                    bgX: { id: '#rk-bg-x', unit: 'px', min: -200, max: 200 },
                };
                panel.querySelectorAll('[data-bg-nudge]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const [key, deltaStr] = (btn.dataset.bgNudge || '').split(':');
                        const cfg = bgMap[key]; if (!cfg) return;
                        const cur = Number(settings[key] ?? (key === 'bgScale' ? 100 : 0));
                        const nxt = Math.max(cfg.min, Math.min(cfg.max, cur + Number(deltaStr || 0)));
                        settings[key] = nxt;
                        const inp = panel.querySelector(cfg.id), lbl = panel.querySelector(cfg.id + '-v');
                        if (inp) { inp.value = String(nxt); updateRangeFill(inp); }
                        if (lbl) lbl.textContent = nxt + cfg.unit;
                        saveSettings(); S.applyAppearance();
                    });
                });
                panel.querySelector('#rk-bg-pos-copy')?.addEventListener('click', () => {
                    const txt = `缩放 ${settings.bgScale ?? 100}% · 上下 ${settings.bgY ?? 0}px · 左右 ${settings.bgX ?? 0}px`;
                    navigator.clipboard?.writeText?.(txt).then(() => showToast('已复制：' + txt)).catch(() => showToast(txt));
                });
                panel.querySelector('#rk-bg-pos-reset')?.addEventListener('click', () => {
                    settings.bgScale = 100; settings.bgX = 0; settings.bgY = -14;
                    saveSettings(); S.applyAppearance(); renderSubpanel();
                });
            } else if (hudTab === 'ver') {
                if (S.txt?.activeBook?.()) {
                    panel.innerHTML = '<div style="padding:20px 0;text-align:center;font-size:12.5px;color:var(--rei-ui-muted);">当前为 TXT 小说阅读器，无多版本切换</div>';
                } else {
                    const st = getActiveSwipeState();
                    if (!st.msg) {
                        panel.innerHTML = '<div style="padding:20px 0;text-align:center;font-size:12.5px;color:var(--rei-ui-muted);">暂无可切换版本的楼层</div>';
                    } else {
                        const floorLabel = st.mesId === 0 ? '开场白' : `第 ${st.mesId + 1} 楼`;
                        const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
                        panel.innerHTML = `
                            <div class="rk-ver-head">
                                <span class="rk-ver-title">${floorLabel} · 版本 ${st.swIdx + 1} / ${st.swTot}</span>
                                <div class="rk-ver-acts">
                                    <button type="button" class="rk-ver-btn" data-ver-act="gen" ${st.canGen ? '' : 'disabled'}>+ 新生成</button>
                                    ${st.swTot > 1 ? '<button type="button" class="rk-ver-btn danger" data-ver-act="del-sw">删此版</button>' : ''}
                                    <button type="button" class="rk-ver-btn danger" data-ver-act="del-fl">删此楼</button>
                                </div>
                            </div>
                            <div class="rk-ver-list">
                                ${st.swipes.map((txt, i) => {
                                    const snip = String(txt || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 48) || '（空内容）';
                                    return `<button type="button" class="rk-ver-item${i === st.swIdx ? ' active' : ''}" data-ver-idx="${i}"><span class="rk-ver-badge">#${i + 1}</span><span class="rk-ver-snip">${esc(snip)}</span></button>`;
                                }).join('')}
                            </div>
                        `;
                    }
                }
            } else if (hudTab === 'music') {
                if (S.music?.render) S.music.render(panel, closeHud);
                else panel.innerHTML = '<div style="padding:40px 0;text-align:center;color:#8e8e93;">请先启用「SF-05 沉浸音乐资料库」</div>';
            }
            hud.querySelectorAll('input.rk-range').forEach(updateRangeFill);
        }

        function openHud(tab = '') { hudTab = tab; hud.classList.add('open'); hud.querySelector('#rk-more-pop').classList.remove('open'); renderSubpanel(); }
        function closeHud() { S.music?.closeDetail?.(); hud.classList.remove('open', 'rei-mu-full'); hud.querySelector('#rk-more-pop').classList.remove('open'); hudTab = ''; }

        hud.querySelector('#rk-backdrop').addEventListener('click', closeHud);
        hud.addEventListener('click', e => {
            if (!e.target.closest('[data-wr="more"]') && !e.target.closest('#rk-more-pop')) hud.querySelector('#rk-more-pop').classList.remove('open');
            const wr = e.target.closest('[data-wr]')?.dataset.wr;
            if (wr === 'shelf') S.shelf?.open?.();
            else if (wr === 'sidebar') { closeHud(); S.bars?.setSide?.(true); }
            else if (wr === 'txt-search') { closeHud(); S.txt?.openSearch?.(); }
            else if (wr === 'txt-hub') { if (S.txt?.activeBook?.()) S.txt.openHub(); else { closeHud(); S.reader?.editActive?.(); } }
            else if (wr === 'music-tab') { hudTab = hudTab === 'music' ? '' : 'music'; renderSubpanel(); }
            else if (wr === 'more') hud.querySelector('#rk-more-pop').classList.toggle('open');
            else if (wr === 'edit-mes') { closeHud(); S.reader?.editActive?.(); }
            else if (wr === 'info') { closeHud(); S.modals?.openInfo?.(); }
            else if (wr === 'mes-menu') { closeHud(); S.modals?.openMesMenu?.(); }
            else if (wr === 'ch-prev' || wr === 'ch-next') {
                const dlt = wr === 'ch-prev' ? -1 : 1, book = S.txt?.activeBook?.();
                if (book) { S.txt?.jumpChapter?.((book.curChapter || 0) + dlt); syncHudMeta(); }
                else {
                    const st = getActiveSwipeState();
                    if (!st.msg) return;
                    const target = st.swIdx + dlt;
                    if (target >= 0 && target < st.swTot) {
                        Promise.resolve(S.modals?.switchSwipe?.(st.mesId, target)).then(() => syncHudMeta());
                    } else if (dlt > 0 && st.canGen) {
                        const nat = st.cur.querySelector('.swipe_right');
                        if (nat) { closeHud(); S.reader?.cancelTurn?.(); S.reader?.resetPage?.(); nat.click(); S.reader?.schedule?.(); }
                    }
                }
            }
            const dock = e.target.closest('[data-dock]')?.dataset.dock;
            if (dock === 'dir') { closeHud(); S.modals?.openDir?.(); }
            else if (dock) { hudTab = hudTab === dock ? '' : dock; renderSubpanel(); }

            if (e.target.closest('[data-style-save]')) {
                const defName = `样式 ${savedStyles.length + 1}`, name = w.prompt('给这套排版样式起个名字：', defName);
                if (name === null) return;
                const clean = name.trim() || defName;
                savedStyles.push({
                    name: clean.slice(0, 12), fontId: settings.fontId, fontSize: settings.fontSize, fontWeight: settings.fontWeight,
                    textAlign: settings.textAlign, lineHeight: settings.lineHeight, letterSpacing: settings.letterSpacing,
                    paraGap: settings.paraGap, leftSpace: settings.leftSpace, rightSpace: settings.rightSpace,
                    topSpace: settings.topSpace, bottomSpace: settings.bottomSpace, paraIndent: settings.paraIndent, showWordCount: settings.showWordCount, showPercent: settings.showPercent
                });
                persistSavedStyles(); renderSubpanel(); showToast(`已保存样式：${clean}`); return;
            }
            const delStyle = e.target.closest('[data-style-del]')?.dataset.styleDel;
            if (delStyle !== undefined) { e.stopPropagation(); savedStyles.splice(Number(delStyle), 1); persistSavedStyles(); renderSubpanel(); return; }
            const biIdx = e.target.closest('[data-builtin-style]')?.dataset.builtinStyle;
            if (biIdx !== undefined) { const st = (BUILTIN_STYLES || [])[Number(biIdx)]; if (st) applyStylePreset(st); return; }
            const stIdx = e.target.closest('[data-style-idx]')?.dataset.styleIdx;
            if (stIdx !== undefined) { const st = savedStyles[Number(stIdx)]; if (st) applyStylePreset(st); return; }

            if (e.target.closest('[data-bg-save]')) {
                const defName = `配色 ${savedBgConfigs.length + 1}`, name = w.prompt('保存当前配色/壁纸配置：', defName);
                if (name === null) return;
                const clean = name.trim() || defName;
                savedBgConfigs.push({ name: clean.slice(0, 12), paper: settings.paper, ink: settings.ink, backgroundId: settings.backgroundId, backgroundEnabled: settings.backgroundEnabled });
                persistBgConfigs(); renderSubpanel(); showToast(`已保存配置：${clean}`); return;
            }
            const delBg = e.target.closest('[data-bg-del]')?.dataset.bgDel;
            if (delBg !== undefined) { e.stopPropagation(); savedBgConfigs.splice(Number(delBg), 1); persistBgConfigs(); renderSubpanel(); return; }
            const preBg = e.target.closest('[data-bg-preset]')?.dataset.bgPreset;
            if (preBg !== undefined) { const c = savedBgConfigs[Number(preBg)]; if (c) applyBgPreset(c); return; }

            const fId = e.target.closest('[data-aa-font]')?.dataset.aaFont;
            if (fId) S.fonts?.select?.(fId);
            if (e.target.closest('[data-aa-allfonts]')) S.fonts?.openDialog?.();
            const stepEl = e.target.closest('[data-aa-step]');
            if (stepEl) { settings.fontSize = Math.round(Math.min(32, Math.max(12, Number(settings.fontSize) + Number(stepEl.dataset.d))) * 2) / 2; saveSettings(); S.applyAppearance(); renderSubpanel(); }
            const wBtn = e.target.closest('[data-aa-weight]');
            if (wBtn) { settings.fontWeight = wBtn.dataset.aaWeight; saveSettings(); S.applyAppearance(); renderSubpanel(); }
            const aBtn = e.target.closest('[data-aa-align]');
            if (aBtn) { settings.textAlign = aBtn.dataset.aaAlign; saveSettings(); S.applyAppearance(); renderSubpanel(); }
            if (e.target.closest('[data-aa-reset]')) {
                ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paraGap', 'paraIndent', 'showWordCount', 'showPercent', 'leftSpace', 'rightSpace', 'topSpace', 'bottomSpace', 'textAlign', 'fontId'].forEach(k => settings[k] = DEFAULTS[k]);
                saveSettings(); S.applyAppearance(); renderSubpanel(); showToast('已重置排版');
            }
            const tIdx = e.target.closest('[data-bg-theme]')?.dataset.bgTheme;
            if (tIdx !== undefined) {
                const t = THEMES[Number(tIdx)];
                settings.paper = t.paper; settings.ink = t.ink; settings.backgroundEnabled = false;
                settings.uiTheme = t.dark ? 'dark' : 'light'; saveSettings(); S.applyAppearance(); renderSubpanel();
            }
            const fm = e.target.closest('[data-flip-mode]')?.dataset.flipMode;
            if (fm) { settings.flipMode = fm; saveSettings(); S.applyAppearance(); renderSubpanel(); }

            const vIdx = e.target.closest('[data-ver-idx]')?.dataset.verIdx;
            if (vIdx !== undefined) {
                const st = getActiveSwipeState();
                if (st.msg) Promise.resolve(S.modals?.switchSwipe?.(st.mesId, Number(vIdx))).then(() => renderSubpanel());
                return;
            }
            const vAct = e.target.closest('[data-ver-act]')?.dataset.verAct;
            if (vAct) {
                const st = getActiveSwipeState();
                if (!st.msg) return;
                if (vAct === 'gen' && st.canGen) {
                    const fire = () => {
                        const nat = st.cur.querySelector('.swipe_right');
                        if (nat) { closeHud(); S.reader?.cancelTurn?.(); S.reader?.resetPage?.(); nat.click(); S.reader?.schedule?.(); }
                    };
                    if (st.swIdx < st.swTot - 1) Promise.resolve(S.modals?.switchSwipe?.(st.mesId, st.swTot - 1)).then(fire);
                    else fire();
                } else if (vAct === 'del-sw') {
                    Promise.resolve(S.modals?.deleteSwipe?.(st.mesId, st.swIdx)).then(() => renderSubpanel());
                } else if (vAct === 'del-fl') {
                    closeHud();
                    S.modals?.deleteFloor?.(st.mesId);
                }
            }
        });

        hud.addEventListener('input', e => {
            if (e.target.classList.contains('rk-range')) updateRangeFill(e.target);
            if (e.target.id === 'rk-prog-range') {
                const idx = Number(e.target.value);
                if (S.txt?.activeBook?.()) { S.txt.jumpChapter(idx); syncHudMeta(); }
                else {
                    const st = getActiveSwipeState();
                    if (st.msg && idx !== st.swIdx) Promise.resolve(S.modals?.switchSwipe?.(st.mesId, idx)).then(() => syncHudMeta());
                }
                return;
            }
            const rk = e.target.dataset.aaRange;
            if (rk) {
                const val = Number(e.target.value); settings[rk] = val; saveSettings(); S.applyAppearance();
                const out = hud.querySelector(`[data-aa-out="${rk}"]`);
                if (out) out.textContent = rk === 'fontSize' ? (val % 1 ? val.toFixed(1) : String(val)) : rk === 'lineHeight' ? val.toFixed(2) : (rk.endsWith('Space')) ? `${val}px` : `${val.toFixed(2)}em`;
            }
            const ck = e.target.dataset.bgColor;
            if (ck) { settings[ck] = e.target.value; if (ck === 'paper') settings.uiTheme = isDarkHex(e.target.value) ? 'dark' : 'light'; saveSettings(); S.applyAppearance(); }
        });
        hud.addEventListener('change', e => { const chk = e.target.dataset.aaChk; if (chk) { settings[chk] = e.target.checked; saveSettings(); S.applyAppearance(); } });

        const offRefresh = S.on('hud:refresh', tab => {
            if (!hud.classList.contains('open')) return;
            if (!tab || hudTab === tab) renderSubpanel();
        });
        const offTxt = S.on('txt:change', () => { if (hud.classList.contains('open')) syncHudMeta(); });

        S.hud = { open: openHud, close: closeHud, syncMeta: syncHudMeta, renderSubpanel, isOpen: () => hud.classList.contains('open'), tab: () => hudTab };
        S.mount('hud', () => {
            offRefresh(); offTxt(); hud.remove(); verCss.remove();
            delete S.hud;
        });
    });
})();
