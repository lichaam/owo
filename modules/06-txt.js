(() => {
    'use strict';

    // ==================== 【SF-06 拾页 TXT/EPUB 书屋与阅读器】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('txt');
        const { w, d, ICONS, settings, dbGet, dbPut, showToast, fmtWords, cleanTxtTitle } = S;

        const DEFAULT_COVER = 'https://u.pone.rs/offetetz.jpeg';

        const TXT_EXT_CSS = `
#sf-txt-hub.sf-sheet {
    position: fixed !important; inset: 0 !important; width: 100% !important; max-width: none !important;
    height: 100% !important; max-height: none !important; margin: 0 !important; border: 0 !important;
    border-radius: 0 !important; background: #fff !important; color: #111 !important;
    padding: calc(10px + var(--sf-sat, 0px)) 18px 0 !important;
    display: none; flex-direction: column; overflow: hidden; box-sizing: border-box;
}
#sf-txt-hub.sf-sheet[open] { display: flex !important; }
#sf-txt-hub .sf-txt-head {
    display: flex; align-items: center; justify-content: space-between; height: 38px; margin: 0 0 6px; flex-shrink: 0;
}
#sf-txt-hub .sf-txt-head h2 {
    margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.03em; color: #111; line-height: 1.05;
}
#sf-txt-hub .sf-txt-head-acts {
    display: flex; align-items: center; gap: 6px;
}
#sf-txt-hub .sf-txt-iconbtn {
    width: 34px; height: 34px; border-radius: 50%; border: 0; background: transparent; color: #111;
    display: grid; place-items: center; cursor: pointer; padding: 0;
}
#sf-txt-hub .sf-txt-iconbtn:active { opacity: 0.55; }
#sf-txt-hub .sf-txt-search {
    display: none; align-items: center; gap: 8px; background: #f2f2f7; border-radius: 10px;
    padding: 7px 11px; margin: 0 0 8px; color: #8e8e93; flex-shrink: 0;
}
#sf-txt-hub .sf-txt-search.open { display: flex; }
#sf-txt-hub .sf-txt-search input {
    flex: 1; border: 0; outline: none; background: transparent; font-size: 14px; color: #111;
}
#sf-txt-hub #sf-txt-list {
    flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none;
    padding-bottom: calc(134px + var(--sf-sab, 0px));
}
#sf-txt-hub #sf-txt-list::-webkit-scrollbar { display: none; }
#sf-txt-hub .sf-txt-sec-t {
    font-size: 20px; font-weight: 900; color: #111; margin: 8px 0 4px;
    letter-spacing: -0.045em; line-height: 1;
    display: inline-block; transform: scaleY(0.86); transform-origin: left center;
}
#sf-txt-hub .sf-txt-row {
    padding: 10px 12px !important; margin-bottom: 8px !important; gap: 12px !important; border-radius: 14px !important;
}
#sf-txt-hub .sf-txt-icon {
    width: 54px !important; height: 80px !important; border-radius: 3px !important;
    overflow: hidden; background-size: cover; background-position: center; flex-shrink: 0; position: relative;
}
#sf-txt-hub .sf-txt-icon img.sf-cov-img {
    width: 100%; height: 100%; object-fit: cover; display: block;
}
#sf-txt-hub .sf-txt-icon img.sf-cov-img.is-def {
    transform: scale(1.22);
}
#sf-txt-hub .sf-txt-info strong { font-size: 14.5px !important; line-height: 1.25 !important; }
#sf-txt-hub .sf-txt-author { font-size: 11.5px !important; margin-top: 1px !important; }
#sf-txt-hub .sf-txt-chars {
    display: flex; flex-wrap: wrap; gap: 4px; margin: 3px 0 1px;
}
#sf-txt-hub .sf-txt-char-pill {
    font-size: 10.5px; font-weight: 600; color: #555; background: #f2f2f7;
    padding: 1px 6px; border-radius: 5px; line-height: 1.35;
}
#sf-txt-hub .sf-txt-desc {
    font-size: 11.5px; color: #777; line-height: 1.3; margin: 2px 0 1px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
#sf-txt-hub .sf-txt-bar { margin: 4px 0 2px !important; height: 2.5px !important; }
#sf-txt-hub .sf-txt-info span { font-size: 11px !important; }

/* 底部悬浮区：对齐音乐播放器 */
#sf-txt-hub .sf-txt-float-area {
    position: fixed; left: 0; right: 0; bottom: 0;
    padding: 20px 18px calc(10px + var(--sf-sab, 0px));
    background: linear-gradient(to top, #ffffff 0%, rgba(255,255,255,0.92) 56%, rgba(255,255,255,0) 100%);
    pointer-events: none; z-index: 20;
}
#sf-txt-hub .sf-txt-float-inner {
    max-width: 520px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 7px; pointer-events: auto;
}
#sf-txt-hub .sf-txt-mini-pill {
    display: flex; align-items: center; gap: 10px; padding: 7px 12px 7px 8px; border-radius: 999px;
    background: rgba(255,255,255,0.95); border: 1px solid rgba(0,0,0,0.055);
    box-shadow: 0 2px 14px rgba(0,0,0,0.065); cursor: pointer;
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#sf-txt-hub .sf-txt-mini-pill:active { opacity: 0.78; }
#sf-txt-hub .sf-txt-mini-cov {
    width: 34px !important; height: 34px !important; border-radius: 50% !important;
    overflow: hidden; flex-shrink: 0;
}
#sf-txt-hub .sf-txt-mini-cov img.sf-cov-img {
    width: 100%; height: 100%; object-fit: cover; display: block;
}
#sf-txt-hub .sf-txt-mini-cov img.sf-cov-img.is-def {
    transform: scale(1.22);
}
#sf-txt-hub .sf-txt-mini-meta { flex: 1; min-width: 0; }
#sf-txt-hub .sf-txt-mini-t { font-size: 13.5px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#sf-txt-hub .sf-txt-mini-s { font-size: 11.5px; color: #8e8e93; margin-top: 1px; }

#sf-txt-hub .sf-txt-dock {
    display: flex; align-items: center; justify-content: space-around; padding: 5px 8px;
    border-radius: 999px; background: rgba(255,255,255,0.95);
    border: 1px solid rgba(0,0,0,0.055); box-shadow: 0 2px 14px rgba(0,0,0,0.065);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#sf-txt-hub .sf-txt-dock-btn {
    flex: 1; height: 38px; border: 0; background: transparent; color: #8e8e93; border-radius: 999px;
    display: grid; place-items: center; cursor: pointer; padding: 0; transition: color 0.16s ease;
}
#sf-txt-hub .sf-txt-dock-btn.active { color: #111; }

/* 底部操作弹窗 */
#sf-txt-hub .sf-txt-act-mask {
    position: fixed; inset: 0; background: rgba(0,0,0,0.32); z-index: 40;
    display: none; align-items: flex-end; justify-content: center;
    padding: 16px 16px calc(16px + var(--sf-sab, 0px));
}
#sf-txt-hub .sf-txt-act-mask.open { display: flex; }
#sf-txt-hub .sf-txt-act-box {
    width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 8px;
}
#sf-txt-hub .sf-txt-act-group {
    background: rgba(255,255,255,0.96); border-radius: 16px; overflow: hidden;
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#sf-txt-hub .sf-txt-act-ttl {
    padding: 12px 16px; font-size: 12.5px; font-weight: 600; color: #8e8e93;
    text-align: center; border-bottom: 1px solid rgba(0,0,0,0.06);
}
#sf-txt-hub .sf-txt-act-btn {
    width: 100%; padding: 14px 16px; border: 0; background: transparent; font-size: 16px;
    font-weight: 500; color: #111; cursor: pointer; border-bottom: 1px solid rgba(0,0,0,0.06);
}
#sf-txt-hub .sf-txt-act-btn:last-child { border-bottom: 0; }
#sf-txt-hub .sf-txt-act-btn.danger { color: #ff3b30; }
#sf-txt-hub .sf-txt-act-btn:active { background: rgba(0,0,0,0.05); }
#sf-txt-hub .sf-txt-act-cancel {
    width: 100%; padding: 14px 16px; border: 0; border-radius: 16px;
    background: #fff; font-size: 16px; font-weight: 700; color: #111; cursor: pointer;
}

#sf-txt-hub .sf-fav-grid {
    display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; align-items: start;
}
#sf-txt-hub .sf-fav-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
#sf-txt-hub .sf-fav-card {
    background: #fff; border: 1px solid rgba(0,0,0,0.06); border-radius: 16px;
    padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.04); cursor: pointer;
    display: flex; flex-direction: column; gap: 10px;
}
#sf-txt-hub .sf-fav-quote-ico { font-size: 22px; line-height: 1; color: #d1d1d6; font-family: Georgia, serif; margin-bottom: -4px; }
#sf-txt-hub .sf-fav-text { font-size: 13px; line-height: 1.55; color: #222; word-break: break-word; }
#sf-txt-hub .sf-fav-foot { display: flex; align-items: center; gap: 8px; padding-top: 2px; }
#sf-txt-hub .sf-fav-mini-cov {
    width: 22px; height: 30px; border-radius: 3px; overflow: hidden; flex-shrink: 0; background: #f2f2f7;
}
#sf-txt-hub .sf-fav-mini-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
#sf-txt-hub .sf-fav-book { flex: 1; min-width: 0; }
#sf-txt-hub .sf-fav-bt { font-size: 11px; font-weight: 600; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#sf-txt-hub .sf-fav-ba { font-size: 10px; color: #8e8e93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
        let txtStyleEl = d.getElementById('sf-txt-ext-css');
        if (!txtStyleEl) { txtStyleEl = d.createElement('style'); txtStyleEl.id = 'sf-txt-ext-css'; d.head.appendChild(txtStyleEl); }
        txtStyleEl.textContent = TXT_EXT_CSS;

        const sv = (p, s = 20) => `<svg style="width:${s}px;height:${s}px;stroke:currentColor;fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;pointer-events:none" viewBox="0 0 24 24">${p}</svg>`;
        const HI = {
            books: sv('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', 21),
            fav: sv('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>', 20),
            search: sv('<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/>', 18),
            chev: sv('<polyline points="9 6 15 12 9 18"/>', 17),
            more: `<svg style="width:20px;height:20px;fill:currentColor;pointer-events:none" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/></svg>`
        };

        const TOP_SC = new Set('的了一是不在人有我他这个们中来上大为和国地到以说时要就出会可也你对生能而子那得于着下自之年过发后作里用道行所然家种事成方多经么去法学如都同现当没动面起看定天分还进好小部其些主样理心她本前开但因只从想实日军者意无力它与长把机十民第公此已工使情明性知全三又关点正业外将两高间由问很最重并物手应战向头文体政美相见被利什二等产或新己制身果加西斯月话合回特代内信表化老给世位次度门任常先海通教儿原东声提立及比员解水名真论处走义各入几口认条平系气题活尔更别打女变四神总何电数安少报才结反受目太量再感建务做接必场件计管期市直德资命山金指克许统区保至队形社便空决治展马科司五基眼书非则听白却界达光放强即像难且权思王象完设式色路记南品住告类求据程北边死张该交规万取拉格望觉术领共确传师观清今切院让识候带导争运笑飞风步改收根干造言联持组每济车亲极林服快办议往元英士证近失转夫令准布始怎呢存未远叫台单影具罗字爱击流备兵连调深商算质团集百需价花党华城石级整');
        const TOP_TC = new Set('的了是在我他這們中來上大為國說時要會可對能而子得自年過發後作裡用道行所然家種事成方多經去法學同現當沒動面起看定天分還進好小部些主樣理心她本前開但因只從想實意無力它與長把機十民公此已工使情明知全三又點業外將兩高間由問很最重並物手應戰向頭文體政美見被利二等產或新己制身果加西月話合回特代內信表化老給世次度門任常先通教兒原東聲提立及比員解水名真論處走義各入幾口認條平系氣題活爾更別打女變四神總何電數安少報才結反受目太量再感建務做接必場件計管期直德資命山金指克許區保至隊形社便空決治展馬科司基眼書非則聽白卻界達光放強即像難且權思王象完設式色路記南品住告類求據程北邊死張該交規萬取拉格望覺術領共確傳師觀清今切院讓識候帶導爭運笑飛風步改收根干造言聯持組每濟車親極林服快辦議往元英士證近失轉夫令準布始怎呢存未遠叫台單影具羅字愛擊流備兵連調深商算質團集百需價花黨華城石級整');

        function scoreDecodedText(str) {
            const sample = str.slice(0, 10000); let bad = 0, ctrl = 0, hits = 0, cjk = 0;
            for (let i = 0; i < sample.length; i++) {
                const code = sample.charCodeAt(i);
                if (code === 0xFFFD) bad++;
                else if (code < 0x20 && code !== 9 && code !== 10 && code !== 13) ctrl++;
                else if (code >= 0x4E00 && code <= 0x9FFF) { cjk++; if (TOP_SC.has(sample[i]) || TOP_TC.has(sample[i])) hits++; }
            }
            return hits * 4 + cjk * 0.25 - bad * 1200 - ctrl * 80;
        }
        function decodeTxtBuffer(buf) {
            const u8 = new Uint8Array(buf);
            if (u8.length >= 3 && u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) return new TextDecoder('utf-8').decode(u8.subarray(3));
            if (u8.length >= 2 && u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8.subarray(2));
            if (u8.length >= 2 && u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8.subarray(2));
            try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch {}
            let bestText = '', bestScore = -Infinity;
            for (const enc of ['gb18030', 'gbk', 'big5', 'utf-16le', 'utf-16be', 'shift_jis', 'utf-8']) {
                try { const t = new TextDecoder(enc, { fatal: false }).decode(u8), s = scoreDecodedText(t); if (s > bestScore) { bestScore = s; bestText = t; } } catch {}
            }
            return bestText;
        }
        function parseTxtChapters(rawText, bookTitle) {
            const text = String(rawText || '').replace(/\r\n?/g, '\n').replace(/\uFEFF/g, ''), lines = text.split('\n');
            const chRe = /^(?:第[零一二三四五六七八九十百千万两〇0-9]{1,8}[章回节卷集部篇](?:[\s：:、.—\-].*)?|(?:Chapter|CHAPTER)\s+\d+(?:[\s：:.\-].*)?|番外(?:[\s：:、\-].*)?|楔子|序章|序言|尾声|后记)$/;
            const chapters = []; let curTitle = '正文开始', curLines = [];
            for (let i = 0; i < lines.length; i++) {
                const ln = lines[i].trim();
                if (ln.length > 0 && ln.length <= 42 && chRe.test(ln)) {
                    if (curLines.some(x => x.trim())) chapters.push({ title: curTitle, text: curLines.join('\n').trim() });
                    curTitle = ln; curLines = [];
                } else curLines.push(lines[i]);
            }
            if (curLines.some(x => x.trim())) chapters.push({ title: curTitle, text: curLines.join('\n').trim() });
            if (chapters.length <= 1) {
                const full = text.trim(); if (!full) return [{ title: bookTitle, text: '（空白文件）' }];
                const paras = full.split(/\n+/), split = []; let buf = [], bufLen = 0, secIdx = 1;
                for (const p of paras) { buf.push(p); bufLen += p.length; if (bufLen >= 5500) { split.push({ title: `第 ${secIdx++} 节`, text: buf.join('\n') }); buf = []; bufLen = 0; } }
                if (buf.length) split.push({ title: split.length ? `第 ${secIdx} 节` : bookTitle, text: buf.join('\n') });
                return split;
            }
            return chapters;
        }

        function extractProtagonists(chapters) {
            const sample = (chapters || []).slice(0, 2).map(c => c.text || '').join('\n').slice(0, 2000);
            const m = sample.match(/(?:主角|人物|CP|cp|攻受)[：:]\s*([^\n\r]+)/);
            if (!m) return [];
            const raw = m[1].split(/[┃|｜]|\s+(?:配角|其它|其他)[：:]/)[0];
            return raw.split(/[、,，/×&xX\s]+/)
                .map(s => s.replace(/[（）()【】\[\]《》]/g, '').trim())
                .filter(s => s.length >= 2 && s.length <= 6 && !/^(?:配角|其它|其他|待定|暂无|无)$/.test(s))
                .slice(0, 2);
        }

        function extractSynopsis(chapters) {
            const sample = (chapters || []).slice(0, 2).map(c => c.text || '').join('\n').slice(0, 2600);
            const m = sample.match(/(?:内容简介|文案|简介)[：:]\s*([\s\S]{6,320}?)(?:\n\s*(?:第[零一二三四五六七八九十百千万0-9]+[章回节卷]|内容标签|搜索关键字|一句话简介|立意|主角|配角|其它|==|——|--)|$)/);
            if (!m) return '';
            const adRe = /微博|整理|本文档|试读欣赏|二十四小时|24小时|版权|晋江|废文|海棠|长佩|公众号|wx|微信|群号|下载|txt|TXT|www\.|http/i;
            const lines = m[1].split('\n').map(s => s.replace(/^[=\-_~*★☆%$]+|[=\-_~*★☆%$]+$/g, '').trim()).filter(s => s && !adRe.test(s));
            return lines.join(' ').replace(/\s+/g, ' ').slice(0, 80);
        }

        async function parseEpubFile(buf, fallbackName) {
            const u8 = new Uint8Array(buf);
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            let eocd = -1;
            for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
                if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
            }
            if (eocd < 0) throw new Error('Invalid EPUB');
            const cdOffset = dv.getUint32(eocd + 16, true);
            const cdCount = dv.getUint16(eocd + 10, true);
            const files = new Map();
            let ptr = cdOffset;
            for (let i = 0; i < cdCount && ptr < u8.length - 46; i++) {
                if (dv.getUint32(ptr, true) !== 0x02014b50) break;
                const method = dv.getUint16(ptr + 10, true);
                const compSize = dv.getUint32(ptr + 20, true);
                const nameLen = dv.getUint16(ptr + 28, true);
                const extraLen = dv.getUint16(ptr + 30, true);
                const commentLen = dv.getUint16(ptr + 32, true);
                const locOff = dv.getUint32(ptr + 42, true);
                const name = new TextDecoder().decode(u8.subarray(ptr + 46, ptr + 46 + nameLen));
                ptr += 46 + nameLen + extraLen + commentLen;
                const lNameLen = dv.getUint16(locOff + 26, true);
                const lExtraLen = dv.getUint16(locOff + 28, true);
                const dataStart = locOff + 30 + lNameLen + lExtraLen;
                files.set(name, { method, raw: u8.subarray(dataStart, dataStart + compSize) });
            }
            const readEntry = async path => {
                const entry = files.get(path);
                if (!entry) return null;
                if (entry.method === 0) return entry.raw;
                if (entry.method === 8 && w.DecompressionStream) {
                    const ds = new w.DecompressionStream('deflate-raw');
                    const writer = ds.writable.getWriter();
                    writer.write(entry.raw); writer.close();
                    return new Uint8Array(await new w.Response(ds.readable).arrayBuffer());
                }
                return null;
            };
            const readText = async path => {
                const bytes = await readEntry(path);
                return bytes ? new TextDecoder('utf-8').decode(bytes) : '';
            };
            const containerXml = await readText('META-INF/container.xml');
            const opfPath = containerXml.match(/full-path=["']([^"']+)["']/i)?.[1] || [...files.keys()].find(k => k.endsWith('.opf')) || '';
            const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
            const opfXml = await readText(opfPath);
            const doc = new w.DOMParser().parseFromString(opfXml, 'application/xml');
            const title = doc.querySelector('title')?.textContent?.trim() || fallbackName;
            const author = doc.querySelector('creator')?.textContent?.trim() || '';
            const manifest = new Map();
            doc.querySelectorAll('manifest > item').forEach(it => {
                manifest.set(it.getAttribute('id'), { href: it.getAttribute('href'), type: it.getAttribute('media-type') || '', props: it.getAttribute('properties') || '' });
            });
            let coverDataUrl = '';
            const coverMetaId = doc.querySelector('meta[name="cover"]')?.getAttribute('content');
            const coverItem = (coverMetaId && manifest.get(coverMetaId)) || [...manifest.values()].find(x => x.props.includes('cover-image') || /cover.*\.(jpe?g|png|webp)/i.test(x.href));
            if (coverItem?.href) {
                const cBytes = await readEntry(opfDir + decodeURIComponent(coverItem.href));
                if (cBytes) {
                    const blob = new w.Blob([cBytes], { type: coverItem.type || 'image/jpeg' });
                    coverDataUrl = await new Promise(res => { const rd = new w.FileReader(); rd.onload = () => res(rd.result); rd.readAsDataURL(blob); });
                }
            }
            const chapters = [];
            const spineRefs = [...doc.querySelectorAll('spine > itemref')].map(x => x.getAttribute('idref'));
            for (const idref of spineRefs) {
                const item = manifest.get(idref);
                if (!item?.href) continue;
                const html = await readText(opfDir + decodeURIComponent(item.href));
                if (!html) continue;
                const hDoc = new w.DOMParser().parseFromString(html, 'text/html');
                const chTitle = hDoc.querySelector('h1,h2,h3,title')?.textContent?.trim() || `第 ${chapters.length + 1} 节`;
                const text = (hDoc.body?.innerText || hDoc.body?.textContent || '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
                const len = text.replace(/\s+/g, '').length;
                if (len > 10) chapters.push({ title: chTitle.slice(0, 40), text, len });
            }
            return { title: author ? `${title} by ${author}` : title, cover: coverDataUrl, chapters: chapters.length ? chapters : [{ title, text: '（无法解析章节内容）', len: 0 }] };
        }

        function extractBookMeta(rawTitle) {
            const raw = String(rawTitle || '').trim();
            const authorMatch = raw.match(/(?:by|作者[:：]?)\s*([^\s（()【\[]+)/i);
            const author = authorMatch?.[1] || '';
            const title = cleanTxtTitle(raw).replace(/(?:by|作者[:：]?)\s*[^\s（()【\[]+/i, '').trim() || cleanTxtTitle(raw);
            return { title, author };
        }

        async function fetchBookCoverOnline(rawTitle) {
            const { title, author } = extractBookMeta(rawTitle);
            const q = encodeURIComponent(`${title} ${author}`.trim());
            const wrUrl = `https://weread.qq.com/web/search/global?keyword=${encodeURIComponent(title)}`;
            const wereadTask = w.fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(wrUrl)}`)
                .then(r => r.json())
                .then(j => {
                    const hit = (j?.books || [])[0]?.bookInfo?.cover;
                    if (!hit) throw 0;
                    return hit.replace(/^http:\/\//i, 'https://').replace(/\/s_/i, '/t6_');
                });
            const dbUrl = `https://m.douban.com/rexxar/api/v2/search?q=${encodeURIComponent(title)}&type=book`;
            const doubanTask = w.fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(dbUrl)}`)
                .then(r => r.json())
                .then(j => {
                    const hit = (j?.subjects?.items || [])[0]?.target?.cover_url;
                    if (!hit) throw 0;
                    return hit.replace(/^http:\/\//i, 'https://');
                });
            const gbTask = w.fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=4`)
                .then(r => r.json())
                .then(j => {
                    const hit = (j?.items || []).find(it => it.volumeInfo?.imageLinks?.thumbnail || it.volumeInfo?.imageLinks?.smallThumbnail);
                    const url = hit?.volumeInfo?.imageLinks?.thumbnail || hit?.volumeInfo?.imageLinks?.smallThumbnail || '';
                    if (!url) throw 0;
                    return url.replace(/^http:\/\//i, 'https://');
                });
            const olTask = w.fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=4`)
                .then(r => r.json())
                .then(j => {
                    const hit = (j?.docs || []).find(x => x.cover_i);
                    if (!hit?.cover_i) throw 0;
                    return `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg`;
                });
            try { return await Promise.any([wereadTask, doubanTask, gbTask, olTask]); } catch { return ''; }
        }

        async function matchMissingCovers(forceBook = null) {
            const targets = forceBook ? [forceBook] : txtBooks.filter(b => !b.cover && !b._coverTried);
            if (!targets.length) return;
            let changed = false;
            await Promise.all(targets.slice(0, 8).map(async b => {
                b._coverTried = true;
                const url = await fetchBookCoverOnline(b.title);
                if (url) { b.cover = url; changed = true; }
            }));
            if (changed) {
                await dbPut('txt_books', txtBooks).catch(() => {});
                if (txtDlg.open) renderTxtHub();
            }
        }

        function compressCoverFile(file) {
            return new Promise((resolve, reject) => {
                const rd = new w.FileReader();
                rd.onload = () => {
                    const img = new w.Image();
                    img.onload = () => {
                        const max = 420, scale = Math.min(1, max / Math.max(img.width, img.height));
                        const cw = Math.round(img.width * scale), ch = Math.round(img.height * scale);
                        const cv = d.createElement('canvas'); cv.width = cw; cv.height = ch;
                        cv.getContext('2d').drawImage(img, 0, 0, cw, ch);
                        resolve(cv.toDataURL('image/jpeg', 0.85));
                    };
                    img.onerror = reject; img.src = rd.result;
                };
                rd.onerror = reject; rd.readAsDataURL(file);
            });
        }

        let destroyed = false, txtBooks = [], activeTxtBook = null, txtPage = 0, txtSaveTimer = 0, txtTurning = null;
        let hubTab = 'library', hubSearchQuery = '', coverUploadBookId = '', actionTargetBook = null;
        let txtQuotes = [];
        let quoteSrcTab = 'txt';
        try { const qv = JSON.parse(w.localStorage.getItem('sf_txt_quotes_v1') || '[]'); if (Array.isArray(qv)) txtQuotes = qv; } catch {}
        const saveQuotes = () => { try { w.localStorage.setItem('sf_txt_quotes_v1', JSON.stringify(txtQuotes)); } catch {} };

        const coverFileInput = d.createElement('input');
        coverFileInput.type = 'file'; coverFileInput.accept = 'image/*'; coverFileInput.hidden = true;
        d.body.appendChild(coverFileInput);
        coverFileInput.addEventListener('change', async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f || !coverUploadBookId) return;
            try {
                const dataUrl = await compressCoverFile(f);
                const bk = txtBooks.find(x => x.id === coverUploadBookId);
                if (bk) {
                    bk.cover = dataUrl;
                    await dbPut('txt_books', txtBooks).catch(() => {});
                    if (txtDlg.open) renderTxtHub();
                    showToast('Cover updated');
                }
            } catch { showToast('Image error'); }
        });

        const txtReader = d.createElement('div'); txtReader.id = 'wr-txt-reader';
        txtReader.innerHTML = `
            <div class="wr-txt-head">
                <div class="wr-txt-title" id="wr-txt-title">本地小说</div>
                <button type="button" class="wr-txt-back-chat" id="wr-txt-back-chat">返回酒馆</button>
            </div>
            <div class="wr-txt-vp" id="wr-txt-vp"><div class="wr-txt-text" id="wr-txt-text"></div></div>
            <div class="wr-txt-foot"><span id="wr-txt-words"></span><span id="wr-txt-prog"></span></div>
        `;
        d.body.appendChild(txtReader);

        const genNotice = d.createElement('div'); genNotice.id = 'wr-gen-notice';
        genNotice.innerHTML = `<span class="wr-gen-dot"></span><span>AI 已生成完成 · 点击返回查看</span><button type="button" class="wr-gen-close">×</button>`;
        d.body.appendChild(genNotice);

        const txtFileInput = d.createElement('input'); txtFileInput.type = 'file'; txtFileInput.accept = '.txt,.epub,text/plain,application/epub+zip'; txtFileInput.multiple = true; txtFileInput.hidden = true;
        d.body.appendChild(txtFileInput);

        const txtDlg = d.createElement('dialog'); txtDlg.id = 'sf-txt-hub'; txtDlg.className = 'sf-sheet';
        txtDlg.innerHTML = `
            <div class="sf-txt-head">
                <h2 id="sf-txt-hub-title">Library</h2>
                <div class="sf-txt-head-acts">
                    <button type="button" class="sf-txt-iconbtn" id="sf-txt-search-toggle" title="Search">${HI.search}</button>
                    <button type="button" class="sf-txt-iconbtn" id="sf-txt-hub-more" title="More">${HI.more}</button>
                </div>
            </div>
            <div class="sf-txt-search" id="sf-txt-search-box">
                ${HI.search}
                <input type="search" id="sf-txt-search-inp" placeholder="Search">
            </div>
            <div id="sf-txt-list"></div>
            <div class="sf-txt-float-area">
                <div class="sf-txt-float-inner">
                    <div class="sf-txt-mini-pill" id="sf-txt-mini" style="display:none;">
                        <div class="sf-txt-mini-cov" id="sf-txt-mini-cov"></div>
                        <div class="sf-txt-mini-meta">
                            <div class="sf-txt-mini-t" id="sf-txt-mini-t"></div>
                            <div class="sf-txt-mini-s" id="sf-txt-mini-s"></div>
                        </div>
                        <span style="color:#8e8e93;">${HI.chev}</span>
                    </div>
                    <div class="sf-txt-dock">
                        <button type="button" class="sf-txt-dock-btn active" data-hub-tab="library" title="Library">${HI.books}</button>
                        <button type="button" class="sf-txt-dock-btn" data-hub-tab="quotes" title="Quotes">${HI.fav}</button>
                    </div>
                </div>
            </div>
            <div class="sf-txt-act-mask" id="sf-txt-act-mask">
                <div class="sf-txt-act-box">
                    <div class="sf-txt-act-group">
                        <div class="sf-txt-act-ttl" id="sf-txt-act-ttl"></div>
                        <button type="button" class="sf-txt-act-btn" data-act="upload">上传本地封面</button>
                        <button type="button" class="sf-txt-act-btn" data-act="match">联网匹配封面</button>
                        <button type="button" class="sf-txt-act-btn danger" data-act="remove">移除书籍</button>
                    </div>
                    <button type="button" class="sf-txt-act-cancel" id="sf-txt-act-cancel">取消</button>
                </div>
            </div>
        `;
        d.body.appendChild(txtDlg);
        txtDlg.addEventListener('click', e => {
            if (e.target === txtDlg) { const r = txtDlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) txtDlg.close(); }
        });

        const actMask = txtDlg.querySelector('#sf-txt-act-mask');
        const closeActionSheet = () => { actMask.classList.remove('open'); actionTargetBook = null; };
        const openActionSheet = book => {
            actionTargetBook = book;
            txtDlg.querySelector('#sf-txt-act-ttl').textContent = `《${extractBookMeta(book.title).title}》`;
            actMask.classList.add('open');
        };
        actMask.addEventListener('click', e => { if (e.target === actMask) closeActionSheet(); });
        txtDlg.querySelector('#sf-txt-act-cancel').addEventListener('click', closeActionSheet);
        actMask.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', async () => {
            const book = actionTargetBook;
            const act = btn.dataset.act;
            closeActionSheet();
            if (!book) return;
            if (act === 'upload') { coverUploadBookId = book.id; coverFileInput.click(); }
            else if (act === 'match') { showToast('Matching…'); book._coverTried = false; matchMissingCovers(book); }
            else if (act === 'remove') {
                txtBooks = txtBooks.filter(x => x.id !== book.id);
                await dbPut('txt_books', txtBooks).catch(() => {});
                if (activeTxtBook?.id === book.id) closeTxtReader(false);
                renderTxtHub(); S.emit('txt:change');
            }
        }));

        let hubSwipeX = 0, hubSwipeY = 0, hubSwipeIgnore = false;
        txtDlg.addEventListener('touchstart', e => {
            if (e.touches.length !== 1) return;
            hubSwipeX = e.touches[0].clientX; hubSwipeY = e.touches[0].clientY;
            hubSwipeIgnore = !!e.target.closest('input, .sf-txt-act-mask');
        }, { passive: true });
        txtDlg.addEventListener('touchend', e => {
            if (hubSwipeIgnore || !e.changedTouches?.[0]) return;
            const dx = e.changedTouches[0].clientX - hubSwipeX, dy = e.changedTouches[0].clientY - hubSwipeY;
            if (dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.45) txtDlg.close();
        }, { passive: true });

        const txtVp = txtReader.querySelector('#wr-txt-vp');
        const txtTextEl = txtReader.querySelector('#wr-txt-text');
        const txtTitleEl = txtReader.querySelector('#wr-txt-title');
        const txtWordsEl = txtReader.querySelector('#wr-txt-words');
        const txtProgEl = txtReader.querySelector('#wr-txt-prog');

        function saveTxtProgress() {
            if (!activeTxtBook) return;
            clearTimeout(txtSaveTimer);
            txtSaveTimer = setTimeout(() => { dbPut('txt_books', txtBooks).catch(() => {}); }, 350);
        }
        const getTxtColW = () => { const w0 = txtVp.getBoundingClientRect().width; return w0 > 40 ? Math.floor(w0) : 0; };
        const totalTxtPages = () => { const cw = getTxtColW(); return (!cw || !txtVp) ? 1 : Math.max(1, Math.ceil((txtVp.scrollWidth + 32) / (cw + 40))); };

        let txtLoadedEnd = 0;
        function buildTxtChapterBlock(idx) {
            const ch = activeTxtBook.chapters[idx];
            const wrap = d.createElement('div');
            wrap.className = 'wr-txt-ch-block';
            wrap.dataset.ch = String(idx);
            const h3 = d.createElement('h3'); h3.className = 'wr-txt-ch-title'; h3.textContent = ch.title; wrap.appendChild(h3);
            for (const line of ch.text.split(/\n+/)) { const s = line.trim(); if (!s) continue; const p = d.createElement('p'); p.textContent = s; wrap.appendChild(p); }
            S.quotes?.applyMarks?.(wrap, 'txt', it => !it.bookId || it.bookId === activeTxtBook.id);
            return wrap;
        }
        function appendNextTxtChapter() {
            if (!activeTxtBook || settings.flipMode !== 'scroll') return;
            if (txtLoadedEnd >= activeTxtBook.chapters.length - 1) return;
            txtLoadedEnd += 1;
            const blk = buildTxtChapterBlock(txtLoadedEnd);
            blk.style.marginTop = '32px';
            txtTextEl.appendChild(blk);
        }
        let txtScrollSaveTimer = null;
        function saveCurrentTxtScroll() {
            if (!activeTxtBook || settings.flipMode !== 'scroll') return;
            const curIdx = activeTxtBook.curChapter || 0;
            const blk = txtTextEl.querySelector(`.wr-txt-ch-block[data-ch="${curIdx}"]`);
            const rel = blk ? Math.max(0, Math.round(txtVp.scrollTop - blk.offsetTop)) : Math.max(0, Math.round(txtVp.scrollTop));
            activeTxtBook.curScrollTop = rel;
            saveTxtProgress();
        }
        function renderTxtChapterContent(chIdx, preserveScroll = false) {
            if (!activeTxtBook) return;
            const total = activeTxtBook.chapters.length;
            const idx = Math.max(0, Math.min(total - 1, Number(chIdx) || 0));
            activeTxtBook.curChapter = idx;
            activeTxtBook.lastReadAt = Date.now();
            if (!preserveScroll) activeTxtBook.curScrollTop = 0;
            txtLoadedEnd = idx;
            if (settings.flipMode === 'scroll') {
                txtTextEl.replaceChildren(buildTxtChapterBlock(idx));
                if (!preserveScroll) txtVp.scrollTop = 0;
                if (txtTextEl.scrollHeight < txtVp.clientHeight + 200) appendNextTxtChapter();
            } else {
                const ch = activeTxtBook.chapters[idx], frag = d.createDocumentFragment();
                const h3 = d.createElement('h3'); h3.className = 'wr-txt-ch-title'; h3.textContent = ch.title; frag.appendChild(h3);
                for (const line of ch.text.split(/\n+/)) { const s = line.trim(); if (!s) continue; const p = d.createElement('p'); p.textContent = s; frag.appendChild(p); }
                txtTextEl.replaceChildren(frag);
                S.quotes?.applyMarks?.(txtTextEl, 'txt', it => !it.bookId || it.bookId === activeTxtBook.id);
            }
            const ch = activeTxtBook.chapters[idx];
            const { title } = extractBookMeta(activeTxtBook.title);
            txtTitleEl.textContent = `${title} · ${ch.title}`;
            txtWordsEl.textContent = '';
        }
        function layoutTxt() {
            if (!activeTxtBook || !txtReader.classList.contains('open')) return;
            const scrollMode = settings.flipMode === 'scroll';
            txtReader.classList.toggle('is-scroll', scrollMode);
            const cw = getTxtColW(), chIdx = activeTxtBook.curChapter || 0, ch = activeTxtBook.chapters[chIdx];
            if (cw > 0) {
                if (scrollMode) {
                    txtTextEl.style.removeProperty('--sf-col-w'); txtVp.scrollLeft = 0;
                    const ms = Math.max(0, txtVp.scrollHeight - txtVp.clientHeight);
                    const pct = ms > 2 ? Math.min(100, Math.max(0, Math.round((txtVp.scrollTop / ms) * 100))) : 100;
                    txtWordsEl.textContent = settings.showPercent ? `${pct}%` : ''; txtProgEl.textContent = '';
                } else {
                    txtTextEl.style.setProperty('--sf-col-w', `${cw}px`);
                    const tp = Math.max(1, Math.ceil((txtVp.scrollWidth + 32) / (cw + 40)));
                    txtPage = Math.max(0, Math.min(txtPage, tp - 1));
                    txtVp.scrollLeft = txtPage * (cw + 40);
                    const pct = Math.min(100, Math.max(1, Math.round(((txtPage + 1) / tp) * 100)));
                    txtWordsEl.textContent = settings.showPercent ? `${txtPage + 1} / ${tp} · ${pct}%` : `${txtPage + 1} / ${tp}`; txtProgEl.textContent = '';
                }
            }
            if (ch) txtTitleEl.textContent = `${extractBookMeta(activeTxtBook.title).title} · ${ch.title}`;
            activeTxtBook.curPage = txtPage; saveTxtProgress();
        }
        function jumpChapter(idx) {
            if (!activeTxtBook) return;
            const n = Math.max(0, Math.min(activeTxtBook.chapters.length - 1, Number(idx) || 0));
            txtPage = 0; renderTxtChapterContent(n); layoutTxt(); S.emit('txt:change');
        }
        txtVp.addEventListener('scroll', () => {
            if (!activeTxtBook || settings.flipMode !== 'scroll') return;
            if (txtVp.scrollTop + txtVp.clientHeight >= txtVp.scrollHeight - 240) appendNextTxtChapter();
            const blocks = [...txtTextEl.querySelectorAll('.wr-txt-ch-block')];
            const topY = txtVp.getBoundingClientRect().top + 48;
            let curIdx = activeTxtBook.curChapter || 0;
            for (const b of blocks) { if (b.getBoundingClientRect().top <= topY) curIdx = Number(b.dataset.ch); else break; }
            if (curIdx !== activeTxtBook.curChapter) {
                activeTxtBook.curChapter = curIdx;
                const ch = activeTxtBook.chapters[curIdx];
                if (ch) {
                    txtTitleEl.textContent = `${extractBookMeta(activeTxtBook.title).title} · ${ch.title}`;
                    txtWordsEl.textContent = '';
                }
                saveTxtProgress();
                S.emit('txt:change');
            }
            const totalCh = Math.max(1, activeTxtBook.chapters.length);
            const pct = Math.min(100, Math.max(1, Math.round(((curIdx + 1) / totalCh) * 100)));
            txtWordsEl.textContent = settings.showPercent ? `${pct}%` : ''; txtProgEl.textContent = '';
            clearTimeout(txtScrollSaveTimer);
            txtScrollSaveTimer = setTimeout(saveCurrentTxtScroll, 220);
        }, { passive: true });

        function cancelTxtTurn() {
            if (!txtTurning) return;
            const c = txtTurning; txtTurning = null;
            c.cancel?.(); c.layer?.remove(); txtReader.style.removeProperty('transform'); c.rollback?.();
        }
        function snapshotTxt(cachedCw = 0) {
            const cw = cachedCw || getTxtColW(); if (!cw) return null;
            const offsetPx = txtPage * (cw + 40), layer = d.createElement('div'); layer.className = 'sf-turn-layer';
            const leaf = d.createElement('div'); leaf.className = 'sf-paper-leaf';
            const clone = txtReader.cloneNode(true); clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
            clone.style.position = 'absolute'; clone.style.inset = '0'; clone.style.zIndex = '1';
            const cText = clone.querySelector('.wr-txt-text');
            if (cText && offsetPx > 0) cText.style.setProperty('transform', `translate3d(${-Math.round(offsetPx)}px,0,0)`, 'important');
            leaf.append(clone); layer.append(leaf); txtReader.appendChild(layer);
            return { layer, leaf };
        }
        function turnTxt(dir, interactive = false) {
            if (!activeTxtBook || txtTurning) return false;
            const mode = settings.flipMode, curCh = activeTxtBook.curChapter || 0, totCh = activeTxtBook.chapters.length;
            if (mode === 'scroll') {
                const nxt = curCh + dir;
                if (nxt < 0 || nxt >= totCh) { if (!interactive) showToast(dir > 0 ? '已是最后一章' : '已是第一章'); return false; }
                jumpChapter(nxt); return true;
            }
            const cw = getTxtColW(), tp = totalTxtPages(), sameCh = txtPage + dir >= 0 && txtPage + dir < tp;
            if (!sameCh && (curCh + dir < 0 || curCh + dir >= totCh)) { if (!interactive) showToast(dir > 0 ? '已是最后一页' : '已是第一页'); return false; }
            const orig = { ch: curCh, page: txtPage }, before = snapshotTxt(cw);
            if (sameCh) { txtPage += dir; layoutTxt(); }
            else { renderTxtChapterContent(curCh + dir); txtPage = dir < 0 ? Math.max(0, totalTxtPages() - 1) : 0; layoutTxt(); S.emit('txt:change'); }
            if (!before) return true;
            const width = before.layer.clientWidth || txtReader.clientWidth || w.innerWidth;
            let paint;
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
                before.layer.classList.add('is-under');
                paint = e => { const c = Math.max(0, Math.min(1, e)); before.leaf.style.transform = `translate3d(${(-dir * c * width).toFixed(2)}px,0,0)`; };
            }
            let rafId = 0;
            const cleanup = () => { before.layer.remove(); if (txtTurning === cur) txtTurning = null; };
            const cur = { layer: before.layer, cancel: () => w.cancelAnimationFrame(rafId) }; txtTurning = cur;
            const started = performance.now(), dur = mode === 'curl' ? 460 : 380;
            function render(now) { const t = Math.min(1, (now - started) / dur); paint(1 - Math.pow(1 - t, 3.0)); if (t < 1) rafId = w.requestAnimationFrame(render); else cleanup(); }
            if (interactive) {
                cur.rollback = () => { renderTxtChapterContent(orig.ch); txtPage = orig.page; layoutTxt(); S.emit('txt:change'); };
                cur.dragTo = paint;
                cur.finish = (from, commit) => {
                    const targetVal = commit ? 1 : 0, fDur = Math.max(180, Math.round(160 + 260 * Math.abs(targetVal - from))), begin = performance.now();
                    const step = now => { const t = Math.min(1, (now - begin) / fDur); paint(from + (targetVal - from) * (1 - Math.pow(1 - t, 2.8))); if (t < 1) rafId = w.requestAnimationFrame(step); else { if (!commit) cur.rollback?.(); cur.rollback = null; cleanup(); } };
                    rafId = w.requestAnimationFrame(step);
                };
                paint(0);
            } else render(started);
            return true;
        }

        function openTxtBook(book) {
            if (!book) return;
            S.reader?.cancelTurn?.(); cancelTxtTurn(); S.hud?.close?.(); S.bars?.close?.();
            if (txtDlg.open) txtDlg.close();
            S.shelf?.close?.();
            activeTxtBook = book; txtPage = Math.max(0, Number(book.curPage) || 0);
            const savedScroll = Math.max(0, Number(book.curScrollTop) || 0);
            txtReader.classList.add('open');
            renderTxtChapterContent(book.curChapter || 0, true);
            w.requestAnimationFrame(() => {
                if (settings.flipMode === 'scroll' && savedScroll > 0) {
                    const blk = txtTextEl.querySelector(`.wr-txt-ch-block[data-ch="${book.curChapter || 0}"]`);
                    const targetY = (blk ? blk.offsetTop : 0) + savedScroll;
                    while (txtVp.scrollHeight < targetY + txtVp.clientHeight && txtLoadedEnd < book.chapters.length - 1) {
                        appendNextTxtChapter();
                    }
                    txtVp.scrollTop = targetY;
                }
                layoutTxt();
            });
            S.emit('txt:change');
        }
        function closeTxtReader(goLatestChat = false) {
            clearTimeout(txtScrollSaveTimer);
            saveCurrentTxtScroll();
            cancelTxtTurn(); txtReader.classList.remove('open'); activeTxtBook = null; genNotice.classList.remove('show');
            S.emit('txt:change');
            if (goLatestChat) { const list = S.reader?.messages?.() || []; if (list.length) S.reader.selectMessage(list[list.length - 1], false); }
        }
        txtReader.querySelector('#wr-txt-back-chat').addEventListener('click', e => { e.stopPropagation(); closeTxtReader(false); });
        txtTitleEl.addEventListener('click', e => { e.stopPropagation(); openTxtHub(); });
        genNotice.addEventListener('click', e => { if (e.target.closest('.wr-gen-close')) { genNotice.classList.remove('show'); return; } closeTxtReader(true); });

        function renderBookRow(book) {
            const totalCh = Math.max(1, book.chapters.length), curCh = (book.curChapter || 0) + 1;
            const pct = Math.min(100, Math.round((curCh / totalCh) * 100));
            const { title, author } = extractBookMeta(book.title);
            const chars = Array.isArray(book.chars) ? book.chars : extractProtagonists(book.chapters);
            const desc = typeof book.desc === 'string' ? book.desc : extractSynopsis(book.chapters);

            const row = d.createElement('div');
            row.className = 'sf-txt-row';
            const ic = d.createElement('div'); ic.className = 'sf-txt-icon';
            const covImg = d.createElement('img');
            covImg.className = book.cover ? 'sf-cov-img' : 'sf-cov-img is-def';
            covImg.src = book.cover || DEFAULT_COVER;
            covImg.alt = '';
            ic.appendChild(covImg);

            const info = d.createElement('div'); info.className = 'sf-txt-info';
            const st = d.createElement('strong'); st.textContent = title; info.appendChild(st);
            if (author) { const au = d.createElement('div'); au.className = 'sf-txt-author'; au.textContent = author; info.appendChild(au); }
            if (chars.length) {
                const chWrap = d.createElement('div'); chWrap.className = 'sf-txt-chars';
                chars.forEach(c => { const p = d.createElement('span'); p.className = 'sf-txt-char-pill'; p.textContent = c; chWrap.appendChild(p); });
                info.appendChild(chWrap);
            }
            if (desc) {
                const ds = d.createElement('div'); ds.className = 'sf-txt-desc'; ds.textContent = desc; info.appendChild(ds);
            }
            const bar = d.createElement('div'); bar.className = 'sf-txt-bar'; bar.innerHTML = `<i style="width:${Math.max(4, pct)}%"></i>`;
            const fmtLabel = book.format === 'epub' ? 'EPUB' : 'TXT';
            const sp = d.createElement('span'); sp.textContent = `${pct}% · ${fmtLabel} · 第 ${curCh} / ${totalCh} 章${book.totalChars ? ' · ' + fmtWords(book.totalChars) : ''}`;
            info.append(bar, sp);

            const del = d.createElement('button'); del.type = 'button'; del.className = 'sf-txt-del'; del.innerHTML = ICONS.more;
            del.addEventListener('click', e => {
                e.stopPropagation();
                openActionSheet(book);
            });
            row.append(ic, info, del);
            row.addEventListener('click', () => openTxtBook(book));
            return row;
        }

        function renderTxtHub() {
            const titleEl = txtDlg.querySelector('#sf-txt-hub-title');
            const box = txtDlg.querySelector('#sf-txt-list');
            const miniPill = txtDlg.querySelector('#sf-txt-mini');
            txtDlg.querySelectorAll('[data-hub-tab]').forEach(b => b.classList.toggle('active', b.dataset.hubTab === hubTab));
            box.replaceChildren();
            const q = hubSearchQuery.trim().toLowerCase();

            const recentList = txtBooks.filter(b => b.lastReadAt).sort((a, b) => b.lastReadAt - a.lastReadAt);
            const curReading = recentList[0] || txtBooks[0] || null;
            if (curReading) {
                const { title } = extractBookMeta(curReading.title);
                const totalCh = Math.max(1, curReading.chapters.length), curCh = (curReading.curChapter || 0) + 1;
                const pct = Math.min(100, Math.round((curCh / totalCh) * 100));
                miniPill.style.display = 'flex';
                const mCov = txtDlg.querySelector('#sf-txt-mini-cov');
                mCov.innerHTML = `<img class="${curReading.cover ? 'sf-cov-img' : 'sf-cov-img is-def'}" src="${curReading.cover || DEFAULT_COVER}" alt="">`;
                txtDlg.querySelector('#sf-txt-mini-t').textContent = title;
                txtDlg.querySelector('#sf-txt-mini-s').textContent = `继续阅读 · ${pct}%`;
                miniPill.onclick = () => openTxtBook(curReading);
            } else {
                miniPill.style.display = 'none';
            }

            if (hubTab === 'quotes') {
                titleEl.textContent = 'Quotes';
                const srcBar = d.createElement('div');
                srcBar.style.cssText = 'display:flex;gap:8px;margin-bottom:12px;';
                [['txt', 'TXT 摘抄'], ['ai', '酒馆摘抄']].forEach(([k, lb]) => {
                    const b = d.createElement('button'); b.type = 'button';
                    const act = quoteSrcTab === k;
                    b.style.cssText = `padding:5px 12px;border-radius:999px;font-size:12px;cursor:pointer;background:transparent;border:1px solid ${act ? '#111' : 'rgba(0,0,0,0.1)'};color:${act ? '#111' : '#8e8e93'};font-weight:${act ? '600' : '400'};`;
                    b.textContent = lb;
                    b.addEventListener('click', () => { quoteSrcTab = k; renderTxtHub(); });
                    srcBar.appendChild(b);
                });
                box.appendChild(srcBar);
                let list = S.quotes ? S.quotes.list(quoteSrcTab) : txtQuotes.slice();
                if (q) list = list.filter(x => x.text.toLowerCase().includes(q) || (x.bookTitle || '').toLowerCase().includes(q));
                if (!list.length) {
                    const tip = d.createElement('p'); tip.style.cssText = 'text-align:center;color:#8e8e93;padding:36px 0;font-size:13px;';
                    tip.textContent = quoteSrcTab === 'ai' ? '长按酒馆正文可添加 AI 摘抄' : '长按小说正文可添加 TXT 摘抄';
                    box.appendChild(tip);
                    return;
                }
                const grid = d.createElement('div'); grid.className = 'sf-fav-grid';
                const colL = d.createElement('div'); colL.className = 'sf-fav-col';
                const colR = d.createElement('div'); colR.className = 'sf-fav-col';
                list.forEach((item, idx) => {
                    const bk = quoteSrcTab === 'txt' ? txtBooks.find(b => b.id === item.bookId) : null;
                    const { title, author } = extractBookMeta(bk?.title || item.bookTitle || (quoteSrcTab === 'ai' ? '酒馆' : 'Book'));
                    let covUrl = bk?.cover || item.cover || '';
                    if (!covUrl && quoteSrcTab === 'ai') {
                        const ctx = S.getCtx?.();
                        const chars = ctx?.characters || [];
                        const hit = chars.find(c => c && (c.name === item.bookTitle || c.data?.name === item.bookTitle)) || chars[ctx?.characterId];
                        if (hit?.avatar) covUrl = `/characters/${encodeURIComponent(hit.avatar)}`;
                    }
                    const card = d.createElement('div'); card.className = 'sf-fav-card'; card.style.position = 'relative';
                    card.innerHTML = `
                        <button type="button" data-q-del="${item.id}" style="position:absolute;top:8px;right:8px;border:0;background:transparent;color:#a1a1aa;font-size:14px;cursor:pointer;padding:2px 4px;">×</button>
                        <div class="sf-fav-quote-ico">“</div>
                        <div class="sf-fav-text">${item.text}</div>${item.note ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(0,0,0,0.08);font-size:11.5px;color:#6b7280;line-height:1.5;">${item.note}</div>` : ""}
                        <div class="sf-fav-foot">
                            <div class="sf-fav-mini-cov">${covUrl ? `<img src="${covUrl}" alt="">` : ''}</div>
                            <div class="sf-fav-book">
                                <div class="sf-fav-bt">${title}</div>
                                <div class="sf-fav-ba">${item.meta || author || (quoteSrcTab === 'ai' ? 'AI' : 'TXT')}</div>
                            </div>
                        </div>
                    `;
                    card.addEventListener('click', e => {
                        if (e.target.closest('[data-q-del]')) { e.stopPropagation(); S.quotes?.remove?.(item.id, quoteSrcTab); renderTxtHub(); return; }
                        if (bk) openTxtBook(bk);
                    });
                    (idx % 2 === 0 ? colL : colR).appendChild(card);
                });
                grid.append(colL, colR);
                box.appendChild(grid);
                return;
            }

            titleEl.textContent = 'Library';
            if (!txtBooks.length) {
                const tip = d.createElement('p'); tip.style.cssText = 'text-align:center;color:#8e8e93;padding:36px 0;';
                tip.textContent = 'No books yet'; box.appendChild(tip); return;
            }

            if (q) {
                const filtered = txtBooks.filter(b => extractBookMeta(b.title).title.toLowerCase().includes(q));
                filtered.forEach(book => box.appendChild(renderBookRow(book)));
                return;
            }

            if (curReading) {
                const rt = d.createElement('div'); rt.className = 'sf-txt-sec-t'; rt.textContent = 'Reading';
                box.append(rt, renderBookRow(curReading));
            }

            const restBooks = curReading ? txtBooks.filter(b => b.id !== curReading.id) : txtBooks;
            if (restBooks.length) {
                const bt = d.createElement('div'); bt.className = 'sf-txt-sec-t'; bt.textContent = 'Books';
                box.appendChild(bt);
                restBooks.forEach(book => box.appendChild(renderBookRow(book)));
            }
        }

        function openTxtHub() {
            S.hud?.close?.();
            renderTxtHub();
            matchMissingCovers();
            if (!txtDlg.open) try { txtDlg.showModal(); } catch { try { txtDlg.show(); } catch {} }
        }
        txtDlg.querySelector('#sf-txt-search-toggle').addEventListener('click', () => {
            const box = txtDlg.querySelector('#sf-txt-search-box');
            const inp = txtDlg.querySelector('#sf-txt-search-inp');
            const opened = box.classList.toggle('open');
            if (opened) inp.focus();
            else if (hubSearchQuery) { hubSearchQuery = ''; inp.value = ''; renderTxtHub(); }
        });
        txtDlg.querySelector('#sf-txt-search-inp').addEventListener('input', e => { hubSearchQuery = e.target.value; renderTxtHub(); });
        txtDlg.querySelector('#sf-txt-hub-more').addEventListener('click', () => {
            if (hubTab === 'quotes') {
                const txt = w.prompt('Add quote:', '');
                if (!txt?.trim()) return;
                const bk = activeTxtBook || txtBooks[0];
                txtQuotes.unshift({ id: `q_${Date.now()}`, text: txt.trim(), bookId: bk?.id || '', bookTitle: bk?.title || 'Book' });
                saveQuotes(); renderTxtHub();
                return;
            }
            txtFileInput.click();
        });
        txtDlg.querySelectorAll('[data-hub-tab]').forEach(b => b.addEventListener('click', () => {
            hubTab = b.dataset.hubTab;
            renderTxtHub();
        }));

        txtFileInput.addEventListener('change', async e => {
            const files = [...(e.target.files || [])]; e.target.value = ''; if (!files.length) return;
            showToast('Importing…');
            let firstBook = null, importedCnt = 0;
            for (const f of files) {
                try {
                    const buf = await f.arrayBuffer();
                    const isEpub = /\.epub$/i.test(f.name);
                    if (isEpub) {
                        const fallbackName = f.name.replace(/\.epub$/i, '').trim() || 'EPUB Book';
                        const parsed = await parseEpubFile(buf, fallbackName);
                        const totalChars = parsed.chapters.reduce((s, c) => s + c.len, 0);
                        const chars = extractProtagonists(parsed.chapters);
                        const desc = extractSynopsis(parsed.chapters);
                        const book = { id: `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, title: parsed.title, cover: parsed.cover || '', format: 'epub', chars, desc, chapters: parsed.chapters, totalChars, curChapter: 0, curPage: 0, addedAt: Date.now() };
                        txtBooks.unshift(book); if (!firstBook) firstBook = book; importedCnt++;
                    } else {
                        const text = decodeTxtBuffer(buf);
                        const title = (f.name || '本地小说').replace(/\.txt$/i, '').trim() || '未命名小说';
                        const chapters = parseTxtChapters(text, title).map(c => ({ title: c.title, text: c.text, len: c.text.replace(/\s+/g, '').length }));
                        const totalChars = chapters.reduce((s, c) => s + c.len, 0);
                        const chars = extractProtagonists(chapters);
                        const desc = extractSynopsis(chapters);
                        const book = { id: `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, title, cover: '', format: 'txt', chars, desc, chapters, totalChars, curChapter: 0, curPage: 0, addedAt: Date.now() };
                        txtBooks.unshift(book); if (!firstBook) firstBook = book; importedCnt++;
                    }
                } catch {}
            }
            if (importedCnt) {
                await dbPut('txt_books', txtBooks).catch(() => {});
                matchMissingCovers();
                if (txtDlg.open) renderTxtHub();
                S.emit('txt:change');
                showToast(`已导入 ${importedCnt} 本（共 ${firstBook.chapters.length} 章）`);
                if (firstBook) openTxtBook(firstBook);
            } else showToast('Import failed');
        });

        const ac = new w.AbortController(), sigOpt = { signal: ac.signal };
        const INTERACTIVE = 'a,button,input,textarea,select,summary,label,video,audio,iframe,[role="button"],[onclick],[contenteditable="true"]';
        let drag = null, suppressTapUntil = 0;
        txtReader.addEventListener('pointerdown', e => {
            if (!activeTxtBook || txtTurning || !e.isPrimary || settings.flipMode === 'scroll') return;
            if (e.target.closest(INTERACTIVE) || e.target.closest('.wr-txt-head')) return;
            const rect = txtReader.getBoundingClientRect();
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastPos: e.clientX, lastTime: performance.now(), velocity: 0, span: Math.max(200, rect.width * 0.82), val: 0, dir: 0 };
        }, sigOpt);
        txtReader.addEventListener('pointermove', e => {
            if (!drag || drag.id !== e.pointerId) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.dir) {
                if (Math.abs(dy) > Math.abs(dx) * 1.6 && Math.abs(dy) > 20) { drag = null; return; }
                if (Math.abs(dx) < 10) return;
                drag.dir = dx < 0 ? 1 : -1;
                if (!turnTxt(drag.dir, true) || !txtTurning?.dragTo) { drag = null; return; }
                try { txtReader.setPointerCapture(e.pointerId); } catch {}
            }
            const now = performance.now(), dt = now - drag.lastTime;
            if (dt > 4) { drag.velocity = -(e.clientX - drag.lastPos) * drag.dir / dt; drag.lastPos = e.clientX; drag.lastTime = now; }
            drag.val = Math.max(0, Math.min(1, -dx * drag.dir / drag.span));
            if (!drag.raf) drag.raf = w.requestAnimationFrame(() => { if (!drag) return; drag.raf = 0; txtTurning?.dragTo?.(drag.val); });
            if (e.cancelable) e.preventDefault();
        }, sigOpt);
        const endDrag = e => {
            if (!drag || drag.id !== e.pointerId) return;
            if (drag.raf) { w.cancelAnimationFrame(drag.raf); drag.raf = 0; }
            if (drag.dir) {
                suppressTapUntil = performance.now() + 90;
                const flick = performance.now() - drag.lastTime < 90 && drag.velocity >= 0.28 && drag.val >= 0.04;
                txtTurning?.finish?.(drag.val, e.type === 'pointerup' && (drag.val >= 0.16 || flick));
            }
            drag = null;
        };
        txtReader.addEventListener('pointerup', endDrag, sigOpt);
        txtReader.addEventListener('pointercancel', endDrag, sigOpt);
        txtReader.addEventListener('click', e => {
            if (!activeTxtBook || performance.now() < suppressTapUntil || Date.now() - (S.quotes?.lastTriggerAt?.() || 0) < 420 || e.target.closest(INTERACTIVE) || e.target.closest('.wr-txt-head, .sf-marked, .sf-mark-pin') || w.getSelection?.()?.toString()) return;
            const rect = txtReader.getBoundingClientRect(), rx = (e.clientX - rect.left) / rect.width;
            if (settings.flipMode === 'scroll') { if (rx >= 0.20 && rx <= 0.80) S.hud?.open?.(); }
            else { if (rx < 0.32) turnTxt(-1); else if (rx > 0.68) turnTxt(1); else S.hud?.open?.(); }
        }, sigOpt);
        w.addEventListener('resize', () => { if (activeTxtBook) { cancelTxtTurn(); layoutTxt(); } }, { passive: true, signal: ac.signal });

        S.txt = {
            openHub: openTxtHub, closeHub: () => { if (txtDlg.open) txtDlg.close(); },
            openBook: openTxtBook, closeReader: closeTxtReader,
            activeBook: () => activeTxtBook, books: () => txtBooks,
            layout: layoutTxt, turn: turnTxt, jumpChapter,
            showGenNotice: () => genNotice.classList.add('show'),
            isTurning: () => !!txtTurning
        };
        const unbindTxtQuote = S.quotes?.bindLongPress?.(txtVp, target => {
            if (!activeTxtBook || !txtReader.classList.contains('open')) return null;
            const sel = w.getSelection?.()?.toString?.()?.trim();
            const p = target?.closest?.('p, h3, .wr-txt-text');
            const raw = sel || p?.innerText?.trim() || '';
            if (!raw) return null;
            const ch = activeTxtBook.chapters[activeTxtBook.curChapter || 0];
            return { text: raw, source: 'txt', bookId: activeTxtBook.id, title: extractBookMeta(activeTxtBook.title).title, meta: ch?.title || '' };
        });
        const offQuotes = S.on('quotes:change', src => { if (txtDlg.open && hubTab === 'quotes') renderTxtHub(); if (src === 'txt' && activeTxtBook && txtReader.classList.contains('open')) S.quotes?.applyMarks?.(txtTextEl, 'txt', it => !it.bookId || it.bookId === activeTxtBook.id); });

        S.mount('txt', () => {
            unbindTxtQuote?.(); offQuotes?.();
            destroyed = true; clearTimeout(txtSaveTimer); ac.abort(); cancelTxtTurn();
            txtStyleEl?.remove(); txtReader.remove(); genNotice.remove(); txtFileInput.remove(); coverFileInput.remove(); txtDlg.remove();
            delete S.txt;
        });

        dbGet('txt_books').then(saved => { if (!destroyed && Array.isArray(saved)) { txtBooks = saved; S.emit('txt:change'); } }).catch(() => {});
    });
})();
