(() => {
    'use strict';


    const waitRei = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.ReiRuntime?.ready ? w.ReiRuntime.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitRei(S => {
        S.unmount('txt');
        const { w, d, ICONS, settings, dbGet, dbPut, showToast, fmtWords, cleanTxtTitle } = S;

        const DEFAULT_COVER = 'https://u.pone.rs/offetetz.jpeg';

        const TXT_EXT_CSS = `
#rei-txt-hub.rei-sheet {
    position: fixed !important; inset: 0 !important; width: 100% !important; max-width: none !important;
    height: 100% !important; max-height: none !important; margin: 0 !important; border: 0 !important;
    border-radius: 0 !important; background: #fff !important; color: #111 !important;
    padding: calc(10px + var(--rei-sat, 0px)) 18px 0 !important;
    display: none; flex-direction: column; overflow: hidden; box-sizing: border-box;
}
#rei-txt-hub.rei-sheet[open] { display: flex !important; }
#rei-txt-hub .rei-txt-head {
    display: flex; align-items: center; justify-content: space-between; height: 38px; margin: 0 0 6px; flex-shrink: 0;
}
#rei-txt-hub .rei-txt-head h2 {
    margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.03em; color: #111; line-height: 1.05;
}
#rei-txt-hub .rei-txt-head-acts {
    display: flex; align-items: center; gap: 6px;
}
#rei-txt-hub .rei-txt-iconbtn {
    width: 34px; height: 34px; border-radius: 50%; border: 0; background: transparent; color: #111;
    display: grid; place-items: center; cursor: pointer; padding: 0;
}
#rei-txt-hub .rei-txt-iconbtn:active { opacity: 0.55; }
#rei-txt-hub .rei-txt-search {
    display: none; align-items: center; gap: 8px; background: #f2f2f7; border-radius: 10px;
    padding: 7px 11px; margin: 0 0 8px; color: #8e8e93; flex-shrink: 0;
}
#rei-txt-hub .rei-txt-search.open { display: flex; }
#rei-txt-hub .rei-txt-search input {
    flex: 1; border: 0; outline: none; background: transparent; font-size: 14px; color: #111;
}
#rei-txt-hub #rei-txt-list {
    flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none;
    padding-bottom: calc(134px + var(--rei-sab, 0px));
}
#rei-txt-hub #rei-txt-list::-webkit-scrollbar { display: none; }
#rei-txt-hub .rei-txt-sec-t {
    font-size: 20px; font-weight: 900; color: #111; margin: 8px 0 4px;
    letter-spacing: -0.045em; line-height: 1;
    display: inline-block; transform: scaleY(0.86); transform-origin: left center;
}
#rei-txt-hub .rei-txt-row {
    padding: 10px 12px !important; margin-bottom: 8px !important; gap: 12px !important; border-radius: 14px !important;
}
#rei-txt-hub .rei-txt-icon {
    width: 54px !important; height: 80px !important; border-radius: 3px !important;
    overflow: hidden; background-size: cover; background-position: center; flex-shrink: 0; position: relative;
}
#rei-txt-hub .rei-txt-icon img.rei-cov-img {
    width: 100%; height: 100%; object-fit: cover; display: block;
}
#rei-txt-hub .rei-txt-icon img.rei-cov-img.is-def {
    transform: scale(1.22);
}
#rei-txt-hub .rei-txt-info strong { font-size: 14.5px !important; line-height: 1.25 !important; }
#rei-txt-hub .rei-txt-author { font-size: 11.5px !important; margin-top: 1px !important; }
#rei-txt-hub .rei-txt-chars {
    display: flex; flex-wrap: wrap; gap: 4px; margin: 3px 0 1px;
}
#rei-txt-hub .rei-txt-char-pill {
    font-size: 10.5px; font-weight: 600; color: #555; background: #f2f2f7;
    padding: 1px 6px; border-radius: 5px; line-height: 1.35;
}
#rei-txt-hub .rei-txt-desc {
    font-size: 11.5px; color: #777; line-height: 1.3; margin: 2px 0 1px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
#rei-txt-hub .rei-txt-bar { margin: 4px 0 2px !important; height: 2.5px !important; }
#rei-txt-hub .rei-txt-info span { font-size: 11px !important; }


#rei-txt-hub .rei-txt-float-area {
    position: fixed; left: 0; right: 0; bottom: 0;
    padding: 20px 18px calc(10px + var(--rei-sab, 0px));
    background: linear-gradient(to top, #ffffff 0%, rgba(255,255,255,0.92) 56%, rgba(255,255,255,0) 100%);
    pointer-events: none; z-index: 20;
}
#rei-txt-hub .rei-txt-float-inner {
    max-width: 520px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 7px; pointer-events: auto;
}
#rei-txt-hub .rei-txt-mini-pill {
    display: flex; align-items: center; gap: 10px; padding: 7px 12px 7px 8px; border-radius: 999px;
    background: rgba(255,255,255,0.95); border: 1px solid rgba(0,0,0,0.055);
    box-shadow: 0 2px 14px rgba(0,0,0,0.065); cursor: pointer;
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#rei-txt-hub .rei-txt-mini-pill:active { opacity: 0.78; }
#rei-txt-hub .rei-txt-mini-cov {
    width: 34px !important; height: 34px !important; border-radius: 50% !important;
    overflow: hidden; flex-shrink: 0;
}
#rei-txt-hub .rei-txt-mini-cov img.rei-cov-img {
    width: 100%; height: 100%; object-fit: cover; display: block;
}
#rei-txt-hub .rei-txt-mini-cov img.rei-cov-img.is-def {
    transform: scale(1.22);
}
#rei-txt-hub .rei-txt-mini-meta { flex: 1; min-width: 0; }
#rei-txt-hub .rei-txt-mini-t { font-size: 13.5px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#rei-txt-hub .rei-txt-mini-s { font-size: 11.5px; color: #8e8e93; margin-top: 1px; }

#rei-txt-hub .rei-txt-dock {
    display: flex; align-items: center; justify-content: space-around; padding: 5px 8px;
    border-radius: 999px; background: rgba(255,255,255,0.95);
    border: 1px solid rgba(0,0,0,0.055); box-shadow: 0 2px 14px rgba(0,0,0,0.065);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#rei-txt-hub .rei-txt-dock-btn {
    flex: 1; height: 38px; border: 0; background: transparent; color: #8e8e93; border-radius: 999px;
    display: grid; place-items: center; cursor: pointer; padding: 0; transition: color 0.16s ease;
}
#rei-txt-hub .rei-txt-dock-btn.active { color: #111; }


#rei-txt-hub .rei-txt-act-mask {
    position: fixed; inset: 0; background: rgba(0,0,0,0.32); z-index: 40;
    display: none; align-items: flex-end; justify-content: center;
    padding: 16px 16px calc(16px + var(--rei-sab, 0px));
}
#rei-txt-hub .rei-txt-act-mask.open { display: flex; }
#rei-txt-hub .rei-txt-act-box {
    width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 8px;
}
#rei-txt-hub .rei-txt-act-group {
    background: rgba(255,255,255,0.96); border-radius: 16px; overflow: hidden;
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
#rei-txt-hub .rei-txt-act-ttl {
    padding: 12px 16px; font-size: 12.5px; font-weight: 600; color: #8e8e93;
    text-align: center; border-bottom: 1px solid rgba(0,0,0,0.06);
}
#rei-txt-hub .rei-txt-act-btn {
    width: 100%; padding: 14px 16px; border: 0; background: transparent; font-size: 16px;
    font-weight: 500; color: #111; cursor: pointer; border-bottom: 1px solid rgba(0,0,0,0.06);
}
#rei-txt-hub .rei-txt-act-btn:last-child { border-bottom: 0; }
#rei-txt-hub .rei-txt-act-btn.danger { color: #ff3b30; }
#rei-txt-hub .rei-txt-act-btn:active { background: rgba(0,0,0,0.05); }
#rei-txt-hub .rei-txt-act-cancel {
    width: 100%; padding: 14px 16px; border: 0; border-radius: 16px;
    background: #fff; font-size: 16px; font-weight: 700; color: #111; cursor: pointer;
}

#rei-txt-hub .rei-fav-grid {
    display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; align-items: start;
}
#rei-txt-hub .rei-fav-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
#rei-txt-hub .rei-fav-card {
    background: #fff; border: 1px solid rgba(0,0,0,0.06); border-radius: 16px;
    padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.04); cursor: pointer;
    display: flex; flex-direction: column; gap: 10px;
}
#rei-txt-hub .rei-fav-quote-ico { font-size: 22px; line-height: 1; color: #d1d1d6; font-family: Georgia, serif; margin-bottom: -4px; }
#rei-txt-hub .rei-fav-text { font-size: 13px; line-height: 1.55; color: #222; word-break: break-word; }
#rei-txt-hub .rei-fav-foot { display: flex; align-items: center; gap: 8px; padding-top: 2px; }
#rei-txt-hub .rei-fav-mini-cov {
    width: 22px; height: 30px; border-radius: 3px; overflow: hidden; flex-shrink: 0; background: #f2f2f7;
}
#rei-txt-hub .rei-fav-mini-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
#rei-txt-hub .rei-fav-book { flex: 1; min-width: 0; }
#rei-txt-hub .rei-fav-bt { font-size: 11px; font-weight: 600; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#rei-txt-hub .rei-fav-ba { font-size: 10px; color: #8e8e93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
        let txtStyleEl = d.getElementById('rei-txt-ext-css');
        if (!txtStyleEl) { txtStyleEl = d.createElement('style'); txtStyleEl.id = 'rei-txt-ext-css'; d.head.appendChild(txtStyleEl); }
        txtStyleEl.textContent = TXT_EXT_CSS;

        const sv = (p, s = 20) => `<svg style="width:${s}px;height:${s}px;stroke:currentColor;fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;pointer-events:none" viewBox="0 0 24 24">${p}</svg>`;
        const HI = {
            books: sv('<rect x="4.5" y="2.5" width="15" height="19" rx="2.2"/><line x1="8.5" y1="2.5" x2="8.5" y2="21.5"/>', 21),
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
        let quoteGroupByBook = false;
        let quoteGroupKey = '';
        let quoteExportMode = false;
        let quoteSelectedIds = new Set();
        let shelfTags = [];
        let activeShelfTag = 'all';
        try { quoteGroupByBook = w.localStorage.getItem('rei.quotes.grouped') === '1'; } catch {}
        try { const st = JSON.parse(w.localStorage.getItem('rei.books.tags') || '[]'); if (Array.isArray(st)) shelfTags = st.filter(Boolean); } catch {}
        const saveQuoteGroupCfg = () => { try { w.localStorage.setItem('rei.quotes.grouped', quoteGroupByBook ? '1' : '0'); } catch {} };
        const saveShelfTags = () => { try { w.localStorage.setItem('rei.books.tags', JSON.stringify(shelfTags)); } catch {} };
        try { const qv = JSON.parse(w.localStorage.getItem('rei.quotes.book') || '[]'); if (Array.isArray(qv)) txtQuotes = qv; } catch {}
        const saveQuotes = () => { try { w.localStorage.setItem('rei.quotes.book', JSON.stringify(txtQuotes)); } catch {} };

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

        const txtReader = d.createElement('div'); txtReader.id = 'rk-txt-reader';
        txtReader.innerHTML = `
            <div class="rk-txt-head">
                <div class="rk-txt-title" id="rk-txt-title">本地小说</div>
                <button type="button" class="rk-txt-back-chat" id="rk-txt-back-chat">返回酒馆</button>
            </div>
            <div class="rk-txt-vp" id="rk-txt-vp"><div class="rk-txt-text" id="rk-txt-text"></div></div>
            <div class="rk-txt-foot"><span id="rk-txt-words"></span><span id="rk-txt-prog"></span></div>
        `;
        d.body.appendChild(txtReader);

        const genNotice = d.createElement('div'); genNotice.id = 'rk-gen-notice';
        genNotice.innerHTML = `<span class="rk-gen-dot"></span><span>AI 已生成完成 · 点击返回查看</span><button type="button" class="rk-gen-close">×</button>`;
        d.body.appendChild(genNotice);

        const txtFileInput = d.createElement('input'); txtFileInput.type = 'file'; txtFileInput.accept = '.txt,.epub,text/plain,application/epub+zip'; txtFileInput.multiple = true; txtFileInput.hidden = true;
        d.body.appendChild(txtFileInput);

        const txtDlg = d.createElement('dialog'); txtDlg.id = 'rei-txt-hub'; txtDlg.className = 'rei-sheet';
        txtDlg.innerHTML = `
            <div class="rei-txt-head">
                <h2 id="rei-txt-hub-title">Library</h2>
                <div class="rei-txt-head-acts">
                    <button type="button" class="rei-txt-iconbtn" id="rei-txt-search-toggle" title="Search">${HI.search}</button>
                    <button type="button" class="rei-txt-iconbtn" id="rei-txt-hub-more" title="More">${HI.more}</button>
                </div>
            </div>
            <div class="rei-txt-search" id="rei-txt-search-box">
                ${HI.search}
                <input type="search" id="rei-txt-search-inp" placeholder="Search">
            </div>
            <div id="rei-txt-list"></div>
            <div class="rei-txt-float-area">
                <div class="rei-txt-float-inner">
                    <div class="rei-txt-mini-pill" id="rei-txt-mini" style="display:none;">
                        <div class="rei-txt-mini-cov" id="rei-txt-mini-cov"></div>
                        <div class="rei-txt-mini-meta">
                            <div class="rei-txt-mini-t" id="rei-txt-mini-t"></div>
                            <div class="rei-txt-mini-s" id="rei-txt-mini-s"></div>
                        </div>
                        <span style="color:#8e8e93;">${HI.chev}</span>
                    </div>
                    <div class="rei-txt-dock">
                        <button type="button" class="rei-txt-dock-btn active" data-hub-tab="library" title="Library">${HI.books}</button>
                        <button type="button" class="rei-txt-dock-btn" data-hub-tab="quotes" title="Quotes">${HI.fav}</button>
                    </div>
                </div>
            </div>
            <div class="rei-txt-act-mask" id="rei-txt-act-mask">
                <div class="rei-txt-act-box">
                    <div class="rei-txt-act-group">
                        <div class="rei-txt-act-ttl" id="rei-txt-act-ttl"></div>
                        <button type="button" class="rei-txt-act-btn" data-act="tag">归入分类标签</button>
                        <button type="button" class="rei-txt-act-btn" data-act="upload">上传本地封面</button>
                        <button type="button" class="rei-txt-act-btn" data-act="match">联网匹配封面</button>
                        <button type="button" class="rei-txt-act-btn danger" data-act="remove">移除书籍</button>
                    </div>
                    <button type="button" class="rei-txt-act-cancel" id="rei-txt-act-cancel">取消</button>
                </div>
            </div>
        `;
        d.body.appendChild(txtDlg);
        txtDlg.addEventListener('click', e => {
            if (e.target === txtDlg) { const r = txtDlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) txtDlg.close(); }
        });

        const actMask = txtDlg.querySelector('#rei-txt-act-mask');
        const closeActionSheet = () => { actMask.classList.remove('open'); actionTargetBook = null; };
        const openActionSheet = book => {
            actionTargetBook = book;
            txtDlg.querySelector('#rei-txt-act-ttl').textContent = `《${extractBookMeta(book.title).title}》`;
            actMask.classList.add('open');
        };
        actMask.addEventListener('click', e => { if (e.target === actMask) closeActionSheet(); });
        txtDlg.querySelector('#rei-txt-act-cancel').addEventListener('click', closeActionSheet);
        actMask.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', async () => {
            const book = actionTargetBook;
            const act = btn.dataset.act;
            closeActionSheet();
            if (!book) return;
            if (act === 'tag') {
                const tagOpts = [
                    ...shelfTags.map(t => ({
                        label: (book.shelfTag === t ? '✓ ' : '') + t,
                        onClick: async () => {
                            book.shelfTag = (book.shelfTag === t) ? '' : t;
                            await dbPut('txt_books', txtBooks);
                            renderTxtHub();
                        }
                    })),
                    {
                        label: '+ 新建并归入分类',
                        onClick: async () => {
                            const name = (w.prompt('输入新分类标签名称：', '') || '').trim();
                            if (!name) return;
                            if (!shelfTags.includes(name)) { shelfTags.push(name); saveShelfTags(); }
                            book.shelfTag = name;
                            await dbPut('txt_books', txtBooks);
                            renderTxtHub();
                        }
                    }
                ];
                if (book.shelfTag) {
                    tagOpts.push({
                        label: '移出当前分类',
                        danger: true,
                        onClick: async () => { delete book.shelfTag; await dbPut('txt_books', txtBooks); renderTxtHub(); }
                    });
                }
                openHubMenu(`《${extractBookMeta(book.title).title}》分类`, tagOpts);
                return;
            }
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
            hubSwipeIgnore = !!e.target.closest('input, .rei-txt-act-mask');
        }, { passive: true });
        txtDlg.addEventListener('touchend', e => {
            if (hubSwipeIgnore || !e.changedTouches?.[0]) return;
            const dx = e.changedTouches[0].clientX - hubSwipeX, dy = e.changedTouches[0].clientY - hubSwipeY;
            if (dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.45) txtDlg.close();
        }, { passive: true });

        const txtVp = txtReader.querySelector('#rk-txt-vp');
        const txtTextEl = txtReader.querySelector('#rk-txt-text');
        const txtTitleEl = txtReader.querySelector('#rk-txt-title');
        const txtWordsEl = txtReader.querySelector('#rk-txt-words');
        const txtProgEl = txtReader.querySelector('#rk-txt-prog');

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
            wrap.className = 'rk-txt-ch-block';
            wrap.dataset.ch = String(idx);
            const h3 = d.createElement('h3'); h3.className = 'rk-txt-ch-title'; h3.textContent = ch.title; wrap.appendChild(h3);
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
            const blk = txtTextEl.querySelector(`.rk-txt-ch-block[data-ch="${curIdx}"]`);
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
                const h3 = d.createElement('h3'); h3.className = 'rk-txt-ch-title'; h3.textContent = ch.title; frag.appendChild(h3);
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
                    txtTextEl.style.removeProperty('--rei-col-w'); txtVp.scrollLeft = 0;
                    const ms = Math.max(0, txtVp.scrollHeight - txtVp.clientHeight);
                    const pct = ms > 2 ? Math.min(100, Math.max(0, Math.round((txtVp.scrollTop / ms) * 100))) : 100;
                    txtWordsEl.textContent = settings.showPercent ? `${pct}%` : ''; txtProgEl.textContent = '';
                } else {
                    txtTextEl.style.setProperty('--rei-col-w', `${cw}px`);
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
            const blocks = [...txtTextEl.querySelectorAll('.rk-txt-ch-block')];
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
            const offsetPx = txtPage * (cw + 40), layer = d.createElement('div'); layer.className = 'rei-turn-layer';
            const leaf = d.createElement('div'); leaf.className = 'rei-paper-leaf';
            const clone = txtReader.cloneNode(true); clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
            clone.style.position = 'absolute'; clone.style.inset = '0'; clone.style.zIndex = '1';
            const cText = clone.querySelector('.rk-txt-text');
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
                const mask = d.createElement('div'); mask.className = 'rei-curl-mask'; before.leaf.before(mask); mask.append(before.leaf);
                const fold = d.createElement('div'); fold.className = 'rei-curl-fold';
                fold.innerHTML = '<div class="rei-curl-back-shadow"></div><div class="rei-curl-flap"></div><div class="rei-curl-shadow"></div>';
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
                    const blk = txtTextEl.querySelector(`.rk-txt-ch-block[data-ch="${book.curChapter || 0}"]`);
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
        function jumpToQuoteSource(item, srcTab) {
            if (!item) return;
            const snippet = String(item.text || '').trim().replace(/\s+/g, ' ').slice(0, 22);
            if (srcTab === 'ai') {
                if (txtDlg.open) txtDlg.close();
                if (txtReader.classList.contains('open')) closeTxtReader(false);
                S.shelf?.close?.();
                const list = S.reader?.messages?.() || [];
                let targetMes = null;
                if (item.mesId !== undefined && item.mesId !== null && item.mesId !== '') {
                    targetMes = list.find(m => String(m.getAttribute('mesid') || '') === String(item.mesId));
                }
                if (!targetMes && snippet) {
                    targetMes = list.find(m => (m.querySelector('.mes_text')?.textContent || '').replace(/\s+/g, ' ').includes(snippet));
                }
                if (targetMes && S.reader?.selectMessage) {
                    S.reader.selectMessage(targetMes, false);
                    w.setTimeout(() => {
                        const paras = [...targetMes.querySelectorAll('.mes_text p, .mes_text div, .mes_text')];
                        const hit = snippet ? paras.find(p => (p.textContent || '').replace(/\s+/g, ' ').includes(snippet)) : null;
                        const el = hit || targetMes;
                        try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
                        if (hit) {
                            const prevBg = hit.style.background;
                            hit.style.transition = 'background 0.25s ease';
                            hit.style.background = 'rgba(250, 204, 21, 0.28)';
                            w.setTimeout(() => { hit.style.background = prevBg || ''; }, 2200);
                        }
                    }, 180);
                } else {
                    showToast('未在当前对话找到该引用');
                }
                return;
            }
            const bk = txtBooks.find(b => b.id === item.bookId) || txtBooks.find(b => extractBookMeta(b.title).title === extractBookMeta(item.bookTitle || '').title);
            if (!bk) return showToast('未找到对应书籍');
            let targetCh = -1;
            const metaStr = String(item.meta || '').trim();
            if (metaStr) {
                targetCh = bk.chapters.findIndex(c => String(c.title || '').trim() === metaStr);
                if (targetCh < 0) targetCh = bk.chapters.findIndex(c => String(c.title || '').includes(metaStr) || metaStr.includes(String(c.title || '')));
            }
            if (targetCh < 0 && snippet) {
                targetCh = bk.chapters.findIndex(c => (c.text || '').replace(/\s+/g, ' ').includes(snippet));
            }
            if (targetCh < 0) targetCh = bk.curChapter || 0;
            bk.curChapter = targetCh;
            bk.curScrollTop = 0;
            bk.curPage = 0;
            openTxtBook(bk);
            w.setTimeout(() => {
                if (!snippet) return;
                const blocks = [...txtTextEl.querySelectorAll('.rk-txt-ch-block')];
                const blk = blocks.find(b => Number(b.dataset.ch) === targetCh) || txtTextEl;
                const paras = [...blk.querySelectorAll('p')];
                const hit = paras.find(p => (p.textContent || '').replace(/\s+/g, ' ').includes(snippet));
                if (hit) {
                    if (settings.flipMode === 'scroll') {
                        const top = Math.max(0, hit.offsetTop - Math.round(txtVp.clientHeight * 0.25));
                        txtVp.scrollTo({ top, behavior: 'smooth' });
                    } else {
                        const vpW = txtVp.clientWidth || 1;
                        const targetPage = Math.max(0, Math.floor(hit.offsetLeft / vpW));
                        txtPage = targetPage;
                        txtTextEl.style.transform = `translate3d(-${txtPage * vpW}px, 0, 0)`;
                    }
                    const prevBg = hit.style.background;
                    hit.style.transition = 'background 0.25s ease';
                    hit.style.background = 'rgba(250, 204, 21, 0.26)';
                    w.setTimeout(() => { hit.style.background = prevBg || ''; }, 2400);
                }
            }, 160);
        }

        const qDetailMask = d.createElement('div');
        qDetailMask.style.cssText = 'position:fixed;inset:0;z-index:10090;background:rgba(0,0,0,0.34);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
        qDetailMask.innerHTML = `
            <div style="width:min(100%,390px);max-height:78dvh;background:#fff;color:#111;border-radius:18px;padding:18px;box-shadow:0 18px 48px rgba(0,0,0,0.18);display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                    <span id="rei-qd-meta" style="font-size:12px;color:#8e8e93;font-weight:500;"></span>
                    <button type="button" id="rei-qd-close" style="border:0;background:transparent;font-size:18px;color:#8e8e93;cursor:pointer;padding:2px 6px;">×</button>
                </div>
                <div id="rei-qd-text" style="font-size:14.5px;line-height:1.75;color:#18181b;overflow-y:auto;max-height:46dvh;white-space:pre-wrap;word-break:break-word;"></div>
                <div id="rei-qd-note" style="display:none;padding:9px 11px;border-radius:10px;background:#f4f4f5;font-size:12.5px;color:#52525b;line-height:1.55;"></div>
                <div style="display:flex;gap:8px;margin-top:4px;">
                    <button type="button" id="rei-qd-copy" style="flex:1;height:38px;border-radius:10px;border:1px solid #e4e4e7;background:#fff;color:#111;font-size:13.5px;font-weight:600;cursor:pointer;">复制摘抄</button>
                    <button type="button" id="rei-qd-jump" style="flex:1;height:38px;border-radius:10px;border:0;background:#111;color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;">跳转原文</button>
                </div>
            </div>
        `;
        txtDlg.appendChild(qDetailMask);
        let activeQuoteItem = null;
        const closeQuoteDetail = () => { qDetailMask.style.display = 'none'; activeQuoteItem = null; };
        qDetailMask.addEventListener('click', e => { if (e.target === qDetailMask) closeQuoteDetail(); });
        qDetailMask.querySelector('#rei-qd-close').addEventListener('click', closeQuoteDetail);
        qDetailMask.querySelector('#rei-qd-copy').addEventListener('click', () => {
            if (!activeQuoteItem) return;
            const txt = activeQuoteItem.text || '';
            navigator.clipboard?.writeText?.(txt).then(() => showToast('已复制摘抄')).catch(() => showToast('复制失败'));
        });
        qDetailMask.querySelector('#rei-qd-jump').addEventListener('click', () => {
            const it = activeQuoteItem;
            closeQuoteDetail();
            if (it) jumpToQuoteSource(it, quoteSrcTab);
        });
        function openQuoteDetail(item, metaLabel) {
            activeQuoteItem = item;
            qDetailMask.querySelector('#rei-qd-meta').textContent = metaLabel || '';
            qDetailMask.querySelector('#rei-qd-text').textContent = item.text || '';
            const nEl = qDetailMask.querySelector('#rei-qd-note');
            if (item.note) { nEl.style.display = 'block'; nEl.textContent = item.note; }
            else { nEl.style.display = 'none'; }
            qDetailMask.style.display = 'flex';
        }

        const hubMenuMask = d.createElement('div');
        hubMenuMask.className = 'rei-txt-act-mask';
        hubMenuMask.innerHTML = `
            <div class="rei-txt-act-box">
                <div class="rei-txt-act-group" id="rei-hub-menu-grp"></div>
                <button type="button" class="rei-txt-act-cancel" id="rei-hub-menu-cancel">取消</button>
            </div>
        `;
        txtDlg.appendChild(hubMenuMask);
        hubMenuMask.addEventListener('click', e => { if (e.target === hubMenuMask) hubMenuMask.classList.remove('open'); });
        hubMenuMask.querySelector('#rei-hub-menu-cancel').addEventListener('click', () => hubMenuMask.classList.remove('open'));
        function openHubMenu(title, items) {
            const grp = hubMenuMask.querySelector('#rei-hub-menu-grp');
            grp.innerHTML = `<div class="rei-txt-act-ttl">${title}</div>`;
            items.forEach(it => {
                const b = d.createElement('button');
                b.type = 'button';
                b.className = 'rei-txt-act-btn' + (it.danger ? ' danger' : '');
                b.textContent = it.label;
                b.addEventListener('click', () => { hubMenuMask.classList.remove('open'); it.onClick?.(); });
                grp.appendChild(b);
            });
            hubMenuMask.classList.add('open');
        }
        function closeTxtReader(goLatestChat = false) {
            clearTimeout(txtScrollSaveTimer);
            saveCurrentTxtScroll();
            cancelTxtTurn(); txtReader.classList.remove('open'); activeTxtBook = null; genNotice.classList.remove('show');
            S.emit('txt:change');
            if (goLatestChat) { const list = S.reader?.messages?.() || []; if (list.length) S.reader.selectMessage(list[list.length - 1], false); }
        }
        txtReader.querySelector('#rk-txt-back-chat').addEventListener('click', e => { e.stopPropagation(); closeTxtReader(false); });
        txtTitleEl.addEventListener('click', e => { e.stopPropagation(); openTxtHub(); });
        genNotice.addEventListener('click', e => { if (e.target.closest('.rk-gen-close')) { genNotice.classList.remove('show'); return; } closeTxtReader(true); });

        function renderBookRow(book) {
            const totalCh = Math.max(1, book.chapters.length), curCh = (book.curChapter || 0) + 1;
            const pct = Math.min(100, Math.round((curCh / totalCh) * 100));
            const { title, author } = extractBookMeta(book.title);
            const chars = Array.isArray(book.chars) ? book.chars : extractProtagonists(book.chapters);
            const desc = typeof book.desc === 'string' ? book.desc : extractSynopsis(book.chapters);

            const row = d.createElement('div');
            row.className = 'rei-txt-row';
            const ic = d.createElement('div'); ic.className = 'rei-txt-icon';
            const covImg = d.createElement('img');
            covImg.className = book.cover ? 'rei-cov-img' : 'rei-cov-img is-def';
            covImg.src = book.cover || DEFAULT_COVER;
            covImg.alt = '';
            ic.appendChild(covImg);

            const info = d.createElement('div'); info.className = 'rei-txt-info';
            const st = d.createElement('strong'); st.textContent = title; info.appendChild(st);
            if (author) { const au = d.createElement('div'); au.className = 'rei-txt-author'; au.textContent = author; info.appendChild(au); }
            if (chars.length) {
                const chWrap = d.createElement('div'); chWrap.className = 'rei-txt-chars';
                chars.forEach(c => { const p = d.createElement('span'); p.className = 'rei-txt-char-pill'; p.textContent = c; chWrap.appendChild(p); });
                info.appendChild(chWrap);
            }
            if (desc) {
                const ds = d.createElement('div'); ds.className = 'rei-txt-desc'; ds.textContent = desc; info.appendChild(ds);
            }
            const bar = d.createElement('div'); bar.className = 'rei-txt-bar'; bar.innerHTML = `<i style="width:${Math.max(4, pct)}%"></i>`;
            const fmtLabel = book.format === 'epub' ? 'EPUB' : 'TXT';
            const sp = d.createElement('span'); sp.textContent = `${pct}% · ${fmtLabel} · 第 ${curCh} / ${totalCh} 章${book.totalChars ? ' · ' + fmtWords(book.totalChars) : ''}`;
            info.append(bar, sp);

            const del = d.createElement('button'); del.type = 'button'; del.className = 'rei-txt-del'; del.innerHTML = ICONS.more;
            del.addEventListener('click', e => {
                e.stopPropagation();
                openActionSheet(book);
            });
            row.append(ic, info, del);
            row.addEventListener('click', () => openTxtBook(book));
            return row;
        }

        function renderTxtHub() {
            const titleEl = txtDlg.querySelector('#rei-txt-hub-title');
            const box = txtDlg.querySelector('#rei-txt-list');
            const miniPill = txtDlg.querySelector('#rei-txt-mini');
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
                const mCov = txtDlg.querySelector('#rei-txt-mini-cov');
                mCov.innerHTML = `<img class="${curReading.cover ? 'rei-cov-img' : 'rei-cov-img is-def'}" src="${curReading.cover || DEFAULT_COVER}" alt="">`;
                txtDlg.querySelector('#rei-txt-mini-t').textContent = title;
                txtDlg.querySelector('#rei-txt-mini-s').textContent = `继续阅读 · ${pct}%`;
                miniPill.onclick = () => openTxtBook(curReading);
            } else {
                miniPill.style.display = 'none';
            }

            const resolveQuoteBook = item => {
                const bk = quoteSrcTab === 'txt' ? txtBooks.find(b => b.id === item.bookId) : null;
                const { title, author } = extractBookMeta(bk?.title || item.bookTitle || (quoteSrcTab === 'ai' ? 'SillyTavern' : 'Book'));
                let covUrl = bk?.cover || item.cover || '';
                if (!covUrl && quoteSrcTab === 'ai') {
                    const ctx = S.getCtx?.();
                    const chars = ctx?.characters || [];
                    const hit = chars.find(c => c && (c.name === item.bookTitle || c.data?.name === item.bookTitle)) || chars[ctx?.characterId];
                    if (hit?.avatar) covUrl = `/characters/${encodeURIComponent(hit.avatar)}`;
                }
                const groupKey = bk?.id || title || 'Book';
                return { bk, title, author, covUrl, groupKey };
            };

            if (hubTab === 'quotes') {
                titleEl.textContent = 'Quotes';
                const srcBar = d.createElement('div');
                srcBar.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;';
                [['txt', '阅读'], ['ai', 'SillyTavern']].forEach(([k, lb]) => {
                    const b = d.createElement('button'); b.type = 'button';
                    const act = quoteSrcTab === k;
                    b.style.cssText = `padding:5px 12px;border-radius:999px;font-size:12px;cursor:pointer;background:transparent;border:1px solid ${act ? '#111' : 'rgba(0,0,0,0.1)'};color:${act ? '#111' : '#8e8e93'};font-weight:${act ? '600' : '400'};`;
                    b.textContent = lb;
                    b.addEventListener('click', () => { quoteSrcTab = k; quoteGroupKey = ''; renderTxtHub(); });
                    srcBar.appendChild(b);
                });
                box.appendChild(srcBar);

                let list = S.quotes ? S.quotes.list(quoteSrcTab) : txtQuotes.slice();
                if (q) list = list.filter(x => x.text.toLowerCase().includes(q) || (x.bookTitle || '').toLowerCase().includes(q));
                if (!list.length) {
                    const tip = d.createElement('p'); tip.style.cssText = 'text-align:center;color:#8e8e93;padding:36px 0;font-size:13px;';
                    tip.textContent = quoteSrcTab === 'ai' ? '长按 SillyTavern 正文可添加摘抄' : '长按阅读正文可添加摘抄';
                    box.appendChild(tip);
                    return;
                }

                if (quoteGroupByBook && !quoteGroupKey && !q) {
                    const groups = new Map();
                    list.forEach(item => {
                        const info = resolveQuoteBook(item);
                        if (!groups.has(info.groupKey)) groups.set(info.groupKey, { ...info, count: 0 });
                        groups.get(info.groupKey).count++;
                    });
                    const wrap = d.createElement('div');
                    wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
                    groups.forEach(g => {
                        const row = d.createElement('div');
                        row.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid rgba(0,0,0,0.06);border-radius:12px;background:#fff;cursor:pointer;';
                        row.innerHTML = `
                            <div style="width:36px;height:48px;border-radius:6px;overflow:hidden;background:#f2f2f7;flex-shrink:0;">
                                ${g.covUrl ? `<img src="${g.covUrl}" style="width:100%;height:100%;object-fit:cover;display:block;" alt="">` : ''}
                            </div>
                            <div style="flex:1;min-width:0;">
                                <div style="font-size:14.5px;font-weight:600;color:#111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${g.title}</div>
                                <div style="font-size:12px;color:#8e8e93;margin-top:2px;">${g.count} 条摘抄</div>
                            </div>
                            <span style="color:#a1a1aa;">${HI.chev}</span>
                        `;
                        row.addEventListener('click', () => { quoteGroupKey = g.groupKey; renderTxtHub(); });
                        wrap.appendChild(row);
                    });
                    box.appendChild(wrap);
                    return;
                }

                if (quoteGroupByBook && quoteGroupKey) {
                    const filtered = list.filter(x => resolveQuoteBook(x).groupKey === quoteGroupKey);
                    const gTitle = filtered[0] ? resolveQuoteBook(filtered[0]).title : '返回';
                    const backRow = d.createElement('div');
                    backRow.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:10px;cursor:pointer;font-size:13px;font-weight:600;color:#111;';
                    backRow.innerHTML = `<span style="display:inline-flex;transform:rotate(180deg);">${HI.chev}</span><span>${gTitle}</span>`;
                    backRow.addEventListener('click', () => { quoteGroupKey = ''; renderTxtHub(); });
                    box.appendChild(backRow);
                    list = filtered;
                }

                const exportQuotesList = items => {
                    if (!items.length) return showToast('请先选择要导出的摘抄');
                    const lines = items.map(it => {
                        const info = resolveQuoteBook(it);
                        const head = [info.title, it.meta || info.author].filter(Boolean).join(' · ');
                        return `“${(it.text || '').trim()}”` + (it.note ? `\n想法：${it.note}` : '') + (head ? `\n—— ${head}` : '');
                    });
                    const content = lines.join('\n\n---\n\n');
                    navigator.clipboard?.writeText?.(content).catch(() => {});
                    try {
                        const blob = new w.Blob([content], { type: 'text/plain;charset=utf-8' });
                        const url = w.URL.createObjectURL(blob);
                        const a = d.createElement('a');
                        a.href = url;
                        a.download = `Rei-摘抄-${new Date().toISOString().slice(0, 10)}.txt`;
                        d.body.appendChild(a);
                        a.click();
                        a.remove();
                        w.setTimeout(() => w.URL.revokeObjectURL(url), 1500);
                    } catch {}
                    showToast(`已导出 ${items.length} 条摘抄（并已复制）`);
                    quoteExportMode = false;
                    quoteSelectedIds.clear();
                    renderTxtHub();
                };

                if (quoteExportMode) {
                    const expBar = d.createElement('div');
                    expBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;margin-bottom:10px;border-radius:12px;border:1px solid rgba(0,0,0,0.1);background:#fff;font-size:12px;';
                    const allSelected = list.length > 0 && list.every(x => quoteSelectedIds.has(x.id));
                    expBar.innerHTML = `
                        <div style="display:flex;align-items:center;gap:8px;">
                            <button type="button" data-q-selall style="padding:4px 10px;border-radius:999px;border:1px solid rgba(0,0,0,0.12);background:#fff;color:#111;font-size:12px;cursor:pointer;">${allSelected ? '取消全选' : '全选'}</button>
                            <span style="color:#71717a;">已选 ${quoteSelectedIds.size} 条</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <button type="button" data-q-expgo style="padding:4px 12px;border-radius:999px;border:0;background:#111;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">一键导出</button>
                            <button type="button" data-q-expcancel style="padding:4px 8px;border-radius:999px;border:1px solid rgba(0,0,0,0.1);background:#fff;color:#71717a;font-size:12px;cursor:pointer;">取消</button>
                        </div>
                    `;
                    expBar.querySelector('[data-q-selall]').addEventListener('click', () => {
                        if (allSelected) list.forEach(x => quoteSelectedIds.delete(x.id));
                        else list.forEach(x => quoteSelectedIds.add(x.id));
                        renderTxtHub();
                    });
                    expBar.querySelector('[data-q-expgo]').addEventListener('click', () => {
                        exportQuotesList(list.filter(x => quoteSelectedIds.has(x.id)));
                    });
                    expBar.querySelector('[data-q-expcancel]').addEventListener('click', () => {
                        quoteExportMode = false;
                        quoteSelectedIds.clear();
                        renderTxtHub();
                    });
                    box.appendChild(expBar);
                }

                const hideBookTitleOnCard = !!(quoteGroupByBook && quoteGroupKey);
                const grid = d.createElement('div'); grid.className = 'rei-fav-grid';
                const colL = d.createElement('div'); colL.className = 'rei-fav-col';
                const colR = d.createElement('div'); colR.className = 'rei-fav-col';
                list.forEach((item, idx) => {
                    const { bk, title, author, covUrl } = resolveQuoteBook(item);
                    const metaSub = item.meta || author || (quoteSrcTab === 'ai' ? 'SillyTavern' : '阅读');
                    const checked = quoteSelectedIds.has(item.id);
                    const card = d.createElement('div'); card.className = 'rei-fav-card'; card.style.position = 'relative';
                    if (quoteExportMode && checked) card.style.borderColor = '#111';
                    card.innerHTML = `
                        ${quoteExportMode
                            ? `<span style="position:absolute;top:10px;right:10px;width:18px;height:18px;border-radius:50%;border:1.5px solid ${checked ? '#111' : '#d4d4d8'};background:${checked ? '#111' : '#fff'};color:#fff;font-size:11px;display:grid;place-items:center;">${checked ? '✓' : ''}</span>`
                            : `<button type="button" data-q-del="${item.id}" style="position:absolute;top:8px;right:8px;border:0;background:transparent;color:#a1a1aa;font-size:14px;cursor:pointer;padding:2px 4px;">×</button>`
                        }
                        <div class="rei-fav-quote-ico">“</div>
                        <div class="rei-fav-text">${item.text}</div>${item.note ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(0,0,0,0.08);font-size:11.5px;color:#6b7280;line-height:1.5;">${item.note}</div>` : ""}
                        <div class="rei-fav-foot">
                            ${hideBookTitleOnCard ? '' : `<div class="rei-fav-mini-cov">${covUrl ? `<img src="${covUrl}" alt="">` : ''}</div>`}
                            <div class="rei-fav-book">
                                ${hideBookTitleOnCard ? '' : `<div class="rei-fav-bt">${title}</div>`}
                                <div class="rei-fav-ba">${metaSub}</div>
                            </div>
                        </div>
                    `;
                    card.addEventListener('click', e => {
                        if (quoteExportMode) {
                            e.stopPropagation();
                            if (quoteSelectedIds.has(item.id)) quoteSelectedIds.delete(item.id);
                            else quoteSelectedIds.add(item.id);
                            renderTxtHub();
                            return;
                        }
                        if (e.target.closest('[data-q-del]')) { e.stopPropagation(); S.quotes?.remove?.(item.id, quoteSrcTab); renderTxtHub(); return; }
                        if (e.target.closest('.rei-fav-foot')) { e.stopPropagation(); jumpToQuoteSource(item, quoteSrcTab); return; }
                        openQuoteDetail(item, [title, metaSub].filter(Boolean).join(' · '));
                    });
                    (idx % 2 === 0 ? colL : colR).appendChild(card);
                });
                grid.append(colL, colR);
                box.appendChild(grid);
                return;
            }

            titleEl.textContent = 'Library';
            if (shelfTags.length) {
                const tagBar = d.createElement('div');
                tagBar.style.cssText = 'display:flex;gap:7px;margin-bottom:12px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px;';
                [['all', '全部'], ...shelfTags.map(t => [t, t])].forEach(([k, lb]) => {
                    const b = d.createElement('button'); b.type = 'button';
                    const act = activeShelfTag === k;
                    b.style.cssText = `padding:4px 12px;border-radius:999px;font-size:12px;cursor:pointer;flex-shrink:0;background:transparent;border:1px solid ${act ? '#111' : 'rgba(0,0,0,0.1)'};color:${act ? '#111' : '#8e8e93'};font-weight:${act ? '600' : '400'};`;
                    b.textContent = lb;
                    b.addEventListener('click', () => { activeShelfTag = k; renderTxtHub(); });
                    tagBar.appendChild(b);
                });
                box.appendChild(tagBar);
            }

            if (!txtBooks.length) {
                const tip = d.createElement('p'); tip.style.cssText = 'text-align:center;color:#8e8e93;padding:36px 0;';
                tip.textContent = 'No books yet'; box.appendChild(tip); return;
            }

            let visibleBooks = txtBooks;
            if (activeShelfTag !== 'all') {
                visibleBooks = txtBooks.filter(b => b.shelfTag === activeShelfTag);
            }
            if (q) {
                const filtered = visibleBooks.filter(b => extractBookMeta(b.title).title.toLowerCase().includes(q));
                filtered.forEach(book => box.appendChild(renderBookRow(book)));
                return;
            }
            if (activeShelfTag !== 'all') {
                if (!visibleBooks.length) {
                    const tip = d.createElement('p'); tip.style.cssText = 'text-align:center;color:#8e8e93;padding:36px 0;font-size:13px;';
                    tip.textContent = `「${activeShelfTag}」暂无书籍，点书籍右侧 ··· 可归入此分类`;
                    box.appendChild(tip);
                    return;
                }
                visibleBooks.forEach(book => box.appendChild(renderBookRow(book)));
                return;
            }

            if (curReading) {
                const rt = d.createElement('div'); rt.className = 'rei-txt-sec-t'; rt.textContent = 'Reading';
                box.append(rt, renderBookRow(curReading));
            }

            const restBooks = curReading ? txtBooks.filter(b => b.id !== curReading.id) : txtBooks;
            if (restBooks.length) {
                const bt = d.createElement('div'); bt.className = 'rei-txt-sec-t'; bt.textContent = 'Books';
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
        txtDlg.querySelector('#rei-txt-search-toggle').addEventListener('click', () => {
            const box = txtDlg.querySelector('#rei-txt-search-box');
            const inp = txtDlg.querySelector('#rei-txt-search-inp');
            const opened = box.classList.toggle('open');
            if (opened) inp.focus();
            else if (hubSearchQuery) { hubSearchQuery = ''; inp.value = ''; renderTxtHub(); }
        });
        txtDlg.querySelector('#rei-txt-search-inp').addEventListener('input', e => { hubSearchQuery = e.target.value; renderTxtHub(); });
        txtDlg.querySelector('#rei-txt-hub-more').addEventListener('click', () => {
            if (hubTab === 'quotes') {
                openHubMenu('摘抄设置', [
                    {
                        label: quoteGroupByBook ? '✓ 按书籍/角色分组（点击关闭）' : '按书籍/角色分组',
                        onClick: () => {
                            quoteGroupByBook = !quoteGroupByBook;
                            quoteGroupKey = '';
                            saveQuoteGroupCfg();
                            renderTxtHub();
                        }
                    },
                    {
                        label: quoteExportMode ? '退出导出勾选' : '选择并一键导出摘抄',
                        onClick: () => {
                            quoteExportMode = !quoteExportMode;
                            if (!quoteExportMode) quoteSelectedIds.clear();
                            if (quoteGroupByBook && !quoteGroupKey) {
                                quoteGroupByBook = false;
                                saveQuoteGroupCfg();
                            }
                            renderTxtHub();
                        }
                    },
                    {
                        label: '手动添加摘抄',
                        onClick: () => {
                            const txt = w.prompt('输入摘抄内容：', '');
                            if (!txt?.trim()) return;
                            const bk = activeTxtBook || txtBooks[0];
                            if (S.quotes?.add) S.quotes.add({ text: txt.trim(), source: quoteSrcTab, title: bk?.title || '', bookId: bk?.id || '' });
                            else { txtQuotes.unshift({ id: `q_${Date.now()}`, text: txt.trim(), bookId: bk?.id || '', bookTitle: bk?.title || 'Book' }); saveQuotes(); }
                            renderTxtHub();
                        }
                    }
                ]);
                return;
            }
            const libItems = [
                { label: '导入 TXT / EPUB 书籍', onClick: () => txtFileInput.click() },
                {
                    label: '新建分类标签',
                    onClick: () => {
                        const name = (w.prompt('输入新分类标签名称（如：言情 / 待看）：', '') || '').trim();
                        if (!name) return;
                        if (!shelfTags.includes(name)) {
                            shelfTags.push(name);
                            saveShelfTags();
                        }
                        activeShelfTag = name;
                        renderTxtHub();
                    }
                }
            ];
            if (activeShelfTag !== 'all') {
                libItems.push({
                    label: `删除当前分类「${activeShelfTag}」`,
                    danger: true,
                    onClick: async () => {
                        const target = activeShelfTag;
                        shelfTags = shelfTags.filter(t => t !== target);
                        saveShelfTags();
                        txtBooks.forEach(b => { if (b.shelfTag === target) delete b.shelfTag; });
                        await dbPut('txt_books', txtBooks);
                        activeShelfTag = 'all';
                        renderTxtHub();
                    }
                });
            }
            openHubMenu('书架管理', libItems);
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
            if (e.target.closest(INTERACTIVE) || e.target.closest('.rk-txt-head')) return;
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
            if (!activeTxtBook || performance.now() < suppressTapUntil || Date.now() - (S.quotes?.lastTriggerAt?.() || 0) < 420 || e.target.closest(INTERACTIVE) || e.target.closest('.rk-txt-head, .rei-marked, .rei-mark-pin') || w.getSelection?.()?.toString()) return;
            const rect = txtReader.getBoundingClientRect(), rx = (e.clientX - rect.left) / rect.width;
            if (settings.flipMode === 'scroll') { if (rx >= 0.20 && rx <= 0.80) S.hud?.open?.(); }
            else { if (rx < 0.32) turnTxt(-1); else if (rx > 0.68) turnTxt(1); else S.hud?.open?.(); }
        }, sigOpt);
        w.addEventListener('resize', () => { if (activeTxtBook) { cancelTxtTurn(); layoutTxt(); } }, { passive: true, signal: ac.signal });


        const txtSearchStyle = d.createElement('style');
        txtSearchStyle.id = 'rei-txt-search-css';
        txtSearchStyle.textContent = `
            #rei-txt-search-mask {
                position: fixed; inset: 0; z-index: 10095;
                background: rgba(0,0,0,0.28); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
                display: none; align-items: flex-end; justify-content: center;
            }
            #rei-txt-search-mask.open { display: flex; }
            #rei-txt-search-sheet {
                width: min(100%, 560px); height: 86dvh; max-height: 86dvh;
                background: #ffffff; color: #111111;
                border-radius: 22px 22px 0 0;
                border-top: 1px solid rgba(0,0,0,0.08);
                display: flex; flex-direction: column; overflow: hidden;
                box-shadow: 0 -8px 32px rgba(0,0,0,0.12);
                padding-bottom: env(safe-area-inset-bottom, 0px);
                box-sizing: border-box;
            }
            .rei-ts-handle {
                width: 36px; height: 4px; border-radius: 999px;
                background: rgba(0,0,0,0.22); margin: 10px auto 12px; flex: 0 0 auto;
            }
            .rei-ts-bar-wrap {
                padding: 0 16px 10px; flex: 0 0 auto;
            }
            .rei-ts-bar {
                display: flex; align-items: center; gap: 8px;
                background: #ffffff; border: 1px solid rgba(0,0,0,0.14);
                border-radius: 999px; padding: 8px 14px;
            }
            .rei-ts-bar svg { width: 16px; height: 16px; stroke: rgba(0,0,0,0.48); fill: none; stroke-width: 1.8; flex: 0 0 auto; }
            .rei-ts-input {
                flex: 1; min-width: 0; border: none; outline: none; background: transparent;
                font-size: 15px; color: #111111; padding: 0; line-height: 1.3;
                -webkit-appearance: none;
            }
            .rei-ts-input::placeholder { color: rgba(0,0,0,0.38); }
            .rei-ts-clear {
                border: none; background: transparent; color: rgba(0,0,0,0.45);
                font-size: 17px; line-height: 1; padding: 2px 4px; cursor: pointer; display: none;
            }
            .rei-ts-clear.show { display: inline-flex; align-items: center; justify-content: center; }
            .rei-ts-meta {
                padding: 0 20px 8px; font-size: 12px; color: rgba(0,0,0,0.45); flex: 0 0 auto;
            }
            .rei-ts-list {
                flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
                padding: 0 20px 24px;
            }
            .rei-ts-item {
                padding: 14px 0; border-bottom: 1px solid rgba(0,0,0,0.08);
                cursor: pointer; display: block; width: 100%; text-align: left;
                background: transparent; border-left: none; border-right: none; border-top: none;
            }
            .rei-ts-item:active { opacity: 0.6; }
            .rei-ts-ch {
                font-size: 16px; font-weight: 700; color: #111111;
                margin-bottom: 6px; line-height: 1.35;
            }
            .rei-ts-snip {
                font-size: 14.5px; line-height: 1.7; color: #2c2c2e;
                word-break: break-word;
            }
            .rei-ts-hit {
                color: #d93025; font-weight: 600; background: transparent;
            }
            .rei-ts-empty {
                text-align: center; padding: 48px 16px; font-size: 14px; color: rgba(0,0,0,0.42);
            }
            .rei-ts-more {
                display: block; width: 100%; margin: 14px 0 4px; padding: 10px 14px;
                border-radius: 12px; border: 1px solid rgba(0,0,0,0.12);
                background: #ffffff; color: #111111; font-size: 13.5px; font-weight: 500;
                cursor: pointer; text-align: center;
            }
        `;
        d.head.appendChild(txtSearchStyle);

        const txtSearchMask = d.createElement('div');
        txtSearchMask.id = 'rei-txt-search-mask';
        txtSearchMask.innerHTML = `
            <div id="rei-txt-search-sheet" role="dialog" aria-label="全文搜索">
                <div class="rei-ts-handle"></div>
                <div class="rei-ts-bar-wrap">
                    <div class="rei-ts-bar">
                        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/></svg>
                        <input type="search" id="rei-ts-input" class="rei-ts-input" placeholder="搜索全书内容..." autocomplete="off">
                        <button type="button" id="rei-ts-clear" class="rei-ts-clear" aria-label="清空">×</button>
                    </div>
                </div>
                <div id="rei-ts-meta" class="rei-ts-meta"></div>
                <div id="rei-ts-list" class="rei-ts-list"></div>
            </div>
        `;
        d.body.appendChild(txtSearchMask);

        const tsInput = txtSearchMask.querySelector('#rei-ts-input');
        const tsClear = txtSearchMask.querySelector('#rei-ts-clear');
        const tsMeta = txtSearchMask.querySelector('#rei-ts-meta');
        const tsList = txtSearchMask.querySelector('#rei-ts-list');
        let tsMatches = [];
        let tsShownCount = 0;
        let tsQuery = '';
        let tsTimer = null;

        function escHtmlTs(s) {
            return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        function buildHighlightedSnippet(para, q) {
            const low = para.toLowerCase();
            const qLow = q.toLowerCase();
            const pos = low.indexOf(qLow);
            let start = 0, end = para.length;
            if (para.length > 220 && pos >= 0) {
                start = Math.max(0, pos - 75);
                end = Math.min(para.length, pos + q.length + 135);
            }
            const slice = (start > 0 ? '…' : '') + para.slice(start, end) + (end < para.length ? '…' : '');
            const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
            let out = '', last = 0, m;
            while ((m = re.exec(slice)) !== null) {
                out += escHtmlTs(slice.slice(last, m.index)) + '<span class="rei-ts-hit">' + escHtmlTs(m[0]) + '</span>';
                last = m.index + m[0].length;
                if (m.index === re.lastIndex) re.lastIndex++;
            }
            out += escHtmlTs(slice.slice(last));
            return out;
        }
        function renderTsBatch(reset = false) {
            if (reset) { tsList.replaceChildren(); tsShownCount = 0; }
            const oldMore = tsList.querySelector('.rei-ts-more');
            if (oldMore) oldMore.remove();
            if (!tsQuery) {
                tsMeta.textContent = '';
                tsList.innerHTML = '<div class="rei-ts-empty">输入关键词搜索全书章节</div>';
                return;
            }
            if (!tsMatches.length) {
                tsMeta.textContent = '共 0 处匹配';
                tsList.innerHTML = '<div class="rei-ts-empty">没有找到相关内容</div>';
                return;
            }
            tsMeta.textContent = `共找到 ${tsMatches.length} 处`;
            const frag = d.createDocumentFragment();
            const nextEnd = Math.min(tsMatches.length, tsShownCount + 120);
            for (let i = tsShownCount; i < nextEnd; i++) {
                const it = tsMatches[i];
                const btn = d.createElement('button');
                btn.type = 'button';
                btn.className = 'rei-ts-item';
                btn.dataset.chIdx = String(it.chIdx);
                btn.dataset.paraIdx = String(it.paraIdx);
                btn.innerHTML = `<div class="rei-ts-ch">${escHtmlTs(it.chTitle)}</div><div class="rei-ts-snip">${buildHighlightedSnippet(it.text, tsQuery)}</div>`;
                frag.appendChild(btn);
            }
            tsShownCount = nextEnd;
            if (tsShownCount < tsMatches.length) {
                const more = d.createElement('button');
                more.type = 'button';
                more.className = 'rei-ts-more';
                more.textContent = `加载更多（剩余 ${tsMatches.length - tsShownCount} 处）`;
                more.addEventListener('click', () => renderTsBatch(false));
                frag.appendChild(more);
            }
            tsList.appendChild(frag);
        }
        function runTxtSearch(rawQ) {
            tsQuery = String(rawQ || '').trim();
            tsClear.classList.toggle('show', !!tsQuery);
            tsMatches = [];
            if (!tsQuery || !activeTxtBook) { renderTsBatch(true); return; }
            const qLow = tsQuery.toLowerCase();
            const chs = activeTxtBook.chapters || [];
            for (let ci = 0; ci < chs.length; ci++) {
                const ch = chs[ci];
                const chTitle = ch.title || `第${ci + 1}章`;
                const lines = String(ch.text || '').split(/\n+/);
                let pi = 0;
                for (let li = 0; li < lines.length; li++) {
                    const s = lines[li].trim();
                    if (!s) continue;
                    if (s.toLowerCase().includes(qLow)) {
                        tsMatches.push({ chIdx: ci, paraIdx: pi, chTitle, text: s });
                    }
                    pi++;
                }
            }
            renderTsBatch(true);
        }
        function closeTxtSearch() {
            txtSearchMask.classList.remove('open');
            try { tsInput.blur(); } catch {}
        }
        function openTxtSearch() {
            if (!activeTxtBook) return;
            txtSearchMask.classList.add('open');
            if (tsInput.value.trim()) runTxtSearch(tsInput.value);
            else renderTsBatch(true);
            w.setTimeout(() => { try { tsInput.focus(); } catch {} }, 60);
        }
        function jumpToSearchHit(chIdx, paraIdx) {
            if (!activeTxtBook) return;
            closeTxtSearch();
            jumpChapter(chIdx);
            w.requestAnimationFrame(() => {
                w.setTimeout(() => {
                    const blocks = [...txtTextEl.querySelectorAll('.rk-txt-ch-block')];
                    const blk = blocks.find(b => Number(b.dataset.ch) === chIdx) || txtTextEl;
                    const paras = [...blk.querySelectorAll('p')];
                    const hit = paras[paraIdx] || paras.find(p => tsQuery && (p.textContent || '').toLowerCase().includes(tsQuery.toLowerCase()));
                    if (!hit) return;
                    if (settings.flipMode === 'scroll') {
                        const top = Math.max(0, hit.offsetTop - Math.round(txtVp.clientHeight * 0.25));
                        txtVp.scrollTo({ top, behavior: 'smooth' });
                    } else {
                        const cw = getTxtColW() || txtVp.clientWidth || 1;
                        const step = cw + 40;
                        txtPage = Math.max(0, Math.min(Math.max(0, txtPages - 1), Math.floor(hit.offsetLeft / step)));
                        txtTextEl.style.transform = `translate3d(-${txtPage * step}px, 0, 0)`;
                        activeTxtBook.curPage = txtPage;
                        saveTxtProgress();
                        if (txtProgEl) txtProgEl.textContent = `${txtPage + 1}/${Math.max(1, txtPages)}`;
                    }
                    const prevBg = hit.style.background;
                    hit.style.transition = 'background 0.25s ease';
                    hit.style.background = 'rgba(217, 48, 37, 0.14)';
                    w.setTimeout(() => { hit.style.background = prevBg || ''; }, 2400);
                }, 90);
            });
        }
        txtSearchMask.addEventListener('click', e => {
            if (e.target === txtSearchMask) { closeTxtSearch(); return; }
            const item = e.target.closest('.rei-ts-item');
            if (item) {
                jumpToSearchHit(Number(item.dataset.chIdx), Number(item.dataset.paraIdx));
            }
        });
        tsInput.addEventListener('input', () => {
            clearTimeout(tsTimer);
            tsTimer = w.setTimeout(() => runTxtSearch(tsInput.value), 160);
        });
        tsInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tsTimer); runTxtSearch(tsInput.value); }
        });
        tsClear.addEventListener('click', () => {
            tsInput.value = '';
            runTxtSearch('');
            try { tsInput.focus(); } catch {}
        });

        S.txt = {
            openHub: openTxtHub, closeHub: () => { if (txtDlg.open) txtDlg.close(); },
            openBook: openTxtBook, closeReader: closeTxtReader,
            openSearch: openTxtSearch, closeSearch: closeTxtSearch,
            activeBook: () => activeTxtBook, books: () => txtBooks,
            layout: layoutTxt, turn: turnTxt, jumpChapter,
            showGenNotice: () => genNotice.classList.add('show'),
            isTurning: () => !!txtTurning
        };
        const unbindTxtQuote = S.quotes?.bindLongPress?.(txtVp, target => {
            if (!activeTxtBook || !txtReader.classList.contains('open')) return null;
            const sel = w.getSelection?.()?.toString?.()?.trim();
            const p = target?.closest?.('p, h3, .rk-txt-text');
            const raw = sel || p?.innerText?.trim() || '';
            if (!raw) return null;
            const ch = activeTxtBook.chapters[activeTxtBook.curChapter || 0];
            return { text: raw, source: 'txt', bookId: activeTxtBook.id, title: extractBookMeta(activeTxtBook.title).title, meta: ch?.title || '' };
        });
        const offQuotes = S.on('quotes:change', src => { if (txtDlg.open && hubTab === 'quotes') renderTxtHub(); if (src === 'txt' && activeTxtBook && txtReader.classList.contains('open')) S.quotes?.applyMarks?.(txtTextEl, 'txt', it => !it.bookId || it.bookId === activeTxtBook.id); });

        S.mount('txt', () => {
            unbindTxtQuote?.(); offQuotes?.();
            destroyed = true; clearTimeout(txtSaveTimer); ac.abort(); cancelTxtTurn();
            txtStyleEl?.remove(); txtSearchStyle?.remove(); txtSearchMask?.remove(); txtReader.remove(); genNotice.remove(); txtFileInput.remove(); coverFileInput.remove(); txtDlg.remove();
            delete S.txt;
        });

        dbGet('txt_books').then(saved => { if (!destroyed && Array.isArray(saved)) { txtBooks = saved; S.emit('txt:change'); } }).catch(() => {});
    });
})();
