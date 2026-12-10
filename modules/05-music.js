(() => {
    'use strict';

    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
        S.unmount('music');
        const { w, d, ICONS, dbGet, dbPut, dbDel, updateRangeFill, showToast } = S;

        const MU_CSS = `
#wr-hud.sf-mu-full { background: #fff !important; }
#wr-hud.sf-mu-full #wr-backdrop { display: none !important; }
#wr-hud.sf-mu-full #wr-bot {
    position: fixed !important; inset: 0 !important; width: 100% !important; max-width: none !important;
    height: auto !important; min-height: 0 !important; margin: 0 !important; border: 0 !important;
    border-radius: 0 !important; box-shadow: none !important; background: #fff !important; color: #111 !important;
    padding: max(0px, calc(var(--sf-sat, 0px) - 6px)) 18px calc(138px + var(--sf-sab, 0px)) !important;
    overscroll-behavior-y: contain;
}
.sf-mu-png-ico {
    display: block; flex-shrink: 0; pointer-events: none; margin: 0;
    object-fit: contain;
    filter: url(#sf-apple-red);
}
.sf-mu-png-raw {
    display: block; flex-shrink: 0; pointer-events: none; margin: 0;
    object-fit: contain;
}
.sf-mu-qmode-btn.active .sf-mu-png-raw {
    filter: url(#sf-apple-red);
}
.sf-mu-det-foot button .sf-mu-png-ico {
    position: relative; z-index: 1;
    transform: translate(1.5px, 1.5px);
}
.sf-mu-nav-btn svg, .sf-mu-lib-search svg, .sf-mu-lib-iconbtn svg, .sf-mu-plv-icons svg { stroke-width: 2.4 !important; }
.sf-mu-nav-btn.active { color: #fa233b !important; }
.sf-mu-thumb, .sf-mu-sq-cov, .sf-mu-grid2-cov, .sf-mu-fy-cov, .sf-mu-plv-cov, .sf-mu-p2-cov { border: 0 !important; }
.sf-mu-ptr { height: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; color: #8e8e93; transition: height 0.18s ease, opacity 0.18s ease; opacity: 0; }
.sf-mu-wrap { padding: 0 !important; }
.sf-mu-page-head { display: flex; align-items: center; justify-content: space-between; margin: 0 0 8px; height: 36px; min-height: 36px; }
.sf-mu-page-head .sf-mu-page-title { margin: 0 !important; line-height: 1.05 !important; }
.sf-mu-home-tabs { display: flex; align-items: center; gap: 22px; margin: 0 0 12px; border-bottom: 1px solid #f2f2f4; }
.sf-mu-home-tab { position: relative; border: 0; background: transparent; padding: 6px 0 8px; font-size: 15px; font-weight: 700; color: #9a9aa0; cursor: pointer; letter-spacing: -0.02em; }
.sf-mu-home-tab.active { color: #111; }
.sf-mu-home-tab.active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2.5px; border-radius: 99px; background: #111; }
.sf-mu-fy-head, .sf-mu-sec-head { display: flex; align-items: center; justify-content: space-between; margin: 6px 0 10px; }
.sf-mu-fy-head h3, .sf-mu-sec-head h3 { margin: 0; font-size: 20px; font-weight: 900; letter-spacing: -0.055em; color: #111; display: inline-block; transform: scaleY(0.84); transform-origin: left center; }
.sf-mu-sec-head span { font-size: 12px; font-weight: 600; color: #8e8e93; }
.sf-mu-col-scroll { display: flex; gap: 16px; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
.sf-mu-col-scroll::-webkit-scrollbar { display: none; }
.sf-mu-col-group { flex: 0 0 76%; max-width: 292px; display: flex; flex-direction: column; gap: 9px; }
.sf-mu-fy-row { display: flex; align-items: center; gap: 11px; cursor: pointer; min-width: 0; user-select: none; -webkit-user-select: none; }
.sf-mu-fy-row:active { opacity: 0.7; }
.sf-mu-fy-cov { width: 45px; height: 45px; border-radius: 6px; flex: 0 0 45px; overflow: hidden; background: #f3f4f6; display: grid; place-items: center; color: #8e8e93; }
.sf-mu-fy-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-fy-meta { flex: 1; min-width: 0; }
.sf-mu-fy-t { font-size: 13.5px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25; }
.sf-mu-fy-s { font-size: 12px; color: #8e8e93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px; line-height: 1.2; }
.sf-mu-hscroll { display: flex; gap: 13px; overflow-x: auto; scrollbar-width: none; margin: 0; padding: 2px 0 6px; }
.sf-mu-hscroll::-webkit-scrollbar { display: none; }
.sf-mu-sq-card { position: relative; flex: 0 0 142px; width: 142px; max-width: 142px; overflow: hidden; display: flex; flex-direction: column; gap: 6px; cursor: pointer; user-select: none; -webkit-user-select: none; }
.sf-mu-sq-card:active { opacity: 0.78; }
.sf-mu-sq-cov { width: 142px; height: 142px; border-radius: 9px; overflow: hidden; background: #f3f4f6; display: grid; place-items: center; color: #8e8e93; }
.sf-mu-sq-cov.round { border-radius: 50%; }
.sf-mu-sq-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-sq-cov.round img { object-position: center 20%; }
.sf-mu-sq-ttl { width: 100%; font-size: 13px; font-weight: 700; color: #111; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-sq-sub { width: 100%; font-size: 11.5px; color: #8e8e93; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: -2px; }
.sf-mu-grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px 14px; margin-top: 4px; }
.sf-mu-grid2-card { display: flex; flex-direction: column; gap: 6px; cursor: pointer; min-width: 0; user-select: none; -webkit-user-select: none; }
.sf-mu-grid2-card:active { opacity: 0.78; }
.sf-mu-grid2-cov { width: 100%; aspect-ratio: 1 / 1; border-radius: 10px; overflow: hidden; background: #f3f4f6; display: grid; place-items: center; color: #8e8e93; }
.sf-mu-grid2-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-grid2-ttl { font-size: 13.5px; font-weight: 700; color: #111; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-grid2-sub { font-size: 12px; color: #8e8e93; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: -2px; }
.sf-mu-chart-list { display: flex; flex-direction: column; margin-top: 2px; }
.sf-mu-chart-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 2px; border-bottom: 1px solid #f2f2f4; cursor: pointer; user-select: none; -webkit-user-select: none; }
.sf-mu-chart-row:active { opacity: 0.65; }
.sf-mu-chart-meta { flex: 1; min-width: 0; }
.sf-mu-chart-name { font-size: 15.5px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-chart-sub { font-size: 12px; color: #8e8e93; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-row-rank { width: 20px; flex: 0 0 20px; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; color: #8e8e93; text-align: center; }
.sf-mu-swipe-wrap { position: relative; overflow: hidden; width: 100%; }
.sf-mu-swipe-del { position: absolute; top: 0; right: 0; bottom: 0; width: 74px; background: #fa233b !important; color: #fff !important; border: 0; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 1; }
.sf-mu-swipe-wrap .sf-mu-row { position: relative; z-index: 2; background: #fff !important; transition: transform 0.2s cubic-bezier(.2,.8,.2,1); }
.sf-mu-plv-top { display: flex; align-items: center; justify-content: space-between; margin: 0 0 8px; height: 36px; }
.sf-mu-plv-btn { width: 34px; height: 34px; border: 0; background: transparent; color: #111; display: grid; place-items: center; cursor: pointer; padding: 0; border-radius: 50%; }
.sf-mu-plv-btn:active { background: #f2f2f7; }
.sf-mu-plv-ops { display: flex; align-items: center; gap: 8px; }
.sf-mu-plv-hero { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 4px 0 16px; }
.sf-mu-plv-cov { width: 206px; height: 206px; border-radius: 12px; overflow: hidden; background: #f2f2f7; box-shadow: 0 10px 28px rgba(0,0,0,0.1); display: grid; place-items: center; color: #8e8e93; position: relative; }
.sf-mu-plv-cov.round { border-radius: 50%; width: 164px; height: 164px; }
.sf-mu-plv-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-plv-cov.round img { object-position: center 20%; }
.sf-mu-plv-title { font-size: 20px; font-weight: 800; color: #111; margin-top: 14px; letter-spacing: -0.02em; }
.sf-mu-plv-sub { font-size: 14px; font-weight: 500; color: #5b689b; margin-top: 4px; }
.sf-mu-plv-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; margin-top: 15px; }
.sf-mu-plv-act { height: 43px; border: 0; border-radius: 10px; background: #f2f2f6; color: #111; font-size: 14.5px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer; }
.sf-mu-plv-act:active { opacity: 0.72; }
.sf-mu-plv-bar { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 14px; padding-bottom: 8px; border-bottom: 1px solid #f2f2f4; }
.sf-mu-plv-cnt { font-size: 13px; color: #8e8e93; font-weight: 500; }
.sf-mu-plv-icons { display: flex; align-items: center; gap: 16px; color: #555; }
.sf-mu-plv-icons button { border: 0; background: transparent; color: inherit; padding: 2px; cursor: pointer; display: grid; place-items: center; }
.sf-mu-plv-icons button.active { color: #fa233b; }
.sf-mu-selbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; margin-bottom: 8px; border-radius: 12px; background: #f5f5f7; }
.sf-mu-selbar-btn { border: 0; background: #fff; color: #111; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.sf-mu-selbar-btn.danger { background: #fa233b; color: #fff; }
.sf-mu-chk { width: 22px; height: 22px; border-radius: 50%; border: 1.8px solid #c7c7cc; flex: 0 0 22px; display: grid; place-items: center; color: #fff; transition: all 0.15s ease; }
.sf-mu-chk.on { background: #fa233b; border-color: #fa233b; }
.sf-mu-lib-head { display: flex; align-items: center; justify-content: space-between; margin: 0 0 8px; height: 36px; }
.sf-mu-lib-back { display: inline-flex; align-items: center; gap: 3px; border: 0; background: transparent; color: #fa233b; font-size: 15.5px; font-weight: 600; cursor: pointer; padding: 4px 0; }
.sf-mu-lib-ops { display: flex; align-items: center; gap: 10px; }
.sf-mu-lib-iconbtn { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #f2f2f7; color: #fa233b; display: grid; place-items: center; cursor: pointer; padding: 0; }
.sf-mu-lib-search { display: flex; align-items: center; gap: 8px; background: #f2f2f7; border-radius: 10px; padding: 8px 12px; margin: 4px 0 10px; color: #8e8e93; }
.sf-mu-lib-search input { flex: 1; border: 0; outline: none; background: transparent; font-size: 14px; color: #111; }
.sf-mu-p2-row { display: flex; align-items: center; gap: 13px; padding: 9px 0; border-bottom: 1px solid #f2f2f4; cursor: pointer; }
.sf-mu-p2-row:active { opacity: 0.7; }
.sf-mu-p2-cov { width: 54px; height: 54px; border-radius: 8px; flex: 0 0 54px; overflow: hidden; background: #f2f2f7; display: grid; place-items: center; color: #fa233b; }
.sf-mu-p2-cov.round { border-radius: 50%; }
.sf-mu-p2-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-p2-meta { flex: 1; min-width: 0; }
.sf-mu-p2-t { font-size: 16px; font-weight: 600; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-p2-s { font-size: 13px; color: #8e8e93; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.sf-mu-p3-page { background: #fff; margin: 0 -18px; padding: 0 18px; min-height: calc(100dvh - 160px); }
.sf-mu-p3-sec-h { display: flex; align-items: center; justify-content: space-between; margin: 16px 0 10px; }
.sf-mu-p3-sec-h h4 { margin: 0; font-size: 20px; font-weight: 900; letter-spacing: -0.055em; color: #111; display: inline-block; transform: scaleY(0.84); transform-origin: left center; }

.sf-mu-float-area { left: 0 !important; right: 0 !important; bottom: 0 !important; max-width: none !important; padding: 24px 18px calc(1px + var(--sf-sab, 0px)) !important; background: linear-gradient(to top, #ffffff 0%, rgba(255,255,255,0.92) 54%, rgba(255,255,255,0) 100%) !important; pointer-events: none; }
.sf-mu-float-inner { max-width: 520px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 7px; pointer-events: auto; }
.sf-mu-mini-pill, .sf-mu-nav-pill { background: rgba(255,255,255,0.95) !important; border: 1px solid rgba(0,0,0,0.055) !important; box-shadow: 0 2px 14px rgba(0,0,0,0.065) !important; }
.sf-mu-mini-btn { color: #1c1c1e !important; width: 32px !important; height: 32px !important; display: grid !important; place-items: center !important; padding: 0 !important; }

.sf-mu-detail { display: none; position: fixed; inset: 0; z-index: 60; overflow: hidden; background: #ffffff !important; color: #111111 !important; flex-direction: column; justify-content: space-between; padding: calc(10px + var(--sf-sat, 0px)) 24px calc(14px + var(--sf-sab, 0px)); }
.sf-mu-detail.open { display: flex; }
.sf-mu-grab { width: 38px; height: 4.5px; border-radius: 99px; background: #d1d1d6; margin: 4px auto 10px; cursor: pointer; flex-shrink: 0; }
.sf-mu-det-body { flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; }
.sf-mu-detail.lrc-open .sf-mu-det-body { flex: 1; min-height: 0; }
.sf-mu-det-cover-mode { display: flex; flex-direction: column; justify-content: flex-start; gap: 20px; width: 100%; }
.sf-mu-det-art { width: 100%; max-width: 100%; aspect-ratio: 1 / 1; max-height: 46dvh; margin: 0 auto; border-radius: 12px; overflow: hidden; background: #f2f2f7; box-shadow: 0 14px 38px rgba(0,0,0,0.13); display: grid; place-items: center; color: #8e8e93; cursor: pointer; }
.sf-mu-det-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-det-meta-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; margin-top: 2px; }
.sf-mu-det-meta-txt { min-width: 0; flex: 1; }
.sf-mu-det-meta-txt .t { font-size: 21px; font-weight: 800; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-det-meta-txt .a { display: inline-block; max-width: 100%; font-size: 16px; font-weight: 500; color: #fa233b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px; cursor: pointer; }
.sf-mu-det-round { width: 32px; height: 32px; border-radius: 50%; border: 0; background: #f2f2f7; color: #fa233b; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; padding: 0; }
.sf-mu-det-round.liked { background: rgba(250,35,59,0.12); color: #fa233b; }
.sf-mu-lrc-mode { display: none; flex-direction: column; height: 100%; min-height: 0; }
.sf-mu-detail.lrc-open .sf-mu-det-cover-mode { display: none; }
.sf-mu-detail.lrc-open .sf-mu-lrc-mode { display: flex; }
.sf-mu-lrc-top { display: flex; align-items: center; gap: 12px; padding: 4px 0 8px; flex-shrink: 0; border-bottom: 0 !important; }
.sf-mu-lrc-top-cov { width: 48px; height: 48px; border-radius: 8px; overflow: hidden; background: #f2f2f7; flex-shrink: 0; cursor: pointer; display: grid; place-items: center; color: #8e8e93; }
.sf-mu-lrc-top-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mu-lrc-scroll { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 24% 2px 38%; mask-image: linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%); -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%); }
.sf-mu-lrc-scroll::-webkit-scrollbar { display: none; }
.sf-mu-lrc-line { font-size: 24px; line-height: 1.4; font-weight: 700; color: #111; padding: 11px 0; cursor: pointer; opacity: 0.25; filter: blur(1px); transform-origin: left center; transform: scale(0.95); transition: opacity 0.28s ease, filter 0.28s ease, transform 0.28s ease; }
.sf-mu-lrc-line.active { opacity: 1; filter: blur(0px); transform: scale(1); font-weight: 800; color: #111; }
.sf-mu-det-ctrl { flex-shrink: 0; display: flex; flex-direction: column; gap: 18px; padding-top: 4px; }
.sf-mu-detail.lrc-open .sf-mu-det-ctrl { gap: 10px; }
.sf-mu-det-prog { display: flex; flex-direction: column; gap: 4px; }
.sf-mu-det-times { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; color: #8e8e93; font-variant-numeric: tabular-nums; }
#wr-hud.sf-mu-full .sf-mu-detail input[type="range"].wr-range { touch-action: none; cursor: pointer; padding: 9px 0; margin: -6px 0; background: transparent !important; }
#wr-hud.sf-mu-full .sf-mu-detail input[type="range"].wr-range::-webkit-slider-runnable-track { height: 5px !important; border-radius: 99px !important; background: linear-gradient(to right, #8e8e93 0%, #8e8e93 var(--p, 0%), #e5e5ea var(--p, 0%), #e5e5ea 100%) !important; }
#wr-hud.sf-mu-full .sf-mu-detail input[type="range"].wr-range::-webkit-slider-thumb { width: 0 !important; height: 0 !important; opacity: 0 !important; }
.sf-mu-det-trans { display: flex; align-items: center; justify-content: space-evenly; padding: 10px 0 14px; }
.sf-mu-det-trans button { border: 0; background: transparent; color: #111; padding: 8px; cursor: pointer; display: grid; place-items: center; }
.sf-mu-vol-row { display: flex; align-items: center; gap: 10px; color: #8e8e93; padding: 2px 0; }
.sf-mu-vol-btn { border: 0; background: transparent; color: inherit; padding: 4px; cursor: pointer; display: grid; place-items: center; flex-shrink: 0; }
.sf-mu-det-foot { display: flex; align-items: center; justify-content: space-around; padding-top: 6px; }
.sf-mu-det-foot button { position: relative; width: 48px; height: 48px; border: 0; background: transparent; color: #fa233b; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; border-radius: 50%; flex-shrink: 0; }
.sf-mu-det-foot button#sf-mu-toggle-lrc::before { content: ""; position: absolute; width: 41px; height: 41px; border-radius: 50%; background: transparent; transition: background 0.18s ease; pointer-events: none; z-index: 0; }
.sf-mu-det-foot button#sf-mu-toggle-lrc.active::before { background: rgba(250,35,59,0.11); }
.sf-mu-mode-badge { position: absolute; top: 4px; right: 3px; font-size: 9px; font-weight: 800; color: #fa233b; line-height: 1; }

.sf-mu-qsheet, .sf-mu-actsheet { display: none; position: fixed; inset: 0; z-index: 85; background: rgba(0,0,0,0.32); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); align-items: flex-end; justify-content: center; }
.sf-mu-qsheet.open, .sf-mu-actsheet.open { display: flex; }
.sf-mu-qcard { width: 100%; max-width: 520px; max-height: 74vh; background: rgba(255,255,255,0.92); backdrop-filter: blur(26px) saturate(180%); -webkit-backdrop-filter: blur(26px) saturate(180%); color: #111; border-radius: 26px 26px 0 0; border-top: 1px solid rgba(255,255,255,0.7); padding: 16px 20px calc(18px + var(--sf-sab, 0px)); display: flex; flex-direction: column; gap: 12px; box-shadow: 0 -16px 42px rgba(0,0,0,0.16); }
.sf-mu-qmodes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.sf-mu-qmode-btn { border: 0; border-radius: 12px; background: rgba(118,118,128,0.12); color: #555; padding: 9px 6px; font-size: 12.5px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer; }
.sf-mu-qmode-btn.active { background: rgba(250,35,59,0.12); color: #fa233b; }
.sf-mu-qlist { overflow-y: auto; flex: 1; min-height: 0; }
.sf-mu-act-card { width: calc(100% - 28px); max-width: 440px; margin: 0 14px calc(18px + var(--sf-sab, 0px)); background: rgba(255,255,255,0.92); backdrop-filter: blur(28px) saturate(180%); -webkit-backdrop-filter: blur(28px) saturate(180%); border-radius: 22px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.22); border: 1px solid rgba(255,255,255,0.6); display: flex; flex-direction: column; max-height: 74vh; overflow-y: auto; }
.sf-mu-act-title { padding: 14px 18px; font-size: 12.5px; font-weight: 600; color: #8e8e93; text-align: center; border-bottom: 1px solid rgba(0,0,0,0.06); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mu-act-btn { border: 0; border-bottom: 1px solid rgba(0,0,0,0.06); background: transparent; color: #111; padding: 15px 18px; font-size: 15.5px; font-weight: 600; text-align: center; cursor: pointer; }
.sf-mu-act-btn:active { background: rgba(0,0,0,0.04); }
.sf-mu-act-btn:last-child { border-bottom: 0; }
.sf-mu-act-btn.danger { color: #fa233b; }

#sf-ncm-modal, #sf-pledit-modal { display: none; position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,0.34); backdrop-filter: blur(12px) saturate(150%); -webkit-backdrop-filter: blur(12px) saturate(150%); align-items: center; justify-content: center; padding: 20px; }
#sf-ncm-modal.open, #sf-pledit-modal.open { display: flex; }
.sf-ncm-card { width: min(360px, 100%); max-height: 84vh; overflow-y: auto; background: rgba(255,255,255,0.94); backdrop-filter: blur(28px) saturate(180%); -webkit-backdrop-filter: blur(28px) saturate(180%); border: 1px solid rgba(255,255,255,0.8); color: #111; border-radius: 26px; padding: 22px 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; box-shadow: 0 24px 60px rgba(0,0,0,0.22); }
.sf-ncm-head { width: 100%; display: flex; justify-content: space-between; align-items: center; }
.sf-ncm-head strong { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; }
.sf-ncm-x { width: 28px; height: 28px; border-radius: 50%; border: 0; background: rgba(118,118,128,0.12); color: #555; font-size: 16px; font-weight: 700; display: grid; place-items: center; cursor: pointer; }
.sf-ncm-qr { width: 168px; height: 168px; border-radius: 16px; border: 1px solid rgba(0,0,0,0.06); background: #fff; display: grid; place-items: center; overflow: hidden; cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,0.06); }
.sf-ncm-qr img { width: 100%; height: 100%; object-fit: contain; display: block; }
.sf-ncm-seg { display: flex; width: 100%; background: rgba(118,118,128,0.12); border-radius: 12px; padding: 3px; gap: 3px; }
.sf-ncm-seg button { flex: 1; border: 0; background: transparent; border-radius: 9px; padding: 7px 0; font-size: 12px; font-weight: 700; color: #666; cursor: pointer; }
.sf-ncm-seg button.active { background: #fff; color: #111; box-shadow: 0 2px 6px rgba(0,0,0,0.08); }
.sf-ncm-inp { width: 100%; border: 1px solid rgba(0,0,0,0.08); border-radius: 12px; padding: 10px 13px; font-size: 13.5px; outline: none; background: rgba(118,118,128,0.08); color: #111; box-sizing: border-box; }
.sf-ncm-inp:focus { border-color: rgba(250,35,59,0.5); background: #fff; }
.sf-ncm-prim { width: 100%; border: 0; border-radius: 13px; padding: 11px; font-size: 14px; font-weight: 700; cursor: pointer; background: #fa233b; color: #fff; }
.sf-ncm-prim.dark { background: #111; color: #fff; }
.sf-ncm-prim.soft { background: rgba(250,35,59,0.1); color: #fa233b; }
.sf-pledit-cov { width: 126px; height: 126px; border-radius: 16px; background: rgba(118,118,128,0.08); border: 1.5px dashed #d1d1d6; overflow: hidden; display: grid; place-items: center; color: #8e8e93; cursor: pointer; font-size: 12px; text-align: center; }
.sf-pledit-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }


/* ==================== 沉浸大图播放页（全出血封面融合 + 实时歌词） ==================== */
.sf-mu-imm-top, .sf-mu-imm-bg { display: none; }
.sf-mu-wrap.sf-mu-immersive .sf-mu-detail {
    padding: 0 !important;
    background: var(--sf-imm-tone, #16161a) !important;
    color: #ffffff !important;
    justify-content: flex-start !important;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-detail .sf-mu-grab,
.sf-mu-wrap.sf-mu-immersive .sf-mu-detail .sf-mu-det-cover-mode,
.sf-mu-wrap.sf-mu-immersive .sf-mu-detail .sf-mu-lrc-top,
.sf-mu-wrap.sf-mu-immersive .sf-mu-detail .sf-mu-det-ctrl {
    display: none !important;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-bg {
    display: block; position: absolute; inset: -16%; z-index: 0; pointer-events: none;
    background-size: cover; background-position: center;
    filter: blur(58px) saturate(165%) brightness(0.56);
    transform: scale(1.18);
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-bg::after {
    content: ""; position: absolute; inset: 0;
    background: linear-gradient(180deg, var(--sf-imm-tone, #16161a) 0%, rgba(0,0,0,0.10) 14%, rgba(0,0,0,0.28) 54%, var(--sf-imm-tone, #16161a) 96%);
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-top {
    display: block; position: relative; z-index: 2; width: 100%; height: 48dvh; flex: 0 0 auto;
    overflow: hidden;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-cov {
    position: absolute; inset: 0; width: 100%; height: 100%;
    mask-image: linear-gradient(to bottom, transparent 0%, #000 9%, #000 56%, rgba(0,0,0,0.50) 80%, transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 9%, #000 56%, rgba(0,0,0,0.50) 80%, transparent 100%);
    cursor: pointer;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-cov img {
    width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-bar {
    position: absolute; left: 0; right: 0; bottom: 4px; z-index: 4;
    padding: 0 22px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-meta { flex: 1; min-width: 0; }
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-t {
    font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25;
    text-shadow: 0 2px 12px rgba(0,0,0,0.28);
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-a {
    margin-top: 2px; font-size: 14.5px; font-weight: 500; color: rgba(255,255,255,0.78);
    display: inline-flex; align-items: center; gap: 6px; max-width: 100%;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-ops {
    display: flex; align-items: center; gap: 14px; flex-shrink: 0;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-btn {
    border: 0; background: transparent; color: #ffffff; padding: 4px; cursor: pointer;
    display: grid; place-items: center; opacity: 0.96;
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.28));
    transition: transform 0.14s ease, opacity 0.14s ease;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-btn:active { transform: scale(0.88); opacity: 0.72; }
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-btn.liked { color: #ffffff; }

.sf-mu-wrap.sf-mu-immersive .sf-mu-det-body {
    flex: 1 !important; min-height: 0 !important; width: 100%; position: relative; z-index: 3;
    padding: 0 22px calc(18px + var(--sf-sab, 0px)); box-sizing: border-box;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-lrc-mode {
    display: flex !important; height: 100%;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-lrc-scroll {
    padding: 18px 2px 46% !important;
    mask-image: linear-gradient(to bottom, transparent 0%, #000 8%, #000 78%, transparent 100%) !important;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 8%, #000 78%, transparent 100%) !important;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-lrc-line {
    font-size: 25px !important; line-height: 1.32 !important; font-weight: 800 !important;
    color: #ffffff !important; padding: 12px 0 !important;
    opacity: 0.34 !important; filter: blur(1.3px) !important;
    transform-origin: left center; transform: scale(0.96);
    text-shadow: 0 2px 14px rgba(0,0,0,0.18);
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-lrc-line.active {
    opacity: 1 !important; filter: blur(0px) !important; transform: scale(1) !important;
    color: #ffffff !important;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-bar-prog {
    position: absolute; left: 22px; right: 22px; bottom: calc(8px + var(--sf-sab, 0px)); z-index: 5;
    display: flex; align-items: center; gap: 10px;
}
.sf-mu-wrap.sf-mu-immersive .sf-mu-imm-bar-prog input[type="range"].wr-range::-webkit-slider-runnable-track {
    height: 3.5px !important;
    background: linear-gradient(to right, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.88) var(--p, 0%), rgba(255,255,255,0.22) var(--p, 0%), rgba(255,255,255,0.22) 100%) !important;
}

/* ==================== iOS 26 液态玻璃（Liquid Glass）可切换主题 ==================== */
.sf-mu-theme-seg {
    display: inline-flex; align-items: center; gap: 2px; padding: 3px;
    border-radius: 999px; background: rgba(118,118,128,0.12);
    border: 1px solid rgba(0,0,0,0.05);
}
.sf-mu-theme-seg button {
    border: 0; background: transparent; color: #71717a;
    font-size: 12px; font-weight: 700; padding: 5px 11px; border-radius: 999px;
    cursor: pointer; line-height: 1; transition: all 0.18s ease;
}
.sf-mu-theme-seg button.active {
    background: #ffffff; color: #111111;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.95);
}
.sf-mu-det-aura, .sf-mu-plv-aura { display: none; }

/* 仅在 .sf-mu-liquid 激活时应用 iOS 26 液态玻璃材质，完全保留经典模式 */
.sf-mu-wrap.sf-mu-liquid .sf-mu-mini-pill,
.sf-mu-wrap.sf-mu-liquid .sf-mu-nav-pill {
    background: linear-gradient(145deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.44) 52%, rgba(255,255,255,0.68) 100%) !important;
    backdrop-filter: blur(30px) saturate(220%) brightness(1.04) !important;
    -webkit-backdrop-filter: blur(30px) saturate(220%) brightness(1.04) !important;
    border: 1px solid rgba(255,255,255,0.92) !important;
    box-shadow: 0 12px 32px rgba(0,0,0,0.09), 0 2px 8px rgba(0,0,0,0.04),
                inset 0 1.5px 1px rgba(255,255,255,0.98), inset 0 -1px 2px rgba(0,0,0,0.05) !important;
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-float-area {
    background: linear-gradient(to top, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.42) 55%, rgba(255,255,255,0) 100%) !important;
}

/* 液态玻璃 · 大图播放页 (#sf-mu-detail) */
.sf-mu-wrap.sf-mu-liquid .sf-mu-detail {
    background: #f8f8fa !important;
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-aura {
    display: block; position: absolute; inset: -18%; z-index: 0; pointer-events: none;
    background-size: cover; background-position: center;
    filter: blur(72px) saturate(190%) brightness(1.12);
    opacity: 0.32; transform: scale(1.15);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-detail::after {
    content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none;
    background: linear-gradient(180deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.72) 100%);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-detail > :not(.sf-mu-det-aura) {
    position: relative; z-index: 2;
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-grab {
    width: 42px; height: 5px;
    background: rgba(255,255,255,0.75);
    box-shadow: 0 1px 6px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.95);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-art {
    border-radius: 16px;
    box-shadow: 0 24px 56px rgba(0,0,0,0.18), 0 4px 14px rgba(0,0,0,0.08),
                0 0 0 1px rgba(255,255,255,0.55);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-round {
    width: 36px; height: 36px;
    background: linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.38) 55%, rgba(255,255,255,0.66) 100%) !important;
    backdrop-filter: blur(24px) saturate(210%) !important;
    -webkit-backdrop-filter: blur(24px) saturate(210%) !important;
    border: 1px solid rgba(255,255,255,0.9) !important;
    box-shadow: 0 6px 18px rgba(0,0,0,0.08), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05) !important;
    transition: transform 0.16s cubic-bezier(.2,.8,.2,1), filter 0.16s ease;
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-round:active { transform: scale(0.91); filter: brightness(1.06); }
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-trans {
    background: linear-gradient(145deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.34) 55%, rgba(255,255,255,0.58) 100%);
    backdrop-filter: blur(28px) saturate(210%) brightness(1.03);
    -webkit-backdrop-filter: blur(28px) saturate(210%) brightness(1.03);
    border: 1px solid rgba(255,255,255,0.88);
    border-radius: 999px;
    padding: 8px 14px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.08), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-trans button {
    border-radius: 50%; transition: transform 0.15s cubic-bezier(.2,.8,.2,1);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-trans button:active { transform: scale(0.88); }
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-foot button {
    background: linear-gradient(145deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.34) 55%, rgba(255,255,255,0.62) 100%);
    backdrop-filter: blur(24px) saturate(210%);
    -webkit-backdrop-filter: blur(24px) saturate(210%);
    border: 1px solid rgba(255,255,255,0.88);
    box-shadow: 0 8px 22px rgba(0,0,0,0.07), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
    transition: transform 0.16s cubic-bezier(.2,.8,.2,1);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-det-foot button:active { transform: scale(0.91); }

/* 液态玻璃 · 专辑 / 歌单详情页 (.sf-mu-plv-*) */
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-hero { position: relative; }
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-aura {
    display: block; position: absolute; top: -64px; left: -24px; right: -24px; height: 340px;
    z-index: 0; pointer-events: none;
    background-size: cover; background-position: center;
    filter: blur(64px) saturate(185%) brightness(1.1);
    opacity: 0.28;
    mask-image: linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%);
    -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-top { position: relative; z-index: 4; }
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-hero > :not(.sf-mu-plv-aura) { position: relative; z-index: 2; }
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-btn {
    width: 38px; height: 38px;
    background: linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.42) 55%, rgba(255,255,255,0.68) 100%);
    backdrop-filter: blur(24px) saturate(210%); -webkit-backdrop-filter: blur(24px) saturate(210%);
    border: 1px solid rgba(255,255,255,0.9);
    box-shadow: 0 6px 18px rgba(0,0,0,0.07), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
    transition: transform 0.15s ease;
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-btn:active { transform: scale(0.92); }
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-cov {
    box-shadow: 0 20px 46px rgba(0,0,0,0.16), 0 0 0 1px rgba(255,255,255,0.55);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-act {
    border-radius: 999px; height: 45px;
    background: linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.44) 55%, rgba(255,255,255,0.68) 100%);
    backdrop-filter: blur(24px) saturate(210%); -webkit-backdrop-filter: blur(24px) saturate(210%);
    border: 1px solid rgba(255,255,255,0.9);
    box-shadow: 0 8px 22px rgba(0,0,0,0.07), inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -1px 2px rgba(0,0,0,0.05);
    transition: transform 0.16s cubic-bezier(.2,.8,.2,1);
}
.sf-mu-wrap.sf-mu-liquid .sf-mu-plv-act:active { transform: scale(0.95); }
.sf-mu-wrap.sf-mu-liquid #sf-plv-play {
    background: rgba(17,17,17,0.9); color: #ffffff;
    border-color: rgba(255,255,255,0.22);
    box-shadow: 0 10px 24px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.28);
}

`;
        let muStyleEl = d.getElementById('sf-mu-override-css');
        if (!muStyleEl) { muStyleEl = d.createElement('style'); muStyleEl.id = 'sf-mu-override-css'; d.head.appendChild(muStyleEl); }
        muStyleEl.textContent = MU_CSS;
        if (!d.getElementById('sf-apple-red-svg')) {
            const svgFilter = d.createElement('div');
            svgFilter.id = 'sf-apple-red-svg';
            svgFilter.innerHTML = `<svg style="position:absolute;width:0;height:0;pointer-events:none" aria-hidden="true"><defs><filter id="sf-apple-red" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.9804 0 0 0 0 0.1373 0 0 0 0 0.2314 0 0 0 1 0"/></filter></defs></svg>`;
            d.body.appendChild(svgFilter);
        }

        const pngIcon = (url, size = 36) => `<img class="sf-mu-png-ico" src="${url}" style="width:${size}px;height:${size}px;" alt="">`;
        const rawPngIcon = (url, size = 20) => `<img class="sf-mu-png-raw" src="${url}" style="width:${size}px;height:${size}px;" alt="">`;
        const sv = (p, s = 20, f = 0, sw = 2.4) => `<svg style="width:${s}px;height:${s}px;${f ? `fill:currentColor;stroke:currentColor;stroke-width:${sw};stroke-linejoin:round;stroke-linecap:round` : `stroke:currentColor;fill:none;stroke-width:${sw};stroke-linecap:round;stroke-linejoin:round`};flex-shrink:0;pointer-events:none" viewBox="0 0 24 24">${p}</svg>`;

        const MI = {
            back: sv('<polyline points="15 18 9 12 15 6"/>', 21, 0, 2.6),
            chevRight: sv('<polyline points="9 6 15 12 9 18"/>', 17, 0, 2.4),
            quoteOff: pngIcon('https://i.postimg.cc/VsMpZygh/wu-biao-ti30-20261207124807.png', 36),
            quoteOn: pngIcon('https://i.postimg.cc/VsMpZygh/wu-biao-ti30-20261207124807.png', 36),
            airplay: pngIcon('https://i.postimg.cc/NGTSChbs/wu-biao-ti30-20261207124810.png', 36),
            queue: pngIcon('https://i.postimg.cc/KcLwpXQZ/wu-biao-ti30-20261207124813.png', 36),
            shuffle: (s = 24) => rawPngIcon('https://u.pone.rs/fixvuauq.png', s),
            repeatOne: (s = 18) => rawPngIcon('https://u.pone.rs/ztiyldtw.png', s),
            repeat: (s = 18) => rawPngIcon('https://u.pone.rs/hxnojqcg.png', s),
            more: (s = 20) => `<svg style="width:${s}px;height:${s}px;fill:currentColor;flex-shrink:0;pointer-events:none" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/></svg>`,
            play: (s = 20) => sv('<polygon points="7.5 5 19.5 12 7.5 19 7.5 5"/>', s, 1, 2.5),
            pause: (s = 20) => sv('<rect x="6.5" y="5" width="4" height="14" rx="1.8"/><rect x="13.5" y="5" width="4" height="14" rx="1.8"/>', s, 1, 1.5),
            next: (s = 20) => sv('<polygon points="12.5 17.5 19.5 12 12.5 6.5 12.5 17.5"/><polygon points="3.5 17.5 10.5 12 3.5 6.5 3.5 17.5"/>', s, 1, 2.4),
            starO: `<span style="font-size:17px;font-weight:900;line-height:1;display:block;pointer-events:none;">☆</span>`,
            starF: `<span style="font-size:17px;font-weight:900;line-height:1;display:block;pointer-events:none;">★</span>`,
            check: sv('<polyline points="4.5 12.5 9.5 17.5 19.5 7.5"/>', 13, 0, 2.6),
            heartO: (s = 19) => sv('<path d="M12 20.4s-7.4-4.7-9-9C1.9 8.3 3.8 5 7.1 5c1.9 0 3.6 1 4.9 2.6C13.3 6 15 5 16.9 5c3.3 0 5.2 3.3 4.1 6.4-1.6 4.3-9 9-9 9z"/>', s, 0, 2.3),
            heartF: (s = 19) => sv('<path d="M12 20.4s-7.4-4.7-9-9C1.9 8.3 3.8 5 7.1 5c1.9 0 3.6 1 4.9 2.6C13.3 6 15 5 16.9 5c3.3 0 5.2 3.3 4.1 6.4-1.6 4.3-9 9-9 9z"/>', s, 1, 2.2),
            edit: sv('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 19, 0, 2.3),
            checkList: sv('<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><polyline points="3.5 6 4.8 7.3 7 4.8"/><polyline points="3.5 12 4.8 13.3 7 10.8"/><polyline points="3.5 18 4.8 19.3 7 16.8"/>', 18, 0, 2.4),
            vol0: sv('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>', 14, 1, 1.8),
            vol1: sv('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>', 14, 0, 2.2),
            bigPrev: sv('<polygon points="11.5 17.5 4.5 12 11.5 6.5 11.5 17.5"/><polygon points="20.5 17.5 13.5 12 20.5 6.5 20.5 17.5"/>', 36, 1, 2.6),
            bigNext: sv('<polygon points="12.5 17.5 19.5 12 12.5 6.5 12.5 17.5"/><polygon points="3.5 17.5 10.5 12 3.5 6.5 3.5 17.5"/>', 36, 1, 2.6)
        };

        const PLAYLISTS_KEY = 'st_folio_playlists_v1';
        const LIKES_KEY = 'st_folio_music_likes_v1';
        const LIKED_ARTISTS_KEY = 'st_folio_music_liked_artists_v1';
        const SAVED_COLS_KEY = 'st_folio_music_saved_cols_v1';
        const RECENT_KEY = 'st_folio_music_recent_v1';
        const COUNTS_KEY = 'st_folio_music_counts_v1';
        const DISLIKE_KEY = 'st_folio_music_disliked_v1';
        const NCM_KEY = 'st_folio_ncm_account_v1';
        const DISCOVER_CACHE_KEY = 'st_folio_discover_cache_v1';
        const NCM_USER_PLS_KEY = 'st_folio_ncm_user_pls_v1';
        const NCM_PL_TRACKS_KEY = 'st_folio_ncm_pl_tracks_v1';
        const MU_THEME_KEY = 'st_folio_music_theme_v1';
        let muGlassTheme = ['classic', 'liquid', 'immersive'].includes(w.localStorage.getItem(MU_THEME_KEY)) ? w.localStorage.getItem(MU_THEME_KEY) : 'classic';

        const GD_API = 'https://music.gdstudio.org/api.php';
        const GD_AUDIO_API = 'https://music-api.gdstudio.xyz/api.php';
        const METING_APIS = [
            'https://musicapi.qijieya.cn/meting/',
            'https://api.injahow.cn/meting/',
            'https://api.qijieya.cn/meting/',
            'https://meting.qjqq.cn/'
        ];
        const DEFAULT_NCM_NODES = [
            'https://api.lichaam.cfd',
            'https://api.liyefeng.top',
            'https://ncm.icodeq.com',
            'https://api-enhanced-liart-mu.vercel.app',
            'https://netease-cloud-music-api-beta-lyart.vercel.app'
        ];
        const CURATED_PLAYLIST_SOURCES = [
            { id: '24381616', name: 'Mandopop Late Night', sub: 'Mandopop' },
            { id: '745956260', name: 'K-Pop Hits', sub: 'K-Pop' },
            { id: '2809513713', name: 'Pop & R&B Essentials', sub: 'Pop & R&B' },
            { id: '71385702', name: 'J-Pop & Anime', sub: 'J-Pop' },
            { id: '2829883282', name: 'Mandopop Radar', sub: 'Radar' },
            { id: '2829816518', name: 'R&B / Soul Radar', sub: 'R&B / Soul' },
            { id: '5059644681', name: 'Hip-Hop & Trap', sub: 'Hip-Hop' },
            { id: '5059633707', name: 'Indie & Alternative', sub: 'Indie' }
        ];
        const STYLE_SOURCES = [
            { id: '19723756', name: '云音乐飙升榜', sub: 'Daily' },
            { id: '3778678', name: '云音乐热歌榜', sub: 'Weekly' },
            { id: '3779629', name: '云音乐新歌榜', sub: 'Daily' },
            { id: '2884035', name: '云音乐原创榜', sub: 'Weekly' },
            { id: '991319590', name: '云音乐说唱榜', sub: 'Weekly' },
            { id: '60198', name: 'Billboard Hot 100', sub: 'Weekly' },
            { id: '180106', name: 'UK Official Singles', sub: 'Weekly' },
            { id: '60131', name: 'Oricon Singles', sub: 'Weekly' },
            { id: '21845217', name: 'Cantopop Classics', sub: 'Weekly' },
            { id: '10520166', name: 'Electronic Chart', sub: 'Weekly' }
        ];
        const SEED_ARTISTS = [
            { name: '王菲', sub: 'Cantopop / Dream Pop' }, { name: '陈奕迅', sub: 'Cantopop / C-Pop' },
            { name: '张国荣', sub: 'Cantopop Legend' }, { name: '方大同', sub: 'Soul / R&B' },
            { name: '陶喆', sub: 'R&B / Mandopop' }, { name: '林忆莲', sub: 'Cantopop / Soul' },
            { name: 'The Weeknd', sub: 'R&B / Synthwave' }, { name: 'Lana Del Rey', sub: 'Indie Pop' },
            { name: 'SZA', sub: 'Alternative R&B' }, { name: 'Frank Ocean', sub: 'Alternative R&B' },
            { name: '宇多田ヒカル', sub: 'J-Pop / R&B' }, { name: '藤井風', sub: 'J-Pop / Soul' }
        ];
        const TASTE_EXCLUDE_RE = /赵本山|二人转|喊麦|鬼畜|DJ慢摇|社会摇|广场舞|相声|小品|儿歌|佛经|铃声|搞笑|大东北|科目三/;
        const EMPTY_ARTIST_PIC_RE = /5639395138885805/;

        const trackKey = t => t?.neteaseId ? `ncm:${t.neteaseId}` : `${(t?.title || '').trim().toLowerCase()}|${(t?.artist || '').trim().toLowerCase()}`;
        function dedupeTracks(arr) {
            const seen = new Set();
            return (Array.isArray(arr) ? arr : []).filter(t => { const k = trackKey(t); if (!k || seen.has(k)) return false; seen.add(k); return true; });
        }
        function addTrackUnique(pl, track) {
            const k = trackKey(track), idx = pl.tracks.findIndex(x => trackKey(x) === k);
            if (idx >= 0) return idx;
            pl.tracks.push(track); return pl.tracks.length - 1;
        }
        function cleanNcmCookie(raw) {
            if (!raw) return '';
            const keep = [];
            for (const part of String(raw).split(/;\s*/)) {
                const m = part.match(/^(MUSIC_U|__csrf|NMTID)=([^;,\s]+)/);
                if (m && m[2]) keep.push(`${m[1]}=${m[2]}`);
            }
            const base = keep.length ? keep.join('; ') : String(raw).trim();
            return base.includes('os=') ? base : `${base}; os=pc; appver=2.10.6`;
        }
        function normalizeApiBase(raw) {
            let s = String(raw || '').trim().replace(/\/+$/, '');
            if (s && !/^https?:\/\//i.test(s)) s = `http://${s}`;
            return s;
        }

        let playlistsState = { playlists: [{ id: 'pl_default', name: 'Default Playlist', cover: '', tracks: [] }], activeId: 'pl_default', idx: 0, mode: 'loop', volume: 0.8 };
        try {
            const saved = JSON.parse(w.localStorage.getItem(PLAYLISTS_KEY) || '{}');
            if (Array.isArray(saved.playlists) && saved.playlists.length) {
                saved.playlists.forEach(p => { p.tracks = dedupeTracks(p.tracks); if (typeof p.cover !== 'string') p.cover = ''; });
                playlistsState = Object.assign(playlistsState, saved);
                w.localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlistsState));
            }
        } catch {}
        const saveMusic = () => { try { w.localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlistsState)); } catch {} };
        const getActivePlaylist = () => playlistsState.playlists.find(p => p.id === playlistsState.activeId) || playlistsState.playlists[0];
        let viewingPlaylistId = playlistsState.activeId;

        let likedSongs = new Set(); try { const lk = JSON.parse(w.localStorage.getItem(LIKES_KEY) || '[]'); if (Array.isArray(lk)) likedSongs = new Set(lk); } catch {}
        const persistLikes = () => { try { w.localStorage.setItem(LIKES_KEY, JSON.stringify([...likedSongs])); } catch {} };

        let likedArtists = []; try { const la = JSON.parse(w.localStorage.getItem(LIKED_ARTISTS_KEY) || '[]'); if (Array.isArray(la)) likedArtists = la; } catch {}
        const persistLikedArtists = () => { try { w.localStorage.setItem(LIKED_ARTISTS_KEY, JSON.stringify(likedArtists)); } catch {} };
        const isArtistFollowed = name => likedArtists.some(a => a.name.toLowerCase() === String(name || '').trim().toLowerCase());
        const toggleFollowArtist = (name, cover = '', id = '') => {
            const nm = String(name || '').trim();
            if (!nm) return;
            const idx = likedArtists.findIndex(a => a.name.toLowerCase() === nm.toLowerCase());
            if (idx >= 0) { likedArtists.splice(idx, 1); showToast(`Unfollowed ${nm}`); }
            else { likedArtists.unshift({ name: nm, cover: normalizePicUrl(cover), id: String(id || '') }); showToast(`Following ${nm}`); }
            persistLikedArtists();
        };

        let savedCollections = []; try { const sc = JSON.parse(w.localStorage.getItem(SAVED_COLS_KEY) || '[]'); if (Array.isArray(sc)) savedCollections = sc; } catch {}
        const persistSavedCols = () => { try { w.localStorage.setItem(SAVED_COLS_KEY, JSON.stringify(savedCollections)); } catch {} };
        const isColSaved = id => savedCollections.some(c => String(c.id) === String(id));
        const toggleSaveCollection = meta => {
            if (!meta?.id) return;
            const idx = savedCollections.findIndex(c => String(c.id) === String(meta.id));
            if (idx >= 0) { savedCollections.splice(idx, 1); showToast(`Removed ${meta.name}`); }
            else { savedCollections.unshift({ id: String(meta.id), name: meta.name, cover: normalizePicUrl(meta.cover), sub: meta.sub || '', isAlbum: !!meta.isAlbum }); showToast(`Saved ${meta.name}`); }
            persistSavedCols();
        };

        let recentSongIds = []; try { const rc = JSON.parse(w.localStorage.getItem(RECENT_KEY) || '[]'); if (Array.isArray(rc)) recentSongIds = rc; } catch {}
        const persistRecent = () => { try { w.localStorage.setItem(RECENT_KEY, JSON.stringify(recentSongIds.slice(0, 30))); } catch {} };
        const pushRecent = id => { if (!id) return; recentSongIds = [id, ...recentSongIds.filter(x => x !== id)].slice(0, 30); persistRecent(); };
        const removeRecent = id => { recentSongIds = recentSongIds.filter(x => x !== id); persistRecent(); };

        let playCounts = {}; try { const pc = JSON.parse(w.localStorage.getItem(COUNTS_KEY) || '{}'); if (pc && typeof pc === 'object') playCounts = pc; } catch {}
        const bumpPlayCount = t => { const k = trackKey(t); if (!k) return; playCounts[k] = (playCounts[k] || 0) + 1; try { w.localStorage.setItem(COUNTS_KEY, JSON.stringify(playCounts)); } catch {} };

        let dislikedData = { keys: [], artists: [], albumIds: [] };
        try {
            const dd = JSON.parse(w.localStorage.getItem(DISLIKE_KEY) || '{}');
            if (Array.isArray(dd.keys)) dislikedData.keys = dd.keys;
            if (Array.isArray(dd.artists)) dislikedData.artists = dd.artists;
            if (Array.isArray(dd.albumIds)) dislikedData.albumIds = dd.albumIds;
        } catch {}
        const saveDisliked = () => { try { w.localStorage.setItem(DISLIKE_KEY, JSON.stringify(dislikedData)); } catch {} };
        const splitArtists = s => String(s || '').split(/[\/&,、]/).map(x => x.trim()).filter(Boolean);
        const isTrackDisliked = t => {
            if (!t) return false;
            if (dislikedData.keys.includes(trackKey(t))) return true;
            const arts = splitArtists(t.artist).map(x => x.toLowerCase());
            return dislikedData.artists.some(a => arts.includes(a.toLowerCase()));
        };
        const isAlbumDisliked = a => {
            if (!a) return false;
            if (dislikedData.albumIds.includes(String(a.id))) return true;
            const arts = splitArtists(a.sub).map(x => x.toLowerCase());
            return dislikedData.artists.some(x => arts.includes(x.toLowerCase()));
        };

        let ncmAccount = { cookie: '', uid: '', nickname: '', avatar: '', vipType: 0, customApi: DEFAULT_NCM_NODES[0] };
        try { const na = JSON.parse(w.localStorage.getItem(NCM_KEY) || '{}'); if (na && typeof na === 'object') Object.assign(ncmAccount, na); } catch {}
        ncmAccount.customApi = normalizeApiBase(ncmAccount.customApi || DEFAULT_NCM_NODES[0]);
        const saveNcm = () => { try { w.localStorage.setItem(NCM_KEY, JSON.stringify(ncmAccount)); } catch {} };

        let ncmPlTracksCache = {};
        try { const tc = JSON.parse(w.localStorage.getItem(NCM_PL_TRACKS_KEY) || '{}'); if (tc && typeof tc === 'object') ncmPlTracksCache = tc; } catch {}
        const saveNcmPlTracksCache = (id, tracks) => {
            if (!id || !Array.isArray(tracks) || !tracks.length) return;
            ncmPlTracksCache[String(id)] = tracks;
            const keys = Object.keys(ncmPlTracksCache);
            if (keys.length > 20) delete ncmPlTracksCache[keys[0]];
            try { w.localStorage.setItem(NCM_PL_TRACKS_KEY, JSON.stringify(ncmPlTracksCache)); } catch {}
        };
        const fmtBytes = b => b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`;
        const getKeyBytes = k => { const v = w.localStorage.getItem(k); return v ? v.length * 2 : 0; };

        const muFileInput = d.createElement('input');
        muFileInput.type = 'file'; muFileInput.accept = 'audio/*,.mp3,.m4a,.flac,.wav,.ogg'; muFileInput.multiple = true; muFileInput.hidden = true;
        d.body.appendChild(muFileInput);

        const plCoverInput = d.createElement('input');
        plCoverInput.type = 'file'; plCoverInput.accept = 'image/*'; plCoverInput.hidden = true;
        d.body.appendChild(plCoverInput);

        const audio = new w.Audio();
        audio.preload = 'metadata';
        const initVol = playlistsState.volume ?? 0.8;
        try { audio.volume = initVol; audio.muted = initVol <= 0.005; } catch {}

        let currentAudioBlobUrl = null, parsedLyrics = [], curLyricText = '', activeLrcIdx = -1, activeMetingIdx = 0;
        let isSeekingMusic = false, retryStep = 0, trialSwapCount = 0, playSessionGen = 0, lastNonZeroVol = initVol > 0.05 ? initVol : 0.8;
        const lyricsCache = new Map();
        let muSubTab = 'home', muHomeView = 'foryou', muDetailOpen = false, muLyricsMode = false, muQueueOpen = false, curPanel = null;
        const immToneCache = new Map();
        const sampleCoverTone = (url) => new Promise(resolve => {
            if (!url) return resolve('#16161a');
            if (immToneCache.has(url)) return resolve(immToneCache.get(url));
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                try {
                    const c = d.createElement('canvas'); c.width = 20; c.height = 20;
                    const ctx = c.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(img, 0, 0, 20, 20);
                    const data = ctx.getImageData(0, 0, 20, 20).data;
                    let r = 0, g = 0, b = 0, n = 0;
                    for (let i = 0; i < data.length; i += 4) {
                        if (data[i + 3] < 80) continue;
                        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
                    }
                    if (!n) { immToneCache.set(url, '#16161a'); return resolve('#16161a'); }
                    r /= n; g /= n; b /= n;
                    const avg = (r + g + b) / 3;
                    r = avg + (r - avg) * 1.28; g = avg + (g - avg) * 1.28; b = avg + (b - avg) * 1.28;
                    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
                    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
                    const maxLum = 0.165;
                    const scale = lum > maxLum ? (maxLum / lum) : 1;
                    const toHex = v => Math.max(10, Math.min(255, Math.round(v * scale))).toString(16).padStart(2, '0');
                    const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
                    immToneCache.set(url, hex);
                    resolve(hex);
                } catch {
                    immToneCache.set(url, '#16161a');
                    resolve('#16161a');
                }
            };
            img.onerror = () => { immToneCache.set(url, '#16161a'); resolve('#16161a'); };
            img.src = url;
        });
        const syncImmersiveNativeBars = (panelEl) => {
            const target = panelEl || curPanel;
            const det = target?.querySelector('#sf-mu-detail');
            if (muDetailOpen && muGlassTheme === 'immersive') {
                const _pl = getActivePlaylist(); const tr = _pl.tracks[playlistsState.idx] || _pl.tracks[0] || null;
                const cov = tr ? (tr.cover || tr.pic || '') : '';
                const initTone = (cov && immToneCache.get(cov)) || '#16161a';
                if (det) det.style.setProperty('--sf-imm-tone', initTone);
                S.setNativeBarColor?.(initTone);
                if (cov && !immToneCache.has(cov)) {
                    sampleCoverTone(cov).then(hex => {
                        if (!muDetailOpen || muGlassTheme !== 'immersive') return;
                        const _pl2 = getActivePlaylist(); const nowTr = _pl2.tracks[playlistsState.idx] || _pl2.tracks[0] || null;
                        if ((nowTr?.cover || nowTr?.pic || '') !== cov) return;
                        const d2 = (panelEl || curPanel)?.querySelector('#sf-mu-detail');
                        if (d2) d2.style.setProperty('--sf-imm-tone', hex);
                        S.setNativeBarColor?.(hex);
                    });
                }
            } else if (d.getElementById('wr-hud')?.classList.contains('sf-mu-full')) {
                S.setNativeBarColor?.('#ffffff');
            } else {
                S.setNativeBarColor?.(null);
            }
        };
        let discoverData = { loaded: false, loading: false, recSongs: [], reserveSongs: [], albums: [], artists: [], curatedPlaylists: [], charts: [], playlistsWithCover: [], userPlaylists: [], neteaseLikedTracks: [], dailySongs: [], fmSongs: [], simiMixSongs: [] };
        try {
            const up = JSON.parse(w.localStorage.getItem(NCM_USER_PLS_KEY) || '[]');
            if (Array.isArray(up) && up.length) discoverData.userPlaylists = up;
        } catch {}
        const saveUserPlaylistsCache = () => {
            try { w.localStorage.setItem(NCM_USER_PLS_KEY, JSON.stringify(discoverData.userPlaylists || [])); } catch {}
        };
        try {
            const dc = JSON.parse(w.localStorage.getItem(DISCOVER_CACHE_KEY) || '{}');
            if (dc?.ts && Date.now() - dc.ts < 6 * 3600 * 1000 && Array.isArray(dc.recSongs) && dc.recSongs.length) {
                discoverData.recSongs = dc.recSongs;
                discoverData.albums = dc.albums || [];
                discoverData.artists = dc.artists || [];
                discoverData.curatedPlaylists = dc.curatedPlaylists || [];
                discoverData.charts = dc.charts || [];
            }
        } catch {}
        const saveDiscoverCache = () => {
            try {
                w.localStorage.setItem(DISCOVER_CACHE_KEY, JSON.stringify({
                    ts: Date.now(), recSongs: discoverData.recSongs, albums: discoverData.albums,
                    artists: discoverData.artists, curatedPlaylists: discoverData.curatedPlaylists, charts: discoverData.charts
                }));
            } catch {}
        };

        let shownRecKeys = new Set(), shownAlbumIds = new Set(), shownArtistNames = new Set();
        let openHomePlaylist = null, openLocalPlaylistView = null, openLikedView = false, openArtistView = null, openFollowedArtistsView = false;
        let plSelectMode = false, plSelectedIds = new Set();
        let libSearchQuery = '', lastSearchKeyword = '', lastSearchResults = [], lastSearchArtists = [], searchPage = 1, loadingMoreFlag = false;
        let qrPollTimer = 0, qrModalOpen = false, loginMethod = 'qr', activeNcmNode = ncmAccount.customApi || DEFAULT_NCM_NODES[0], qrSessionNode = '', qrSessionKey = '', qrScannedInfo = { nickname: '', avatar: '' };
        let plEditState = { open: false, mode: 'new', targetId: '', name: '', cover: '' };
        let actionMenuState = null, gestureCleanup = null;

        const fmtTime = s => !Number.isFinite(s) || s < 0 ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
        const fmtRem = (c, dur) => (!Number.isFinite(dur) || dur <= 0) ? '-0:00' : `-${fmtTime(Math.max(0, dur - c))}`;
        const normalizePicUrl = u => {
            if (!u || typeof u !== 'string') return '';
            let s = u.trim();
            if (s.startsWith('data:')) return s;
            s = s.replace(/^http:\/\//i, 'https://');
            if (/type=pic/i.test(s)) {
                if (!/cover=/i.test(s)) s += '&cover=500';
                if (!/size=/i.test(s)) s += '&size=500';
                return s;
            }
            if (/music\.126\.net/i.test(s)) {
                if (/param=\d+y\d+/i.test(s)) s = s.replace(/param=\d+y\d+/i, 'param=1000y1000');
                else s += (s.includes('?') ? '&' : '?') + 'param=1000y1000';
            }
            if (/mzstatic\.com/i.test(s)) s = s.replace(/\/\d+x\d+bb\./i, '/1000x1000bb.');
            return s;
        };
        const pickArtistAvatar = (artObj, fallback = '') => {
            const p1 = artObj?.picUrl && !EMPTY_ARTIST_PIC_RE.test(artObj.picUrl) ? normalizePicUrl(artObj.picUrl) : '';
            const p2 = artObj?.img1v1Url && !EMPTY_ARTIST_PIC_RE.test(artObj.img1v1Url) ? normalizePicUrl(artObj.img1v1Url) : '';
            return p1 || p2 || normalizePicUrl(fallback) || '';
        };
        const imgTag = (src, alt = '') => src ? `<img src="${src}" alt="${alt}" referrerpolicy="no-referrer" onerror="this.style.display='none'">` : ICONS.note;

        const makeTrackObj = ({ title, artist, album = '', albumId = '', url = '', pic = '', picId = '', lrc = '', neteaseId = '', localKey = '' }) => {
            const p = normalizePicUrl(String(pic || '').trim());
            return {
                id: w.crypto?.randomUUID?.() || `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title: String(title || 'Unknown').trim(), artist: String(artist || 'Unknown').trim(),
                album: String(album || '').trim(), albumId: String(albumId || '').trim(),
                url: String(url || '').trim(), pic: p, cover: p, picId: String(picId || '').trim(), lrc: String(lrc || '').trim(),
                neteaseId: String(neteaseId || '').trim(), source: 'netease', localKey: String(localKey || '')
            };
        };
        const mapNcmSong = s => makeTrackObj({
            title: s.name,
            artist: (s.ar || s.artists || []).map(a => a.name).join(' / '),
            album: s.al?.name || s.album?.name || '',
            albumId: String(s.al?.id || s.album?.id || ''),
            pic: normalizePicUrl(s.al?.picUrl || s.album?.picUrl || ''),
            neteaseId: String(s.id || '')
        });
        const extractNeteaseId = t => {
            if (t?.neteaseId && /^\d+$/.test(String(t.neteaseId))) return String(t.neteaseId);
            const m = String(t?.url || '').match(/[?&]id=(\d+)/);
            return m ? m[1] : '';
        };

        function compressImageFile(file) {
            return new Promise((resolve, reject) => {
                const rd = new w.FileReader();
                rd.onload = () => {
                    const img = new w.Image();
                    img.onload = () => {
                        const max = 520, scale = Math.min(1, max / Math.max(img.width, img.height));
                        const cw = Math.round(img.width * scale), ch = Math.round(img.height * scale);
                        const cv = d.createElement('canvas'); cv.width = cw; cv.height = ch;
                        cv.getContext('2d').drawImage(img, 0, 0, cw, ch);
                        resolve(cv.toDataURL('image/jpeg', 0.84));
                    };
                    img.onerror = reject; img.src = rd.result;
                };
                rd.onerror = reject; rd.readAsDataURL(file);
            });
        }

        async function fetchWithTimeout(url, ms = 5000, opts = {}) {
            const ctrl = new w.AbortController(), t = setTimeout(() => ctrl.abort(), ms);
            try { const r = await w.fetch(url, { signal: ctrl.signal, cache: 'no-store', ...opts }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; }
            finally { clearTimeout(t); }
        }
        const isValidNcmResp = j => !!(j && (j.code === 200 || j.data || j.result || j.playlists || j.playlist || j.profile || j.album || j.albums || j.songs || j.hotSongs || j.hotAlbums || j.artists || j.list || j.lrc || j.yrc || j.recommend || j.weekData || j.allData));
        async function ncmApiOn(base, path, cookieOverride = null, timeoutMs = 5000) {
            let u = `${normalizeApiBase(base)}${path}`;
            if (!u.includes('realIP=')) u += (u.includes('?') ? '&' : '?') + 'realIP=116.25.146.177';
            const ck = cookieOverride === false ? '' : (typeof cookieOverride === 'string' ? cookieOverride : ncmAccount.cookie);
            if (ck) u += `&cookie=${encodeURIComponent(cleanNcmCookie(ck))}`;
            else if (!u.includes('noCookie=')) u += '&noCookie=true';
            return await (await fetchWithTimeout(u, timeoutMs)).json();
        }
        async function ncmApi(path, cookieOverride = null) {
            const primary = normalizeApiBase(ncmAccount.customApi || DEFAULT_NCM_NODES[0]);
            try {
                const j = await ncmApiOn(primary, path, cookieOverride, 5200);
                if (isValidNcmResp(j)) { activeNcmNode = primary; return j; }
            } catch {}
            const fallbacks = DEFAULT_NCM_NODES.filter(n => normalizeApiBase(n) !== primary);
            try {
                return await Promise.any(fallbacks.map(async base => {
                    const j = await ncmApiOn(base, path, cookieOverride, 3800);
                    if (!isValidNcmResp(j)) throw new Error('invalid');
                    activeNcmNode = base;
                    return j;
                }));
            } catch {
                throw new Error('Node unavailable');
            }
        }

        async function enrichTrackCovers(tracks, fastOnly = false) {
            const need = tracks.filter(t => !t.pic || /type=pic/i.test(t.pic));
            if (!need.length) return;
            const ids = [...new Set(need.map(t => extractNeteaseId(t)).filter(Boolean))].slice(0, 30);
            if (ids.length) {
                try {
                    const j = await ncmApi(`/song/detail?ids=${ids.join(',')}`, false);
                    const picMap = new Map();
                    (j?.songs || []).forEach(s => { const p = s.al?.picUrl || s.album?.picUrl; if (s.id && p) picMap.set(String(s.id), normalizePicUrl(p)); });
                    need.forEach(t => { const p = picMap.get(extractNeteaseId(t)); if (p) { t.pic = p; t.cover = p; } });
                } catch {}
            }
            if (fastOnly) return;
            const stillNeed = need.filter(t => !t.pic).slice(0, 10);
            await Promise.all(stillNeed.map(async t => {
                if (t.picId) {
                    try {
                        const j = await (await fetchWithTimeout(`${GD_API}?types=pic&source=netease&id=${encodeURIComponent(t.picId)}&size=500`, 3000)).json();
                        if (j?.url) { t.pic = normalizePicUrl(j.url); t.cover = t.pic; return; }
                    } catch {}
                }
                const nid = extractNeteaseId(t);
                if (nid) {
                    const p = `${METING_APIS[0]}?server=netease&type=pic&id=${encodeURIComponent(nid)}&cover=500`;
                    t.pic = p; t.cover = p;
                }
            }));
        }

        function parseLrc(text) {
            if (!text || typeof text !== 'string') return [];
            const trimmed = text.trim();
            if (!trimmed || /^<!doctype|^<html|^\{/i.test(trimmed)) return [];
            const lines = [];
            for (const raw of trimmed.split(/\r?\n/)) {
                const tags = [...raw.matchAll(/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
                if (tags.length) {
                    const content = raw.replace(/\[\d{1,3}:\d{2}(?:[.:](\d{1,3}))?\]/g, '').trim();
                    if (content) for (const m of tags) lines.push({ time: Number(m[1]) * 60 + Number(m[2]) + (m[3] ? Number(m[3].padEnd(3, '0')) / 1000 : 0), text: content });
                    continue;
                }
                const ym = raw.match(/^\[(\d+),(\d+)\](.*)$/);
                if (ym) {
                    const content = ym[3].replace(/\(\d+,\d+(?:,\d+)?\)/g, '').trim();
                    if (content) lines.push({ time: Number(ym[1]) / 1000, text: content });
                }
            }
            if (lines.length) return lines.sort((a, b) => a.time - b.time);
            const plain = trimmed.split(/\r?\n/).map(s => s.replace(/\[[^\]]*\]/g, '').trim()).filter(Boolean);
            return plain.length ? plain.map(s => ({ time: 0, text: s, plain: true })) : [];
        }
        async function metingFetch(type, id, forceOffset = 0) {
            const doOne = async base => {
                const sep = base.includes('?') ? '&' : '?';
                const text = await (await fetchWithTimeout(`${base}${sep}server=netease&type=${type}&id=${encodeURIComponent(id)}`, 3600)).text();
                if (type === 'lrc') return text;
                const j = JSON.parse(text);
                if (!j || (Array.isArray(j) && !j.length)) throw new Error('empty');
                return j;
            };
            if (forceOffset === 0) {
                try {
                    return await Promise.any(METING_APIS.map(async (base, idx) => {
                        const res = await doOne(base);
                        activeMetingIdx = idx;
                        return res;
                    }));
                } catch { throw new Error('Unavailable'); }
            }
            let lastErr = null;
            for (let off = forceOffset; off < METING_APIS.length + forceOffset; off++) {
                const idx = (activeMetingIdx + off) % METING_APIS.length;
                try { const res = await doOne(METING_APIS[idx]); activeMetingIdx = idx; return res; }
                catch (e) { lastErr = e; }
            }
            throw lastErr || new Error('Unavailable');
        }

        async function fetchPlaylistTracksSmart(pid, limit = 1000) {
            const ncmAllTask = (async () => {
                const j = await ncmApi(`/playlist/track/all?id=${encodeURIComponent(pid)}&limit=${limit}&offset=0`);
                const songs = j?.songs || [];
                if (!songs.length) throw 0;
                return songs.map(mapNcmSong);
            })();
            const ncmDetailTask = (async () => {
                const j = await ncmApi(`/playlist/detail?id=${encodeURIComponent(pid)}`);
                const tracks = j?.playlist?.tracks || [];
                if (!tracks.length) throw 0;
                return tracks.slice(0, limit).map(mapNcmSong);
            })();
            const metingTask = (async () => {
                const dt = await metingFetch('playlist', pid);
                const arr = (Array.isArray(dt) ? dt : []).slice(0, limit).map(it => makeTrackObj({
                    title: it.name || it.title, artist: it.artist || it.author, album: it.album || '',
                    url: it.url || '', pic: normalizePicUrl(it.pic || ''), lrc: it.lrc || '',
                    neteaseId: String(it.id || '') || extractNeteaseId(it)
                }));
                if (!arr.length) throw 0;
                return arr;
            })();
            return Promise.any([ncmAllTask, ncmDetailTask, metingTask]).catch(() => []);
        }

        async function searchArtistsOnly(keyword) {
            try {
                const j = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(keyword)}&type=100&limit=6`, false);
                return (j?.result?.artists || []).map(a => ({
                    id: String(a.id || ''),
                    name: a.name || '',
                    cover: pickArtistAvatar(a),
                    sub: 'Artist'
                })).filter(a => a.name);
            } catch { return []; }
        }

        async function searchNeteaseOnly(keyword, page = 1) {
            const q = encodeURIComponent(keyword);
            const ncmTask = ncmApi(`/cloudsearch?keywords=${q}&limit=25&offset=${(page - 1) * 25}`, false).then(j => {
                const direct = (j?.result?.songs || []).map(mapNcmSong);
                if (!direct.length) throw 0;
                return direct;
            });
            const gdNcm = fetchWithTimeout(`${GD_API}?types=search&source=netease&name=${q}&count=25&pages=${page}`, 3500)
                .then(r => r.json())
                .then(arr => {
                    if (!Array.isArray(arr) || !arr.length) throw 0;
                    return arr.map(it => makeTrackObj({ title: it.name, artist: Array.isArray(it.artist) ? it.artist.join(' / ') : it.artist, album: it.album || '', neteaseId: String(it.id || ''), picId: it.pic_id || '' }));
                });
            const vkNcm = fetchWithTimeout(`https://api.vkeys.cn/v2/music/netease?word=${q}&page=${page}&num=20`, 3500)
                .then(r => r.json())
                .then(j => {
                    const arr = Array.isArray(j?.data) ? j.data : [];
                    if (!arr.length) throw 0;
                    return arr.map(it => makeTrackObj({
                        title: it.song || it.name, artist: it.singer || it.artist || '', album: it.album || '',
                        url: (it.url && /^https?:\/\//i.test(it.url)) ? it.url.replace(/^http:/, 'https:') : '',
                        pic: normalizePicUrl(it.cover || it.pic || ''), neteaseId: String(it.id || '')
                    }));
                });
            const vkQq = page === 1 ? fetchWithTimeout(`https://api.vkeys.cn/v2/music/tencent?word=${q}&num=20`, 3500)
                .then(r => r.json())
                .then(j => {
                    const arr = Array.isArray(j?.data) ? j.data : [];
                    if (!arr.length) throw 0;
                    return arr.map(it => makeTrackObj({
                        title: it.song || it.name, artist: it.singer || it.artist || '', album: it.album || '',
                        url: (it.url && /^https?:\/\//i.test(it.url)) ? it.url.replace(/^http:/, 'https:') : '',
                        pic: normalizePicUrl(it.cover || it.pic || '')
                    }));
                }) : Promise.reject(0);

            const merged = await Promise.any([ncmTask, gdNcm, vkNcm, vkQq]).catch(() => []);
            if (!merged.length && page === 1) throw new Error('No results');
            await enrichTrackCovers(merged.slice(0, 16), false).catch(() => {});
            return dedupeTracks(merged);
        }

        async function resolveFullSongFallback(track, step = 1) {
            const nid = extractNeteaseId(track);
            const q = encodeURIComponent(`${track.title} ${track.artist}`.trim());
            if (step === 1 && nid) {
                try {
                    const j = await (await fetchWithTimeout(`${GD_AUDIO_API}?types=url&source=netease&id=${encodeURIComponent(nid)}&br=320`, 3600)).json();
                    if (j?.url && /^https?:\/\//i.test(j.url) && j.url !== audio.src) return j.url.replace(/^http:/, 'https:');
                } catch {}
                try {
                    const j = await ncmApi(`/song/url/v1?id=${encodeURIComponent(nid)}&level=exhigh`);
                    const d0 = j?.data?.[0];
                    if (d0?.url && /^https?:\/\//i.test(d0.url) && !d0.freeTrialInfo && d0.url !== audio.src) return d0.url.replace(/^http:/, 'https:');
                } catch {}
            }
            if (step <= 2) {
                try {
                    const j = await (await fetchWithTimeout(`https://music-dl.sayqz.com/api/?type=aggregateSearch&keyword=${q}`, 3600)).json();
                    const h = (j?.data?.results || []).find(x => x.url && /^https?:\/\//i.test(x.url) && x.url !== audio.src);
                    if (h?.url) return h.url.replace(/^http:/, 'https:');
                } catch {}
            }
            if (step <= 3) {
                for (const src of ['kuwo', 'migu', 'joox']) {
                    try {
                        const arr = await (await fetchWithTimeout(`${GD_AUDIO_API}?types=search&source=${src}&name=${q}&count=3&pages=1`, 3500)).json();
                        if (Array.isArray(arr) && arr.length) {
                            const d0 = await (await fetchWithTimeout(`${GD_AUDIO_API}?types=url&source=${src}&id=${encodeURIComponent(arr[0].id)}&br=320`, 3500)).json();
                            if (d0?.url && /^https?:\/\//i.test(d0.url) && d0.url !== audio.src) return d0.url.replace(/^http:/, 'https:');
                        }
                    } catch {}
                }
            }
            if (step <= 4) {
                try {
                    const j = await (await fetchWithTimeout(`https://api.vkeys.cn/v2/music/tencent?word=${q}`, 3500)).json();
                    const h = Array.isArray(j?.data) ? j.data.find(x => x.url) : null;
                    if (h?.url && h.url !== audio.src) return h.url.replace(/^http:/, 'https:');
                } catch {}
            }
            if (step <= 5 && nid) return `https://music.163.com/song/media/outer/url?id=${encodeURIComponent(nid)}.mp3`;
            return '';
        }

        function renderLyricsListDOM() {
            const box = curPanel?.querySelector('#sf-mu-lrc-scroll');
            if (!box) return;
            box.replaceChildren();
            if (!parsedLyrics.length) { box.innerHTML = '<div class="sf-mu-lrc-line active" style="font-size:18px;opacity:0.55;">No Lyrics</div>'; return; }
            parsedLyrics.forEach((ln, idx) => {
                const div = d.createElement('div');
                div.className = 'sf-mu-lrc-line' + (idx === activeLrcIdx || ln.plain ? ' active' : '');
                div.textContent = ln.text;
                div.addEventListener('click', () => { if (!ln.plain && Number.isFinite(audio.duration) && audio.duration > 0) { audio.currentTime = ln.time; if (audio.paused) audio.play().catch(() => {}); } });
                box.appendChild(div);
            });
            box.querySelector('.sf-mu-lrc-line.active')?.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
        function renderLyricsAt(sec) {
            let newIdx = -1;
            if (!parsedLyrics.length) curLyricText = audio.src ? 'Playing' : 'Music';
            else if (parsedLyrics[0]?.plain) { newIdx = 0; curLyricText = parsedLyrics[0].text || ''; }
            else {
                let lo = 0, hi = parsedLyrics.length - 1, ans = 0;
                while (lo <= hi) { const mid = (lo + hi) >> 1; if (parsedLyrics[mid].time <= sec + 0.18) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
                newIdx = ans; curLyricText = parsedLyrics[ans]?.text || '';
            }
            if (newIdx !== activeLrcIdx) {
                activeLrcIdx = newIdx;
                const box = curPanel?.querySelector('#sf-mu-lrc-scroll');
                if (box && !parsedLyrics[0]?.plain) {
                    box.querySelectorAll('.sf-mu-lrc-line').forEach((el, i) => el.classList.toggle('active', i === activeLrcIdx));
                    if (muDetailOpen && (muLyricsMode || muGlassTheme === 'immersive')) box.querySelector('.sf-mu-lrc-line.active')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
            S.emit('music:update');
        }
        async function loadTrackLyrics(track) {
            if (!track) { parsedLyrics = []; activeLrcIdx = -1; renderLyricsListDOM(); renderLyricsAt(0); return; }
            const tKey = trackKey(track);
            const cached = lyricsCache.get(tKey);
            if (cached?.length) {
                parsedLyrics = cached; activeLrcIdx = -1; renderLyricsListDOM(); renderLyricsAt(audio.currentTime || 0);
                return;
            }
            parsedLyrics = []; activeLrcIdx = -1; renderLyricsListDOM(); renderLyricsAt(0);
            const isSameCurTrack = () => trackKey(getActivePlaylist().tracks[playlistsState.idx]) === tKey;
            const cleanTitle = String(track.title || '').replace(/\s*[\(（\[【][^\)）\]】]*(?:live|feat|ft\.|remix|ver\.|版|伴奏|纯音乐)[^\)）\]】]*[\)）\]】]/gi, '').trim() || track.title;
            const mainArtist = (track.artist && track.artist !== '本地音乐' && track.artist !== 'Unknown') ? (splitArtists(track.artist)[0] || track.artist) : '';
            const queryStr = `${cleanTitle} ${mainArtist}`.trim();

            try {
                let raw = '', plainFallback = '';
                const acceptRaw = text => {
                    if (!text || typeof text !== 'string') return '';
                    const parsed = parseLrc(text);
                    if (!parsed.length) return '';
                    if (parsed[0].plain) { if (!plainFallback) plainFallback = text; return ''; }
                    return text;
                };

                if (track.lrc && /^https?:\/\//i.test(track.lrc)) {
                    raw = acceptRaw(await (await fetchWithTimeout(track.lrc, 3600)).text().catch(() => ''));
                } else if (track.lrc && track.lrc.includes('[')) {
                    raw = acceptRaw(track.lrc);
                }

                if (!raw) {
                    let nid = extractNeteaseId(track);
                    if (!nid && queryStr) {
                        try {
                            const sr = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(queryStr)}&limit=3`, false);
                            const hit = sr?.result?.songs?.[0];
                            if (hit?.id) nid = String(hit.id);
                        } catch {}
                    }

                    const tasks = [];
                    const pushSyncTask = p => tasks.push(p.then(txt => { const ok = acceptRaw(txt); if (!ok) throw 0; return ok; }));

                    if (nid) {
                        pushSyncTask(ncmApi(`/lyric?id=${encodeURIComponent(nid)}`, false).then(j => j?.lrc?.lyric || j?.klyric?.lyric || ''));
                        pushSyncTask(ncmApi(`/lyric/new?id=${encodeURIComponent(nid)}`, false).then(j => j?.lrc?.lyric || j?.yrc?.lyric || ''));
                        METING_APIS.forEach(base => {
                            const sep = base.includes('?') ? '&' : '?';
                            pushSyncTask(fetchWithTimeout(`${base}${sep}server=netease&type=lrc&id=${encodeURIComponent(nid)}`, 3600).then(r => r.text()));
                        });
                        pushSyncTask(fetchWithTimeout(`${GD_API}?types=lyric&source=netease&id=${encodeURIComponent(nid)}`, 3600).then(r => r.json()).then(j => j?.lyric || ''));
                    }

                    if (cleanTitle) {
                        if (mainArtist) {
                            pushSyncTask(fetchWithTimeout(`https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(mainArtist)}`, 3800).then(r => r.json()).then(j => {
                                if (j?.plainLyrics && !plainFallback) plainFallback = j.plainLyrics;
                                return j?.syncedLyrics || '';
                            }));
                            pushSyncTask(fetchWithTimeout(`https://api.lrc.cx/lyrics?title=${encodeURIComponent(cleanTitle)}&artist=${encodeURIComponent(mainArtist)}`, 3800).then(r => r.text()));
                        }
                        pushSyncTask(fetchWithTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(queryStr)}`, 3800).then(r => r.json()).then(arr => {
                            if (!Array.isArray(arr) || !arr.length) return '';
                            const hit = arr.find(x => x.syncedLyrics) || arr[0];
                            if (hit?.plainLyrics && !plainFallback) plainFallback = hit.plainLyrics;
                            return hit?.syncedLyrics || '';
                        }));
                        pushSyncTask(fetchWithTimeout(`https://music-dl.sayqz.com/api/?type=aggregateSearch&keyword=${encodeURIComponent(queryStr)}`, 3600).then(r => r.json()).then(async j => {
                            const hit = (j?.data?.results || []).find(x => x.lrc);
                            if (!hit?.lrc) return '';
                            return /^https?:\/\//i.test(hit.lrc) ? await (await fetchWithTimeout(hit.lrc, 3200)).text() : hit.lrc;
                        }));
                        ['netease', 'kugou'].forEach(src => {
                            pushSyncTask(fetchWithTimeout(`${GD_API}?types=search&source=${src}&name=${encodeURIComponent(queryStr)}&count=3&pages=1`, 3600).then(r => r.json()).then(async arr => {
                                const id = Array.isArray(arr) && arr[0]?.id;
                                if (!id) return '';
                                const lj = await (await fetchWithTimeout(`${GD_API}?types=lyric&source=${src}&id=${encodeURIComponent(id)}`, 3200)).json();
                                return lj?.lyric || '';
                            }));
                        });
                    }
                    if (tasks.length) raw = await Promise.any(tasks).catch(() => '');
                }

                const finalParsed = parseLrc(raw || plainFallback);
                if (finalParsed.length) {
                    lyricsCache.set(tKey, finalParsed);
                    if (isSameCurTrack()) {
                        parsedLyrics = finalParsed;
                        activeLrcIdx = -1;
                        renderLyricsListDOM();
                        renderLyricsAt(audio.currentTime || 0);
                    }
                }
            } catch {}
        }

        function syncPlayIcons() {
            if (!curPanel) return;
            const playing = !audio.paused && !!audio.src, track = getActivePlaylist().tracks[playlistsState.idx] || getActivePlaylist().tracks[0] || null;
            const mBtn = curPanel.querySelector('#sf-mu-mini-play'); if (mBtn) mBtn.innerHTML = playing ? MI.pause(20) : MI.play(20);
            const dBtn = curPanel.querySelector('#sf-mu-det-play'); if (dBtn) dBtn.innerHTML = playing ? MI.pause(42) : MI.play(42);
            const immBtn = curPanel.querySelector('#sf-mu-imm-play'); if (immBtn) immBtn.innerHTML = playing ? MI.pause(24) : MI.play(24);
            curPanel.querySelectorAll('.sf-mu-row[data-tid]').forEach(r => r.classList.toggle('is-active', !!(track && r.dataset.tid === track.id)));
        }
        function playTrackAt(index, autoplay = true, targetPlaylistId = '') {
            if (targetPlaylistId) playlistsState.activeId = targetPlaylistId;
            const list = getActivePlaylist().tracks; if (!list.length) return;
            playlistsState.idx = ((index % list.length) + list.length) % list.length;
            const track = list[playlistsState.idx];
            const myGen = ++playSessionGen;
            pushRecent(track.id); bumpPlayCount(track); saveMusic(); retryStep = 0; trialSwapCount = 0;
            if (currentAudioBlobUrl) { w.URL.revokeObjectURL(currentAudioBlobUrl); currentAudioBlobUrl = null; }

            if (track.localKey) {
                dbGet(track.localKey).then(blob => {
                    if (myGen !== playSessionGen) return;
                    if (!blob) return showToast('Local audio expired');
                    currentAudioBlobUrl = w.URL.createObjectURL(blob);
                    audio.src = currentAudioBlobUrl;
                    S.emit('hud:refresh', 'music'); S.emit('music:update'); loadTrackLyrics(track);
                    if (autoplay) audio.play().then(() => { syncPlayIcons(); S.emit('music:update'); }).catch(() => {});
                }).catch(() => showToast('Failed to read local audio'));
                return;
            }

            const nid = extractNeteaseId(track);
            if (nid) track.neteaseId = nid;
            const directUrl = (track.url && /^https?:\/\//i.test(track.url))
                ? track.url.replace(/^http:/, 'https:')
                : (nid ? `https://musicapi.qijieya.cn/meting/?server=netease&type=url&id=${encodeURIComponent(nid)}` : '');

            if (!directUrl) {
                resolveFullSongFallback(track, 1).then(matchedUrl => {
                    if (myGen !== playSessionGen) return;
                    if (!matchedUrl) return showToast('Track unavailable');
                    track.url = matchedUrl; saveMusic();
                    audio.src = matchedUrl;
                    if (autoplay) audio.play().then(() => { syncPlayIcons(); S.emit('music:update'); }).catch(() => {});
                });
                S.emit('hud:refresh', 'music'); S.emit('music:update'); loadTrackLyrics(track);
                return;
            }

            audio.src = directUrl;
            if (autoplay) audio.play().then(() => { syncPlayIcons(); S.emit('music:update'); }).catch(() => { syncPlayIcons(); });

            if (nid && (!track.pic || /type=pic/i.test(track.pic))) {
                enrichTrackCovers([track], true).then(() => { if (myGen === playSessionGen) { saveMusic(); S.emit('hud:refresh', 'music'); S.emit('music:update'); } }).catch(() => {});
            }
            S.emit('hud:refresh', 'music');
            S.emit('music:update');
            loadTrackLyrics(track);
        }
        function playNextTrack(step = 1) {
            const list = getActivePlaylist().tracks; if (!list.length) return;
            if (playlistsState.mode === 'shuffle' && list.length > 1) { let nxt = playlistsState.idx; while (nxt === playlistsState.idx) nxt = Math.floor(Math.random() * list.length); playTrackAt(nxt, true); }
            else playTrackAt(playlistsState.idx + step, true);
        }
        function togglePlay() {
            const list = getActivePlaylist().tracks;
            if (!list.length) return showToast('Queue is empty');
            if (!audio.src) return playTrackAt(playlistsState.idx, true);
            if (audio.paused) audio.play().catch(() => {}); else audio.pause();
        }
        function playTrackNow(track, targetPlId = playlistsState.activeId) {
            const pl = playlistsState.playlists.find(p => p.id === targetPlId) || getActivePlaylist();
            const idx = addTrackUnique(pl, track); saveMusic(); playTrackAt(idx, true, pl.id);
        }

        async function syncUserByUid(uid, silent = false) {
            if (!uid) return 0;
            let gotPlaylists = [];
            const mapList = arr => (arr || []).map(p => ({ id: String(p.id), name: (p.name || '').trim() || 'Playlist', cover: normalizePicUrl(p.coverImgUrl), sub: `${p.trackCount || 0} Tracks` }));

            try {
                const j = await ncmApi(`/user/playlist?uid=${encodeURIComponent(uid)}&limit=50`);
                gotPlaylists = mapList(j?.playlist);
            } catch {}

            if (!gotPlaylists.length) {
                const rawUrl = `https://music.163.com/api/user/playlist/?offset=0&limit=50&uid=${encodeURIComponent(uid)}`;
                try {
                    const j = await Promise.any([
                        fetchWithTimeout(`https://api.allorigins.win/raw?url=${encodeURIComponent(rawUrl)}`, 4500).then(r => r.json()),
                        fetchWithTimeout(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(rawUrl)}`, 4500).then(r => r.json())
                    ]);
                    if (Array.isArray(j?.playlist) && j.playlist.length) {
                        gotPlaylists = mapList(j.playlist);
                        const creator = j.playlist[0]?.creator;
                        if (creator?.nickname && (!ncmAccount.nickname || ncmAccount.nickname.startsWith('UID '))) {
                            ncmAccount.nickname = creator.nickname;
                            if (creator.avatarUrl) ncmAccount.avatar = normalizePicUrl(creator.avatarUrl);
                            saveNcm();
                        }
                    }
                } catch {}
            }

            if (gotPlaylists.length) {
                discoverData.userPlaylists = gotPlaylists;
                saveUserPlaylistsCache();
                fetchPlaylistTracksSmart(gotPlaylists[0].id, 30).then(arr => {
                    if (arr.length) discoverData.neteaseLikedTracks = arr;
                }).catch(() => {});
            }

            try {
                const recRes = await ncmApi(`/user/record?uid=${encodeURIComponent(uid)}&type=1`);
                const recSongs = (recRes?.weekData || []).map(x => mapNcmSong(x.song || x)).filter(Boolean);
                if (recSongs.length) {
                    discoverData.neteaseLikedTracks = dedupeTracks([...recSongs, ...(discoverData.neteaseLikedTracks || [])]).slice(0, 40);
                }
            } catch {}

            if (!silent) showToast(gotPlaylists.length ? `Synced ${gotPlaylists.length} playlists` : 'No public playlists found');
            return gotPlaylists.length;
        }

        async function resolvePlaylistIdFromInput(rawInput) {
            const direct = String(rawInput || '').match(/(?:id=|playlist\/)(\d{5,})/) || String(rawInput || '').match(/^\s*(\d{5,})\s*$/);
            if (direct) return direct[1];
            const urlMatch = String(rawInput || '').match(/https?:\/\/[^\s)）"']+/i);
            if (!urlMatch) return '';
            const shortUrl = urlMatch[0];
            try {
                const resolved = await Promise.any([
                    fetchWithTimeout(`https://api.allorigins.win/get?url=${encodeURIComponent(shortUrl)}`, 4500).then(r => r.json()).then(j => {
                        const hit = (j?.status?.url || '') + ' ' + (j?.contents || '');
                        const m = hit.match(/(?:id=|playlist\/)(\d{5,})/);
                        if (!m) throw 0;
                        return m[1];
                    }),
                    fetchWithTimeout(`https://unshorten.me/json/${encodeURIComponent(shortUrl)}`, 4500).then(r => r.json()).then(j => {
                        const m = String(j?.resolved_url || '').match(/(?:id=|playlist\/)(\d{5,})/);
                        if (!m) throw 0;
                        return m[1];
                    })
                ]);
                return resolved;
            } catch {
                return '';
            }
        }
        async function importPlaylistById(rawInput) {
            showToast('Loading playlist…');
            const pid = await resolvePlaylistIdFromInput(rawInput);
            if (!pid) return showToast('Invalid playlist link or ID');
            try {
                const tracks = await fetchPlaylistTracksSmart(pid, 1000);
                if (!tracks.length) return showToast('Playlist is private or unavailable');
                saveNcmPlTracksCache(pid, tracks);
                const meta = { id: pid, name: `Playlist #${pid.slice(-4)}`, cover: tracks[0].pic || '', sub: `${tracks.length} Tracks`, isAlbum: false };
                discoverData.userPlaylists = [meta, ...discoverData.userPlaylists.filter(p => p.id !== pid)];
                saveUserPlaylistsCache();
                openHomePlaylist = { ...meta, tracks, loading: false };
                qrModalOpen = false;
                showToast(`Imported ${tracks.length} tracks`);
                S.emit('hud:refresh', 'music');
            } catch { showToast('Failed to import playlist'); }
        }

        function buildUserTasteProfile() {
            const artistScores = new Map();
            const favTracks = [];
            const seenT = new Set();
            const bumpArtist = (artist, weight) => {
                if (!artist || artist === '本地音乐' || artist === 'Unknown') return;
                for (const a of splitArtists(artist)) {
                    if (dislikedData.artists.some(d => d.toLowerCase() === a.toLowerCase())) continue;
                    artistScores.set(a, (artistScores.get(a) || 0) + weight);
                }
            };
            likedArtists.forEach(a => bumpArtist(a.name, 8));
            playlistsState.playlists.forEach(p => p.tracks.forEach(t => {
                const isLiked = likedSongs.has(t.id);
                const cnt = playCounts[trackKey(t)] || 0;
                const isRecent = recentSongIds.includes(t.id);
                if (isLiked) bumpArtist(t.artist, 4);
                if (cnt > 0) bumpArtist(t.artist, Math.min(4, cnt));
                if (isRecent) bumpArtist(t.artist, 1);
                if ((isLiked || cnt >= 2 || isRecent) && extractNeteaseId(t) && !isTrackDisliked(t) && !seenT.has(trackKey(t))) {
                    seenT.add(trackKey(t));
                    favTracks.push({ track: t, score: (isLiked ? 10 : 0) + cnt + (isRecent ? 2 : 0) });
                }
            }));
            (discoverData.neteaseLikedTracks || []).forEach(t => {
                bumpArtist(t.artist, 3);
                if (extractNeteaseId(t) && !isTrackDisliked(t) && !seenT.has(trackKey(t))) {
                    seenT.add(trackKey(t));
                    favTracks.push({ track: t, score: 7 });
                }
            });
            favTracks.sort((a, b) => b.score - a.score);
            const favArtists = [...artistScores.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 8);
            return {
                favArtists,
                favArtistSet: new Set(favArtists.map(a => a.toLowerCase())),
                seedTracks: favTracks.slice(0, 12).map(x => x.track)
            };
        }

        async function loadRecommendedArtists(hintTracks = [], taste = null) {
            const profile = taste || buildUserTasteProfile();
            const pool = [], seen = new Set();
            const pushArt = obj => {
                const name = String(obj?.name || '').trim();
                if (!name) return;
                const k = name.toLowerCase();
                if (seen.has(k) || dislikedData.artists.some(d => d.toLowerCase() === k)) return;
                seen.add(k);
                pool.push({
                    id: obj.id ? String(obj.id) : '',
                    name,
                    sub: obj.sub || 'Artist',
                    cover: normalizePicUrl(obj.cover || '')
                });
            };

            const trackArtCovers = new Map();
            hintTracks.forEach(t => {
                splitArtists(t.artist).forEach(a => {
                    const k = a.toLowerCase();
                    if (t.pic && !trackArtCovers.has(k)) trackArtCovers.set(k, t.pic);
                });
            });

            const simiArtTasks = profile.favArtists.slice(0, 3).map(async favName => {
                try {
                    const sr = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(favName)}&type=100&limit=1`, false);
                    const hit = sr?.result?.artists?.[0];
                    if (!hit?.id) return [];
                    const simi = await ncmApi(`/simi/artist?id=${encodeURIComponent(hit.id)}`, false).catch(() => null);
                    return (simi?.artists || []).slice(0, 5).map(a => ({
                        id: a.id, name: a.name, sub: `Similar to ${favName}`, cover: pickArtistAvatar(a)
                    }));
                } catch { return []; }
            });

            const typeMap = { 1: 'C-Pop', 2: 'Western', 3: 'K-Pop', 4: 'J-Pop' };
            const randType = [1, 2, 3, 4][Math.floor(Math.random() * 4)];
            const randOff = [0, 15, 30, 45, 60][Math.floor(Math.random() * 5)];

            const [simiLists, topListRes, hotRes] = await Promise.all([
                Promise.all(simiArtTasks),
                ncmApi(`/toplist/artist?type=${randType}`, false).catch(() => null),
                ncmApi(`/top/artists?limit=30&offset=${randOff}`, false).catch(() => null)
            ]);

            simiLists.flat().sort(() => Math.random() - 0.5).slice(0, 5).forEach(a => pushArt(a));

            if (profile.favArtists.length) {
                const favSample = profile.favArtists[Math.floor(Math.random() * Math.min(3, profile.favArtists.length))];
                const followed = likedArtists.find(a => a.name.toLowerCase() === favSample.toLowerCase());
                pushArt({ name: favSample, sub: followed ? 'Following' : 'Frequent', cover: followed?.cover || trackArtCovers.get(favSample.toLowerCase()) || '' });
            }

            const rawCharts = [
                ...(topListRes?.list?.artists || []).map(a => ({ ...a, _sub: typeMap[randType] })),
                ...(hotRes?.artists || []).map(a => ({ ...a, _sub: 'Popular' }))
            ].sort(() => Math.random() - 0.5);
            const freshCharts = rawCharts.filter(a => !shownArtistNames.has(String(a.name || '').toLowerCase()));
            (freshCharts.length >= 4 ? freshCharts : rawCharts).slice(0, 6).forEach(a => pushArt({ id: a.id, name: a.name, sub: a._sub, cover: pickArtistAvatar(a) }));

            if (pool.length < 6) {
                SEED_ARTISTS.slice().sort(() => Math.random() - 0.5).forEach(s => pushArt({ name: s.name, sub: s.sub, cover: trackArtCovers.get(s.name.toLowerCase()) || '' }));
            }

            await Promise.all(pool.filter(x => !x.cover).slice(0, 10).map(async a => {
                try {
                    const j = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(a.name)}&type=100&limit=1`, false);
                    const hit = j?.result?.artists?.[0];
                    if (hit) { a.id = String(hit.id || ''); a.cover = pickArtistAvatar(hit); }
                } catch {}
                if (!a.cover) {
                    try {
                        const arr = await metingFetch('search', a.name);
                        const hit = Array.isArray(arr) ? arr.find(x => x.pic) : null;
                        if (hit?.pic) a.cover = normalizePicUrl(hit.pic);
                    } catch {}
                }
            }));

            const finalArts = pool.filter(x => x.cover).sort(() => Math.random() - 0.5).slice(0, 10);
            if (shownArtistNames.size > 90) shownArtistNames.clear();
            finalArts.forEach(a => shownArtistNames.add(a.name.toLowerCase()));
            discoverData.artists = finalArts.length ? finalArts : pool.slice(0, 10);
        }

        async function loadDiscoverData(force = false) {
            if (discoverData.loading || (discoverData.loaded && !force)) return;
            discoverData.loading = true;
            const refreshHome = () => { if (curPanel && (muSubTab === 'home' || muSubTab === 'mine')) S.emit('hud:refresh', 'music'); };

            try {
                if (ncmAccount.uid && (!discoverData.userPlaylists.length || force)) await syncUserByUid(ncmAccount.uid, true).catch(() => {});
                const picked = STYLE_SOURCES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
                const taste = buildUserTasteProfile();
                let pooledTracks = [], simiPool = [];
                const plCards = [], albumMap = new Map(), fallbackAlbumMap = new Map();

                const songTask = (async () => {
                    const subTasks = [];

                    const seedSample = taste.seedTracks.slice().sort(() => Math.random() - 0.5).slice(0, 4);
                    seedSample.forEach(seed => {
                        const sid = extractNeteaseId(seed);
                        if (!sid) return;
                        subTasks.push(ncmApi(`/simi/song?id=${encodeURIComponent(sid)}`, false).then(j => {
                            const simiSongs = (j?.songs || []).map(mapNcmSong).filter(t =>
                                !TASTE_EXCLUDE_RE.test(t.title + t.artist) && !isTrackDisliked(t)
                            );
                            simiPool.push(...simiSongs);
                            const diffArt = simiSongs.filter(t => !taste.favArtistSet.has((splitArtists(t.artist)[0] || t.artist).toLowerCase()));
                            pooledTracks.push(...(diffArt.length >= 3 ? diffArt : simiSongs).slice(0, 5));
                        }).catch(() => {}));
                    });

                    picked.forEach(src => {
                        subTasks.push((async () => {
                            let arr = await fetchPlaylistTracksSmart(src.id, 30);
                            arr = arr.filter(t => !TASTE_EXCLUDE_RE.test(t.title + t.artist) && !isTrackDisliked(t));
                            if (arr.length) {
                                const fresh = arr.filter(t => !shownRecKeys.has(trackKey(t)));
                                pooledTracks.push(...(fresh.length >= 6 ? fresh : arr).sort(() => Math.random() - 0.5).slice(0, 9));
                                const cov = arr.find(x => x.pic)?.pic || '';
                                plCards.push({ id: src.id, name: src.name, sub: src.sub, cover: cov, isAlbum: false });
                                arr.slice(0, 8).forEach(t => {
                                    if (t.album && t.albumId && /^\d+$/.test(String(t.albumId)) && t.pic && !fallbackAlbumMap.has(t.albumId)) {
                                        fallbackAlbumMap.set(t.albumId, { id: String(t.albumId), name: t.album, sub: t.artist, cover: t.pic, isAlbum: true, _seedTracks: [t] });
                                    }
                                });
                            }
                        })());
                    });

                    if (ncmAccount.cookie) {
                        subTasks.push(ncmApi('/recommend/songs').then(j => {
                            const arr = (j?.data?.dailySongs || j?.recommend || []).map(mapNcmSong).filter(t => !isTrackDisliked(t));
                            if (arr.length) {
                                discoverData.dailySongs = arr;
                                pooledTracks.push(...arr.sort(() => Math.random() - 0.5).slice(0, 8));
                            }
                        }).catch(() => {}));
                        subTasks.push(ncmApi('/personal_fm').then(j => {
                            const arr = (j?.data || []).map(mapNcmSong).filter(t => !isTrackDisliked(t));
                            if (arr.length) {
                                discoverData.fmSongs = arr;
                                pooledTracks.push(...arr.slice(0, 3));
                            }
                        }).catch(() => {}));
                        subTasks.push(ncmApi('/recommend/resource').then(j => {
                            const pls = (j?.recommend || []).map(p => ({
                                id: String(p.id), name: p.name, sub: p.copywriter || 'Radar',
                                cover: normalizePicUrl(p.picUrl || ''), isAlbum: false
                            })).filter(p => p.id && p.cover);
                            if (pls.length) discoverData.curatedPlaylists = [...pls, ...discoverData.curatedPlaylists.filter(x => !pls.some(y => y.id === x.id))].slice(0, 22);
                        }).catch(() => {}));
                    }

                    await Promise.allSettled(subTasks);

                    if (simiPool.length) discoverData.simiMixSongs = dedupeTracks(simiPool).slice(0, 30);

                    if (!pooledTracks.length) {
                        const localPool = [];
                        playlistsState.playlists.forEach(p => localPool.push(...(p.tracks || [])));
                        pooledTracks = localPool;
                    }

                    const cleanPool = dedupeTracks(pooledTracks).filter(t => !isTrackDisliked(t));
                    const freshSongs = cleanPool.filter(t => !shownRecKeys.has(trackKey(t))).sort(() => Math.random() - 0.5);
                    const ordered = freshSongs.length >= 16 ? freshSongs : cleanPool.sort(() => Math.random() - 0.5);

                    const artCount = new Map(), finalSongs = [], overflow = [];
                    let favArtUsed = 0;
                    for (const t of ordered) {
                        const mainArt = (splitArtists(t.artist)[0] || t.artist || '').toLowerCase();
                        const isFavArt = taste.favArtistSet.has(mainArt);
                        const cnt = artCount.get(mainArt) || 0;
                        if (finalSongs.length < 16 && cnt < 1 && (!isFavArt || favArtUsed < 3)) {
                            artCount.set(mainArt, cnt + 1);
                            if (isFavArt) favArtUsed++;
                            finalSongs.push(t);
                        } else {
                            overflow.push(t);
                        }
                    }
                    while (finalSongs.length < 16 && overflow.length) finalSongs.push(overflow.shift());
                    discoverData.reserveSongs = overflow;

                    await enrichTrackCovers(finalSongs, true).catch(() => {});
                    if (shownRecKeys.size > 180) shownRecKeys.clear();
                    finalSongs.forEach(t => shownRecKeys.add(trackKey(t)));
                    discoverData.recSongs = finalSongs;
                    discoverData.playlistsWithCover = plCards.filter(x => x.cover);
                    refreshHome();
                })();

                const albumTask = (async () => {
                    const areas = ['EA', 'KR', 'JP', 'ZH', 'ALL'];
                    const area = areas[Math.floor(Math.random() * areas.length)];
                    let albumsRaw = [];
                    try { const j = await ncmApi(`/top/album?area=${area}&limit=16&timestamp=${Date.now()}`, false); albumsRaw = j?.monthData || j?.weekData || j?.albums || []; } catch {}
                    if (!albumsRaw.length) { try { const j = await ncmApi('/album/newest', false); albumsRaw = j?.albums || []; } catch {} }
                    for (const a of albumsRaw) {
                        const aid = String(a.id || '');
                        if (!aid || shownAlbumIds.has(aid) || !a.picUrl) continue;
                        const item = { id: aid, name: a.name, sub: (a.artists || [a.artist]).filter(Boolean).map(x => x.name).join(' / ') || 'Album', cover: normalizePicUrl(a.picUrl), isAlbum: true };
                        if (!isAlbumDisliked(item) && !albumMap.has(aid)) albumMap.set(aid, item);
                    }
                    let albArr = [...albumMap.values()].slice(0, 14);
                    if (!albArr.length) {
                        await songTask;
                        albArr = [...fallbackAlbumMap.values()].slice(0, 14);
                    }
                    if (!albArr.length && plCards.length) albArr = plCards;
                    if (shownAlbumIds.size > 100) shownAlbumIds.clear();
                    albArr.forEach(a => shownAlbumIds.add(a.id));
                    if (albArr.length) { discoverData.albums = albArr; refreshHome(); }
                })();

                const curatedTask = (async () => {
                    const cats = ['欧美', '华语', 'R&B/Soul', '电子', '日语'];
                    const cat = cats[Math.floor(Math.random() * cats.length)];
                    const [hqRes, perRes] = await Promise.all([
                        ncmApi(`/top/playlist/highquality?cat=${encodeURIComponent(cat)}&limit=16`, false).catch(() => null),
                        ncmApi('/personalized?limit=16', false).catch(() => null)
                    ]);
                    const mapPl = (p, isPers = false) => ({
                        id: String(p.id), name: p.name,
                        sub: isPers ? (p.copywriter || 'Featured') : `${p.tag || cat} · ${p.trackCount ? `${p.trackCount} Tracks` : 'Playlist'}`,
                        cover: normalizePicUrl(p.coverImgUrl || p.picUrl || ''), isAlbum: false
                    });
                    const combined = [...(hqRes?.playlists || []).map(p => mapPl(p, false)), ...(perRes?.result || []).map(p => mapPl(p, true))];
                    const seenIds = new Set();
                    const dedupedPls = combined.filter(p => { if (!p.id || !p.cover || seenIds.has(p.id)) return false; seenIds.add(p.id); return true; });
                    if (dedupedPls.length) { discoverData.curatedPlaylists = dedupedPls.slice(0, 16); refreshHome(); return; }

                    const mPls = await Promise.all(CURATED_PLAYLIST_SOURCES.map(async src => {
                        try {
                            const arr = await metingFetch('playlist', src.id);
                            const cov = Array.isArray(arr) ? arr.find(x => x.pic)?.pic : '';
                            return { ...src, cover: normalizePicUrl(cov || ''), isAlbum: false };
                        } catch { return { ...src, cover: '', isAlbum: false }; }
                    }));
                    discoverData.curatedPlaylists = mPls;
                    refreshHome();
                })();

                const chartTask = (async () => {
                    try {
                        const j = await ncmApi('/toplist', false);
                        const list = (j?.list || []).slice(0, 20).map(c => ({
                            id: String(c.id), name: c.name,
                            sub: c.updateFrequency || c.description?.slice(0, 18) || 'Top Chart',
                            cover: '', isAlbum: false, isChart: true
                        }));
                        if (list.length) { discoverData.charts = list; refreshHome(); return; }
                    } catch {}
                    discoverData.charts = STYLE_SOURCES.map(x => ({ ...x, cover: '', isAlbum: false, isChart: true }));
                    refreshHome();
                })();

                const artistTask = songTask.then(() => loadRecommendedArtists(discoverData.recSongs, taste)).then(refreshHome).catch(() => {});

                await Promise.allSettled([songTask, albumTask, curatedTask, chartTask, artistTask]);
                if (!discoverData.albums.length) {
                    if (fallbackAlbumMap.size) discoverData.albums = [...fallbackAlbumMap.values()].slice(0, 14);
                    else if (discoverData.curatedPlaylists.length) discoverData.albums = discoverData.curatedPlaylists.slice(0, 10);
                }
                discoverData.loaded = true;
                saveDiscoverCache();
            } finally {
                discoverData.loading = false;
                refreshHome();
            }
        }
        async function openNeteaseCollection(meta) {
            openArtistView = null;
            const cachedTracks = !meta.isAlbum && !meta._presetTracks ? ncmPlTracksCache[String(meta.id)] : null;
            openHomePlaylist = { id: meta.id || meta.name, name: meta.name, cover: normalizePicUrl(meta.cover), sub: meta.sub, isAlbum: !!meta.isAlbum, isChart: !!meta.isChart, tracks: [], allTracks: [], page: 1, loading: true, presetTracks: meta._presetTracks || null };
            if (Array.isArray(meta._presetTracks)) {
                openHomePlaylist.allTracks = meta._presetTracks;
                openHomePlaylist.tracks = meta._presetTracks.slice(0, 60);
                openHomePlaylist.loading = false;
                S.emit('hud:refresh', 'music');
                return;
            }
            if (Array.isArray(cachedTracks) && cachedTracks.length) {
                openHomePlaylist.allTracks = cachedTracks;
                openHomePlaylist.tracks = cachedTracks.slice(0, 40);
                if (!openHomePlaylist.cover && cachedTracks[0]?.pic) openHomePlaylist.cover = cachedTracks[0].pic;
                openHomePlaylist.loading = false;
                S.emit('hud:refresh', 'music');
                return;
            }
            S.emit('hud:refresh', 'music');
            try {
                let tracks = [];
                if (meta.isAlbum) {
                    let albId = /^\d+$/.test(String(meta.id || '')) ? String(meta.id) : '';
                    if (!albId) {
                        try {
                            const sr = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(`${meta.name} ${splitArtists(meta.sub)[0] || ''}`.trim())}&type=10&limit=3`, false);
                            const hit = (sr?.result?.albums || [])[0];
                            if (hit?.id) albId = String(hit.id);
                        } catch {}
                    }
                    if (albId) {
                        try {
                            const j = await ncmApi(`/album?id=${encodeURIComponent(albId)}`, false);
                            const albPic = normalizePicUrl(j?.album?.picUrl || meta.cover);
                            tracks = (j?.songs || []).map(s => makeTrackObj({
                                title: s.name,
                                artist: (s.ar || []).map(a => a.name).join(' / '),
                                album: j?.album?.name || meta.name,
                                albumId: albId,
                                pic: normalizePicUrl(s.al?.picUrl || '') || albPic,
                                neteaseId: String(s.id)
                            }));
                        } catch {}
                    }
                    if (!tracks.length) {
                        const searched = await searchNeteaseOnly(`${meta.name} ${splitArtists(meta.sub)[0] || ''}`.trim(), 1).catch(() => []);
                        const targetAlb = String(meta.name || '').trim().toLowerCase();
                        tracks = searched.filter(t => t.album && (t.album.toLowerCase() === targetAlb || t.album.toLowerCase().includes(targetAlb)));
                    }
                    if (!tracks.length && Array.isArray(meta._seedTracks)) tracks = meta._seedTracks;
                } else {
                    tracks = await fetchPlaylistTracksSmart(meta.id, 1000);
                }
                if (openHomePlaylist?.id === (meta.id || meta.name)) {
                    const deduped = dedupeTracks(tracks);
                    if (!meta.isAlbum && deduped.length) saveNcmPlTracksCache(meta.id, deduped);
                    openHomePlaylist.allTracks = deduped;
                    openHomePlaylist.tracks = deduped.slice(0, 40);
                    if (!openHomePlaylist.cover && openHomePlaylist.tracks[0]?.pic) openHomePlaylist.cover = openHomePlaylist.tracks[0].pic;
                    openHomePlaylist.loading = false; S.emit('hud:refresh', 'music');
                }
            } catch {
                if (openHomePlaylist?.id === (meta.id || meta.name)) { openHomePlaylist.loading = false; S.emit('hud:refresh', 'music'); }
                showToast(meta.isAlbum ? 'Failed to load album' : 'Failed to load playlist');
            }
        }

        async function openArtistPage(rawArtistName, presetCover = '', presetArtistId = '') {
            const artistName = splitArtists(rawArtistName)[0] || String(rawArtistName || '').trim();
            if (!artistName || artistName === '本地音乐' || artistName === 'Unknown') return showToast('No artist info');
            muDetailOpen = false;
            openHomePlaylist = null; openLocalPlaylistView = null; openLikedView = false; openFollowedArtistsView = false;
            openArtistView = { artistId: String(presetArtistId || ''), name: artistName, avatar: normalizePicUrl(presetCover || ''), tracks: [], albums: [], page: 1, loading: true };
            S.emit('hud:refresh', 'music');
            try {
                let artistId = String(presetArtistId || ''), avatar = normalizePicUrl(presetCover || ''), tracks = [], albums = [];

                if (!artistId) {
                    try {
                        const sRes = await ncmApi(`/cloudsearch?keywords=${encodeURIComponent(artistName)}&type=100&limit=5`, false);
                        const list = sRes?.result?.artists || [];
                        const hit = list.find(a => a.name.toLowerCase() === artistName.toLowerCase()) || list[0];
                        if (hit?.id) {
                            artistId = String(hit.id);
                            avatar = pickArtistAvatar(hit, avatar);
                        }
                    } catch {}
                }

                if (artistId) {
                    const [artRes, albRes] = await Promise.all([
                        ncmApi(`/artists?id=${encodeURIComponent(artistId)}`, false).catch(() => null),
                        ncmApi(`/artist/album?id=${encodeURIComponent(artistId)}&limit=12`, false).catch(() => null)
                    ]);
                    if (artRes?.artist) avatar = pickArtistAvatar(artRes.artist, avatar);
                    if (Array.isArray(artRes?.hotSongs)) tracks = artRes.hotSongs.map(mapNcmSong);
                    if (Array.isArray(albRes?.hotAlbums)) {
                        albums = albRes.hotAlbums.map(a => ({
                            id: String(a.id),
                            name: a.name,
                            sub: a.publishTime ? new Date(a.publishTime).getFullYear() + ' · Album' : (a.artist?.name || artistName),
                            cover: normalizePicUrl(a.picUrl),
                            isAlbum: true
                        })).filter(a => a.cover);
                    }
                }

                if (!tracks.length) {
                    const res = await searchNeteaseOnly(artistName, 1).catch(() => []);
                    tracks = res.filter(t => t.artist.toLowerCase().includes(artistName.toLowerCase()));
                    if (!tracks.length) tracks = res;
                    await enrichTrackCovers(tracks.slice(0, 20), false).catch(() => {});
                }

                if (!avatar && tracks[0]?.pic) avatar = tracks[0].pic;
                if (openArtistView?.name === artistName) {
                    openArtistView.artistId = artistId;
                    openArtistView.avatar = avatar;
                    openArtistView.tracks = dedupeTracks(tracks);
                    openArtistView.albums = albums;
                    openArtistView.loading = false;
                    S.emit('hud:refresh', 'music');
                }
            } catch {
                if (openArtistView?.name === artistName) { openArtistView.loading = false; S.emit('hud:refresh', 'music'); }
            }
        }

        function handleArtistClick(rawArtistName) {
            const arts = splitArtists(rawArtistName);
            if (!arts.length) return;
            if (arts.length === 1) return openArtistPage(arts[0]);
            actionMenuState = { type: 'pickArtist', artists: arts };
            render(curPanel, null);
        }

        async function loadMoreCurrentView() {
            if (loadingMoreFlag) return;
            if (openHomePlaylist && openHomePlaylist.allTracks?.length > openHomePlaylist.tracks.length) {
                loadingMoreFlag = true;
                const next = openHomePlaylist.allTracks.slice(openHomePlaylist.tracks.length, openHomePlaylist.tracks.length + 40);
                await enrichTrackCovers(next, true).catch(() => {});
                openHomePlaylist.tracks.push(...next);
                loadingMoreFlag = false;
                S.emit('hud:refresh', 'music');
            } else if (openArtistView && !openArtistView.loading) {
                loadingMoreFlag = true;
                openArtistView.page = (openArtistView.page || 1) + 1;
                try {
                    let more = [];
                    if (openArtistView.artistId) {
                        const j = await ncmApi(`/artist/songs?id=${encodeURIComponent(openArtistView.artistId)}&order=hot&limit=30&offset=${openArtistView.tracks.length}`, false).catch(() => null);
                        more = (j?.songs || []).map(mapNcmSong);
                    }
                    if (!more.length) more = await searchNeteaseOnly(openArtistView.name, openArtistView.page);
                    if (more.length) {
                        openArtistView.tracks = dedupeTracks([...openArtistView.tracks, ...more]);
                        S.emit('hud:refresh', 'music');
                    }
                } catch {}
                loadingMoreFlag = false;
            } else if (muSubTab === 'search' && lastSearchKeyword && !openArtistView && !openHomePlaylist) {
                loadingMoreFlag = true;
                searchPage++;
                try {
                    const more = await searchNeteaseOnly(lastSearchKeyword, searchPage);
                    if (more.length) {
                        lastSearchResults = dedupeTracks([...lastSearchResults, ...more]);
                        S.emit('hud:refresh', 'music');
                    }
                } catch {}
                loadingMoreFlag = false;
            }
        }

        function stopQrPoll() { if (qrPollTimer) { clearInterval(qrPollTimer); qrPollTimer = 0; } }
        async function completeNcmLogin(rawCookie, modal) {
            stopQrPoll();
            ncmAccount.cookie = cleanNcmCookie(rawCookie);
            ncmAccount.nickname = qrScannedInfo.nickname || ncmAccount.nickname || 'NetEase VIP';
            ncmAccount.avatar = qrScannedInfo.avatar || ncmAccount.avatar || '';
            try {
                const acc = await ncmApi(`/user/account?timestamp=${Date.now()}`);
                if (acc?.profile?.userId) {
                    ncmAccount.uid = String(acc.profile.userId); ncmAccount.nickname = acc.profile.nickname || ncmAccount.nickname;
                    ncmAccount.avatar = normalizePicUrl(acc.profile.avatarUrl) || ncmAccount.avatar; ncmAccount.vipType = acc.profile.vipType || acc.account?.vipType || 11;
                }
            } catch {}
            saveNcm(); qrModalOpen = false; modal?.classList.remove('open');
            showToast(`Connected: ${ncmAccount.nickname}`);
            loadDiscoverData(true); S.emit('hud:refresh', 'music');
        }
        async function pollQrOnce(modal) {
            if (!qrSessionNode || !qrSessionKey) return;
            const tipEl = modal?.querySelector('#sf-ncm-tip');
            try {
                const chk = await ncmApiOn(qrSessionNode, `/login/qr/check?key=${encodeURIComponent(qrSessionKey)}&timestamp=${Date.now()}&r=${Math.random().toString(36).slice(2)}`, false);
                if (chk.code === 800) { if (tipEl) tipEl.textContent = 'QR expired, tap to refresh'; stopQrPoll(); }
                else if (chk.code === 801) { if (tipEl) tipEl.textContent = 'Waiting for scan…'; }
                else if (chk.code === 802) {
                    if (chk.nickname) qrScannedInfo.nickname = chk.nickname;
                    if (chk.avatarUrl) qrScannedInfo.avatar = normalizePicUrl(chk.avatarUrl);
                    if (tipEl) tipEl.textContent = `Scanned (${qrScannedInfo.nickname || ''}), confirm in app`;
                } else if (chk.code === 803 || chk.cookie) await completeNcmLogin(chk.cookie || '', modal);
                else if (tipEl) tipEl.textContent = `Status ${chk.code ?? '?'}: ${chk.message || ''}`;
            } catch { if (tipEl) tipEl.textContent = 'Connection error'; }
        }
        async function startQrLogin(modal) {
            stopQrPoll(); qrSessionNode = ''; qrSessionKey = ''; qrScannedInfo = { nickname: '', avatar: '' };
            const qrBox = modal.querySelector('#sf-ncm-qr'), tipEl = modal.querySelector('#sf-ncm-tip');
            if (!qrBox) return;
            qrBox.innerHTML = '<span style="font-size:12px;color:#8e8e93;">Connecting…</span>';
            if (tipEl) tipEl.textContent = 'Scan with NetEase Cloud Music';
            const nodes = [...(ncmAccount.customApi ? [normalizeApiBase(ncmAccount.customApi)] : []), ...DEFAULT_NCM_NODES];
            for (const base of [...new Set(nodes)]) {
                try {
                    const kRes = await ncmApiOn(base, `/login/qr/key?timestamp=${Date.now()}`, false);
                    const unikey = kRes?.data?.unikey;
                    if (!unikey) continue;
                    const cRes = await ncmApiOn(base, `/login/qr/create?key=${encodeURIComponent(unikey)}&qrimg=true&timestamp=${Date.now()}`, false);
                    if (!cRes?.data?.qrimg) continue;
                    qrSessionNode = base; activeNcmNode = base; qrSessionKey = unikey;
                    qrBox.innerHTML = `<img src="${cRes.data.qrimg}" alt="QR">`;
                    qrPollTimer = setInterval(() => { if (qrModalOpen && loginMethod === 'qr') pollQrOnce(modal); else stopQrPoll(); }, 1800);
                    return;
                } catch {}
            }
            qrBox.innerHTML = '<span style="font-size:12px;color:#fa233b;padding:12px;text-align:center;">Node unavailable</span>';
            if (tipEl) tipEl.textContent = 'Try Cookie or UID Sync';
        }

        function attachLongPress(el, onLong) {
            let timer = 0, sx = 0, sy = 0, fired = false;
            const clear = () => { if (timer) { clearTimeout(timer); timer = 0; } };
            el.addEventListener('touchstart', e => { fired = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY; timer = setTimeout(() => { fired = true; onLong(); }, 460); }, { passive: true });
            el.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10) clear(); }, { passive: true });
            el.addEventListener('touchend', clear, { passive: true });
            el.addEventListener('touchcancel', clear, { passive: true });
            el.addEventListener('contextmenu', e => { e.preventDefault(); onLong(); });
            return () => fired;
        }

        function dislikeSong(track) {
            dislikedData.keys = [...new Set([...dislikedData.keys, trackKey(track)])].slice(-300); saveDisliked();
            discoverData.recSongs = discoverData.recSongs.filter(x => trackKey(x) !== trackKey(track));
            if (discoverData.reserveSongs.length) {
                const next = discoverData.reserveSongs.find(x => !isTrackDisliked(x));
                if (next) { discoverData.reserveSongs = discoverData.reserveSongs.filter(x => x !== next); discoverData.recSongs.push(next); }
            }
            showToast(`Hidden: ${track.title}`); S.emit('hud:refresh', 'music');
        }
        function dislikeArtist(rawArtist) {
            const art = splitArtists(rawArtist)[0] || String(rawArtist || '').trim();
            if (!art) return;
            if (!dislikedData.artists.some(a => a.toLowerCase() === art.toLowerCase())) { dislikedData.artists.push(art); saveDisliked(); }
            discoverData.recSongs = discoverData.recSongs.filter(x => !isTrackDisliked(x));
            discoverData.albums = discoverData.albums.filter(a => !isAlbumDisliked(a));
            discoverData.artists = discoverData.artists.filter(a => a.name.toLowerCase() !== art.toLowerCase());
            while (discoverData.recSongs.length < 16 && discoverData.reserveSongs.length) { const nxt = discoverData.reserveSongs.shift(); if (nxt && !isTrackDisliked(nxt)) discoverData.recSongs.push(nxt); }
            showToast(`Hidden artist: ${art}`); S.emit('hud:refresh', 'music');
        }
        function dislikeAlbum(alb) {
            dislikedData.albumIds = [...new Set([...dislikedData.albumIds, String(alb.id)])].slice(-200); saveDisliked();
            discoverData.albums = discoverData.albums.filter(a => String(a.id) !== String(alb.id));
            showToast(`Hidden album: ${alb.name}`); S.emit('hud:refresh', 'music');
        }

        function getAvaFallback() {
            if ((ncmAccount.cookie || ncmAccount.uid) && ncmAccount.avatar) return ncmAccount.avatar;
            if (S.bars?.getUserInfo) return S.bars.getUserInfo().ava || '';
            const im = d.querySelector('#user_avatar_block .avatar.selected img, #persona_controls .avatar.selected img');
            return im?.getAttribute('src') ? im.src : '';
        }
        function renderRow(item, curTrack, onPlay, opts = {}) {
            const isCur = !!(curTrack && trackKey(curTrack) === trackKey(item));
            const selectMode = !!opts.selectMode;
            const isSel = selectMode && plSelectedIds.has(item.id);
            const row = d.createElement('div'); row.className = 'sf-mu-row' + (isCur ? ' is-active' : ''); row.dataset.tid = item.id;
            if (selectMode) {
                const chk = d.createElement('div'); chk.className = 'sf-mu-chk' + (isSel ? ' on' : ''); chk.innerHTML = isSel ? MI.check : '';
                row.appendChild(chk);
            } else if (typeof opts.rank === 'number') {
                const rk = d.createElement('div'); rk.className = 'sf-mu-row-rank'; rk.textContent = String(opts.rank);
                row.appendChild(rk);
            }
            const th = d.createElement('div'); th.className = 'sf-mu-thumb'; th.innerHTML = imgTag(normalizePicUrl(item.pic));
            const meta = d.createElement('div'); meta.className = 'sf-mu-row-meta';
            const nm = d.createElement('div'); nm.className = 'sf-mu-row-name'; nm.textContent = item.title;
            const sb = d.createElement('div'); sb.className = 'sf-mu-row-sub'; sb.textContent = item.artist || 'Unknown';
            meta.append(nm, sb);
            row.append(th, meta);
            if (!selectMode) {
                const moreBtn = d.createElement('button'); moreBtn.type = 'button'; moreBtn.className = 'sf-mu-row-act'; moreBtn.style.color = '#8e8e93'; moreBtn.innerHTML = MI.more(17);
                moreBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    actionMenuState = { type: 'trackOpt', item, plId: opts.plId || '', index: opts.index ?? -1, onRemove: opts.onRemove || null };
                    render(curPanel, opts.closeHud);
                });
                row.appendChild(moreBtn);
            }
            let didLong = () => false;
            if (!selectMode) {
                didLong = attachLongPress(row, () => {
                    actionMenuState = { type: 'trackOpt', item, plId: opts.plId || '', index: opts.index ?? -1, onRemove: opts.onRemove || null };
                    render(curPanel, opts.closeHud);
                });
            }
            row.addEventListener('click', () => {
                if (didLong()) return;
                if (selectMode) {
                    if (plSelectedIds.has(item.id)) plSelectedIds.delete(item.id); else plSelectedIds.add(item.id);
                    render(curPanel, opts.closeHud);
                    return;
                }
                if (isCur && audio.src) togglePlay(); else onPlay();
            });
            return row;
        }
        function makeSqCard(title, sub, pic, onClick, onLong = null, round = false) {
            const card = d.createElement('div'); card.className = 'sf-mu-sq-card';
            const cov = d.createElement('div'); cov.className = 'sf-mu-sq-cov' + (round ? ' round' : ''); cov.innerHTML = imgTag(normalizePicUrl(pic));
            const tEl = d.createElement('div'); tEl.className = 'sf-mu-sq-ttl'; tEl.textContent = title;
            const sEl = d.createElement('div'); sEl.className = 'sf-mu-sq-sub'; sEl.textContent = sub || '';
            card.append(cov, tEl, sEl);
            let didLong = () => false;
            if (onLong) didLong = attachLongPress(card, onLong);
            card.addEventListener('click', () => { if (!didLong()) onClick(); });
            return card;
        }
        function makeGrid2Card(title, sub, pic, onClick) {
            const card = d.createElement('div'); card.className = 'sf-mu-grid2-card';
            const cov = d.createElement('div'); cov.className = 'sf-mu-grid2-cov'; cov.innerHTML = imgTag(normalizePicUrl(pic));
            const tEl = d.createElement('div'); tEl.className = 'sf-mu-grid2-ttl'; tEl.textContent = title;
            const sEl = d.createElement('div'); sEl.className = 'sf-mu-grid2-sub'; sEl.textContent = sub || '';
            card.append(cov, tEl, sEl);
            card.addEventListener('click', onClick);
            return card;
        }

        function setupGestures(panel, closeHud) {
            const bot = panel.closest('#wr-bot');
            if (!bot || gestureCleanup) return;
            let pStartY = 0, pPulling = false, pDist = 0, sStartX = 0, sStartY = 0, sIgnore = false;

            const onScroll = () => {
                if (bot.scrollTop + bot.clientHeight >= bot.scrollHeight - 160) loadMoreCurrentView();
            };
            bot.addEventListener('scroll', onScroll, { passive: true });

            const onTouchStart = e => {
                if (e.touches.length !== 1) return;
                const t = e.touches[0], tgt = e.target;
                sStartX = t.clientX; sStartY = t.clientY;
                sIgnore = !!tgt.closest('.sf-mu-col-scroll, .sf-mu-hscroll, input[type="range"], .sf-ncm-card');
                if (muSubTab === 'home' && !openHomePlaylist && !openArtistView && !muDetailOpen && bot.scrollTop <= 2) { pStartY = t.clientY; pPulling = true; pDist = 0; }
            };
            const onTouchMove = e => {
                if (!pPulling) return;
                pDist = e.touches[0].clientY - pStartY;
                const ptr = curPanel?.querySelector('#sf-mu-ptr');
                if (ptr && pDist > 8 && bot.scrollTop <= 2) {
                    const h = Math.min(52, Math.round(pDist * 0.45));
                    ptr.style.height = h + 'px'; ptr.style.opacity = String(Math.min(1, h / 36));
                    ptr.textContent = h >= 42 ? 'Release to refresh' : 'Pull to refresh';
                }
            };
            const onTouchEnd = async e => {
                if (pPulling) {
                    pPulling = false;
                    const ptr = curPanel?.querySelector('#sf-mu-ptr');
                    if (pDist >= 92 && muSubTab === 'home' && !openHomePlaylist && !openArtistView) {
                        if (ptr) { ptr.style.height = '38px'; ptr.style.opacity = '1'; ptr.textContent = 'Refreshing…'; }
                        await loadDiscoverData(true);
                    } else if (ptr) { ptr.style.height = '0px'; ptr.style.opacity = '0'; }
                    pDist = 0;
                }
                if (sIgnore || !e.changedTouches?.[0]) return;
                const dx = e.changedTouches[0].clientX - sStartX, dy = e.changedTouches[0].clientY - sStartY;
                if (dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.45) {
                    if (actionMenuState) { e.stopPropagation(); actionMenuState = null; render(curPanel, closeHud); }
                    else if (muQueueOpen) { e.stopPropagation(); muQueueOpen = false; curPanel?.querySelector('#sf-mu-qsheet')?.classList.remove('open'); }
                    else if (muDetailOpen) { e.stopPropagation(); muDetailOpen = false; curPanel?.querySelector('#sf-mu-detail')?.classList.remove('open'); syncImmersiveNativeBars(curPanel); }
                    else if (openArtistView) { e.stopPropagation(); openArtistView = null; render(curPanel, closeHud); }
                    else if (openHomePlaylist) { e.stopPropagation(); openHomePlaylist = null; render(curPanel, closeHud); }
                    else if (openFollowedArtistsView) { e.stopPropagation(); openFollowedArtistsView = false; render(curPanel, closeHud); }
                    else if (openLikedView) { e.stopPropagation(); openLikedView = false; plSelectMode = false; plSelectedIds.clear(); render(curPanel, closeHud); }
                    else if (openLocalPlaylistView) { e.stopPropagation(); openLocalPlaylistView = null; plSelectMode = false; plSelectedIds.clear(); render(curPanel, closeHud); }
                    else { closeHud?.(); }
                }
            };

            const hud = panel.closest('#wr-hud') || bot;
            hud.addEventListener('touchstart', onTouchStart, { passive: true });
            hud.addEventListener('touchmove', onTouchMove, { passive: true });
            hud.addEventListener('touchend', onTouchEnd, { passive: true });
            gestureCleanup = () => {
                bot.removeEventListener('scroll', onScroll);
                hud.removeEventListener('touchstart', onTouchStart);
                hud.removeEventListener('touchmove', onTouchMove);
                hud.removeEventListener('touchend', onTouchEnd);
                gestureCleanup = null;
            };
        }

        function renderCollectionHeroView(viewBody, { cover, title, sub = '', tracks, loading, editable = false, roundCover = false, heartActive = false, heartLabel = '', onHeart = null, allowBatch = false, onBatchDelete = null, onBack, onEdit = null, onImportLocal = null, onPlayAll, onShuffleAll, onRenderList, extraSection = null }) {
            viewBody.innerHTML = `
                <div class="sf-mu-plv-top">
                    <button type="button" class="sf-mu-plv-btn" id="sf-plv-back">${MI.back}</button>
                    <div class="sf-mu-plv-ops">
                        ${editable ? `<button type="button" class="sf-mu-plv-btn" id="sf-plv-edit" title="Edit">${MI.edit}</button>` : ''}
                        ${onImportLocal ? `<button type="button" class="sf-mu-plv-btn" id="sf-plv-more" title="Import">${MI.more(20)}</button>` : ''}
                    </div>
                </div>
                <div class="sf-mu-plv-hero">
                    <div class="sf-mu-plv-aura" style="${cover ? `background-image:url('${normalizePicUrl(cover).replace(/'/g, '%27')}')` : ''}"></div>
                    <div class="sf-mu-plv-cov${roundCover ? ' round' : ''}" id="sf-plv-cov" style="${editable ? 'cursor:pointer;' : ''}">${imgTag(normalizePicUrl(cover))}</div>
                    <div class="sf-mu-plv-title" id="sf-plv-title" style="${editable ? 'cursor:pointer;' : ''}">${title}</div>
                    ${sub ? `<div class="sf-mu-plv-sub" id="sf-plv-sub">${sub}</div>` : ''}
                    <div class="sf-mu-plv-btns">
                        <button type="button" class="sf-mu-plv-act" id="sf-plv-play">${MI.play(16)}<span>Play</span></button>
                        <button type="button" class="sf-mu-plv-act" id="sf-plv-shuf">${MI.shuffle(24)}<span>Shuffle</span></button>
                    </div>
                    <div class="sf-mu-plv-bar">
                        <span class="sf-mu-plv-cnt">${loading ? 'Loading…' : `${tracks.length} Tracks`}</span>
                        <div class="sf-mu-plv-icons">
                            ${allowBatch && tracks.length ? `<button type="button" id="sf-plv-batch" class="${plSelectMode ? 'active' : ''}" title="Select">${MI.checkList}</button>` : ''}
                            ${onImportLocal ? `<button type="button" id="sf-plv-add" title="Import">${ICONS.plus}</button>` : ''}
                            ${onHeart ? `<button type="button" id="sf-plv-heart" class="${heartActive ? 'active' : ''}" title="${heartLabel}">${heartActive ? MI.heartF(18) : MI.heartO(18)}</button>` : ''}
                        </div>
                    </div>
                </div>
                ${plSelectMode && allowBatch ? `
                <div class="sf-mu-selbar">
                    <span style="font-size:12.5px;font-weight:700;color:#111;">${plSelectedIds.size} / ${tracks.length} Selected</span>
                    <div style="display:flex;gap:6px;">
                        <button type="button" class="sf-mu-selbar-btn" id="sf-sel-all">${plSelectedIds.size === tracks.length ? 'Deselect All' : 'Select All'}</button>
                        <button type="button" class="sf-mu-selbar-btn danger" id="sf-sel-del">Delete</button>
                    </div>
                </div>` : ''}
                <div id="sf-plv-extra"></div>
                <div class="sf-mu-list" id="sf-plv-tracks"></div>
            `;
            viewBody.querySelector('#sf-plv-back').addEventListener('click', onBack);
            if (editable && onEdit) {
                viewBody.querySelector('#sf-plv-edit')?.addEventListener('click', onEdit);
                viewBody.querySelector('#sf-plv-cov')?.addEventListener('click', onEdit);
                viewBody.querySelector('#sf-plv-title')?.addEventListener('click', onEdit);
            }
            if (onImportLocal) {
                viewBody.querySelector('#sf-plv-more')?.addEventListener('click', onImportLocal);
                viewBody.querySelector('#sf-plv-add')?.addEventListener('click', onImportLocal);
            }
            viewBody.querySelector('#sf-plv-batch')?.addEventListener('click', () => {
                plSelectMode = !plSelectMode;
                if (!plSelectMode) plSelectedIds.clear();
                render(curPanel, null);
            });
            viewBody.querySelector('#sf-sel-all')?.addEventListener('click', () => {
                if (plSelectedIds.size === tracks.length) plSelectedIds.clear();
                else tracks.forEach(t => plSelectedIds.add(t.id));
                render(curPanel, null);
            });
            viewBody.querySelector('#sf-sel-del')?.addEventListener('click', async () => {
                if (!plSelectedIds.size) return showToast('Select tracks first');
                if (onBatchDelete) await onBatchDelete([...plSelectedIds]);
            });
            viewBody.querySelector('#sf-plv-play').addEventListener('click', () => { if (tracks.length) onPlayAll(); else showToast('No tracks'); });
            viewBody.querySelector('#sf-plv-shuf').addEventListener('click', () => { if (tracks.length) onShuffleAll(); else showToast('No tracks'); });
            viewBody.querySelector('#sf-plv-heart')?.addEventListener('click', onHeart);
            if (extraSection) extraSection(viewBody.querySelector('#sf-plv-extra'));
            const listEl = viewBody.querySelector('#sf-plv-tracks');
            if (loading) listEl.innerHTML = '<div style="padding:24px 0;color:#8e8e93;font-size:13px;text-align:center;">Loading…</div>';
            else if (!tracks.length) listEl.innerHTML = '<div style="padding:24px 0;color:#8e8e93;font-size:13px;text-align:center;">No Tracks</div>';
            else onRenderList(listEl);
        }

        function render(panel, closeHud) {
            curPanel = panel;
            if (!discoverData.loaded && !discoverData.loading) loadDiscoverData(false);
            const activePl = getActivePlaylist();
            const track = activePl.tracks[playlistsState.idx] || activePl.tracks[0] || null;
            const playing = !audio.paused && !!audio.src;
            const liked = !!(track && likedSongs.has(track.id));
            const allFlat = [], seen = new Set();
            playlistsState.playlists.forEach(p => p.tracks.forEach(t => { const k = trackKey(t); if (!seen.has(k)) { seen.add(k); allFlat.push({ t, pl: p }); } }));
            const likedItems = allFlat.filter(x => likedSongs.has(x.t.id));
            const latestLikedTrack = [...likedSongs].reverse().map(id => allFlat.find(x => x.t.id === id)?.t).find(Boolean) || likedItems[0]?.t || null;
            const recentItems = [];
            recentSongIds.forEach(id => { const hit = allFlat.find(x => x.t.id === id); if (hit) recentItems.push(hit); });
            const ava = getAvaFallback();
            const coverPic = track?.pic ? normalizePicUrl(track.pic) : '';
            const hasVipCookie = !!ncmAccount.cookie;
            const modeLabel = playlistsState.mode === 'one' ? '1' : playlistsState.mode === 'shuffle' ? 'S' : '';
            const curVol = playlistsState.volume ?? 0.8;

            panel.innerHTML = `
                <div class="sf-mu-wrap${muGlassTheme === 'liquid' ? ' sf-mu-liquid' : muGlassTheme === 'immersive' ? ' sf-mu-immersive' : ''}">
                    <div class="sf-mu-ptr" id="sf-mu-ptr">Pull to refresh</div>
                    <div id="sf-mu-view-body"></div>
                    <div class="sf-mu-float-area">
                        <div class="sf-mu-float-inner">
                            <div class="sf-mu-mini-pill" id="sf-mu-mini">
                                <div class="sf-mu-mini-cov">${imgTag(coverPic)}</div>
                                <div class="sf-mu-mini-meta">
                                    <div class="sf-mu-mini-title">${track ? track.title : 'Music'}</div>
                                    <div class="sf-mu-mini-sub">${track ? track.artist : 'Search or Play'}</div>
                                </div>
                                <button type="button" class="sf-mu-mini-btn" id="sf-mu-mini-play">${playing ? MI.pause(20) : MI.play(20)}</button>
                                <button type="button" class="sf-mu-mini-btn" id="sf-mu-mini-next">${MI.next(20)}</button>
                            </div>
                            <div class="sf-mu-nav-pill">
                                <button type="button" class="sf-mu-nav-btn${muSubTab === 'home' ? ' active' : ''}" data-mu-tab="home">${ICONS.home}</button>
                                <button type="button" class="sf-mu-nav-btn${muSubTab === 'search' ? ' active' : ''}" data-mu-tab="search">${ICONS.search}</button>
                                <button type="button" class="sf-mu-nav-btn${muSubTab === 'library' ? ' active' : ''}" data-mu-tab="library">${ICONS.library}</button>
                                <button type="button" class="sf-mu-nav-btn${muSubTab === 'mine' ? ' active' : ''}" data-mu-tab="mine">${ICONS.user}</button>
                            </div>
                        </div>
                    </div>

                    <div class="sf-mu-detail${muDetailOpen ? ' open' : ''}${muLyricsMode ? ' lrc-open' : ''}" id="sf-mu-detail">
                        <div class="sf-mu-det-aura" style="${coverPic ? `background-image:url('${coverPic.replace(/'/g, '%27')}')` : ''}"></div>
                        <div class="sf-mu-imm-bg" style="${coverPic ? `background-image:url('${coverPic.replace(/'/g, '%27')}')` : ''}"></div>
                        <div class="sf-mu-imm-top">
                            <div class="sf-mu-imm-cov" id="sf-mu-imm-cov">${imgTag(coverPic)}</div>
                            <div class="sf-mu-imm-bar">
                                <div class="sf-mu-imm-meta">
                                    <div class="sf-mu-imm-t">${track ? track.title : 'Not Playing'}</div>
                                    <div class="sf-mu-imm-a" id="sf-mu-imm-art"><span>${track ? track.artist : '—'}</span></div>
                                </div>
                                <div class="sf-mu-imm-ops">
                                    <button type="button" class="sf-mu-imm-btn" id="sf-mu-imm-play" title="Play/Pause">${playing ? MI.pause(24) : MI.play(24)}</button>
                                    <button type="button" class="sf-mu-imm-btn${liked ? ' liked' : ''}" id="sf-mu-imm-like" title="Favorite">${liked ? MI.heartF(22) : MI.heartO(22)}</button>
                                    <button type="button" class="sf-mu-imm-btn" id="sf-mu-imm-more" title="More">${MI.more(22)}</button>
                                </div>
                            </div>
                        </div>
                        <div class="sf-mu-grab" id="sf-mu-det-close"></div>
                        <div class="sf-mu-det-body">
                            <div class="sf-mu-det-cover-mode">
                                <div class="sf-mu-det-art" id="sf-mu-art-tap">${imgTag(coverPic)}</div>
                                <div class="sf-mu-det-meta-bar">
                                    <div class="sf-mu-det-meta-txt"><div class="t">${track ? track.title : 'Not Playing'}</div><div><span class="a" id="sf-mu-det-art-c">${track ? track.artist : '—'}</span></div></div>
                                    <button type="button" class="sf-mu-det-round${liked ? ' liked' : ''}" id="sf-mu-like-c">${liked ? MI.starF : MI.starO}</button>
                                    <button type="button" class="sf-mu-det-round" id="sf-mu-imp-c">${MI.more(20)}</button>
                                </div>
                            </div>
                            <div class="sf-mu-lrc-mode">
                                <div class="sf-mu-lrc-top">
                                    <div class="sf-mu-lrc-top-cov" id="sf-mu-lrc-cov-tap">${imgTag(coverPic)}</div>
                                    <div class="sf-mu-det-meta-txt"><div class="t" style="font-size:16px;">${track ? track.title : 'Not Playing'}</div><div><span class="a" id="sf-mu-det-art-l" style="font-size:13.5px;">${track ? track.artist : '—'}</span></div></div>
                                    <button type="button" class="sf-mu-det-round${liked ? ' liked' : ''}" id="sf-mu-like-l">${liked ? MI.starF : MI.starO}</button>
                                    <button type="button" class="sf-mu-det-round" id="sf-mu-imp-l">${MI.more(20)}</button>
                                </div>
                                <div class="sf-mu-lrc-scroll" id="sf-mu-lrc-scroll"></div>
                            </div>
                        </div>
                        <div class="sf-mu-det-ctrl">
                            <div class="sf-mu-det-prog">
                                <input type="range" class="wr-range" id="sf-mu-seek" min="0" max="${audio.duration || 100}" step="0.5" value="${audio.currentTime || 0}">
                                <div class="sf-mu-det-times"><span id="sf-mu-cur-t">${fmtTime(audio.currentTime)}</span><span id="sf-mu-dur-t">${fmtRem(audio.currentTime, audio.duration)}</span></div>
                            </div>
                            <div class="sf-mu-det-trans">
                                <button type="button" id="sf-mu-prev">${MI.bigPrev}</button>
                                <button type="button" id="sf-mu-det-play">${playing ? MI.pause(42) : MI.play(42)}</button>
                                <button type="button" id="sf-mu-next">${MI.bigNext}</button>
                            </div>
                            <div class="sf-mu-vol-row">
                                <button type="button" class="sf-mu-vol-btn" id="sf-mu-vol-min" title="Mute">${MI.vol0}</button>
                                <input type="range" class="wr-range" id="sf-mu-vol" min="0" max="1" step="0.02" value="${curVol}">
                                <button type="button" class="sf-mu-vol-btn" id="sf-mu-vol-max" title="Max">${MI.vol1}</button>
                            </div>
                            <div class="sf-mu-det-foot">
                                <button type="button" class="${muLyricsMode ? 'active' : ''}" id="sf-mu-toggle-lrc" title="Lyrics">${muLyricsMode ? MI.quoteOn : MI.quoteOff}</button>
                                <button type="button" id="sf-mu-airplay" title="Audio Output">${MI.airplay}</button>
                                <button type="button" id="sf-mu-det-imp" title="Playing Next">${MI.queue}${modeLabel ? `<span class="sf-mu-mode-badge">${modeLabel}</span>` : ''}</button>
                            </div>
                        </div>
                    </div>

                    <div class="sf-mu-qsheet${muQueueOpen ? ' open' : ''}" id="sf-mu-qsheet">
                        <div class="sf-mu-qcard">
                            <div class="sf-ncm-head">
                                <strong>Playing Next (${activePl.tracks.length})</strong>
                                <div style="display:flex;gap:8px;align-items:center;">
                                    <button type="button" class="sf-mu-selbar-btn" id="sf-mu-q-imp">+ Import</button>
                                    <button type="button" class="sf-ncm-x" id="sf-mu-q-close">×</button>
                                </div>
                            </div>
                            <div class="sf-mu-qmodes" id="sf-mu-qmodes">
                                <button type="button" class="sf-mu-qmode-btn${playlistsState.mode === 'loop' ? ' active' : ''}" data-qmode="loop">${MI.repeat(18)}<span>Repeat</span></button>
                                <button type="button" class="sf-mu-qmode-btn${playlistsState.mode === 'one' ? ' active' : ''}" data-qmode="one">${MI.repeatOne(18)}<span>Repeat One</span></button>
                                <button type="button" class="sf-mu-qmode-btn${playlistsState.mode === 'shuffle' ? ' active' : ''}" data-qmode="shuffle">${MI.shuffle(18)}<span>Shuffle</span></button>
                            </div>
                            <div class="sf-mu-qlist" id="sf-mu-qlist"></div>
                        </div>
                    </div>

                    <div class="sf-mu-actsheet${actionMenuState ? ' open' : ''}" id="sf-mu-actsheet">
                        <div class="sf-mu-act-card" id="sf-mu-act-card"></div>
                    </div>

                    <div id="sf-pledit-modal" class="${plEditState.open ? 'open' : ''}">
                        <div class="sf-ncm-card">
                            <div class="sf-ncm-head">
                                <strong>${plEditState.mode === 'new' ? 'New Playlist' : 'Edit Playlist'}</strong>
                                <button type="button" class="sf-ncm-x" id="sf-pledit-close">×</button>
                            </div>
                            <div class="sf-pledit-cov" id="sf-pledit-cov-pick">
                                ${plEditState.cover ? `<img src="${plEditState.cover}" alt="">` : '<span>Upload Cover</span>'}
                            </div>
                            <input type="text" class="sf-ncm-inp" id="sf-pledit-name" placeholder="Playlist Name" value="${plEditState.name}">
                            <button type="button" class="sf-ncm-prim dark" id="sf-pledit-save">Save</button>
                            ${plEditState.mode === 'edit' ? `<button type="button" class="sf-ncm-prim soft" id="sf-pledit-del">Delete Playlist</button>` : ''}
                        </div>
                    </div>

                    <div id="sf-ncm-modal" class="${qrModalOpen ? 'open' : ''}">
                        <div class="sf-ncm-card">
                            <div class="sf-ncm-head">
                                <strong>NetEase Cloud Music</strong>
                                <button type="button" class="sf-ncm-x" id="sf-ncm-close">×</button>
                            </div>
                            <div style="width:100%;display:flex;gap:7px;align-items:center;">
                                <input type="text" class="sf-ncm-inp" id="sf-ncm-api-inp" placeholder="Custom API" value="${ncmAccount.customApi || ''}" style="font-size:12px;">
                                <button type="button" id="sf-ncm-api-save" style="flex-shrink:0;border:0;background:#111;color:#fff;border-radius:11px;padding:10px 13px;font-size:12px;font-weight:700;cursor:pointer;">Connect</button>
                            </div>
                            <div class="sf-ncm-seg" id="sf-ncm-seg">
                                <button type="button" class="${loginMethod === 'cookie' ? 'active' : ''}" data-lm="cookie">Cookie</button>
                                <button type="button" class="${loginMethod === 'qr' ? 'active' : ''}" data-lm="qr">QR Code</button>
                                <button type="button" class="${loginMethod === 'uid' ? 'active' : ''}" data-lm="uid">UID Sync</button>
                            </div>
                            <div id="sf-ncm-login-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;"></div>
                            <div style="width:100%;padding-top:10px;border-top:1px solid rgba(0,0,0,0.06);display:flex;flex-direction:column;gap:8px;font-size:12px;color:#555;">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span style="font-weight:700;color:#111;">Cache</span>
                                    <button type="button" id="sf-ncm-clear-cache" style="border:0;background:rgba(250,35,59,0.1);color:#fa233b;border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">Clear Selected</button>
                                </div>
                                <div style="display:flex;flex-wrap:wrap;gap:10px;" id="sf-ncm-cache-opts">
                                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" value="discover" checked> Discover (${fmtBytes(getKeyBytes(DISCOVER_CACHE_KEY))})</label>
                                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" value="pls" checked> Playlists (${fmtBytes(getKeyBytes(NCM_PL_TRACKS_KEY) + getKeyBytes(NCM_USER_PLS_KEY))})</label>
                                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" value="lrc" checked> Lyrics (${lyricsCache.size})</label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const viewBody = panel.querySelector('#sf-mu-view-body');
            if (openArtistView) {
                const followed = isArtistFollowed(openArtistView.name);
                renderCollectionHeroView(viewBody, {
                    cover: openArtistView.avatar, title: openArtistView.name, sub: 'Artist',
                    tracks: openArtistView.tracks, loading: openArtistView.loading, editable: false, roundCover: true,
                    heartActive: followed, heartLabel: followed ? 'Following' : 'Follow',
                    onHeart: () => { toggleFollowArtist(openArtistView.name, openArtistView.avatar, openArtistView.artistId); render(panel, closeHud); },
                    onBack: () => { openArtistView = null; render(panel, closeHud); },
                    onPlayAll: () => {
                        const pl = getActivePlaylist(); openArtistView.tracks.forEach(t => addTrackUnique(pl, t)); saveMusic();
                        const idx = pl.tracks.findIndex(x => trackKey(x) === trackKey(openArtistView.tracks[0]));
                        playTrackAt(Math.max(0, idx), true, pl.id);
                    },
                    onShuffleAll: () => {
                        playlistsState.mode = 'shuffle'; saveMusic();
                        const pl = getActivePlaylist(); openArtistView.tracks.forEach(t => addTrackUnique(pl, t)); saveMusic();
                        const pick = openArtistView.tracks[Math.floor(Math.random() * openArtistView.tracks.length)];
                        const idx = pl.tracks.findIndex(x => trackKey(x) === trackKey(pick));
                        playTrackAt(Math.max(0, idx), true, pl.id);
                    },
                    extraSection: extraEl => {
                        if (!openArtistView.albums?.length) return;
                        extraEl.innerHTML = `<div class="sf-mu-fy-head" style="margin-top:4px;"><h3>Albums</h3></div><div class="sf-mu-hscroll" id="sf-art-albs"></div><div class="sf-mu-fy-head" style="margin-top:14px;"><h3>Top Songs</h3></div>`;
                        const row = extraEl.querySelector('#sf-art-albs');
                        openArtistView.albums.forEach(a => row.appendChild(makeSqCard(a.name, a.sub, a.cover, () => openNeteaseCollection(a))));
                    },
                    onRenderList: el => openArtistView.tracks.forEach(item => el.appendChild(renderRow(item, track, () => playTrackNow(item), { closeHud })))
                });
            } else if (openHomePlaylist) {
                const colSaved = isColSaved(openHomePlaylist.id);
                renderCollectionHeroView(viewBody, {
                    cover: openHomePlaylist.cover, title: openHomePlaylist.name,
                    sub: openHomePlaylist.sub || (openHomePlaylist.isAlbum ? 'Album' : 'Playlist'),
                    tracks: openHomePlaylist.tracks, loading: openHomePlaylist.loading, editable: false,
                    heartActive: colSaved, heartLabel: colSaved ? 'Saved' : 'Save',
                    onHeart: () => { toggleSaveCollection(openHomePlaylist); render(panel, closeHud); },
                    onBack: () => { openHomePlaylist = null; render(panel, closeHud); },
                    onPlayAll: () => {
                        const pl = getActivePlaylist(); openHomePlaylist.tracks.forEach(t => addTrackUnique(pl, t)); saveMusic();
                        const idx = pl.tracks.findIndex(x => trackKey(x) === trackKey(openHomePlaylist.tracks[0]));
                        playTrackAt(Math.max(0, idx), true, pl.id);
                    },
                    onShuffleAll: () => {
                        playlistsState.mode = 'shuffle'; saveMusic();
                        const pl = getActivePlaylist(); openHomePlaylist.tracks.forEach(t => addTrackUnique(pl, t)); saveMusic();
                        const pick = openHomePlaylist.tracks[Math.floor(Math.random() * openHomePlaylist.tracks.length)];
                        const idx = pl.tracks.findIndex(x => trackKey(x) === trackKey(pick));
                        playTrackAt(Math.max(0, idx), true, pl.id);
                    },
                    onRenderList: el => openHomePlaylist.tracks.forEach((item, i) => el.appendChild(renderRow(item, track, () => playTrackNow(item), { closeHud, rank: openHomePlaylist.isChart ? i + 1 : undefined })))
                });
            } else if (openFollowedArtistsView && muSubTab === 'library') {
                viewBody.innerHTML = `
                    <div class="sf-mu-lib-head">
                        <button type="button" class="sf-mu-lib-back" id="sf-fa-back">${MI.back}<span>Library</span></button>
                    </div>
                    <h2 class="sf-mu-page-title">Followed Artists</h2>
                    <div id="sf-fa-list" style="margin-top:8px;"></div>
                `;
                viewBody.querySelector('#sf-fa-back').addEventListener('click', () => { openFollowedArtistsView = false; render(panel, closeHud); });
                const faList = viewBody.querySelector('#sf-fa-list');
                if (!likedArtists.length) faList.innerHTML = '<div style="padding:24px 0;color:#8e8e93;font-size:13px;text-align:center;">No followed artists yet</div>';
                else likedArtists.forEach(art => {
                    const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                    r.innerHTML = `<div class="sf-mu-p2-cov" style="color:#8e8e93;">${imgTag(art.cover)}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">${art.name}</div><div class="sf-mu-p2-s">Following</div></div><button type="button" class="sf-mu-selbar-btn" style="font-size:11.5px;">Unfollow</button>`;
                    r.querySelector('button').addEventListener('click', e => { e.stopPropagation(); toggleFollowArtist(art.name); render(panel, closeHud); });
                    r.addEventListener('click', () => openArtistPage(art.name, art.cover, art.id || ''));
                    faList.appendChild(r);
                });
            } else if (openLikedView && muSubTab === 'library') {
                const lTracks = likedItems.map(x => x.t);
                renderCollectionHeroView(viewBody, {
                    cover: latestLikedTrack?.pic || '', title: 'Favorite Songs', sub: '',
                    tracks: lTracks, loading: false, editable: false, allowBatch: true,
                    onBatchDelete: ids => {
                        ids.forEach(id => likedSongs.delete(id));
                        persistLikes(); plSelectMode = false; plSelectedIds.clear();
                        showToast(`Removed ${ids.length} tracks`); render(panel, closeHud);
                    },
                    onBack: () => { openLikedView = false; plSelectMode = false; plSelectedIds.clear(); render(panel, closeHud); },
                    onPlayAll: () => playTrackAt(likedItems[0].pl.tracks.indexOf(likedItems[0].t), true, likedItems[0].pl.id),
                    onShuffleAll: () => {
                        playlistsState.mode = 'shuffle'; saveMusic();
                        const pick = likedItems[Math.floor(Math.random() * likedItems.length)];
                        playTrackAt(pick.pl.tracks.indexOf(pick.t), true, pick.pl.id);
                    },
                    onRenderList: el => likedItems.forEach(({ t, pl }) => el.appendChild(renderRow(t, track, () => playTrackAt(pl.tracks.indexOf(t), true, pl.id), {
                        closeHud, selectMode: plSelectMode,
                        onRemove: () => { likedSongs.delete(t.id); persistLikes(); render(panel, closeHud); }
                    })))
                });
            } else if (openLocalPlaylistView && muSubTab === 'library') {
                const pl = playlistsState.playlists.find(p => p.id === openLocalPlaylistView) || activePl;
                renderCollectionHeroView(viewBody, {
                    cover: pl.cover || pl.tracks.find(t => t.pic)?.pic || '', title: pl.name,
                    sub: '', tracks: pl.tracks, loading: false, editable: true, allowBatch: true,
                    onBatchDelete: async ids => {
                        const delSet = new Set(ids);
                        const curT = playlistsState.activeId === pl.id ? pl.tracks[playlistsState.idx] : null;
                        for (const t of pl.tracks) { if (delSet.has(t.id) && t.localKey) await dbDel(t.localKey); }
                        pl.tracks = pl.tracks.filter(t => !delSet.has(t.id));
                        if (curT && delSet.has(curT.id)) { audio.pause(); audio.removeAttribute('src'); playlistsState.idx = 0; }
                        else if (curT) playlistsState.idx = Math.max(0, pl.tracks.indexOf(curT));
                        plSelectMode = false; plSelectedIds.clear();
                        saveMusic(); showToast(`Deleted ${ids.length} tracks`); S.emit('music:update'); render(panel, closeHud);
                    },
                    onBack: () => { openLocalPlaylistView = null; plSelectMode = false; plSelectedIds.clear(); render(panel, closeHud); },
                    onEdit: () => {
                        plEditState = { open: true, mode: 'edit', targetId: pl.id, name: pl.name, cover: pl.cover || pl.tracks.find(t => t.pic)?.pic || '' };
                        render(panel, closeHud);
                    },
                    onImportLocal: () => { viewingPlaylistId = pl.id; muFileInput.click(); },
                    onPlayAll: () => playTrackAt(0, true, pl.id),
                    onShuffleAll: () => { playlistsState.mode = 'shuffle'; saveMusic(); playTrackAt(Math.floor(Math.random() * pl.tracks.length), true, pl.id); },
                    onRenderList: el => pl.tracks.forEach((item, i) => el.appendChild(renderRow(item, track, () => playTrackAt(i, true, pl.id), {
                        plId: pl.id, index: i, closeHud, selectMode: plSelectMode,
                        onRemove: async () => {
                            pl.tracks.splice(i, 1); if (item.localKey) await dbDel(item.localKey);
                            if (playlistsState.activeId === pl.id && i === playlistsState.idx) { audio.pause(); audio.removeAttribute('src'); playlistsState.idx = Math.max(0, Math.min(playlistsState.idx, pl.tracks.length - 1)); }
                            else if (playlistsState.activeId === pl.id && i < playlistsState.idx) playlistsState.idx--;
                            saveMusic(); S.emit('hud:refresh', 'music'); S.emit('music:update');
                        }
                    })))
                });
            } else if (muSubTab === 'home') {
                viewBody.innerHTML = `
                    <div class="sf-mu-page-head">
                        <h2 class="sf-mu-page-title">Music</h2>
                    </div>
                    <div class="sf-mu-home-tabs">
                        <button type="button" class="sf-mu-home-tab${muHomeView === 'foryou' ? ' active' : ''}" data-hv="foryou">For You</button>
                        <button type="button" class="sf-mu-home-tab${muHomeView === 'playlists' ? ' active' : ''}" data-hv="playlists">Playlists</button>
                        <button type="button" class="sf-mu-home-tab${muHomeView === 'charts' ? ' active' : ''}" data-hv="charts">Charts</button>
                    </div>
                    <div id="sf-mu-home-content"></div>
                `;
                viewBody.querySelectorAll('[data-hv]').forEach(b => b.addEventListener('click', () => { muHomeView = b.dataset.hv; render(panel, closeHud); }));
                const hc = viewBody.querySelector('#sf-mu-home-content');
                if (muHomeView === 'foryou') {
                    const songs = discoverData.recSongs;
                    if (songs.length) {
                        const sHead = d.createElement('div'); sHead.className = 'sf-mu-fy-head';
                        sHead.innerHTML = `<h3>Songs You'll Love</h3>`;
                        const colScroll = d.createElement('div'); colScroll.className = 'sf-mu-col-scroll';
                        for (let i = 0; i < songs.length; i += 4) {
                            const grp = d.createElement('div'); grp.className = 'sf-mu-col-group';
                            songs.slice(i, i + 4).forEach(t => {
                                const r = d.createElement('div'); r.className = 'sf-mu-fy-row';
                                r.innerHTML = `<div class="sf-mu-fy-cov">${imgTag(normalizePicUrl(t.pic))}</div><div class="sf-mu-fy-meta"><div class="sf-mu-fy-t">${t.title}</div><div class="sf-mu-fy-s">${t.artist}</div></div>`;
                                const didLong = attachLongPress(r, () => {
                                    actionMenuState = { type: 'song', item: t };
                                    render(panel, closeHud);
                                });
                                r.addEventListener('click', () => { if (!didLong()) playTrackNow(t); });
                                grp.appendChild(r);
                            });
                            colScroll.appendChild(grp);
                        }
                        hc.append(sHead, colScroll);
                    }
                    const albs = discoverData.albums;
                    if (albs.length || discoverData.dailySongs?.length || discoverData.fmSongs?.length || discoverData.simiMixSongs?.length) {
                        const pHead = d.createElement('div'); pHead.className = 'sf-mu-fy-head'; pHead.style.marginTop = '20px';
                        pHead.innerHTML = `<h3>Made for You</h3>`;
                        const row = d.createElement('div'); row.className = 'sf-mu-hscroll';
                        if (discoverData.dailySongs?.length) {
                            row.appendChild(makeSqCard('Daily Mix', 'Made for You', discoverData.dailySongs[0]?.pic || '', () => openNeteaseCollection({
                                id: 'ncm_daily', name: 'Daily Mix', sub: 'Made for You', cover: discoverData.dailySongs[0]?.pic || '', isAlbum: false, _presetTracks: discoverData.dailySongs
                            })));
                        }
                        if (discoverData.fmSongs?.length) {
                            row.appendChild(makeSqCard('Private FM', 'Personal Radio', discoverData.fmSongs[0]?.pic || '', () => openNeteaseCollection({
                                id: 'ncm_fm', name: 'Private FM', sub: 'Personal Radio', cover: discoverData.fmSongs[0]?.pic || '', isAlbum: false, _presetTracks: discoverData.fmSongs
                            })));
                        }
                        if (discoverData.simiMixSongs?.length) {
                            row.appendChild(makeSqCard('Similar Mix', 'Based on Your Taste', discoverData.simiMixSongs[0]?.pic || '', () => openNeteaseCollection({
                                id: 'ncm_simi', name: 'Similar Mix', sub: 'Based on Your Taste', cover: discoverData.simiMixSongs[0]?.pic || '', isAlbum: false, _presetTracks: discoverData.simiMixSongs
                            })));
                        }
                        albs.forEach(a => row.appendChild(makeSqCard(a.name, a.sub, a.cover, () => openNeteaseCollection(a), () => {
                            actionMenuState = { type: 'album', item: a };
                            render(panel, closeHud);
                        })));
                        hc.append(pHead, row);
                    }
                    const arts = discoverData.artists || [];
                    if (arts.length) {
                        const aHead = d.createElement('div'); aHead.className = 'sf-mu-fy-head'; aHead.style.marginTop = '20px';
                        aHead.innerHTML = `<h3>Recommended Artists</h3>`;
                        const aRow = d.createElement('div'); aRow.className = 'sf-mu-hscroll';
                        arts.forEach(art => aRow.appendChild(makeSqCard(art.name, art.sub, art.cover, () => openArtistPage(art.name, art.cover, art.id || ''), () => {
                            dislikeArtist(art.name);
                        }, true)));
                        hc.append(aHead, aRow);
                    }
                    if (discoverData.loading) hc.insertAdjacentHTML('beforeend', '<div style="font-size:12.5px;color:#8e8e93;padding:16px 0;">Loading…</div>');
                } else if (muHomeView === 'playlists') {
                    const grid = d.createElement('div'); grid.className = 'sf-mu-grid2';
                    const pls = discoverData.curatedPlaylists.length ? discoverData.curatedPlaylists : CURATED_PLAYLIST_SOURCES;
                    pls.forEach(p => grid.appendChild(makeGrid2Card(p.name, p.sub, p.cover, () => openNeteaseCollection(p))));
                    hc.appendChild(grid);
                } else {
                    const list = d.createElement('div'); list.className = 'sf-mu-chart-list';
                    const chartList = discoverData.charts.length ? discoverData.charts : STYLE_SOURCES;
                    chartList.forEach(ch => {
                        const r = d.createElement('div'); r.className = 'sf-mu-chart-row';
                        r.innerHTML = `<div class="sf-mu-chart-meta"><div class="sf-mu-chart-name">${ch.name}</div><div class="sf-mu-chart-sub">${ch.sub}</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => openNeteaseCollection({ ...ch, isChart: true }));
                        list.appendChild(r);
                    });
                    hc.appendChild(list);
                }
            } else if (muSubTab === 'search') {
                viewBody.innerHTML = `
                    <div class="sf-mu-page-head">
                        <h2 class="sf-mu-page-title">Search</h2>
                    </div>
                    <div class="sf-mu-lib-search" style="margin:2px 0 12px;">${ICONS.search}<input type="search" id="sf-mu-query" placeholder="Artists, Songs, Lyrics" value="${lastSearchKeyword}"></div>
                    <div id="sf-mu-search-arts"></div>
                    <div class="sf-mu-list" id="sf-mu-results"></div>
                    <div style="margin-top:16px;">
                        <div class="sf-mu-sec-head"><h3>Recently Played</h3><span>${recentItems.length} Tracks</span></div>
                        <div class="sf-mu-list" id="sf-mu-search-recent"></div>
                    </div>
                `;
                const artBox = viewBody.querySelector('#sf-mu-search-arts');
                if (lastSearchArtists.length) {
                    artBox.innerHTML = `<div class="sf-mu-fy-head" style="margin-top:2px;"><h3>Artists</h3></div><div class="sf-mu-hscroll" id="sf-mu-s-art-row"></div>`;
                    const row = artBox.querySelector('#sf-mu-s-art-row');
                    lastSearchArtists.forEach(a => row.appendChild(makeSqCard(a.name, a.sub, a.cover, () => openArtistPage(a.name, a.cover, a.id), null, true)));
                }
                const resBox = viewBody.querySelector('#sf-mu-results');
                if (lastSearchResults.length) {
                    const targetPl = playlistsState.playlists.find(p => p.id === viewingPlaylistId) || getActivePlaylist();
                    lastSearchResults.forEach(item => resBox.appendChild(renderRow(item, track, () => playTrackNow(item, targetPl.id), { closeHud })));
                }
                const recBox = viewBody.querySelector('#sf-mu-search-recent');
                if (!recentItems.length) recBox.innerHTML = '<div style="font-size:12.5px;color:#999;padding:8px 0;">No recently played tracks</div>';
                else recentItems.slice(0, 20).forEach(({ t, pl }) => recBox.appendChild(renderRow(t, track, () => playTrackAt(pl.tracks.indexOf(t), true, pl.id), {
                    closeHud,
                    onRemove: () => { removeRecent(t.id); render(panel, closeHud); }
                })));
            } else if (muSubTab === 'library') {
                viewBody.innerHTML = `
                    <div class="sf-mu-page-head">
                        <h2 class="sf-mu-page-title">Library</h2>
                        <div class="sf-mu-lib-ops">
                            <button type="button" class="sf-mu-lib-iconbtn" id="sf-lib-add-menu" title="Add">${ICONS.plus}</button>
                            <button type="button" class="sf-mu-ava-btn" id="sf-mu-ava" title="Account">${ava ? imgTag(ava) : ICONS.user}</button>
                        </div>
                    </div>
                    <div class="sf-mu-lib-search">${ICONS.search}<input type="search" id="sf-lib-filter" placeholder="Search" value="${libSearchQuery}"></div>
                    <div id="sf-lib-rows"></div>
                `;
                viewBody.querySelector('#sf-lib-add-menu').addEventListener('click', () => {
                    actionMenuState = { type: 'libAdd' };
                    render(panel, closeHud);
                });
                const renderLibRows = () => {
                    const q = libSearchQuery.trim().toLowerCase();
                    const box = viewBody.querySelector('#sf-lib-rows');
                    box.replaceChildren();
                    if (!q || 'favorite songs'.includes(q) || '我喜欢的音乐'.includes(q)) {
                        const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                        r.innerHTML = `<div class="sf-mu-p2-cov" style="background:#f2f2f7;color:#fa233b;">${latestLikedTrack?.pic ? imgTag(latestLikedTrack.pic) : MI.heartF(22)}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">Favorite Songs</div><div class="sf-mu-p2-s">${likedItems.length} Tracks</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => { openLikedView = true; plSelectMode = false; plSelectedIds.clear(); render(panel, closeHud); });
                        box.appendChild(r);
                    }
                    if (!q || 'followed artists'.includes(q) || '关注的歌手'.includes(q)) {
                        const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                        r.innerHTML = `<div class="sf-mu-p2-cov" style="background:#f2f2f7;color:#fa233b;">${likedArtists[0]?.cover ? imgTag(likedArtists[0].cover) : ICONS.user}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">Followed Artists</div><div class="sf-mu-p2-s">${likedArtists.length} Artists</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => { openFollowedArtistsView = true; render(panel, closeHud); });
                        box.appendChild(r);
                    }
                    playlistsState.playlists.filter(p => !q || (p.name || '').toLowerCase().includes(q)).forEach(pl => {
                        const cov = pl.cover || pl.tracks.find(t => t.pic)?.pic || '';
                        const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                        r.innerHTML = `<div class="sf-mu-p2-cov" style="color:#8e8e93;">${imgTag(normalizePicUrl(cov))}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">${pl.name || 'Playlist'}</div><div class="sf-mu-p2-s">${pl.tracks.length} Tracks</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => { viewingPlaylistId = pl.id; openLocalPlaylistView = pl.id; plSelectMode = false; plSelectedIds.clear(); render(panel, closeHud); });
                        box.appendChild(r);
                    });
                    savedCollections.filter(c => !q || (c.name || '').toLowerCase().includes(q)).forEach(c => {
                        const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                        r.innerHTML = `<div class="sf-mu-p2-cov" style="color:#8e8e93;">${imgTag(normalizePicUrl(c.cover))}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">${c.name}</div><div class="sf-mu-p2-s">${c.isAlbum ? 'Album' : 'Playlist'}</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => openNeteaseCollection(c));
                        box.appendChild(r);
                    });
                    discoverData.userPlaylists.filter(p => !q || (p.name || '').toLowerCase().includes(q)).forEach(p => {
                        const r = d.createElement('div'); r.className = 'sf-mu-p2-row';
                        r.innerHTML = `<div class="sf-mu-p2-cov" style="color:#8e8e93;">${imgTag(normalizePicUrl(p.cover))}</div><div class="sf-mu-p2-meta"><div class="sf-mu-p2-t">${p.name || 'Playlist'}</div><div class="sf-mu-p2-s">${p.sub || 'NetEase'}</div></div><span style="color:#c7c7cc;">${MI.chevRight}</span>`;
                        r.addEventListener('click', () => openNeteaseCollection(p));
                        box.appendChild(r);
                    });
                };
                viewBody.querySelector('#sf-lib-filter').addEventListener('input', e => { libSearchQuery = e.target.value; renderLibRows(); });
                renderLibRows();
            } else {
                const topRanked = [...allFlat]
                    .sort((a, b) => {
                        const sa = (likedSongs.has(a.t.id) ? 100 : 0) + (playCounts[trackKey(a.t)] || 0);
                        const sb = (likedSongs.has(b.t.id) ? 100 : 0) + (playCounts[trackKey(b.t)] || 0);
                        return sb - sa;
                    })
                    .filter(x => likedSongs.has(x.t.id) || (playCounts[trackKey(x.t)] || 0) > 0)
                    .map(x => x.t);
                const topTracks = dedupeTracks(topRanked).slice(0, 4);
                const topKeySet = new Set(topTracks.map(trackKey));
                const otherPool = dedupeTracks([...recentItems.map(x => x.t), ...activePl.tracks, ...discoverData.recSongs])
                    .filter(t => !topKeySet.has(trackKey(t)));
                const subTracks = otherPool.slice(0, 6);

                viewBody.innerHTML = `
                    <div class="sf-mu-page-head">
                        <h2 class="sf-mu-page-title">Profile</h2>
                        <div class="sf-mu-theme-seg" id="sf-mu-theme-seg">
                            <button type="button" data-mu-theme="classic" class="${muGlassTheme === 'classic' ? 'active' : ''}">经典</button>
                            <button type="button" data-mu-theme="liquid" class="${muGlassTheme === 'liquid' ? 'active' : ''}">液态玻璃</button>
                            <button type="button" data-mu-theme="immersive" class="${muGlassTheme === 'immersive' ? 'active' : ''}">沉浸大图</button>
                        </div>
                    </div>
                    <div class="sf-mu-p3-page">
                        ${likedArtists.length ? `
                        <div class="sf-mu-p3-sec-h"><h4>Followed Artists</h4></div>
                        <div class="sf-mu-hscroll" id="sf-p3-art-row"></div>` : ''}

                        <div class="sf-mu-p3-sec-h"><h4>Top Tracks</h4></div>
                        <div id="sf-p3-top-list"></div>

                        <div class="sf-mu-p3-sec-h"><h4>Tracks</h4></div>
                        <div id="sf-p3-all-list"></div>
                    </div>
                `;

                viewBody.querySelectorAll('[data-mu-theme]').forEach(btn => btn.addEventListener('click', () => {
                    const next = ['classic', 'liquid', 'immersive'].includes(btn.dataset.muTheme) ? btn.dataset.muTheme : 'classic';
                    if (next === muGlassTheme) return;
                    muGlassTheme = next;
                    try { w.localStorage.setItem(MU_THEME_KEY, muGlassTheme); } catch {}
                    const labels = { classic: '已切换为经典极简质感', liquid: '已切换为 iOS 26 液态玻璃质感', immersive: '已切换为沉浸大图歌词页' };
                    showToast(labels[muGlassTheme]);
                    render(panel, closeHud);
                }));
                const p3ArtRow = viewBody.querySelector('#sf-p3-art-row');
                if (p3ArtRow) likedArtists.slice(0, 10).forEach(art => p3ArtRow.appendChild(makeSqCard(art.name, 'Following', art.cover, () => openArtistPage(art.name, art.cover, art.id || ''), null, true)));

                const fillP3Tracks = (el, items, emptyMsg) => {
                    if (!items.length) { el.innerHTML = `<div style="font-size:12.5px;color:#8e8e93;padding:6px 0;">${emptyMsg}</div>`; return; }
                    items.forEach(t => el.appendChild(renderRow(t, track, () => playTrackNow(t), { closeHud })));
                };
                fillP3Tracks(viewBody.querySelector('#sf-p3-top-list'), topTracks, 'Favorite or replay tracks to see them here');
                fillP3Tracks(viewBody.querySelector('#sf-p3-all-list'), subTracks, 'No other tracks');
            }

            const actSheet = panel.querySelector('#sf-mu-actsheet');
            const actCard = panel.querySelector('#sf-mu-act-card');
            if (actionMenuState && actCard) {
                const { type, item, onRemove, pickPlaylist, artists } = actionMenuState;
                if (type === 'libAdd') {
                    actCard.innerHTML = `
                        <div class="sf-mu-act-title">Add to Library</div>
                        <button type="button" class="sf-mu-act-btn" id="sf-libadd-new">New Playlist</button>
                        <button type="button" class="sf-mu-act-btn" id="sf-libadd-local">Import Local Audio</button>
                        <button type="button" class="sf-mu-act-btn" id="sf-libadd-link">Import Playlist Link / ID</button>
                        <button type="button" class="sf-mu-act-btn" id="sf-act-cancel" style="color:#8e8e93;">Cancel</button>
                    `;
                    actCard.querySelector('#sf-libadd-new').addEventListener('click', () => {
                        actionMenuState = null;
                        plEditState = { open: true, mode: 'new', targetId: '', name: `Playlist ${playlistsState.playlists.length + 1}`, cover: '' };
                        render(panel, closeHud);
                    });
                    actCard.querySelector('#sf-libadd-local').addEventListener('click', () => {
                        actionMenuState = null;
                        actSheet.classList.remove('open');
                        muFileInput.click();
                    });
                    actCard.querySelector('#sf-libadd-link').addEventListener('click', () => {
                        actionMenuState = null;
                        actSheet.classList.remove('open');
                        const raw = w.prompt('Playlist URL or ID:', '');
                        if (raw?.trim()) importPlaylistById(raw.trim());
                    });
                } else if (type === 'pickArtist') {
                    actCard.innerHTML = `
                        <div class="sf-mu-act-title">Artist</div>
                        ${(artists || []).map(a => `<button type="button" class="sf-mu-act-btn" data-pick-art="${a}">${a}</button>`).join('')}
                        <button type="button" class="sf-mu-act-btn" id="sf-act-cancel" style="color:#8e8e93;">Cancel</button>
                    `;
                    actCard.querySelectorAll('[data-pick-art]').forEach(btn => btn.addEventListener('click', () => {
                        const nm = btn.dataset.pickArt;
                        actionMenuState = null;
                        openArtistPage(nm);
                    }));
                } else if (type === 'trackOpt') {
                    const isLk = likedSongs.has(item.id);
                    const artList = splitArtists(item.artist);
                    const mainArt = artList[0] || '';
                    const isFollowed = mainArt && isArtistFollowed(mainArt);
                    if (pickPlaylist) {
                        actCard.innerHTML = `
                            <div class="sf-mu-act-title">Add to Playlist</div>
                            ${playlistsState.playlists.map(p => `<button type="button" class="sf-mu-act-btn" data-add-pl="${p.id}">${p.name} (${p.tracks.length})</button>`).join('')}
                            <button type="button" class="sf-mu-act-btn" id="sf-act-cancel" style="color:#8e8e93;">Cancel</button>
                        `;
                        actCard.querySelectorAll('[data-add-pl]').forEach(btn => btn.addEventListener('click', () => {
                            const pl = playlistsState.playlists.find(p => p.id === btn.dataset.addPl);
                            if (pl) { addTrackUnique(pl, item); saveMusic(); showToast(`Added to ${pl.name}`); }
                            actionMenuState = null; render(panel, closeHud);
                        }));
                    } else {
                        actCard.innerHTML = `
                            <div class="sf-mu-act-title">${item.title} · ${item.artist}</div>
                            <button type="button" class="sf-mu-act-btn" id="sf-act-pick-pl">Add to Playlist…</button>
                            <button type="button" class="sf-mu-act-btn" id="sf-act-like">${isLk ? 'Remove from Favorites' : 'Add to Favorites'}</button>
                            ${mainArt && item.artist !== '本地音乐' && item.artist !== 'Unknown' ? `
                                <button type="button" class="sf-mu-act-btn" id="sf-act-follow">${isFollowed ? `Unfollow ${mainArt}` : `Follow ${mainArt}`}</button>
                                <button type="button" class="sf-mu-act-btn" id="sf-act-artist">Go to Artist${artList.length > 1 ? '…' : ''}</button>
                            ` : ''}
                            ${onRemove ? `<button type="button" class="sf-mu-act-btn danger" id="sf-act-remove">Remove</button>` : ''}
                            <button type="button" class="sf-mu-act-btn" id="sf-act-cancel" style="color:#8e8e93;">Cancel</button>
                        `;
                        actCard.querySelector('#sf-act-pick-pl').addEventListener('click', () => { actionMenuState.pickPlaylist = true; render(panel, closeHud); });
                        actCard.querySelector('#sf-act-like').addEventListener('click', () => {
                            const pl = getActivePlaylist();
                            addTrackUnique(pl, item); saveMusic();
                            if (likedSongs.has(item.id)) likedSongs.delete(item.id); else likedSongs.add(item.id);
                            persistLikes(); actionMenuState = null; render(panel, closeHud);
                        });
                        actCard.querySelector('#sf-act-follow')?.addEventListener('click', () => {
                            toggleFollowArtist(mainArt, item.pic || '');
                            actionMenuState = null; render(panel, closeHud);
                        });
                        actCard.querySelector('#sf-act-artist')?.addEventListener('click', () => {
                            actionMenuState = null;
                            handleArtistClick(item.artist);
                        });
                        actCard.querySelector('#sf-act-remove')?.addEventListener('click', async () => {
                            actionMenuState = null;
                            await onRemove();
                            render(panel, closeHud);
                        });
                    }
                } else {
                    const artName = type === 'song' ? (splitArtists(item.artist)[0] || item.artist) : (splitArtists(item.sub)[0] || item.sub);
                    actCard.innerHTML = `
                        <div class="sf-mu-act-title">${item.title || item.name}</div>
                        ${type === 'song' ? `<button type="button" class="sf-mu-act-btn danger" id="sf-act-dis-song">Suggest Less Like This</button>` : `<button type="button" class="sf-mu-act-btn danger" id="sf-act-dis-alb">Hide Album</button>`}
                        ${artName ? `<button type="button" class="sf-mu-act-btn danger" id="sf-act-dis-art">Hide Artist · ${artName}</button>` : ''}
                        <button type="button" class="sf-mu-act-btn" id="sf-act-cancel" style="color:#8e8e93;">Cancel</button>
                    `;
                    actCard.querySelector('#sf-act-dis-song')?.addEventListener('click', () => { actionMenuState = null; dislikeSong(item); });
                    actCard.querySelector('#sf-act-dis-alb')?.addEventListener('click', () => { actionMenuState = null; dislikeAlbum(item); });
                    actCard.querySelector('#sf-act-dis-art')?.addEventListener('click', () => { actionMenuState = null; dislikeArtist(artName); });
                }
                actCard.querySelector('#sf-act-cancel')?.addEventListener('click', () => { actionMenuState = null; actSheet.classList.remove('open'); });
                actSheet.addEventListener('click', e => { if (e.target === actSheet) { actionMenuState = null; actSheet.classList.remove('open'); } });
            }

            const plModal = panel.querySelector('#sf-pledit-modal');
            panel.querySelector('#sf-pledit-close').addEventListener('click', () => { plEditState.open = false; plModal.classList.remove('open'); });
            panel.querySelector('#sf-pledit-cov-pick').addEventListener('click', () => plCoverInput.click());
            panel.querySelector('#sf-pledit-save').addEventListener('click', () => {
                const nm = panel.querySelector('#sf-pledit-name').value.trim();
                if (!nm) return showToast('Enter playlist name');
                if (plEditState.mode === 'new') {
                    const id = `pl_${Date.now()}`;
                    playlistsState.playlists.push({ id, name: nm.slice(0, 18), cover: plEditState.cover || '', tracks: [] });
                    viewingPlaylistId = id; openLocalPlaylistView = id;
                } else {
                    const pl = playlistsState.playlists.find(p => p.id === plEditState.targetId);
                    if (pl) { pl.name = nm.slice(0, 18); if (plEditState.cover) pl.cover = plEditState.cover; }
                }
                plEditState.open = false; saveMusic(); render(panel, closeHud);
            });
            panel.querySelector('#sf-pledit-del')?.addEventListener('click', async () => {
                const idx = playlistsState.playlists.findIndex(p => p.id === plEditState.targetId);
                if (idx < 0) return;
                const [removed] = playlistsState.playlists.splice(idx, 1);
                for (const t of (removed.tracks || [])) { if (t.localKey) await dbDel(t.localKey); }
                if (!playlistsState.playlists.length) playlistsState.playlists.push({ id: 'pl_default', name: 'Default Playlist', cover: '', tracks: [] });
                if (playlistsState.activeId === removed.id) {
                    playlistsState.activeId = playlistsState.playlists[0].id;
                    playlistsState.idx = 0; audio.pause(); audio.removeAttribute('src');
                }
                viewingPlaylistId = playlistsState.activeId;
                openLocalPlaylistView = null; plEditState.open = false;
                saveMusic(); showToast(`Deleted ${removed.name}`); render(panel, closeHud);
            });

            const modalEl = panel.querySelector('#sf-ncm-modal');
            modalEl.querySelector('#sf-ncm-clear-cache').addEventListener('click', () => {
                const checked = [...modalEl.querySelectorAll('#sf-ncm-cache-opts input:checked')].map(i => i.value);
                if (!checked.length) return showToast('Select cache to clear');
                if (checked.includes('discover')) { w.localStorage.removeItem(DISCOVER_CACHE_KEY); discoverData.loaded = false; }
                if (checked.includes('pls')) { w.localStorage.removeItem(NCM_PL_TRACKS_KEY); w.localStorage.removeItem(NCM_USER_PLS_KEY); ncmPlTracksCache = {}; }
                if (checked.includes('lrc')) lyricsCache.clear();
                showToast('Cache cleared');
                render(panel, closeHud);
            });
            modalEl.querySelector('#sf-ncm-api-save').addEventListener('click', async () => {
                const normalized = normalizeApiBase(modalEl.querySelector('#sf-ncm-api-inp').value) || DEFAULT_NCM_NODES[0];
                ncmAccount.customApi = normalized;
                saveNcm();
                showToast('Connecting…');
                try {
                    const j = await ncmApiOn(normalized, '/search/default', false, 4500);
                    if (isValidNcmResp(j)) {
                        activeNcmNode = normalized;
                        showToast('Connected');
                        loadDiscoverData(true);
                    } else showToast('Invalid API response');
                } catch {
                    showToast('Connection failed');
                }
                if (loginMethod === 'qr') startQrLogin(modalEl);
            });

            const loginBody = modalEl.querySelector('#sf-ncm-login-body');
            const renderLoginMethod = () => {
                modalEl.querySelectorAll('#sf-ncm-seg button').forEach(b => b.classList.toggle('active', b.dataset.lm === loginMethod));
                if (loginMethod === 'cookie') {
                    stopQrPoll();
                    loginBody.innerHTML = `
                        ${hasVipCookie ? `
                            <div style="display:flex;align-items:center;gap:10px;width:100%;padding:6px 10px;border-radius:14px;background:rgba(52,199,89,0.08);">
                                <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:#f3f4f6;">${imgTag(ncmAccount.avatar)}</div>
                                <div style="flex:1;"><div style="font-weight:700;font-size:14px;">${ncmAccount.nickname || 'Connected'}</div><div style="font-size:11.5px;color:#34c759;">Cookie Saved</div></div>
                                <button type="button" id="sf-ncm-logout" style="border:0;background:#fff;color:#fa233b;border-radius:999px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;">Logout</button>
                            </div>` : ''}
                        <input type="text" class="sf-ncm-inp" id="sf-ncm-ck-inp" placeholder="MUSIC_U=..." value="${ncmAccount.cookie || ''}">
                        <button type="button" class="sf-ncm-prim dark" id="sf-ncm-ck-go">Save & Sync</button>
                    `;
                    loginBody.querySelector('#sf-ncm-logout')?.addEventListener('click', () => {
                        ncmAccount = { cookie: '', uid: '', nickname: '', avatar: '', vipType: 0, customApi: ncmAccount.customApi };
                        saveNcm(); discoverData.userPlaylists = []; discoverData.dailySongs = []; renderLoginMethod();
                    });
                    loginBody.querySelector('#sf-ncm-ck-go').addEventListener('click', async () => {
                        const raw = loginBody.querySelector('#sf-ncm-ck-inp').value.trim();
                        if (!raw) return showToast('Enter MUSIC_U');
                        await completeNcmLogin(raw.includes('=') ? raw : `MUSIC_U=${raw}`, modalEl);
                    });
                } else if (loginMethod === 'qr') {
                    loginBody.innerHTML = `
                        <div class="sf-ncm-qr" id="sf-ncm-qr"><span style="font-size:12px;color:#8e8e93;">Loading…</span></div>
                        <div id="sf-ncm-tip" style="font-size:12px;color:#666;text-align:center;">Scan with NetEase Cloud Music</div>
                        <button type="button" class="sf-ncm-prim soft" id="sf-ncm-check-now">Check Status</button>
                    `;
                    loginBody.querySelector('#sf-ncm-qr').addEventListener('click', () => startQrLogin(modalEl));
                    loginBody.querySelector('#sf-ncm-check-now').addEventListener('click', () => pollQrOnce(modalEl));
                    if (qrModalOpen) startQrLogin(modalEl);
                } else {
                    stopQrPoll();
                    loginBody.innerHTML = `
                        <input type="text" class="sf-ncm-inp" id="sf-ncm-uid-inp" placeholder="NetEase UID" value="${ncmAccount.uid || ''}">
                        <button type="button" class="sf-ncm-prim dark" id="sf-ncm-uid-go">Sync</button>
                    `;
                    loginBody.querySelector('#sf-ncm-uid-go').addEventListener('click', async () => {
                        const raw = loginBody.querySelector('#sf-ncm-uid-inp').value.trim();
                        const uid = raw.match(/(\d{4,})/)?.[1];
                        if (!uid) return showToast('Invalid UID');
                        ncmAccount.uid = uid; ncmAccount.nickname = `UID ${uid}`; saveNcm();
                        qrModalOpen = false; modalEl.classList.remove('open');
                        await syncUserByUid(uid, false);
                        S.emit('hud:refresh', 'music');
                    });
                }
            };
            modalEl.querySelector('#sf-ncm-seg').addEventListener('click', e => {
                const lm = e.target.closest('[data-lm]')?.dataset.lm;
                if (lm) { loginMethod = lm; renderLoginMethod(); }
            });
            renderLoginMethod();

            const qList = panel.querySelector('#sf-mu-qlist');
            if (qList) activePl.tracks.forEach((item, i) => qList.appendChild(renderRow(item, track, () => { muQueueOpen = false; playTrackAt(i, true, activePl.id); }, {
                plId: activePl.id, index: i, closeHud,
                onRemove: async () => {
                    activePl.tracks.splice(i, 1);
                    if (item.localKey) await dbDel(item.localKey);
                    if (i === playlistsState.idx) { audio.pause(); audio.removeAttribute('src'); playlistsState.idx = Math.max(0, Math.min(playlistsState.idx, activePl.tracks.length - 1)); }
                    else if (i < playlistsState.idx) playlistsState.idx--;
                    saveMusic(); S.emit('music:update');
                }
            })));
            panel.querySelectorAll('[data-qmode]').forEach(btn => btn.addEventListener('click', () => {
                playlistsState.mode = btn.dataset.qmode;
                saveMusic();
                const names = { loop: 'Repeat All', one: 'Repeat One', shuffle: 'Shuffle' };
                showToast(names[playlistsState.mode]);
                render(panel, closeHud);
            }));

            renderLyricsListDOM(); renderLyricsAt(audio.currentTime || 0);
            updateRangeFill(panel.querySelector('#sf-mu-seek')); updateRangeFill(panel.querySelector('#sf-mu-vol'));
            setupGestures(panel, closeHud);

            panel.querySelector('#sf-mu-ava')?.addEventListener('click', () => { qrModalOpen = true; render(panel, closeHud); });
            panel.querySelector('#sf-ncm-close').addEventListener('click', () => { qrModalOpen = false; stopQrPoll(); modalEl.classList.remove('open'); });

            panel.querySelectorAll('[data-mu-tab]').forEach(b => b.addEventListener('click', () => {
                muSubTab = b.dataset.muTab; openHomePlaylist = null; openLocalPlaylistView = null; openLikedView = false; openArtistView = null; openFollowedArtistsView = false;
                plSelectMode = false; plSelectedIds.clear();
                render(panel, closeHud);
                if (muSubTab === 'search' && !lastSearchResults.length) setTimeout(() => panel.querySelector('#sf-mu-query')?.focus(), 40);
            }));
            panel.querySelector('#sf-mu-mini').addEventListener('click', e => { if (!e.target.closest('#sf-mu-mini-play') && !e.target.closest('#sf-mu-mini-next')) { muDetailOpen = true; panel.querySelector('#sf-mu-detail')?.classList.add('open'); syncImmersiveNativeBars(panel); } });
            panel.querySelector('#sf-mu-mini-play').addEventListener('click', e => { e.stopPropagation(); togglePlay(); });
            panel.querySelector('#sf-mu-mini-next').addEventListener('click', e => { e.stopPropagation(); playNextTrack(1); });
            panel.querySelector('#sf-mu-det-close').addEventListener('click', () => { muDetailOpen = false; panel.querySelector('#sf-mu-detail')?.classList.remove('open'); syncImmersiveNativeBars(panel); });

            panel.querySelector('#sf-mu-det-art-c')?.addEventListener('click', () => { if (track?.artist) handleArtistClick(track.artist); });
            panel.querySelector('#sf-mu-det-art-l')?.addEventListener('click', () => { if (track?.artist) handleArtistClick(track.artist); });

            const toggleLrc = () => {
                muLyricsMode = !muLyricsMode;
                panel.querySelector('#sf-mu-detail').classList.toggle('lrc-open', muLyricsMode);
                const tBtn = panel.querySelector('#sf-mu-toggle-lrc');
                tBtn.classList.toggle('active', muLyricsMode);
                tBtn.innerHTML = muLyricsMode ? MI.quoteOn : MI.quoteOff;
                if (muLyricsMode) setTimeout(() => panel.querySelector('.sf-mu-lrc-line.active')?.scrollIntoView({ behavior: 'instant', block: 'center' }), 20);
            };
            panel.querySelector('#sf-mu-toggle-lrc').addEventListener('click', toggleLrc);
            panel.querySelector('#sf-mu-art-tap').addEventListener('click', toggleLrc);
            panel.querySelector('#sf-mu-lrc-cov-tap').addEventListener('click', toggleLrc);

            const doLike = () => { if (!track) return; if (likedSongs.has(track.id)) likedSongs.delete(track.id); else likedSongs.add(track.id); persistLikes(); S.emit('hud:refresh', 'music'); };
            panel.querySelector('#sf-mu-like-c').addEventListener('click', doLike);
            panel.querySelector('#sf-mu-like-l').addEventListener('click', doLike);
            const openCurOpt = () => {
                if (!track) return muFileInput.click();
                actionMenuState = { type: 'trackOpt', item: track, plId: activePl.id, index: playlistsState.idx };
                render(panel, closeHud);
            };
            panel.querySelector('#sf-mu-imp-c').addEventListener('click', openCurOpt);
            panel.querySelector('#sf-mu-imp-l').addEventListener('click', openCurOpt);
            panel.querySelector('#sf-mu-det-play').addEventListener('click', togglePlay);
            panel.querySelector('#sf-mu-imm-play')?.addEventListener('click', togglePlay);
            panel.querySelector('#sf-mu-imm-like')?.addEventListener('click', doLike);
            panel.querySelector('#sf-mu-imm-more')?.addEventListener('click', openCurOpt);
            panel.querySelector('#sf-mu-imm-art')?.addEventListener('click', () => { if (track?.artist) handleArtistClick(track.artist); });
            const immCov = panel.querySelector('#sf-mu-imm-cov');
            if (immCov) {
                let sx = 0, sy = 0;
                immCov.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
                immCov.addEventListener('touchend', e => {
                    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
                    if (Math.abs(dy) > 54 && dy > 0 && Math.abs(dy) > Math.abs(dx)) { muDetailOpen = false; panel.querySelector('#sf-mu-detail')?.classList.remove('open'); syncImmersiveNativeBars(panel); }
                    else if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) playNextTrack(1); else playNextTrack(-1); }
                }, { passive: true });
                immCov.addEventListener('click', () => { muDetailOpen = false; panel.querySelector('#sf-mu-detail')?.classList.remove('open'); syncImmersiveNativeBars(panel); });
            }
            panel.querySelector('#sf-mu-prev').addEventListener('click', () => playNextTrack(-1));
            panel.querySelector('#sf-mu-next').addEventListener('click', () => playNextTrack(1));
            panel.querySelector('#sf-mu-airplay').addEventListener('click', () => showToast('Speaker / Headphones'));
            panel.querySelector('#sf-mu-det-imp').addEventListener('click', () => { muQueueOpen = true; panel.querySelector('#sf-mu-qsheet')?.classList.add('open'); });
            panel.querySelector('#sf-mu-q-close').addEventListener('click', () => { muQueueOpen = false; panel.querySelector('#sf-mu-qsheet')?.classList.remove('open'); });
            panel.querySelector('#sf-mu-qsheet').addEventListener('click', e => { if (e.target.id === 'sf-mu-qsheet') { muQueueOpen = false; e.target.classList.remove('open'); } });
            panel.querySelector('#sf-mu-q-imp').addEventListener('click', () => { muQueueOpen = false; muFileInput.click(); });
            syncImmersiveNativeBars(panel);

            const sk = panel.querySelector('#sf-mu-seek');
            sk.addEventListener('pointerdown', () => { isSeekingMusic = true; });
            sk.addEventListener('change', () => { isSeekingMusic = false; if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number(sk.value); });

            const vl = panel.querySelector('#sf-mu-vol');
            const applyVol = v => {
                const val = Math.max(0, Math.min(1, Number(v) || 0));
                if (val > 0.02) lastNonZeroVol = val;
                playlistsState.volume = val;
                try { audio.volume = val; audio.muted = val <= 0.005; } catch {}
                vl.value = String(val);
                saveMusic();
                updateRangeFill(vl);
            };
            vl.addEventListener('input', () => applyVol(vl.value));
            vl.addEventListener('change', () => applyVol(vl.value));
            panel.querySelector('#sf-mu-vol-min')?.addEventListener('click', () => applyVol((playlistsState.volume ?? 0.8) <= 0.005 ? lastNonZeroVol : 0));
            panel.querySelector('#sf-mu-vol-max')?.addEventListener('click', () => applyVol(1));

            panel.querySelector('#sf-mu-query')?.addEventListener('keydown', async e => {
                e.stopPropagation(); if (e.key !== 'Enter') return; e.preventDefault();
                const q = e.target.value.trim(); if (!q) return;
                lastSearchKeyword = q; searchPage = 1; openHomePlaylist = null; openLocalPlaylistView = null; openLikedView = false; openArtistView = null; openFollowedArtistsView = false;
                if (muSubTab !== 'search') { muSubTab = 'search'; render(panel, closeHud); }
                const resBox = panel.querySelector('#sf-mu-results'); if (!resBox) return;
                resBox.innerHTML = '<div style="font-size:12px;color:#8e8e93;padding:6px;">Searching…</div>';
                try {
                    const [songs, arts] = await Promise.all([
                        searchNeteaseOnly(q, 1),
                        searchArtistsOnly(q)
                    ]);
                    lastSearchResults = songs;
                    lastSearchArtists = arts;
                    render(panel, closeHud);
                } catch { resBox.innerHTML = '<div style="font-size:12px;color:#8e8e93;padding:6px;">No results found</div>'; }
            });
        }

        plCoverInput.addEventListener('change', async e => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
            try {
                plEditState.cover = await compressImageFile(f);
                const preview = curPanel?.querySelector('#sf-pledit-cov-pick');
                if (preview) preview.innerHTML = `<img src="${plEditState.cover}" alt="">`;
            } catch { showToast('Image error'); }
        });
        muFileInput.addEventListener('change', async e => {
            const files = [...(e.target.files || [])]; e.target.value = ''; if (!files.length) return;
            const targetPl = playlistsState.playlists.find(p => p.id === viewingPlaylistId) || getActivePlaylist();
            let firstIdx = -1, added = 0;
            for (const f of files) {
                try {
                    const key = `audio:${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
                    await dbPut(key, f);
                    const idx = addTrackUnique(targetPl, makeTrackObj({ title: (f.name || 'Audio').replace(/\.[^.]+$/, ''), artist: '本地音乐', localKey: key }));
                    if (firstIdx < 0) firstIdx = idx;
                    added++;
                } catch {}
            }
            if (added) { saveMusic(); S.emit('hud:refresh', 'music'); showToast(`Imported ${added} tracks`); if (!audio.src && firstIdx >= 0) playTrackAt(firstIdx, true, targetPl.id); }
        });

        audio.addEventListener('loadedmetadata', async () => {
            const track = getActivePlaylist().tracks[playlistsState.idx];
            if (!track || track.localKey) return;
            if (Number.isFinite(audio.duration) && audio.duration > 0 && audio.duration <= 48 && trialSwapCount < 4) {
                trialSwapCount++;
                const fullUrl = await resolveFullSongFallback(track, trialSwapCount);
                if (fullUrl && fullUrl !== audio.src) {
                    track.url = fullUrl; saveMusic();
                    audio.src = fullUrl;
                    audio.play().catch(() => {});
                }
            }
        });
        audio.addEventListener('timeupdate', () => {
            const cur = audio.currentTime || 0, dur = audio.duration || 0;
            const cEl = curPanel?.querySelector('#sf-mu-cur-t'), dEl = curPanel?.querySelector('#sf-mu-dur-t'), sk = curPanel?.querySelector('#sf-mu-seek');
            if (cEl) cEl.textContent = fmtTime(cur);
            if (dEl) dEl.textContent = fmtRem(cur, dur);
            if (sk && !isSeekingMusic && dur > 0) { sk.max = String(dur); sk.value = String(cur); updateRangeFill(sk); }
            renderLyricsAt(cur);
        });
        audio.addEventListener('play', () => { syncPlayIcons(); S.emit('music:update'); });
        audio.addEventListener('pause', () => { syncPlayIcons(); S.emit('music:update'); });
        audio.addEventListener('ended', () => {
            if (playlistsState.mode === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); }
            else playNextTrack(1);
        });
        audio.addEventListener('error', async () => {
            const track = getActivePlaylist().tracks[playlistsState.idx];
            if (track && !track.localKey && retryStep < 5) {
                track.url = '';
                retryStep++;
                const nextUrl = await resolveFullSongFallback(track, retryStep);
                if (nextUrl && nextUrl !== audio.src) {
                    track.url = nextUrl; saveMusic();
                    audio.src = nextUrl; audio.play().catch(() => {});
                    return;
                }
            }
            showToast('Track unavailable');
        });

        S.music = {
            render, playNext: playNextTrack, togglePlay,
            closeDetail: () => { muDetailOpen = false; muQueueOpen = false; qrModalOpen = false; plEditState.open = false; actionMenuState = null; stopQrPoll(); S.setNativeBarColor?.(null); },
            getState: () => ({ track: getActivePlaylist().tracks[playlistsState.idx] || getActivePlaylist().tracks[0] || null, playing: !!audio.src && !audio.paused, lyric: curLyricText })
        };
        S.mount('music', () => {
            gestureCleanup?.();
            stopQrPoll(); audio.pause(); audio.removeAttribute('src');
            if (currentAudioBlobUrl) w.URL.revokeObjectURL(currentAudioBlobUrl);
            muStyleEl?.remove(); muFileInput.remove(); plCoverInput.remove(); delete S.music;
        });
    });
})();
