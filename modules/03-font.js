(() => {
    'use strict';

    // ==================== 【SF-03 字体与壁纸背景】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('fontsBg');
        const { w, d, settings, saveSettings, dbGet, dbPut, prepareImage, showToast } = S;

        const SYSTEM_FONTS = [
            { id: 'system', name: '苹果原生', cat: 'system', family: '-apple-system, "SF Pro Text", "PingFang SC", sans-serif' }
        ];
        const FONT_CATS = [['all', '全部'], ['imported', '已导入']];
        if (settings.fontId && !String(settings.fontId).startsWith('cf_')) settings.fontId = 'system';

        let destroyed = false, customFonts = [], fontCat = 'all', fontBusy = false, bgBusy = false;
        const loadedFontUrls = new Set();

        const bgFileInput = d.createElement('input');
        bgFileInput.type = 'file';
        bgFileInput.accept = 'image/png,image/jpeg,image/webp,image/avif';
        bgFileInput.multiple = true;
        bgFileInput.hidden = true;
        d.body.appendChild(bgFileInput);

        const fontDlg = d.createElement('dialog');
        fontDlg.id = 'sf-font-dlg';
        fontDlg.className = 'sf-sheet';
        fontDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-font-head">
                <button type="button" class="sf-circle-btn" data-font-close>⌄</button>
                <div class="sf-font-head-mid"><h2>字体</h2><small>当前：<span data-font-cur>苹果原生</span></small></div>
                <span></span>
            </div>
            <div class="sf-font-cats" id="sf-font-cats"></div>
            <div class="sf-font-grid" id="sf-font-grid"></div>
            <div class="sf-font-actions">
                <button type="button" class="sf-ghost-btn" data-font-file>导入本地字体</button>
                <button type="button" class="sf-ghost-btn" data-font-url>导入字体链接</button>
            </div>
            <input type="file" id="sf-font-input" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2" multiple hidden>
        `;
        d.body.appendChild(fontDlg);
        fontDlg.addEventListener('click', e => {
            if (e.target === fontDlg) {
                const r = fontDlg.getBoundingClientRect();
                if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) fontDlg.close();
            }
        });

        const getAllFonts = () => [...SYSTEM_FONTS, ...customFonts];
        const getCurrentFont = () => getAllFonts().find(f => f.id === settings.fontId) || SYSTEM_FONTS[0];
        const saveCustomFontsToDB = () => dbPut('custom_fonts', customFonts.map(({ id, name, family, blob, url }) => ({ id, name, family, blob, url })));

        async function mountFontItem(item, notify = false) {
            if (item.blob) {
                const buf = await item.blob.arrayBuffer();
                const face = new w.FontFace(item.family, buf);
                await face.load(); d.fonts.add(face);
            } else if (item.url) {
                if (loadedFontUrls.has(item.url)) return;
                loadedFontUrls.add(item.url);
                if (/\.css(\?|$)|fonts\.googleapis|fonts\.loli|hyperos\.mi\.com/i.test(item.url)) {
                    const lk = d.createElement('link'); lk.rel = 'stylesheet'; lk.href = item.url; lk.dataset.sfFont = item.id;
                    lk.onload = () => {
                        d.fonts?.ready?.then(() => {
                            if (!destroyed) S.applyAppearance();
                            if (notify) showToast(`已应用字体：${item.name}`);
                        });
                    };
                    d.head.appendChild(lk);
                } else {
                    const face = new w.FontFace(item.family, `url("${item.url}")`);
                    await face.load(); d.fonts.add(face);
                }
            }
        }

        function selectFontById(id) {
            settings.fontId = id; saveSettings();
            const item = getCurrentFont();
            if (item?.url) {
                if (!loadedFontUrls.has(item.url)) showToast(`正在加载 ${item.name}…`);
                mountFontItem(item, true).catch(() => showToast('该在线字体暂不可用'));
            }
            S.applyAppearance();
            S.emit('hud:refresh', 'aa');
            if (fontDlg.open) renderFontDialog();
        }

        function renderFontDialog() {
            const all = getAllFonts(), cur = getCurrentFont();
            fontDlg.querySelector('[data-font-cur]').textContent = cur.name;
            const catsEl = fontDlg.querySelector('#sf-font-cats'); catsEl.replaceChildren();
            FONT_CATS.forEach(([key, label]) => {
                const cnt = key === 'all' ? all.length : key === 'imported' ? customFonts.length : SYSTEM_FONTS.filter(f => f.cat === key).length;
                const b = d.createElement('button'); b.type = 'button'; b.className = 'sf-font-cat' + (fontCat === key ? ' active' : '');
                b.textContent = `${label}(${cnt})`; b.addEventListener('click', () => { fontCat = key; renderFontDialog(); });
                catsEl.appendChild(b);
            });
            const list = fontCat === 'all' ? all : fontCat === 'imported' ? customFonts : SYSTEM_FONTS.filter(f => f.cat === fontCat);
            const gridEl = fontDlg.querySelector('#sf-font-grid'); gridEl.replaceChildren();
            if (!list.length) {
                const tip = d.createElement('p'); tip.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--sf-ui-muted);font-size:12px;';
                tip.textContent = '暂无已导入字体，点下方按钮导入 .ttf / .otf / .woff2'; gridEl.appendChild(tip); return;
            }
            list.forEach(item => {
                const btn = d.createElement('button'); btn.type = 'button'; btn.className = 'sf-font-btn';
                btn.style.fontFamily = item.family; btn.textContent = item.name;
                btn.setAttribute('aria-pressed', String(cur.id === item.id));
                btn.addEventListener('click', () => selectFontById(item.id));
                if (item.imported) {
                    const del = d.createElement('span'); del.className = 'sf-font-del'; del.textContent = '×';
                    del.addEventListener('click', async e => {
                        e.stopPropagation(); customFonts = customFonts.filter(f => f.id !== item.id);
                        await saveCustomFontsToDB().catch(() => {});
                        if (settings.fontId === item.id) settings.fontId = 'system';
                        saveSettings(); S.applyAppearance(); renderFontDialog(); S.emit('hud:refresh', 'aa');
                    });
                    btn.appendChild(del);
                }
                gridEl.appendChild(btn);
            });
        }

        function openFontDialog() { renderFontDialog(); if (!fontDlg.open) fontDlg.showModal(); }
        fontDlg.querySelector('[data-font-close]').addEventListener('click', () => fontDlg.close());
        fontDlg.querySelector('[data-font-file]').addEventListener('click', () => { if (!fontBusy) fontDlg.querySelector('#sf-font-input').click(); });
        fontDlg.querySelector('#sf-font-input').addEventListener('change', async e => {
            const files = [...(e.target.files || [])]; e.target.value = ''; if (!files.length || fontBusy) return;
            fontBusy = true; let added = 0;
            for (const f of files) {
                try {
                    const id = `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
                    const name = (f.name || '自定义字体').replace(/\.[^.]+$/, '').slice(0, 12);
                    const family = `sf_user_${id}`, item = { id, name, family, blob: f, imported: true };
                    await mountFontItem(item); customFonts.push(item); settings.fontId = id; added++;
                } catch {}
            }
            fontBusy = false;
            if (added) { await saveCustomFontsToDB().catch(() => {}); saveSettings(); S.applyAppearance(); renderFontDialog(); S.emit('hud:refresh', 'aa'); showToast(`已导入 ${added} 个字体`); }
            else showToast('字体解析失败（支持 ttf/otf/woff/woff2）');
        });
        fontDlg.querySelector('[data-font-url]').addEventListener('click', async () => {
            const url = w.prompt('请输入字体直链 (.ttf/.otf/.woff2) 或字体 CSS 链接：');
            if (!url || !/^https?:\/\//i.test(url.trim())) return;
            const cleanUrl = url.trim(), isCss = /\.css(\?|$)|fonts\.googleapis|fonts\.loli/i.test(cleanUrl);
            const rawName = decodeURIComponent(cleanUrl.split('/').pop()?.split('?')[0] || '网络字体').replace(/\.[^.]+$/, '').slice(0, 12);
            const family = isCss ? (w.prompt('请输入 CSS 里的 font-family 名称：', rawName) || rawName).trim() : `sf_url_${Date.now()}`;
            const name = (w.prompt('字体显示名称：', rawName) || rawName).trim().slice(0, 12);
            const id = `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, item = { id, name, family, url: cleanUrl, imported: true };
            try { await mountFontItem(item, true); customFonts.push(item); await saveCustomFontsToDB().catch(() => {}); selectFontById(id); }
            catch { showToast('网络字体加载失败'); }
        });

        bgFileInput.addEventListener('change', async e => {
            const files = [...(e.target.files || [])]; e.target.value = ''; if (!files.length || bgBusy) return;
            bgBusy = true;
            try {
                let lastItem = null;
                for (const file of files) {
                    const id = w.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
                    const item = await prepareImage({ id, name: file.name, blob: file });
                    S.backgrounds.push(item); lastItem = item;
                }
                await dbPut('backgrounds', S.backgrounds.map(({ id: i, name: n, blob: b }) => ({ id: i, name: n, blob: b })));
                if (lastItem) { settings.backgroundId = lastItem.id; settings.backgroundEnabled = true; saveSettings(); S.applyAppearance(); }
                S.emit('hud:refresh', 'bg');
            } catch (err) { showToast(err.message || '图片导入失败'); }
            finally { bgBusy = false; }
        });

        async function removeBg(item) {
            if (bgBusy) return; bgBusy = true;
            try {
                const remain = S.backgrounds.filter(b => b !== item);
                await dbPut('backgrounds', remain.map(({ id, name, blob }) => ({ id, name, blob })));
                w.URL.revokeObjectURL(item.url); S.backgrounds = remain;
                if (settings.backgroundId === item.id) { settings.backgroundId = remain[0]?.id || null; settings.backgroundEnabled = false; }
                saveSettings(); S.applyAppearance(); S.emit('hud:refresh', 'bg');
            } finally { bgBusy = false; }
        }

        S.fonts = { getAll: getAllFonts, getCurrent: getCurrentFont, mount: mountFontItem, select: selectFontById, openDialog: openFontDialog };
        S.bgs = { pickFile: () => bgFileInput.click(), remove: removeBg };

        S.mount('fontsBg', () => {
            destroyed = true;
            S.backgrounds.forEach(b => { try { w.URL.revokeObjectURL(b.url); } catch {} });
            S.backgrounds = [];
            fontDlg.remove(); bgFileInput.remove();
            delete S.fonts; delete S.bgs;
        });

        const curFont = getCurrentFont();
        if (curFont?.url) mountFontItem(curFont, false).catch(() => {});
        dbGet('backgrounds').then(async saved => {
            if (destroyed || !Array.isArray(saved) || !saved.length) return;
            for (const item of saved) { try { S.backgrounds.push(await prepareImage(item)); } catch {} }
            S.applyAppearance();
        }).catch(() => {});
        dbGet('custom_fonts').then(async saved => {
            if (destroyed || !Array.isArray(saved) || !saved.length) return;
            for (const item of saved) { try { const f = Object.assign({ imported: true }, item); await mountFontItem(f, false); customFonts.push(f); } catch {} }
            S.applyAppearance();
        }).catch(() => {});
    });
})();