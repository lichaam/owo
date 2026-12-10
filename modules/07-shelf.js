(() => {
    'use strict';

    // ==================== 【SF-07 播客风角色书架】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('shelf');
        const { w, d, ICONS, getCtx, showToast } = S;

        const shelfDlg = d.createElement('dialog');
        shelfDlg.id = 'sf-bookshelf';
        shelfDlg.className = 'sf-sheet sf-shelf-dlg';
        shelfDlg.innerHTML = `
            <div class="pod-top-nav">
                <button type="button" class="sf-circle-btn" data-shelf-close>${ICONS.back}</button>
                <div class="pod-top-right">
                    <div class="pod-filter-seg">
                        <button type="button" class="active" data-shelf-filter="all">全部</button>
                        <button type="button" data-shelf-filter="fav">收藏</button>
                    </div>
                    <button type="button" class="sf-circle-btn" data-shelf-more title="更多">${ICONS.more}</button>
                    <div class="pod-more-pop" data-shelf-pop>
                        <button type="button" data-pop-act="read">进入最新单集</button>
                        <button type="button" data-pop-act="refresh">刷新存档列表</button>
                    </div>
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
                return {
                    id, avatar: x?.avatar, name: x?.name || x?.data?.name || '未命名',
                    author: x?.data?.creator || x?.creator || '', desc, firstMes,
                    tags: Array.isArray(x?.data?.tags) ? x.data.tags : Array.isArray(x?.tags) ? x.tags : [],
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
            shelfBusy = true; showToast(`正在打开：${card.name}`);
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

        function renderShelfListOnly(listBox, sortedAll, curAvatar) {
            listBox.replaceChildren();
            const q = shelfQuery.trim().toLowerCase();
            const filtered = sortedAll.filter(x => {
                if (shelfFilter === 'fav' && !x.fav) return false;
                return !q || [x.name, x.author, ...x.tags].join(' ').toLowerCase().includes(q);
            });
            if (!filtered.length) {
                const empty = d.createElement('p'); empty.style.cssText = 'text-align:center;color:#8e8e93;margin:24px 0;';
                empty.textContent = '没有匹配的角色卡'; listBox.appendChild(empty); return;
            }
            filtered.forEach((card, idx) => {
                const rec = recentChatMap.get(card.avatar), ago = fmtAgo(rec?.time || card.fallbackTime);
                const row = d.createElement('div'); row.className = 'pod-ep-row';
                const left = d.createElement('div'); left.className = 'pod-ep-left';
                const eye = d.createElement('div'); eye.className = 'pod-ep-eyebrow';
                eye.textContent = `${card.avatar === curAvatar ? '在读 · ' : ''}${rec?.count ? `${rec.count} 章` : `第 ${idx + 1} 本`}${ago ? ` · ${ago}` : ''}`;
                const ttl = d.createElement('div'); ttl.className = 'pod-ep-title'; ttl.textContent = card.name;
                const dsc = d.createElement('div'); dsc.className = 'pod-ep-desc'; dsc.textContent = rec?.preview || card.desc || card.firstMes || '暂无简介';
                const foot = d.createElement('div'); foot.className = 'pod-ep-foot';
                const pill = d.createElement('button'); pill.type = 'button'; pill.className = 'pod-ep-pill';
                pill.innerHTML = `${ICONS.play}<span>进入阅读</span>`;
                pill.addEventListener('click', e => { e.stopPropagation(); readWork(card); });
                const more = d.createElement('button'); more.type = 'button'; more.className = 'pod-ep-more'; more.innerHTML = ICONS.more;
                more.addEventListener('click', e => { e.stopPropagation(); shelfSelectedAvatar = card.avatar; renderShelfBody(); shelfDlg.querySelector('#sf-pod-body')?.scrollTo({ top: 0, behavior: 'smooth' }); });
                foot.append(pill, more); left.append(eye, ttl, dsc, foot);

                const cov = d.createElement('div'); cov.className = 'pod-ep-cov';
                const im = d.createElement('img'); im.loading = 'lazy'; im.alt = card.name; im.src = 'characters/' + encodeURIComponent(card.avatar);
                im.onerror = () => im.remove(); cov.appendChild(im);
                row.append(left, cov);
                row.addEventListener('click', () => { shelfSelectedAvatar = card.avatar; renderShelfBody(); shelfDlg.querySelector('#sf-pod-body')?.scrollTo({ top: 0, behavior: 'smooth' }); });
                listBox.appendChild(row);
            });
        }

        function renderShelfBody() {
            const bodyEl = shelfDlg.querySelector('#sf-pod-body'); bodyEl.replaceChildren();
            const allCards = getAllCards(), curAvatar = getCtx()?.characters?.[getCtx()?.characterId]?.avatar || '';
            const sortedAll = [...allCards].sort((a, b) => ((recentChatMap.get(b.avatar)?.time || b.fallbackTime || 0) - (recentChatMap.get(a.avatar)?.time || a.fallbackTime || 0)) || (a.id - b.id));
            if (!sortedAll.length) {
                const empty = d.createElement('p'); empty.style.cssText = 'text-align:center;color:#8e8e93;margin-top:40px;';
                empty.textContent = '暂无角色卡'; bodyEl.appendChild(empty); return;
            }
            const heroCard = sortedAll.find(c => c.avatar === shelfSelectedAvatar) || sortedAll.find(c => c.avatar === curAvatar) || sortedAll[0];
            shelfSelectedAvatar = heroCard.avatar;
            const heroRec = recentChatMap.get(heroCard.avatar), heroAgo = fmtAgo(heroRec?.time || heroCard.fallbackTime);

            const hero = d.createElement('div'); hero.className = 'pod-hero';
            const hCov = d.createElement('div'); hCov.className = 'pod-hero-cov';
            const hImg = d.createElement('img'); hImg.src = 'characters/' + encodeURIComponent(heroCard.avatar); hImg.alt = heroCard.name; hImg.onerror = () => hImg.remove();
            hCov.appendChild(hImg);
            const hTitle = d.createElement('h2'); hTitle.className = 'pod-hero-title'; hTitle.textContent = heroCard.name;
            const hAuthor = d.createElement('div'); hAuthor.className = 'pod-hero-author'; hAuthor.textContent = heroCard.author || (heroCard.tags.length ? heroCard.tags.slice(0, 3).join(' · ') : '本地角色卡');
            const playBtn = d.createElement('button'); playBtn.type = 'button'; playBtn.className = 'pod-play-btn';
            playBtn.innerHTML = `${ICONS.play}<span>最新单集</span>`;
            playBtn.addEventListener('click', () => readWork(heroCard));
            const hDesc = d.createElement('div'); hDesc.className = 'pod-hero-desc'; hDesc.textContent = heroCard.desc || heroCard.firstMes || heroRec?.preview || '暂无角色简介，点击上方「最新单集」开始阅读。';
            const hMeta = d.createElement('div'); hMeta.className = 'pod-hero-meta';
            const mParts = [heroCard.fav ? '已收藏' : '角色卡'];
            if (heroRec?.count) mParts.push(`${heroRec.count} 章`); if (heroAgo) mParts.push(heroAgo); if (heroCard.tags.length) mParts.push(heroCard.tags.slice(0, 2).join(' · '));
            hMeta.innerHTML = heroCard.fav ? (ICONS.bookmarkF || ICONS.bookmark) : (ICONS.bookmark || ''); const hMetaTxt = d.createElement('span'); hMetaTxt.textContent = mParts.join(' · '); hMeta.appendChild(hMetaTxt);
            hero.append(hCov, hTitle, hAuthor, playBtn, hDesc, hMeta);

            const archRows = archiveCache.get(heroCard.avatar);
            if (!archRows) fetchArchivesForCard(heroCard.avatar).then(() => { if (shelfDlg.open && shelfSelectedAvatar === heroCard.avatar) renderShelfBody(); });
            else if (archRows.length > 0) {
                const archStrip = d.createElement('div'); archStrip.className = 'pod-hero-archives';
                archRows.slice(0, 8).forEach(r => {
                    const chip = d.createElement('button'); chip.type = 'button'; chip.className = 'pod-arch-chip';
                    chip.textContent = `${r.file}${r.count !== '' ? ` (${r.count})` : ''}`;
                    chip.addEventListener('click', () => readWork(heroCard, r.file));
                    archStrip.appendChild(chip);
                });
                hero.appendChild(archStrip);
            }
            bodyEl.appendChild(hero);

            const secHead = d.createElement('div'); secHead.className = 'pod-sec-head';
            const secTitle = d.createElement('div'); secTitle.className = 'pod-sec-title'; secTitle.textContent = '单集 ›';
            const sBox = d.createElement('div'); sBox.className = 'pod-search-box';
            const sInp = d.createElement('input'); sInp.type = 'search'; sInp.placeholder = '搜索角色 / 标签…'; sInp.value = shelfQuery;
            const listBox = d.createElement('div'); listBox.className = 'pod-ep-list';
            sInp.addEventListener('input', e => { shelfQuery = e.target.value; renderShelfListOnly(listBox, sortedAll, curAvatar); });
            sBox.appendChild(sInp); secHead.append(secTitle, sBox);
            bodyEl.append(secHead, listBox);
            renderShelfListOnly(listBox, sortedAll, curAvatar);
        }

        function openBookshelf() {
            S.reader?.cancelTurn?.(); S.hud?.close?.(); S.txt?.closeHub?.(); S.modals?.closeAll?.();
            shelfSelectedAvatar = getCtx()?.characters?.[getCtx()?.characterId]?.avatar || null;
            renderShelfBody(); fetchRecentForShelf();
            if (!shelfDlg.open) try { shelfDlg.showModal(); } catch { try { shelfDlg.show(); } catch {} }
        }
        shelfDlg.querySelector('[data-shelf-close]').addEventListener('click', () => shelfDlg.close());
        const podPop = shelfDlg.querySelector('[data-shelf-pop]');
        shelfDlg.querySelector('[data-shelf-more]')?.addEventListener('click', e => {
            e.stopPropagation();
            podPop?.classList.toggle('open');
        });
        shelfDlg.addEventListener('click', e => {
            if (!e.target.closest('[data-shelf-more]') && !e.target.closest('[data-shelf-pop]')) podPop?.classList.remove('open');
            const act = e.target.closest('[data-pop-act]')?.dataset.popAct;
            if (!act) return;
            podPop?.classList.remove('open');
            const allCards = getWorks();
            const curCard = allCards.find(c => c.avatar === shelfSelectedAvatar) || allCards[0];
            if (act === 'read' && curCard) readWork(curCard);
            if (act === 'refresh') { archiveCache.clear(); renderShelfBody(); showToast('已刷新存档'); }
        });
        shelfDlg.querySelectorAll('[data-shelf-filter]').forEach(btn => btn.addEventListener('click', () => {
            shelfFilter = btn.dataset.shelfFilter;
            shelfDlg.querySelectorAll('[data-shelf-filter]').forEach(b => b.classList.toggle('active', b === btn));
            renderShelfBody();
        }));

        S.shelf = { open: openBookshelf, close: () => { if (shelfDlg.open) shelfDlg.close(); }, isOpen: () => shelfDlg.open };
        S.mount('shelf', () => { shelfDlg.remove(); delete S.shelf; });
    });
})();