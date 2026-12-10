(() => {
    'use strict';

    // ==================== 【SF-02 正文排版与仿真翻页】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('reader');
        const { w, d, chat, sheld, settings, getCtx, showToast } = S;

        const header = d.createElement('div'); header.id = 'sf-header';
        const heading = d.createElement('div'); heading.id = 'sf-heading';
        header.append(heading);

        const footer = d.createElement('div'); footer.id = 'sf-footer';
        const footLeft = d.createElement('span'), footRight = d.createElement('span');
        footer.append(footLeft, footRight);

        let destroyed = false, enabled = false, active = null, activeIndex = 0, page = 0, frame = 0, turning = null;
        let preloadTimer = 0, pendingSyncAfterTurn = false, messageTemplateCache = null;
        let pendingFollowAfterId = null, pendingFollowUntil = 0, lastCloseStamp = 0;
        const scrollBound = new WeakSet(), wordCountCache = new WeakMap(), wrappedSigCache = new WeakMap();

        const messages = () => [...chat.querySelectorAll('.mes[mesid]')];
        const getViewport = (mes = active) => mes?.querySelector('.mes_block') || null;
        const getMesText = (mes = active) => mes?.querySelector('.mes_text') || null;
        const invalidateTemplate = () => { messageTemplateCache = null; };
        const resetChatTransform = () => { chat.style.removeProperty('transform'); chat.style.removeProperty('box-shadow'); chat.style.removeProperty('z-index'); };
        const getExactColWidth = (mes = active) => { const w0 = mes ? mes.getBoundingClientRect().width : 0; return w0 > 40 ? Math.floor(w0) : 0; };
        const totalPagesOf = (mes = active) => { const v = getViewport(mes), cw = getExactColWidth(mes) || v?.clientWidth || 0; return (!v || !cw) ? 1 : Math.max(1, Math.ceil((v.scrollWidth + 32) / (cw + 40))); };
        const totalChaptersCount = (list = messages()) => S.txt?.activeBook?.() ? S.txt.activeBook().chapters.length : Math.max(list.length, getCtx()?.chat?.length || 0, list.reduce((mx, el) => Math.max(mx, (Number(el.getAttribute('mesid')) || 0) + 1), 0));
        const getMaxMesId = (list = messages()) => list.reduce((mx, el) => Math.max(mx, Number(el.getAttribute('mesid')) || -1), -1);
        const armFollowNewMessage = () => { pendingFollowAfterId = getMaxMesId(); pendingFollowUntil = Date.now() + 20000; };
        const clearFollowNewMessage = () => { pendingFollowAfterId = null; pendingFollowUntil = 0; };

        function getCachedWordCount(mes) {
            const textEl = getMesText(mes); if (!textEl) return 0;
            const raw = textEl.textContent || '', rawLen = raw.length, cached = wordCountCache.get(mes);
            if (cached && cached.rawLen === rawLen) return cached.count;
            let txt = raw;
            if (textEl.querySelector('style, script')) { const c = textEl.cloneNode(true); c.querySelectorAll('style, script').forEach(n => n.remove()); txt = c.textContent || ''; }
            const count = txt.replace(/\s+/g, '').length; wordCountCache.set(mes, { rawLen, count }); return count;
        }

        function updateHeaderFooter(cachedTp = 0) {
            if (!active) { heading.textContent = '微信读书（点此打开书架）'; footLeft.textContent = ''; footRight.textContent = ''; return; }
            const ctx = getCtx(), ch = ctx?.characters?.[ctx.characterId], cardName = ch?.name || ch?.data?.name || ctx?.name2 || active.getAttribute('ch_name') || '';
            const chNum = (Number(active.getAttribute('mesid')) || 0) + 1;
            heading.textContent = `Chapter ${chNum}${cardName ? ' · ' + cardName : ''}`.trim();
            const len = getCachedWordCount(active);
            footLeft.textContent = len ? `${len.toLocaleString()} 字` : '';
            if (settings.flipMode === 'scroll') {
                const ms = Math.max(0, chat.scrollHeight - chat.clientHeight);
                const pct = ms > 2 ? Math.min(100, Math.max(0, Math.round((chat.scrollTop / ms) * 100))) : 100;
                footRight.textContent = settings.showPercent ? `${pct}%` : '';
            } else {
                const tp = cachedTp || totalPagesOf(active);
                const pct = Math.min(100, Math.max(1, Math.round(((page + 1) / tp) * 100)));
                footRight.textContent = settings.showPercent ? `${page + 1} / ${tp} · ${pct}%` : `${page + 1} / ${tp}`;
            }
        }

        function wrapMessage(mes) {
            const v = getViewport(mes), text = getMesText(mes); if (!v || !text) return;
            if (!scrollBound.has(v)) {
                scrollBound.add(v); let r = 0;
                v.addEventListener('scroll', () => { if (enabled && settings.flipMode === 'scroll' && !r) r = w.requestAnimationFrame(() => { r = 0; updateHeaderFooter(); }); }, { passive: true });
            }
            const sig = text.childElementCount + ':' + (text.textContent?.length || 0);
            if (wrappedSigCache.get(mes) === sig) return;
            wrappedSigCache.set(mes, sig);
            for (const det of text.querySelectorAll('details')) det.classList.toggle('sf-rich-details', !!det.querySelector('iframe, table, svg, canvas, style, img, input, button, [style*="position"], [style*="flex"], [style*="grid"]') || det.querySelectorAll('div').length >= 3);
            for (const el of text.querySelectorAll('div, section, article, blockquote, pre')) {
                if (el.classList.contains('sf-flow-break') || el.closest('details') || el.querySelector('iframe, table, svg, canvas, style, input, button, details')) continue;
                const cs = w.getComputedStyle(el);
                if (cs.position !== 'static' || cs.display.includes('flex') || cs.display.includes('grid')) continue;
                if (el.querySelector('p') && el.offsetHeight > 140) el.classList.add('sf-flow-break');
            }
        }

        function applyColumnsTo(mes) {
            wrapMessage(mes);
            const v = getViewport(mes), text = getMesText(mes), cw = getExactColWidth(mes);
            if (v && text && cw > 0) {
                v.style.setProperty('--sf-vp-w', `${cw}px`);
                const vh = Math.floor(v.clientHeight || 0); if (vh > 120) v.style.setProperty('--sf-vp-h', `${vh}px`);
                if (settings.flipMode !== 'scroll') text.style.setProperty('--sf-col-w', `${cw}px`);
            }
            return cw;
        }

        function schedulePreloadNeighbor() {
            clearTimeout(preloadTimer); if (!enabled || !active || settings.flipMode === 'scroll') return;
            preloadTimer = setTimeout(() => {
                if (!enabled || turning || !active) return;
                const list = messages(), idx = list.indexOf(active), nb = new Set([list[idx - 1], list[idx + 1]].filter(Boolean));
                for (const m of list) { if (nb.has(m)) { if (!m.classList.contains('sf-preload')) { m.classList.add('sf-preload'); applyColumnsTo(m); } } else m.classList.remove('sf-preload'); }
            }, 300);
        }

        function unwrapAll() {
            clearTimeout(preloadTimer); invalidateTemplate(); resetChatTransform();
            chat.querySelectorAll('.sf-flow-break').forEach(e => e.classList.remove('sf-flow-break'));
            chat.querySelectorAll('.sf-rich-details').forEach(e => e.classList.remove('sf-rich-details'));
            chat.querySelectorAll('.mes').forEach(e => { e.classList.remove('sf-active', 'sf-preload'); const v = getViewport(e), t = getMesText(e); if (v) { v.style.removeProperty('--sf-vp-w'); v.style.removeProperty('--sf-vp-h'); v.scrollLeft = 0; } if (t) t.style.removeProperty('--sf-col-w'); });
        }

        function layout() {
            if (!enabled) return;
            let tp = 0;
            if (active) {
                const cw = applyColumnsTo(active), v = getViewport(active);
                if (v && cw > 0) {
                    if (settings.flipMode === 'scroll') v.scrollLeft = 0;
                    else { tp = Math.max(1, Math.ceil((v.scrollWidth + 32) / (cw + 40))); page = Math.max(0, Math.min(page, tp - 1)); v.scrollLeft = page * (cw + 40); }
                }
            }
            const list = messages(), i = list.indexOf(active); if (i >= 0) activeIndex = i;
            updateHeaderFooter(tp); S.bars?.syncBottomPos?.();
        }

        function selectMessage(el, goLast = false) {
            const changed = active !== el;
            if (active && changed) { active.classList.remove('sf-active'); const v = getViewport(active); if (v) v.scrollLeft = 0; invalidateTemplate(); }
            active = el; if (changed) page = 0;
            if (active) {
                active.classList.remove('sf-preload'); active.classList.add('sf-active'); layout();
                if (settings.flipMode === 'scroll') { if (changed) try { active.scrollIntoView({ block: goLast ? 'end' : 'start' }); } catch {} }
                else if (goLast) { page = Math.max(0, totalPagesOf(active) - 1); layout(); }
                const mt = getMesText(active);
                if (mt) S.quotes?.applyMarks?.(mt, 'ai', it => !it.mesId || String(it.mesId) === String(active.getAttribute('mesid')));
                schedulePreloadNeighbor();
            } else layout();
        }

        function cancelTurn() { if (!turning) return; const c = turning; turning = null; c.cancel?.(); c.layer?.remove(); resetChatTransform(); c.rollback?.(); }
        function stripIdsFast(el) { if (el.hasAttribute('id')) el.removeAttribute('id'); el.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); }
        function getSanitizedBlockClone(sourceMes) {
            const sb = getViewport(sourceMes); if (!sb) return null;
            if (messageTemplateCache && messageTemplateCache.source === sourceMes) return messageTemplateCache.clone.cloneNode(true);
            const cb = sb.cloneNode(true);
            cb.querySelectorAll('script, iframe, video, audio, object, embed, .mes_reasoning_details, .mes_reasoning_header, .mes_reasoning_content').forEach(n => n.remove());
            stripIdsFast(cb); cb.scrollLeft = 0; messageTemplateCache = { source: sourceMes, clone: cb }; return cb.cloneNode(true);
        }

        function snapshot(cachedCw = 0) {
            const sv = getViewport(); if (!sv || !active) return null;
            const cw = cachedCw || getExactColWidth() || sv.clientWidth || 0; if (!cw) return null;
            const offsetPx = page * (cw + 40), layer = d.createElement('div'); layer.className = 'sf-turn-layer';
            const leaf = d.createElement('div'); leaf.className = 'sf-paper-leaf';
            const cloneChat = d.createElement('div'); cloneChat.className = 'sf-chat-clone';
            const hClone = header.cloneNode(true); hClone.className = 'sf-header-clone'; hClone.querySelector('#sf-heading')?.classList.add('sf-heading-clone'); stripIdsFast(hClone);
            const mClone = d.createElement('div'); mClone.className = active.className;
            const cBlock = getSanitizedBlockClone(active);
            if (cBlock) { cBlock.scrollLeft = 0; const ct = cBlock.querySelector('.mes_text'); if (ct && offsetPx > 0) ct.style.setProperty('transform', `translate3d(${-Math.round(offsetPx)}px,0,0)`, 'important'); mClone.appendChild(cBlock); }
            const fClone = footer.cloneNode(true); fClone.className = 'sf-footer-clone'; stripIdsFast(fClone);
            cloneChat.append(hClone, mClone, fClone); leaf.append(cloneChat); layer.append(leaf); sheld.append(layer);
            return { layer, leaf };
        }

        function turn(dir, interactive = false) {
            if (!enabled || turning) return false;
            if (S.bars?.isOpen?.()) { S.bars.close(); return false; }
            clearFollowNewMessage();
            const list = messages(), curIdx = list.indexOf(active), mode = settings.flipMode;
            if (mode === 'scroll') { chat.scrollBy({ top: dir * Math.round(chat.clientHeight * 0.85), behavior: 'smooth' }); return true; }
            const cw = getExactColWidth(), v = getViewport(), tp = v && cw ? Math.max(1, Math.ceil((v.scrollWidth + 32) / (cw + 40))) : totalPagesOf();
            const sameCh = page + dir >= 0 && page + dir < tp;
            if (!sameCh && !list[curIdx + dir]) { if (!interactive) showToast(dir > 0 ? '已是最新一页' : '已是第一页'); return false; }
            const original = { active, page }, before = snapshot(cw);
            if (sameCh) { page += dir; layout(); } else { const t = list[curIdx + dir]; if (t) selectMessage(t, dir < 0); }
            if (!before) return true;
            let paint; const width = before.layer.clientWidth || chat.clientWidth || w.innerWidth;
            if (mode === 'curl') {
                const mask = d.createElement('div'); mask.className = 'sf-curl-mask'; before.leaf.before(mask); mask.append(before.leaf);
                const fold = d.createElement('div'); fold.className = 'sf-curl-fold';
                fold.innerHTML = '<div class="sf-curl-back-shadow"></div><div class="sf-curl-flap"></div><div class="sf-curl-shadow"></div>';
                before.layer.append(fold);
                const [backShadow, flap, castShadow] = fold.children, maxFlap = Math.min(180, width * 0.34);
                paint = eased => {
                    const c = Math.max(0, Math.min(1, eased)), x = width * (dir > 0 ? 1 - c : c), shift = dir > 0 ? x - width : x;
                    mask.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`; before.leaf.style.transform = `translate3d(${(-shift).toFixed(2)}px,0,0)`;
                    const arch = Math.sin(Math.PI * c); fold.style.opacity = c <= 0.002 || c >= 0.998 ? '0' : '1'; fold.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
                    const flapW = Math.max(2, Math.min(x, width - x, maxFlap * Math.pow(arch, 0.75)));
                    flap.style.transform = `scaleX(${(flapW / 100).toFixed(4)})`; backShadow.style.transform = `translate3d(${(-flapW).toFixed(2)}px,0,0)`;
                    const shade = Math.min(1, arch * 1.35).toFixed(3); backShadow.style.opacity = shade; castShadow.style.opacity = shade;
                };
            } else {
                before.layer.classList.add('is-under'); chat.style.setProperty('z-index', '5', 'important');
                paint = e => { const c = Math.max(0, Math.min(1, e)); before.leaf.style.transform = `translate3d(${(-dir * c * width).toFixed(2)}px,0,0)`; chat.style.setProperty('transform', `translate3d(${(dir * (1 - c) * width).toFixed(2)}px,0,0)`, 'important'); };
            }
            let rafId = 0;
            const cleanupTurn = () => { resetChatTransform(); before.layer.remove(); if (turning === cur) turning = null; if (pendingSyncAfterTurn) { pendingSyncAfterTurn = false; schedule(); } };
            const cur = { layer: before.layer, cancel: () => w.cancelAnimationFrame(rafId) }; turning = cur;
            const started = performance.now(), dur = mode === 'curl' ? 460 : 380;
            function render(now) { const t = Math.min(1, (now - started) / dur); paint(1 - Math.pow(1 - t, 3.0)); if (t < 1) rafId = w.requestAnimationFrame(render); else cleanupTurn(); }
            if (interactive) {
                cur.rollback = () => { if (original.active?.isConnected) { selectMessage(original.active, false); page = original.page; layout(); } };
                cur.dragTo = paint;
                cur.finish = (from, commit) => {
                    const targetVal = commit ? 1 : 0, fDur = Math.max(180, Math.round(160 + 260 * Math.abs(targetVal - from))), begin = performance.now();
                    const step = now => { const t = Math.min(1, (now - begin) / fDur); paint(from + (targetVal - from) * (1 - Math.pow(1 - t, 2.8))); if (t < 1) rafId = w.requestAnimationFrame(step); else { if (!commit) cur.rollback?.(); cur.rollback = null; cleanupTurn(); } };
                    rafId = w.requestAnimationFrame(step);
                };
                paint(0);
            } else render(started);
            return true;
        }

        function sync() {
            frame = 0; if (!enabled || destroyed) return;
            if (chat.firstElementChild !== header) chat.prepend(header);
            if (chat.lastElementChild !== footer) chat.append(footer);
            const list = messages(); if (!list.length) { active = null; updateHeaderFooter(); return; }
            for (let i = 0; i < list.length; i++) {
                const m = list[i], lbl = `Chapter ${(Number(m.getAttribute('mesid')) || i) + 1}`;
                if (m.dataset.sfCh !== lbl) m.dataset.sfCh = lbl;
            }
            if (pendingFollowAfterId !== null) {
                if (Date.now() > pendingFollowUntil) clearFollowNewMessage();
                else {
                    const newest = list[list.length - 1], newestId = Number(newest?.getAttribute('mesid'));
                    if (newest && Number.isFinite(newestId) && newestId > pendingFollowAfterId) {
                        cancelTurn(); selectMessage(newest, false);
                        if (newest.getAttribute('is_user') === 'true') { pendingFollowAfterId = newestId; pendingFollowUntil = Date.now() + 30000; } else clearFollowNewMessage();
                        return;
                    }
                }
            }
            if (!active || !list.includes(active)) { cancelTurn(); selectMessage(list[Math.min(activeIndex, list.length - 1)] || list[list.length - 1]); }
            else { active.classList.remove('sf-preload'); active.classList.add('sf-active'); layout(); }
        }
        const schedule = () => { if (enabled && !frame && !destroyed) frame = w.requestAnimationFrame(sync); };

        const ac = new w.AbortController(), sigOpt = { signal: ac.signal };
        const INTERACTIVE = 'a,button,input,textarea,select,summary,label,video,audio,iframe,[role="button"],[onclick],[contenteditable="true"]';
        let drag = null, suppressTapUntil = 0, tapTrack = null, chatScrollRaf = 0;
        chat.addEventListener('scroll', () => {
            if (!enabled || settings.flipMode !== 'scroll' || chatScrollRaf) return;
            chatScrollRaf = w.requestAnimationFrame(() => {
                chatScrollRaf = 0;
                const list = messages(); if (!list.length) return;
                const topEdge = chat.getBoundingClientRect().top + 60;
                let cur = list[0];
                for (const m of list) { if (m.getBoundingClientRect().top <= topEdge) cur = m; else break; }
                if (cur && cur !== active) { active?.classList.remove('sf-active'); active = cur; active.classList.add('sf-active'); activeIndex = list.indexOf(cur); }
                updateHeaderFooter();
            });
        }, { passive: true, signal: ac.signal });
        chat.addEventListener('pointerdown', e => {
            if (!enabled || !e.isPrimary) return;
            tapTrack = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
        }, { passive: true, signal: ac.signal });
        chat.addEventListener('pointermove', e => {
            if (tapTrack && tapTrack.id === e.pointerId && !tapTrack.moved) {
                if (Math.abs(e.clientX - tapTrack.x) > 10 || Math.abs(e.clientY - tapTrack.y) > 10) tapTrack.moved = true;
            }
        }, { passive: true, signal: ac.signal });

        heading.addEventListener('click', e => { e.stopPropagation(); S.shelf?.open?.(); }, sigOpt);
        chat.addEventListener('touchstart', e => { if (enabled && !e.target.closest(INTERACTIVE)) e.stopPropagation(); }, { passive: true, signal: ac.signal });
        chat.addEventListener('touchend', e => { if (enabled && !e.target.closest(INTERACTIVE)) e.stopPropagation(); }, { passive: true, signal: ac.signal });
        function isInsideScrollableCard(target) {
            let el = target instanceof Element ? target : null;
            while (el && el !== chat) {
                if (el.classList.contains('mes_block')) break;
                if (el.matches('details.sf-rich-details[open]') || (el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(w.getComputedStyle(el).overflowY))) return true;
                el = el.parentElement;
            }
            return false;
        }
        chat.addEventListener('toggle', e => {
            if (!enabled || !(e.target?.tagName === 'DETAILS') || !active?.contains(e.target)) return;
            invalidateTemplate(); wrappedSigCache.delete(active); wrapMessage(active); layout();
        }, { capture: true, signal: ac.signal });
        chat.addEventListener('touchmove', e => {
            if (!enabled) return; e.stopPropagation();
            if (settings.flipMode === 'scroll' || isInsideScrollableCard(e.target)) return;
            if (drag?.dir && e.cancelable) e.preventDefault();
        }, { passive: false, signal: ac.signal });
        chat.addEventListener('pointerdown', e => {
            if (!enabled || turning || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || settings.flipMode === 'scroll') return;
            if (S.bars?.isOpen?.() || Date.now() - (S.bars?.lastCloseTime?.() || lastCloseStamp) < 420 || isInsideScrollableCard(e.target)) return;
            if (e.target.closest(INTERACTIVE) || e.target.closest('#sf-header') || e.target.closest('#sf-footer')) return;
            const rect = chat.getBoundingClientRect(); if (!rect.width || !rect.height) return;
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastPos: e.clientX, lastTime: performance.now(), velocity: 0, span: Math.max(200, rect.width * 0.82), val: 0, dir: 0 };
        }, sigOpt);
        chat.addEventListener('pointermove', e => {
            if (!drag || drag.id !== e.pointerId) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.dir) {
                if (Math.abs(dy) > Math.abs(dx) * 1.6 && Math.abs(dy) > 20) { drag = null; return; }
                if (Math.abs(dx) < 10) return;
                drag.dir = dx < 0 ? 1 : -1; w.getSelection?.()?.removeAllRanges();
                if (!turn(drag.dir, true) || !turning?.dragTo) { drag = null; return; }
                try { chat.setPointerCapture(e.pointerId); } catch {}
            }
            const now = performance.now(), dt = now - drag.lastTime;
            if (dt > 4) { drag.velocity = -(e.clientX - drag.lastPos) * drag.dir / dt; drag.lastPos = e.clientX; drag.lastTime = now; }
            drag.val = Math.max(0, Math.min(1, -dx * drag.dir / drag.span));
            if (!drag.raf) drag.raf = w.requestAnimationFrame(() => { if (!drag) return; drag.raf = 0; turning?.dragTo?.(drag.val); });
            if (e.cancelable) e.preventDefault();
        }, sigOpt);
        const endDrag = e => {
            if (!drag || drag.id !== e.pointerId) return;
            if (drag.raf) { w.cancelAnimationFrame(drag.raf); drag.raf = 0; }
            if (drag.dir) {
                suppressTapUntil = performance.now() + 90;
                const flick = performance.now() - drag.lastTime < 90 && drag.velocity >= 0.28 && drag.val >= 0.04;
                turning?.finish?.(drag.val, e.type === 'pointerup' && (drag.val >= 0.16 || flick));
            }
            drag = null;
        };
        chat.addEventListener('pointerup', endDrag, sigOpt);
        chat.addEventListener('pointercancel', endDrag, sigOpt);
        chat.addEventListener('click', e => {
            if (!enabled || tapTrack?.moved || performance.now() < suppressTapUntil || Date.now() - (S.quotes?.lastTriggerAt?.() || 0) < 420 || e.target.closest('#sf-header') || e.target.closest('#sf-footer')) return;
            if (e.target.closest(INTERACTIVE) || e.target.closest('.sf-marked, .sf-mark-pin') || w.getSelection?.()?.toString()) return;
            if (S.bars?.isOpen?.()) { lastCloseStamp = Date.now(); S.bars.close(); return; }
            if (Date.now() - (S.bars?.lastCloseTime?.() || lastCloseStamp) < 420) return;
            const rect = chat.getBoundingClientRect(), px = e.clientX - rect.left, py = e.clientY - rect.top, rx = px / rect.width;
            if (py <= 54 && px <= 76) S.bars?.setSide?.(true);
            else if (py >= rect.height - 96) S.bars?.setBot?.(true);
            else if (settings.flipMode === 'scroll') { if (rx >= 0.20 && rx <= 0.80) S.hud?.open?.(); }
            else { if (rx < 0.32) turn(-1); else if (rx > 0.68) turn(1); else S.hud?.open?.(); }
        }, sigOpt);

        d.addEventListener('click', e => {
            if (enabled && e.target?.closest?.('#send_but')) { const ta = d.getElementById('send_textarea'); if (ta && ta.value.trim()) { armFollowNewMessage(); S.bars?.setBot?.(false); } }
        }, { capture: true, signal: ac.signal });

        const chatObs = new w.MutationObserver(mutations => {
            let dirty = false;
            for (const m of mutations) {
                const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                if (!t || header.contains(t) || footer.contains(t)) continue;
                dirty = true;
                const mes = t.closest?.('.mes[mesid]');
                if (mes) { wordCountCache.delete(mes); wrappedSigCache.delete(mes); if (mes === active) invalidateTemplate(); }
            }
            if (!dirty) return;
            S.emit('chat:mutate');
            if (!enabled || d.body.classList.contains('sf-kb-open')) return;
            if (turning) { pendingSyncAfterTurn = true; return; }
            schedule();
        });
        chatObs.observe(chat, { childList: true, subtree: true, characterData: true });

        w.addEventListener('resize', () => { if (enabled && !S.bars?.isBotOpen?.() && !S.bars?.isHeightLocked?.()) { cancelTurn(); schedule(); } }, { passive: true, signal: ac.signal });

        const es = getCtx()?.eventSource, et = getCtx()?.eventTypes;
        const onChatChanged = () => {
            if (destroyed) return;
            S.emit('chat:changed');
            cancelTurn(); unwrapAll(); active = null; page = 0; activeIndex = Math.max(0, messages().length - 1);
            if (enabled) schedule();
        };
        const onMesSwiped = id => { if (!destroyed && enabled && active && Number(active.getAttribute('mesid')) === Number(id)) { cancelTurn(); page = 0; schedule(); } };
        const onMesSent = () => {
            if (destroyed || !enabled) return;
            if (pendingFollowAfterId === null) { const curId = Number(active?.getAttribute('mesid')); pendingFollowAfterId = Number.isFinite(curId) ? curId : getMaxMesId() - 1; pendingFollowUntil = Date.now() + 30000; }
            S.bars?.setBot?.(false); schedule();
        };
        const onMesUpdate = () => { if (!destroyed && enabled) schedule(); };
        const onGenEnded = () => {
            if (destroyed) return;
            schedule();
            if (S.txt?.activeBook?.()) S.txt.showGenNotice?.();
            else if (d.querySelector('dialog#sf-bookshelf[open], dialog#sf-txt-hub[open]')) showToast('AI 已生成完成');
        };
        if (es && et) {
            if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, onChatChanged);
            if (et.MESSAGE_SWIPED) es.on(et.MESSAGE_SWIPED, onMesSwiped);
            if (et.MESSAGE_SENT) es.on(et.MESSAGE_SENT, onMesSent);
            if (et.MESSAGE_UPDATED) es.on(et.MESSAGE_UPDATED, onMesUpdate);
            if (et.GENERATION_ENDED) es.on(et.GENERATION_ENDED, onGenEnded);
            if (et.MESSAGE_RECEIVED) es.on(et.MESSAGE_RECEIVED, onGenEnded);
        }

        const refreshAiMarks = () => {
            if (settings.flipMode === 'scroll') {
                messages().forEach(m => { const t = getMesText(m); if (t) S.quotes?.applyMarks?.(t, 'ai', it => !it.mesId || String(it.mesId) === String(m.getAttribute('mesid'))); });
            } else if (active) {
                const t = getMesText(active);
                if (t) S.quotes?.applyMarks?.(t, 'ai', it => !it.mesId || String(it.mesId) === String(active.getAttribute('mesid')));
            }
        };
        const offAiQuotes = S.on('quotes:change', src => { if (src === 'ai') refreshAiMarks(); });
        const editActive = () => {
            const target = active || messages().slice(-1)[0];
            if (!target) { showToast('当前没有可编辑的楼层'); return; }
            const mesId = Number(target.getAttribute('mesid'));
            const ctx = getCtx();
            const rawText = (Number.isFinite(mesId) && ctx?.chat?.[mesId]?.mes !== undefined)
                ? String(ctx.chat[mesId].mes)
                : (getMesText(target)?.innerText || '');
            let pop = d.getElementById('sf-edit-pop');
            if (!pop) {
                pop = d.createElement('div'); pop.id = 'sf-edit-pop';
                pop.innerHTML = `<div class="sf-ep-head"><button type="button" class="sf-ep-btn" data-ep="cancel">取消</button><span class="sf-ep-title" id="sf-ep-title">编辑楼层</span><button type="button" class="sf-ep-btn primary" data-ep="save">保存</button></div><textarea class="sf-ep-ta" id="sf-ep-ta"></textarea>`;
                d.body.appendChild(pop);
                pop.addEventListener('click', async e => {
                    if (e.target.closest('[data-ep="cancel"]')) { pop.classList.remove('open'); return; }
                    if (e.target.closest('[data-ep="save"]')) {
                        const newVal = pop.querySelector('#sf-ep-ta').value;
                        const { el, id } = pop._target || {};
                        pop.classList.remove('open');
                        if (!el) return;
                        try {
                            const editBtn = el.querySelector('.mes_edit');
                            if (editBtn) {
                                editBtn.click();
                                await new Promise(r => setTimeout(r, 60));
                                const ta = el.querySelector('.edit_textarea');
                                const doneBtn = el.querySelector('.mes_edit_done');
                                if (ta && doneBtn) {
                                    ta.value = newVal;
                                    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
                                    doneBtn.click();
                                    showToast('已保存');
                                    setTimeout(() => { invalidateTemplate(); schedule(); }, 120);
                                    return;
                                }
                            }
                            const c2 = getCtx();
                            if (Number.isFinite(id) && c2?.chat?.[id]) {
                                c2.chat[id].mes = newVal;
                                await c2.saveChat?.();
                                const mt = getMesText(el);
                                if (mt) mt.innerHTML = newVal.split(/\n+/).map(p => `<p>${p.replace(/</g, '&lt;')}</p>`).join('');
                                invalidateTemplate(); schedule();
                                showToast('已保存');
                            }
                        } catch { showToast('保存失败'); }
                    }
                });
            }
            pop._target = { el: target, id: mesId };
            pop.querySelector('#sf-ep-title').textContent = `编辑第 ${Number.isFinite(mesId) ? mesId + 1 : 1} 楼`;
            pop.querySelector('#sf-ep-ta').value = rawText;
            pop.classList.add('open');
        };
        S.reader = {
            isEnabled: () => enabled, messages, active: () => active, getMesText, totalChaptersCount,
            layout, turn, selectMessage, cancelTurn, invalidateTemplate, schedule, editActive,
            resetPage: () => { page = 0; }
        };

        const unbindQuote2 = S.quotes?.bindLongPress?.(chat, target => {
            if (!enabled || !active || S.bars?.isOpen?.()) return null;
            const sel = w.getSelection?.()?.toString?.()?.trim();
            const p = target?.closest?.('p, blockquote, li, .mes_text');
            const raw = sel || p?.innerText?.trim() || getMesText(active)?.innerText?.trim() || '';
            if (!raw) return null;
            const ctx = getCtx(), ch = ctx?.characters?.[ctx.characterId];
            const cardName = ch?.name || ch?.data?.name || ctx?.name2 || active.getAttribute('ch_name') || '酒馆';
            return { text: raw, source: 'ai', title: cardName, meta: `第 ${Number(active.getAttribute('mesid') || 0) + 1} 章` };
        });

        S.mount('reader', () => {
            unbindQuote2?.(); offAiQuotes?.();
            destroyed = true; enabled = false;
            clearTimeout(preloadTimer); if (frame) w.cancelAnimationFrame(frame);
            cancelTurn(); header.remove(); footer.remove(); unwrapAll();
            ac.abort(); chatObs.disconnect();
            if (es && et) {
                try {
                    es.removeListener?.(et.CHAT_CHANGED, onChatChanged);
                    es.removeListener?.(et.MESSAGE_SWIPED, onMesSwiped);
                    es.removeListener?.(et.MESSAGE_SENT, onMesSent);
                    es.removeListener?.(et.MESSAGE_UPDATED, onMesUpdate);
                    es.removeListener?.(et.GENERATION_ENDED, onGenEnded);
                    es.removeListener?.(et.MESSAGE_RECEIVED, onGenEnded);
                } catch {}
            }
            delete S.reader;
        });

        enabled = true;
        d.documentElement.classList.add('sf-lock');
        d.body.classList.add('sf-reading');
        S.syncStatusBarColor(true);
        const list = messages(); if (!active || !list.includes(active)) activeIndex = Math.max(0, list.length - 1);
        sync(); w.requestAnimationFrame(layout); S.applyAppearance();
        if (!list.length) setTimeout(() => { if (!destroyed && !messages().length && !S.txt?.activeBook?.()) S.shelf?.open?.(); }, 300);
    });
})();