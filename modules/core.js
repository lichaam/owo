(() => {
    'use strict';


    let w = window, d;
    try {
        while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent;
        if (!w.document.getElementById('chat') && window.parent?.document?.getElementById('chat')) w = window.parent;
        d = w.document;
    } catch { return; }

    const bootCore = () => {
        const chat = d.querySelector('#chat');
        const sheld = d.getElementById('sheld');
        if (!chat || !sheld) return;

        w.__sfWeReadV1?.destroy?.();
        w.__sfWeReadV2?.destroy?.();
        w.__sfWeReadUiPatch?.destroy?.();
        w.ReiRuntime?.destroyAll?.();

        const DEFAULT_COV = 'https://u.pone.rs/tyavvxtv.jpeg';
        const SYS_FONT = '-apple-system, "SF Pro Text", "PingFang SC", sans-serif';

        const REI_CSS = `
:root {
    --rei-sat: env(safe-area-inset-top, 0px);
    --rei-sab: env(safe-area-inset-bottom, 0px);
    --rei-vh: 100dvh;
    --rei-vtop: 0px;
    --rei-paper: #ffffff;
    --rei-ink: #1a1b1e;
    --rei-ui-bg: #ffffff;
    --rei-ui-card: #ffffff;
    --rei-ui-surface: #f5f6f8;
    --rei-ui-fg: #1a1b1e;
    --rei-ui-fg2: #5c6068;
    --rei-ui-muted: #989ca6;
    --rei-ui-line: rgba(0,0,0,0.14);
    --rei-ui-accent: #111111;
    --rei-ui-accent-soft: rgba(0,0,0,0.04);
}

dialog.rei-sheet button, dialog.rei-sheet input, #rk-hud button, #rk-hud input { outline: none !important; }


:is(#rk-hud, dialog.rei-sheet, #top-settings-holder .rei-side-shell, #rei-header, #rei-footer, .rk-txt-head, .rk-txt-foot, #rk-gen-notice, #rei-toast),
:is(#rk-hud, dialog.rei-sheet, #top-settings-holder .rei-side-shell, #rei-header, #rei-footer, .rk-txt-head, .rk-txt-foot, #rk-gen-notice) :not(.rei-font-btn):not([data-aa-font]):not(.rk-dock-aa) {
    font-family: ${SYS_FONT} !important;
}


#bg1, #bg_custom, #bg2 { opacity: 0 !important; }
body.rei-reading.rei-tt-native-bg #bg1 { opacity: 1 !important; visibility: visible !important; z-index: -1 !important; background-size: cover !important; background-position: center !important; background-repeat: no-repeat !important; pointer-events: none !important; }
.drawer-content, #user-settings-block, #WorldInfo, #rm_api_block, #AdvancedFormatting, #left-nav-panel, #right-nav-panel, #rm_extensions_block, #Backgrounds {
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; border: 1px solid var(--rei-ui-line) !important;
    box-shadow: 0 10px 32px rgba(0,0,0,0.10) !important; text-shadow: none !important; border-radius: 14px !important;
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
}
.drawer-content *, #completion_prompt_manager * { filter: none !important; text-shadow: none !important; }
.extension_container, .character_select, .avatar-container {
    background: transparent !important; border: none !important; box-shadow: none !important;
}
.avatar-container.selected, .persona_selected {
    background: transparent !important; border: none !important; box-shadow: none !important;
}
.avatar-container.selected .avatar, .persona_selected .avatar {
    box-shadow: 0 0 0 2px var(--rei-ui-fg) !important;
}
.inline-drawer, .range-block, .auto_continue_settings_block {
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; border: 1px solid var(--rei-ui-line) !important;
    border-radius: 12px !important; box-shadow: none !important; text-shadow: none !important;
}
.inline-drawer-header, .inline-drawer-toggle, .standoutHeader {
    background: transparent !important; border: none !important; box-shadow: none !important;
}
.inline-drawer-header, .inline-drawer-toggle, .drawer-content h1, .drawer-content h2, .drawer-content h3, .drawer-content h4, .range-block-title, .drawer-content label, .drawer-content span {
    color: var(--rei-ui-fg) !important; border-color: var(--rei-ui-line) !important; text-shadow: none !important;
}
.drawer-content input:is([type="text"],[type="number"],[type="password"],[type="search"]),
.drawer-content select, .drawer-content textarea:not(#send_textarea), .text_pole, .textarea_compact, .select2-selection {
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; border: 1px solid var(--rei-ui-line) !important; border-radius: 8px !important; box-shadow: none !important; text-shadow: none !important;
}
.drawer-content .menu_button, .popup .menu_button, #shadow_popup .menu_button, #dialogue_popup .menu_button {
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; border: 1px solid var(--rei-ui-line) !important; border-radius: 8px !important; box-shadow: none !important; text-shadow: none !important;
}
.drawer-content input[type="checkbox"], .drawer-content input[type="range"] { accent-color: var(--rei-ui-accent) !important; }
#shadow_popup, #dialogue_popup, .popup, dialog.popup, #extensionsMenu, #options .options-content {
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; border: 1px solid var(--rei-ui-line) !important;
    border-radius: 16px !important; box-shadow: 0 12px 36px rgba(0,0,0,0.16) !important; text-shadow: none !important;
    z-index: 2147483600 !important;
}


html.rei-lock, body.rei-reading { margin: 0 !important; padding: 0 !important; width: 100% !important; height: 100% !important; overflow: hidden !important; overscroll-behavior: none !important; }
html.rei-lock, body.rei-reading, body.rei-reading #bg1, body.rei-reading #bg_custom {
    background: var(--rei-top-bg, var(--rei-paper, #ffffff)) !important;
    background-color: var(--rei-top-bg, var(--rei-paper, #ffffff)) !important;
    background-image: none !important;
}
body.rei-reading.rei-kb-open { --rei-sab: 0px !important; }

body.rei-reading #sheld {
    position: fixed !important; inset: 0 !important; width: 100vw !important; max-width: none !important;
    height: 100dvh !important; max-height: 100dvh !important; margin: 0 !important; padding: 0 !important; border: 0 !important;
    background: var(--rei-top-bg, var(--rei-paper, #ffffff)) !important; transform: none !important; clip-path: none !important;
    overflow: hidden !important; z-index: 40 !important; display: block !important; box-sizing: border-box !important;
}
body.rei-reading #sheld > :not(#chat):not(#form_sheld):not(.rei-turn-layer),
body.rei-reading .mes_text :is([class*="floor-badge"],[class*="floor_badge"],[id*="floor_badge"],[id*="floor_directory"]),
body.rei-reading :is([id*="bai_bai_toolkit_floor"],[id*="floor_directory_float"],[class*="floor-directory-float"]) { display: none !important; }

body.rei-reading #chat, body.rei-reading .rei-chat-clone {
    position: absolute !important; inset: 0 !important; display: grid !important;
    grid-template-columns: minmax(0, 1fr) !important; grid-template-rows: auto minmax(0, 1fr) auto !important;
    row-gap: 2px !important; width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important;
    min-height: 0 !important; margin: 0 !important; border: 0 !important; box-sizing: border-box !important; overflow: hidden !important;
    background: var(--rei-curl-bg, var(--rei-paper, #ffffff)) var(--rei-bg-img, none) center / cover no-repeat !important;
    padding-top: calc(8px + var(--rei-sat, 0px)) !important;
    padding-right: calc(var(--rei-right-space, 22px) + env(safe-area-inset-right, 0px)) !important;
    padding-bottom: calc(10px + var(--rei-sab, 0px)) !important;
    padding-left: calc(var(--rei-left-space, 22px) + env(safe-area-inset-left, 0px)) !important;
    touch-action: none !important; user-select: none !important; -webkit-user-select: none !important;
}
body.rei-reading .mes_text, #rk-txt-reader .rk-txt-text { user-select: text !important; -webkit-user-select: text !important; }
body.rei-reading:not(.rei-scroll-mode) #chat > :not(.rei-active):not(.rei-preload):not(#rei-header):not(#rei-footer) { display: none !important; }

#rei-header, #rei-footer { display: none; }
body.rei-reading #chat > #rei-header, body.rei-reading .rei-chat-clone > .rei-header-clone {
    grid-row: 1 !important; grid-column: 1 !important; position: static !important;
    display: flex !important; align-items: center !important; justify-content: flex-start !important;
    width: min(100%, 760px) !important; min-height: 22px !important; margin: 0 auto !important; z-index: 5 !important;
}
body.rei-reading #rei-heading, body.rei-reading .rei-heading-clone {
    flex: 1 !important; min-width: 0 !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
    font-size: 12px !important; letter-spacing: 0.02em !important; color: var(--rei-ink, #1a1b1e) !important; opacity: 0.42 !important; cursor: pointer !important;
}
body.rei-reading #chat > #rei-footer, body.rei-reading .rei-chat-clone > .rei-footer-clone {
    grid-row: 3 !important; grid-column: 1 !important; position: static !important; align-self: end !important;
    display: flex !important; align-items: center !important; justify-content: space-between !important;
    width: min(100%, 760px) !important; height: 20px !important; margin: 0 auto !important; padding: 0 2px !important;
    font-size: 11px !important; color: var(--rei-ink, #1a1b1e) !important; opacity: 0.42 !important;
    font-variant-numeric: tabular-nums !important; pointer-events: none !important;
}


body.rei-reading :is(#chat, .rei-chat-clone) > .mes:is(.rei-active, .rei-preload) {
    grid-row: 2 !important; grid-column: 1 !important; display: block !important; position: relative !important;
    width: min(100%, 760px) !important; max-width: 100% !important; height: 100% !important; min-height: 0 !important;
    margin: 0 auto !important; padding: var(--rei-top-space, 6px) 0 var(--rei-bottom-space, 6px) 0 !important;
    border: 0 !important; background: transparent !important; box-shadow: none !important; color: var(--rei-ink, #1a1b1e) !important;
    transform: none !important; box-sizing: border-box !important; z-index: 2 !important;
}
body.rei-reading #chat > .mes.rei-preload { opacity: 0 !important; pointer-events: none !important; z-index: -1 !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload)::before,
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload)::after,
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block::before,
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block::after { display: none !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) > :not(.mes_block),
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block > :not(.mes_text),
body.rei-reading :is(.mes_reasoning_details, .mes_reasoning_header, .mes_reasoning_content) { display: none !important; }

body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block {
    display: block !important; width: var(--rei-vp-w, 100%) !important; height: 100% !important; min-width: 0 !important; min-height: 0 !important;
    padding: 0 !important; margin: 0 auto !important; border: 0 !important; background: transparent !important; box-shadow: none !important; overflow: hidden !important; box-sizing: border-box !important;
}
body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block > .mes_text,
#rk-txt-reader .rk-txt-text {
    display: block !important; position: static !important; width: 100% !important; height: 100% !important; min-height: 0 !important;
    padding: 0 !important; margin: 0 !important; border: 0 !important; background: transparent !important; box-shadow: none !important;
    column-count: auto !important; column-width: var(--rei-col-w, 320px) !important; column-gap: 40px !important; column-fill: auto !important; overflow: visible !important;
    font-size: var(--rei-font-size, 18px) !important; font-weight: var(--rei-font-weight, 400) !important;
    line-height: var(--rei-line-height, 1.72) !important; letter-spacing: var(--rei-letter-spacing, 0.02em) !important;
    text-align: var(--rei-text-align, justify) !important; color: var(--rei-ink, #1a1b1e) !important;
    text-shadow: none !important; -webkit-font-smoothing: auto !important; text-rendering: optimizeLegibility !important; overflow-wrap: anywhere !important;
}
body.rei-reading:not(.rei-font-inherit) :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block > .mes_text,
body.rei-reading:not(.rei-font-inherit) :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_block > .mes_text *:not(i):not([class*="fa-"]):not(code):not(pre),
body.rei-reading:not(.rei-font-inherit) #rk-txt-reader .rk-txt-text,
body.rei-reading:not(.rei-font-inherit) #rk-txt-reader .rk-txt-text * { font-family: var(--rei-font-family) !important; }

body.rei-reading :is(#chat, .rei-chat-clone) .mes:is(.rei-active, .rei-preload) .mes_text > p,
#rk-txt-reader .rk-txt-text p {
    margin: 0 0 var(--rei-para-gap, 0.45em) 0 !important; padding: 0 2px !important;
    text-indent: var(--rei-para-indent, 2em) !important; font-weight: inherit !important; letter-spacing: inherit !important;
    text-align: var(--rei-text-align, justify) !important; box-sizing: border-box !important;
}
#rk-txt-reader .rk-txt-ch-title { margin: 0 0 0.9em 0 !important; padding: 0 2px !important; text-indent: 0 !important; font-size: 1.25em !important; font-weight: 600 !important; line-height: 1.45 !important; text-align: left !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes_text > p:has(> img:only-child) { text-indent: 0 !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes_text q { background: transparent !important; color: inherit !important; padding: 0 !important; }

body.rei-reading :is(#chat, .rei-chat-clone) .mes_text :is(em, i:not([class*="fa-"])) {
    font-style: normal !important;
    color: inherit !important;
    opacity: 1 !important;
    border-bottom: none !important;
    padding-bottom: 0 !important;
    text-decoration-line: underline !important;
    text-decoration-style: dashed !important;
    text-decoration-color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 32%, transparent) !important;
    text-decoration-thickness: 1px !important;
    text-underline-offset: 0.28em !important;
    text-decoration-skip-ink: none !important;
    -webkit-text-decoration-line: underline !important;
    -webkit-text-decoration-style: dashed !important;
    -webkit-text-decoration-color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 32%, transparent) !important;
}

.rei-marked {
    border-bottom: none !important;
    text-decoration: none !important;
    background: transparent !important;
    cursor: pointer !important;
}
.rei-mark-pin {
    display: inline-flex !important; align-items: center !important; justify-content: center !important;
    width: auto !important; min-width: 18px !important; height: 18px !important;
    padding: 0 5px !important; margin: 0 2px 0 4px !important;
    text-indent: 0 !important; letter-spacing: 0 !important;
    border: 1px solid color-mix(in srgb, var(--rei-ink, #333336) 15%, transparent) !important;
    border-radius: 5px 5px 5px 1px !important;
    background: transparent !important;
    font-size: 10.5px !important; line-height: 1 !important;
    font-variant-numeric: tabular-nums !important;
    color: color-mix(in srgb, var(--rei-ink, #333336) 44%, transparent) !important;
    vertical-align: 1px !important; cursor: pointer !important;
    user-select: none !important; -webkit-user-select: none !important;
    font-family: ${SYS_FONT} !important; font-style: normal !important; font-weight: 400 !important;
    box-sizing: border-box !important;
}

#rei-edit-pop {
    position: fixed; inset: 0; z-index: 2147483646; display: none; flex-direction: column;
    background: var(--rei-ui-bg, #fff); color: var(--rei-ui-fg, #111); font-family: ${SYS_FONT};
    padding: calc(10px + var(--rei-sat, 0px)) 16px calc(16px + var(--rei-sab, 0px)); box-sizing: border-box;
}
#rei-edit-pop.open { display: flex; }
.rei-ep-head { display: flex; align-items: center; justify-content: space-between; padding: 4px 0 12px; border-bottom: 1px solid var(--rei-ui-line) !important; }
.rei-ep-title { font-size: 14px; font-weight: 600; color: var(--rei-ui-fg); }
.rei-ep-btn { border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg); border-radius: 999px; padding: 6px 14px; font-size: 12.5px; font-weight: 500; cursor: pointer; }
.rei-ep-btn.primary { background: var(--rei-ui-fg); color: var(--rei-ui-bg); border-color: var(--rei-ui-fg) !important; font-weight: 600; }
.rei-ep-ta { flex: 1; width: 100%; margin-top: 12px; padding: 12px; border: 1px solid var(--rei-ui-line) !important; border-radius: 12px; background: transparent; color: var(--rei-ui-fg); font-size: 15px; line-height: 1.75; resize: none; outline: none; box-sizing: border-box; font-family: inherit; user-select: text !important; -webkit-user-select: text !important; }

body.rei-reading #chat > .mes:has(.edit_textarea) { display: block !important; height: auto !important; }
body.rei-reading #chat > .mes:has(.edit_textarea) .mes_block { overflow-y: auto !important; }
body.rei-reading #chat > .mes:has(.edit_textarea) .mes_block > .edit_textarea {
    display: block !important; width: 100% !important; min-height: 54dvh !important;
    padding: 12px !important; margin: 4px 0 10px !important; border-radius: 10px !important;
    border: 1px solid var(--rei-ui-line) !important; background: transparent !important;
    color: var(--rei-ink) !important; font-size: 15px !important; line-height: 1.7 !important;
    box-sizing: border-box !important; user-select: text !important; -webkit-user-select: text !important;
}
body.rei-reading #chat > .mes:has(.edit_textarea) .mes_block > .mes_edit_buttons {
    display: flex !important; align-items: center !important; gap: 12px !important; padding: 6px 0 12px !important;
}
body.rei-reading #chat > .mes:has(.edit_textarea) .mes_block > .mes_edit_buttons > * {
    cursor: pointer !important; color: var(--rei-ui-fg) !important; opacity: 0.85 !important; font-size: 16px !important;
}

body.rei-reading :is(#chat, .rei-chat-clone) .mes_text img { max-width: 100% !important; max-height: 55dvh !important; object-fit: contain !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes_text pre { white-space: pre-wrap !important; overflow-wrap: anywhere !important; }
body.rei-reading :is(#chat, .rei-chat-clone) .mes_text .rei-flow-break { max-height: none !important; overflow: visible !important; break-inside: auto !important; -webkit-column-break-inside: auto !important; }
body.rei-reading:not(.rei-scroll-mode) :is(#chat, .rei-chat-clone) .mes_text iframe { display: block !important; width: 100% !important; max-height: calc(var(--rei-vp-h, 72dvh) - 12px) !important; break-inside: avoid !important; }
body.rei-reading:not(.rei-scroll-mode) :is(#chat, .rei-chat-clone) .mes_text details.rei-rich-details { break-inside: avoid !important; }
body.rei-reading:not(.rei-scroll-mode) :is(#chat, .rei-chat-clone) .mes_text details.rei-rich-details[open] {
    display: block !important; max-height: calc(var(--rei-vp-h, 72dvh) - 8px) !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important; scrollbar-width: none !important;
}
body.rei-reading:not(.rei-scroll-mode) :is(#chat, .rei-chat-clone) .mes_text details.rei-rich-details[open]::-webkit-scrollbar { display: none !important; }


.rei-turn-layer { position: absolute !important; inset: 0 !important; z-index: 80 !important; pointer-events: none !important; overflow: hidden !important; contain: strict !important; }
.rei-turn-layer.is-under { z-index: 2 !important; }
body.rei-reading.rei-scroll-mode #chat {
    display: block !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important;
    touch-action: pan-y !important; scrollbar-width: none !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
}
body.rei-reading.rei-scroll-mode #chat::-webkit-scrollbar { display: none !important; }
body.rei-reading.rei-scroll-mode #chat > #rei-header {
    position: sticky !important; top: 0 !important;
    width: 100% !important; max-width: none !important;
    background: var(--rei-top-bg, var(--rei-curl-bg, var(--rei-paper, #ffffff))) !important;
    padding: calc(8px + var(--rei-sat, 0px)) 0 10px !important; margin-bottom: 4px !important; z-index: 10 !important;
    box-shadow: 0 -24px 0 24px var(--rei-top-bg, var(--rei-curl-bg, var(--rei-paper, #ffffff))) !important;
}
body.rei-reading.rei-scroll-mode #chat > #rei-footer {
    position: fixed !important; left: var(--rei-left-space, 22px) !important; right: var(--rei-right-space, 22px) !important;
    bottom: max(10px, env(safe-area-inset-bottom, 0px)) !important; width: auto !important;
    background: transparent !important; box-shadow: none !important; border: none !important;
    margin: 0 !important; padding: 0 !important; z-index: 40 !important; pointer-events: none !important;
}
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] {
    display: block !important; position: relative !important;
    width: min(100%, 760px) !important; max-width: 100% !important; height: auto !important; min-height: 0 !important;
    margin: 0 auto 24px !important; padding: var(--rei-top-space, 10px) 0 0 0 !important;
    border: 0 !important; background: transparent !important; box-shadow: none !important;
    color: var(--rei-ink, #1a1b1e) !important; transform: none !important; box-sizing: border-box !important; z-index: 2 !important;
}
body.rei-reading.rei-scroll-mode #chat > .mes[mesid][data-rei-ch]::before {
    content: attr(data-rei-ch) !important;
    display: block !important;
    font-size: 26px !important;
    font-weight: 600 !important;
    letter-spacing: -0.01em !important;
    line-height: 1.35 !important;
    color: var(--rei-ink, #1a1b1e) !important;
    opacity: 0.92 !important;
    margin: 20px 0 22px !important;
    padding: 8px 2px 0 !important;
    border-top: none !important;
    text-indent: 0 !important;
    font-family: ${SYS_FONT} !important;
}
body.rei-reading.rei-scroll-mode #chat > .mes[mesid][data-rei-ch]:first-of-type::before {
    margin-top: 8px !important;
    padding-top: 4px !important;
}
body.rei-reading.rei-scroll-mode #chat > .mes[mesid]::after,
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_block::before,
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_block::after,
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] > :not(.mes_block),
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_block > :not(.mes_text):not(.edit_textarea):not(.mes_edit_buttons) { display: none !important; }
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_block {
    display: block !important; width: 100% !important; height: auto !important; min-height: 0 !important;
    padding: 0 !important; margin: 0 !important; border: 0 !important; background: transparent !important;
    box-shadow: none !important; overflow: visible !important; box-sizing: border-box !important;
}
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_block > .mes_text {
    display: block !important; width: 100% !important; height: auto !important;
    column-width: auto !important; column-count: auto !important; column-gap: 0 !important;
    padding: 0 !important; margin: 0 !important; border: 0 !important; background: transparent !important; box-shadow: none !important;
    font-size: var(--rei-font-size, 16.5px) !important; font-weight: var(--rei-font-weight, 400) !important;
    line-height: var(--rei-line-height, 1.95) !important; letter-spacing: var(--rei-letter-spacing, 0em) !important;
    text-align: var(--rei-text-align, left) !important; color: var(--rei-ink, #1a1b1e) !important;
    -webkit-font-smoothing: auto !important; text-rendering: optimizeLegibility !important; overflow-wrap: anywhere !important;
}
body.rei-reading.rei-scroll-mode:not(.rei-font-inherit) #chat > .mes[mesid] .mes_block > .mes_text,
body.rei-reading.rei-scroll-mode:not(.rei-font-inherit) #chat > .mes[mesid] .mes_block > .mes_text *:not(i):not([class*="fa-"]):not(code):not(pre) { font-family: var(--rei-font-family) !important; }
body.rei-reading.rei-scroll-mode #chat > .mes[mesid] .mes_text > p {
    margin: 0 0 var(--rei-para-gap, 0.85em) 0 !important; padding: 0 2px !important;
    text-indent: var(--rei-para-indent, 2em) !important; font-weight: inherit !important; letter-spacing: inherit !important;
    text-align: var(--rei-text-align, left) !important; box-sizing: border-box !important;
}
.rei-curl-mask { position: absolute; inset: 0; overflow: hidden; will-change: transform; transform: translateZ(0); }
.rei-paper-leaf { position: absolute; inset: 0; background: var(--rei-curl-bg, var(--rei-paper, #ffffff)) var(--rei-bg-img, none) center / cover no-repeat; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: translateZ(0); }
.rei-curl-fold { position: absolute; top: 0; bottom: 0; left: 0; width: 0; pointer-events: none; transform: translateZ(0); }
.rei-curl-back-shadow { position: absolute; top: 0; bottom: 0; right: 0; width: 32px; background: linear-gradient(to left, rgba(0,0,0,0.16), rgba(0,0,0,0.05) 48%, transparent); }
.rei-curl-flap { position: absolute; top: 0; bottom: 0; right: 0; width: 100px; transform-origin: right center; background-color: var(--rei-curl-bg, var(--rei-paper, #ffffff)); background-image: linear-gradient(to right, rgba(0,0,0,0.08) 0%, rgba(255,255,255,0.22) 26%, rgba(255,255,255,0.42) 58%, rgba(0,0,0,0.04) 86%, rgba(0,0,0,0.18) 100%); }
.rei-curl-shadow { position: absolute; top: 0; bottom: 0; left: 0; width: 48px; background: linear-gradient(to right, rgba(0,0,0,0.20), rgba(0,0,0,0.06) 46%, transparent); }


#rk-txt-reader {
    display: none; position: fixed; inset: 0; z-index: 9500; box-sizing: border-box;
    grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; row-gap: 2px;
    background: var(--rei-curl-bg, var(--rei-paper, #ffffff)) var(--rei-bg-img, none) center / cover no-repeat; color: var(--rei-ink, #1a1b1e);
    padding-top: calc(8px + var(--rei-sat, 0px)); padding-right: calc(var(--rei-right-space, 22px) + env(safe-area-inset-right, 0px));
    padding-bottom: calc(10px + var(--rei-sab, 0px)); padding-left: calc(var(--rei-left-space, 22px) + env(safe-area-inset-left, 0px));
    touch-action: none; user-select: none; -webkit-user-select: none; overflow: hidden;
}
#rk-txt-reader.open { display: grid; }
#rk-txt-reader.is-scroll { touch-action: pan-y; }
.rk-txt-head { grid-row: 1; width: min(100%, 760px); min-height: 22px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.rk-txt-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; opacity: 0.45; cursor: pointer; }
.rk-txt-back-chat { border: 0; background: transparent; color: var(--rei-ink); opacity: 0.65; font-size: 11.5px; padding: 2px 6px; cursor: pointer; white-space: nowrap; }
.rk-txt-vp { grid-row: 2; width: min(100%, 760px); height: 100%; min-height: 0; margin: 0 auto; padding: var(--rei-top-space, 6px) 0 var(--rei-bottom-space, 6px) 0; box-sizing: border-box; overflow: hidden; position: relative; }
#rk-txt-reader.is-scroll .rk-txt-vp { overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; scrollbar-width: none; }
#rk-txt-reader.is-scroll .rk-txt-vp::-webkit-scrollbar { display: none; }
#rk-txt-reader.is-scroll .rk-txt-text { height: auto !important; column-width: auto !important; column-gap: 0 !important; padding-bottom: 24px !important; }
.rk-txt-foot { position: fixed !important; left: var(--rei-left-space, 22px) !important; right: var(--rei-right-space, 22px) !important; bottom: max(10px, env(safe-area-inset-bottom, 0px)) !important; z-index: 40 !important; height: 20px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--rei-ink, #1a1b1e); opacity: 0.42; font-variant-numeric: tabular-nums; pointer-events: none; }
body.rei-reading.rei-scroll-mode #chat > #rei-footer { position: fixed !important; left: var(--rei-left-space, 22px) !important; right: var(--rei-right-space, 22px) !important; bottom: max(10px, env(safe-area-inset-bottom, 0px)) !important; width: auto !important; margin: 0 !important; padding: 0 !important; background: transparent !important; box-shadow: none !important; border: none !important; z-index: 40 !important; pointer-events: none !important; }
#rk-gen-notice {
    position: fixed; top: calc(14px + var(--rei-sat, 0px)); left: 50%; transform: translate(-50%, -120%); z-index: 2147483640;
    display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 999px;
    background: var(--rei-ui-bg); color: var(--rei-ui-fg); border: 1px solid var(--rei-ui-line) !important; box-shadow: 0 6px 24px rgba(0,0,0,0.14);
    font-size: 12.5px; font-weight: 600; cursor: pointer; opacity: 0; pointer-events: none; transition: transform 0.24s ease, opacity 0.24s ease;
}
#rk-gen-notice.show { transform: translate(-50%, 0); opacity: 1; pointer-events: auto; }
.rk-gen-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
.rk-gen-close { border: 0; background: transparent; color: var(--rei-ui-muted); font-size: 15px; line-height: 1; padding: 0 0 0 4px; cursor: pointer; }


body.rei-reading:not(.rei-show-native-topbar) #top-bar { position: fixed !important; top: 0 !important; left: 0 !important; width: 0 !important; height: 0 !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; border: 0 !important; background: transparent !important; pointer-events: none !important; z-index: 9660 !important; }
body.rei-reading.rei-show-native-topbar #top-bar { z-index: 9660 !important; }
body.rei-reading:not(.rei-side-open):not(.rei-show-native-topbar) #top-settings-holder { position: fixed !important; top: 0 !important; left: 0 !important; width: 0 !important; height: 0 !important; opacity: 0 !important; pointer-events: none !important; overflow: hidden !important; }
body.rei-reading:not(.rei-side-open):not(.rei-show-native-topbar) #top-settings-holder > .drawer > .drawer-toggle { display: none !important; }
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-bar {
    position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
    width: 100vw !important; height: auto !important;
    padding-top: var(--rei-sat, 0px) !important;
    background: color-mix(in srgb, var(--rei-ui-bg, #ffffff) 90%, transparent) !important;
    backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important;
    border-bottom: 1px solid var(--rei-ui-line, rgba(0,0,0,0.06)) !important;
    pointer-events: auto !important; z-index: 9660 !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder {
    position: relative !important; width: 100% !important; height: auto !important;
    opacity: 1 !important; pointer-events: auto !important; overflow: visible !important;
    display: flex !important; align-items: center !important; justify-content: space-around !important;
    padding: 4px 8px !important; background: transparent !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-side-shell > *:not(.rei-side-ext-box),
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-side-ext-box > *:not(.rei-ext-grid),
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-deco,
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-widget,
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-folder,
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-tile-img,
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-short-lb {
    display: none !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-side-shell,
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-side-ext-box {
    display: flex !important; width: 100% !important; padding: 0 !important; margin: 0 !important; gap: 0 !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-grid {
    display: flex !important; align-items: center !important; justify-content: space-around !important;
    width: 100% !important; gap: 4px !important; padding: 0 !important; margin: 0 !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-grid > .drawer {
    width: auto !important; flex: 0 0 auto !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .rei-ext-tile-box {
    width: 34px !important; height: 34px !important; aspect-ratio: auto !important;
    border: none !important; background: transparent !important; box-shadow: none !important;
    display: flex !important; align-items: center !important; justify-content: center !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #top-settings-holder .drawer-icon {
    display: inline-flex !important; color: var(--rei-ui-fg, #333) !important; font-size: 16px !important; opacity: 0.72 !important;
}
body.rei-reading.rei-show-native-topbar:not(.rei-side-open) #chat {
    padding-top: calc(48px + var(--rei-sat, 0px)) !important;
}
body.rei-reading.rei-side-open #top-settings-holder {
    position: fixed !important; top: 0 !important; left: 0 !important; bottom: 0 !important; width: 84vw !important; max-width: 350px !important; height: 100dvh !important; margin: 0 !important;
    padding: calc(24px + var(--rei-sat, 0px)) 20px calc(24px + var(--rei-sab, 0px)) !important;
    background: #fff !important; border-right: 1px solid #efefef !important; box-shadow: none !important;
    display: flex !important; flex-direction: column !important; align-items: stretch !important; gap: 4px !important;
    overflow-y: auto !important; scrollbar-width: none !important; pointer-events: auto !important; z-index: 9680 !important;
}
body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) { overflow: visible !important; }
body.rei-reading.rei-side-open #top-settings-holder::-webkit-scrollbar { display: none !important; }
body.rei-reading.rei-side-open #top-settings-holder.rei-tab-home > .drawer { display: none !important; }
body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext > .drawer { display: block !important; width: 100% !important; margin: 0 !important; }
body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext .rei-side-home-box { display: none !important; }
body.rei-reading.rei-side-open #top-settings-holder > .drawer > .drawer-toggle {
    display: flex !important; align-items: center !important; justify-content: flex-start !important; width: 100% !important; height: auto !important;
    padding: 13px 4px !important; border-bottom: 1px solid #f6f6f6 !important; border-radius: 0 !important; cursor: pointer !important; background: transparent !important;
}
body.rei-reading.rei-side-open #top-settings-holder > .drawer > .drawer-toggle:active { background: #f8f8f8 !important; }
body.rei-reading.rei-side-open #top-settings-holder .drawer-icon { color: #333 !important; opacity: 1 !important; font-size: 14.5px !important; display: inline-flex !important; align-items: center !important; gap: 14px !important; width: 100% !important; }
body.rei-reading.rei-side-open #top-settings-holder .drawer-icon::after { content: attr(data-rei-label); font-family: ${SYS_FONT} !important; font-size: 14px !important; font-weight: 500 !important; color: #111 !important; }

.rei-side-shell { display: flex; flex-direction: column; gap: 16px; margin-bottom: 6px; }
.rei-ins-profile { display: flex; align-items: center; gap: 13px; }
.rei-ins-ava { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: transparent; border: none !important; }
.rei-ins-name { font-size: 18px; font-weight: 800; color: #111; }
.rei-ins-handle { font-size: 12px; color: #8e8e93; margin-top: 2px; }
.rei-ava-strip { display: flex; align-items: center; gap: 14px; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }
.rei-ava-strip::-webkit-scrollbar { display: none; }
.rei-ava-dot { width: 46px; height: 46px; border-radius: 50%; flex: 0 0 46px; border: 0; background: #f2f2f4; overflow: hidden; cursor: pointer; padding: 0; display: grid; place-items: center; }
.rei-ava-dot.active { box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px #111; }
.rei-ava-dot img { width: 100%; height: 100%; object-fit: cover; display: block; filter: grayscale(20%); }
.rei-ava-dot.active img { filter: none; }
.rei-ava-add { background: transparent !important; color: #c7c7cc; width: 38px; height: 38px; flex: 0 0 38px; }
.rei-side-tabs { display: flex; gap: 22px; border-bottom: 1px solid #f0f0f0; }
.rei-side-tab { border: 0; background: transparent; padding: 4px 2px 9px; font-size: 13.5px; color: #8e8e93; cursor: pointer; border-bottom: 2px solid transparent; font-weight: 500; }
.rei-side-tab.active { color: #111; font-weight: 700; border-bottom-color: #111; }
.rei-side-music { display: flex; flex-direction: column; gap: 10px; padding: 4px 0 14px; border-bottom: 1px solid #f2f2f2; }
.rei-sm-lrc { font-size: 13px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-sm-banner { width: 100%; height: 104px; border-radius: 14px; overflow: hidden; background: #f4f4f5; cursor: pointer; }
.rei-sm-banner img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(20%); display: block; }
.rei-sm-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.rei-sm-meta { min-width: 0; flex: 1; }
.rei-sm-title { font-size: 15px; font-weight: 800; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-sm-artist { font-size: 12px; color: #8e8e93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-sm-ops { display: flex; align-items: center; gap: 6px; }
.rei-sm-btn { border: 0; background: transparent; color: #111; width: 26px; height: 26px; display: grid; place-items: center; cursor: pointer; padding: 0; }
.rei-sm-play { width: 34px; height: 34px; border-radius: 50%; background: #111; color: #fff; }
.rei-side-read-stack { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
.rei-side-read { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; border: 1px solid #efefef; background: #fff; cursor: pointer; }
.rei-side-read:active { background: #fafafa; }
.rei-sr-cov { width: 40px; height: 52px; border-radius: 6px; flex: 0 0 40px; background: #f4f4f5 url("${DEFAULT_COV}") center/cover no-repeat; overflow: hidden; }
.rei-sr-cov img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; }
.rei-sr-info { min-width: 0; flex: 1; }
.rei-sr-tag { font-size: 10px; letter-spacing: .08em; color: #8e8e93; font-weight: 600; }
.rei-sr-title { font-size: 14px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px; }
.rei-sr-arrow { color: #c7c7cc; flex-shrink: 0; }

#rk-side-backdrop { display: none; position: fixed; inset: 0; z-index: 9650; background: rgba(0,0,0,0.26); }
body.rei-reading.rei-side-open #rk-side-backdrop { display: block; }

body.rei-reading .drawer-content.openDrawer,
body.rei-reading #top-bar .drawer-content.openDrawer,
body.rei-reading #top-settings-holder .drawer-content.openDrawer,
body.rei-reading #rightNavHolder .drawer-content.openDrawer,
body.rei-reading #left-nav-panel.openDrawer,
body.rei-reading #right-nav-panel.openDrawer,
body.rei-reading #Backgrounds.openDrawer,
body.rei-reading #WorldInfo.openDrawer,
body.rei-reading #rm_api_block.openDrawer,
body.rei-reading #user-settings-block.openDrawer,
body.rei-reading #rm_extensions_block.openDrawer,
body.rei-reading #persona-management-block.openDrawer,
body.rei-reading #AdvancedFormatting.openDrawer {
    display: block !important; visibility: visible !important; opacity: 1 !important;
    position: fixed !important; inset: auto !important;
    top: calc(var(--rei-vtop, 0px) + var(--rei-sat, 0px) + 14px) !important;
    left: 3vw !important; right: 3vw !important; bottom: auto !important;
    margin: 0 auto !important; width: 94vw !important; min-width: 0 !important; max-width: 760px !important;
    height: calc(var(--rei-vh, 100dvh) - var(--rei-sat, 0px) - var(--rei-sab, 0px) - 28px) !important;
    max-height: calc(var(--rei-vh, 100dvh) - var(--rei-sat, 0px) - var(--rei-sab, 0px) - 28px) !important;
    transform: none !important; translate: none !important; clip-path: none !important;
    overflow-y: auto !important; overflow-x: hidden !important; z-index: 9999 !important;
    pointer-events: auto !important; box-sizing: border-box !important;
}
body.rei-reading:not(.rei-bot-open) #form_sheld { display: none !important; }
body.rei-reading #form_sheld > :not(#send_form), body.rei-reading #qr--bar { display: none !important; }
body.rei-reading.rei-bot-open #form_sheld { display: block !important; position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100% !important; max-width: 760px !important; margin: 0 auto !important; z-index: 9350 !important; }
body.rei-reading.rei-bot-open #send_form {
    display: flex !important; padding: 8px 10px calc(8px + var(--rei-sab, 0px)) !important;
    background: color-mix(in srgb, var(--rei-ui-bg) 96%, transparent) !important; backdrop-filter: blur(16px) !important;
    border-top: 1px solid var(--rei-ui-line) !important; border-radius: 16px 16px 0 0 !important; box-shadow: 0 -6px 22px rgba(0,0,0,0.08) !important;
}
body.rei-reading.rei-bot-open.rei-kb-open #send_form { padding-bottom: 8px !important; }
body.rei-reading.rei-bot-open #send_textarea { background: transparent !important; border: 0 !important; color: var(--rei-ui-fg) !important; min-height: 34px !important; resize: none !important; }


#rk-hud { position: fixed; inset: 0; z-index: 9700; pointer-events: none; display: none; font: 13px/1.5 ${SYS_FONT}; }
#rk-hud.open { display: block; pointer-events: auto; }
#rk-hud * { box-sizing: border-box; }
#rk-backdrop { position: absolute; inset: 0; background: transparent; }
#rk-top { position: absolute; top: 0; left: 0; right: 0; min-height: calc(48px + var(--rei-sat, 0px)); padding: calc(6px + var(--rei-sat, 0px)) 12px 8px; background: color-mix(in srgb, var(--rei-ui-bg) 94%, transparent); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border-bottom: 0.5px solid var(--rei-ui-line) !important; color: var(--rei-ui-fg); display: flex; align-items: center; justify-content: space-between; }
.rk-top-left { display: flex; align-items: center; gap: 2px; flex-shrink: 0; z-index: 2; }
.rk-top-btn { border: 0; background: transparent; color: var(--rei-ui-muted); width: 36px; height: 36px; padding: 0; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: opacity 0.15s, transform 0.15s; }
.rk-top-btn:active { opacity: 0.45; transform: scale(0.92); }
.rk-top-btn svg { width: 19px; height: 19px; display: block; stroke: currentColor; fill: none; stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.rk-top-title { display: none !important;  position: absolute; left: 50%; bottom: 13px; transform: translateX(-50%); max-width: calc(100% - 210px); text-align: center; font-size: 14px; font-weight: 600; letter-spacing: 0.02em; color: var(--rei-ui-fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
.rk-top-right { display: flex; align-items: center; gap: 2px; position: relative; flex-shrink: 0; z-index: 2; }
#rk-more-pop { position: absolute; top: calc(100% + 10px); right: 2px; width: 156px; padding: 5px; border-radius: 14px; background: var(--rei-ui-bg); border: 1px solid var(--rei-ui-line) !important; box-shadow: 0 12px 32px rgba(0,0,0,0.10); display: none; flex-direction: column; gap: 1px; z-index: 20; }
#rk-more-pop.open { display: flex; }
#rk-more-pop button { border: 0; background: transparent; color: var(--rei-ui-fg); padding: 9px 12px; border-radius: 9px; text-align: left; font-size: 12.5px; letter-spacing: 0.01em; cursor: pointer; }
#rk-more-pop button:active { background: var(--rei-ui-accent-soft); }
#rk-bot { position: absolute; left: 0; right: 0; bottom: 0; margin: 0 auto; width: min(540px, 100vw); background: color-mix(in srgb, var(--rei-ui-bg) 96%, transparent); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); color: var(--rei-ui-fg); border-top: 0.5px solid var(--rei-ui-line) !important; border-radius: 20px 20px 0 0; padding: 14px 18px calc(12px + var(--rei-sab, 0px)); }
@media (max-width: 540px) { #rk-bot { border-radius: 18px 18px 0 0; } }
#rk-subpanel { display: none; padding-bottom: 14px; margin-bottom: 10px; border-bottom: 0.5px solid var(--rei-ui-line) !important; max-height: 60dvh; overflow-y: auto; scrollbar-width: none; }
#rk-subpanel.open { display: block; }
#rk-subpanel::-webkit-scrollbar { display: none; }
#rk-prog-bar { display: flex; align-items: center; gap: 12px; padding: 2px 2px 14px; margin-bottom: 8px; border-bottom: 0.5px solid var(--rei-ui-line) !important; }
#rk-prog-bar.hidden { display: none; }
.rk-prog-btn { border: 0; background: transparent; color: var(--rei-ui-fg2); font-size: 12px; padding: 4px 2px; cursor: pointer; white-space: nowrap; letter-spacing: 0.02em; }
.rk-prog-btn:disabled { opacity: 0.25; }
.rk-prog-mid { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.rk-prog-label { font-size: 11px; color: var(--rei-ui-muted); text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; letter-spacing: 0.02em; }
.rk-dock { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding-top: 2px; }
.rk-dock-btn { border: 0; background: transparent; color: var(--rei-ui-muted); padding: 4px 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 10px; letter-spacing: 0.03em; transition: color 0.15s; }
.rk-dock-btn.active { color: var(--rei-ui-fg); font-weight: 600; }
.rk-dock-btn svg { width: 19px; height: 19px; stroke: currentColor; fill: none; stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.rk-dock-aa { font-size: 16px; font-weight: 500; line-height: 19px; font-family: Georgia, serif !important; }


#rk-hud input[type="range"].rk-range, dialog.rei-sheet input[type="range"].rk-range {
    -webkit-appearance: none !important; appearance: none !important; flex: 1 !important; width: 100% !important; min-width: 0 !important;
    height: 22px !important; min-height: 22px !important; margin: 0 !important; padding: 0 !important; border: 0 !important;
    background: transparent !important; box-shadow: none !important; outline: none !important; cursor: pointer !important;
}
#rk-hud input[type="range"].rk-range::-webkit-slider-runnable-track, dialog.rei-sheet input[type="range"].rk-range::-webkit-slider-runnable-track {
    -webkit-appearance: none !important; height: 1.5px !important; border: 0 !important; border-radius: 99px !important; box-shadow: none !important;
    background: linear-gradient(to right, var(--rei-ui-fg) 0%, var(--rei-ui-fg) var(--p, 0%), var(--rei-ui-line) var(--p, 0%), var(--rei-ui-line) 100%) !important;
}
#rk-hud input[type="range"].rk-range::-webkit-slider-thumb, dialog.rei-sheet input[type="range"].rk-range::-webkit-slider-thumb {
    -webkit-appearance: none !important; width: 10px !important; height: 10px !important; border-radius: 50% !important;
    margin-top: -4.25px !important; background: var(--rei-ui-fg) !important; border: 0 !important; box-shadow: none !important;
}
.rk-aa-row { display: flex; align-items: center; gap: 10px; padding: 6px 0; }
.rk-aa-label { flex: 0 0 46px; font-size: 12.5px; color: var(--rei-ui-fg2); }
.rk-aa-val { flex: 0 0 44px; text-align: right; font-size: 11.5px; color: var(--rei-ui-muted); font-variant-numeric: tabular-nums; }
.rk-size-pill { flex: 1; display: flex; align-items: center; gap: 10px; background: transparent; border: 1px solid var(--rei-ui-line) !important; border-radius: 999px; padding: 3px 12px; }
.rk-size-pill button { border: 0; background: transparent; color: var(--rei-ui-fg); font-size: 14px; font-weight: 500; padding: 4px 8px; cursor: pointer; }
.rk-font-strip { flex: 1; display: flex; align-items: center; gap: 7px; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }
.rk-font-strip::-webkit-scrollbar { display: none; }
.rk-chip { flex: 0 0 auto; border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg2); border-radius: 999px; padding: 5px 12px; font-size: 12px; cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; }
.rk-chip.active { border-color: var(--rei-ui-fg) !important; background: transparent; color: var(--rei-ui-fg); font-weight: 600; }
.rk-chip-del { font-size: 13px; opacity: 0.65; padding-left: 2px; }
.rk-seg { flex: 1; display: flex; background: transparent; border: 1px solid var(--rei-ui-line) !important; border-radius: 999px; padding: 3px; gap: 3px; }
.rk-seg button { flex: 1; border: 1px solid transparent; background: transparent; color: var(--rei-ui-muted); border-radius: 999px; padding: 5px 4px; font-size: 12px; cursor: pointer; }
.rk-seg button.active { background: transparent; border-color: var(--rei-ui-fg) !important; color: var(--rei-ui-fg); font-weight: 600; }
.rk-toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 13px; color: var(--rei-ui-fg); }
.rk-paper-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; padding: 6px 0 10px; }
.rk-paper-btn { border: 1px solid var(--rei-ui-line) !important; border-radius: 10px; padding: 9px 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 11.5px; font-weight: 500; }
.rk-paper-btn.active { border: 1.5px solid var(--rei-ui-fg) !important; font-weight: 600; }
.rei-switch { position: relative; width: 40px; height: 22px; appearance: none; -webkit-appearance: none; background: transparent; border: 1px solid var(--rei-ui-line) !important; border-radius: 999px; outline: none; cursor: pointer; transition: all 0.18s; margin: 0; flex-shrink: 0; }
.rei-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--rei-ui-muted); transition: transform 0.18s, background 0.18s; }
.rei-switch:checked { background: var(--rei-ui-fg); border-color: var(--rei-ui-fg) !important; }
.rei-switch:checked::after { transform: translateX(18px); background: var(--rei-ui-bg); }
.rei-bg-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
.rei-bg-tile { position: relative; aspect-ratio: 4/3; border-radius: 10px; overflow: hidden; border: 1px solid var(--rei-ui-line) !important; background: transparent center/cover no-repeat; cursor: pointer; }
.rei-bg-tile[aria-pressed="true"] { outline: 1.5px solid var(--rei-ui-fg); outline-offset: 2px; }
.rei-bg-tile .rei-bg-del { position: absolute; top: 3px; right: 3px; width: 18px; height: 18px; border-radius: 50%; border: 0; background: rgba(0,0,0,0.6); color: #fff; font-size: 11px; line-height: 18px; text-align: center; padding: 0; cursor: pointer; }
.rei-bg-add { aspect-ratio: 4/3; border-radius: 10px; border: 1px dashed var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-muted); display: flex; align-items: center; justify-content: center; font-size: 12px; cursor: pointer; }


#rk-hud.rei-mu-full #rk-top, #rk-hud.rei-mu-full #rk-prog-bar, #rk-hud.rei-mu-full .rk-dock { display: none !important; }
#rk-hud.rei-mu-full #rk-bot {
    position: fixed !important; inset: 0 !important; width: 100vw !important; max-width: none !important; height: 100dvh !important;
    border-radius: 0 !important; border: 0 !important; background: #fff !important; color: #111 !important;
    padding: calc(10px + var(--rei-sat, 0px)) 18px calc(154px + var(--rei-sab, 0px)) !important; overflow-y: auto !important;
}
#rk-hud.rei-mu-full #rk-subpanel { display: block !important; max-height: none !important; padding: 0 !important; margin: 0 !important; border: 0 !important; overflow: visible !important; }
.rei-mu-wrap { display: flex; flex-direction: column; gap: 18px; }
.rei-mu-topbar { display: flex; align-items: center; gap: 12px; }
.rei-mu-back-btn, .rei-mu-ava-btn { width: 38px; height: 38px; border-radius: 50%; border: 0; background: #f4f4f6; color: #111; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; overflow: hidden; padding: 0; }
.rei-mu-ava-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rei-mu-box-search { flex: 1; display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px; border-radius: 999px; background: #f3f4f6; border: 0; color: #8e8e93; }
.rei-mu-box-search input { flex: 1; min-width: 0; height: 100%; border: 0 !important; background: transparent !important; color: #111; font-size: 14px; outline: none !important; }
.rei-mu-box-search input::placeholder { color: #9a9aa0; }
.rei-mu-page-title { margin: 2px 0 -4px; font-size: 27px; font-weight: 800; color: #111; letter-spacing: -0.02em; }
.rei-mu-sec-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 4px; }
.rei-mu-sec-head h3 { margin: 0; font-size: 18px; font-weight: 700; color: #111; }
.rei-mu-sec-head span { font-size: 13px; color: #8e8e93; }
.rei-mu-list { display: flex; flex-direction: column; }
.rei-mu-row { display: flex; align-items: center; gap: 13px; padding: 9px 0; cursor: pointer; background: transparent; }
.rei-mu-row:active { opacity: 0.72; }
.rei-mu-thumb { width: 48px; height: 48px; border-radius: 7px; flex: 0 0 48px; background: #f4f4f5; overflow: hidden; display: grid; place-items: center; color: #8e8e93; border: 1px solid rgba(0,0,0,0.04); }
.rei-mu-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rei-mu-row-meta { flex: 1; min-width: 0; }
.rei-mu-row-name { font-size: 15px; color: #111; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-mu-row-sub { font-size: 12.5px; color: #8e8e93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px; }
.rei-mu-row.is-active .rei-mu-row-name { color: #111; font-weight: 700; }
.rei-mu-row-play { width: 32px; height: 32px; border-radius: 50%; border: 0; background: transparent; color: #555; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; }
.rei-mu-row-act { width: 28px; height: 28px; border-radius: 8px; border: 0; background: transparent; color: #999; font-size: 16px; cursor: pointer; flex-shrink: 0; }
.rei-mu-pl-bar { display: flex; align-items: center; gap: 16px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid #f0f0f0; padding: 2px 0 0; }
.rei-mu-pl-bar::-webkit-scrollbar { display: none; }
.rei-mu-pl-tab { flex: 0 0 auto; border: 0; border-bottom: 2px solid transparent; background: transparent; color: #8e8e93; padding: 6px 2px 9px; font-size: 13.5px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
.rei-mu-pl-tab.active { color: #111; font-weight: 700; border-bottom-color: #111; }
.rei-mu-float-area { position: fixed; left: 16px; right: 16px; bottom: calc(14px + var(--rei-sab, 0px)); max-width: 520px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; z-index: 30; pointer-events: none; }
.rei-mu-mini-pill, .rei-mu-nav-pill {
    pointer-events: auto; background: rgba(246,246,248,0.88); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 8px 28px rgba(0,0,0,0.08); border-radius: 999px;
}
.rei-mu-mini-pill { display: flex; align-items: center; gap: 10px; height: 58px; padding: 0 12px 0 8px; cursor: pointer; }
.rei-mu-mini-cov { width: 42px; height: 42px; border-radius: 50%; flex: 0 0 42px; overflow: hidden; background: #e9e9ec; display: grid; place-items: center; color: #8e8e93; }
.rei-mu-mini-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rei-mu-mini-meta { flex: 1; min-width: 0; }
.rei-mu-mini-title { font-size: 14px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-mu-mini-sub { font-size: 11.5px; color: #7a7a80; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 1px; }
.rei-mu-mini-btn { width: 34px; height: 34px; border-radius: 50%; border: 0; background: transparent; color: #111; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; padding: 0; }
.rei-mu-nav-pill { display: grid; grid-template-columns: repeat(4, 1fr); padding: 4px; height: 54px; align-items: stretch; }
.rei-mu-nav-btn { border: 0; background: transparent; color: #111; border-radius: 999px; display: grid; place-items: center; cursor: pointer; padding: 0; }
.rei-mu-nav-btn.active { background: rgba(0,0,0,0.08); }
.rei-mu-detail { display: none; position: fixed; inset: 0; z-index: 45; background: #fff; color: #111; flex-direction: column; justify-content: space-between; padding: calc(16px + var(--rei-sat, 0px)) 24px calc(28px + var(--rei-sab, 0px)); }
.rei-mu-detail.open { display: flex; }
.rei-mu-det-head { display: flex; align-items: center; justify-content: space-between; }
.rei-mu-det-cov { width: min(68vw, 280px); height: min(68vw, 280px); margin: 0 auto; border-radius: 14px; overflow: hidden; background: #f4f4f5; box-shadow: 0 14px 36px rgba(0,0,0,0.12); display: grid; place-items: center; color: #8e8e93; }
.rei-mu-det-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rei-mu-det-info { text-align: center; }
.rei-mu-det-title { font-size: 20px; font-weight: 800; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-mu-det-artist { font-size: 13.5px; color: #8e8e93; margin-top: 4px; }
.rei-mu-det-lrc { font-size: 13px; color: #555; margin-top: 12px; min-height: 20px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-mu-prog-row { display: flex; align-items: center; gap: 10px; font-size: 11px; color: #8e8e93; font-variant-numeric: tabular-nums; }
#rk-hud.rei-mu-full #rei-mu-seek::-webkit-slider-runnable-track { background: linear-gradient(to right, #111 0%, #111 var(--p, 0%), #e5e5e5 var(--p, 0%), #e5e5e5 100%) !important; }
#rk-hud.rei-mu-full #rei-mu-seek::-webkit-slider-thumb { background: #111 !important; width: 10px !important; height: 10px !important; margin-top: -3.75px !important; }
.rei-mu-det-ops { display: flex; align-items: center; justify-content: space-around; margin-top: 6px; }
.rei-mu-det-play { width: 58px; height: 58px; border-radius: 50%; border: 0; background: #111; color: #fff; display: grid; place-items: center; cursor: pointer; }
.rei-mu-like-btn { border: 0; background: transparent; padding: 6px; cursor: pointer; color: #111; display: grid; place-items: center; }
.rei-mu-like-btn.liked { color: #e5484d; }


dialog.rei-sheet {
    box-sizing: border-box !important; position: fixed !important; inset: auto 0 0 0 !important; width: min(520px, 100vw) !important; max-width: 100vw !important; max-height: 86dvh !important; margin: 0 auto !important;
    padding: 12px 16px calc(18px + var(--rei-sab, 0px)) !important; border: 0 !important; border-radius: 22px 22px 0 0 !important;
    background: var(--rei-ui-bg) !important; color: var(--rei-ui-fg) !important; box-shadow: 0 -10px 40px rgba(0,0,0,0.14) !important;
    font: 13px/1.5 ${SYS_FONT} !important; overflow-y: auto !important; scrollbar-width: none !important; z-index: 10060 !important;
}
dialog#rei-bookshelf, dialog#rei-txt-hub {
    inset: 0 !important; width: 100vw !important; max-width: 100vw !important; height: 100dvh !important; max-height: 100dvh !important;
    border-radius: 0 !important; box-shadow: none !important; background: #fff !important; color: #111 !important;
    padding: calc(12px + var(--rei-sat, 0px)) 18px calc(20px + var(--rei-sab, 0px)) !important;
}
dialog#rei-bookshelf::backdrop, dialog#rei-txt-hub::backdrop { background: #fff !important; }
dialog.rei-sheet::-webkit-scrollbar, dialog.rei-sheet *::-webkit-scrollbar { display: none !important; }
dialog.rei-sheet::backdrop { background: rgba(0,0,0,0.35) !important; }
dialog.rei-sheet * { box-sizing: border-box; }
.rei-svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.rei-handle { width: 34px; height: 4px; border-radius: 99px; background: var(--rei-ui-line); margin: 0 auto 12px; }
.rei-sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.rei-sheet-head h2 { margin: 0; font-size: 17px; font-weight: 600; color: var(--rei-ui-fg); }
.rei-circle-btn { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg); cursor: pointer; display: grid; place-items: center; }
.rei-ghost-btn { width: 100%; border: 1px solid var(--rei-ui-line) !important; border-radius: 10px; background: transparent; color: var(--rei-ui-fg); padding: 10px 14px; font-size: 13px; cursor: pointer; }
.rei-pill-act { border: 1px solid var(--rei-ui-line) !important; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 500; background: transparent; color: var(--rei-ui-fg); cursor: pointer; }

#rei-bookshelf #rei-pod-body { max-height: calc(100dvh - 76px) !important; overflow-y: auto; padding-bottom: 16px; }
.pod-top-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.pod-top-right { display: flex; align-items: center; gap: 8px; }
.pod-filter-seg { display: inline-flex; padding: 3px; border-radius: 10px; background: #f4f4f5; gap: 2px; }
.pod-filter-seg button { border: 0; border-radius: 8px; padding: 5px 11px; font-size: 12px; background: transparent; color: #666; cursor: pointer; }
.pod-filter-seg button.active { background: #fff; color: #111; font-weight: 600; }
.pod-hero { background: #fff; padding: 10px 0 20px; margin: 0 0 16px; border-bottom: 1px solid #efefef; display: flex; flex-direction: column; align-items: center; text-align: center; }
.pod-hero-cov { width: min(64vw, 240px); height: min(64vw, 240px); border-radius: 16px; overflow: hidden; margin-bottom: 16px; background: #f4f4f5; border: none !important; box-shadow: none !important; }
.pod-top-right { display: flex; align-items: center; gap: 8px; position: relative; }
.pod-more-pop { position: absolute; right: 0; top: 40px; min-width: 144px; padding: 6px; border-radius: 12px; background: rgba(255,255,255,0.96); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid rgba(0,0,0,0.07); box-shadow: 0 10px 28px rgba(0,0,0,0.12); display: none; flex-direction: column; gap: 2px; z-index: 20; }
.pod-more-pop.open { display: flex; }
.pod-more-pop button { border: 0; background: transparent; color: #18181b; padding: 9px 11px; border-radius: 8px; text-align: left; font-size: 13px; cursor: pointer; }
.pod-more-pop button:active { background: #f4f4f5; }
.pod-hero-cov img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; }
.pod-hero-title { font-size: 19px; font-weight: 700; color: #111; margin: 0 0 3px; }
.pod-hero-author { font-size: 13px; color: #666; margin: 0 0 14px; }
.pod-play-btn { border: 0; border-radius: 999px; background: #111; color: #fff; padding: 11px 52px; font-size: 14px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.pod-hero-desc { width: 100%; text-align: left; font-size: 12.5px; line-height: 1.65; color: #555; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 10px; }
.pod-hero-meta { width: 100%; text-align: left; font-size: 12px; color: #8e8e93; font-weight: 500; display: flex; align-items: center; gap: 4px; }
.pod-hero-archives { width: 100%; display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin-top: 10px; }
.pod-hero-archives::-webkit-scrollbar { display: none; }
.pod-arch-chip { flex: 0 0 auto; border: 1px solid #e5e5e5; background: #fff; color: #555; border-radius: 8px; padding: 4px 10px; font-size: 11.5px; cursor: pointer; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pod-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.pod-sec-title { font-size: 17px; font-weight: 700; color: #111; }
.pod-search-box { width: 175px; height: 32px; padding: 0 12px; border-radius: 999px; background: #f4f4f5; border: 0; display: flex; align-items: center; }
.pod-search-box input { width: 100%; border: 0 !important; background: transparent !important; outline: none !important; font-size: 12.5px; color: #111; }
.pod-ep-list { display: flex; flex-direction: column; }
.pod-ep-row { display: flex; flex-direction: column; gap: 8px; padding: 14px 2px; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.pod-ep-main { display: flex; align-items: flex-start; gap: 14px; width: 100%; }
.pod-ep-left { flex: 1; min-width: 0; }
.pod-ep-eyebrow { font-size: 11.5px; color: #8e8e93; margin-bottom: 2px; }
.pod-ep-title { font-size: 15px; font-weight: 700; color: #111; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pod-ep-desc { font-size: 12.5px; line-height: 1.45; color: #666; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 10px; }
.pod-ep-foot { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 0; }
.pod-ep-pill { border: 0; border-radius: 999px; background: #f4f4f5; color: #111; padding: 5px 13px; font-size: 11.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }
.pod-ep-more { border: 0; background: transparent; color: #a1a1aa; padding: 4px 6px; margin-left: auto; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; }
.pod-ep-more:active { opacity: 0.5; }
.pod-ep-more svg { width: 18px; height: 18px; display: block; fill: currentColor; }
.pod-ep-cov { width: 72px; height: 72px; flex: 0 0 72px; border-radius: 10px; overflow: hidden; background: #f4f4f5; border: none !important; margin-top: 4px; }
.pod-ep-cov img { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; }

#rei-txt-hub .rei-sheet-head { position: relative; display: flex; align-items: center; justify-content: space-between; height: 38px; margin-bottom: 18px; }
#rei-txt-hub .rei-sheet-head h2 { position: absolute; left: 50%; transform: translateX(-50%); font-size: 18px; font-weight: 800; letter-spacing: .08em; pointer-events: none; color: #111; }
#rei-txt-hub .rei-sheet-head > div { display: contents; }
#rei-txt-hub [data-txt-close] { order: 1; background: #f4f4f5 !important; color: #111 !important; }
#rei-txt-hub [data-txt-import] { order: 3; border-radius: 999px !important; padding: 7px 14px !important; background: #111 !important; color: #fff !important; }
#rei-txt-list { display: flex; flex-direction: column; gap: 14px; max-height: calc(100dvh - 100px); overflow-y: auto; }
.rei-txt-row { display: flex; align-items: flex-start; gap: 14px; padding: 14px; border-radius: 10px; background: #fff; border: 1px solid #ececec; cursor: pointer; }
.rei-txt-icon { position: relative; width: 64px; height: 88px; flex: 0 0 64px; border-radius: 6px; padding: 0; overflow: hidden; background: #f4f4f5 url("${DEFAULT_COV}") center/cover no-repeat; }
.rei-txt-badge { position: absolute; top: 0; right: 0; padding: 2px 6px; border-radius: 0 6px 0 6px; background: rgba(17,17,17,.75); color: #fff; font-size: 9.5px; font-weight: 600; }
.rei-txt-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.rei-txt-info strong { display: block; font-size: 16px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-txt-author { font-size: 13px; color: #666; }
.rei-txt-bar { width: 100%; height: 2px; background: #efefef; margin: 5px 0 2px; }
.rei-txt-bar > i { display: block; height: 100%; background: #111; }
.rei-txt-info span { display: block; font-size: 12px; color: #8e8e93; }
.rei-txt-del { border: 0; background: transparent; color: #999; width: 26px; height: 26px; border-radius: 50%; cursor: pointer; flex-shrink: 0; align-self: flex-end; display: grid; place-items: center; }

.rei-font-head { display: grid; grid-template-columns: 32px 1fr 32px; align-items: center; margin-bottom: 12px; }
.rei-font-head-mid { text-align: center; }
.rei-font-head-mid h2 { margin: 0; font-size: 16px; font-weight: 600; }
.rei-font-head-mid small { display: block; font-size: 11px; color: var(--rei-ui-muted); }
.rei-font-cats { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 10px; scrollbar-width: none; }
.rei-font-cat { flex: 0 0 auto; border: 1px solid var(--rei-ui-line) !important; border-radius: 999px; padding: 6px 12px; background: transparent; color: var(--rei-ui-fg2); font-size: 12px; cursor: pointer; }
.rei-font-cat.active { background: transparent; border-color: var(--rei-ui-fg) !important; color: var(--rei-ui-fg); font-weight: 600; }
.rei-font-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; max-height: 44dvh; overflow-y: auto; padding: 2px; }
.rei-font-btn { position: relative; height: 48px; padding: 0 8px; border-radius: 10px; border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg); font-size: 13.5px; cursor: pointer; display: flex; align-items: center; justify-content: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rei-font-btn[aria-pressed="true"] { border: 1.5px solid var(--rei-ui-fg) !important; color: var(--rei-ui-fg); background: transparent; font-weight: 600; }
.rei-font-del { position: absolute; top: 2px; right: 3px; width: 16px; height: 16px; border-radius: 50%; border: 0; background: rgba(0,0,0,0.45); color: #fff; font-size: 11px; line-height: 16px; padding: 0; cursor: pointer; }
.rei-font-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 14px; }
.rei-dir-list { display: flex; flex-direction: column; gap: 7px; max-height: 55dvh; overflow-y: auto; margin-top: 12px; }
.rei-dir-item { text-align: left; padding: 11px 14px; border-radius: 10px; border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg); cursor: pointer; }
.rei-dir-item[aria-current="page"] { border-color: var(--rei-ui-fg) !important; background: transparent; font-weight: 600; }
.rei-dir-item strong { display: block; font-size: 13px; }
.rei-dir-item span { display: block; margin-top: 3px; font-size: 11.5px; color: var(--rei-ui-muted); }
.rei-meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
.rei-meta-card { padding: 10px 12px; border-radius: 10px; border: 1px solid var(--rei-ui-line) !important; background: transparent; }
.rei-meta-card dt { font-size: 11px; color: var(--rei-ui-muted); }
.rei-meta-card dd { margin: 3px 0 0; font-size: 13.5px; font-weight: 600; }
.rei-reasoning-box { max-height: 36dvh; min-height: 86px; overflow-y: auto; padding: 12px; border-radius: 10px; border: 1px solid var(--rei-ui-line) !important; background: transparent; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12.5px; line-height: 1.7; color: var(--rei-ui-fg2); }
.rei-info-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 12px; }
.rei-info-btns button { border: 1px solid var(--rei-ui-line) !important; border-radius: 10px; padding: 10px 12px; background: transparent; color: var(--rei-ui-fg); font-size: 12.5px; cursor: pointer; }

#rei-quote-pop { position: fixed; inset: 0; z-index: 2147483645; display: none; align-items: flex-end; justify-content: center; background: rgba(0,0,0,0.22); padding: 16px 14px calc(22px + var(--rei-sab, 0px)); }
#rei-quote-pop.open { display: flex; }
.rei-qp-card { width: min(480px, 100%); background: var(--rei-ui-bg); color: var(--rei-ui-fg); border: 1px solid var(--rei-ui-line) !important; border-radius: 16px; padding: 16px; box-shadow: 0 12px 36px rgba(0,0,0,0.14); display: flex; flex-direction: column; gap: 12px; font-family: ${SYS_FONT}; }
.rei-qp-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--rei-ui-muted); letter-spacing: 0.04em; }
.rei-qp-text { width: 100%; min-height: 88px; max-height: 32dvh; border: 1px solid var(--rei-ui-line) !important; border-radius: 10px; background: transparent; color: var(--rei-ui-fg); padding: 10px 12px; font-size: 13.5px; line-height: 1.65; resize: none; outline: none; font-family: inherit; box-sizing: border-box; }
.rei-qp-acts { display: flex; gap: 8px; }
.rei-qp-btn { flex: 1; height: 38px; border-radius: 10px; border: 1px solid var(--rei-ui-line) !important; background: transparent; color: var(--rei-ui-fg); font-size: 13px; font-weight: 500; cursor: pointer; }
.rei-qp-btn.primary { border-color: var(--rei-ui-fg) !important; background: var(--rei-ui-fg); color: var(--rei-ui-bg); font-weight: 600; }
#rei-sel-bar { position: fixed; left: 50%; bottom: calc(24px + var(--rei-sab, 0px)); transform: translate(-50%, 16px); z-index: 2147483644; display: inline-flex; align-items: center; gap: 2px; padding: 5px; border-radius: 999px; background: var(--rei-ui-bg); color: var(--rei-ui-fg); border: 1px solid var(--rei-ui-line) !important; box-shadow: 0 8px 28px rgba(0,0,0,0.12); opacity: 0; pointer-events: none; transition: opacity 0.16s ease, transform 0.16s ease; font-family: ${SYS_FONT}; }
#rei-sel-bar.open { opacity: 1; pointer-events: auto; transform: translate(-50%, 0); }
#rei-sel-bar button { border: 0; background: transparent; color: var(--rei-ui-fg); padding: 7px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 500; cursor: pointer; white-space: nowrap; }
#rei-sel-bar button:active { background: var(--rei-ui-accent-soft); }
#rei-sel-bar .rei-sb-div { width: 1px; height: 14px; background: var(--rei-ui-line); }
.rei-qp-quote-preview { font-size: 12.5px; line-height: 1.6; color: var(--rei-ui-fg2); padding: 8px 10px; border-left: 2px solid var(--rei-ui-fg); background: transparent; max-height: 16dvh; overflow-y: auto; }
.rei-info-btns button:disabled { opacity: 0.4; }
#rei-toast { position: fixed; left: 50%; top: 12%; transform: translate(-50%, -10px); z-index: 2147483647; padding: 8px 18px; border-radius: 999px; background: rgba(26,27,30,0.88); color: #fff; font-size: 12.5px; backdrop-filter: blur(10px); pointer-events: none; opacity: 0; transition: all 0.2s ease; }
#rei-toast.show { opacity: 1; transform: translate(-50%, 0); }


body.rei-reading #chat .welcomePanel {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 6px 0 18px !important;
    margin: 0 0 14px !important;
    width: 100% !important;
    max-width: 100% !important;
    color: var(--rei-ink, #1a1b1e) !important;
}
body.rei-reading #chat .welcomePanel .welcomePanelHeader,
body.rei-reading #chat .welcomePanel > .flex-container:first-child {
    align-items: center !important;
    gap: 10px !important;
    padding-bottom: 12px !important;
    margin-bottom: 12px !important;
    border-bottom: 1px solid color-mix(in srgb, var(--rei-ink, #1a1b1e) 8%, transparent) !important;
}
body.rei-reading #chat .welcomePanel h1,
body.rei-reading #chat .welcomePanel h2,
body.rei-reading #chat .welcomePanel .welcomeTitle {
    font-size: 16px !important;
    font-weight: 600 !important;
    letter-spacing: -0.01em !important;
    color: var(--rei-ink, #1a1b1e) !important;
    line-height: 1.35 !important;
    margin: 0 !important;
}
body.rei-reading #chat .welcomePanel h3,
body.rei-reading #chat .welcomePanel .recentChatsTitle {
    font-size: 12px !important;
    font-weight: 600 !important;
    letter-spacing: 0.06em !important;
    color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 46%, transparent) !important;
    text-transform: uppercase !important;
}
body.rei-reading #chat .welcomePanel a[href*="github"],
body.rei-reading #chat .welcomePanel a[href*="discord"],
body.rei-reading #chat .welcomePanel .fa-circle-question,
body.rei-reading #chat .welcomePanel .fa-github,
body.rei-reading #chat .welcomePanel .fa-discord,
body.rei-reading #chat .welcomePanel img[src*="logo"],
body.rei-reading #chat .welcomePanel .welcomeLogo {
    display: none !important;
}
body.rei-reading #chat .welcomePanel .menu_button,
body.rei-reading #chat .welcomePanel button {
    background: transparent !important;
    border: 1px solid color-mix(in srgb, var(--rei-ink, #1a1b1e) 12%, transparent) !important;
    color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 68%, transparent) !important;
    border-radius: 999px !important;
    box-shadow: none !important;
    font-size: 12px !important;
    font-weight: 500 !important;
}
body.rei-reading #chat .welcomePanel .recentChats {
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    margin-top: 8px !important;
}
body.rei-reading #chat .welcomePanel .recentChat {
    background: transparent !important;
    border: 1px solid color-mix(in srgb, var(--rei-ink, #1a1b1e) 9%, transparent) !important;
    border-radius: 14px !important;
    padding: 12px 13px !important;
    box-shadow: none !important;
    transition: background 0.15s !important;
}
body.rei-reading #chat .welcomePanel .recentChat:active {
    background: color-mix(in srgb, var(--rei-ink, #1a1b1e) 3%, transparent) !important;
}
body.rei-reading #chat .welcomePanel .recentChat .avatar,
body.rei-reading #chat .welcomePanel .recentChat .avatar img {
    border: none !important;
    box-shadow: none !important;
    border-radius: 10px !important;
    object-fit: cover !important;
}
body.rei-reading #chat .welcomePanel .recentChat .characterName {
    font-size: 14px !important;
    font-weight: 600 !important;
    color: var(--rei-ink, #1a1b1e) !important;
}
body.rei-reading #chat .welcomePanel .recentChat .chatDate,
body.rei-reading #chat .welcomePanel .recentChat .chatStats,
body.rei-reading #chat .welcomePanel .recentChat .chatMessage {
    font-size: 12px !important;
    color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 52%, transparent) !important;
    line-height: 1.5 !important;
}
body.rei-reading #chat .welcomePanel .recentChat .recentChatButtons .menu_button,
body.rei-reading #chat .welcomePanel .recentChat .menu_button {
    border: none !important;
    background: transparent !important;
    color: color-mix(in srgb, var(--rei-ink, #1a1b1e) 40%, transparent) !important;
    padding: 4px 6px !important;
    min-width: auto !important;
}


#rei-bg-layer {
    display: none;
    position: fixed !important;
    inset: 0 !important;
    width: 100vw !important;
    height: 100dvh !important;
    background-color: var(--rei-curl-bg, var(--rei-paper, #ffffff)) !important;
    background-position: center center !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    transform-origin: center center !important;
    will-change: transform !important;
    z-index: 0 !important;
    pointer-events: none !important;
}
body.rei-reading.rei-bg-on #rei-bg-layer { display: block !important; }
body.rei-reading:has(#rk-txt-reader.open) #sheld {
    visibility: hidden !important;
    pointer-events: none !important;
}
body.rei-reading.rei-scroll-mode #chat > #rei-header {
    position: relative !important;
    margin-bottom: 12px !important;
}
body.rei-reading.rei-bg-on #sheld,
body.rei-reading.rei-bg-on #chat,
body.rei-reading.rei-bg-on #rk-txt-reader {
    background: transparent !important;
    background-image: none !important;
}
body.rei-reading.rei-bg-on #sheld { z-index: 1 !important; }
body.rei-reading.rei-scroll-mode.rei-bg-on #chat > #rei-header {
    background: transparent !important;
    box-shadow: none !important;
}
body.rei-reading.rei-bg-on #rk-txt-reader .rk-txt-head {
    background: transparent !important;
    box-shadow: none !important;
}
`;
        const styleEl = d.createElement('style');
        styleEl.id = 'rei-weread-style';
        styleEl.textContent = REI_CSS;
        d.head.appendChild(styleEl);

        const sv = (p, s = 15, f = 0) => `<svg style="width:${s}px;height:${s}px;${f ? 'fill:currentColor;stroke:none' : 'stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round'};flex-shrink:0;pointer-events:none" viewBox="0 0 24 24">${p}</svg>`;
        const ICONS = {
            back: sv('<polyline points="15 18 9 12 15 6"/>', 18),
            chevRight: sv('<polyline points="9 18 15 12 9 6"/>', 17),
            chevDown: sv('<polyline points="6 9 12 15 18 9"/>', 20),
            sidebar: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><line x1="9.2" y1="4.5" x2="9.2" y2="19.5"/></svg>',
            shelf: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="4.2" height="14" rx="1"/><rect x="10" y="5" width="4.2" height="14" rx="1"/><path d="M16.2 5.4l3.6 13.2"/></svg>',
            more: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>',
            dir: '<svg viewBox="0 0 24 24"><line x1="4.5" y1="7" x2="19.5" y2="7"/><line x1="4.5" y1="12" x2="19.5" y2="12"/><line x1="4.5" y1="17" x2="13.5" y2="17"/></svg>',
            flip: '<svg viewBox="0 0 24 24"><path d="M3.5 6.5c2.5-1.2 5.5-1.2 8.5 0 3-1.2 6-1.2 8.5 0v11.5c-2.5-1.2-5.5-1.2-8.5 0-3-1.2-6-1.2-8.5 0z"/><line x1="12" y1="6.5" x2="12" y2="18"/></svg>',
            sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.8"/><path d="M12 3.5v2M12 18.5v2M5.99 5.99l1.42 1.42M16.59 16.59l1.42 1.42M3.5 12h2M18.5 12h2M5.99 18.01l1.42-1.42M16.59 7.41l1.42-1.42"/></svg>',
            book: '<svg viewBox="0 0 24 24"><path d="M3.5 6.2c2.5-1.1 5.5-1.1 8.5 0 3-1.1 6-1.1 8.5 0v11.6c-2.5-1.1-5.5-1.1-8.5 0-3-1.1-6-1.1-8.5 0z"/><line x1="12" y1="6.2" x2="12" y2="17.8"/></svg>',
            edit: '<svg viewBox="0 0 24 24"><path d="M11 4.5H6a2 2 0 0 0-2 2v11.5a2 2 0 0 0 2 2h11.5a2 2 0 0 0 2-2V13"/><path d="M18.2 3.8a2 2 0 0 1 2.8 2.8l-8.4 8.4-3.6.9.9-3.6 8.3-8.5z"/></svg>',
            search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/></svg>',
            bookmark: sv('<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/>', 13, 0),
            bookmarkF: sv('<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/>', 13, 1),
            close: '<svg class="rei-svg" viewBox="0 0 24 24"><path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/></svg>',
            play: sv('<polygon points="6 4 20 12 6 20 6 4"/>', 11, 1),
            playOutline: sv('<polygon points="7 4 19 12 7 20 7 4"/>', 16, 0),
            pauseOutline: sv('<line x1="8" y1="5" x2="8" y2="19"/><line x1="16" y1="5" x2="16" y2="19"/>', 16, 0),
            playB: sv('<polygon points="7 4 20 12 7 20 7 4"/>', 16, 1),
            pauseB: sv('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', 16, 1),
            prev: sv('<polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="5" width="2.2" height="14"/>', 14, 1),
            next: sv('<polygon points="5 4 15 12 5 20 5 4"/><rect x="17" y="5" width="2.2" height="14"/>', 14, 1),
            star: sv('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', 12, 1),
            heart: sv('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>', 18, 0),
            heartF: sv('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>', 18, 1),
            search: sv('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', 17, 0),
            home: sv('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', 20, 0),
            library: sv('<line x1="6" y1="5" x2="6" y2="19"/><line x1="11" y1="5" x2="11" y2="19"/><line x1="15.5" y1="5.5" x2="19.5" y2="18.5"/>', 20, 0),
            plus: sv('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 18, 0),
            user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>', 20, 0),
            loop: '<svg class="rei-svg" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3.5 11.5V9.5c0-2.2 1.8-4 4-4h13"/><polyline points="7 23 3 19 7 15"/><path d="M20.5 12.5v2c0 2.2-1.8 4-4 4h-13"/></svg>',
            one: '<svg class="rei-svg" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3.5 11.5V9.5c0-2.2 1.8-4 4-4h13"/><polyline points="7 23 3 19 7 15"/><path d="M20.5 12.5v2c0 2.2-1.8 4-4 4h-13"/><path d="M12 9v6"/></svg>',
            shuffle: '<svg class="rei-svg" viewBox="0 0 24 24"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
            note: '<svg viewBox="0 0 24 24"><path d="M9 17.5V6.5l10-2v11"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="16.8" cy="15.5" r="2.2"/></svg>'
        };

        const STORAGE_KEY = 'rei.prefs';
        const STYLES_KEY = 'rei.theme.presets';
        const BG_PRESETS_KEY = 'rei.bg.list';
        const DB_NAME = 'rei.vault';
        const DB_STORE = 'rei_blobs';
        const DEFAULTS = {
            paper: '#ffffff', ink: '#1a1b1e', uiTheme: 'light', fontId: 'system',
            fontSize: 16.5, fontWeight: '400', lineHeight: 1.95, letterSpacing: 0,
            paraGap: 0.85, paraIndent: true, showWordCount: false, showPercent: true,
            leftSpace: 22, rightSpace: 22, topSpace: 16, bottomSpace: 6,
            textAlign: 'left', flipMode: 'curl', backgroundId: null, backgroundEnabled: false, bgScale: 100, bgX: 0, bgY: 0
        };
        const settings = Object.assign({}, DEFAULTS);
        try { const rs = JSON.parse(w.localStorage.getItem(STORAGE_KEY) || '{}'); if (rs && typeof rs === 'object') Object.assign(settings, rs); } catch {}
        if (!['curl', 'slide', 'scroll'].includes(settings.flipMode)) settings.flipMode = 'curl';
        if (!['left', 'justify'].includes(settings.textAlign)) settings.textAlign = 'justify';
        if (!['400', '500', '600'].includes(String(settings.fontWeight))) settings.fontWeight = '400';

        let savedStyles = []; try { const r = JSON.parse(w.localStorage.getItem(STYLES_KEY) || '[]'); if (Array.isArray(r)) savedStyles = r; } catch {}
        let savedBgConfigs = []; try { const r = JSON.parse(w.localStorage.getItem(BG_PRESETS_KEY) || '[]'); if (Array.isArray(r)) savedBgConfigs = r; } catch {}

        let toastTimer = null, dbPromise = null, origViewport = null, origThemeMetas = null;
        const listeners = new Map(), mounts = new Map();

        const openDB = () => dbPromise || (dbPromise = new Promise((res, rej) => {
            if (!w.indexedDB) return rej(new Error('No IDB'));
            const req = w.indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE); };
            req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error);
        }));
        const dbGet = k => openDB().then(db => new Promise((res, rej) => { const r = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => rej(r.error); }));
        const dbPut = (k, v) => openDB().then(db => new Promise((res, rej) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }));
        const dbDel = k => openDB().then(db => new Promise(res => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete(k); tx.oncomplete = () => res(); tx.onerror = () => res(); })).catch(() => {});

        function isDarkHex(hex) {
            const m = String(hex || '').match(/^#?([0-9a-f]{6})$/i); if (!m) return false;
            const n = parseInt(m[1], 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 128;
        }
        function extractWallpaperPalette(img) {
            try {
                const width = 48, height = 64, cvs = d.createElement('canvas'); cvs.width = width; cvs.height = height;
                const ctx = cvs.getContext('2d', { willReadFrequently: true }); if (!ctx) return null;
                ctx.drawImage(img, 0, 0, width, height);
                const sample = (y0, y1) => {
                    const data = ctx.getImageData(0, y0, width, Math.max(1, y1 - y0)).data; let r = 0, g = 0, b = 0, c = 0;
                    for (let i = 0; i < data.length; i += 4) { if (data[i + 3] < 20) continue; r += data[i]; g += data[i + 1]; b += data[i + 2]; c++; }
                    if (!c) return { hex: '#ffffff', lum: 255 };
                    r = Math.round(r / c); g = Math.round(g / c); b = Math.round(b / c);
                    return { hex: '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''), lum: (r * 299 + g * 587 + b * 114) / 1000 };
                };
                const topS = sample(0, 8), botS = sample(height - 8, height), midS = sample(8, height - 8);
                return { top: topS.hex, bot: botS.hex, mid: midS.hex, topInk: topS.lum < 128 ? '#e6ebf2' : '#1a1b1e', botInk: botS.lum < 128 ? '#e6ebf2' : '#1a1b1e' };
            } catch { return null; }
        }

        const S = {
            version: 3, w, d, chat, sheld, DEFAULT_COV, SYS_FONT, ICONS, DEFAULTS,
            THEMES: [
                { name: '纯白', paper: '#ffffff', ink: '#1d1d1f', dark: false },
                { name: '冷白', paper: '#f8f8fa', ink: '#2c2c2e', dark: false },
                { name: '雾白', paper: '#f8f9fb', ink: '#333336', dark: false },
                { name: '深灰', paper: '#1c1c1e', ink: '#a5a6ac', dark: true },
                { name: '纯黑', paper: '#000000', ink: '#8a8b90', dark: true }
            ],
            BUILTIN_STYLES: [
                { name: '长佩', fontId: 'system', fontSize: 16, fontWeight: '400', textAlign: 'left', lineHeight: 2.00, letterSpacing: 0, paraGap: 0.85, leftSpace: 20, rightSpace: 16, topSpace: 22, bottomSpace: 6, paraIndent: true },
                { name: '配套·冷白', paper: '#f8f8fa', ink: '#2c2c2e', fontId: 'system', fontSize: 17, fontWeight: '400', textAlign: 'left', lineHeight: 1.95, letterSpacing: 0, paraGap: 0.75, leftSpace: 24, rightSpace: 24, topSpace: 14, paraIndent: true },
                { name: '配套·雾白', paper: '#f8f9fb', ink: '#333336', fontId: 'system', fontSize: 16.5, fontWeight: '400', textAlign: 'left', lineHeight: 1.98, letterSpacing: 0, paraGap: 0.90, leftSpace: 22, rightSpace: 22, topSpace: 18, paraIndent: true }
            ],
            FLIPS: [['curl', '仿真翻页'], ['slide', '左右滑动'], ['scroll', '上下滚动']],
            ALIGNS: [['left', '左对齐'], ['justify', '两端对齐']],
            WEIGHTS: [['400', '常规'], ['500', '中等'], ['600', '粗体']],
            settings, savedStyles, savedBgConfigs, backgrounds: [],
            saveSettings: () => { try { w.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {} },
            persistSavedStyles: () => { try { w.localStorage.setItem(STYLES_KEY, JSON.stringify(savedStyles)); } catch {} },
            persistBgConfigs: () => { try { w.localStorage.setItem(BG_PRESETS_KEY, JSON.stringify(savedBgConfigs)); } catch {} },
            getCtx: () => { try { return w.SillyTavern?.getContext?.() || null; } catch { return null; } },
            fmtWords: n => !n ? '' : n >= 10000 ? `${(n / 10000).toFixed(1)} 万字` : `${n.toLocaleString()} 字`,
            cleanTxtTitle: t => { const r = String(t || '').trim(), m = r.match(/《\s*([^《》]+?)\s*》/); return m ? m[1] : r; },
            isDarkHex, dbGet, dbPut, dbDel,
            showToast(msg) {
                let el = d.getElementById('rei-toast'); if (!el) { el = d.createElement('div'); el.id = 'rei-toast'; d.body.appendChild(el); }
                el.textContent = String(msg || '').replace(/✨\s*/g, ''); el.classList.add('show');
                clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
            },
            updateRangeFill(el) {
                if (!el) return; const min = Number(el.min || 0), max = Number(el.max || 100), val = Number(el.value || 0);
                el.style.setProperty('--p', `${(max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0).toFixed(1)}%`);
            },
            async prepareImage(item) {
                const rawUrl = w.URL.createObjectURL(item.blob), img = new w.Image(); img.src = rawUrl;
                try { await img.decode(); } catch { w.URL.revokeObjectURL(rawUrl); throw new Error('图片无法解析'); }
                const palette = extractWallpaperPalette(img); let renderUrl = rawUrl;
                const maxDim = 1920, nw = img.naturalWidth || 0, nh = img.naturalHeight || 0;
                if (nw > maxDim || nh > maxDim) {
                    try {
                        const sc = maxDim / Math.max(nw, nh), cvs = d.createElement('canvas'); cvs.width = Math.max(1, Math.round(nw * sc)); cvs.height = Math.max(1, Math.round(nh * sc));
                        const c2d = cvs.getContext('2d'); if (c2d) { c2d.drawImage(img, 0, 0, cvs.width, cvs.height); const b = await new Promise(res => cvs.toBlob(res, 'image/jpeg', 0.9)); if (b) { renderUrl = w.URL.createObjectURL(b); w.URL.revokeObjectURL(rawUrl); } }
                    } catch {}
                }
                return { id: item.id, name: item.name, blob: item.blob, url: renderUrl, palette };
            },
            getActivePalette() {
                const selBg = S.backgrounds.find(b => b.id === settings.backgroundId);
                return (selBg && settings.backgroundEnabled && selBg.palette) ? selBg.palette : { top: settings.paper, bot: settings.paper, mid: settings.paper, topInk: settings.ink, botInk: settings.ink };
            },
            _ttBackdropMod: null,
            _immMusicTone: null,
            _nativeBgUrlMap: new Map(),
            _nativeBgUploading: new Map(),
            async _loadTtBackdropMod() {
                if (this._ttBackdropMod !== null) return this._ttBackdropMod;
                const candidates = ['/scripts/window-backdrop.js', '../../../../scripts/window-backdrop.js'];
                for (const u of candidates) {
                    try {
                        const mod = await import(u);
                        if (mod) { this._ttBackdropMod = mod; return mod; }
                    } catch {}
                }
                this._ttBackdropMod = false;
                return false;
            },
            async _ensureNativeBgUrl(selBg) {
                if (!selBg || !selBg.id || !selBg.blob) return null;
                if (this._nativeBgUrlMap.has(selBg.id)) return this._nativeBgUrlMap.get(selBg.id);
                if (this._nativeBgUploading.has(selBg.id)) return this._nativeBgUploading.get(selBg.id);
                const task = (async () => {
                    try {
                        const ctx = S.getCtx();
                        const headers = (typeof ctx?.getRequestHeaders === 'function')
                            ? ctx.getRequestHeaders({ omitContentType: true })
                            : {};
                        const ext = (selBg.blob.type && selBg.blob.type.includes('png')) ? 'png' : 'jpg';
                        const safeId = String(selBg.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(-8) || 'bg';
                        const fname = `rei_rei_bg_${safeId}.${ext}`;
                        const fd = new FormData();
                        fd.append('avatar', selBg.blob, fname);
                        const resp = await fetch('/api/backgrounds/upload', { method: 'POST', headers, body: fd });
                        if (!resp.ok) return null;
                        const txt = (await resp.text()).trim();
                        let saved = txt;
                        try {
                            const j = JSON.parse(txt);
                            saved = j.path || j.name || j.file || j.filename || txt;
                        } catch {}
                        saved = String(saved || fname).replace(/^"|"$/g, '').replace(/^\/?backgrounds\//, '');
                        if (!saved) saved = fname;
                        const url = `/backgrounds/${encodeURIComponent(saved)}`;
                        this._nativeBgUrlMap.set(selBg.id, url);
                        return url;
                    } catch {
                        return null;
                    } finally {
                        this._nativeBgUploading.delete(selBg.id);
                    }
                })();
                this._nativeBgUploading.set(selBg.id, task);
                return task;
            },
            triggerTtWindowBackdrop(hexColor, imageUrl = null) {
                const run = async () => {
                    try {
                        const mod = await this._loadTtBackdropMod();
                        if (mod && typeof mod.applyWindowBackdrop === 'function') {
                            try {
                                if (imageUrl) mod.applyWindowBackdrop({ image: `url("${imageUrl}")`, fitting: 'cover' });
                                else mod.applyWindowBackdrop({ image: 'none' });
                            } catch {
                                try { mod.applyWindowBackdrop(); } catch {}
                            }
                        }
                        if (!imageUrl && hexColor && window.__TAURI_INTERNALS__?.invoke) {
                            let rev = 0;
                            try {
                                const snap = window.__TAURITAVERN__?.api?.layout?.getSnapshot?.();
                                if (snap && typeof snap.revision === 'number') rev = snap.revision;
                            } catch {}
                            const tryCmds = [
                                ['plugin:window-layout|set_window_backdrop', { revision: rev, backgroundColor: hexColor, background_color: hexColor, color: hexColor }],
                                ['set_window_backdrop', { revision: rev, backgroundColor: hexColor, background_color: hexColor, color: hexColor }],
                            ];
                            for (const [cmd, args] of tryCmds) {
                                try { await window.__TAURI_INTERNALS__.invoke(cmd, args); break; } catch {}
                            }
                        }
                    } catch {}
                };
                requestAnimationFrame(() => requestAnimationFrame(run));
            },
            setImmersiveMusicTone(color) {
                this._immMusicTone = color ? String(color).trim() : null;
                this.refreshNativeBar();
            },
            setNativeBarColor(color) {
                this.refreshNativeBar(color);
            },
            refreshNativeBar(explicitOverride) {
                if (!S.reader?.isEnabled?.() && !d.body.classList.contains('rei-reading') && !d.getElementById('rk-txt-reader')?.classList.contains('open')) return;
                const hud = d.getElementById('rk-hud');
                const isWhiteOverlay = !!(
                    hud?.classList.contains('rei-mu-full') ||
                    d.body.classList.contains('rei-side-open') ||
                    d.querySelector('dialog.rei-sheet[open]')
                );
                if (isWhiteOverlay) {
                    this._applyNativeBarVisual('#ffffff', null);
                } else {
                    const pal = S.getActivePalette();
                    const selBg = S.backgrounds.find(b => b.id === settings.backgroundId);
                    if (settings.backgroundEnabled && selBg && selBg.blob) {
                        const cachedUrl = this._nativeBgUrlMap.get(selBg.id);
                        if (cachedUrl) {
                            this._applyNativeBarVisual(pal.top, cachedUrl);
                        } else {
                            this._applyNativeBarVisual(pal.top, null);
                            this._ensureNativeBgUrl(selBg).then(u => {
                                if (u) this.refreshNativeBar();
                            });
                        }
                    } else {
                        this._applyNativeBarVisual(explicitOverride || pal.top, null);
                    }
                }
            },
            _applyNativeBarVisual(color, imageUrl) {
                const topCol = color || '#ffffff';
                const metas = [...d.querySelectorAll('meta[name="theme-color"]')];
                if (origThemeMetas === null) origThemeMetas = metas.map(m => ({ el: m, content: m.getAttribute('content'), media: m.getAttribute('media') }));
                if (!metas.length) { const m = d.createElement('meta'); m.name = 'theme-color'; m.dataset.reiAdded = '1'; m.setAttribute('content', topCol); d.head.appendChild(m); }
                else metas.forEach(m => { if (m.hasAttribute('media')) m.removeAttribute('media'); m.setAttribute('content', topCol); });
                d.documentElement.style.setProperty('background', topCol, 'important');
                d.documentElement.style.setProperty('background-color', topCol, 'important');
                d.documentElement.style.setProperty('background-image', 'none', 'important');
                d.body.style.setProperty('background', topCol, 'important');
                d.body.style.setProperty('background-color', topCol, 'important');
                d.body.style.setProperty('background-image', 'none', 'important');
                const bg1 = d.getElementById('bg1');
                if (imageUrl && bg1) {
                    d.body.classList.add('rei-tt-native-bg');
                    bg1.style.setProperty('opacity', '1', 'important');
                    bg1.style.setProperty('visibility', 'visible', 'important');
                    bg1.style.setProperty('z-index', '-1', 'important');
                    bg1.style.setProperty('background-color', topCol, 'important');
                    bg1.style.setProperty('background-image', `url("${imageUrl}")`, 'important');
                    bg1.style.setProperty('background-size', 'cover', 'important');
                    bg1.style.setProperty('background-position', 'center', 'important');
                    bg1.style.removeProperty('transform');
                    this.triggerTtWindowBackdrop(topCol, imageUrl);
                } else {
                    d.body.classList.remove('rei-tt-native-bg');
                    ['bg1', 'bg_custom'].forEach(id => {
                        const el = d.getElementById(id);
                        if (el) {
                            el.style.setProperty('opacity', '0', 'important');
                            el.style.setProperty('background', topCol, 'important');
                            el.style.setProperty('background-color', topCol, 'important');
                            el.style.setProperty('background-image', 'none', 'important');
                            el.style.removeProperty('transform');
                            el.style.removeProperty('transform-origin');
                        }
                    });
                    this.triggerTtWindowBackdrop(topCol, null);
                }
            },
            syncStatusBarColor(onMode) {
                const vp = d.querySelector('meta[name="viewport"]');
                if (onMode) {
                    if (vp) {
                        if (origViewport === null) origViewport = vp.getAttribute('content') || '';
                        if (!/viewport-fit\s*=\s*cover/i.test(origViewport)) vp.setAttribute('content', origViewport ? `${origViewport}, viewport-fit=cover` : 'width=device-width, initial-scale=1.0, viewport-fit=cover');
                    }
                    this.refreshNativeBar();
                } else {
                    this._immMusicTone = null;
                    d.body.classList.remove('rei-tt-native-bg');
                    if (vp && origViewport !== null) { vp.setAttribute('content', origViewport); origViewport = null; }
                    d.querySelectorAll('meta[name="theme-color"][data-rei-added="1"]').forEach(m => m.remove());
                    if (origThemeMetas !== null) { origThemeMetas.forEach(it => { if (!it.el.isConnected) return; if (it.content === null) it.el.removeAttribute('content'); else it.el.setAttribute('content', it.content); if (it.media === null) it.el.removeAttribute('media'); else it.el.setAttribute('media', it.media); }); origThemeMetas = null; }
                    ['background', 'background-color', 'background-image', 'opacity', 'visibility'].forEach(p => { d.documentElement.style.removeProperty(p); d.body.style.removeProperty(p); ['bg1', 'bg_custom'].forEach(id => d.getElementById(id)?.style.removeProperty(p)); });
                    this.triggerTtWindowBackdrop(null, null);
                }
            },
            applyAppearance() {
                S.reader?.invalidateTemplate?.();
                const s = d.documentElement.style, pal = S.getActivePalette();
                const curFont = S.fonts?.getCurrent?.() || { id: 'system', family: SYS_FONT };
                const baseBg = (settings.backgroundEnabled && pal?.top) ? pal.top : settings.paper;
                const fg = (settings.backgroundEnabled && pal?.topInk) ? pal.topInk : settings.ink;
                const dark = isDarkHex(baseBg); settings.uiTheme = dark ? 'dark' : 'light';

                s.setProperty('--rei-ui-bg', baseBg); s.setProperty('--rei-ui-fg', fg);
                s.setProperty('--rei-ui-fg2', `color-mix(in srgb, ${fg} 72%, transparent)`);
                s.setProperty('--rei-ui-muted', `color-mix(in srgb, ${fg} 48%, transparent)`);
                s.setProperty('--rei-ui-line', dark ? `color-mix(in srgb, ${fg} 18%, transparent)` : `color-mix(in srgb, ${fg} 14%, transparent)`);
                s.setProperty('--rei-ui-card', dark ? `color-mix(in srgb, ${baseBg} 90%, #ffffff 10%)` : `color-mix(in srgb, ${baseBg} 55%, #ffffff 45%)`);
                s.setProperty('--rei-ui-surface', dark ? `color-mix(in srgb, ${baseBg} 84%, #ffffff 16%)` : `color-mix(in srgb, ${baseBg} 93%, ${fg} 7%)`);
                s.setProperty('--rei-ui-accent', dark ? '#e4e4e7' : '#111111');
                s.setProperty('--rei-ui-accent-soft', dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)');

                s.setProperty('--rei-paper', settings.paper); s.setProperty('--rei-ink', settings.ink);
                s.setProperty('--rei-top-bg', pal.top); s.setProperty('--rei-bot-bg', pal.bot); s.setProperty('--rei-curl-bg', pal.mid);
                s.setProperty('--rei-top-ink', pal.topInk); s.setProperty('--rei-bot-ink', pal.botInk);
                s.setProperty('--rei-font-family', curFont.family);
                s.setProperty('--rei-font-size', settings.fontSize + 'px');
                s.setProperty('--rei-font-weight', String(settings.fontWeight || '400'));
                s.setProperty('--rei-line-height', String(settings.lineHeight));
                s.setProperty('--rei-letter-spacing', Number(settings.letterSpacing || 0).toFixed(2) + 'em');
                s.setProperty('--rei-para-gap', settings.paraGap + 'em');
                s.setProperty('--rei-para-indent', settings.paraIndent ? '2em' : '0em');
                s.setProperty('--rei-left-space', settings.leftSpace + 'px'); s.setProperty('--rei-right-space', settings.rightSpace + 'px');
                s.setProperty('--rei-top-space', settings.topSpace + 'px'); s.setProperty('--rei-bottom-space', settings.bottomSpace + 'px');
                s.setProperty('--rei-text-align', settings.textAlign);

                d.body.classList.toggle('rei-scroll-mode', settings.flipMode === 'scroll');
                d.body.classList.toggle('rei-show-words', !!settings.showWordCount);
                d.body.classList.toggle('rei-font-inherit', curFont.id === 'inherit');

                const selBg = S.backgrounds.find(b => b.id === settings.backgroundId);
                const hasBgImg = !!(selBg && settings.backgroundEnabled);
                d.body.classList.toggle('rei-bg-on', hasBgImg);
                let bgLayer = d.getElementById('rei-bg-layer');
                if (!bgLayer && hasBgImg) {
                    bgLayer = d.createElement('div');
                    bgLayer.id = 'rei-bg-layer';
                    d.body.prepend(bgLayer);
                }
                const bg1El = d.getElementById('bg1');
                if (hasBgImg) {
                    const bgScaleNum = Number(settings.bgScale ?? 100) / 100;
                    const bgXNum = Number(settings.bgX ?? 0);
                    const bgYNum = Number(settings.bgY ?? -14);
                    s.setProperty('--rei-bg-img', `url("${selBg.url}")`);
                    s.setProperty('--rei-bg-scale', bgScaleNum.toFixed(3));
                    s.setProperty('--rei-bg-x', `${bgXNum}px`);
                    s.setProperty('--rei-bg-y', `${bgYNum}px`);
                    if (bgLayer) {
                        bgLayer.style.display = 'block';
                        bgLayer.style.backgroundImage = `url("${selBg.url}")`;
                        bgLayer.style.setProperty('background-position', `calc(50% + ${bgXNum}px) calc(50% + ${bgYNum}px)`, 'important');
                        bgLayer.style.setProperty('transform', Math.abs(bgScaleNum - 1) > 0.001 ? `scale(${bgScaleNum.toFixed(3)})` : 'none', 'important');
                    }
                    if (bg1El) {
                        bg1El.style.setProperty('z-index', '-1', 'important');
                        bg1El.style.removeProperty('transform');
                    }
                } else {
                    s.removeProperty('--rei-bg-img');
                    if (bgLayer) {
                        bgLayer.style.display = 'none';
                        bgLayer.style.backgroundImage = 'none';
                        bgLayer.style.removeProperty('background-position');
                        bgLayer.style.transform = 'none';
                    }
                    if (bg1El) {
                        bg1El.style.removeProperty('transform');
                        bg1El.style.removeProperty('transform-origin');
                    }
                }

                if (S.reader?.isEnabled?.() || d.body.classList.contains('rei-reading') || d.getElementById('rk-txt-reader')?.classList.contains('open')) { S.syncStatusBarColor(true); S.reader?.layout?.(); S.txt?.layout?.(); }
            },
            on(evt, fn) { if (!listeners.has(evt)) listeners.set(evt, new Set()); listeners.get(evt).add(fn); return () => listeners.get(evt)?.delete(fn); },
            emit(evt, data) { listeners.get(evt)?.forEach(fn => { try { fn(data); } catch {} }); },
            mount(name, cleanup) { S.unmount(name); mounts.set(name, cleanup); },
            unmount(name) { const fn = mounts.get(name); if (fn) { try { fn(); } catch {} mounts.delete(name); } },
            ready(cb) { try { cb(S); } catch (e) { console.error('[SF]', e); } },
            destroyAll() {
                for (const name of [...mounts.keys()]) S.unmount(name);
                clearTimeout(toastTimer);
                S.syncStatusBarColor(false);
                d.documentElement.classList.remove('rei-lock');
                d.body.classList.remove('rei-reading', 'rei-side-open', 'rei-bot-open', 'rei-kb-open', 'rei-scroll-mode', 'rei-show-words', 'rei-font-inherit');
                styleEl.remove(); d.getElementById('rei-toast')?.remove(); d.getElementById('rei-quote-pop')?.remove(); d.getElementById('rei-sel-bar')?.remove(); d.getElementById('rei-edit-pop')?.remove();
                if (w.ReiRuntime === S) delete w.ReiRuntime;
            }
        };


        const QUOTE_KEYS = { txt: 'rei.quotes.book', ai: 'rei.quotes.chat' };
        let lastQuoteTrig = 0, selTimer = 0, activeSelCtx = null;
        const readQuotes = src => {
            try { const arr = JSON.parse(w.localStorage.getItem(QUOTE_KEYS[src] || QUOTE_KEYS.txt) || '[]'); return Array.isArray(arr) ? arr : []; }
            catch { return []; }
        };
        const writeQuotes = (src, arr) => {
            try { w.localStorage.setItem(QUOTE_KEYS[src] || QUOTE_KEYS.txt, JSON.stringify(arr)); } catch {}
        };
        function ensureSelBar() {
            let bar = d.getElementById('rei-sel-bar');
            if (bar) return bar;
            bar = d.createElement('div'); bar.id = 'rei-sel-bar';
            bar.innerHTML = `<button type="button" data-sb="mark">标记</button><span class="rei-sb-div"></span><button type="button" data-sb="note">写想法</button><span class="rei-sb-div"></span><button type="button" data-sb="copy">复制</button>`;
            d.body.appendChild(bar);
            bar.addEventListener('pointerdown', e => e.preventDefault());
            bar.addEventListener('click', e => {
                const act = e.target.closest('[data-sb]')?.dataset.sb;
                if (!act || !activeSelCtx) return;
                const ctx = activeSelCtx;
                bar.classList.remove('open');
                lastQuoteTrig = Date.now();
                if (act === 'copy') {
                    w.navigator?.clipboard?.writeText?.(ctx.text).then(() => S.showToast('已复制')).catch(() => {});
                    w.getSelection?.()?.removeAllRanges?.();
                    return;
                }
                if (act === 'mark') {
                    S.quotes.add({ text: ctx.text, note: '', source: ctx.source, title: ctx.title, meta: ctx.meta, bookId: ctx.bookId, mesId: ctx.mesId, cover: ctx.cover || '' });
                    w.getSelection?.()?.removeAllRanges?.();
                    S.showToast('已标记');
                    return;
                }
                if (act === 'note') {
                    w.getSelection?.()?.removeAllRanges?.();
                    S.quotes.openPrompt(ctx);
                }
            });
            return bar;
        }
        function ensureQuotePop() {
            let pop = d.getElementById('rei-quote-pop');
            if (pop) return pop;
            pop = d.createElement('div'); pop.id = 'rei-quote-pop';
            pop.innerHTML = `<div class="rei-qp-card"><div class="rei-qp-head"><span id="rei-qp-src">标记与想法</span><span id="rei-qp-meta"></span></div><div class="rei-qp-quote-preview" id="rei-qp-preview"></div><textarea class="rei-qp-text" id="rei-qp-text" placeholder="写点想法（可不填，直接点保存即标记）"></textarea><div class="rei-qp-acts"><button type="button" class="rei-qp-btn" data-qp="del" style="display:none;">移除标记</button><button type="button" class="rei-qp-btn" data-qp="cancel">取消</button><button type="button" class="rei-qp-btn primary" data-qp="save">保存</button></div></div>`;
            d.body.appendChild(pop);
            pop.addEventListener('click', e => {
                if (e.target === pop || e.target.closest('[data-qp="cancel"]')) { pop.classList.remove('open'); return; }
                const ctx = pop._ctx || {};
                if (e.target.closest('[data-qp="del"]')) {
                    if (ctx.editId) {
                        S.quotes.remove(ctx.editId, ctx.source || 'txt');
                        S.showToast('已移除标记');
                    }
                    pop.classList.remove('open');
                    return;
                }
                if (e.target.closest('[data-qp="save"]')) {
                    const noteVal = pop.querySelector('#rei-qp-text').value.trim();
                    if (ctx.editId) {
                        S.quotes.updateNote(ctx.editId, ctx.source || 'txt', noteVal);
                        S.showToast('已更新想法');
                    } else {
                        S.quotes.add({ text: ctx.text || '', note: noteVal, source: ctx.source || 'txt', title: ctx.title || '', meta: ctx.meta || '', bookId: ctx.bookId || '', mesId: ctx.mesId || '', cover: ctx.cover || '' });
                        S.showToast(noteVal ? '已保存想法' : '已标记');
                    }
                    pop.classList.remove('open');
                }
            });
            return pop;
        }
        function applyMarksToContainer(root, source, filterFn) {
            if (!root) return;
            // Remove existing pins/marks first cleanly
            root.querySelectorAll('.rei-mark-pin').forEach(n => n.remove());
            root.querySelectorAll('.rei-marked').forEach(span => {
                const parent = span.parentNode;
                if (!parent) return;
                while (span.firstChild) parent.insertBefore(span.firstChild, span);
                parent.removeChild(span);
                parent.normalize();
            });
            const items = readQuotes(source).filter(it => it.text && (!filterFn || filterFn(it)));
            if (!items.length) return;
            items.forEach((item, idx) => {
                const needle = item.text.trim();
                if (!needle || needle.length < 2) return;
                const walker = d.createTreeWalker(root, w.NodeFilter?.SHOW_TEXT || 4);
                const nodes = [];
                let node, matched = false;
                while ((node = walker.nextNode())) {
                    if (node.parentElement?.closest?.('.rei-marked, .rei-mark-pin, script, style, textarea')) continue;
                    const val = node.nodeValue || '';
                    if (!val) continue;
                    nodes.push(node);
                    const pos = val.indexOf(needle);
                    if (pos !== -1) {
                        try {
                            const range = d.createRange();
                            range.setStart(node, pos);
                            range.setEnd(node, pos + needle.length);
                            const span = d.createElement('span');
                            span.className = 'rei-marked';
                            span.dataset.reiMarkId = item.id;
                            span.dataset.reiMarkSrc = source;
                            range.surroundContents(span);
                            const pin = d.createElement('span');
                            pin.className = 'rei-mark-pin';
                            pin.dataset.reiMarkId = item.id;
                            pin.dataset.reiMarkSrc = source;
                            pin.textContent = item.note ? '注' : String(idx + 1);
                            span.after(pin);
                            matched = true;
                        } catch {}
                        break;
                    }
                }
                if (!matched && nodes.length) {
                    const segs = [];
                    let full = '';
                    for (const n of nodes) {
                        const start = full.length;
                        const v = n.nodeValue || '';
                        full += v;
                        segs.push({ node: n, start, end: full.length });
                    }
                    let pos = full.indexOf(needle);
                    let matchLen = needle.length;
                    if (pos === -1) {
                        const normNeedle = needle.replace(/\s+/g, '');
                        if (normNeedle.length >= 4) {
                            const tail = normNeedle.slice(-Math.min(12, normNeedle.length));
                            pos = full.indexOf(tail);
                            matchLen = tail.length;
                        }
                    }
                    if (pos !== -1) {
                        const endPos = pos + matchLen;
                        const seg = segs.find(s => endPos > s.start && endPos <= s.end);
                        if (seg) {
                            try {
                                const relEnd = Math.min(seg.node.nodeValue.length, endPos - seg.start);
                                const range = d.createRange();
                                range.setStart(seg.node, relEnd);
                                range.setEnd(seg.node, relEnd);
                                const pin = d.createElement('span');
                                pin.className = 'rei-mark-pin';
                                pin.dataset.reiMarkId = item.id;
                                pin.dataset.reiMarkSrc = source;
                                pin.textContent = item.note ? '注' : String(idx + 1);
                                range.insertNode(pin);
                            } catch {}
                        }
                    }
                }
            });
        }
        d.addEventListener('click', e => {
            const markEl = e.target?.closest?.('.rei-mark-pin, .rei-marked');
            if (!markEl) return;
            const id = markEl.dataset.reiMarkId, src = markEl.dataset.reiMarkSrc || 'txt';
            const item = readQuotes(src).find(x => x.id === id);
            if (!item) return;
            e.stopPropagation();
            lastQuoteTrig = Date.now();
            S.quotes.openPrompt({ editId: item.id, text: item.text, note: item.note || '', source: src, title: item.bookTitle || '', meta: item.meta || '' });
        }, true);
        d.addEventListener('selectionchange', () => {
            clearTimeout(selTimer);
            selTimer = setTimeout(() => {
                const bar = d.getElementById('rei-sel-bar');
                const sel = w.getSelection?.();
                const txt = sel?.toString?.()?.trim() || '';
                if (!sel || sel.isCollapsed || txt.length < 2) {
                    activeSelCtx = null;
                    bar?.classList.remove('open');
                    return;
                }
                const anchor = sel.anchorNode?.nodeType === 1 ? sel.anchorNode : sel.anchorNode?.parentElement;
                if (!anchor) return;
                const txtBox = anchor.closest?.('#rk-txt-reader .rk-txt-text');
                const chatBox = anchor.closest?.('#chat .mes_text');
                if (txtBox && S.txt?.activeBook?.()) {
                    const bk = S.txt.activeBook();
                    const chBlock = anchor.closest?.('[data-ch]');
                    const chIdx = chBlock ? Number(chBlock.dataset.ch) : (bk.curChapter || 0);
                    const ch = bk.chapters[chIdx];
                    activeSelCtx = { text: txt, source: 'txt', bookId: bk.id, title: S.cleanTxtTitle(bk.title), meta: ch?.title || '' };
                    ensureSelBar().classList.add('open');
                } else if (chatBox) {
                    const mes = anchor.closest?.('.mes[mesid]');
                    const ctx = S.getCtx(), ch = ctx?.characters?.[ctx.characterId];
                    const cardName = ch?.name || ch?.data?.name || ctx?.name2 || mes?.getAttribute('ch_name') || '酒馆';
                    const mid = mes?.getAttribute('mesid') || '0';
                    const cover = ch?.avatar ? `/characters/${encodeURIComponent(ch.avatar)}` : (mes?.querySelector('.avatar img')?.getAttribute('src') || '');
                    activeSelCtx = { text: txt, source: 'ai', mesId: mid, title: cardName, meta: `第 ${Number(mid) + 1} 章`, cover };
                    ensureSelBar().classList.add('open');
                } else {
                    activeSelCtx = null;
                    bar?.classList.remove('open');
                }
            }, 220);
        });
        S.quotes = {
            list: (src = 'txt') => readQuotes(src),
            add(item) {
                const src = item?.source === 'ai' ? 'ai' : 'txt';
                const arr = readQuotes(src);
                arr.unshift({ id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, text: String(item.text || '').trim(), note: String(item.note || '').trim(), source: src, bookId: item.bookId || '', mesId: item.mesId || '', bookTitle: item.title || '', meta: item.meta || '', cover: item.cover || '', at: Date.now() });
                writeQuotes(src, arr);
                S.emit('quotes:change', src);
            },
            updateNote(id, src, note) {
                const arr = readQuotes(src);
                const it = arr.find(x => x.id === id);
                if (it) { it.note = String(note || '').trim(); writeQuotes(src, arr); S.emit('quotes:change', src); }
            },
            remove(id, src = 'txt') {
                const arr = readQuotes(src).filter(x => x.id !== id);
                writeQuotes(src, arr);
                S.emit('quotes:change', src);
            },
            openPrompt(ctx) {
                const txt = String(ctx?.text || '').trim();
                if (!txt) return;
                lastQuoteTrig = Date.now();
                const pop = ensureQuotePop();
                pop._ctx = ctx;
                pop.querySelector('#rei-qp-src').textContent = ctx.source === 'ai' ? '酒馆标记' : 'TXT 标记';
                pop.querySelector('#rei-qp-meta').textContent = [ctx.title, ctx.meta].filter(Boolean).join(' · ');
                pop.querySelector('#rei-qp-preview').textContent = txt;
                pop.querySelector('#rei-qp-text').value = ctx.note || '';
                pop.querySelector('[data-qp="del"]').style.display = ctx.editId ? '' : 'none';
                pop.classList.add('open');
            },
            applyMarks: applyMarksToContainer,
            lastTriggerAt: () => lastQuoteTrig,
            bindLongPress: () => () => {}
        };

        w.ReiRuntime = S;
        S.applyAppearance();
        let barSyncRaf = 0;
        const scheduleBarSync = () => {
            if (barSyncRaf) return;
            barSyncRaf = requestAnimationFrame(() => { barSyncRaf = 0; S.refreshNativeBar(); });
        };
        const barObs = new MutationObserver(muts => {
            for (const m of muts) {
                if (m.target === d.body && m.attributeName === 'class') { scheduleBarSync(); return; }
                if (m.target?.id === 'rk-hud' && m.attributeName === 'class') { scheduleBarSync(); return; }
                if (m.target?.matches?.('dialog.rei-sheet') && m.attributeName === 'open') { scheduleBarSync(); return; }
                if (m.type === 'childList') {
                    for (const n of [...m.addedNodes, ...m.removedNodes]) {
                        if (n?.matches?.('dialog.rei-sheet') || n?.id === 'rk-hud') { scheduleBarSync(); return; }
                    }
                }
            }
        });
        barObs.observe(d.body, { attributes: true, attributeFilter: ['class', 'open'], subtree: true, childList: true });
        S.on('destroy', () => barObs.disconnect());
        setTimeout(() => { if (S.reader?.isEnabled?.() || d.body.classList.contains('rei-reading')) S.syncStatusBarColor(true); }, 650);
        setTimeout(() => { if (S.reader?.isEnabled?.() || d.body.classList.contains('rei-reading')) S.syncStatusBarColor(true); }, 1800);
    };

    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bootCore, { once: true });
    else bootCore();
})();