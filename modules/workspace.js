(() => {
    'use strict';


    const waitRei = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.ReiRuntime?.ready ? w.ReiRuntime.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitRei(S => {
        S.unmount('barsModals');
        const { w, d, chat, DEFAULT_COV, ICONS, getCtx, showToast, cleanTxtTitle } = S;

        const DEFAULT_BOOK_COV = 'https://u.pone.rs/offetetz.jpeg';
        const DEFAULT_TRIO_IMGS = [
            'https://u.pone.rs/bxlvnlfq.jpeg',
            'https://u.pone.rs/rnvffksx.jpeg',
            'https://u.pone.rs/hkuxmozw.jpeg'
        ];
        const DEFAULT_EXT_BANNER = 'https://u.pone.rs/bxlvnlfq.jpeg';
        const EXT_QUOTE_TEXT = '僕は君に会う為に生まれてきたのかもしれない。';
        const DEFAULT_BIO_TEXT = 'Quiet hours, endless pages';

        
        const EXT_LABEL_MAP = {
            'ai-config-button': '预设',
            'sys-settings-button': 'API',
            'API-button': 'API',
            'AdvancedFormatting': 'AI回复',
            'WI-SP-button': '世界书',
            'user-settings-button': '设置',
            'Backgrounds': '背景',
            'extensions-settings-button': '拓展',
            'persona-management-button': '用户',
            'left-nav-panel': '角色',
            'rightNavHolder': '角色'
        };
        const DEFAULT_TILE_IMGS = {
            'ai-config-button': 'https://u.pone.rs/tydnrbcx.jpeg',
            'sys-settings-button': 'https://u.pone.rs/alqkxnki.jpeg',
            'API-button': 'https://u.pone.rs/alqkxnki.jpeg',
            'AdvancedFormatting': 'https://u.pone.rs/tehxkmda.jpeg',
            'advanced-formatting-button': 'https://u.pone.rs/tehxkmda.jpeg',
            'WI-SP-button': 'https://u.pone.rs/opiqqdmy.jpeg',
            'user-settings-button': 'https://u.pone.rs/ppwwnqkw.jpeg',
            'Backgrounds': 'https://u.pone.rs/dhcipvsl.jpeg',
            'backgrounds-button': 'https://u.pone.rs/dhcipvsl.jpeg',
            'bg_menu': 'https://u.pone.rs/dhcipvsl.jpeg',
            'extensions-settings-button': 'https://u.pone.rs/bsiylciv.jpeg',
            'persona-management-button': 'https://u.pone.rs/gwyqbqou.jpeg',
            'left-nav-panel': 'https://u.pone.rs/hkuxmozw.jpeg',
            'rightNavHolder': 'https://u.pone.rs/hkuxmozw.jpeg',
            'right_nav_panel': 'https://u.pone.rs/hkuxmozw.jpeg',
            'rm_button_characters': 'https://u.pone.rs/hkuxmozw.jpeg',
            'deco': 'https://u.pone.rs/xahqvmtc.jpeg'
        };
        const DEFAULT_TILE_FALLBACKS = [
            'https://u.pone.rs/dhcipvsl.jpeg',
            'https://u.pone.rs/hkuxmozw.jpeg'
        ];
        const getDefaultTileImg = (id, idx = 0) => {
            if (id && DEFAULT_TILE_IMGS[id]) return DEFAULT_TILE_IMGS[id];
            let h = Math.max(0, Number(idx) || 0);
            const s = String(id || '');
            for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
            return DEFAULT_TILE_FALLBACKS[h % DEFAULT_TILE_FALLBACKS.length];
        };

        const EXTRA_ICONS = {
            playSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><polygon points="7.5 5 19.5 12 7.5 19 7.5 5"/></svg>',
            pauseSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.4"/><rect x="14" y="4.5" width="4" height="15" rx="1.4"/></svg>',
            nextSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><polygon points="12.5 17.5 19.5 12 12.5 6.5 12.5 17.5"/><polygon points="3.5 17.5 10.5 12 3.5 6.5 3.5 17.5"/></svg>'
        };

        const BIO_STORAGE_KEY = 'rei.desk.bio';
        const TRIO_IMGS_KEY = 'rei.desk.trio';
        const EXT_IMG_KEY = 'rei.desk.banner';
        const EXT_NOTE_KEY = 'rei.desk.note';
        const IMG_GRAY_KEY = 'rei.desk.mono';
        const MRU_KEY = 'rei.desk.mru';
        const USER_AVA_OVR_KEY = 'rei.persona.ava';
        const USER_NAME_OVR_KEY = 'rei.persona.name';
        const USER_DESC_OVR_KEY = 'rei.persona.bio';
        const EXT_TILE_IMGS_KEY = 'rei.desk.icons';
        const EXT_TILE_NAMES_KEY = 'rei.desk.labels';
        const DESK_CFG_KEY = 'rei.desk.layout';
        const DEFAULT_DESK_CFG = () => ({
            version: 1,
            border: { enabled: false, color: '#e4e4e7' },
            personaBarMode: 'compact',
            sections: { trio: true, charCard: true, quoteCard: true, extBanner: true, musicBar: true },
            tabNames: { home: 'HOME', ext: 'PAGES' },
            sectionOrder: { home: ['trio', 'charCard', 'quoteCard', 'homeGrid'], ext: ['extBanner', 'grid'] },
            order: [],
            homeKeys: [],
            sizes: {},
            hidden: [],
            folders: [],
            widgets: []
        });
        function readDeskCfg() {
            const def = DEFAULT_DESK_CFG();
            try {
                const raw = JSON.parse(w.localStorage.getItem(DESK_CFG_KEY) || 'null');
                if (!raw || typeof raw !== 'object') return def;
                return {
                    version: 1,
                    border: { enabled: !!raw.border?.enabled, color: raw.border?.color || '#e4e4e7' },
                    personaBarMode: raw.personaBarMode === 'expanded' ? 'expanded' : 'compact',
                    sections: Object.assign({}, def.sections, raw.sections || {}),
                    tabNames: {
                        home: String(raw.tabNames?.home || 'HOME').trim() || 'HOME',
                        ext: (String(raw.tabNames?.ext || 'PAGES').trim() === 'INDEX' ? 'PAGES' : (String(raw.tabNames?.ext || 'PAGES').trim() || 'PAGES'))
                    },
                    sectionOrder: {
                        home: Array.isArray(raw.sectionOrder?.home) && raw.sectionOrder.home.length
                            ? (raw.sectionOrder.home.includes('homeGrid') ? raw.sectionOrder.home : [...raw.sectionOrder.home, 'homeGrid'])
                            : def.sectionOrder.home,
                        ext: Array.isArray(raw.sectionOrder?.ext) && raw.sectionOrder.ext.length ? raw.sectionOrder.ext : def.sectionOrder.ext
                    },
                    order: Array.isArray(raw.order) ? raw.order.filter(Boolean) : [],
                    homeKeys: Array.isArray(raw.homeKeys) ? raw.homeKeys.filter(Boolean) : [],
                    sizes: raw.sizes && typeof raw.sizes === 'object' ? raw.sizes : {},
                    hidden: Array.isArray(raw.hidden) ? raw.hidden.filter(Boolean) : [],
                    folders: Array.isArray(raw.folders) ? raw.folders.filter(x => x && x.id) : [],
                    widgets: Array.isArray(raw.widgets) ? raw.widgets.filter(x => x && x.id) : []
                };
            } catch { return def; }
        }
        function writeDeskCfg(cfg) {
            try { w.localStorage.setItem(DESK_CFG_KEY, JSON.stringify(cfg)); } catch {}
        }

        
        try { w.localStorage.removeItem('rei.desk.quote'); } catch {}

        const readJsonMap = key => {
            try {
                const v = JSON.parse(w.localStorage.getItem(key) || '{}');
                return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
            } catch { return {}; }
        };
        const writeJsonMap = (key, map) => {
            try { w.localStorage.setItem(key, JSON.stringify(map)); } catch {}
        };
        const readMru = () => {
            try {
                const arr = JSON.parse(w.localStorage.getItem(MRU_KEY) || '[]');
                return Array.isArray(arr) ? arr.filter(Boolean) : [];
            } catch { return []; }
        };
        const touchPersonaMru = file => {
            if (!file) return;
            const list = readMru().filter(x => x !== file);
            list.unshift(file);
            try { w.localStorage.setItem(MRU_KEY, JSON.stringify(list.slice(0, 40))); } catch {}
        };

        function getGrayKey(target) {
            if (!target) return '';
            if (target.kind === 'trio') return `trio_${target.index}`;
            if (target.kind === 'ext') return 'ext';
            if (target.kind === 'userAva') return `userAva_${target.file || '__default__'}`;
            if (target.kind === 'extTile' || target.kind === 'extDeco' || target.kind === 'extWidget') return `extTile_${target.slotKey || 'deco'}`;
            return '';
        }
        function isGrayOn(key, fallback = false) {
            const map = readJsonMap(IMG_GRAY_KEY);
            return key in map ? !!map[key] : fallback;
        }
        function toggleGray(key, fallback = false) {
            const map = readJsonMap(IMG_GRAY_KEY);
            const next = !(key in map ? !!map[key] : fallback);
            map[key] = next;
            writeJsonMap(IMG_GRAY_KEY, map);
            return next;
        }

        let styleEl = d.getElementById('rei-side-polish-css');
        if (!styleEl) {
            styleEl = d.createElement('style');
            styleEl.id = 'rei-side-polish-css';
            d.head.appendChild(styleEl);
        }
        styleEl.textContent = `
            
            #rk-side-backdrop,
            body.rei-reading.rei-side-open #rk-side-backdrop {
                background: transparent !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
            }

            
            body.rei-reading.rei-side-open #top-settings-holder {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                right: auto !important;
                bottom: 0 !important;
                width: 82vw !important;
                max-width: 356px !important;
                min-width: 280px !important;
                height: 100dvh !important;
                margin: 0 !important;
                padding: max(16px, calc(var(--rei-sat, 0px) + 8px)) 16px calc(92px + var(--rei-sab, 0px)) !important;
                background: #ffffff !important;
                border-right: 1px solid rgba(0, 0, 0, 0.06) !important;
                box-shadow: 12px 0 36px rgba(0, 0, 0, 0.045) !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: flex-start !important;
                align-items: stretch !important;
                align-content: flex-start !important;
                flex-wrap: nowrap !important;
                transform: none !important;
                gap: 0 !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                -webkit-overflow-scrolling: touch !important;
                touch-action: pan-y !important;
                overscroll-behavior: contain !important;
                scrollbar-width: none !important;
                box-sizing: border-box !important;
                z-index: 9680 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) {
                overflow: visible !important;
                overflow-x: visible !important;
                overflow-y: visible !important;
                background: transparent !important;
                border-right: none !important;
                box-shadow: none !important;
                pointer-events: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder::-webkit-scrollbar {
                display: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) .rei-side-shell,
            body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) .rei-side-float-music,
            body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) .rei-ext-grid > .drawer > .drawer-toggle,
            body.rei-reading.rei-side-open #top-settings-holder:has(.drawer-content.openDrawer) .rei-ext-deco {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
            }
            
            body.rei-reading .drawer-content.openDrawer,
            body.rei-reading #left-nav-panel.openDrawer,
            body.rei-reading #right-nav-panel.openDrawer,
            body.rei-reading #Backgrounds.openDrawer,
            body.rei-reading #WorldInfo.openDrawer,
            body.rei-reading #rm_api_block.openDrawer,
            body.rei-reading #user-settings-block.openDrawer,
            body.rei-reading #rm_extensions_block.openDrawer,
            body.rei-reading #persona-management-block.openDrawer,
            body.rei-reading #AdvancedFormatting.openDrawer {
                display: block !important;
                visibility: visible !important;
                opacity: 1 !important;
                position: fixed !important;
                inset: auto !important;
                top: calc(var(--rei-sat, 0px) + 14px) !important;
                left: 3vw !important;
                right: 3vw !important;
                bottom: auto !important;
                width: 94vw !important;
                min-width: 0 !important;
                max-width: 760px !important;
                height: calc(100dvh - var(--rei-sat, 0px) - var(--rei-sab, 0px) - 28px) !important;
                max-height: calc(100dvh - var(--rei-sat, 0px) - var(--rei-sab, 0px) - 28px) !important;
                margin: 0 auto !important;
                transform: none !important;
                translate: none !important;
                clip-path: none !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                z-index: 9999 !important;
                pointer-events: auto !important;
                box-sizing: border-box !important;
            }

            #top-settings-holder .rei-side-shell {
                flex: 0 0 auto !important;
                width: 100% !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: flex-start !important;
                gap: 14px !important;
                box-sizing: border-box !important;
            }

            
            #top-settings-holder img.rei-is-gray {
                filter: grayscale(100%) contrast(1.05) !important;
            }

            
            #top-settings-holder .rei-top-hero {
                display: flex !important;
                flex-direction: column !important;
                gap: 2px !important;
                margin: 2px 0 10px !important;
                padding: 0 !important;
                user-select: none !important;
            }
            #top-settings-holder .rei-top-word {
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 25px !important;
                font-weight: 800 !important;
                letter-spacing: -0.025em !important;
                color: #111111 !important;
                line-height: 1.06 !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            
            #top-settings-holder .rei-ins-profile {
                display: flex !important;
                align-items: flex-start !important;
                gap: 13px !important;
                padding: 0 !important;
                margin: 0 !important;
            }
            #top-settings-holder .rei-ins-ava-wrap {
                position: relative !important;
                width: 50px !important;
                height: 50px !important;
                flex: 0 0 50px !important;
                border-radius: 50% !important;
                background: transparent !important;
                border: none !important;
                box-shadow: 0 0 0 2.5px #ffffff, 0 0 0 3.5px rgba(0, 0, 0, 0.16) !important;
                overflow: visible !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-ins-ava {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                border-radius: 50% !important;
                border: none !important;
                box-shadow: none !important;
                outline: none !important;
                background: transparent !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-ins-ava.is-loaded {
                display: block !important;
            }
            #top-settings-holder .rei-ins-ava-dot {
                position: absolute !important;
                right: -3px !important;
                bottom: -3px !important;
                width: 11px !important;
                height: 11px !important;
                border-radius: 50% !important;
                background: #27272a !important;
                border: 2px solid #ffffff !important;
                box-sizing: border-box !important;
                z-index: 2 !important;
            }
            #top-settings-holder .rei-ins-meta {
                flex: 1 !important;
                min-width: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: stretch !important;
            }
            #top-settings-holder .rei-ins-name {
                font-family: Georgia, "Noto Serif SC", "Songti SC", serif !important;
                font-size: 16px !important;
                font-weight: 600 !important;
                color: #111111 !important;
                line-height: 1.25 !important;
                max-width: 100% !important;
                display: -webkit-box !important;
                -webkit-line-clamp: 2 !important;
                -webkit-box-orient: vertical !important;
                white-space: normal !important;
                overflow: hidden !important;
                word-break: break-word !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-ins-name-inp {
                width: 100% !important;
                border: none !important;
                border-bottom: 1px solid #d4d4d8 !important;
                background: transparent !important;
                font-family: Georgia, "Noto Serif SC", "Songti SC", serif !important;
                font-size: 16px !important;
                font-weight: 600 !important;
                color: #111111 !important;
                outline: none !important;
                padding: 0 !important;
                line-height: 1.25 !important;
            }
            #top-settings-holder .rei-ins-bio {
                margin-top: 3px !important;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                letter-spacing: 0.01em !important;
                color: #52525b !important;
                line-height: 1.3 !important;
                max-width: 100% !important;
                display: -webkit-box !important;
                -webkit-line-clamp: 2 !important;
                -webkit-box-orient: vertical !important;
                white-space: normal !important;
                overflow: hidden !important;
                word-break: break-word !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-ins-bio-inp {
                margin-top: 3px !important;
                width: 100% !important;
                border: none !important;
                border-bottom: 1px solid #d4d4d8 !important;
                background: transparent !important;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                color: #27272a !important;
                outline: none !important;
                padding: 1px 0 !important;
            }

            
            #top-settings-holder .rei-ava-stack {
                display: flex !important;
                align-items: center !important;
                justify-content: flex-end !important;
                width: 100% !important;
                min-height: 24px !important;
                margin-top: 8px !important;
                padding: 0 !important;
                cursor: pointer !important;
                background: transparent !important;
                border: none !important;
            }
            #top-settings-holder .rei-ava-stack:active {
                opacity: 0.72 !important;
            }
            #top-settings-holder .rei-stack-circles {
                display: flex !important;
                align-items: center !important;
                margin-left: auto !important;
            }
            #top-settings-holder .rei-ava-stack.is-open .rei-stack-circles {
                display: none !important;
            }
            #top-settings-holder .rei-stack-collapse {
                display: none !important;
                align-items: center !important;
                justify-content: center !important;
                width: 24px !important;
                height: 24px !important;
                color: #a1a1aa !important;
                margin-left: auto !important;
            }
            #top-settings-holder .rei-ava-stack.is-open .rei-stack-collapse {
                display: inline-flex !important;
            }
            #top-settings-holder .rei-stack-item {
                position: relative !important;
                width: 24px !important;
                height: 24px !important;
                border-radius: 50% !important;
                border: none !important;
                box-shadow: none !important;
                background: #ffffff !important;
                overflow: hidden !important;
                margin-left: -7px !important;
                display: grid !important;
                place-items: center !important;
                font-size: 9.5px !important;
                font-weight: 600 !important;
                color: #71717a !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .rei-stack-item:first-child {
                margin-left: 0 !important;
            }
            #top-settings-holder .rei-stack-item img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-stack-item img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .rei-stack-label {
                display: none !important;
            }

            
            #top-settings-holder .rei-ava-strip {
                display: none !important;
                align-items: flex-start !important;
                gap: 16px !important;
                overflow-x: auto !important;
                scrollbar-width: none !important;
                padding: 4px 2px 2px !important;
                margin: -2px -2px 0 !important;
            }
            #top-settings-holder .rei-ava-strip.open {
                display: flex !important;
            }
            #top-settings-holder.rei-ava-always-open .rei-ava-stack {
                display: none !important;
            }
            #top-settings-holder.rei-ava-always-open .rei-ava-strip {
                display: flex !important;
                margin-top: -2px !important;
                padding: 6px 2px 4px !important;
            }
            #top-settings-holder .rei-ava-strip::-webkit-scrollbar {
                display: none !important;
            }
            #top-settings-holder .rei-ava-slot {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                gap: 5px !important;
                flex: 0 0 54px !important;
                width: 54px !important;
            }
            #top-settings-holder .rei-ava-dot {
                position: relative !important;
                width: 50px !important;
                height: 50px !important;
                flex: 0 0 50px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                background: #ffffff !important;
                border: none !important;
                box-shadow: none !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .rei-ava-dot.active {
                box-shadow: 0 0 0 2px #ffffff, 0 0 0 3px rgba(0, 0, 0, 0.18) !important;
            }
            #top-settings-holder .rei-ava-dot img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                border-radius: 50% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-ava-dot img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .rei-ava-initial {
                font-size: 14px !important;
                font-weight: 600 !important;
                color: #71717a !important;
                font-family: Georgia, "Noto Serif SC", serif !important;
            }
            #top-settings-holder .rei-ava-dot.rei-ava-add {
                width: 50px !important;
                height: 50px !important;
                flex: 0 0 50px !important;
                border: 1.2px dashed rgba(0, 0, 0, 0.2) !important;
                background: transparent !important;
                color: #52525b !important;
            }
            #top-settings-holder .rei-ava-label {
                width: 100% !important;
                text-align: center !important;
                font-size: 10.5px !important;
                font-weight: 500 !important;
                color: #71717a !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.2 !important;
            }
            #top-settings-holder .rei-ava-slot.is-active .rei-ava-label {
                color: #111111 !important;
                font-weight: 700 !important;
            }

            
            #top-settings-holder .rei-persona-bio {
                display: none !important;
                background: transparent !important;
                border: none !important;
                border-top: 1px solid #f0f0f3 !important;
                border-radius: 0 !important;
                padding: 8px 2px 2px !important;
                margin-top: -4px !important;
            }
            #top-settings-holder .rei-persona-bio.open {
                display: block !important;
            }
            #top-settings-holder .rei-persona-bio-head {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                margin-bottom: 3px !important;
            }
            #top-settings-holder .rei-persona-bio-name {
                font-size: 12px !important;
                font-weight: 700 !important;
                color: #111111 !important;
            }
            #top-settings-holder .rei-persona-bio-tag {
                font-size: 10px !important;
                font-weight: 600 !important;
                color: #a1a1aa !important;
                letter-spacing: 0.08em !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-persona-bio-txt {
                font-size: 12px !important;
                line-height: 1.55 !important;
                color: #52525b !important;
                max-height: 148px !important;
                overflow-y: auto !important;
                -webkit-overflow-scrolling: touch !important;
                touch-action: pan-y !important;
                overscroll-behavior: contain !important;
                white-space: pre-wrap !important;
                word-break: break-word !important;
                scrollbar-width: thin !important;
            }
            #top-settings-holder .rei-persona-bio-txt::-webkit-scrollbar {
                display: none !important;
            }
            #top-settings-holder .rei-persona-bio-area {
                width: 100% !important;
                min-height: 54px !important;
                border: none !important;
                border-bottom: 1px solid #d4d4d8 !important;
                background: transparent !important;
                font-size: 12px !important;
                line-height: 1.55 !important;
                color: #27272a !important;
                outline: none !important;
                resize: none !important;
                padding: 2px 0 !important;
                box-sizing: border-box !important;
            }

            
            #top-settings-holder .rei-side-tabs {
                display: flex !important;
                align-items: center !important;
                gap: 24px !important;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06) !important;
                margin: 2px 0 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border-radius: 0 !important;
            }
            #top-settings-holder .rei-tab-tools {
                margin-left: auto !important;
                display: flex !important;
                align-items: center !important;
                gap: 6px !important;
                padding-bottom: 6px !important;
            }
            #top-settings-holder .rei-tab-tool-btn {
                border: none !important;
                background: transparent !important;
                color: #a1a1aa !important;
                height: 24px !important;
                min-width: 24px !important;
                padding: 0 4px !important;
                border-radius: 6px !important;
                font-size: 11px !important;
                font-weight: 600 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
            }
            #top-settings-holder .rei-tab-tool-btn svg {
                width: 18px !important;
                height: 18px !important;
                display: block !important;
                fill: currentColor !important;
            }
            #top-settings-holder .rei-tab-tool-btn[data-tab-done] {
                display: none !important;
                background: #111111 !important;
                color: #ffffff !important;
            }
            #top-settings-holder.rei-is-editing .rei-tab-tool-btn[data-tab-done] {
                display: inline-flex !important;
            }
            #top-settings-holder .rei-ext-grid.is-editing [data-desk-key],
            #top-settings-holder.rei-is-editing [data-home-sec] {
                touch-action: none !important;
                user-select: none !important;
                -webkit-user-select: none !important;
            }
            #top-settings-holder.rei-is-editing [data-home-sec] {
                animation: sfJiggle 0.28s ease-in-out infinite alternate !important;
                outline: 1.2px dashed rgba(0, 0, 0, 0.16) !important;
                outline-offset: 2px !important;
                border-radius: 12px !important;
            }
            #top-settings-holder [data-home-sec].rei-drag-src {
                opacity: 0.28 !important;
                animation: none !important;
            }
            #top-settings-holder [data-home-sec].rei-drag-over {
                outline: 2px solid #111111 !important;
                outline-offset: 2px !important;
            }
            #top-settings-holder .rei-side-tab {
                position: relative !important;
                border: none !important;
                background: transparent !important;
                border-radius: 0 !important;
                padding: 4px 0 10px !important;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 11px !important;
                font-weight: 600 !important;
                letter-spacing: 0.14em !important;
                color: #a1a1aa !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-side-tab.active {
                color: #111111 !important;
                background: transparent !important;
            }
            #top-settings-holder .rei-side-tab.active::after {
                content: '' !important;
                position: absolute !important;
                left: 0 !important;
                right: 0 !important;
                bottom: -1px !important;
                height: 1.5px !important;
                background: #111111 !important;
                border-radius: 1px !important;
            }

            
            #top-settings-holder .rei-side-home-box {
                display: flex !important;
                flex-direction: column !important;
                gap: 13px !important;
                padding-bottom: 96px !important;
            }
            #top-settings-holder .rei-home-grid.is-empty {
                display: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder.rei-tab-home .rei-home-grid:not(.is-empty) {
                display: grid !important;
            }

            
            #top-settings-holder .rei-trio-grid {
                display: grid !important;
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 8px !important;
            }
            #top-settings-holder .rei-trio-item {
                aspect-ratio: 1 / 1 !important;
                border: 1px solid #e4e4e7 !important;
                border-radius: 2px !important;
                overflow: hidden !important;
                background: #ffffff !important;
                cursor: pointer !important;
                padding: 0 !important;
            }
            #top-settings-holder .rei-trio-item:active {
                opacity: 0.78 !important;
            }
            #top-settings-holder .rei-trio-item img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }

            
            #top-settings-holder .rei-id-card {
                background: #ffffff !important;
                border-radius: 0 !important;
                padding: 13px 14px !important;
                border: 1px solid rgba(0, 0, 0, 0.14) !important;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.02) !important;
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 13px !important;
                cursor: pointer !important;
                text-align: left !important;
                width: 100% !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .rei-id-card:active {
                opacity: 0.76 !important;
            }
            #top-settings-holder .rei-id-left {
                flex: 1 !important;
                min-width: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
                gap: 7px !important;
            }
            #top-settings-holder .rei-id-head {
                display: flex !important;
                align-items: baseline !important;
                justify-content: space-between !important;
                gap: 8px !important;
            }
            #top-settings-holder .rei-id-name {
                font-family: Georgia, "Noto Serif SC", "Songti SC", serif !important;
                font-size: 16px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                line-height: 1.25 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .rei-id-date {
                font-size: 10.5px !important;
                font-weight: 600 !important;
                color: #a1a1aa !important;
                font-variant-numeric: tabular-nums !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .rei-id-fields {
                display: flex !important;
                flex-direction: column !important;
                gap: 3px !important;
                padding-top: 6px !important;
                border-top: 1px solid rgba(0, 0, 0, 0.05) !important;
            }
            #top-settings-holder .rei-id-row {
                font-size: 11.5px !important;
                line-height: 1.45 !important;
                color: #52525b !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .rei-id-right {
                flex: 0 0 84px !important;
                width: 84px !important;
            }
            #top-settings-holder .rei-id-photo {
                width: 84px !important;
                height: 94px !important;
                border-radius: 0 !important;
                overflow: hidden !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.12) !important;
                display: grid !important;
                place-items: center !important;
                font-size: 24px !important;
                font-weight: 700 !important;
                color: #71717a !important;
            }
            #top-settings-holder .rei-id-photo img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                object-position: center 20% !important;
            }
            #top-settings-holder .rei-id-photo img.is-loaded {
                display: block !important;
            }

            
            #top-settings-holder .rei-quote-card {
                background: #ffffff !important;
                border-radius: 0 !important;
                padding: 12px 14px 11px !important;
                border: 1px solid rgba(0, 0, 0, 0.14) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-quote-card:active {
                opacity: 0.72 !important;
            }
            #top-settings-holder .rei-quote-mark {
                font-family: Georgia, "Noto Serif SC", serif !important;
                font-size: 22px !important;
                line-height: 0.9 !important;
                color: #d4d4d8 !important;
                margin-bottom: -4px !important;
            }
            #top-settings-holder .rei-quote-body {
                font-size: 12.5px !important;
                line-height: 1.6 !important;
                color: #27272a !important;
                display: -webkit-box !important;
                -webkit-line-clamp: 3 !important;
                -webkit-box-orient: vertical !important;
                overflow: hidden !important;
                word-break: break-word !important;
            }
            #top-settings-holder .rei-quote-foot {
                display: flex !important;
                align-items: center !important;
                gap: 9px !important;
                padding-top: 2px !important;
            }
            #top-settings-holder .rei-quote-cov {
                width: 24px !important;
                height: 32px !important;
                flex: 0 0 24px !important;
                border-radius: 0 !important;
                overflow: hidden !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.05) !important;
            }
            #top-settings-holder .rei-quote-cov img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-quote-meta {
                flex: 1 !important;
                min-width: 0 !important;
            }
            #top-settings-holder .rei-quote-title {
                font-size: 12px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .rei-quote-sub {
                font-size: 10.5px !important;
                color: #8e8e93 !important;
                margin-top: 1px !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }

            
            #top-settings-holder .rei-side-ext-box {
                display: none !important;
                flex-direction: column !important;
                gap: 12px !important;
            }
            #top-settings-holder.rei-tab-ext .rei-side-ext-box {
                display: flex !important;
            }
            #top-settings-holder .rei-ext-promo {
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.14) !important;
                border-radius: 14px !important;
                padding: 11px !important;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 9px !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .rei-ep-cover {
                position: relative !important;
                width: 100% !important;
                height: 116px !important;
                border-radius: 10px !important;
                overflow: hidden !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.12) !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-ep-cover img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-ep-body {
                display: flex !important;
                flex-direction: column !important;
                gap: 4px !important;
                padding: 0 2px !important;
            }
            #top-settings-holder .rei-ep-quote {
                font-size: 12px !important;
                font-weight: 500 !important;
                color: #27272a !important;
                line-height: 1.55 !important;
                letter-spacing: 0.02em !important;
                word-break: break-word !important;
            }
            #top-settings-holder .rei-ep-note-row {
                display: none !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 6px !important;
                font-size: 11px !important;
                color: #71717a !important;
            }
            #top-settings-holder .rei-ep-note-row.has-note {
                display: flex !important;
            }
            #top-settings-holder .rei-ep-note-txt {
                flex: 1 !important;
                min-width: 0 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .rei-ep-note-clr {
                border: none !important;
                background: transparent !important;
                color: #a1a1aa !important;
                font-size: 12px !important;
                line-height: 1 !important;
                padding: 2px 4px !important;
                cursor: pointer !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .rei-ep-comment-bar {
                display: flex !important;
                align-items: center !important;
                gap: 8px !important;
                padding-top: 6px !important;
                border-top: 1px solid rgba(0, 0, 0, 0.045) !important;
            }
            #top-settings-holder .rei-ep-c-ava {
                width: 24px !important;
                height: 24px !important;
                flex: 0 0 24px !important;
                border-radius: 50% !important;
                overflow: hidden !important;
                background: #ffffff !important;
            }
            #top-settings-holder .rei-ep-c-ava img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-ep-c-ava img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .rei-ep-c-inp {
                flex: 1 !important;
                min-width: 0 !important;
                height: 30px !important;
                border: 1px solid rgba(0, 0, 0, 0.15) !important;
                border-radius: 999px !important;
                background: #ffffff !important;
                padding: 0 13px !important;
                font-size: 11.5px !important;
                color: #27272a !important;
                outline: none !important;
            }
            #top-settings-holder .rei-ep-c-inp::placeholder {
                color: #a1a1aa !important;
            }

            
            #top-settings-holder .rei-ext-bar {
                display: none !important;
            }
            #top-settings-holder .rei-ext-bar-hint {
                font-size: 11px !important;
                font-weight: 600 !important;
                letter-spacing: 0.03em !important;
                color: #a1a1aa !important;
                text-transform: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext {
                display: flex !important;
                flex-direction: column !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid {
                display: grid !important;
                grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
                grid-auto-rows: auto !important;
                row-gap: 12px !important;
                column-gap: 10px !important;
                align-items: start !important;
                width: 100% !important;
                margin-top: 8px !important;
                padding: 0 2px !important;
                box-sizing: border-box !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder:not(.rei-tab-ext) .rei-ext-grid:not(.rei-home-grid) {
                display: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid:not(.rei-home-grid) {
                padding-bottom: 96px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-key].rei-drag-merge .rei-ext-tile-box {
                transform: scale(1.08) !important;
                outline: 2.5px solid #111111 !important;
                outline-offset: 3px !important;
                background: rgba(0, 0, 0, 0.08) !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid.is-editing .rei-ext-tile-box {
                animation: rei-jiggle 0.28s ease-in-out infinite alternate !important;
            }
            @keyframes rei-jiggle {
                from { transform: rotate(-1.2deg); }
                to { transform: rotate(1.2deg); }
            }
            #rei-drag-ghost {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                pointer-events: none !important;
                z-index: 2147483640 !important;
                will-change: transform !important;
                opacity: 0.92 !important;
            }
            .rei-ip-grid {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 8px !important;
                padding: 12px !important;
                background: #ffffff !important;
                border-radius: 16px !important;
            }
            .rei-ip-grid .rei-ip-btn {
                border: 1px solid rgba(0,0,0,0.15) !important;
                border-radius: 11px !important;
                background: #ffffff !important;
                padding: 11px 8px !important;
                font-size: 13px !important;
                font-weight: 500 !important;
                color: #18181b !important;
                text-align: center !important;
            }
            .rei-ip-grid .rei-ip-btn:active { opacity: 0.65 !important; }
            .rei-edit-done-pill {
                display: none !important;
                align-items: center !important;
                gap: 6px !important;
                margin-left: auto !important;
            }
            #top-settings-holder.rei-is-editing .rei-edit-done-pill {
                display: inline-flex !important;
            }
            .rei-edit-pill-btn {
                border: 1px solid rgba(0,0,0,0.12) !important;
                background: #111111 !important;
                color: #ffffff !important;
                font-size: 11px !important;
                font-weight: 600 !important;
                padding: 3px 10px !important;
                border-radius: 999px !important;
                cursor: pointer !important;
            }
            
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid {
                grid-auto-flow: dense !important;
            }
            #top-settings-holder .rei-ext-grid > [data-desk-size="2x2"] {
                grid-column: span 2 !important;
                grid-row: span 2 !important;
            }
            #top-settings-holder .rei-ext-grid > [data-desk-size="1x1"] {
                grid-column: span 1 !important;
                grid-row: span 1 !important;
            }
            
            #top-settings-holder .rei-ext-vault {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 0 !important;
                height: 0 !important;
                overflow: visible !important;
                pointer-events: none !important;
            }
            #top-settings-holder .rei-ext-vault > .drawer > .drawer-toggle {
                display: none !important;
            }

            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .drawer,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-deco,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-folder,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-widget {
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                overflow: visible !important;
                touch-action: manipulation !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid.is-editing > [data-desk-key] {
                touch-action: none !important;
                user-select: none !important;
                -webkit-user-select: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-key].rei-drag-src {
                opacity: 0.25 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-key].rei-drag-over .rei-ext-tile-box {
                transform: scale(0.92) !important;
                outline: 2px solid #111111 !important;
                outline-offset: 2px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .drawer > .drawer-toggle,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-deco > .rei-ext-deco-btn,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-folder > .rei-ext-tile-btn,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-widget > .rei-ext-tile-btn {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 4px !important;
                width: 100% !important;
                padding: 0 !important;
                border: none !important;
                background: transparent !important;
                cursor: pointer !important;
                box-sizing: border-box !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .drawer > .drawer-toggle:active,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-deco > .rei-ext-deco-btn:active,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-folder > .rei-ext-tile-btn:active,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .rei-ext-widget > .rei-ext-tile-btn:active {
                opacity: 0.72 !important;
                transform: scale(0.96) !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > .drawer > .drawer-toggle > :not(.rei-ext-tile-box):not(.rei-ext-short-lb) {
                display: none !important;
            }
            
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-tile-box {
                position: relative !important;
                width: calc(100% - 10px) !important;
                aspect-ratio: 1 / 1 !important;
                height: auto !important;
                border-radius: 14px !important;
                background: #ffffff !important;
                border: var(--rei-tile-border-w, 1px) solid var(--rei-tile-border-c, rgba(0, 0, 0, 0.14)) !important;
                box-shadow: none !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                box-sizing: border-box !important;
                transition: transform 0.14s ease !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder [data-desk-size="2x2"] .rei-ext-tile-box {
                width: 100% !important;
                aspect-ratio: 1 / 1 !important;
                height: auto !important;
                border-radius: 18px !important;
            }
            #top-settings-holder .rei-ext-grid > [data-desk-size="4x3"] {
                grid-column: 1 / -1 !important;
                grid-row: span 3 !important;
                width: 100% !important;
            }
            #top-settings-holder .rei-ext-grid.is-editing > .rei-ext-promo {
                outline: 1.5px dashed rgba(17, 17, 17, 0.28) !important;
                outline-offset: 2px !important;
            }
            
            #top-settings-holder .rei-fld-mini {
                display: grid !important;
                grid-template-columns: repeat(2, 1fr) !important;
                grid-template-rows: repeat(2, 1fr) !important;
                gap: 3px !important;
                width: 100% !important;
                height: 100% !important;
                padding: 5px !important;
                box-sizing: border-box !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.14) !important;
            }
            #top-settings-holder .rei-fld-mini-cell {
                border-radius: 4px !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.1) !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                font-size: 8px !important;
                color: #71717a !important;
            }
            #top-settings-holder .rei-fld-mini-cell img {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: block !important;
            }
            
            #top-settings-holder .rei-wid-text {
                position: relative !important;
                z-index: 2 !important;
                padding: 10px !important;
                font-size: 11.5px !important;
                line-height: 1.45 !important;
                color: #27272a !important;
                text-align: center !important;
                word-break: break-word !important;
                overflow: hidden !important;
                pointer-events: none !important;
            }
            #top-settings-holder .rei-ext-tile-box.has-img .rei-wid-text {
                position: absolute !important;
                inset: auto 0 0 0 !important;
                padding: 6px 8px !important;
                background: linear-gradient(transparent, rgba(0,0,0,0.45)) !important;
                color: #ffffff !important;
                font-size: 10.5px !important;
            }
            
            #top-settings-holder .rei-sec-hidden {
                display: none !important;
            }
            
            #rei-drag-ghost {
                position: fixed !important;
                z-index: 10060 !important;
                pointer-events: none !important;
                opacity: 0.85 !important;
                transform: translate(-50%, -50%) scale(1.06) !important;
                border-radius: 16px !important;
                overflow: hidden !important;
                box-shadow: 0 12px 28px rgba(0,0,0,0.18) !important;
            }
            
            #rei-folder-mask, #rei-studio-mask {
                position: fixed !important;
                inset: 0 !important;
                z-index: 10040 !important;
                background: rgba(0, 0, 0, 0.28) !important;
                backdrop-filter: blur(8px) !important;
                -webkit-backdrop-filter: blur(8px) !important;
                display: none !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 20px !important;
                box-sizing: border-box !important;
            }
            #rei-folder-mask.open, #rei-studio-mask.open {
                display: flex !important;
            }
            #rei-studio-mask {
                align-items: flex-end !important;
                padding: 0 !important;
            }
            #rei-folder-box {
                width: min(300px, 86vw) !important;
                background: rgba(255, 255, 255, 0.94) !important;
                border-radius: 26px !important;
                padding: 18px 16px 20px !important;
                box-shadow: 0 20px 48px rgba(0, 0, 0, 0.16) !important;
                box-sizing: border-box !important;
            }
            .rei-fld-head {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                margin-bottom: 14px !important;
                padding: 0 4px !important;
            }
            .rei-fld-title {
                font-size: 16px !important;
                font-weight: 700 !important;
                color: #111111 !important;
            }
            .rei-fld-grid {
                display: grid !important;
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                gap: 14px 12px !important;
            }
            .rei-fld-item {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                gap: 5px !important;
                border: none !important;
                background: transparent !important;
                padding: 0 !important;
                cursor: pointer !important;
            }
            .rei-fld-item-box {
                width: 56px !important;
                height: 56px !important;
                border-radius: 14px !important;
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.14) !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                color: #71717a !important;
                font-size: 18px !important;
            }
            .rei-fld-item-box img {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: block !important;
            }
            .rei-fld-item-lb {
                font-size: 11px !important;
                color: #3f3f46 !important;
                max-width: 68px !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                white-space: nowrap !important;
            }
            
            #rei-studio-sheet {
                width: min(520px, 100vw) !important;
                max-height: 78dvh !important;
                background: #ffffff !important;
                border-radius: 22px 22px 0 0 !important;
                padding: 12px 16px calc(18px + var(--rei-sab, 0px)) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 12px !important;
                box-shadow: 0 -10px 36px rgba(0, 0, 0, 0.14) !important;
                box-sizing: border-box !important;
                overflow: hidden !important;
            }
            .rei-st-head {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
            }
            .rei-st-title {
                font-size: 16px !important;
                font-weight: 700 !important;
                color: #111111 !important;
            }
            .rei-st-close {
                border: 1px solid rgba(0, 0, 0, 0.08) !important;
                background: transparent !important;
                color: #52525b !important;
                width: 28px !important;
                height: 28px !important;
                border-radius: 50% !important;
                font-size: 15px !important;
                cursor: pointer !important;
                display: grid !important;
                place-items: center !important;
            }
            .rei-st-tabs {
                display: grid !important;
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 6px !important;
                background: transparent !important;
                border: 1px solid rgba(0, 0, 0, 0.08) !important;
                padding: 3px !important;
                border-radius: 12px !important;
            }
            .rei-st-tab {
                border: 1px solid transparent !important;
                background: transparent !important;
                color: #71717a !important;
                font-size: 12px !important;
                font-weight: 600 !important;
                padding: 7px 4px !important;
                border-radius: 9px !important;
                cursor: pointer !important;
            }
            .rei-st-tab.active {
                background: transparent !important;
                border-color: #111111 !important;
                color: #111111 !important;
                box-shadow: none !important;
            }
            .rei-st-body {
                overflow-y: auto !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 10px !important;
                padding-bottom: 4px !important;
            }
            .rei-st-card {
                background: transparent !important;
                border: 1px solid rgba(0, 0, 0, 0.08) !important;
                border-radius: 14px !important;
                padding: 12px 14px !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 10px !important;
            }
            
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="2x1"] {
                grid-column: span 2 !important;
                grid-row: span 1 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="2x1"] .rei-ext-tile-box {
                aspect-ratio: 2 / 1 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x1"] {
                grid-column: 1 / -1 !important;
                grid-row: span 1 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x1"] .rei-ext-tile-box {
                aspect-ratio: auto !important;
                min-height: 62px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x2"] {
                grid-column: 1 / -1 !important;
                grid-row: span 2 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x2"] .rei-ext-tile-box {
                aspect-ratio: auto !important;
                min-height: 128px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x3"] {
                grid-column: 1 / -1 !important;
                grid-row: span 3 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid > [data-desk-size="4x3"] .rei-ext-tile-box {
                aspect-ratio: auto !important;
                min-height: 176px !important;
            }
            #top-settings-holder .rei-wid-rich {
                position: relative !important;
                z-index: 2 !important;
                width: 100% !important;
                height: 100% !important;
                padding: 10px 12px !important;
                box-sizing: border-box !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
                overflow: hidden !important;
                text-align: left !important;
                color: #18181b !important;
            }
            #top-settings-holder .rei-wid-chk-row {
                display: flex !important;
                align-items: center !important;
                gap: 6px !important;
                font-size: 11.5px !important;
                line-height: 1.45 !important;
                padding: 2px 0 !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-wid-chk-row.done {
                opacity: 0.42 !important;
                text-decoration: line-through !important;
            }
            .rei-st-row {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 10px !important;
                font-size: 13px !important;
                color: #18181b !important;
            }
            .rei-st-sub {
                font-size: 11px !important;
                color: #71717a !important;
                line-height: 1.4 !important;
            }
            .rei-st-btn {
                border: none !important;
                background: #111111 !important;
                color: #ffffff !important;
                font-size: 13px !important;
                font-weight: 600 !important;
                padding: 10px 14px !important;
                border-radius: 12px !important;
                cursor: pointer !important;
                width: 100% !important;
                text-align: center !important;
            }
            .rei-st-btn.ghost {
                background: #ffffff !important;
                color: #18181b !important;
                border: 1px solid rgba(0, 0, 0, 0.15) !important;
            }
            .rei-st-btn.sm {
                width: auto !important;
                padding: 5px 10px !important;
                font-size: 11.5px !important;
                border-radius: 8px !important;
            }
            .rei-st-inp {
                width: 100% !important;
                box-sizing: border-box !important;
                border: 1px solid rgba(0,0,0,0.16) !important;
                background: #ffffff !important;
                color: #18181b !important;
                border-radius: 10px !important;
                padding: 8px 10px !important;
                font-size: 12.5px !important;
                outline: none !important;
            }
            .rei-st-chips {
                display: flex !important;
                flex-wrap: wrap !important;
                gap: 6px !important;
            }
            .rei-st-chip {
                border: 1px solid rgba(0,0,0,0.15) !important;
                background: #ffffff !important;
                color: #3f3f46 !important;
                font-size: 11.5px !important;
                padding: 5px 10px !important;
                border-radius: 999px !important;
                cursor: pointer !important;
            }
            .rei-st-chip.on {
                background: #111111 !important;
                color: #ffffff !important;
                border-color: #111111 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid.is-editing .rei-ext-tile-box {
                outline: 1.5px dashed rgba(17, 17, 17, 0.28) !important;
                outline-offset: 2px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext .rei-ext-deco-swap {
                display: none !important;
                position: absolute !important;
                right: 7px !important;
                bottom: 7px !important;
                z-index: 3 !important;
                padding: 3px 8px !important;
                border-radius: 999px !important;
                background: rgba(17, 17, 17, 0.72) !important;
                color: #ffffff !important;
                font-size: 10px !important;
                font-weight: 600 !important;
                line-height: 1.3 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid.is-editing .rei-ext-deco-swap {
                display: inline-block !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext .rei-ext-tile-img {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: none !important;
                pointer-events: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-tile-box.has-img .rei-ext-tile-img {
                display: block !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-tile-box.has-img .drawer-icon,
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-tile-box.has-img .rei-ext-deco-hint {
                display: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .drawer-icon {
                flex: 0 0 auto !important;
                font-size: 0 !important;
                line-height: 1 !important;
                color: #71717a !important;
                opacity: 0.78 !important;
                filter: grayscale(100%) !important;
                margin: 0 !important;
                padding: 0 !important;
                width: auto !important;
                height: auto !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .drawer-icon::before {
                font-size: 19px !important;
                color: #71717a !important;
                line-height: 1 !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder [data-desk-size="2x2"] .drawer-icon::before {
                font-size: 30px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .drawer-icon::after {
                content: none !important;
                display: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .drawer-icon svg {
                width: 20px !important;
                height: 20px !important;
                color: #71717a !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder [data-desk-size="2x2"] .drawer-icon svg {
                width: 30px !important;
                height: 30px !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder.rei-tab-ext .rei-ext-deco-hint {
                font-size: 11px !important;
                font-weight: 500 !important;
                color: #a1a1aa !important;
                letter-spacing: 0.04em !important;
                text-align: center !important;
                padding: 8px !important;
                pointer-events: none !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .rei-ext-short-lb {
                font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "SF Pro Text", sans-serif !important;
                font-size: 10px !important;
                font-weight: 500 !important;
                color: #3f3f46 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.25 !important;
                max-width: 100% !important;
                text-align: center !important;
            }
            body.rei-reading.rei-side-open #top-settings-holder .rei-ext-grid .rei-ext-short-lb:empty {
                display: none !important;
            }

            
            body.rei-reading:not(.rei-side-open) #top-settings-holder .rei-side-float-music,
            body.rei-reading:not(.rei-side-open) #top-settings-holder .rei-side-music-pill {
                display: none !important;
                pointer-events: none !important;
            }
            
            #top-settings-holder .rei-side-float-music {
                position: fixed !important;
                left: 0 !important;
                bottom: 0 !important;
                width: 82vw !important;
                max-width: 356px !important;
                min-width: 280px !important;
                padding: 16px 14px calc(12px + var(--rei-sab, 0px)) !important;
                background: linear-gradient(to top, #ffffff 0%, rgba(255, 255, 255, 0.92) 56%, rgba(255, 255, 255, 0) 100%) !important;
                pointer-events: none !important;
                z-index: 9700 !important;
                box-sizing: border-box !important;
                transition: opacity 0.16s ease !important;
            }
            #top-settings-holder .rei-side-music-pill {
                pointer-events: auto !important;
                width: 100% !important;
                height: 54px !important;
                padding: 0 10px 0 7px !important;
                border-radius: 999px !important;
                background: rgba(255, 255, 255, 0.96) !important;
                backdrop-filter: blur(22px) !important;
                -webkit-backdrop-filter: blur(22px) !important;
                border: 1px solid rgba(0, 0, 0, 0.06) !important;
                box-shadow: 0 4px 18px rgba(0, 0, 0, 0.07) !important;
                display: flex !important;
                align-items: center !important;
                gap: 9px !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .rei-sm-main {
                display: flex !important;
                align-items: center !important;
                gap: 9px !important;
                flex: 1 !important;
                min-width: 0 !important;
                cursor: pointer !important;
            }
            #top-settings-holder .rei-sm-cov {
                width: 38px !important;
                height: 38px !important;
                border-radius: 50% !important;
                overflow: hidden !important;
                flex: 0 0 38px !important;
                background: #ececef !important;
                border: 1px solid rgba(0, 0, 0, 0.06) !important;
            }
            #top-settings-holder .rei-sm-cov img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .rei-sm-meta {
                flex: 1 !important;
                min-width: 0 !important;
            }
            #top-settings-holder .rei-sm-title {
                font-size: 13px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.25 !important;
            }
            #top-settings-holder .rei-sm-sub {
                margin-top: 1px !important;
                font-size: 11px !important;
                color: #7a7a80 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.25 !important;
            }
            #top-settings-holder .rei-sm-ops {
                display: flex !important;
                align-items: center !important;
                gap: 2px !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .rei-sm-btn {
                width: 30px !important;
                height: 30px !important;
                border: none !important;
                border-radius: 50% !important;
                background: transparent !important;
                color: #1c1c1e !important;
                display: grid !important;
                place-items: center !important;
                cursor: pointer !important;
                padding: 0 !important;
            }
            #top-settings-holder .rei-sm-btn:active {
                background: rgba(0, 0, 0, 0.06) !important;
            }

            
            #rei-img-pick-mask {
                display: none !important;
                position: fixed !important;
                inset: 0 !important;
                z-index: 10100 !important;
                background: rgba(0, 0, 0, 0.25) !important;
                align-items: flex-end !important;
                justify-content: center !important;
                padding: 16px 16px calc(16px + var(--rei-sab, 0px)) !important;
            }
            #rei-img-pick-mask.open {
                display: flex !important;
            }
            #rei-img-pick-box {
                width: 100% !important;
                max-width: 360px !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
            }
            .rei-ip-grp {
                background: rgba(255, 255, 255, 0.96) !important;
                border-radius: 14px !important;
                overflow: hidden !important;
            }
            .rei-ip-btn {
                width: 100% !important;
                padding: 13px 16px !important;
                border: none !important;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06) !important;
                background: transparent !important;
                font-size: 14.5px !important;
                font-weight: 600 !important;
                color: #111111 !important;
                cursor: pointer !important;
            }
            .rei-ip-btn:last-child {
                border-bottom: none !important;
            }
            .rei-ip-cancel {
                width: 100% !important;
                padding: 13px 16px !important;
                border: 1px solid rgba(0,0,0,0.15) !important;
                border-radius: 14px !important;
                background: #ffffff !important;
                font-size: 14.5px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                cursor: pointer !important;
            }

            
            #rei-info .rei-v2-meta {
                display: flex !important;
                align-items: center !important;
                flex-wrap: wrap !important;
                gap: 14px !important;
                margin: -4px 0 12px !important;
                font-size: 12px !important;
                color: var(--rei-ui-muted, #8e8e93) !important;
            }
            #rei-info .rei-v2-pill {
                display: inline-flex !important;
                align-items: center !important;
                padding: 0 !important;
                border-radius: 0 !important;
                background: transparent !important;
                color: var(--rei-ui-muted, #8e8e93) !important;
                font-size: 12px !important;
                font-variant-numeric: tabular-nums !important;
            }
            #rei-info .rei-v2-sec-h {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                margin: 2px 0 8px !important;
                font-size: 12px !important;
                font-weight: 600 !important;
                color: var(--rei-ui-fg2, #52525b) !important;
            }
            #rei-info .rei-v2-add-btn {
                border: 1px solid var(--rei-ui-line, rgba(0,0,0,0.1)) !important;
                background: var(--rei-ui-bg, #fff) !important;
                color: var(--rei-ui-fg, #111) !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                padding: 4px 10px !important;
                border-radius: 999px !important;
                cursor: pointer !important;
            }
            #rei-info .rei-v2-add-btn:disabled { opacity: 0.35 !important; }
            #rei-info .rei-v2-swipes {
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
                max-height: 36dvh !important;
                overflow-y: auto !important;
                padding-right: 2px !important;
                margin-bottom: 12px !important;
            }
            #rei-info .rei-v2-sw-card {
                border: 1px solid var(--rei-ui-line, rgba(0,0,0,0.08)) !important;
                background: var(--rei-ui-surface, #f8f8fa) !important;
                border-radius: 12px !important;
                padding: 10px 12px !important;
                cursor: pointer !important;
                transition: border-color 0.15s, background 0.15s !important;
            }
            #rei-info .rei-v2-sw-card.is-cur {
                border-color: var(--rei-ui-fg, #111111) !important;
                background: var(--rei-ui-bg, #ffffff) !important;
            }
            #rei-info .rei-v2-sw-top {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                margin-bottom: 5px !important;
            }
            #rei-info .rei-v2-sw-idx {
                display: inline-flex !important;
                align-items: center !important;
                gap: 6px !important;
                font-size: 11.5px !important;
                font-weight: 700 !important;
                color: var(--rei-ui-fg, #111) !important;
            }
            #rei-info .rei-v2-sw-cur {
                font-size: 10px !important;
                font-weight: 600 !important;
                padding: 1px 6px !important;
                border-radius: 999px !important;
                background: var(--rei-ui-fg, #111) !important;
                color: var(--rei-ui-bg, #fff) !important;
            }
            #rei-info .rei-v2-sw-del {
                border: none !important;
                background: transparent !important;
                color: #a1a1aa !important;
                font-size: 11px !important;
                padding: 2px 6px !important;
                border-radius: 6px !important;
                cursor: pointer !important;
            }
            #rei-info .rei-v2-sw-del:active { color: #dc2626 !important; background: rgba(220,38,38,0.08) !important; }
            #rei-info .rei-v2-sw-txt {
                font-size: 12px !important;
                line-height: 1.5 !important;
                color: var(--rei-ui-fg2, #52525b) !important;
                display: -webkit-box !important;
                -webkit-line-clamp: 2 !important;
                -webkit-box-orient: vertical !important;
                overflow: hidden !important;
                word-break: break-word !important;
            }
            #rei-info .rei-v2-cot {
                border: 1px solid var(--rei-ui-line, rgba(0,0,0,0.08)) !important;
                border-radius: 12px !important;
                padding: 9px 12px !important;
                background: var(--rei-ui-surface, #f8f8fa) !important;
                margin-bottom: 12px !important;
            }
            #rei-info .rei-v2-cot summary {
                list-style: none !important;
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                font-size: 12px !important;
                font-weight: 600 !important;
                color: var(--rei-ui-fg2, #52525b) !important;
                cursor: pointer !important;
            }
            #rei-info .rei-v2-cot summary::-webkit-details-marker { display: none !important; }
            #rei-info .rei-v2-cot-body {
                margin-top: 8px !important;
                padding-top: 8px !important;
                border-top: 1px solid var(--rei-ui-line, rgba(0,0,0,0.06)) !important;
                font-size: 12px !important;
                line-height: 1.6 !important;
                color: var(--rei-ui-fg2, #52525b) !important;
                max-height: 24dvh !important;
                overflow-y: auto !important;
                white-space: pre-wrap !important;
                word-break: break-word !important;
            }
            #rei-info .rei-v2-ops {
                display: grid !important;
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 8px !important;
            }
            #rei-info .rei-v2-op {
                border: 1px solid var(--rei-ui-line, rgba(0,0,0,0.09)) !important;
                background: var(--rei-ui-bg, #ffffff) !important;
                color: var(--rei-ui-fg, #111111) !important;
                font-size: 12.5px !important;
                font-weight: 600 !important;
                padding: 10px 6px !important;
                border-radius: 11px !important;
                cursor: pointer !important;
                text-align: center !important;
            }
            #rei-info .rei-v2-op.danger {
                color: #dc2626 !important;
                border-color: rgba(220, 38, 38, 0.2) !important;
            }
            #rei-info .rei-v2-op:disabled { opacity: 0.35 !important; }

            
            #rei-mes-menu .rei-mm-grid {
                display: grid !important;
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                gap: 9px !important;
                margin-top: 6px !important;
            }
            #rei-mes-menu .rei-mm-btn {
                border: 1px solid var(--rei-ui-line, rgba(0,0,0,0.08)) !important;
                background: transparent !important;
                color: var(--rei-ui-fg, #111111) !important;
                border-radius: 12px !important;
                padding: 12px 8px !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 6px !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                cursor: pointer !important;
                text-align: center !important;
            }
            #rei-mes-menu .rei-mm-btn:active { opacity: 0.7 !important; transform: scale(0.97) !important; }
            #rei-mes-menu .rei-mm-btn i { font-size: 15px !important; color: var(--rei-ui-fg2, #52525b) !important; }
            #rei-mes-menu .rei-mm-btn.danger, #rei-mes-menu .rei-mm-btn.danger i { color: #dc2626 !important; }
        `;

        let sideTab = 'home', stripOpen = false, bioOpen = false, bioOpenFile = '', cachedServerAvatars = null, extEditMode = false;
        let optimisticFile = '', optimisticUntil = 0;
        let recentChats = [], recentBusy = false, switchChatBusy = false;
        let wasKbOpen = false, lockedSheldH = 0, unlockTimer = null, lastBarCloseTime = 0, vpRaf = 0;
        let infoMessage = null, infoTimer = null, loadingEarlier = false, dirSig = '';
        let imgPickTarget = null;

        const sideBackdrop = d.createElement('div');
        sideBackdrop.id = 'rk-side-backdrop';
        d.body.appendChild(sideBackdrop);

        const imgFileInput = d.createElement('input');
        imgFileInput.type = 'file';
        imgFileInput.accept = 'image/*';
        imgFileInput.hidden = true;
        d.body.appendChild(imgFileInput);

        const imgPickMask = d.createElement('div');
        imgPickMask.id = 'rei-img-pick-mask';
        imgPickMask.innerHTML = `
            <div id="rei-img-pick-box">
                <div class="rei-ip-grid">
                    <button type="button" class="rei-ip-btn" data-ip="file">本地换图</button>
                    <button type="button" class="rei-ip-btn" data-ip="url">链接换图</button>
                    <button type="button" class="rei-ip-btn" data-ip="rename" style="display:none;">修改名称</button>
                    <button type="button" class="rei-ip-btn" data-ip="widtext" style="display:none;">修改文字</button>
                    <button type="button" class="rei-ip-btn" data-ip="size" style="display:none;">1×1 ⇄ 2×2</button>
                    <button type="button" class="rei-ip-btn" data-ip="movepage" style="display:none;">移到 HOME</button>
                    <button type="button" class="rei-ip-btn" data-ip="gray">黑白：关</button>
                    <button type="button" class="rei-ip-btn" data-ip="reset">恢复默认</button>
                    <button type="button" class="rei-ip-btn" data-ip="hide" style="display:none;color:#dc2626 !important;grid-column:1 / -1;">隐藏 / 删除</button>
                </div>
                <button type="button" class="rei-ip-cancel" data-ip="cancel">取消</button>
            </div>
        `;
        d.body.appendChild(imgPickMask);

        function openImgPicker(target) {
            imgPickTarget = target;
            const gKey = getGrayKey(target);
            const fallback = target.kind === 'ext';
            const on = isGrayOn(gKey, fallback);
            const btn = imgPickMask.querySelector('[data-ip="gray"]');
            if (btn) btn.textContent = `黑白：${on ? '开' : '关'}`;
            const isDesk = target.kind === 'extTile' || target.kind === 'extWidget' || target.kind === 'extFolder' || target.kind === 'extDeco';
            const show = (sel, cond) => { const el = imgPickMask.querySelector(sel); if (el) el.style.display = cond ? '' : 'none'; };
            show('[data-ip="file"]', target.kind !== 'extFolder');
            show('[data-ip="url"]', target.kind !== 'extFolder');
            show('[data-ip="gray"]', target.kind !== 'extFolder');
            show('[data-ip="rename"]', target.kind === 'extTile' || target.kind === 'extWidget' || target.kind === 'extFolder');
            show('[data-ip="widtext"]', target.kind === 'extWidget');
            show('[data-ip="size"]', target.kind === 'extTile' || target.kind === 'extWidget' || target.kind === 'extDeco');
            show('[data-ip="movepage"]', isDesk && target.deskKey !== 'deco');
            show('[data-ip="hide"]', target.kind === 'extTile' || target.kind === 'extWidget' || target.kind === 'extFolder');
            if (isDesk) {
                const cfg = readDeskCfg();
                const curSz = getTileSize(cfg, target.deskKey || 'deco');
                const sb = imgPickMask.querySelector('[data-ip="size"]');
                if (sb) {
                    if (target.kind === 'extWidget') {
                        const cycle = ['1x1', '2x1', '2x2', '4x1', '4x2', '4x3'];
                        const nxt = cycle[(cycle.indexOf(curSz) + 1) % cycle.length];
                        sb.textContent = `尺寸 ${curSz} → ${nxt}`;
                    } else {
                        sb.textContent = curSz === '2x2' ? '改为 1×1' : '改为 2×2';
                    }
                }
                const mp = imgPickMask.querySelector('[data-ip="movepage"]');
                if (mp && target.deskKey) {
                    const onHome = (cfg.homeKeys || []).includes(target.deskKey);
                    mp.textContent = onHome ? '移回 PAGES' : '移到 HOME';
                }
            }
            imgPickMask.classList.add('open');
        }

        const infoDlg = d.createElement('dialog');
        infoDlg.id = 'rei-info'; infoDlg.className = 'rei-sheet';
        infoDlg.innerHTML = `
            <div class="rei-handle"></div>
            <div class="rei-sheet-head"><h2>Thinking</h2><button type="button" class="rei-circle-btn" data-close>${ICONS.close}</button></div>
            <div class="rei-v2-meta">
                <span class="rei-v2-pill" data-timer>Time --</span>
                <span class="rei-v2-pill" data-tokens>Token --</span>
                <span class="rei-v2-pill" data-state style="display:none;"></span>
            </div>
            <div class="rei-reasoning-box" tabindex="0" style="min-height:110px;max-height:46dvh;"></div>
        `;
        const mesMenuDlg = d.createElement('dialog');
        mesMenuDlg.id = 'rei-mes-menu'; mesMenuDlg.className = 'rei-sheet';
        mesMenuDlg.innerHTML = `
            <div class="rei-handle"></div>
            <div class="rei-sheet-head"><h2>消息菜单</h2><button type="button" class="rei-circle-btn" data-close>${ICONS.close}</button></div>
            <div class="rei-mm-grid" data-mm-grid></div>
        `;
        d.body.appendChild(mesMenuDlg);
        mesMenuDlg.addEventListener('click', e => {
            if (e.target === mesMenuDlg) { const r = mesMenuDlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) mesMenuDlg.close(); }
            if (e.target.closest('[data-close]')) mesMenuDlg.close();
        });
        d.body.appendChild(infoDlg);

        const dirDlg = d.createElement('dialog');
        dirDlg.id = 'rei-dir'; dirDlg.className = 'rei-sheet';
        dirDlg.innerHTML = `
            <div class="rei-handle"></div>
            <div class="rei-sheet-head"><h2>目录 <small data-dir-total style="font-size:12px;font-weight:400;color:var(--rei-ui-muted);margin-left:6px;"></small></h2><button type="button" class="rei-circle-btn" data-close>${ICONS.close}</button></div>
            <button type="button" class="rei-ghost-btn" data-load-earlier>加载更早的消息</button>
            <div class="rei-dir-list"></div>
        `;
        d.body.appendChild(dirDlg);

        [infoDlg, dirDlg].forEach(dlg => dlg.addEventListener('click', e => {
            if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) dlg.close(); }
        }));

        function compressImageFile(file) {
            return new Promise((resolve, reject) => {
                const rd = new w.FileReader();
                rd.onload = () => {
                    const img = new w.Image();
                    img.onload = () => {
                        const max = 640, scale = Math.min(1, max / Math.max(img.width, img.height));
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

        function getTrioImgs() {
            try {
                const arr = JSON.parse(w.localStorage.getItem(TRIO_IMGS_KEY) || '[]');
                if (Array.isArray(arr) && arr.length === 3) return arr.map((u, i) => u || DEFAULT_TRIO_IMGS[i]);
            } catch {}
            return [...DEFAULT_TRIO_IMGS];
        }

        function savePickedImage(val) {
            if (!imgPickTarget) return;
            const sh = d.querySelector('#top-settings-holder .rei-side-shell');
            if (imgPickTarget.kind === 'trio') {
                const arr = getTrioImgs();
                arr[imgPickTarget.index] = val || DEFAULT_TRIO_IMGS[imgPickTarget.index];
                try { w.localStorage.setItem(TRIO_IMGS_KEY, JSON.stringify(arr)); } catch {}
                if (sh) renderTrioGrid(sh);
            } else if (imgPickTarget.kind === 'ext') {
                if (val) w.localStorage.setItem(EXT_IMG_KEY, val);
                else w.localStorage.removeItem(EXT_IMG_KEY);
                if (sh) renderExtPromoCard(sh);
            } else if (imgPickTarget.kind === 'userAva') {
                const k = imgPickTarget.file || '__default__';
                const map = readJsonMap(USER_AVA_OVR_KEY);
                if (val) map[k] = val;
                else delete map[k];
                writeJsonMap(USER_AVA_OVR_KEY, map);
                if (sh) {
                    const strip = sh.querySelector('.rei-ava-strip');
                    if (strip) strip.dataset.sig = '';
                    renderSideShell();
                }
            } else if (imgPickTarget.kind === 'extTile' || imgPickTarget.kind === 'extDeco') {
                const k = imgPickTarget.slotKey || 'deco';
                const map = readJsonMap(EXT_TILE_IMGS_KEY);
                if (val) map[k] = val;
                else delete map[k];
                writeJsonMap(EXT_TILE_IMGS_KEY, map);
                syncSidebarLabels();
            } else if (imgPickTarget.kind === 'extWidget') {
                const cfg = readDeskCfg();
                const wid = cfg.widgets.find(x => x.id === imgPickTarget.slotKey);
                if (wid) { wid.img = val || ''; writeDeskCfg(cfg); syncSidebarLabels(); }
            }
        }

        imgPickMask.addEventListener('click', e => {
            if (e.target === imgPickMask) { imgPickMask.classList.remove('open'); imgPickTarget = null; return; }
            const act = e.target.closest('[data-ip]')?.dataset.ip;
            if (!act) return;
            if (act === 'cancel') { imgPickMask.classList.remove('open'); imgPickTarget = null; return; }
            if (act === 'file') { imgPickMask.classList.remove('open'); imgFileInput.click(); return; }
            if (act === 'gray') {
                if (imgPickTarget) {
                    const gKey = getGrayKey(imgPickTarget);
                    toggleGray(gKey, imgPickTarget.kind === 'ext');
                    const sh = d.querySelector('#top-settings-holder .rei-side-shell');
                    if (sh) {
                        if (imgPickTarget.kind === 'trio') renderTrioGrid(sh);
                        else if (imgPickTarget.kind === 'ext') renderExtPromoCard(sh);
                        else if (imgPickTarget.kind === 'userAva') renderSideShell();
                        else if (imgPickTarget.kind === 'extTile' || imgPickTarget.kind === 'extDeco' || imgPickTarget.kind === 'extWidget') syncSidebarLabels();
                    }
                }
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                return;
            }
            if (act === 'rename') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (!target) return;
                if (target.kind === 'extTile') {
                    const k = target.slotKey || '';
                    const names = readJsonMap(EXT_TILE_NAMES_KEY);
                    const cur = (k in names) ? names[k] : (target.defaultName || '');
                    const next = w.prompt('输入显示名称（留空则仅显示图片）：', cur);
                    if (next !== null) { names[k] = next.trim(); writeJsonMap(EXT_TILE_NAMES_KEY, names); syncSidebarLabels(); }
                } else if (target.kind === 'extWidget') {
                    const cfg = readDeskCfg();
                    const wid = cfg.widgets.find(x => x.id === target.slotKey);
                    if (wid) {
                        const next = w.prompt('输入组件底部名称（留空则不显示）：', wid.name || '');
                        if (next !== null) { wid.name = next.trim(); writeDeskCfg(cfg); syncSidebarLabels(); }
                    }
                } else if (target.kind === 'extFolder') {
                    const cfg = readDeskCfg();
                    const fld = cfg.folders.find(x => x.id === target.slotKey);
                    if (fld) {
                        const next = w.prompt('输入文件夹名称：', fld.name || '收纳');
                        if (next !== null && next.trim()) { fld.name = next.trim(); writeDeskCfg(cfg); syncSidebarLabels(); }
                    }
                }
                return;
            }
            if (act === 'widtext') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (target?.kind === 'extWidget') {
                    const cfg = readDeskCfg();
                    const wid = cfg.widgets.find(x => x.id === target.slotKey);
                    if (wid) {
                        const next = w.prompt('输入小组件内显示的文字（留空则纯图）：', wid.text || '');
                        if (next !== null) { wid.text = next.trim(); writeDeskCfg(cfg); syncSidebarLabels(); }
                    }
                }
                return;
            }
            if (act === 'size') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (target?.deskKey) {
                    const cfg = readDeskCfg();
                    const cur = getTileSize(cfg, target.deskKey);
                    if (target.kind === 'extWidget') {
                        const cycle = ['1x1', '2x1', '2x2', '4x1', '4x2', '4x3'];
                        const nxt = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
                        cfg.sizes[target.deskKey] = nxt;
                        const wid = cfg.widgets.find(x => x.id === target.slotKey);
                        if (wid) wid.size = nxt;
                    } else {
                        cfg.sizes[target.deskKey] = cur === '2x2' ? '1x1' : '2x2';
                    }
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                }
                return;
            }
            if (act === 'folder') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (target?.kind === 'extTile' && target.slotKey) {
                    const cfg = readDeskCfg();
                    if (!cfg.folders.length) {
                        const fname = w.prompt('新建文件夹名称：', '收纳');
                        if (!fname || !fname.trim()) return;
                        const fid = 'f_' + Date.now().toString(36);
                        cfg.folders.push({ id: fid, name: fname.trim(), items: [target.slotKey] });
                        cfg.order.push('fld:' + fid);
                        writeDeskCfg(cfg);
                        syncSidebarLabels();
                        showToast('已收进文件夹');
                    } else {
                        const listStr = cfg.folders.map((f, i) => `${i + 1}. ${f.name}`).join('\n');
                        const ans = w.prompt(`输入编号移入已有文件夹，或直接输入新文件夹名：\n${listStr}`, '1');
                        if (!ans || !ans.trim()) return;
                        const idx = parseInt(ans.trim(), 10) - 1;
                        if (idx >= 0 && idx < cfg.folders.length && String(idx + 1) === ans.trim()) {
                            if (!cfg.folders[idx].items.includes(target.slotKey)) cfg.folders[idx].items.push(target.slotKey);
                        } else {
                            const fid = 'f_' + Date.now().toString(36);
                            cfg.folders.push({ id: fid, name: ans.trim(), items: [target.slotKey] });
                            cfg.order.push('fld:' + fid);
                        }
                        writeDeskCfg(cfg);
                        syncSidebarLabels();
                        showToast('已收进文件夹');
                    }
                }
                return;
            }
            if (act === 'movepage') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (target?.deskKey) {
                    const cfg = readDeskCfg();
                    const hk = new Set(cfg.homeKeys || []);
                    if (hk.has(target.deskKey)) {
                        hk.delete(target.deskKey);
                        showToast('已移回 INDEX');
                    } else {
                        hk.add(target.deskKey);
                        showToast('已移到 HOME 第一页');
                    }
                    cfg.homeKeys = [...hk];
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                }
                return;
            }
            if (act === 'hide') {
                const target = imgPickTarget;
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                if (!target) return;
                const cfg = readDeskCfg();
                if (target.kind === 'extTile' && target.slotKey) {
                    if (!cfg.hidden.includes(target.slotKey)) cfg.hidden.push(target.slotKey);
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                    showToast('已隐藏，可在工作台找回');
                } else if (target.kind === 'extWidget') {
                    cfg.widgets = cfg.widgets.filter(x => x.id !== target.slotKey);
                    cfg.order = cfg.order.filter(x => x !== 'wid:' + target.slotKey);
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                    showToast('已删除小组件');
                } else if (target.kind === 'extFolder') {
                    cfg.folders = cfg.folders.filter(x => x.id !== target.slotKey);
                    cfg.order = cfg.order.filter(x => x !== 'fld:' + target.slotKey);
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                    showToast('已解散文件夹，图标已回到桌面');
                }
                return;
            }
            if (act === 'reset') {
                if (imgPickTarget && (imgPickTarget.kind === 'extTile' || imgPickTarget.kind === 'extDeco')) {
                    const k = imgPickTarget.slotKey || 'deco';
                    const names = readJsonMap(EXT_TILE_NAMES_KEY);
                    delete names[k];
                    writeJsonMap(EXT_TILE_NAMES_KEY, names);
                }
                savePickedImage('');
                imgPickMask.classList.remove('open');
                imgPickTarget = null;
                return;
            }
            if (act === 'url') {
                const url = w.prompt('输入图片 URL：', '');
                imgPickMask.classList.remove('open');
                if (url !== null && url.trim()) savePickedImage(url.trim());
                imgPickTarget = null;
            }
        });
        imgFileInput.addEventListener('change', async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f || !imgPickTarget) { imgPickTarget = null; return; }
            try {
                const dataUrl = await compressImageFile(f);
                savePickedImage(dataUrl);
            } catch { showToast('图片处理失败'); }
            imgPickTarget = null;
        });

        const BAD_AVA_RE = /(?:user-default|default-user|ai4\.png|five\.png|transparent|blank\.|spacer\.|^data:image\/gif)/i;
        const asChatId = x => String(x || '').replace(/\.jsonl$/i, '');

        function extractBgUrl(el) {
            if (!el) return '';
            const raw = el.style?.backgroundImage || '';
            const m = raw.match(/url\(["']?([^"')]+)["']?\)/i);
            return m?.[1] || '';
        }

        function buildAvatarCandidates(file, rawDomSrc = '') {
            const ctx = getCtx() || {};
            const ovr = readJsonMap(USER_AVA_OVR_KEY);
            const customUrl = file ? ovr[file] : ovr.__default__;
            const list = [];
            if (customUrl) list.push(customUrl);
            if (rawDomSrc && !BAD_AVA_RE.test(rawDomSrc)) list.push(rawDomSrc);
            if (file && !BAD_AVA_RE.test(file)) {
                if (typeof ctx.getThumbnailUrl === 'function') {
                    try { const u = ctx.getThumbnailUrl('persona', file); if (u) list.push(u); } catch {}
                }
                const enc = encodeURIComponent(file);
                list.push(`User Avatars/${enc}`);
                list.push(`/User Avatars/${enc}`);
                list.push(`thumbnail?type=persona&file=${enc}`);
                list.push(`/thumbnail?type=persona&file=${enc}`);
            }
            return [...new Set(list.filter(Boolean))];
        }

        function applyImgWithFallbacks(imgEl, candidates, onLoad, onFail) {
            if (!candidates.length) {
                imgEl.classList.remove('is-loaded');
                onFail?.();
                return;
            }
            const sig = candidates.join('|');
            if (imgEl.dataset.sig === sig && imgEl.dataset.loaded === '1' && imgEl.naturalWidth > 2) {
                imgEl.classList.add('is-loaded');
                onLoad?.();
                return;
            }
            imgEl.dataset.sig = sig;
            imgEl.dataset.loaded = '0';
            imgEl.classList.remove('is-loaded');
            let idx = 0;
            const tryNext = () => {
                idx++;
                if (idx < candidates.length) {
                    imgEl.src = candidates[idx];
                } else {
                    imgEl.onload = null;
                    imgEl.onerror = null;
                    imgEl.classList.remove('is-loaded');
                    onFail?.();
                }
            };
            imgEl.onload = () => {
                if (imgEl.naturalWidth <= 2 || imgEl.naturalHeight <= 2) {
                    tryNext();
                    return;
                }
                imgEl.dataset.loaded = '1';
                imgEl.classList.add('is-loaded');
                onLoad?.();
            };
            imgEl.onerror = tryNext;
            imgEl.src = candidates[0];
        }

        function getCurPersonaFile(name) {
            if (optimisticFile && Date.now() < optimisticUntil) return optimisticFile;
            const ctx = getCtx() || {};
            const domFile = d.querySelector('#user_avatar_block .avatar.selected')?.getAttribute('imgfile')
                || d.querySelector('#persona_controls .avatar.selected')?.getAttribute('imgfile') || '';
            if (domFile) return domFile;
            const exactFile = ctx.chatMetadata?.persona
                || ctx.user_avatar
                || w.user_avatar
                || w.localStorage.getItem('user_avatar')
                || ctx.powerUserSettings?.default_persona
                || '';
            if (exactFile) return exactFile;
            const personas = ctx.powerUserSettings?.personas;
            if (personas && typeof personas === 'object' && name) {
                const matched = Object.keys(personas).find(k => personas[k] === name);
                if (matched) return matched;
            }
            return '';
        }

        function getPersonaDescription(file, isCurrent) {
            const descOvr = readJsonMap(USER_DESC_OVR_KEY);
            if (file && descOvr[file] !== undefined) return descOvr[file];
            if (!file && descOvr.__default__ !== undefined) return descOvr.__default__;
            const ctx = getCtx() || {};
            const descs = ctx.powerUserSettings?.persona_descriptions;
            if (file && descs && typeof descs === 'object') {
                const entry = descs[file];
                const raw = typeof entry === 'string' ? entry : (entry?.description || '');
                if (raw && raw.trim()) return raw.trim();
            }
            if (isCurrent) {
                const domVal = d.querySelector('#persona_description')?.value?.trim() || '';
                if (domVal) return domVal;
            }
            return '';
        }

        function getUserInfo() {
            const ctx = getCtx() || {};
            const rawName = ctx.name1 || d.querySelector('#your_name')?.value || 'Reader';
            const fn = getCurPersonaFile(rawName);
            const nameOvr = readJsonMap(USER_NAME_OVR_KEY);
            const personas = ctx.powerUserSettings?.personas || {};
            const name = (fn && nameOvr[fn]) || (!fn && nameOvr.__default__) || (fn && personas[fn]) || rawName;
            let domSrc = '';
            const exactEl = fn ? d.querySelector(`#user_avatar_block .avatar[imgfile="${CSS.escape(fn)}"]`) : null;
            for (const el of [
                exactEl,
                exactEl ? null : d.querySelector('#user_avatar_block .avatar.selected'),
                exactEl ? null : d.querySelector('#persona_controls .avatar.selected')
            ]) {
                if (!el) continue;
                const im = el.querySelector('img');
                const s = im?.getAttribute('src') || im?.dataset?.src || extractBgUrl(el);
                if (s && !BAD_AVA_RE.test(s)) { domSrc = (im && im.getAttribute('src') ? im.src : s); break; }
            }
            const candidates = buildAvatarCandidates(fn, domSrc);
            return { name, file: fn, ava: candidates[0] || '', candidates };
        }

        function collectPersonaAvatars() {
            const ctx = getCtx() || {};
            const rawName = ctx.name1 || d.querySelector('#your_name')?.value || '';
            const personas = ctx.powerUserSettings?.personas || {};
            const nameOvr = readJsonMap(USER_NAME_OVR_KEY);
            const curFile = getCurPersonaFile(rawName);
            if (curFile) touchPersonaMru(curFile);
            const out = [], seen = new Set();

            const pushItem = (file, rawSrc, label, el = null) => {
                const key = file || rawSrc;
                if (!key || seen.has(key)) return;
                seen.add(key);
                const isAct = !!file ? (file === curFile) : false;
                const cleanLabel = (file && nameOvr[file]) || label || (file ? personas[file] : '') || el?.getAttribute('title') || (file ? file.replace(/\.[^.]+$/, '') : 'User');
                out.push({
                    file,
                    candidates: buildAvatarCandidates(file, rawSrc),
                    act: isAct,
                    label: cleanLabel,
                    desc: getPersonaDescription(file, isAct),
                    el
                });
            };

            d.querySelectorAll('#user_avatar_block .avatar').forEach(el => {
                const img = el.querySelector('img');
                const file = el.getAttribute('imgfile') || el.dataset.avatarId || '';
                const rawSrc = img?.getAttribute('src') || img?.dataset?.src || extractBgUrl(el);
                const src = (rawSrc && !BAD_AVA_RE.test(rawSrc)) ? (img?.getAttribute('src') ? img.src : rawSrc) : '';
                if (file || src) pushItem(file, src, personas[file] || el.getAttribute('title'), el);
            });

            if (personas && typeof personas === 'object') {
                Object.keys(personas).forEach(file => {
                    if (file) pushItem(file, '', personas[file]);
                });
            }
            if (Array.isArray(cachedServerAvatars)) {
                cachedServerAvatars.forEach(file => {
                    if (file) pushItem(file, '', personas[file]);
                });
            }

            const mru = readMru();
            const rankMap = new Map(mru.map((f, idx) => [f, idx]));
            out.sort((a, b) => {
                if (a.act !== b.act) return a.act ? -1 : 1;
                const ra = rankMap.has(a.file) ? rankMap.get(a.file) : 99999;
                const rb = rankMap.has(b.file) ? rankMap.get(b.file) : 99999;
                return ra - rb;
            });
            return out;
        }

        async function switchToPersona(file) {
            if (!file) return;
            optimisticFile = file;
            optimisticUntil = Date.now() + 2400;
            touchPersonaMru(file);
            renderSideShell();

            let switched = false;
            try {
                const pMod = await import('/scripts/personas.js');
                if (typeof pMod?.setUserAvatar === 'function') {
                    await pMod.setUserAvatar(file);
                    switched = true;
                }
            } catch {}
            if (!switched) {
                const ctx = getCtx();
                if (typeof ctx?.setUserAvatar === 'function') {
                    try { await ctx.setUserAvatar(file); switched = true; } catch {}
                } else if (typeof w.setUserAvatar === 'function') {
                    try { await w.setUserAvatar(file); switched = true; } catch {}
                }
            }
            if (!switched) {
                const esc = CSS.escape(file);
                const domHit = d.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${esc}"]`)
                    || d.querySelector(`#user_avatar_block .avatar[imgfile="${esc}"]`)
                    || d.querySelector(`#persona_controls .avatar-container[data-avatar-id="${esc}"]`)
                    || d.querySelector(`#persona_controls .avatar[imgfile="${esc}"]`);
                if (domHit && domHit.isConnected) {
                    try { if (w.$) w.$(domHit).trigger('click'); } catch {}
                    try { domHit.click(); } catch {}
                }
            }
            setTimeout(renderSideShell, 180);
            setTimeout(renderSideShell, 550);
        }

        async function ensureServerAvatarsLoaded() {
            if (cachedServerAvatars !== null) return;
            cachedServerAvatars = [];
            const ctx = getCtx(); if (typeof ctx?.getRequestHeaders !== 'function') return;
            try {
                const res = await w.fetch('/api/avatars/get', { method: 'POST', headers: ctx.getRequestHeaders(), body: '{}', cache: 'no-cache' });
                if (!res.ok) return;
                const list = await res.json();
                if (Array.isArray(list)) { cachedServerAvatars = list.filter(Boolean); if (isSideOpen()) renderSideShell(); }
            } catch {}
        }

        function saveUserName(file, val) {
            const clean = val.trim();
            if (!clean) return;
            const k = file || '__default__';
            const map = readJsonMap(USER_NAME_OVR_KEY);
            map[k] = clean;
            writeJsonMap(USER_NAME_OVR_KEY, map);

            const ctx = getCtx() || {};
            if (file && ctx.powerUserSettings?.personas && typeof ctx.powerUserSettings.personas === 'object') {
                ctx.powerUserSettings.personas[file] = clean;
            }
            const curFile = getCurPersonaFile();
            if (!file || file === curFile) {
                try { ctx.name1 = clean; } catch {}
                const yn = d.getElementById('your_name');
                if (yn) {
                    yn.value = clean;
                    yn.dispatchEvent(new Event('input', { bubbles: true }));
                    yn.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
            try { ctx.saveSettingsDebounced?.(); } catch {}
        }

        function savePersonaDesc(file, val) {
            const clean = val.trim();
            const k = file || '__default__';
            const map = readJsonMap(USER_DESC_OVR_KEY);
            map[k] = clean;
            writeJsonMap(USER_DESC_OVR_KEY, map);

            const ctx = getCtx() || {};
            if (file && ctx.powerUserSettings?.persona_descriptions && typeof ctx.powerUserSettings.persona_descriptions === 'object') {
                const entry = ctx.powerUserSettings.persona_descriptions[file];
                if (typeof entry === 'string') ctx.powerUserSettings.persona_descriptions[file] = clean;
                else if (entry && typeof entry === 'object') entry.description = clean;
                else ctx.powerUserSettings.persona_descriptions[file] = { description: clean, position: 0 };
            }
            const curFile = getCurPersonaFile();
            if (!file || file === curFile) {
                const pd = d.getElementById('persona_description');
                if (pd) {
                    pd.value = clean;
                    pd.dispatchEvent(new Event('input', { bubbles: true }));
                    pd.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
            try { ctx.saveSettingsDebounced?.(); } catch {}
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

        function fmtLockDate(ts) {
            const dt = ts ? new Date(ts) : new Date();
            const yy = String(dt.getFullYear()).slice(-2);
            const mm = String(dt.getMonth() + 1).padStart(2, '0');
            const dd = String(dt.getDate()).padStart(2, '0');
            return `${yy}.${mm}.${dd}`;
        }

        async function fetchRecentChats() {
            if (recentBusy) return;
            const ctx = getCtx();
            if (typeof ctx?.getRequestHeaders !== 'function') return;
            recentBusy = true;
            try {
                const res = await w.fetch('/api/chats/recent', {
                    method: 'POST',
                    headers: ctx.getRequestHeaders(),
                    body: JSON.stringify({ max: 6 }),
                    cache: 'no-cache'
                });
                if (!res.ok) return;
                const data = await res.json();
                const arr = Array.isArray(data) ? data : Object.values(data || {});
                const chars = Array.isArray(ctx.characters) ? ctx.characters : [];
                const rows = [];
                for (const r of arr) {
                    if (!r?.avatar || r.group) continue;
                    const file = asChatId(r.file_id || r.file_name);
                    const ch = chars.find(x => x?.avatar === r.avatar);
                    const name = ch?.name || ch?.data?.name || r.name || r.avatar.replace(/\.[^.]+$/, '');
                    rows.push({
                        avatar: r.avatar,
                        name,
                        file,
                        time: parseStamp(r.last_mes)
                    });
                    break;
                }
                if (rows.length) {
                    recentChats = rows;
                    if (isSideOpen()) renderActiveChatCard();
                }
            } catch {}
            finally { recentBusy = false; }
        }

        async function openRecentChat(item) {
            if (switchChatBusy || !item?.avatar) return;
            const ctx = getCtx();
            if (typeof ctx?.selectCharacterById !== 'function') return;
            const idx = (ctx.characters || []).findIndex(x => x?.avatar === item.avatar);
            if (idx < 0) return showToast('未找到该角色');
            switchChatBusy = true;
            try {
                S.txt?.closeReader?.(false);
                if (ctx.characters[ctx.characterId]?.avatar !== item.avatar || (ctx.groupId && String(ctx.groupId) !== '-1')) {
                    await ctx.selectCharacterById(idx, { switchMenu: false });
                }
                if (item.file && asChatId(getCtx()?.chatId) !== item.file && typeof getCtx()?.openCharacterChat === 'function') {
                    await getCtx().openCharacterChat(item.file);
                }
                setSideBar(false);
                const list = S.reader?.messages?.() || [];
                if (list.length) S.reader.selectMessage(list[list.length - 1], false);
            } catch {
                showToast('切换失败');
            } finally {
                switchChatBusy = false;
            }
        }

        let deskStudioTab = 'layout';
        let openFolderId = null;

        function getTileSize(cfg, deskKey) {
            if (cfg.sizes && cfg.sizes[deskKey]) return cfg.sizes[deskKey];
            if (deskKey === 'deco') return '2x2';
            if (deskKey.startsWith('wid:')) {
                const wid = cfg.widgets.find(x => 'wid:' + x.id === deskKey);
                return wid?.size || '2x2';
            }
            if (deskKey.startsWith('fld:')) return '1x1';
            if (deskKey === 'dr:ai-config-button') return '2x2';
            return '1x1';
        }

        function getAllDrawers(holder) {
            return [...holder.querySelectorAll(':scope > .drawer, .rei-ext-grid > .drawer, .rei-home-grid > .drawer, .rei-ext-vault > .drawer')];
        }

        function ensureVault(holder) {
            let v = holder.querySelector(':scope > .rei-ext-vault');
            if (!v) {
                v = d.createElement('div');
                v.className = 'rei-ext-vault';
                holder.appendChild(v);
            }
            return v;
        }

        function applySectionVisibility() {
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            const cfg = readDeskCfg();
            holder.classList.toggle('rei-ava-always-open', cfg.personaBarMode === 'expanded');
            const sec = cfg.sections || {};
            const trio = holder.querySelector('#rei-trio-grid');
            const charCard = holder.querySelector('#rei-active-chat-card');
            const quoteCard = holder.querySelector('#rei-quote-card');
            const extBanner = holder.querySelector('#rei-ext-promo');
            const musicBar = holder.querySelector('.rei-side-float-music');
            trio?.classList.toggle('rei-sec-hidden', sec.trio === false);
            charCard?.classList.toggle('rei-sec-hidden', sec.charCard === false);
            quoteCard?.classList.toggle('rei-sec-hidden', sec.quoteCard === false);
            extBanner?.classList.toggle('rei-sec-hidden', sec.extBanner === false);
            musicBar?.classList.toggle('rei-sec-hidden', sec.musicBar === false);

            
            const tHome = holder.querySelector('.rei-side-tab[data-st="home"]');
            const tExt = holder.querySelector('.rei-side-tab[data-st="ext"]');
            if (tHome) tHome.textContent = cfg.tabNames?.home || 'HOME';
            if (tExt) tExt.textContent = cfg.tabNames?.ext || 'PAGES';

            
            const homeBox = holder.querySelector('.rei-side-home-box');
            const homeGrid = homeBox?.querySelector('.rei-home-grid') || null;
            const homeMap = { trio, charCard, quoteCard, homeGrid };
            Object.entries(homeMap).forEach(([k, el]) => { if (el) el.dataset.homeSec = k; });
            if (homeBox) {
                (cfg.sectionOrder?.home || ['trio', 'charCard', 'quoteCard', 'homeGrid']).forEach(k => {
                    if (homeMap[k]) homeBox.appendChild(homeMap[k]);
                });
                bindHomeSectionDrag(homeBox, holder);
            }
            
            const extBox = holder.querySelector('.rei-side-ext-box');
            const extGrid = holder.querySelector('.rei-ext-grid');
            if (extBox && extGrid) {
                const ord = cfg.sectionOrder?.ext || ['extBanner', 'grid'];
                if (ord[0] === 'grid') {
                    extBox.style.order = '2';
                    extGrid.style.order = '1';
                } else {
                    extBox.style.order = '1';
                    extGrid.style.order = '2';
                }
            }
            holder.style.setProperty('--rei-tile-border-w', cfg.border?.enabled ? '1px' : '0px');
            holder.style.setProperty('--rei-tile-border-c', cfg.border?.color || '#e4e4e7');
        }

        function moveDeskItem(deskKey, delta) {
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            const extGrid = holder.querySelector('.rei-ext-grid');
            if (!extGrid) return;
            const curKeys = [...extGrid.children].map(el => el.dataset.deskKey).filter(Boolean);
            const idx = curKeys.indexOf(deskKey);
            if (idx < 0) return;
            const nextIdx = Math.max(0, Math.min(curKeys.length - 1, idx + delta));
            if (nextIdx === idx) return;
            curKeys.splice(idx, 1);
            curKeys.splice(nextIdx, 0, deskKey);
            const cfg = readDeskCfg();
            cfg.order = curKeys;
            writeDeskCfg(cfg);
            syncSidebarLabels();
        }

        function swapDeskItems(fromKey, toKey) {
            if (!fromKey || !toKey || fromKey === toKey) return;
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            const allKeys = [
                ...[...(holder.querySelector('.rei-home-grid')?.children || [])],
                ...[...(holder.querySelector('.rei-ext-grid:not(.rei-home-grid)')?.children || [])]
            ].map(el => el.dataset.deskKey).filter(Boolean);
            const i1 = allKeys.indexOf(fromKey), i2 = allKeys.indexOf(toKey);
            if (i1 < 0 || i2 < 0) return;
            allKeys.splice(i1, 1);
            allKeys.splice(i2, 0, fromKey);
            const cfg = readDeskCfg();
            cfg.order = allKeys;
            writeDeskCfg(cfg);
            syncSidebarLabels();
        }

        function mergeDeskItemsIntoFolder(fromKey, toKey) {
            if (!fromKey?.startsWith('dr:') || fromKey === toKey) return false;
            const fromId = fromKey.slice(3);
            const cfg = readDeskCfg();
            if (toKey.startsWith('fld:')) {
                const fid = toKey.slice(4);
                const fld = cfg.folders.find(f => f.id === fid);
                if (!fld) return false;
                if (!fld.items.includes(fromId)) fld.items.push(fromId);
                cfg.homeKeys = (cfg.homeKeys || []).filter(k => k !== fromKey);
                writeDeskCfg(cfg);
                syncSidebarLabels();
                showToast(`已收进「${fld.name || '收纳'}」`);
                return true;
            }
            if (toKey.startsWith('dr:')) {
                const toId = toKey.slice(3);
                const fid = 'f_' + Date.now().toString(36);
                cfg.folders.push({ id: fid, name: '收纳', items: [toId, fromId] });
                const newKey = 'fld:' + fid;
                const ord = Array.isArray(cfg.order) ? [...cfg.order] : [];
                const ti = ord.indexOf(toKey);
                if (ti >= 0) ord.splice(ti, 1, newKey);
                else ord.push(newKey);
                cfg.order = ord.filter(k => k !== fromKey && k !== toKey);
                if ((cfg.homeKeys || []).includes(toKey)) {
                    cfg.homeKeys = [...new Set([...cfg.homeKeys.filter(k => k !== fromKey && k !== toKey), newKey])];
                } else {
                    cfg.homeKeys = (cfg.homeKeys || []).filter(k => k !== fromKey);
                }
                writeDeskCfg(cfg);
                syncSidebarLabels();
                showToast('已合并为文件夹');
                return true;
            }
            return false;
        }

        
        const folderMask = d.createElement('div');
        folderMask.id = 'rei-folder-mask';
        folderMask.innerHTML = `<div id="rei-folder-box"><div class="rei-fld-head"><span class="rei-fld-title"></span><button type="button" class="rei-st-close" data-fld-close>×</button></div><div class="rei-fld-grid"></div></div>`;
        d.body.appendChild(folderMask);
        folderMask.addEventListener('click', e => {
            if (e.target === folderMask || e.target.closest('[data-fld-close]')) {
                folderMask.classList.remove('open');
                openFolderId = null;
            }
        });

        function openFolderPopup(fid) {
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            const cfg = readDeskCfg();
            const fld = cfg.folders.find(x => x.id === fid);
            if (!fld) return;
            openFolderId = fid;
            folderMask.querySelector('.rei-fld-title').textContent = fld.name || '收纳';
            const grid = folderMask.querySelector('.rei-fld-grid');
            grid.replaceChildren();
            const customImgs = readJsonMap(EXT_TILE_IMGS_KEY);
            const customNames = readJsonMap(EXT_TILE_NAMES_KEY);
            const bannerEl = holder.querySelector('#rei-ext-promo');
            const drawers = getAllDrawers(holder);
            const byId = new Map(drawers.map(dr => [dr.dataset.reiSlotKey || dr.id, dr]));

            fld.items.forEach(did => {
                const dr = byId.get(did);
                if (!dr) return;
                const btn = d.createElement('button');
                btn.type = 'button';
                btn.className = 'rei-fld-item';
                const box = d.createElement('span');
                box.className = 'rei-fld-item-box';
                const imgUrl = (did in customImgs && customImgs[did]) ? customImgs[did] : getDefaultTileImg(did);
                if (imgUrl) {
                    const im = d.createElement('img');
                    im.src = imgUrl;
                    im.classList.toggle('rei-is-gray', isGrayOn(`extTile_${did}`, false));
                    box.appendChild(im);
                } else {
                    const ic = dr.querySelector('.drawer-icon');
                    if (ic) box.appendChild(ic.cloneNode(true));
                    else box.textContent = (EXT_LABEL_MAP[did] || '设').slice(0, 1);
                }
                const lb = d.createElement('span');
                lb.className = 'rei-fld-item-lb';
                lb.textContent = (did in customNames) ? customNames[did] : (dr.dataset.reiDefName || EXT_LABEL_MAP[did] || did);
                btn.append(box, lb);
                btn.addEventListener('click', () => {
                    folderMask.classList.remove('open');
                    openFolderId = null;
                    if (extEditMode) {
                        const c2 = readDeskCfg();
                        const f2 = c2.folders.find(x => x.id === fid);
                        if (f2) {
                            f2.items = f2.items.filter(x => x !== did);
                            if (!f2.items.length) {
                                c2.folders = c2.folders.filter(x => x.id !== fid);
                                c2.order = c2.order.filter(x => x !== 'fld:' + fid);
                            }
                            writeDeskCfg(c2);
                            syncSidebarLabels();
                            showToast('已移出文件夹');
                        }
                    } else {
                        dr.querySelector(':scope > .drawer-toggle')?.click?.();
                    }
                });
                grid.appendChild(btn);
            });
            folderMask.classList.add('open');
        }

        
        const studioMask = d.createElement('div');
        studioMask.id = 'rei-studio-mask';
        studioMask.innerHTML = `
            <div id="rei-studio-sheet">
                <div class="rei-st-head">
                    <span class="rei-st-title">桌面工作台</span>
                    <button type="button" class="rei-st-close" data-st-close>×</button>
                </div>
                <div class="rei-st-tabs">
                    <button type="button" class="rei-st-tab active" data-st-tab="layout">桌面</button>
                    <button type="button" class="rei-st-tab" data-st-tab="widget">组件</button>
                    <button type="button" class="rei-st-tab" data-st-tab="io">导入</button>
                </div>
                <div class="rei-st-body" data-st-body></div>
            </div>
        `;
        d.body.appendChild(studioMask);

        const jsonFileInput = d.createElement('input');
        jsonFileInput.type = 'file';
        jsonFileInput.accept = '.json,application/json';
        jsonFileInput.hidden = true;
        d.body.appendChild(jsonFileInput);

        const widImgInput = d.createElement('input');
        widImgInput.type = 'file';
        widImgInput.accept = 'image/*';
        widImgInput.hidden = true;
        d.body.appendChild(widImgInput);
        let pendingWidImg = '';

        widImgInput.addEventListener('change', async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            try {
                pendingWidImg = await compressImageFile(f);
                showToast('组件图片已就绪');
                renderStudioBody();
            } catch { showToast('图片处理失败'); }
        });

        function importDesktopJsonText(rawText) {
            try {
                const data = JSON.parse(rawText);
                if (!data || typeof data !== 'object') throw new Error('bad');
                const cfg = readDeskCfg();
                if (data.type === 'rei-desktop-v1' || data.cfg) {
                    const nextCfg = Object.assign(DEFAULT_DESK_CFG(), data.cfg || {});
                    writeDeskCfg(nextCfg);
                    if (data.tileImgs && typeof data.tileImgs === 'object') writeJsonMap(EXT_TILE_IMGS_KEY, data.tileImgs);
                    if (data.tileNames && typeof data.tileNames === 'object') writeJsonMap(EXT_TILE_NAMES_KEY, data.tileNames);
                    if (data.grayMap && typeof data.grayMap === 'object') writeJsonMap(IMG_GRAY_KEY, data.grayMap);
                    syncSidebarLabels();
                    applySectionVisibility();
                    showToast('已导入整套桌面配置');
                    renderStudioBody();
                    return;
                }
                const rawArr = Array.isArray(data)
                    ? data
                    : (Array.isArray(data.widgets) ? data.widgets : (data.widget && typeof data.widget === 'object' ? [data.widget] : ((data.html || data.type || data.img || data.text || data.name || data.items || data.targetDate) ? [data] : [])));
                const validSizes = new Set(['1x1', '2x1', '2x2', '4x1', '4x2', '4x3']);
                if (rawArr.length) {
                    rawArr.forEach(item => {
                        if (!item || typeof item !== 'object') return;
                        const nid = 'w_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
                        const sz = validSizes.has(item.size) ? item.size : '2x2';
                        const saved = Object.assign({}, item, {
                            id: nid,
                            name: String(item.name || ''),
                            size: sz,
                            img: String(item.img || ''),
                            text: String(item.text || '')
                        });
                        cfg.widgets.push(saved);
                        cfg.sizes['wid:' + nid] = sz;
                        cfg.order.push('wid:' + nid);
                        if (item.page === 'home' || sideTab === 'home') {
                            cfg.homeKeys = Array.from(new Set([...(cfg.homeKeys || []), 'wid:' + nid]));
                        }
                    });
                    const wList = rawArr;
                    writeDeskCfg(cfg);
                    syncSidebarLabels();
                    showToast(`已导入 ${wList.length} 个小组件`);
                    renderStudioBody();
                    return;
                }
                showToast('未识别的 JSON 格式');
            } catch {
                showToast('JSON 解析失败');
            }
        }

        jsonFileInput.addEventListener('change', e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            const rd = new w.FileReader();
            rd.onload = () => importDesktopJsonText(String(rd.result || ''));
            rd.readAsText(f);
        });

        function buildExportPayload(onlyWidgets = false) {
            const cfg = readDeskCfg();
            if (onlyWidgets) {
                return JSON.stringify({ type: 'rei-widgets-v1', widgets: cfg.widgets }, null, 2);
            }
            return JSON.stringify({
                type: 'rei-desktop-v1',
                cfg,
                tileImgs: readJsonMap(EXT_TILE_IMGS_KEY),
                tileNames: readJsonMap(EXT_TILE_NAMES_KEY),
                grayMap: readJsonMap(IMG_GRAY_KEY)
            }, null, 2);
        }

        function downloadJsonFile(filename, text) {
            try {
                const blob = new w.Blob([text], { type: 'application/json' });
                const url = w.URL.createObjectURL(blob);
                const a = d.createElement('a');
                a.href = url; a.download = filename;
                d.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => w.URL.revokeObjectURL(url), 1000);
                showToast('已导出 ' + filename);
            } catch { showToast('导出失败，可点复制'); }
        }

        function openStudio(tab = 'layout') {
            deskStudioTab = tab;
            studioMask.querySelectorAll('.rei-st-tab').forEach(b => b.classList.toggle('active', b.dataset.stTab === deskStudioTab));
            renderStudioBody();
            studioMask.classList.add('open');
        }

        function renderStudioBody() {
            const body = studioMask.querySelector('[data-st-body]');
            if (!body) return;
            const holder = d.getElementById('top-settings-holder');
            const cfg = readDeskCfg();
            const drawers = holder ? getAllDrawers(holder) : [];
            const customNames = readJsonMap(EXT_TILE_NAMES_KEY);
            const labelOf = did => {
                if (did in customNames && customNames[did]) return customNames[did];
                const dr = drawers.find(x => (x.dataset.reiSlotKey || x.id) === did);
                return dr?.dataset.reiDefName || EXT_LABEL_MAP[did] || did;
            };
            const tabH = cfg.tabNames?.home || 'HOME';
            const tabE = cfg.tabNames?.ext || 'PAGES';

            if (deskStudioTab === 'layout') {
                const sec = cfg.sections || {};
                const secRow = (k, label) => `
                    <div class="rei-st-row">
                        <span>${label}</span>
                        <input type="checkbox" data-st-sec="${k}" ${sec[k] !== false ? 'checked' : ''} style="width:18px;height:18px;accent-color:#111;">
                    </div>`;
                body.innerHTML = `
                    <div class="rei-st-card">
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="rei-st-btn" style="flex:1;" data-st-act="enter-edit">自由排版</button>
                            <button type="button" class="rei-st-btn ghost" style="flex:1;" data-st-act="swap-deco">更换封面</button>
                        </div>
                    </div>
                    <div class="rei-st-card">
                        <div class="rei-st-row">
                            <span>头像栏</span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rei-st-btn ${cfg.personaBarMode !== 'expanded' ? '' : 'ghost'} sm" data-st-ava-mode="compact">折叠</button>
                                <button type="button" class="rei-st-btn ${cfg.personaBarMode === 'expanded' ? '' : 'ghost'} sm" data-st-ava-mode="expanded">常驻</button>
                            </div>
                        </div>
                        <div class="rei-st-row">
                            <span>图标描边</span>
                            <div style="display:flex;align-items:center;gap:8px;">
                                <input type="color" data-st-border-col value="${cfg.border.color || '#e4e4e7'}" style="width:24px;height:22px;border:none;background:none;padding:0;cursor:pointer;">
                                <input type="checkbox" data-st-border-on ${cfg.border.enabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:#111;">
                            </div>
                        </div>
                    </div>
                    <div class="rei-st-card">
                        <div class="rei-st-row"><b>模块开关</b></div>
                        ${secRow('trio', '三图墙')}
                        ${secRow('charCard', '角色卡')}
                        ${secRow('quoteCard', '书摘卡')}
                        ${secRow('extBanner', '图签')}
                        ${secRow('musicBar', '音乐条')}
                    </div>
                `;
            } else if (deskStudioTab === 'widget') {
                const homeSet = new Set(cfg.homeKeys || []);
                const widList = cfg.widgets.length
                    ? cfg.widgets.map(wd => {
                        const inHome = homeSet.has('wid:' + wd.id);
                        return `
                        <div class="rei-st-row" style="border-top:1px solid rgba(0,0,0,0.05);padding-top:8px;">
                            <span>${wd.name || wd.text || '图片组件'} <small style="color:#71717a;">${wd.size} · ${inHome ? tabH : tabE}</small></span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rei-st-btn ghost sm" data-st-wid-page="${wd.id}">${inHome ? '移到' + tabE : '移到' + tabH}</button>
                                <button type="button" class="rei-st-btn ghost sm" data-st-wid-del="${wd.id}">删除</button>
                            </div>
                        </div>`;
                    }).join('')
                    : '';
                const fldHtml = cfg.folders.length
                    ? cfg.folders.map(f => `
                        <div class="rei-st-row" style="border-top:1px solid rgba(0,0,0,0.05);padding-top:8px;">
                            <span>${f.name} <small style="color:#71717a;">(${f.items.length})</small></span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rei-st-btn ghost sm" data-st-fld-open="${f.id}">打开</button>
                                <button type="button" class="rei-st-btn ghost sm" data-st-fld-del="${f.id}">解散</button>
                            </div>
                        </div>`).join('')
                    : '';
                const hidHtml = cfg.hidden.length
                    ? cfg.hidden.map(did => `
                        <div class="rei-st-row" style="border-top:1px solid rgba(0,0,0,0.05);padding-top:8px;">
                            <span>${labelOf(did)}</span>
                            <button type="button" class="rei-st-btn ghost sm" data-st-restore="${did}">恢复</button>
                        </div>`).join('')
                    : '';
                body.innerHTML = `
                    <div class="rei-st-card">
                        <div class="rei-st-row"><b>新建小组件</b></div>
                        <div class="rei-st-row">
                            <span style="font-size:12px;">位置</span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rei-st-chip ${sideTab === 'home' ? 'on' : ''}" data-wid-page="home">${tabH}</button>
                                <button type="button" class="rei-st-chip ${sideTab !== 'home' ? 'on' : ''}" data-wid-page="ext">${tabE}</button>
                            </div>
                        </div>
                        <div class="rei-st-row">
                            <span style="font-size:12px;">尺寸</span>
                            <div style="display:flex;gap:6px;">
                                <button type="button" class="rei-st-chip on" data-wid-sz="2x2">2×2</button>
                                <button type="button" class="rei-st-chip" data-wid-sz="1x1">1×1</button>
                            </div>
                        </div>
                        <input type="text" class="rei-st-inp" data-wid-name placeholder="名称（选填）">
                        <input type="text" class="rei-st-inp" data-wid-text placeholder="文案（选填）">
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="rei-st-btn ghost" style="flex:1;" data-st-act="wid-pick-img">${pendingWidImg ? '已选图片' : '选图片'}</button>
                            <button type="button" class="rei-st-btn" style="flex:1;" data-st-act="create-widget">添加</button>
                        </div>
                        ${widList}
                    </div>
                    ${fldHtml ? `<div class="rei-st-card"><div class="rei-st-row"><b>文件夹</b></div>${fldHtml}</div>` : ''}
                    ${hidHtml ? `<div class="rei-st-card"><div class="rei-st-row"><b>已隐藏</b></div>${hidHtml}</div>` : ''}
                `;
            } else if (deskStudioTab === 'io') {
                body.innerHTML = `
                    <div class="rei-st-card">
                        <div class="rei-st-row"><b>导出</b></div>
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="rei-st-btn" style="flex:1;" data-st-act="exp-full">导出配置</button>
                            <button type="button" class="rei-st-btn ghost" style="flex:1;" data-st-act="copy-full">复制 JSON</button>
                        </div>
                        <button type="button" class="rei-st-btn ghost" data-st-act="exp-wid">仅导出小组件</button>
                    </div>
                    <div class="rei-st-card">
                        <div class="rei-st-row"><b>导入</b></div>
                        <button type="button" class="rei-st-btn" data-st-act="imp-file">选择 .json 文件</button>
                        <textarea class="rei-st-inp" data-st-imp-txt rows="3" placeholder="粘贴 JSON..."></textarea>
                        <button type="button" class="rei-st-btn ghost" data-st-act="imp-paste">解析粘贴</button>
                    </div>
                `;
            }
        }

        studioMask.addEventListener('click', e => {
            if (e.target === studioMask || e.target.closest('[data-st-close]')) {
                studioMask.classList.remove('open');
                return;
            }
            const tabBtn = e.target.closest('[data-st-tab]');
            if (tabBtn) {
                deskStudioTab = tabBtn.dataset.stTab;
                studioMask.querySelectorAll('.rei-st-tab').forEach(b => b.classList.toggle('active', b.dataset.stTab === deskStudioTab));
                renderStudioBody();
                return;
            }
            const pickChip = e.target.closest('[data-pick-id]');
            if (pickChip) { pickChip.classList.toggle('on'); return; }
            const pgBtn = e.target.closest('[data-wid-page]');
            if (pgBtn) {
                studioMask.querySelectorAll('[data-wid-page]').forEach(x => x.classList.remove('on'));
                pgBtn.classList.add('on');
                return;
            }
            const widPg = e.target.closest('[data-st-wid-page]')?.dataset.stWidPage;
            if (widPg) {
                const cfg = readDeskCfg();
                const key = 'wid:' + widPg;
                const s = new Set(cfg.homeKeys || []);
                if (s.has(key)) s.delete(key); else s.add(key);
                cfg.homeKeys = [...s];
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast(s.has(key) ? '已移至 ' + (cfg.tabNames?.home || 'HOME') : '已移至 ' + (cfg.tabNames?.ext || 'PAGES'));
                return;
            }
            const szChip = e.target.closest('[data-wid-sz]');
            if (szChip) {
                studioMask.querySelectorAll('[data-wid-sz]').forEach(b => b.classList.toggle('on', b === szChip));
                return;
            }
            const fldOpen = e.target.closest('[data-st-fld-open]')?.dataset.stFldOpen;
            if (fldOpen) { studioMask.classList.remove('open'); openFolderPopup(fldOpen); return; }
            const fldDel = e.target.closest('[data-st-fld-del]')?.dataset.stFldDel;
            if (fldDel) {
                const cfg = readDeskCfg();
                cfg.folders = cfg.folders.filter(f => f.id !== fldDel);
                cfg.order = cfg.order.filter(k => k !== 'fld:' + fldDel);
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast('已解散文件夹');
                return;
            }
            const resId = e.target.closest('[data-st-restore]')?.dataset.stRestore;
            if (resId) {
                const cfg = readDeskCfg();
                cfg.hidden = cfg.hidden.filter(x => x !== resId);
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast('已恢复到桌面');
                return;
            }
            const secMv = e.target.closest('[data-st-secmv]')?.dataset.stSecmv;
            if (secMv) {
                const [grp, key, dirStr] = secMv.split(':');
                const dir = Number(dirStr);
                const cfg = readDeskCfg();
                const arr = [...(cfg.sectionOrder?.[grp] || (grp === 'home' ? ['trio', 'charCard', 'quoteCard'] : ['extBanner', 'grid']))];
                const idx = arr.indexOf(key);
                if (idx >= 0) {
                    const ni = Math.max(0, Math.min(arr.length - 1, idx + dir));
                    if (ni !== idx) {
                        arr.splice(idx, 1);
                        arr.splice(ni, 0, key);
                        cfg.sectionOrder[grp] = arr;
                        writeDeskCfg(cfg);
                        applySectionVisibility();
                        showToast('已调整模块顺序');
                    }
                }
                return;
            }
            const widDel = e.target.closest('[data-st-wid-del]')?.dataset.stWidDel;
            if (widDel) {
                const cfg = readDeskCfg();
                cfg.widgets = cfg.widgets.filter(x => x.id !== widDel);
                cfg.order = cfg.order.filter(k => k !== 'wid:' + widDel);
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast('已删除小组件');
                return;
            }
            const avaMode = e.target.closest('[data-st-ava-mode]')?.dataset.stAvaMode;
            if (avaMode) {
                const cfg = readDeskCfg();
                cfg.personaBarMode = avaMode === 'expanded' ? 'expanded' : 'compact';
                writeDeskCfg(cfg);
                applySectionVisibility();
                renderStudioBody();
                showToast(cfg.personaBarMode === 'expanded' ? '已切换为常驻大头像' : '已切换为折叠小头像');
                return;
            }
            const act = e.target.closest('[data-st-act]')?.dataset.stAct;
            if (!act) return;
            if (act === 'enter-edit') {
                studioMask.classList.remove('open');
                extEditMode = true;
                const hint = d.querySelector('#top-settings-holder .rei-ext-bar-hint');
                if (hint) hint.textContent = 'Setting · 拖动换位 / 点击编辑';
                syncSidebarLabels();
                return;
            }
            if (act === 'swap-deco') {
                studioMask.classList.remove('open');
                openImgPicker({ kind: 'extDeco', slotKey: 'deco', deskKey: 'deco', defaultName: '' });
                return;
            }
            if (act === 'create-folder') {
                const picked = [...studioMask.querySelectorAll('[data-pick-id].on')].map(el => el.dataset.pickId);
                if (!picked.length) return showToast('请先点选要收进来的图标');
                const fname = (studioMask.querySelector('[data-st-fld-name]')?.value || '').trim() || '收纳';
                const cfg = readDeskCfg();
                const fid = 'f_' + Date.now().toString(36);
                cfg.folders.push({ id: fid, name: fname, items: picked });
                cfg.order.push('fld:' + fid);
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast('已创建文件夹：' + fname);
                return;
            }
            if (act === 'wid-pick-img') { widImgInput.click(); return; }
            if (act === 'create-widget') {
                const sz = studioMask.querySelector('[data-wid-sz].on')?.dataset.widSz || '2x2';
                const name = (studioMask.querySelector('[data-wid-name]')?.value || '').trim();
                const text = (studioMask.querySelector('[data-wid-text]')?.value || '').trim();
                if (!pendingWidImg && !text) return showToast('请先选图片或填一点文字');
                const cfg = readDeskCfg();
                const wid = 'w_' + Date.now().toString(36);
                const targetPage = studioMask.querySelector('[data-wid-page].on')?.dataset.widPage || 'ext';
                cfg.widgets.push({ id: wid, name, size: sz, img: pendingWidImg, text });
                cfg.sizes['wid:' + wid] = sz;
                cfg.order.push('wid:' + wid);
                if (targetPage === 'home') {
                    cfg.homeKeys = Array.from(new Set([...(cfg.homeKeys || []), 'wid:' + wid]));
                }
                pendingWidImg = '';
                writeDeskCfg(cfg); syncSidebarLabels(); renderStudioBody();
                showToast('已添加到桌面');
                return;
            }
            if (act === 'exp-full') { downloadJsonFile('rei-desktop.json', buildExportPayload(false)); return; }
            if (act === 'exp-wid') { downloadJsonFile('rei-widgets.json', buildExportPayload(true)); return; }
            if (act === 'copy-full') {
                const txt = buildExportPayload(false);
                if (w.navigator?.clipboard?.writeText) w.navigator.clipboard.writeText(txt).then(() => showToast('已复制 JSON')).catch(() => showToast('复制失败'));
                else showToast('请使用导出文件');
                return;
            }
            if (act === 'imp-file') { jsonFileInput.click(); return; }
            if (act === 'reset-bio') {
                try { w.localStorage.removeItem(BIO_STORAGE_KEY); } catch {}
                const bioEl = d.querySelector('#top-settings-holder .rei-user-bio');
                if (bioEl) bioEl.textContent = DEFAULT_BIO_TEXT;
                showToast('已恢复默认英文签名');
                return;
            }
            if (act === 'imp-paste') {
                const txt = (studioMask.querySelector('[data-st-imp-txt]')?.value || '').trim();
                if (!txt) return showToast('请先粘贴 JSON 内容');
                importDesktopJsonText(txt);
            }
        });

        studioMask.addEventListener('change', e => {
            if (e.target.matches('[data-st-border-on]')) {
                const cfg = readDeskCfg();
                cfg.border.enabled = !!e.target.checked;
                writeDeskCfg(cfg);
                applySectionVisibility();
                return;
            }
            if (e.target.matches('[data-st-border-col]')) {
                const cfg = readDeskCfg();
                cfg.border.color = e.target.value || '#e4e4e7';
                writeDeskCfg(cfg);
                applySectionVisibility();
                const sp = e.target.nextElementSibling;
                if (sp) sp.textContent = cfg.border.color;
                return;
            }
            if (e.target.matches('[data-st-sec]')) {
                const k = e.target.dataset.stSec;
                const cfg = readDeskCfg();
                cfg.sections[k] = !!e.target.checked;
                writeDeskCfg(cfg);
                applySectionVisibility();
            }
        });

        
        
        function bindHomeSectionDrag(homeBox, holder) {
            if (!homeBox || homeBox.dataset.homeDragBound === '1') return;
            homeBox.dataset.homeDragBound = '1';
            let hDrag = null;
            let suppressUntil = 0;

            const startHDrag = (st, cy) => {
                if (st.dragging) return;
                st.dragging = true;
                st.el.classList.add('rei-drag-src');
                const rect = st.el.getBoundingClientRect();
                const gh = d.createElement('div');
                gh.id = 'rei-drag-ghost';
                gh.style.width = rect.width + 'px';
                gh.style.height = Math.min(rect.height, 140) + 'px';
                gh.style.overflow = 'hidden';
                gh.style.transform = `translate3d(${Math.round(rect.left)}px, ${Math.round(cy - Math.min(rect.height, 140) / 2)}px, 0) scale(1.03)`;
                gh.appendChild(st.el.cloneNode(true));
                d.body.appendChild(gh);
                st.ghost = gh;
                st.rectLeft = rect.left;
                st.gh = Math.min(rect.height, 140);
                try { homeBox.setPointerCapture(st.pid); } catch {}
            };

            homeBox.addEventListener('pointerdown', ev => {
                if (ev.target.closest('[data-desk-key]')) return;
                const sec = ev.target.closest('[data-home-sec]');
                if (!sec || sec.parentElement !== homeBox) return;
                const st = { key: sec.dataset.homeSec, el: sec, x0: ev.clientX, y0: ev.clientY, dragging: false, ghost: null, overKey: null, pid: ev.pointerId, lpTimer: 0 };
                if (!extEditMode) {
                    st.lpTimer = setTimeout(() => {
                        if (hDrag !== st) return;
                        extEditMode = true;
                        suppressUntil = Date.now() + 360;
                        holder.classList.add('rei-is-editing');
                        holder.querySelectorAll('.rei-ext-grid').forEach(g => g.classList.add('is-editing'));
                        startHDrag(st, st.y0);
                    }, 420);
                }
                hDrag = st;
            });

            homeBox.addEventListener('pointermove', ev => {
                if (!hDrag) return;
                const dx = ev.clientX - hDrag.x0, dy = ev.clientY - hDrag.y0;
                if (!extEditMode) {
                    if (Math.hypot(dx, dy) > 9) { clearTimeout(hDrag.lpTimer); hDrag = null; }
                    return;
                }
                if (!hDrag.dragging && Math.hypot(dx, dy) > 8) {
                    clearTimeout(hDrag.lpTimer);
                    startHDrag(hDrag, ev.clientY);
                }
                if (hDrag.dragging && hDrag.ghost) {
                    ev.preventDefault();
                    hDrag.ghost.style.transform = `translate3d(${Math.round(hDrag.rectLeft)}px, ${Math.round(ev.clientY - hDrag.gh / 2)}px, 0) scale(1.03)`;
                    const hits = d.elementsFromPoint(ev.clientX, ev.clientY);
                    let overEl = null;
                    for (const h of hits) {
                        const cand = h.closest?.('[data-home-sec]');
                        if (cand && cand.parentElement === homeBox && cand.dataset.homeSec !== hDrag.key) { overEl = cand; break; }
                    }
                    homeBox.querySelectorAll('.rei-drag-over').forEach(x => x.classList.remove('rei-drag-over'));
                    if (overEl) { overEl.classList.add('rei-drag-over'); hDrag.overKey = overEl.dataset.homeSec; }
                    else hDrag.overKey = null;
                }
            }, { passive: false });

            const endHDrag = () => {
                if (!hDrag) return;
                const st = hDrag;
                clearTimeout(st.lpTimer);
                hDrag = null;
                st.el.classList.remove('rei-drag-src');
                homeBox.querySelectorAll('.rei-drag-over').forEach(x => x.classList.remove('rei-drag-over'));
                st.ghost?.remove();
                if (st.dragging) {
                    suppressUntil = Date.now() + 260;
                    if (st.overKey && st.overKey !== st.key) {
                        const cfg = readDeskCfg();
                        const arr = [...(cfg.sectionOrder?.home || ['trio', 'charCard', 'quoteCard', 'homeGrid'])];
                        const i1 = arr.indexOf(st.key), i2 = arr.indexOf(st.overKey);
                        if (i1 >= 0 && i2 >= 0) {
                            arr.splice(i1, 1);
                            arr.splice(i2, 0, st.key);
                            cfg.sectionOrder.home = arr;
                            writeDeskCfg(cfg);
                            applySectionVisibility();
                        }
                    }
                }
            };
            homeBox.addEventListener('pointerup', endHDrag);
            homeBox.addEventListener('pointercancel', endHDrag);
            homeBox.addEventListener('click', ev => {
                if (Date.now() < suppressUntil) { ev.preventDefault(); ev.stopPropagation(); }
            }, true);
        }

        function bindDesktopInteractions(extGrid, holder) {
            if (extGrid.dataset.deskBound === '1') return;
            extGrid.dataset.deskBound = '1';

            let dragState = null;
            let suppressClickUntil = 0;

            const startDragVisual = (st, cx, cy) => {
                if (st.dragging) return;
                st.dragging = true;
                st.el.classList.add('rei-drag-src');
                const box = st.el.querySelector('.rei-ext-tile-box');
                const rect = (box || st.el).getBoundingClientRect();
                const gh = d.createElement('div');
                gh.id = 'rei-drag-ghost';
                gh.style.width = rect.width + 'px';
                gh.style.height = rect.height + 'px';
                gh.style.transform = `translate3d(${Math.round(cx - rect.width / 2)}px, ${Math.round(cy - rect.height / 2)}px, 0) scale(1.06)`;
                gh.appendChild((box || st.el).cloneNode(true));
                d.body.appendChild(gh);
                st.ghost = gh;
                st.gw = rect.width;
                st.gh = rect.height;
                try { extGrid.setPointerCapture(st.pid); } catch {}
            };

            extGrid.addEventListener('pointerdown', ev => {
                if (ev.target.closest('[data-deco-swap]')) return;
                const item = ev.target.closest('[data-desk-key]');
                if (!item || item.parentElement !== extGrid) return;
                const st = {
                    key: item.dataset.deskKey,
                    el: item,
                    x0: ev.clientX,
                    y0: ev.clientY,
                    dragging: false,
                    ghost: null,
                    gw: 64,
                    gh: 64,
                    overKey: null,
                    mergeTarget: false,
                    pid: ev.pointerId,
                    lpTimer: 0
                };
                if (!extEditMode) {
                    st.lpTimer = setTimeout(() => {
                        if (dragState !== st) return;
                        extEditMode = true;
                        suppressClickUntil = Date.now() + 360;
                        holder.classList.add('rei-is-editing');
                        holder.querySelectorAll('.rei-ext-grid').forEach(g => g.classList.add('is-editing'));
                        const hint = holder.querySelector('.rei-ext-bar-hint');
                        if (hint) hint.textContent = '拖动换位 / 叠放建文件夹';
                        startDragVisual(st, st.x0, st.y0);
                    }, 420);
                }
                dragState = st;
            });

            extGrid.addEventListener('pointermove', ev => {
                if (!dragState) return;
                const dx = ev.clientX - dragState.x0, dy = ev.clientY - dragState.y0;
                if (!extEditMode) {
                    if (Math.hypot(dx, dy) > 9) { clearTimeout(dragState.lpTimer); dragState = null; }
                    return;
                }
                if (!dragState.dragging && Math.hypot(dx, dy) > 8) {
                    clearTimeout(dragState.lpTimer);
                    startDragVisual(dragState, ev.clientX, ev.clientY);
                }
                if (dragState.dragging && dragState.ghost) {
                    ev.preventDefault();
                    dragState.ghost.style.transform = `translate3d(${Math.round(ev.clientX - dragState.gw / 2)}px, ${Math.round(ev.clientY - dragState.gh / 2)}px, 0) scale(1.06)`;
                    const hits = d.elementsFromPoint(ev.clientX, ev.clientY);
                    let overEl = null;
                    for (const h of hits) {
                        const cand = h.closest?.('[data-desk-key]');
                        if (cand && cand.parentElement === extGrid && cand.dataset.deskKey !== dragState.key) { overEl = cand; break; }
                    }
                    extGrid.querySelectorAll('.rei-drag-over, .rei-drag-merge').forEach(x => x.classList.remove('rei-drag-over', 'rei-drag-merge'));
                    if (overEl) {
                        const targetKey = overEl.dataset.deskKey;
                        const canMerge = dragState.key.startsWith('dr:') && (targetKey.startsWith('dr:') || targetKey.startsWith('fld:'));
                        let isCenter = false;
                        if (canMerge) {
                            const r = (overEl.querySelector('.rei-ext-tile-box') || overEl).getBoundingClientRect();
                            const cx = (ev.clientX - r.left) / Math.max(1, r.width);
                            const cy = (ev.clientY - r.top) / Math.max(1, r.height);
                            isCenter = cx > 0.22 && cx < 0.78 && cy > 0.22 && cy < 0.78;
                        }
                        overEl.classList.add(isCenter ? 'rei-drag-merge' : 'rei-drag-over');
                        dragState.overKey = targetKey;
                        dragState.mergeTarget = isCenter;
                    } else {
                        dragState.overKey = null;
                        dragState.mergeTarget = false;
                    }
                }
            }, { passive: false });

            const finishDrag = () => {
                if (!dragState) return;
                const st = dragState;
                clearTimeout(st.lpTimer);
                dragState = null;
                st.el.classList.remove('rei-drag-src');
                extGrid.querySelectorAll('.rei-drag-over, .rei-drag-merge').forEach(x => x.classList.remove('rei-drag-over', 'rei-drag-merge'));
                st.ghost?.remove();
                if (st.dragging) {
                    suppressClickUntil = Date.now() + 260;
                    if (st.overKey) {
                        if (st.mergeTarget) mergeDeskItemsIntoFolder(st.key, st.overKey);
                        else swapDeskItems(st.key, st.overKey);
                    }
                }
            };
            extGrid.addEventListener('pointerup', finishDrag);
            extGrid.addEventListener('pointercancel', finishDrag);

            extGrid.addEventListener('click', ev => {
                if (Date.now() < suppressClickUntil) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    return;
                }
                if (ev.target.closest('[data-ep-img-pick]')) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    openImgPicker({ kind: 'ext' });
                    return;
                }
                if (ev.target.closest('[data-ep-quote]')) {
                    if (extEditMode) return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    const curQ = (w.localStorage.getItem(EXT_CUSTOM_QUOTE_KEY) || '').trim();
                    const nextQ = w.prompt('编辑图签语录（留空恢复默认）：', curQ);
                    if (nextQ !== null) {
                        const v = nextQ.trim();
                        if (v) w.localStorage.setItem(EXT_CUSTOM_QUOTE_KEY, v);
                        else w.localStorage.removeItem(EXT_CUSTOM_QUOTE_KEY);
                        const shEl = holder.querySelector('.rei-side-shell');
                        if (shEl) renderExtPromoCard(shEl);
                    }
                    return;
                }
                if (ev.target.closest('[data-ep-note]')) {
                    if (extEditMode) return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    const curN = (w.localStorage.getItem(EXT_NOTE_KEY) || '').trim();
                    const nextN = w.prompt('编辑图签小字（留空恢复默认）：', curN);
                    if (nextN !== null) {
                        const v = nextN.trim();
                        if (v) w.localStorage.setItem(EXT_NOTE_KEY, v);
                        else w.localStorage.removeItem(EXT_NOTE_KEY);
                        const shEl = holder.querySelector('.rei-side-shell');
                        if (shEl) renderExtPromoCard(shEl);
                    }
                    return;
                }
                if (ev.target.closest('[data-deco-swap]')) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    openImgPicker({ kind: 'extDeco', slotKey: 'deco', deskKey: 'deco', defaultName: '' });
                    return;
                }
                const deco = ev.target.closest('.rei-ext-deco');
                if (deco) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    if (extEditMode) {
                        extEditMode = false;
                        const hint = holder.querySelector('.rei-ext-bar-hint');
                        if (hint) hint.textContent = 'Setting';
                        syncSidebarLabels();
                    } else {
                        openStudio('layout');
                    }
                    return;
                }
                const fld = ev.target.closest('.rei-ext-folder');
                if (fld) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    const fid = fld.dataset.folderId;
                    if (extEditMode) openImgPicker({ kind: 'extFolder', slotKey: fid, deskKey: 'fld:' + fid, defaultName: '' });
                    else openFolderPopup(fid);
                    return;
                }
                const wid = ev.target.closest('.rei-ext-widget');
                if (wid) {
                    const widId = wid.dataset.widgetId;
                    if (extEditMode) {
                        ev.preventDefault();
                        ev.stopPropagation();
                        openImgPicker({ kind: 'extWidget', slotKey: widId, deskKey: 'wid:' + widId, defaultName: '' });
                        return;
                    }
                    const wd = (readDeskCfg().widgets || []).find(x => x.id === widId);
                    if (wd?.type === 'checklist' || wd?.html) return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    if (wd?.url) { w.open(wd.url, '_blank'); return; }
                    if (wd?.action) {
                        const t = d.querySelector(wd.action);
                        if (t) { t.click(); return; }
                    }
                    openImgPicker({ kind: 'extWidget', slotKey: widId, deskKey: 'wid:' + widId, defaultName: '' });
                    return;
                }
                if (!extEditMode) return;
                const dr = ev.target.closest('.drawer');
                if (!dr || !ev.target.closest('.drawer-toggle')) return;
                ev.preventDefault();
                ev.stopPropagation();
                const slotKey = dr.dataset.reiSlotKey || dr.id || '';
                const defName = dr.dataset.reiDefName || '';
                openImgPicker({ kind: 'extTile', slotKey, deskKey: 'dr:' + slotKey, defaultName: defName });
            }, true);
        }

        function syncSidebarLabels() {
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            const vault = ensureVault(holder);
            let extGrid = holder.querySelector('.rei-ext-grid:not(.rei-home-grid)');
            if (!extGrid) {
                extGrid = d.createElement('div');
                extGrid.className = 'rei-ext-grid';
                holder.appendChild(extGrid);
            }
            const homeBox = holder.querySelector('.rei-side-home-box');
            let homeGrid = homeBox?.querySelector('.rei-home-grid') || null;
            if (homeBox && !homeGrid) {
                homeGrid = d.createElement('div');
                homeGrid.className = 'rei-ext-grid rei-home-grid is-empty';
                homeBox.appendChild(homeGrid);
            }
            bindDesktopInteractions(extGrid, holder);
            if (homeGrid) bindDesktopInteractions(homeGrid, holder);
            holder.classList.toggle('rei-is-editing', extEditMode);
            extGrid.classList.toggle('is-editing', extEditMode);
            if (homeGrid) homeGrid.classList.toggle('is-editing', extEditMode);
            applySectionVisibility();

            const cfg = readDeskCfg();
            const customImgs = readJsonMap(EXT_TILE_IMGS_KEY);
            const customNames = readJsonMap(EXT_TILE_NAMES_KEY);
            const bannerEl = holder.querySelector('#rei-ext-promo');
            const drawers = getAllDrawers(holder);
            const hiddenSet = new Set(cfg.hidden || []);
            const folderItemSet = new Set((cfg.folders || []).flatMap(f => f.items || []));
            const nodeMap = new Map();
            const defaultOrder = [];

            drawers.forEach((dr, idx) => {
                const toggle = dr.querySelector(':scope > .drawer-toggle');
                if (!toggle) return;
                const icon = toggle.querySelector('.drawer-icon');
                const id = dr.id || toggle.id || `slot_${idx}`;
                const defLabel = EXT_LABEL_MAP[id] || (icon?.getAttribute('title') || toggle.getAttribute('title') || '设置').slice(0, 4);
                dr.dataset.reiSlotKey = id;
                dr.dataset.reiDefName = defLabel;
                dr.dataset.deskKey = 'dr:' + id;
                dr.dataset.deskSize = getTileSize(cfg, 'dr:' + id);

                let box = toggle.querySelector(':scope > .rei-ext-tile-box');
                if (!box) {
                    box = d.createElement('span');
                    box.className = 'rei-ext-tile-box';
                    const img = d.createElement('img');
                    img.className = 'rei-ext-tile-img';
                    img.alt = '';
                    box.appendChild(img);
                    toggle.prepend(box);
                }
                if (icon && icon.parentElement !== box) box.appendChild(icon);

                const tileImg = box.querySelector('.rei-ext-tile-img');
                const customUrl = (id in customImgs && customImgs[id]) ? customImgs[id] : getDefaultTileImg(id, idx);
                if (tileImg) {
                    if (customUrl) {
                        if (tileImg.src !== customUrl) tileImg.src = customUrl;
                        tileImg.classList.toggle('rei-is-gray', isGrayOn(`extTile_${id}`, false));
                        box.classList.add('has-img');
                    } else {
                        tileImg.removeAttribute('src');
                        box.classList.remove('has-img');
                    }
                }

                let lb = toggle.querySelector(':scope > .rei-ext-short-lb');
                if (!lb) {
                    lb = d.createElement('span');
                    lb.className = 'rei-ext-short-lb';
                    toggle.appendChild(lb);
                }
                const displayName = (id in customNames) ? customNames[id] : defLabel;
                lb.textContent = displayName;

                if (hiddenSet.has(id) || folderItemSet.has(id)) {
                    if (dr.parentElement !== vault) vault.appendChild(dr);
                } else {
                    nodeMap.set('dr:' + id, dr);
                    defaultOrder.push('dr:' + id);
                }
            });

            
            extGrid.querySelectorAll(':scope > .rei-ext-folder, :scope > .rei-ext-widget').forEach(el => el.remove());
            homeGrid?.querySelectorAll(':scope > .rei-ext-folder, :scope > .rei-ext-widget').forEach(el => el.remove());

            (cfg.folders || []).forEach(fld => {
                if (!fld.items?.length) return;
                const el = d.createElement('div');
                el.className = 'rei-ext-folder';
                el.dataset.folderId = fld.id;
                el.dataset.deskKey = 'fld:' + fld.id;
                el.dataset.deskSize = '1x1';
                const miniCells = fld.items.slice(0, 4).map(did => {
                    const u = (did in customImgs && customImgs[did]) ? customImgs[did] : getDefaultTileImg(did);
                    if (u) return `<span class="rei-fld-mini-cell"><img src="${u}" alt=""></span>`;
                    return `<span class="rei-fld-mini-cell">${(EXT_LABEL_MAP[did] || '·').slice(0, 1)}</span>`;
                }).join('');
                el.innerHTML = `
                    <button type="button" class="rei-ext-tile-btn">
                        <span class="rei-ext-tile-box"><span class="rei-fld-mini">${miniCells}</span></span>
                        <span class="rei-ext-short-lb">${fld.name || '收纳'}</span>
                    </button>
                `;
                nodeMap.set('fld:' + fld.id, el);
                defaultOrder.push('fld:' + fld.id);
            });

            const resolveWidVars = str => {
                const now = new Date();
                const pad = n => String(n).padStart(2, '0');
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const ctx = getCtx?.() || {};
                const chName = ctx.characters?.[ctx.characterId]?.name || '';
                const uName = ctx.name1 || '';
                return String(str || '')
                    .replace(/\{\{time\}\}/g, `${pad(now.getHours())}:${pad(now.getMinutes())}`)
                    .replace(/\{\{date\}\}/g, `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`)
                    .replace(/\{\{weekday\}\}/g, days[now.getDay()])
                    .replace(/\{\{char\}\}/g, chName)
                    .replace(/\{\{user\}\}/g, uName);
            };
            (cfg.widgets || []).forEach(wd => {
                const el = d.createElement('div');
                el.className = 'rei-ext-widget';
                el.dataset.widgetId = wd.id;
                el.dataset.deskKey = 'wid:' + wd.id;
                const validSizes = new Set(['1x1', '2x1', '2x2', '4x1', '4x2', '4x3']);
                const rawSz = cfg.sizes?.['wid:' + wd.id] || wd.size || '2x2';
                el.dataset.deskSize = validSizes.has(rawSz) ? rawSz : '2x2';
                const hasImg = !!wd.img;
                const grayCls = isGrayOn(`extTile_${wd.id}`, false) ? ' rei-is-gray' : '';
                el.innerHTML = `
                    <div class="rei-ext-tile-btn" role="button" tabindex="0">
                        <span class="rei-ext-tile-box${hasImg ? ' has-img' : ''}">
                            ${hasImg ? `<img class="rei-ext-tile-img${grayCls}" src="${wd.img}" alt="">` : ''}
                        </span>
                        <span class="rei-ext-short-lb"></span>
                    </div>
                `;
                const box = el.querySelector('.rei-ext-tile-box');
                if (wd.bg) box.style.setProperty('background', wd.bg, 'important');
                if (wd.color) box.style.setProperty('color', wd.color, 'important');
                if (wd.radius !== undefined && wd.radius !== '') box.style.setProperty('border-radius', typeof wd.radius === 'number' ? wd.radius + 'px' : String(wd.radius), 'important');

                if (wd.html) {
                    const wrap = d.createElement('div');
                    wrap.className = 'rei-wid-rich';
                    if (wd.css) {
                        const stEl = d.createElement('style');
                        stEl.textContent = String(wd.css);
                        wrap.appendChild(stEl);
                    }
                    const inner = d.createElement('div');
                    inner.style.width = '100%';
                    inner.innerHTML = resolveWidVars(wd.html);
                    wrap.appendChild(inner);
                    box.appendChild(wrap);
                } else if (wd.type === 'clock') {
                    const now = new Date();
                    const pad = n => String(n).padStart(2, '0');
                    const wrap = d.createElement('div');
                    wrap.className = 'rei-wid-rich';
                    wrap.style.alignItems = 'center';
                    wrap.innerHTML = `<div style="font-size:26px;font-weight:700;letter-spacing:-0.02em;font-variant-numeric:tabular-nums;">${pad(now.getHours())}:${pad(now.getMinutes())}</div><div style="font-size:11px;opacity:0.55;margin-top:3px;">${now.getMonth() + 1}月${now.getDate()}日</div>`;
                    box.appendChild(wrap);
                } else if (wd.type === 'countdown' && wd.targetDate) {
                    const diff = Math.ceil((new Date(wd.targetDate).getTime() - Date.now()) / 86400000);
                    const wrap = d.createElement('div');
                    wrap.className = 'rei-wid-rich';
                    wrap.style.alignItems = 'center';
                    wrap.innerHTML = `<div style="font-size:11px;opacity:0.55;">${wd.text || wd.name || '倒计时'}</div><div style="font-size:24px;font-weight:700;margin-top:2px;">${diff >= 0 ? diff : Math.abs(diff)}<span style="font-size:11px;font-weight:500;margin-left:2px;">天</span></div>`;
                    box.appendChild(wrap);
                } else if (wd.type === 'checklist' && Array.isArray(wd.items)) {
                    const wrap = d.createElement('div');
                    wrap.className = 'rei-wid-rich';
                    wrap.style.justifyContent = 'flex-start';
                    wd.items.slice(0, 6).forEach((it, idx) => {
                        const row = d.createElement('div');
                        const obj = typeof it === 'string' ? { text: it, done: false } : it;
                        row.className = 'rei-wid-chk-row' + (obj.done ? ' done' : '');
                        row.innerHTML = `<span>${obj.done ? '●' : '○'}</span><span></span>`;
                        row.lastElementChild.textContent = obj.text || '';
                        row.addEventListener('click', ev => {
                            if (extEditMode) return;
                            ev.stopPropagation();
                            const cur = readDeskCfg();
                            const tw = cur.widgets.find(x => x.id === wd.id);
                            if (!tw || !Array.isArray(tw.items)) return;
                            const curIt = typeof tw.items[idx] === 'string' ? { text: tw.items[idx], done: false } : tw.items[idx];
                            tw.items[idx] = { text: curIt.text || '', done: !curIt.done };
                            writeDeskCfg(cur);
                            syncSidebarLabels();
                        });
                        wrap.appendChild(row);
                    });
                    box.appendChild(wrap);
                } else if (wd.text) {
                    const sp = d.createElement('span');
                    sp.className = 'rei-wid-text';
                    sp.textContent = resolveWidVars(wd.text);
                    if (wd.color) sp.style.setProperty('color', wd.color, 'important');
                    box.appendChild(sp);
                }

                el.querySelector('.rei-ext-short-lb').textContent = wd.name || '';
                nodeMap.set('wid:' + wd.id, el);
                defaultOrder.push('wid:' + wd.id);
            });

            
            let deco = extGrid.querySelector(':scope > .rei-ext-deco');
            if (!deco) {
                deco = d.createElement('div');
                deco.className = 'rei-ext-deco';
                deco.innerHTML = `
                    <button type="button" class="rei-ext-deco-btn" title="桌面工作台">
                        <span class="rei-ext-tile-box">
                            <img class="rei-ext-tile-img" alt="">
                            <span class="rei-ext-deco-hint">编辑图标</span>
                            <span class="rei-ext-deco-swap" data-deco-swap>换图</span>
                        </span>
                    </button>
                `;
            }
            deco.dataset.deskKey = 'deco';
            deco.dataset.deskSize = getTileSize(cfg, 'deco');
            const decoBox = deco.querySelector('.rei-ext-tile-box');
            const decoImg = deco.querySelector('.rei-ext-tile-img');
            const decoHint = deco.querySelector('.rei-ext-deco-hint');
            const decoUrl = ('deco' in customImgs && customImgs.deco) ? customImgs.deco : (DEFAULT_TILE_IMGS.deco || '');
            if (decoHint) decoHint.textContent = extEditMode ? '完成编辑' : '编辑图标';
            if (decoUrl) {
                if (decoImg.src !== decoUrl) decoImg.src = decoUrl;
                decoImg.classList.toggle('rei-is-gray', isGrayOn('extTile_deco', false));
                decoBox.classList.add('has-img');
            } else {
                decoImg.removeAttribute('src');
                decoBox.classList.remove('has-img');
            }
            nodeMap.set('deco', deco);
            const insertAt = Math.min(7, defaultOrder.length);
            defaultOrder.splice(insertAt, 0, 'deco');
            if (bannerEl && cfg.sections?.extBanner !== false) {
                bannerEl.dataset.deskKey = 'banner';
                bannerEl.dataset.deskSize = '4x3';
                nodeMap.set('banner', bannerEl);
                defaultOrder.unshift('banner');
            } else if (bannerEl) {
                const extBox = holder.querySelector('.rei-side-ext-box');
                if (extBox && bannerEl.parentElement !== extBox) extBox.prepend(bannerEl);
            }

            
            const finalOrder = [];
            (cfg.order || []).forEach(k => { if (nodeMap.has(k) && !finalOrder.includes(k)) finalOrder.push(k); });
            defaultOrder.forEach(k => { if (nodeMap.has(k) && !finalOrder.includes(k)) finalOrder.push(k); });
            const homeKeySet = new Set(cfg.homeKeys || []);
            finalOrder.forEach(k => {
                const node = nodeMap.get(k);
                if (!node) return;
                if (homeGrid && homeKeySet.has(k) && k !== 'deco') homeGrid.appendChild(node);
                else extGrid.appendChild(node);
            });
            if (homeGrid) homeGrid.classList.toggle('is-empty', homeGrid.children.length === 0);
        }

        function syncSidebarMusicState() {
            const sh = d.querySelector('#top-settings-holder .rei-side-shell'); if (!sh) return;
            const st = S.music?.getState?.() || { track: null, playing: false, lyric: '' };
            const t = st.track;
            sh.querySelector('.rei-sm-title').textContent = t ? t.title : 'Music';
            const cleanLrc = st.lyric && !/^(Playing|Music)$/i.test(st.lyric) ? st.lyric : '';
            sh.querySelector('.rei-sm-sub').textContent = cleanLrc || (t ? t.artist : 'Not Playing');
            const bImg = sh.querySelector('.rei-sm-cov img');
            const pic = t?.pic ? t.pic.replace(/^http:\/\//i, 'https://') : DEFAULT_COV;
            if (bImg.dataset.s !== pic) { bImg.dataset.s = pic; bImg.src = pic; }
            sh.querySelector('.rei-sm-play').innerHTML = st.playing ? EXTRA_ICONS.pauseSolid : EXTRA_ICONS.playSolid;
        }

        function renderTrioGrid(sh) {
            const grid = sh.querySelector('#rei-trio-grid'); if (!grid) return;
            const imgs = getTrioImgs();
            grid.replaceChildren();
            imgs.forEach((src, idx) => {
                const btn = d.createElement('button');
                btn.type = 'button';
                btn.className = 'rei-trio-item';
                const im = d.createElement('img');
                im.src = src;
                im.alt = '';
                im.classList.toggle('rei-is-gray', isGrayOn(`trio_${idx}`, false));
                im.onerror = () => { im.src = DEFAULT_TRIO_IMGS[idx]; };
                btn.appendChild(im);
                btn.addEventListener('click', () => openImgPicker({ kind: 'trio', index: idx }));
                grid.appendChild(btn);
            });
        }

        function renderExtPromoCard(sh) {
            const card = sh.querySelector('#rei-ext-promo'); if (!card) return;
            const customExt = w.localStorage.getItem(EXT_IMG_KEY) || '';
            const img = card.querySelector('[data-ep-img]');
            img.src = customExt || DEFAULT_EXT_BANNER;
            img.classList.toggle('rei-is-gray', isGrayOn('ext', true));
            img.onerror = () => { img.src = DEFAULT_EXT_BANNER; };

            card.querySelector('[data-ep-quote]').textContent = EXT_QUOTE_TEXT;

            const note = w.localStorage.getItem(EXT_NOTE_KEY) || '';
            const noteRow = card.querySelector('[data-ep-note-row]');
            const noteTxt = card.querySelector('[data-ep-note-txt]');
            if (noteRow && noteTxt) {
                noteRow.classList.toggle('has-note', !!note);
                noteTxt.textContent = note;
            }

            const { candidates } = getUserInfo();
            const cAva = card.querySelector('[data-ep-c-ava]');
            if (cAva) applyImgWithFallbacks(cAva, candidates);
        }

        
        function extractCharFields(ch) {
            if (!ch) return [];
            const raw = [
                ch.description, ch.data?.description,
                ch.personality, ch.data?.personality,
                ch.scenario, ch.data?.scenario
            ].filter(Boolean).join('\n');
            if (!raw) return [];

            const pick = keys => {
                for (const k of keys) {
                    const re = new RegExp(`(?:^|[\\n\\r,;]|\\s+|\\*\\*?)${k}\\s*[:：]\\s*([^\\n\\r,;]+)`, 'i');
                    const m = raw.match(re);
                    if (m && m[1]) {
                        let v = m[1].replace(/[`*"']/g, '').trim();
                        v = v.split(/\s+(?:Chinese\s+name|char_name|english_name|age|birthday|birth|gender|sex|height|weight|identity|role|occupation|job|status|年龄|出生|生日|性别|身高|体重|身份|职业|定位)\s*[:：]/i)[0].trim();
                        if (v && !/^[\[\{]/.test(v) && v.length <= 24) return v;
                    }
                }
                return '';
            };

            const rows = [];
            const birthday = pick(['birthday', 'birth', 'dob', '生日', '出生日期']);
            const age = pick(['age', '年龄']);
            const identity = pick(['identity', 'occupation', 'role', 'job', 'position', '身份', '职业', '定位']);
            const height = pick(['height', '身高']);
            const gender = pick(['gender', 'sex', '性别']);

            if (birthday) rows.push(`生日：${birthday}`);
            if (age) rows.push(`年龄：${age}`);
            if (identity) rows.push(`身份：${identity}`);
            if (rows.length < 3 && height) rows.push(`身高：${height}`);
            if (rows.length < 3 && gender) rows.push(`性别：${gender}`);
            return rows.slice(0, 3);
        }

        function getActiveChatTarget() {
            const ctx = getCtx();
            const chars = Array.isArray(ctx?.characters) ? ctx.characters : [];
            const curCh = ctx?.characters?.[ctx.characterId];
            if (curCh?.avatar && curCh.avatar !== 'none') {
                return {
                    avatar: curCh.avatar,
                    name: curCh.name || curCh.data?.name || ctx?.name2 || 'Character',
                    fields: extractCharFields(curCh),
                    file: asChatId(ctx?.chatId),
                    time: parseStamp(curCh.date_last_chat) || Date.now()
                };
            }
            if (recentChats.length) {
                const rc = recentChats[0];
                const ch = chars.find(x => x?.avatar === rc.avatar);
                return { ...rc, fields: extractCharFields(ch) };
            }
            const fallback = chars
                .filter(x => x?.avatar && x.avatar !== 'none')
                .sort((a, b) => parseStamp(b.date_last_chat) - parseStamp(a.date_last_chat))[0];
            if (!fallback) return null;
            return {
                avatar: fallback.avatar,
                name: fallback.name || fallback.data?.name || 'Character',
                fields: extractCharFields(fallback),
                file: '',
                time: parseStamp(fallback.date_last_chat) || Date.now()
            };
        }

        function renderActiveChatCard() {
            const sh = d.querySelector('#top-settings-holder .rei-side-shell'); if (!sh) return;
            const card = sh.querySelector('#rei-active-chat-card'); if (!card) return;
            const item = getActiveChatTarget();
            const avaImg = card.querySelector('[data-id-img]');
            const avaInit = card.querySelector('[data-id-init]');
            const nameEl = card.querySelector('[data-id-name]');
            const dtEl = card.querySelector('[data-id-date]');
            const fieldsEl = card.querySelector('[data-id-fields]');

            if (!item) {
                nameEl.textContent = '暂无聊天';
                dtEl.textContent = fmtLockDate(Date.now());
                fieldsEl.style.display = 'none';
                avaInit.textContent = '?';
                avaInit.style.display = '';
                avaImg.classList.remove('is-loaded');
                return;
            }

            nameEl.textContent = item.name;
            dtEl.textContent = fmtLockDate(item.time);
            fieldsEl.replaceChildren();
            const ctx = getCtx();
            const curCh = ctx?.characters?.[ctx?.characterId];
            const isCurActive = !!(curCh && curCh.avatar === item.avatar && Array.isArray(ctx?.chat));
            let msgCount = 0;
            let startMs = 0;
            if (isCurActive) {
                const chatArr = ctx.chat.filter(m => m && !m.is_system);
                msgCount = chatArr.length || ctx.chat.length;
                const firstMsg = chatArr[0] || ctx.chat[0];
                startMs = parseStamp(firstMsg?.send_date || curCh?.date_added || curCh?.create_date) || item.time || Date.now();
            } else {
                const chObj = (Array.isArray(ctx?.characters) ? ctx.characters : []).find(x => x?.avatar === item.avatar);
                msgCount = Number(item.mesCount || chObj?.chat_size || chObj?.data?.extensions?.chat_count || 0);
                startMs = parseStamp(chObj?.date_added || chObj?.create_date || item.firstTime || item.time) || Date.now();
            }
            const days = Math.max(1, Math.ceil((Date.now() - startMs) / 86400000));
            const startLabel = fmtLockDate(startMs);
            const statsParts = [`${startLabel} 开始`, `共 ${days} 天`];
            if (msgCount > 0) statsParts.push(`${msgCount} 条`);

            fieldsEl.style.display = '';
            if (item.fields && item.fields.length) {
                item.fields.forEach(line => {
                    const row = d.createElement('div');
                    row.className = 'rei-id-row';
                    row.textContent = line;
                    fieldsEl.appendChild(row);
                });
            } else {
                const statRow = d.createElement('div');
                statRow.className = 'rei-id-row';
                statRow.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:5px;color:#71717a;font-size:11.5px;letter-spacing:0.01em;';
                statsParts.forEach((part, idx) => {
                    if (idx > 0) {
                        const dot = d.createElement('span');
                        dot.textContent = '·';
                        dot.style.cssText = 'color:#d4d4d8;font-weight:700;';
                        statRow.appendChild(dot);
                    }
                    const sp = d.createElement('span');
                    sp.textContent = part;
                    statRow.appendChild(sp);
                });
                fieldsEl.appendChild(statRow);
            }

            avaInit.textContent = (item.name || '?').slice(0, 1);
            const enc = encodeURIComponent(item.avatar);
            applyImgWithFallbacks(
                avaImg,
                [`characters/${enc}`, `/characters/${enc}`, `thumbnail?type=avatar&file=${enc}`],
                () => { avaInit.style.display = 'none'; },
                () => { avaInit.style.display = ''; }
            );
        }

        function getLatestBook() {
            const active = S.txt?.activeBook?.();
            if (active) return { active: true, book: active };
            const books = S.txt?.books?.() || [];
            if (!books.length) return { active: false, book: null };
            const sorted = [...books].sort((a, b) => (b.lastReadAt || b.updatedAt || 0) - (a.lastReadAt || a.updatedAt || 0));
            return { active: false, book: sorted[0] };
        }

        function renderQuoteBookCard() {
            const sh = d.querySelector('#top-settings-holder .rei-side-shell'); if (!sh) return;
            const card = sh.querySelector('#rei-quote-card'); if (!card) return;

            let quotes = [];
            try { const qv = JSON.parse(w.localStorage.getItem('rei.quotes.book') || '[]'); if (Array.isArray(qv)) quotes = qv; } catch {}
            const books = S.txt?.books?.() || [];
            const { book: latestBook } = getLatestBook();

            let quoteText = '', targetBook = latestBook, title = '', sub = '';
            if (quotes.length) {
                const q = quotes[0];
                quoteText = q.text || '';
                const matched = books.find(b => b.id === q.bookId) || latestBook;
                targetBook = matched;
                title = cleanTxtTitle(matched?.title || q.bookTitle || 'Quote');
                if (matched) {
                    const tot = Math.max(1, matched.chapters?.length || 1), cur = (matched.curChapter || 0) + 1;
                    sub = `${Math.min(100, Math.round((cur / tot) * 100))}% · ${cur} / ${tot}`;
                } else {
                    sub = 'Quotes';
                }
            } else if (latestBook) {
                const ch = latestBook.chapters?.[latestBook.curChapter || 0] || latestBook.chapters?.[0];
                const rawLines = String(ch?.text || '').split(/\n+/).map(s => s.trim()).filter(s => s.length >= 12);
                quoteText = rawLines[0] || String(ch?.text || '').trim().slice(0, 120) || '…';
                title = cleanTxtTitle(latestBook.title);
                const tot = Math.max(1, latestBook.chapters?.length || 1), cur = (latestBook.curChapter || 0) + 1;
                sub = `${Math.min(100, Math.round((cur / tot) * 100))}% · ${ch?.title || `${cur} / ${tot}`}`;
            } else {
                quoteText = 'No books or quotes yet.';
                title = 'Library';
                sub = 'Tap to open';
            }

            card.querySelector('[data-q-body]').textContent = quoteText;
            card.querySelector('[data-q-title]').textContent = title;
            card.querySelector('[data-q-sub]').textContent = sub;
            card.querySelector('[data-q-cov]').src = targetBook?.cover || DEFAULT_BOOK_COV;

            card.onclick = () => {
                setSideBar(false);
                if (targetBook && typeof S.txt?.openBook === 'function') S.txt.openBook(targetBook);
                else S.txt?.openHub?.();
            };
        }

        function renderPersonaBioBox(sh, ps) {
            const box = sh.querySelector('.rei-persona-bio');
            if (!bioOpen) {
                box.classList.remove('open');
                return;
            }
            const target = ps.find(p => p.file && p.file === bioOpenFile) || ps.find(p => p.act) || ps[0] || null;
            if (!target) {
                box.classList.remove('open');
                return;
            }
            box.classList.add('open');
            box.dataset.targetFile = target.file || '';
            box.querySelector('.rei-persona-bio-name').textContent = target.label;
            const txtEl = box.querySelector('.rei-persona-bio-txt');
            if (!box.querySelector('.rei-persona-bio-area')) {
                txtEl.style.display = '';
                txtEl.textContent = target.desc || '点击此处添加简介设定';
            }
        }

        function renderAvaStack(sh, ps) {
            const stack = sh.querySelector('.rei-ava-stack'); if (!stack) return;
            const circles = stack.querySelector('.rei-stack-circles');
            const top4 = ps.slice(0, 4);
            const sig = top4.map(p => (p.file || '') + '|' + (p.candidates[0] || '') + '|' + p.label).join(';');
            if (stack.dataset.sig === sig) return;
            stack.dataset.sig = sig;
            circles.replaceChildren();
            top4.forEach(p => {
                const dot = d.createElement('span');
                dot.className = 'rei-stack-item';
                const init = d.createElement('span');
                init.textContent = (p.label || '?').slice(0, 1);
                const img = d.createElement('img');
                img.alt = p.label || '';
                dot.append(img, init);
                applyImgWithFallbacks(
                    img,
                    p.candidates,
                    () => { init.style.display = 'none'; },
                    () => { init.style.display = ''; }
                );
                circles.appendChild(dot);
            });
            stack.classList.toggle('is-open', stripOpen);
        }

        function renderSideShell() {
            const holder = d.getElementById('top-settings-holder'); if (!holder) return;
            ensureServerAvatarsLoaded();
            let sh = holder.querySelector('.rei-side-shell');
            if (!sh) {
                const savedBio = w.localStorage.getItem(BIO_STORAGE_KEY) || DEFAULT_BIO_TEXT;
                sh = d.createElement('div'); sh.className = 'rei-side-shell';
                sh.innerHTML = `
                    <div class="rei-top-hero">
                        <div class="rei-top-word">Reading Space</div>
                    </div>
                    <div class="rei-ins-profile">
                        <div class="rei-ins-ava-wrap" data-top-ava title="点击修改头像">
                            <img class="rei-ins-ava" alt="">
                            <span class="rei-ins-ava-dot"></span>
                        </div>
                        <div class="rei-ins-meta">
                            <div class="rei-ins-name" title="点击修改名字"></div>
                            <div class="rei-ins-bio" title="点击修改签名"></div>
                            <button type="button" class="rei-ava-stack" data-toggle-strip title="展开/收起常用人设">
                                <span class="rei-stack-circles"></span>
                                <span class="rei-stack-collapse" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg></span>
                            </button>
                        </div>
                    </div>
                    <div class="rei-ava-strip"></div>
                    <div class="rei-persona-bio">
                        <div class="rei-persona-bio-head">
                            <span class="rei-persona-bio-name"></span>
                            <span style="display:inline-flex;align-items:center;gap:10px;">
                                <span class="rei-persona-bio-tag" data-close-bio>收起</span>
                            </span>
                        </div>
                        <div class="rei-persona-bio-txt" title="点击修改简介"></div>
                    </div>
                    <div class="rei-side-tabs">
                        <button type="button" class="rei-side-tab active" data-st="home">HOME</button>
                        <button type="button" class="rei-side-tab" data-st="ext">PAGES</button>
                        <div class="rei-tab-tools">
                            <button type="button" class="rei-tab-tool-btn" data-tab-add title="桌面设置">${ICONS.more}</button>
                            <button type="button" class="rei-tab-tool-btn" data-tab-done>完成</button>
                        </div>
                    </div>
                    <div class="rei-side-home-box">
                        <div class="rei-trio-grid" id="rei-trio-grid"></div>
                        <button type="button" class="rei-id-card" id="rei-active-chat-card" data-enter-chat>
                            <div class="rei-id-left">
                                <div class="rei-id-head">
                                    <div class="rei-id-name" data-id-name></div>
                                    <span class="rei-id-date" data-id-date></span>
                                </div>
                                <div class="rei-id-fields" data-id-fields></div>
                            </div>
                            <div class="rei-id-right">
                                <div class="rei-id-photo">
                                    <img data-id-img alt="">
                                    <span data-id-init></span>
                                </div>
                            </div>
                        </button>
                        <div class="rei-quote-card" id="rei-quote-card">
                            <div class="rei-quote-mark">“</div>
                            <div class="rei-quote-body" data-q-body></div>
                            <div class="rei-quote-foot">
                                <div class="rei-quote-cov"><img data-q-cov alt=""></div>
                                <div class="rei-quote-meta">
                                    <div class="rei-quote-title" data-q-title></div>
                                    <div class="rei-quote-sub" data-q-sub></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="rei-side-ext-box">
                        <div class="rei-ext-promo" id="rei-ext-promo">
                            <div class="rei-ep-cover" data-ep-img-pick>
                                <img data-ep-img alt="">
                            </div>
                            <div class="rei-ep-body">
                                <div class="rei-ep-quote" data-ep-quote></div>
                                <div class="rei-ep-note-row" data-ep-note-row>
                                    <span class="rei-ep-note-txt" data-ep-note-txt></span>
                                    <button type="button" class="rei-ep-note-clr" data-ep-note-clr title="清除">×</button>
                                </div>
                            </div>
                            <div class="rei-ep-comment-bar">
                                <div class="rei-ep-c-ava"><img data-ep-c-ava alt=""></div>
                                <input type="text" class="rei-ep-c-inp" data-ep-c-inp placeholder="Write a note..." maxlength="120">
                            </div>
                        </div>
                        <div class="rei-ext-bar">
                            <span class="rei-ext-bar-hint">Setting</span>
                            <span class="rei-edit-done-pill"><button type="button" class="rei-edit-pill-btn" data-edit-done>完成</button></span>
                        </div>
                    </div>
                    <div class="rei-side-float-music">
                        <div class="rei-side-music-pill">
                            <div class="rei-sm-main">
                                <div class="rei-sm-cov"><img alt=""></div>
                                <div class="rei-sm-meta">
                                    <div class="rei-sm-title"></div>
                                    <div class="rei-sm-sub"></div>
                                </div>
                            </div>
                            <div class="rei-sm-ops">
                                <button type="button" class="rei-sm-btn rei-sm-play" data-sm="play" title="Play">${EXTRA_ICONS.playSolid}</button>
                                <button type="button" class="rei-sm-btn" data-sm="next" title="Next">${EXTRA_ICONS.nextSolid}</button>
                            </div>
                        </div>
                    </div>
                `;
                sh.querySelector('.rei-ins-bio').textContent = savedBio;

                sh.querySelector('[data-ep-c-inp]')?.addEventListener('keydown', ev => {
                    if (ev.key === 'Enter') {
                        ev.preventDefault();
                        const inp = ev.currentTarget;
                        const v = inp.value.trim();
                        if (!v) return;
                        w.localStorage.setItem(EXT_NOTE_KEY, v);
                        inp.value = '';
                        renderExtPromoCard(sh);
                    }
                });

                sh.addEventListener('click', e => {
                    const nameEl = e.target.closest('.rei-ins-name');
                    if (nameEl && !nameEl.parentElement.querySelector('.rei-ins-name-inp')) {
                        const curInfo = getUserInfo();
                        const inp = d.createElement('input');
                        inp.type = 'text';
                        inp.className = 'rei-ins-name-inp';
                        inp.maxLength = 32;
                        inp.value = nameEl.textContent;
                        nameEl.style.display = 'none';
                        nameEl.after(inp);
                        inp.focus();
                        inp.select();
                        const commitName = () => {
                            const val = inp.value.trim();
                            if (val) {
                                saveUserName(curInfo.file, val);
                                nameEl.textContent = val;
                                const strip = sh.querySelector('.rei-ava-strip');
                                if (strip) strip.dataset.sig = '';
                                renderSideShell();
                            }
                            nameEl.style.display = '';
                            inp.remove();
                        };
                        inp.addEventListener('blur', commitName, { once: true });
                        inp.addEventListener('keydown', ev => {
                            if (ev.key === 'Enter') inp.blur();
                            else if (ev.key === 'Escape') { inp.value = nameEl.textContent; inp.blur(); }
                        });
                        return;
                    }

                    const bioEl = e.target.closest('.rei-ins-bio');
                    if (bioEl && !bioEl.parentElement.querySelector('.rei-ins-bio-inp')) {
                        const inp = d.createElement('input');
                        inp.type = 'text';
                        inp.className = 'rei-ins-bio-inp';
                        inp.maxLength = 80;
                        inp.value = bioEl.textContent;
                        bioEl.style.display = 'none';
                        bioEl.after(inp);
                        inp.focus();
                        inp.select();
                        const commit = () => {
                            const val = inp.value.trim() || DEFAULT_BIO_TEXT;
                            w.localStorage.setItem(BIO_STORAGE_KEY, val);
                            bioEl.textContent = val;
                            bioEl.style.display = '';
                            inp.remove();
                        };
                        inp.addEventListener('blur', commit, { once: true });
                        inp.addEventListener('keydown', ev => {
                            if (ev.key === 'Enter') inp.blur();
                            else if (ev.key === 'Escape') { inp.value = bioEl.textContent; inp.blur(); }
                        });
                        return;
                    }

                    if (e.target.closest('[data-close-bio]')) {
                        bioOpen = false;
                        renderPersonaBioBox(sh, collectPersonaAvatars());
                        return;
                    }
                    if (e.target.closest('[data-edit-done]')) {
                        extEditMode = false;
                        holder.classList.remove('rei-is-editing');
                        const hint = holder.querySelector('.rei-ext-bar-hint');
                        if (hint) hint.textContent = 'Setting';
                        syncSidebarLabels();
                        return;
                    }
                    const bioTxt = e.target.closest('[data-edit-bio]');
                    if (bioTxt) {
                        const box = sh.querySelector('.rei-persona-bio');
                        const txtEl = box?.querySelector('.rei-persona-bio-txt');
                        if (box && txtEl && !box.querySelector('.rei-persona-bio-area')) {
                            const tFile = box.dataset.targetFile || '';
                            const curDesc = getPersonaDescription(tFile, true);
                            const area = d.createElement('textarea');
                            area.className = 'rei-persona-bio-area';
                            area.value = curDesc;
                            txtEl.style.display = 'none';
                            txtEl.after(area);
                            area.focus();
                            const commitDesc = () => {
                                savePersonaDesc(tFile, area.value);
                                txtEl.textContent = area.value.trim() || '点击此处添加简介设定';
                                txtEl.style.display = '';
                                area.remove();
                            };
                            area.addEventListener('blur', commitDesc, { once: true });
                            area.addEventListener('keydown', ev => {
                                if (ev.key === 'Escape') { area.value = curDesc; area.blur(); }
                            });
                        }
                        return;
                    }

                    if (e.target.closest('[data-top-ava]')) {
                        const curInfo = getUserInfo();
                        openImgPicker({ kind: 'userAva', file: curInfo.file });
                        return;
                    }

                    if (e.target.closest('[data-toggle-strip]')) {
                        stripOpen = !stripOpen;
                        if (!stripOpen) bioOpen = false;
                        sh.querySelector('.rei-ava-strip')?.classList.toggle('open', stripOpen);
                        sh.querySelector('.rei-ava-stack')?.classList.toggle('is-open', stripOpen);

                        if (!stripOpen) renderPersonaBioBox(sh, collectPersonaAvatars());
                        return;
                    }

                    if (e.target.closest('[data-ext-edit-toggle]')) {
                        extEditMode = !extEditMode;
                        const btn = sh.querySelector('[data-ext-edit-toggle]');
                        if (btn) {
                            btn.classList.toggle('is-editing', extEditMode);
                            btn.textContent = extEditMode ? '完成编辑' : '编辑图标';
                        }
                        syncSidebarLabels();
                        return;
                    }

                    if (e.target.closest('[data-tab-add]')) {
                        openStudio('layout');
                        return;
                    }
                    if (e.target.closest('[data-tab-done]')) {
                        extEditMode = false;
                        holder.classList.remove('rei-is-editing');
                        holder.querySelectorAll('.rei-ext-grid').forEach(g => g.classList.remove('is-editing'));
                        const hint = holder.querySelector('.rei-ext-bar-hint');
                        if (hint) hint.textContent = 'Setting';
                        syncSidebarLabels();
                        return;
                    }
                    const stBtn = e.target.closest('[data-st]');
                    const st = stBtn?.dataset.st;
                    if (st) {
                        if (st === sideTab) {
                            const cfg = readDeskCfg();
                            const defNm = st === 'home' ? 'HOME' : 'PAGES';
                            const curNm = cfg.tabNames?.[st] || defNm;
                            const nextNm = w.prompt('修改标签名称（留空恢复默认）：', curNm);
                            if (nextNm !== null) {
                                cfg.tabNames = Object.assign({ home: 'HOME', ext: 'INDEX' }, cfg.tabNames || {});
                                cfg.tabNames[st] = nextNm.trim() || defNm;
                                writeDeskCfg(cfg);
                                applySectionVisibility();
                            }
                            return;
                        }
                        sideTab = st;
                        holder.classList.toggle('rei-tab-home', st === 'home');
                        holder.classList.toggle('rei-tab-ext', st === 'ext');
                        sh.querySelectorAll('.rei-side-tab').forEach(b => b.classList.toggle('active', b.dataset.st === st));
                        if (st === 'ext') { syncSidebarLabels(); renderExtPromoCard(sh); }
                        return;
                    }

                    if (e.target.closest('[data-enter-chat]')) {
                        const target = getActiveChatTarget();
                        if (target) openRecentChat(target);
                        else setSideBar(false);
                        return;
                    }

                    if (e.target.closest('[data-ep-note-clr]')) {
                        w.localStorage.removeItem(EXT_NOTE_KEY);
                        renderExtPromoCard(sh);
                        return;
                    }

                    if (e.target.closest('[data-ep-img-pick]')) {
                        if (extEditMode) return;
                        openImgPicker({ kind: 'ext' });
                        return;
                    }

                    const sm = e.target.closest('[data-sm]')?.dataset.sm;
                    if (sm === 'play') { if (S.music) S.music.togglePlay(); else { setSideBar(false); S.hud?.open?.('music'); } return; }
                    if (sm === 'next') { S.music?.playNext?.(1); return; }
                    if (e.target.closest('.rei-sm-main')) { setSideBar(false); S.hud?.open?.('music'); return; }
                });

                holder.prepend(sh);
                if (holder.dataset.reiSwipeBound !== '1') {
                    holder.dataset.reiSwipeBound = '1';
                    let swx = 0, swy = 0, swActive = false;
                    holder.addEventListener('touchstart', ev => {
                        if (extEditMode || ev.touches.length !== 1) { swActive = false; return; }
                        if (ev.target.closest('.rei-ava-strip, input, textarea')) { swActive = false; return; }
                        swx = ev.touches[0].clientX; swy = ev.touches[0].clientY; swActive = true;
                    }, { passive: true });
                    holder.addEventListener('touchend', ev => {
                        if (!swActive || !ev.changedTouches.length) return;
                        swActive = false;
                        const dx = ev.changedTouches[0].clientX - swx;
                        const dy = ev.changedTouches[0].clientY - swy;
                        if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
                        const nextTab = dx < 0 ? 'ext' : 'home';
                        if (nextTab === sideTab) return;
                        sideTab = nextTab;
                        holder.classList.toggle('rei-tab-home', sideTab === 'home');
                        holder.classList.toggle('rei-tab-ext', sideTab === 'ext');
                        sh.querySelectorAll('.rei-side-tab').forEach(b => b.classList.toggle('active', b.dataset.st === sideTab));
                        if (sideTab === 'ext') { syncSidebarLabels(); renderExtPromoCard(sh); }
                    }, { passive: true });
                }
            }

            holder.classList.toggle('rei-tab-home', sideTab === 'home');
            holder.classList.toggle('rei-tab-ext', sideTab === 'ext');
            sh.querySelectorAll('.rei-side-tab').forEach(b => b.classList.toggle('active', b.dataset.st === sideTab));

            const { name, file: curFile, candidates: mainCandidates } = getUserInfo();
            sh.querySelector('.rei-ins-name').textContent = name;
            const im = sh.querySelector('.rei-ins-ava');
            im.classList.toggle('rei-is-gray', isGrayOn(`userAva_${curFile || '__default__'}`, false));

            const ps = collectPersonaAvatars();
            const finalMain = mainCandidates.length ? mainCandidates : (ps.find(p => p.act)?.candidates || ps[0]?.candidates || []);
            applyImgWithFallbacks(im, finalMain);

            renderAvaStack(sh, ps);

            const strip = sh.querySelector('.rei-ava-strip');
            strip.classList.toggle('open', stripOpen);
            sh.querySelector('.rei-ava-stack')?.classList.toggle('is-open', stripOpen);
            const sig = ps.map(p => (p.file || p.candidates[0] || '') + (p.act ? '1' : '0') + p.label).join('|');
            if (strip.dataset.sig !== sig) {
                strip.dataset.sig = sig;
                strip.replaceChildren();

                const addSlot = d.createElement('div');
                addSlot.className = 'rei-ava-slot';
                const add = d.createElement('button');
                add.type = 'button';
                add.className = 'rei-ava-dot rei-ava-add';
                add.innerHTML = ICONS.plus;
                add.addEventListener('click', () => {
                    const createBtn = d.querySelector('#create_dummy_persona, #persona_create_button');
                    if (createBtn) {
                        const drawer = d.querySelector('#persona-management-block');
                        if (drawer && !drawer.classList.contains('openDrawer')) {
                            d.querySelector('#persona-management-button .drawer-toggle')?.click();
                            setTimeout(() => createBtn.click(), 120);
                        } else {
                            createBtn.click();
                        }
                    } else {
                        d.querySelector('#persona-management-button .drawer-toggle, #user-settings-button .drawer-toggle')?.click();
                    }
                });
                const addLb = d.createElement('div');
                addLb.className = 'rei-ava-label';
                addLb.textContent = '新增';
                addSlot.append(add, addLb);
                strip.appendChild(addSlot);

                ps.forEach(p => {
                    const slot = d.createElement('div');
                    slot.className = 'rei-ava-slot' + (p.act ? ' is-active' : '');
                    const b = d.createElement('button');
                    b.type = 'button';
                    b.className = 'rei-ava-dot' + (p.act ? ' active' : '');

                    const init = d.createElement('span');
                    init.className = 'rei-ava-initial';
                    init.textContent = (p.label || '?').slice(0, 1);
                    const img = d.createElement('img');
                    img.alt = p.label || '';
                    b.append(img, init);
                    applyImgWithFallbacks(
                        img,
                        p.candidates,
                        () => { init.style.display = 'none'; },
                        () => { init.style.display = ''; }
                    );

                    b.addEventListener('click', async () => {
                        const k = p.file || '';
                        const nowCur = getCurPersonaFile();
                        const isCurrentlyActive = (!!k && k === nowCur) || !!p.act;
                        if (bioOpen && (bioOpenFile === k || isCurrentlyActive)) {
                            bioOpen = false;
                            renderPersonaBioBox(sh, collectPersonaAvatars());
                            return;
                        }
                        bioOpen = true;
                        bioOpenFile = k;
                        if (!isCurrentlyActive && p.file) {
                            await switchToPersona(p.file);
                        } else {
                            renderPersonaBioBox(sh, collectPersonaAvatars());
                        }
                    });

                    const lb = d.createElement('div');
                    lb.className = 'rei-ava-label';
                    lb.textContent = p.label;
                    slot.append(b, lb);
                    strip.appendChild(slot);
                });
            }

            renderPersonaBioBox(sh, ps);
            renderTrioGrid(sh);
            renderExtPromoCard(sh);
            renderActiveChatCard();
            fetchRecentChats();
            renderQuoteBookCard();
            applySectionVisibility();
            syncSidebarMusicState();
        }

        const hasOpenDrawer = () => !!d.querySelector('#top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer');
        const isSideOpen = () => d.body.classList.contains('rei-side-open');
        const isBotOpen = () => d.body.classList.contains('rei-bot-open');
        function lockSheldHeight(lock) {
            clearTimeout(unlockTimer); const sh = d.getElementById('sheld'); if (!sh) return;
            if (lock) { const h = lockedSheldH || sh.clientHeight || w.innerHeight; if (h > 200) { lockedSheldH = h; sh.style.setProperty('height', h + 'px', 'important'); sh.style.setProperty('bottom', 'auto', 'important'); } }
            else { sh.style.removeProperty('height'); sh.style.removeProperty('bottom'); lockedSheldH = 0; }
        }
        function clearBottomInline(form) { if (form) { form.style.removeProperty('top'); form.style.removeProperty('bottom'); } }
        function syncBottomPos() {
            const form = d.getElementById('form_sheld'); if (!isBotOpen() || !form) return;
            const vv = w.visualViewport, vt = vv ? (vv.offsetTop || 0) : 0, vh = vv ? vv.height : (w.innerHeight || d.documentElement.clientHeight || 0);
            const fh = form.getBoundingClientRect().height || 52, tt = Math.max(vt + 48, Math.round(vt + vh - fh));
            form.style.setProperty('bottom', 'auto', 'important'); form.style.setProperty('top', `${tt}px`, 'important');
        }
        function setSideBar(open) {
            const show = !!open, was = isSideOpen();
            if (show) { syncSidebarLabels(); renderSideShell(); setBotBar(false); }
            else if (was) {
                stripOpen = false; bioOpen = false; extEditMode = false; lastBarCloseTime = Date.now();
                const hint = d.querySelector('#top-settings-holder .rei-ext-bar-hint');
                if (hint) hint.textContent = 'Setting';
                d.querySelector('#top-settings-holder .rei-ext-grid')?.classList.remove('is-editing');
            }
            d.body.classList.toggle('rei-side-open', show);
        }
        sideBackdrop.addEventListener('click', () => {
            d.querySelectorAll('#top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer').forEach(el => el.closest('.drawer')?.querySelector('.drawer-toggle')?.click?.());
            setSideBar(false);
        });
        function setBotBar(open) {
            const show = !!open, was = isBotOpen(), form = d.getElementById('form_sheld');
            d.body.classList.toggle('rei-bot-open', show);
            if (show) { d.body.classList.remove('rei-side-open'); lockSheldHeight(true); syncBottomPos(); setTimeout(syncBottomPos, 60); }
            else {
                if (was) lastBarCloseTime = Date.now();
                if (form) { clearBottomInline(form); if (form.contains(d.activeElement)) d.activeElement?.blur?.(); }
                clearTimeout(unlockTimer);
                unlockTimer = setTimeout(() => { if (!isBotOpen() && !d.body.classList.contains('rei-kb-open')) { lockSheldHeight(false); S.reader?.layout?.(); } }, 220);
            }
        }
        function closeBars() { lastBarCloseTime = Date.now(); if (!hasOpenDrawer()) setSideBar(false); setBotBar(false); }
        function updateVP() {
            vpRaf = 0; if (!S.reader?.isEnabled?.()) return;
            const vv = w.visualViewport, ih = w.innerHeight || d.documentElement.clientHeight || 0, kbOpen = !!(vv && ih - vv.height > 100);
            d.body.classList.toggle('rei-kb-open', kbOpen);
            d.documentElement.style.setProperty('--rei-vh', kbOpen ? Math.round(vv.height) + 'px' : '100dvh');
            d.documentElement.style.setProperty('--rei-vtop', kbOpen ? Math.max(0, Math.round(vv.offsetTop || 0)) + 'px' : '0px');
            syncBottomPos();
            if (wasKbOpen && !kbOpen && !isBotOpen()) { lastBarCloseTime = Date.now(); clearTimeout(unlockTimer); unlockTimer = setTimeout(() => { if (!isBotOpen() && !d.body.classList.contains('rei-kb-open')) { lockSheldHeight(false); S.reader?.layout?.(); } }, 200); }
            wasKbOpen = kbOpen;
        }
        const schedVP = () => { if (!vpRaf && S.reader?.isEnabled?.()) vpRaf = w.requestAnimationFrame(updateVP); };

        function stripSwipePreview(raw) {
            return String(raw || '')
                .replace(/<think[\s\S]*?<\/think>/gi, '')
                .replace(/<details[\s\S]*?<\/details>/gi, '')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim() || '（空白版本）';
        }

        async function switchToSwipeIndex(mesId, targetIdx) {
            const ctx = getCtx();
            const msg = ctx?.chat?.[mesId];
            if (!msg || !Array.isArray(msg.swipes) || targetIdx < 0 || targetIdx >= msg.swipes.length) return;
            const curIdx = msg.swipe_id ?? 0;
            if (targetIdx === curIdx) return;

            S.reader?.cancelTurn?.();
            S.reader?.resetPage?.();
            msg.swipe_id = targetIdx;
            msg.mes = msg.swipes[targetIdx];
            if (Array.isArray(msg.swipe_info) && msg.swipe_info[targetIdx]) {
                msg.extra = Object.assign({}, msg.extra || {}, msg.swipe_info[targetIdx].extra || {});
                if (msg.swipe_info[targetIdx].send_date) msg.send_date = msg.swipe_info[targetIdx].send_date;
                if (msg.swipe_info[targetIdx].gen_started) msg.gen_started = msg.swipe_info[targetIdx].gen_started;
                if (msg.swipe_info[targetIdx].gen_finished) msg.gen_finished = msg.swipe_info[targetIdx].gen_finished;
            }
            if (typeof ctx.updateMessageBlock === 'function') {
                ctx.updateMessageBlock(mesId, msg);
            } else if (typeof w.updateMessageBlock === 'function') {
                w.updateMessageBlock(mesId, msg);
            } else {
                const targetMes = infoMessage || S.reader?.active?.();
                const textEl = targetMes?.querySelector('.mes_text');
                if (textEl) {
                    textEl.innerHTML = typeof ctx.messageFormatting === 'function'
                        ? ctx.messageFormatting(msg.mes, msg.name, msg.is_system, msg.is_user, mesId)
                        : msg.mes;
                }
            }
            try {
                const evSrc = ctx.eventSource || w.eventSource;
                const evTypes = ctx.event_types || ctx.eventTypes || w.event_types || {};
                if (typeof evSrc?.emit === 'function') {
                    if (evTypes.MESSAGE_SWIPED) await evSrc.emit(evTypes.MESSAGE_SWIPED, mesId);
                    if (evTypes.CHARACTER_MESSAGE_RENDERED) await evSrc.emit(evTypes.CHARACTER_MESSAGE_RENDERED, mesId);
                    if (evTypes.MESSAGE_UPDATED) await evSrc.emit(evTypes.MESSAGE_UPDATED, mesId);
                }
            } catch {}
            try { await ctx.saveChat?.(); } catch {}
            S.reader?.schedule?.();
            setTimeout(() => S.reader?.schedule?.(), 180);
            showToast(`已切换至版本 #${targetIdx + 1}`);
        }

        async function deleteSwipeAt(mesId, delIdx) {
            const ctx = getCtx();
            const msg = ctx?.chat?.[mesId];
            if (!msg || !Array.isArray(msg.swipes) || msg.swipes.length <= 1) return;
            if (!w.confirm(`确定删除版本 #${delIdx + 1} 吗？`)) return;
            const curIdx = msg.swipe_id ?? 0;
            msg.swipes.splice(delIdx, 1);
            if (Array.isArray(msg.swipe_info)) msg.swipe_info.splice(delIdx, 1);
            let nextIdx = curIdx;
            if (delIdx < curIdx) nextIdx = curIdx - 1;
            else if (nextIdx >= msg.swipes.length) nextIdx = msg.swipes.length - 1;
            msg.swipe_id = Math.max(0, nextIdx);
            msg.mes = msg.swipes[msg.swipe_id] ?? '';
            if (typeof ctx.updateMessageBlock === 'function') ctx.updateMessageBlock(mesId, msg);
            else if (typeof w.updateMessageBlock === 'function') w.updateMessageBlock(mesId, msg);
            try { await ctx.saveChat?.(); } catch {}
            S.reader?.resetPage?.();
            S.reader?.schedule?.();
            infoDlg.dataset.swSig = '';
            refreshInfo();
            showToast('已删除该版本');
        }

        async function deleteCurrentFloor(mesId) {
            const ctx = getCtx();
            if (!w.confirm(`确定删除第 #${mesId} 楼吗？删除后无法撤销。`)) return;
            infoDlg.close();
            if (typeof w.deleteMessage === 'function') {
                await w.deleteMessage(mesId, undefined, true);
            } else {
                const targetMes = infoMessage || S.reader?.active?.();
                const delBtn = targetMes?.querySelector('.mes_edit_delete, .del_checkbox');
                if (delBtn) delBtn.click();
                else if (Array.isArray(ctx?.chat)) {
                    ctx.chat.splice(mesId, 1);
                    try { await ctx.saveChat?.(); } catch {}
                    try { await ctx.reloadCurrentChat?.(); } catch {}
                }
            }
            S.reader?.resetPage?.();
            S.reader?.schedule?.();
            showToast('已删除该楼层');
        }

        function refreshInfo() {
            if (!infoDlg.open || !S.reader?.isEnabled?.() || !infoMessage?.isConnected) { try { infoDlg.close(); } catch {} return; }
            const ctx = getCtx();
            const mesId = Number(infoMessage.getAttribute('mesid'));
            const msg = ctx?.chat?.[mesId];
            let tStr = infoMessage.querySelector('.mes_timer')?.textContent?.trim();
            if (!tStr && msg?.gen_started && msg?.gen_finished) { const ms = new Date(msg.gen_finished) - new Date(msg.gen_started); if (Number.isFinite(ms) && ms >= 0) tStr = `${(ms / 1000).toFixed(1)}s`; }
            infoDlg.querySelector('[data-timer]').textContent = `Time ${tStr || '--'}`;
            const tok = infoMessage.querySelector('.tokenCounterDisplay')?.textContent?.trim() || (msg?.extra?.token_count != null ? String(msg.extra.token_count) : '');
            infoDlg.querySelector('[data-tokens]').textContent = `Token ${tok || '--'}`;
            const thinking = infoMessage.dataset.reasoningState === 'thinking';
            const stEl = infoDlg.querySelector('[data-state]');
            if (stEl) { stEl.style.display = thinking ? '' : 'none'; stEl.textContent = thinking ? '思考中…' : ''; }
            const reasoning = infoMessage.querySelector('.mes_reasoning')?.textContent?.trim() || msg?.extra?.reasoning || '';
            const box = infoDlg.querySelector('.rei-reasoning-box');
            const follow = box.scrollHeight - box.clientHeight - box.scrollTop < 32;
            const txt = String(reasoning || (thinking ? '等待思维链输出…' : '此楼层暂无思维链内容。'));
            if (box.textContent !== txt) box.textContent = txt;
            if (follow) box.scrollTop = box.scrollHeight;
        }

        function openInfo() {
            if (S.txt?.activeBook?.()) { showToast('当前为 TXT 小说阅读器'); return; }
            const cur = S.reader?.active?.(); if (!cur) return;
            S.reader.cancelTurn(); infoMessage = cur;
            if (!infoDlg.open) infoDlg.showModal();
            infoDlg.querySelector('.rei-reasoning-box').scrollTop = 0; refreshInfo();
            clearInterval(infoTimer); infoTimer = setInterval(refreshInfo, 300);
        }
        infoDlg.querySelector('[data-close]').addEventListener('click', () => infoDlg.close());
        infoDlg.addEventListener('close', () => { clearInterval(infoTimer); infoTimer = null; infoMessage = null; });

        
        function openMesMenu() {
            if (S.txt?.activeBook?.()) { showToast('当前为 TXT 小说阅读器'); return; }
            const cur = S.reader?.active?.(); if (!cur) return;
            const mesId = Number(cur.getAttribute('mesid'));
            const grid = mesMenuDlg.querySelector('[data-mm-grid]');
            grid.replaceChildren();

            const LABEL_MAP = {
                'mes_edit_copy': '复制',
                'mes_copy': '复制',
                'mes_edit_delete': '删除楼层',
                'mes_bookmark': '设检查点',
                'mes_create_bookmark': '设检查点',
                'mes_branch': '创建分支',
                'mes_hide': '隐藏楼层',
                'mes_unhide': '取消隐藏',
                'mes_tts': '朗读',
                'mes_translate': '翻译',
                'mes_impersonate': '代写',
                'mes_prompt': '提示词'
            };

            const seen = new Set();
            const seenLabels = new Set();
            const nativeBtns = [...cur.querySelectorAll('.extraMesButtons > div, .extraMesButtons > button, .extraMesButtons .mes_button')];
            nativeBtns.forEach(nb => {
                const st = w.getComputedStyle(nb);
                if (st.display === 'none' && !nb.classList.contains('mes_button')) return;
                const clsKey = [...nb.classList].find(c => LABEL_MAP[c]) || '';
                const rawTitle = (nb.getAttribute('title') || nb.getAttribute('data-i18n') || nb.textContent || '').trim();
                const label = LABEL_MAP[clsKey] || rawTitle.replace(/^\[.*?\]/, '').slice(0, 8) || '操作';
                const uniq = clsKey || label;
                if (seen.has(uniq) || seenLabels.has(label)) return;
                seen.add(uniq);
                seenLabels.add(label);

                const btn = d.createElement('button');
                btn.type = 'button';
                btn.className = 'rei-mm-btn' + (/delete|删除/i.test(clsKey + label) ? ' danger' : '');
                const iconCls = [...nb.classList].filter(c => c.startsWith('fa')).join(' ');
                btn.innerHTML = `${iconCls ? `<i class="${iconCls}"></i>` : ''}<span></span>`;
                btn.querySelector('span').textContent = label;
                btn.addEventListener('click', () => {
                    mesMenuDlg.close();
                    setTimeout(() => {
                        try { if (w.$) w.$(nb).trigger('click'); else nb.click(); } catch { try { nb.click(); } catch {} }
                        setTimeout(() => S.reader?.schedule?.(), 240);
                    }, 60);
                });
                grid.appendChild(btn);
            });

            
            if (!seen.has('mes_copy') && !seen.has('mes_edit_copy')) {
                const cp = d.createElement('button');
                cp.type = 'button'; cp.className = 'rei-mm-btn';
                cp.innerHTML = '<i class="fa-solid fa-copy"></i><span>复制正文</span>';
                cp.addEventListener('click', () => {
                    mesMenuDlg.close();
                    const raw = getCtx()?.chat?.[mesId]?.mes || cur.querySelector('.mes_text')?.textContent || '';
                    if (w.navigator?.clipboard?.writeText) w.navigator.clipboard.writeText(raw).then(() => showToast('已复制正文')).catch(() => showToast('复制失败'));
                });
                grid.prepend(cp);
            }
            const regen = d.createElement('button');
            regen.type = 'button'; regen.className = 'rei-mm-btn';
            regen.innerHTML = '<i class="fa-solid fa-rotate-right"></i><span>重新生成</span>';
            regen.addEventListener('click', () => {
                mesMenuDlg.close();
                S.reader?.cancelTurn?.(); S.reader?.resetPage?.();
                const rBtn = d.getElementById('option_regenerate');
                if (rBtn) rBtn.click();
                else cur.querySelector('.swipe_right')?.click?.();
                S.reader?.schedule?.();
            });
            grid.appendChild(regen);

            if (!seen.has('mes_edit_delete')) {
                const del = d.createElement('button');
                del.type = 'button'; del.className = 'rei-mm-btn danger';
                del.innerHTML = '<i class="fa-solid fa-trash-can"></i><span>删除此楼层</span>';
                del.addEventListener('click', () => {
                    mesMenuDlg.close();
                    deleteCurrentFloor(mesId);
                });
                grid.appendChild(del);
            }

            if (!mesMenuDlg.open) mesMenuDlg.showModal();
        }

        function updateLoadBtn() {
            const btn = dirDlg.querySelector('[data-load-earlier]');
            if (S.txt?.activeBook?.()) { btn.style.display = 'none'; return; }
            btn.style.display = '';
            const native = chat.querySelector('#show_more_messages');
            btn.disabled = loadingEarlier || !native || native.matches(':disabled,[aria-disabled="true"],.disabled');
            btn.textContent = loadingEarlier ? '正在加载…' : native ? '加载更早的消息' : '已全部加载';
        }
        function renderDirectory() {
            const book = S.txt?.activeBook?.();
            if (book) {
                const chs = book.chapters, cur = book.curChapter || 0;
                dirDlg.querySelector('[data-dir-total]').textContent = `共 ${chs.length} 章`;
                dirDlg.querySelector('.rei-dir-list').replaceChildren(...chs.map((ch, idx) => {
                    const btn = d.createElement('button'); btn.type = 'button'; btn.className = 'rei-dir-item';
                    const st = d.createElement('strong'); st.textContent = ch.title;
                    const sp = d.createElement('span'); sp.textContent = ch.text.replace(/\s+/g, ' ').trim().slice(0, 68);
                    btn.append(st, sp); if (idx === cur) btn.setAttribute('aria-current', 'page');
                    btn.addEventListener('click', () => { dirDlg.close(); S.txt.jumpChapter(idx); });
                    return btn;
                }));
                updateLoadBtn(); return;
            }
            const list = S.reader?.messages?.() || [], active = S.reader?.active?.();
            dirDlg.querySelector('[data-dir-total]').textContent = `共 ${S.reader?.totalChaptersCount?.(list) || list.length} 章`;
            dirDlg.querySelector('.rei-dir-list').replaceChildren(...list.map(mes => {
                const btn = d.createElement('button'); btn.type = 'button'; btn.className = 'rei-dir-item';
                const st = d.createElement('strong'); st.textContent = `${mes.getAttribute('mesid')} · ${mes.getAttribute('ch_name') || mes.querySelector('.name_text')?.textContent || '消息'}`;
                const sp = d.createElement('span'); sp.textContent = (S.reader?.getMesText?.(mes)?.textContent || '暂无正文').replace(/\s+/g, ' ').trim().slice(0, 68);
                btn.append(st, sp); if (mes === active) btn.setAttribute('aria-current', 'page');
                btn.addEventListener('click', () => { dirDlg.close(); if (!mes.isConnected) return; closeBars(); S.reader?.selectMessage?.(mes, false); });
                return btn;
            }));
            dirSig = list.map(m => m.getAttribute('mesid')).join(','); updateLoadBtn();
        }
        function openDirectory() { S.reader?.cancelTurn?.(); renderDirectory(); if (!dirDlg.open) dirDlg.showModal(); dirDlg.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); }
        dirDlg.querySelector('[data-close]').addEventListener('click', () => dirDlg.close());
        dirDlg.querySelector('[data-load-earlier]').addEventListener('click', () => {
            const native = chat.querySelector('#show_more_messages'); if (loadingEarlier || !native) return;
            loadingEarlier = true; updateLoadBtn(); native.click(); setTimeout(() => { loadingEarlier = false; renderDirectory(); S.reader?.schedule?.(); }, 1000);
        });

        const ac = new w.AbortController(), sigOpt = { signal: ac.signal };
        w.addEventListener('resize', schedVP, { passive: true, signal: ac.signal });
        w.visualViewport?.addEventListener('resize', schedVP, { passive: true, signal: ac.signal });
        w.visualViewport?.addEventListener('scroll', schedVP, { passive: true, signal: ac.signal });
        d.addEventListener('keydown', e => {
            if (!S.reader?.isEnabled?.() || d.querySelector('dialog.rei-sheet[open]')) return;
            if (e.target.closest('input,textarea,select,[contenteditable="true"],dialog,.popup') || e.ctrlKey || e.altKey || e.metaKey) return;
            if (e.key === 'Escape') { if (S.hud?.isOpen?.()) S.hud.close(); else if (isSideOpen() || isBotOpen()) closeBars(); return; }
            if (isSideOpen() || isBotOpen() || hasOpenDrawer()) return;
            if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); S.txt?.activeBook?.() ? S.txt.turn(-1) : S.reader?.turn?.(-1); }
            else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); S.txt?.activeBook?.() ? S.txt.turn(1) : S.reader?.turn?.(1); }
        }, sigOpt);

        const formEl = d.getElementById('form_sheld');
        let formObs = null;
        if (formEl && typeof w.ResizeObserver === 'function') {
            formObs = new w.ResizeObserver(() => { if (S.reader?.isEnabled?.() && isBotOpen()) syncBottomPos(); });
            formObs.observe(formEl);
        }

        const offMu = S.on('music:update', syncSidebarMusicState);
        const offTxt = S.on('txt:change', renderQuoteBookCard);
        const offChat = S.on('chat:changed', () => {
            if (infoDlg.open) infoDlg.close();
            if (dirDlg.open) dirDlg.close();
            if (isSideOpen()) {
                const sh = d.querySelector('#top-settings-holder .rei-side-shell');
                if (sh) renderExtPromoCard(sh);
                renderActiveChatCard();
                fetchRecentChats();
                renderQuoteBookCard();
            }
        });
        const offMut = S.on('chat:mutate', () => {
            if (dirDlg.open && !S.txt?.activeBook?.()) {
                const list = S.reader?.messages?.() || [], sig = list.map(m => m.getAttribute('mesid')).join(',');
                if (sig !== dirSig) renderDirectory(); else updateLoadBtn();
            }
        });

        S.bars = {
            setSide: setSideBar, setBot: setBotBar, close: closeBars,
            isOpen: () => isSideOpen() || isBotOpen(), isBotOpen, isHeightLocked: () => !!lockedSheldH,
            lastCloseTime: () => lastBarCloseTime, syncBottomPos, getUserInfo
        };
        S.modals = { openInfo, openMesMenu, openDir: openDirectory, switchSwipe: switchToSwipeIndex, deleteSwipe: deleteSwipeAt, deleteFloor: deleteCurrentFloor, closeAll: () => { if (infoDlg.open) infoDlg.close(); if (mesMenuDlg.open) mesMenuDlg.close(); if (dirDlg.open) dirDlg.close(); } };

        S.mount('barsModals', () => {
            clearInterval(infoTimer); clearTimeout(unlockTimer); if (vpRaf) w.cancelAnimationFrame(vpRaf);
            ac.abort(); formObs?.disconnect(); offMu(); offTxt(); offChat(); offMut();
            const holder = d.getElementById('top-settings-holder');
            if (holder) {
                holder.querySelectorAll('.rei-ext-short-lb').forEach(el => el.remove());
                const extGrid = holder.querySelector('.rei-ext-grid');
                if (extGrid) {
                    [...extGrid.querySelectorAll(':scope > .drawer')].forEach(dr => holder.appendChild(dr));
                    extGrid.remove();
                }
                holder.classList.remove('rei-tab-home', 'rei-tab-ext');
                holder.querySelector('.rei-side-shell')?.remove();
            }
            styleEl?.remove();
            sideBackdrop.remove(); imgFileInput.remove(); imgPickMask.remove(); folderMask.remove(); studioMask.remove(); jsonFileInput.remove(); widImgInput.remove(); infoDlg.remove(); mesMenuDlg.remove(); dirDlg.remove();
            delete S.bars; delete S.modals;
        });

        if (isSideOpen()) {
            syncSidebarLabels();
            renderSideShell();
        }
    });
})();