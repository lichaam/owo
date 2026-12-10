(() => {
    'use strict';

    // ==================== 【SF-04 微信读书 HUD 面板】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('hud');
        const { w, d, ICONS, DEFAULTS, THEMES, BUILTIN_STYLES, FLIPS, ALIGNS, WEIGHTS, settings, saveSettings, savedStyles, persistSavedStyles, savedBgConfigs, persistBgConfigs, getCtx, updateRangeFill, showToast, isDarkHex, cleanTxtTitle } = S;

        let hudTab = '';
        const hud = d.createElement('div');
        hud.id = 'wr-hud';
        hud.innerHTML = `
            <div id="wr-backdrop"></div>
            <div id="wr-top">
                <div class="wr-top-left">
                    <button type="button" class="wr-top-btn" data-wr="sidebar" title="侧边栏">${ICONS.sidebar}</button>
                    <button type="button" class="wr-top-btn" data-wr="shelf" title="书架">${ICONS.shelf || ICONS.book}</button>
                </div>
                <div class="wr-top-title" id="wr-top-title">微信读书</div>
                <div class="wr-top-right">
                    <button type="button" class="wr-top-btn" data-wr="txt-hub" title="书屋">${ICONS.book}</button>
                    <button type="button" class="wr-top-btn" data-wr="music-tab" title="听歌">${ICONS.note}</button>
                    <button type="button" class="wr-top-btn" data-wr="more" title="更多">${ICONS.more}</button>
                    <div id="wr-more-pop">
                        <button type="button" data-wr="edit-mes">编辑当前楼层</button>
                        <button type="button" data-wr="info">查看思维链</button>
                        <button type="button" data-wr="bot-bar">打开输入栏</button>
                        <button type="button" data-wr="exit-txt" style="display:none;">退出小说回酒馆</button>
                    </div>
                </div>
            </div>
            <div id="wr-bot">
                <div id="wr-subpanel"></div>
                <div id="wr-prog-bar">
                    <button type="button" class="wr-prog-btn" data-wr="ch-prev">上一章</button>
                    <div class="wr-prog-mid">
                        <div class="wr-prog-label" id="wr-prog-label">第 1 章</div>
                        <input type="range" class="wr-range" id="wr-prog-range" min="0" max="0" step="1" value="0">
                    </div>
                    <button type="button" class="wr-prog-btn" data-wr="ch-next">下一章</button>
                </div>
                <div class="wr-dock">
                    <button type="button" class="wr-dock-btn" data-dock="dir">${ICONS.dir}<span>目录</span></button>
                    <button type="button" class="wr-dock-btn" data-dock="flip">${ICONS.flip}<span>翻页</span></button>
                    <button type="button" class="wr-dock-btn" data-dock="bg">${ICONS.sun}<span>背景</span></button>
                    <button type="button" class="wr-dock-btn" data-dock="aa"><span class="wr-dock-aa">Aa</span><span>排版</span></button>
                </div>
            </div>
        `;
        d.body.appendChild(hud);

        function syncHudMeta() {
            const book = S.txt?.activeBook?.() || null;
            const exitBtn = hud.querySelector('[data-wr="exit-txt"]');
            if (exitBtn) exitBtn.style.display = book ? '' : 'none';
            const editBtn = hud.querySelector('[data-wr="edit-mes"]');
            if (editBtn) editBtn.style.display = book ? 'none' : '';

            if (book) {
                const tot = book.chapters.length, idx = Math.max(0, Math.min(tot - 1, book.curChapter || 0));
                hud.querySelector('#wr-top-title').textContent = cleanTxtTitle(book.title);
                const pr = hud.querySelector('#wr-prog-range');
                pr.max = String(Math.max(0, tot - 1)); pr.value = String(idx); updateRangeFill(pr);
                hud.querySelector('#wr-prog-label').textContent = `${book.chapters[idx]?.title || ''}（${idx + 1}/${tot}）`;
                hud.querySelector('[data-wr="ch-prev"]').disabled = idx <= 0;
                hud.querySelector('[data-wr="ch-next"]').disabled = idx >= tot - 1;
            } else {
                const list = S.reader?.messages?.() || [];
                const active = S.reader?.active?.() || null;
                const idx = Math.max(0, list.indexOf(active));
                const ctx = getCtx(), ch = ctx?.characters?.[ctx.characterId];
                hud.querySelector('#wr-top-title').textContent = ch?.name || ch?.data?.name || ctx?.name2 || '微信读书';
                const pr = hud.querySelector('#wr-prog-range');
                pr.max = String(Math.max(0, list.length - 1)); pr.value = String(idx); updateRangeFill(pr);
                hud.querySelector('#wr-prog-label').textContent = list.length ? `第 ${Number(active?.getAttribute('mesid') ?? idx) + 1} 章（${idx + 1}/${list.length}）` : '暂无内容';
                hud.querySelector('[data-wr="ch-prev"]').disabled = idx <= 0;
                hud.querySelector('[data-wr="ch-next"]').disabled = idx >= list.length - 1;
            }
            hud.querySelectorAll('.wr-dock-btn').forEach(b => b.classList.toggle('active', b.dataset.dock === hudTab));
            hud.querySelector('#wr-prog-bar').classList.toggle('hidden', !!hudTab);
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
            const panel = hud.querySelector('#wr-subpanel');
            syncHudMeta();
            hud.classList.toggle('sf-mu-full', hud.classList.contains('open') && hudTab === 'music');
            if (!hudTab) { panel.classList.remove('open'); panel.replaceChildren(); return; }
            panel.classList.add('open');

            if (hudTab === 'aa') {
                const curFont = S.fonts?.getCurrent?.() || { id: 'system', name: '系统黑体', family: S.SYS_FONT };
                const allFonts = S.fonts?.getAll?.() || [curFont];
                panel.innerHTML = `
                    <div class="wr-aa-row">
                        <span class="wr-aa-label">样式</span>
                        <div class="wr-font-strip">
                            <button type="button" class="wr-chip" data-style-save="1" style="border-style:dashed;">+ 存为预设</button>
                            ${(BUILTIN_STYLES || []).map((st, i) => {
                                const act = settings.paper === st.paper && Number(settings.lineHeight) === st.lineHeight && Number(settings.letterSpacing) === st.letterSpacing;
                                return `<button type="button" class="wr-chip${act ? ' active' : ''}" data-builtin-style="${i}">${st.name}</button>`;
                            }).join('')}
                            ${savedStyles.map((st, i) => `<span class="wr-chip" data-style-idx="${i}"><span>${st.name}</span><span class="wr-chip-del" data-style-del="${i}">×</span></span>`).join('')}
                        </div>
                    </div>
                    <div class="wr-aa-row">
                        <span class="wr-aa-label">字号</span>
                        <div class="wr-size-pill">
                            <button type="button" data-aa-step="fontSize" data-d="-0.5">A-</button>
                            <input type="range" class="wr-range" data-aa-range="fontSize" min="12" max="32" step="0.5" value="${settings.fontSize}">
                            <button type="button" data-aa-step="fontSize" data-d="0.5">A+</button>
                        </div>
                        <span class="wr-aa-val" data-aa-out="fontSize">${settings.fontSize}</span>
                    </div>
                    <div class="wr-aa-row">
                        <span class="wr-aa-label">字体</span>
                        <div class="wr-font-strip">
                            ${allFonts.map(f => `<button type="button" class="wr-chip${curFont.id === f.id ? ' active' : ''}" data-aa-font="${f.id}" style="font-family:${f.family.replace(/"/g, "'")}">${f.name}</button>`).join('')}
                            <button type="button" class="wr-chip" data-aa-allfonts="1">全部 / 导入 ›</button>
                        </div>
                    </div>
                    <div class="wr-aa-row">
                        <span class="wr-aa-label">字重</span>
                        <div class="wr-seg">${WEIGHTS.map(([v, l]) => `<button type="button" class="${String(settings.fontWeight) === v ? 'active' : ''}" data-aa-weight="${v}">${l}</button>`).join('')}</div>
                    </div>
                    <div class="wr-aa-row">
                        <span class="wr-aa-label">对齐</span>
                        <div class="wr-seg">${ALIGNS.map(([v, l]) => `<button type="button" class="${settings.textAlign === v ? 'active' : ''}" data-aa-align="${v}">${l}</button>`).join('')}</div>
                    </div>
                    <div class="wr-aa-row"><span class="wr-aa-label">行距</span><input type="range" class="wr-range" data-aa-range="lineHeight" min="1.2" max="2.6" step="0.05" value="${settings.lineHeight}"><span class="wr-aa-val" data-aa-out="lineHeight">${Number(settings.lineHeight).toFixed(2)}</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">字距</span><input type="range" class="wr-range" data-aa-range="letterSpacing" min="-0.02" max="0.15" step="0.01" value="${settings.letterSpacing}"><span class="wr-aa-val" data-aa-out="letterSpacing">${Number(settings.letterSpacing).toFixed(2)}em</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">段距</span><input type="range" class="wr-range" data-aa-range="paraGap" min="0" max="2" step="0.05" value="${settings.paraGap}"><span class="wr-aa-val" data-aa-out="paraGap">${Number(settings.paraGap).toFixed(2)}em</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">左边距</span><input type="range" class="wr-range" data-aa-range="leftSpace" min="8" max="72" step="2" value="${settings.leftSpace}"><span class="wr-aa-val" data-aa-out="leftSpace">${settings.leftSpace}px</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">右边距</span><input type="range" class="wr-range" data-aa-range="rightSpace" min="8" max="72" step="2" value="${settings.rightSpace}"><span class="wr-aa-val" data-aa-out="rightSpace">${settings.rightSpace}px</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">上边距</span><input type="range" class="wr-range" data-aa-range="topSpace" min="0" max="90" step="2" value="${settings.topSpace}"><span class="wr-aa-val" data-aa-out="topSpace">${settings.topSpace}px</span></div>
                    <div class="wr-aa-row"><span class="wr-aa-label">下边距</span><input type="range" class="wr-range" data-aa-range="bottomSpace" min="0" max="90" step="2" value="${settings.bottomSpace}"><span class="wr-aa-val" data-aa-out="bottomSpace">${settings.bottomSpace}px</span></div>
                    <div class="wr-toggle-row"><span>首行缩进</span><input type="checkbox" class="sf-switch" data-aa-chk="paraIndent" ${settings.paraIndent ? 'checked' : ''}></div>
                    <div class="wr-toggle-row"><span>显示字数</span><input type="checkbox" class="sf-switch" data-aa-chk="showWordCount" ${settings.showWordCount ? 'checked' : ''}></div>
                    <div class="wr-toggle-row"><span>显示进度</span><input type="checkbox" class="sf-switch" data-aa-chk="showPercent" ${settings.showPercent ? 'checked' : ''}></div>
                    <button type="button" class="sf-ghost-btn" data-aa-reset="1" style="margin-top:6px;">重置排版</button>
                `;
            } else if (hudTab === 'bg') {
                panel.innerHTML = `
                    <div class="wr-toggle-row" style="padding-top:2px;">
                        <span>纸色与墨色</span>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--sf-ui-fg2);">纸色<input type="color" data-bg-color="paper" value="${settings.paper}" style="width:22px;height:22px;border:0;background:transparent;"></label>
                            <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--sf-ui-fg2);">字色<input type="color" data-bg-color="ink" value="${settings.ink}" style="width:22px;height:22px;border:0;background:transparent;"></label>
                        </div>
                    </div>
                    <div class="wr-paper-grid">
                        ${THEMES.map((t, i) => {
                            const act = !settings.backgroundEnabled && t.paper === settings.paper && t.ink === settings.ink;
                            return `<button type="button" class="wr-paper-btn${act ? ' active' : ''}" data-bg-theme="${i}" style="background:${t.paper};color:${t.ink};"><span>Aa</span><span>${t.name}</span></button>`;
                        }).join('')}
                    </div>
                    <div class="wr-aa-row" style="padding:2px 0 8px;">
                        <span class="wr-aa-label">配置</span>
                        <div class="wr-font-strip">
                            <button type="button" class="wr-chip" data-bg-save="1" style="border-style:dashed;">+ 存为预设</button>
                            ${savedBgConfigs.map((c, i) => `<span class="wr-chip" data-bg-preset="${i}"><span>${c.name}</span><span class="wr-chip-del" data-bg-del="${i}">×</span></span>`).join('')}
                        </div>
                    </div>
                    <div style="font-size:12px;color:var(--sf-ui-muted);">底图 · ${S.backgrounds.length}</div>
                    <div class="sf-bg-grid" id="wr-bg-grid"></div>
                `;
                const grid = panel.querySelector('#wr-bg-grid');
                S.backgrounds.forEach(item => {
                    const tile = d.createElement('div'); tile.className = 'sf-bg-tile';
                    tile.style.backgroundImage = `url("${item.url}")`;
                    tile.setAttribute('aria-pressed', String(settings.backgroundEnabled && settings.backgroundId === item.id));
                    tile.addEventListener('click', () => { settings.backgroundId = item.id; settings.backgroundEnabled = true; saveSettings(); S.applyAppearance(); renderSubpanel(); });
                    const del = d.createElement('button'); del.type = 'button'; del.className = 'sf-bg-del'; del.textContent = '×';
                    del.addEventListener('click', e => { e.stopPropagation(); S.bgs?.remove?.(item); });
                    tile.appendChild(del); grid.appendChild(tile);
                });
                const add = d.createElement('button'); add.type = 'button'; add.className = 'sf-bg-add'; add.textContent = '+ 添加底图';
                add.addEventListener('click', () => S.bgs?.pickFile?.());
                grid.appendChild(add);
            } else if (hudTab === 'flip') {
                panel.innerHTML = `
                    <div style="font-size:12px;color:var(--sf-ui-muted);margin-bottom:8px;">翻页</div>
                    <div class="wr-seg" style="border-radius:14px;">
                        ${FLIPS.map(([m, l]) => `<button type="button" class="${settings.flipMode === m ? 'active' : ''}" data-flip-mode="${m}" style="padding:8px 4px;">${l}</button>`).join('')}
                    </div>
                `;
            } else if (hudTab === 'music') {
                if (S.music?.render) S.music.render(panel, closeHud);
                else panel.innerHTML = '<div style="padding:40px 0;text-align:center;color:#8e8e93;">请先启用「SF-05 沉浸音乐资料库」</div>';
            }
            hud.querySelectorAll('input.wr-range').forEach(updateRangeFill);
        }

        function openHud(tab = '') { hudTab = tab; hud.classList.add('open'); hud.querySelector('#wr-more-pop').classList.remove('open'); renderSubpanel(); }
        function closeHud() { S.music?.closeDetail?.(); hud.classList.remove('open', 'sf-mu-full'); hud.querySelector('#wr-more-pop').classList.remove('open'); hudTab = ''; }

        hud.querySelector('#wr-backdrop').addEventListener('click', closeHud);
        hud.addEventListener('click', e => {
            if (!e.target.closest('[data-wr="more"]') && !e.target.closest('#wr-more-pop')) hud.querySelector('#wr-more-pop').classList.remove('open');
            const wr = e.target.closest('[data-wr]')?.dataset.wr;
            if (wr === 'shelf') S.shelf?.open?.();
            else if (wr === 'sidebar') { closeHud(); S.bars?.setSide?.(true); }
            else if (wr === 'txt-hub') S.txt?.openHub?.();
            else if (wr === 'music-tab') { hudTab = hudTab === 'music' ? '' : 'music'; renderSubpanel(); }
            else if (wr === 'more') hud.querySelector('#wr-more-pop').classList.toggle('open');
            else if (wr === 'edit-mes') { closeHud(); S.reader?.editActive?.(); }
            else if (wr === 'info') { closeHud(); S.modals?.openInfo?.(); }
            else if (wr === 'bot-bar') { closeHud(); if (S.txt?.activeBook?.()) S.txt.closeReader(false); S.bars?.setBot?.(true); }
            else if (wr === 'exit-txt') { closeHud(); S.txt?.closeReader?.(false); }
            else if (wr === 'ch-prev' || wr === 'ch-next') {
                const dlt = wr === 'ch-prev' ? -1 : 1, book = S.txt?.activeBook?.();
                if (book) { S.txt?.jumpChapter?.((book.curChapter || 0) + dlt); syncHudMeta(); }
                else {
                    const list = S.reader?.messages?.() || [], curIdx = list.indexOf(S.reader?.active?.()), nxt = list[curIdx + dlt];
                    if (nxt) { S.reader.selectMessage(nxt, false); syncHudMeta(); }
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
        });

        hud.addEventListener('input', e => {
            if (e.target.classList.contains('wr-range')) updateRangeFill(e.target);
            if (e.target.id === 'wr-prog-range') {
                const idx = Number(e.target.value);
                if (S.txt?.activeBook?.()) { S.txt.jumpChapter(idx); syncHudMeta(); }
                else { const m = S.reader?.messages?.()[idx]; if (m) { S.reader.selectMessage(m, false); syncHudMeta(); } }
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
            offRefresh(); offTxt(); hud.remove();
            delete S.hud;
        });
    });
})();