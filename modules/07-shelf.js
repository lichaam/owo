(() => {
    'use strict';

    // ==================== 【SF-07 音乐专辑风角色书架 · iOS 26 Liquid Glass】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('shelf');
        const { w, d, ICONS, getCtx, showToast } = S;

        const SHELF_CSS = `
#sf-bookshelf.sf-shelf-dlg {
    position: fixed !important; inset: 0 !important; width: 100vw !important; max-width: none !important;
    height: 100dvh !important; max-height: 100dvh !important; margin: 0 !important; padding: 0 !important;
    border: 0 !important; border-radius: 0 !important; background: #fafafa !important; color: #111 !important;
    overflow: hidden !important; box-shadow: none !important;
}
#sf-bookshelf.sf-shelf-dlg::backdrop { background: rgba(0,0,0,0.28); }
#sf-bookshelf[open] { display: flex !important; flex-direction: column !important; }

/* 顶部悬浮液态玻璃导航（复刻 iOS 26 Apple Music 专辑页） */
.sf-ms-top {
    position: absolute; top: 0; left: 0; right: 0; z-index: 20;
    display: flex; align-items: center; justify-content: space-between;
    padding: calc(10px + var(--sf-sat, 0px)) 16px 10px;
    pointer-events: none;
}
.sf-ms-glass-btn, .sf-ms-glass-pill {
    pointer-events: auto;
    background: linear-gradient(145deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.44) 55%, rgba(255,255,255,0.62) 100%);
    backdrop-filter: blur(26px) saturate(210%) brightness(1.03);
    -webkit-backdrop-filter: blur(26px) saturate(210%) brightness(1.03);
    border: 1px solid rgba(255,255,255,0.88);
    box-shadow: 0 8px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04),
                inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
    color: #111;
    transition: transform 0.16s cubic-bezier(.2,.8,.2,1), filter 0.16s ease;
}
.sf-ms-glass-btn {
    width: 40px; height: 40px; border-radius: 50%;
    display: grid; place-items: center; cursor: pointer; padding: 0;
}
.sf-ms-glass-btn:active { transform: scale(0.92); filter: brightness(1.05); }
.sf-ms-glass-btn svg { width: 19px; height: 19px; stroke-width: 2; }

.sf-ms-glass-pill {
    height: 40px; border-radius: 999px; padding: 0 5px;
    display: inline-flex; align-items: center; gap: 2px;
}
.sf-ms-seg-btn {
    border: 0; background: transparent; color: #71717a; font-size: 12.5px; font-weight: 600;
    padding: 6px 12px; border-radius: 999px; cursor: pointer; line-height: 1;
    transition: background 0.18s ease, color 0.18s ease;
}
.sf-ms-seg-btn.active {
    background: rgba(17,17,17,0.08); color: #111; font-weight: 700;
}
.sf-ms-ico-in-pill {
    width: 32px; height: 32px; border: 0; background: transparent; color: #111;
    border-radius: 50%; display: grid; place-items: center; cursor: pointer; padding: 0;
}
.sf-ms-ico-in-pill.active { background: rgba(17,17,17,0.08); }
.sf-ms-ico-in-pill svg { width: 16px; height: 16px; stroke-width: 1.8; }

/* 主滚动体 */
#sf-pod-body {
    flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
    padding: calc(64px + var(--sf-sat, 0px)) 0 calc(40px + var(--sf-sab, 0px));
    background: linear-gradient(180deg, #f6f6f7 0%, #fafafa 34%, #ffffff 68%);
    position: relative;
}

/* 可展开极简搜索栏 */
.sf-ms-search-wrap {
    max-width: 560px; margin: 0 auto 10px; padding: 0 20px;
    display: none;
}
.sf-ms-search-wrap.open { display: block; }
.sf-ms-search-box {
    display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 999px;
    background: rgba(255,255,255,0.78); backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border: 1px solid rgba(0,0,0,0.07);
    box-shadow: 0 4px 16px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9);
}
.sf-ms-search-box svg { width: 15px; height: 15px; color: #8e8e93; flex-shrink: 0; }
.sf-ms-search-box input {
    flex: 1; border: 0; outline: none; background: transparent; font-size: 13.5px; color: #111;
}

/* 专辑杂志风 Hero 区 */
.sf-ms-hero {
    position: relative; max-width: 560px; margin: 0 auto;
    padding: 8px 24px 22px; display: flex; flex-direction: column; align-items: center; text-align: center;
}
.sf-ms-cover-stage {
    position: relative; display: flex; align-items: center; justify-content: center;
    margin-bottom: 14px;
}
/* 直角杂志封面（绝不用圆角） */
.sf-ms-cover {
    width: min(66vw, 256px); height: min(66vw, 256px);
    border-radius: 0 !important; overflow: hidden; background: #ececee;
    box-shadow: 0 22px 48px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06);
    position: relative; z-index: 2; cursor: pointer;
    transition: transform 0.22s cubic-bezier(.2,.8,.2,1);
}
.sf-ms-cover:active { transform: scale(0.985); }
.sf-ms-cover img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; border-radius: 0 !important; }

/* 杂志风英文细字排版 */
.sf-ms-ed-kicker {
    font-family: -apple-system, "SF Pro Display", "Helvetica Neue", sans-serif;
    font-size: 10px; font-weight: 700; letter-spacing: 0.26em; text-transform: uppercase;
    color: #27272a; margin-top: 2px; line-height: 1.3;
}
.sf-ms-ed-rule {
    width: 18px; height: 1px; background: rgba(0,0,0,0.22); margin: 5px auto 5px;
}
.sf-ms-ed-micro {
    font-family: -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif;
    font-size: 8.5px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase;
    color: #a1a1aa; line-height: 1.45; max-width: 260px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

/* 角色名（加粗）+ 分类/标签 */
.sf-ms-name {
    margin: 12px 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.025em;
    color: #111111; line-height: 1.25; max-width: 92%;
}
.sf-ms-author {
    margin-top: 4px; font-size: 14px; font-weight: 500; color: #52525b; line-height: 1.3;
}
.sf-ms-cat {
    margin-top: 5px; font-size: 12px; font-weight: 500; color: #8e8e93;
    letter-spacing: 0.01em; display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: center;
}

/* 三键操作区：左液态圆钮（随机）+ 中黑大胶囊（播放进入聊天）+ 右液态圆钮（存档） */
.sf-ms-actions {
    display: flex; align-items: center; justify-content: center; gap: 18px;
    margin-top: 18px; width: 100%;
}
.sf-ms-act-circle {
    width: 44px; height: 44px; border-radius: 50%; cursor: pointer; padding: 0;
    display: grid; place-items: center; color: #111;
    background: linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(242,242,245,0.62) 100%);
    backdrop-filter: blur(22px) saturate(200%); -webkit-backdrop-filter: blur(22px) saturate(200%);
    border: 1px solid rgba(255,255,255,0.9);
    box-shadow: 0 6px 18px rgba(0,0,0,0.06), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
    transition: transform 0.16s ease, background 0.16s ease;
}
.sf-ms-act-circle:active { transform: scale(0.92); }
.sf-ms-act-circle.active { background: #111; color: #fff; border-color: #111; }
.sf-ms-act-circle svg { width: 18px; height: 18px; }

.sf-ms-play-pill {
    min-width: 148px; height: 46px; padding: 0 28px; border-radius: 999px; border: 0;
    background: #111111; color: #ffffff;
    font-size: 15px; font-weight: 700; letter-spacing: 0.02em;
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    cursor: pointer;
    box-shadow: 0 10px 24px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.22);
    transition: transform 0.16s cubic-bezier(.2,.8,.2,1), opacity 0.16s ease;
}
.sf-ms-play-pill:active { transform: scale(0.95); opacity: 0.9; }
.sf-ms-play-pill svg { width: 15px; height: 15px; fill: currentColor; }

/* 可折叠历史存档芯片条 */
.sf-ms-archives {
    display: none; flex-wrap: wrap; justify-content: center; gap: 7px;
    margin-top: 14px; max-width: 100%;
}
.sf-ms-archives.open { display: flex; }
.sf-ms-arch-chip {
    border: 1px solid rgba(0,0,0,0.08); background: rgba(255,255,255,0.85); color: #3f3f46;
    font-size: 11.5px; font-weight: 600; padding: 5px 11px; border-radius: 999px; cursor: pointer;
    max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.sf-ms-arch-chip:active { background: #111; color: #fff; }

/* 专辑曲目列表（每张角色卡 = 一首歌） */
.sf-ms-tracklist-wrap {
    max-width: 600px; margin: 4px auto 0;
    border-top: 1px solid rgba(0,0,0,0.06);
    background: rgba(255,255,255,0.72);
}
.sf-ms-track {
    display: flex; align-items: center; gap: 12px;
    padding: 13px 18px 13px 12px; cursor: pointer; position: relative;
    transition: background 0.15s ease;
}
.sf-ms-track::after {
    content: ""; position: absolute; left: 46px; right: 0; bottom: 0;
    height: 1px; background: rgba(0,0,0,0.055);
}
.sf-ms-track:last-child::after { display: none; }
.sf-ms-track:active { background: rgba(0,0,0,0.035); }
.sf-ms-track.selected { background: rgba(0,0,0,0.03); }

.sf-ms-t-lead {
    width: 30px; flex: 0 0 30px; display: flex; align-items: center; justify-content: flex-end; gap: 4px;
    font-size: 13.5px; font-weight: 500; color: #8e8e93; font-variant-numeric: tabular-nums;
}
.sf-ms-t-star { font-size: 9px; color: #71717a; line-height: 1; }
.sf-ms-track.selected .sf-ms-t-lead { color: #111; font-weight: 700; }

.sf-ms-t-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.sf-ms-t-name {
    font-size: 15.5px; font-weight: 500; color: #111111;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.3;
}
.sf-ms-track.selected .sf-ms-t-name { font-weight: 700; }
.sf-ms-t-sub {
    font-size: 11.5px; color: #8e8e93;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25;
}
.sf-ms-t-more {
    width: 32px; height: 32px; border: 0; background: transparent; color: #a1a1aa;
    display: grid; place-items: center; cursor: pointer; padding: 0; flex-shrink: 0; border-radius: 50%;
}
.sf-ms-t-more:active { background: rgba(0,0,0,0.05); color: #111; }
.sf-ms-t-more svg { width: 17px; height: 17px; }
`;
        let shStyleEl = d.getElementById('sf-shelf-album-css');
        if (!shStyleEl) { shStyleEl = d.createElement('style'); shStyleEl.id = 'sf-shelf-album-css'; d.head.appendChild(shStyleEl); }
        shStyleEl.textContent = SHELF_CSS;

        const SH_ICO = {
            shuffle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
            archive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><polyline points="19 12 12 19 5 12"/></svg>`,
            search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
            playSolid: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6.5 4.5 19.5 12 6.5 19.5 6.5 4.5"/></svg>`
        };

        const shelfDlg = d.createElement('dialog');
        shelfDlg.id = 'sf-bookshelf';
        shelfDlg.className = 'sf-sheet sf-shelf-dlg';
        shelfDlg.innerHTML = `
            <div class="sf-ms-top">
                <button type="button" class="sf-ms-glass-btn" data-shelf-close title="返回">${ICONS.back}</button>
                <div class="sf-ms-glass-pill">
                    <button type="button" class="sf-ms-seg-btn active" data-shelf-filter="all">全部</button>
                    <button type="button" class="sf-ms-seg-btn" data-shelf-filter="fav">收藏</button>
                    <button type="button" class="sf-ms-ico-in-pill" data-shelf-search-toggle title="搜索">${SH_ICO.search}</button>
                </div>
            </div>
            <div id="sf-pod-body"></div>
        `;
        d.body.appendChild(shelfDlg);
        shelfDlg.addEventListener('click', e => {
            if (e.target === shelfDlg) {
                const r = shelfDlg.getBoundingClientRect();
                if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) shelfDlg.close();
            }
        });

        let shelfFilter = 'all', shelfQuery = '', shelfSelectedAvatar = null, shelfBusy = false;
        let shelfSearchOpen = false, shelfArchivesOpen = false;
        let recentChatMap = new Map();
        const archiveCache = new Map();
        const asChatId = x => String(x || '').replace(/\.jsonl$/i, '');

        function fmtAgo(ts) {
            if (!ts) return '';
            const diff = Math.max(0, Date.now() - ts), m = Math.floor(diff / 60000);
            if (m < 1) return '刚刚'; if (m < 60) return `${m} 分钟前`;
            const h = Math.floor(m / 60); if (h < 24) return `${h} 小时前`;
            const days = Math.floor(h / 24);
            return days < 30 ? `${days} 天前` : new Date(ts).toLocaleDateString('zh-CN');
        }
        function parseStamp(x) {
            if (x == null || x === '') return 0;
            if (typeof x === 'number' || /^\d+$/.test(String(x))) { const v = Number(x); return Number.isFinite(v) && v >= 0 ? v : 0; }
            try { const m = getCtx()?.timestampToMoment?.(x); if (m?.isValid?.()) return +m; } catch {}
            const h = String(x).match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s*@\s*(\d{1,2})h\s*(\d{1,2})m\s*(\d{1,2})s/);
            if (h) return Date.UTC(+h[1], +h[2] - 1, +h[3], +h[4], +h[5], +h[6]);
            const v = Date.parse(String(x).replace(/(\d)(am|pm)$/i, '$1 $2'));
            return Number.isFinite(v) ? v : 0;
        }
        function getAllCards() {
            const c = getCtx(); if (!Array.isArray(c?.characters)) return [];
            return c.characters.map((x, id) => {
                const desc = String(x?.data?.creator_notes || x?.creator_notes || x?.data?.description || x?.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
                const firstMes = String(x?.first_mes || x?.data?.first_mes || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
                const rawTags = Array.isArray(x?.data?.tags) ? x.data.tags : Array.isArray(x?.tags) ? x.tags : [];
                return {
                    id, avatar: x?.avatar, name: x?.name || x?.data?.name || '未命名',
                    author: String(x?.data?.creator || x?.creator || '').trim(), desc, firstMes,
                    tags: rawTags.map(t => String(t || '').trim()).filter(Boolean),
                    fav: [true, 'true', 1, '1'].includes(x?.fav) || [true, 'true', 1, '1'].includes(x?.data?.extensions?.fav),
                    fallbackTime: parseStamp(x?.date_last_chat)
                };
            }).filter(x => x.avatar && x.avatar !== 'none');
        }
        async function fetchRecentForShelf() {
            const c = getCtx(); if (typeof c?.getRequestHeaders !== 'function') return;
            try {
                const res = await w.fetch('/api/chats/recent', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ max: 600 }), cache: 'no-cache' });
                if (!res.ok) return;
                const data = await res.json(), arr = Array.isArray(data) ? data : Object.values(data || {}), map = new Map();
                arr.forEach((r, rank) => {
                    if (!r?.avatar || (!r.file_name && !r.file_id) || r.group) return;
                    const t = parseStamp(r.last_mes);
                    const preview = typeof r.mes === 'string' ? r.mes.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';
                    const row = { file: asChatId(r.file_id || r.file_name), time: t, rank, preview, count: Number(r.chat_items ?? r.message_count ?? 0) || 0 };
                    const old = map.get(r.avatar);
                    if (!old || row.time > old.time || (row.time === old.time && row.rank < old.rank)) map.set(r.avatar, row);
                });
                recentChatMap = map;
                if (shelfDlg.open) renderShelfBody();
            } catch {}
        }
        async function fetchArchivesForCard(avatar) {
            const c = getCtx(); if (typeof c?.getRequestHeaders !== 'function') return [];
            try {
                const res = await w.fetch('/api/characters/chats', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ avatar_url: avatar }), cache: 'no-cache' });
                if (!res.ok) return [];
                const raw = await res.json(), arr = (Array.isArray(raw) ? raw : Object.values(raw || {})).filter(r => r?.file_id || r?.file_name), seen = new Set();
                const rows = arr.map((r, rank) => {
                    const t = parseStamp(r.last_mes), file = asChatId(r.file_id || r.file_name);
                    return { file, time: t, rank, count: r.chat_items ?? r.message_count ?? '' };
                }).filter(r => r.file && !seen.has(r.file) && seen.add(r.file)).sort((a, b) => (b.time - a.time) || (a.rank - b.rank));
                archiveCache.set(avatar, rows); return rows;
            } catch { return []; }
        }
        async function readWork(card, chatFile = '') {
            if (shelfBusy) return;
            const c = getCtx(); if (typeof c?.selectCharacterById !== 'function') return showToast('当前酒馆版本不支持直接切换');
            const idx = c.characters.findIndex(x => x.avatar === card.avatar); if (idx < 0) return showToast('未找到该角色卡');
            shelfBusy = true; showToast(`正在进入：${card.name}`);
            try {
                S.txt?.closeReader?.(false);
                if (c.characters[c.characterId]?.avatar !== card.avatar || (c.groupId && String(c.groupId) !== '-1')) await c.selectCharacterById(idx, { switchMenu: false });
                const targetFile = chatFile || recentChatMap.get(card.avatar)?.file || '';
                if (targetFile && asChatId(getCtx()?.chatId) !== targetFile && typeof getCtx()?.openCharacterChat === 'function') await getCtx().openCharacterChat(targetFile);
                if (shelfDlg.open) shelfDlg.close();
                S.bars?.close?.();
                const list = S.reader?.messages?.() || [];
                if (list.length) S.reader.selectMessage(list[list.length - 1], false);
            } catch { showToast('打开失败，请确认未在生成中'); }
            finally { shelfBusy = false; }
        }

        function getFiltered(sortedAll) {
            const q = shelfQuery.trim().toLowerCase();
            return sortedAll.filter(x => {
                if (shelfFilter === 'fav' && !x.fav) return false;
                return !q || [x.name, x.author, ...x.tags].join(' ').toLowerCase().includes(q);
            });
        }

        function renderTrackList(listBox, sortedAll, curAvatar) {
            listBox.replaceChildren();
            const filtered = getFiltered(sortedAll);
            if (!filtered.length) {
                const empty = d.createElement('p');
                empty.style.cssText = 'text-align:center;color:#8e8e93;font-size:13px;padding:28px 0;margin:0;';
                empty.textContent = '没有匹配的角色卡';
                listBox.appendChild(empty);
                return;
            }
            filtered.forEach((card, idx) => {
                const rec = recentChatMap.get(card.avatar);
                const ago = fmtAgo(rec?.time || card.fallbackTime);
                const isSel = card.avatar === shelfSelectedAvatar;
                const isCur = card.avatar === curAvatar;

                const row = d.createElement('div');
                row.className = 'sf-ms-track' + (isSel ? ' selected' : '');

                const lead = d.createElement('div');
                lead.className = 'sf-ms-t-lead';
                if (card.fav || isCur) {
                    const st = d.createElement('span');
                    st.className = 'sf-ms-t-star';
                    st.textContent = '★';
                    lead.appendChild(st);
                }
                const num = d.createElement('span');
                num.textContent = String(idx + 1);
                lead.appendChild(num);

                const main = d.createElement('div');
                main.className = 'sf-ms-t-main';
                const nameEl = d.createElement('div');
                nameEl.className = 'sf-ms-t-name';
                nameEl.textContent = card.name;
                main.appendChild(nameEl);

                const subParts = [];
                if (card.tags.length) subParts.push(card.tags.slice(0, 2).join(' · '));
                else if (card.author) subParts.push(card.author);
                if (rec?.count) subParts.push(`${rec.count} 条`);
                if (ago) subParts.push(ago);
                if (subParts.length) {
                    const subEl = d.createElement('div');
                    subEl.className = 'sf-ms-t-sub';
                    subEl.textContent = subParts.join(' · ');
                    main.appendChild(subEl);
                }

                const moreBtn = d.createElement('button');
                moreBtn.type = 'button';
                moreBtn.className = 'sf-ms-t-more';
                moreBtn.title = '直接进入';
                moreBtn.innerHTML = ICONS.more;
                moreBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    readWork(card);
                });

                row.append(lead, main, moreBtn);
                row.addEventListener('click', () => {
                    shelfSelectedAvatar = card.avatar;
                    shelfArchivesOpen = false;
                    renderShelfBody();
                    shelfDlg.querySelector('#sf-pod-body')?.scrollTo({ top: 0, behavior: 'smooth' });
                });
                row.addEventListener('dblclick', () => readWork(card));
                listBox.appendChild(row);
            });
        }

        function renderShelfBody() {
            const bodyEl = shelfDlg.querySelector('#sf-pod-body');
            bodyEl.replaceChildren();

            const allCards = getAllCards();
            const curAvatar = getCtx()?.characters?.[getCtx()?.characterId]?.avatar || '';
            const sortedAll = [...allCards].sort((a, b) =>
                ((recentChatMap.get(b.avatar)?.time || b.fallbackTime || 0) - (recentChatMap.get(a.avatar)?.time || a.fallbackTime || 0)) || (a.id - b.id)
            );
            if (!sortedAll.length) {
                const empty = d.createElement('p');
                empty.style.cssText = 'text-align:center;color:#8e8e93;margin-top:60px;font-size:14px;';
                empty.textContent = '暂无角色卡';
                bodyEl.appendChild(empty);
                return;
            }

            const filtered = getFiltered(sortedAll);
            const heroCard = sortedAll.find(c => c.avatar === shelfSelectedAvatar) || sortedAll.find(c => c.avatar === curAvatar) || sortedAll[0];
            shelfSelectedAvatar = heroCard.avatar;
            const heroRec = recentChatMap.get(heroCard.avatar);
            const heroAgo = fmtAgo(heroRec?.time || heroCard.fallbackTime);

            // 可展开搜索栏
            const sWrap = d.createElement('div');
            sWrap.className = 'sf-ms-search-wrap' + (shelfSearchOpen ? ' open' : '');
            const sBox = d.createElement('div');
            sBox.className = 'sf-ms-search-box';
            sBox.innerHTML = SH_ICO.search;
            const sInp = d.createElement('input');
            sInp.type = 'search';
            sInp.placeholder = '搜索角色 / 分类标签…';
            sInp.value = shelfQuery;
            sBox.appendChild(sInp);
            sWrap.appendChild(sBox);
            bodyEl.appendChild(sWrap);

            // 杂志风专辑 Hero 区
            const hero = d.createElement('div');
            hero.className = 'sf-ms-hero';

            const stage = d.createElement('div');
            stage.className = 'sf-ms-cover-stage';
            const cov = d.createElement('div');
            cov.className = 'sf-ms-cover';
            const img = d.createElement('img');
            img.src = 'characters/' + encodeURIComponent(heroCard.avatar);
            img.alt = heroCard.name;
            img.onerror = () => img.remove();
            cov.appendChild(img);
            cov.addEventListener('click', () => readWork(heroCard));
            stage.appendChild(cov);

            // 封面下方杂志风英文细字
            const kicker = d.createElement('div');
            kicker.className = 'sf-ms-ed-kicker';
            kicker.textContent = (heroCard.author && /^[A-Za-z0-9\s._-]+$/.test(heroCard.author))
                ? heroCard.author.toUpperCase()
                : 'FOLIO ARCHIVE';
            const rule = d.createElement('div');
            rule.className = 'sf-ms-ed-rule';
            const micro = d.createElement('div');
            micro.className = 'sf-ms-ed-micro';
            const trackNum = Math.max(1, sortedAll.findIndex(c => c.avatar === heroCard.avatar) + 1);
            micro.textContent = `EDITION NO.${String(trackNum).padStart(2, '0')} · CHARACTER COLLECTION · SILENT READING`;

            // 加粗角色名
            const nameEl = d.createElement('h2');
            nameEl.className = 'sf-ms-name';
            nameEl.textContent = heroCard.name;

            hero.append(stage, kicker, rule, micro, nameEl);

            // 作者（若非纯英文且存在）
            if (heroCard.author && !/^[A-Za-z0-9\s._-]+$/.test(heroCard.author)) {
                const au = d.createElement('div');
                au.className = 'sf-ms-author';
                au.textContent = heroCard.author;
                hero.appendChild(au);
            }

            // 分类 / 标签行（有分类显示分类）
            const catParts = [];
            if (heroCard.tags.length) catParts.push(heroCard.tags.slice(0, 3).join(' · '));
            if (heroRec?.count) catParts.push(`${heroRec.count} 条记录`);
            if (heroAgo) catParts.push(heroAgo);
            if (catParts.length) {
                const catEl = d.createElement('div');
                catEl.className = 'sf-ms-cat';
                catEl.textContent = catParts.join(' · ');
                hero.appendChild(catEl);
            }

            // 三键操作区
            const acts = d.createElement('div');
            acts.className = 'sf-ms-actions';

            const shufBtn = d.createElement('button');
            shufBtn.type = 'button';
            shufBtn.className = 'sf-ms-act-circle';
            shufBtn.title = '随机切换角色';
            shufBtn.innerHTML = SH_ICO.shuffle;
            shufBtn.addEventListener('click', () => {
                const pool = filtered.length > 1 ? filtered.filter(c => c.avatar !== heroCard.avatar) : sortedAll.filter(c => c.avatar !== heroCard.avatar);
                if (!pool.length) return;
                const pick = pool[Math.floor(Math.random() * pool.length)];
                shelfSelectedAvatar = pick.avatar;
                shelfArchivesOpen = false;
                renderShelfBody();
            });

            const playBtn = d.createElement('button');
            playBtn.type = 'button';
            playBtn.className = 'sf-ms-play-pill';
            playBtn.innerHTML = `${SH_ICO.playSolid}<span>播放</span>`;
            playBtn.addEventListener('click', () => readWork(heroCard));

            const archBtn = d.createElement('button');
            archBtn.type = 'button';
            archBtn.className = 'sf-ms-act-circle' + (shelfArchivesOpen ? ' active' : '');
            archBtn.title = '历史存档';
            archBtn.innerHTML = SH_ICO.archive;
            archBtn.addEventListener('click', async () => {
                shelfArchivesOpen = !shelfArchivesOpen;
                if (shelfArchivesOpen && !archiveCache.get(heroCard.avatar)) {
                    await fetchArchivesForCard(heroCard.avatar);
                }
                renderShelfBody();
            });

            acts.append(shufBtn, playBtn, archBtn);
            hero.appendChild(acts);

            // 存档芯片条（点右圆按钮展开）
            const archRows = archiveCache.get(heroCard.avatar);
            if (!archRows) {
                fetchArchivesForCard(heroCard.avatar).then(() => {
                    if (shelfDlg.open && shelfSelectedAvatar === heroCard.avatar && shelfArchivesOpen) renderShelfBody();
                });
            }
            if (shelfArchivesOpen) {
                const archStrip = d.createElement('div');
                archStrip.className = 'sf-ms-archives open';
                if (archRows && archRows.length) {
                    archRows.slice(0, 8).forEach(r => {
                        const chip = d.createElement('button');
                        chip.type = 'button';
                        chip.className = 'sf-ms-arch-chip';
                        chip.textContent = `${r.file}${r.count !== '' ? ` (${r.count})` : ''}`;
                        chip.addEventListener('click', () => readWork(heroCard, r.file));
                        archStrip.appendChild(chip);
                    });
                } else {
                    const tip = d.createElement('span');
                    tip.style.cssText = 'font-size:12px;color:#8e8e93;';
                    tip.textContent = '暂无更多历史存档';
                    archStrip.appendChild(tip);
                }
                hero.appendChild(archStrip);
            }

            bodyEl.appendChild(hero);

            // 曲目列表
            const listWrap = d.createElement('div');
            listWrap.className = 'sf-ms-tracklist-wrap';
            bodyEl.appendChild(listWrap);

            sInp.addEventListener('input', e => {
                shelfQuery = e.target.value;
                renderTrackList(listWrap, sortedAll, curAvatar);
            });
            renderTrackList(listWrap, sortedAll, curAvatar);
        }

        function openBookshelf() {
            S.reader?.cancelTurn?.(); S.hud?.close?.(); S.txt?.closeHub?.(); S.modals?.closeAll?.();
            shelfSelectedAvatar = getCtx()?.characters?.[getCtx()?.characterId]?.avatar || null;
            shelfArchivesOpen = false;
            renderShelfBody(); fetchRecentForShelf();
            if (!shelfDlg.open) try { shelfDlg.showModal(); } catch { try { shelfDlg.show(); } catch {} }
        }
        shelfDlg.querySelector('[data-shelf-close]').addEventListener('click', () => shelfDlg.close());
        shelfDlg.querySelectorAll('[data-shelf-filter]').forEach(btn => btn.addEventListener('click', () => {
            shelfFilter = btn.dataset.shelfFilter;
            shelfDlg.querySelectorAll('[data-shelf-filter]').forEach(b => b.classList.toggle('active', b === btn));
            renderShelfBody();
        }));
        const searchToggle = shelfDlg.querySelector('[data-shelf-search-toggle]');
        if (searchToggle) {
            searchToggle.addEventListener('click', () => {
                shelfSearchOpen = !shelfSearchOpen;
                searchToggle.classList.toggle('active', shelfSearchOpen);
                const sw = shelfDlg.querySelector('.sf-ms-search-wrap');
                if (sw) {
                    sw.classList.toggle('open', shelfSearchOpen);
                    if (shelfSearchOpen) sw.querySelector('input')?.focus();
                }
            });
        }

        S.shelf = { open: openBookshelf, close: () => { if (shelfDlg.open) shelfDlg.close(); }, isOpen: () => shelfDlg.open };
        S.mount('shelf', () => { shelfDlg.remove(); shStyleEl?.remove(); delete S.shelf; });
    });
})();
