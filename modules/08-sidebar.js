(() => {
    'use strict';

    // ==================== 【SF-08 性冷淡极简半透明侧边栏】 ====================
    const waitSF = cb => {
        let w = window; try { while (w !== w.parent && !w.document.getElementById('chat')) w = w.parent; } catch {}
        const go = () => w.__SF?.ready ? w.__SF.ready(cb) : setTimeout(go, 40);
        go();
    };

    waitSF(S => {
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

        /* 严格按用户指定的 9 个超短中文命名（3x3 整齐排列） */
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

        const EXTRA_ICONS = {
            playSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><polygon points="7.5 5 19.5 12 7.5 19 7.5 5"/></svg>',
            pauseSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.4"/><rect x="14" y="4.5" width="4" height="15" rx="1.4"/></svg>',
            nextSolid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><polygon points="12.5 17.5 19.5 12 12.5 6.5 12.5 17.5"/><polygon points="3.5 17.5 10.5 12 3.5 6.5 3.5 17.5"/></svg>'
        };

        const BIO_STORAGE_KEY = 'sf_ins_sidebar_bio_v2';
        const TRIO_IMGS_KEY = 'sf_side_trio_imgs_v1';
        const EXT_IMG_KEY = 'sf_side_ext_img_v1';
        const EXT_NOTE_KEY = 'sf_ext_note_v2';
        const IMG_GRAY_KEY = 'sf_img_gray_v1';
        const MRU_KEY = 'sf_persona_mru_v1';
        const USER_AVA_OVR_KEY = 'sf_user_ava_overrides_v1';
        const USER_NAME_OVR_KEY = 'sf_user_name_overrides_v1';
        const USER_DESC_OVR_KEY = 'sf_user_desc_overrides_v1';
        const EXT_TILE_IMGS_KEY = 'sf_ext_tile_imgs_v1';
        const EXT_TILE_NAMES_KEY = 'sf_ext_tile_names_v1';

        /* 清除上一版本误覆盖日文台词的存储 */
        try { w.localStorage.removeItem('sf_ext_custom_quote_v1'); } catch {}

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
            if (target.kind === 'extTile' || target.kind === 'extDeco') return `extTile_${target.slotKey || 'deco'}`;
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

        let styleEl = d.getElementById('sf-side-polish-css');
        if (!styleEl) {
            styleEl = d.createElement('style');
            styleEl.id = 'sf-side-polish-css';
            d.head.appendChild(styleEl);
        }
        styleEl.textContent = `
            /* 右侧完全透明，无灰色遮罩 */
            #wr-side-backdrop,
            body.sf-reading.sf-side-open #wr-side-backdrop {
                background: transparent !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
            }

            /* 左侧半屏纯白抽屉 */
            body.sf-reading.sf-side-open #top-settings-holder {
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
                padding: max(16px, calc(var(--sf-sat, 0px) + 8px)) 16px calc(92px + var(--sf-sab, 0px)) !important;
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
                scrollbar-width: none !important;
                box-sizing: border-box !important;
                z-index: 9680 !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder:has(.drawer-content.openDrawer) {
                overflow: visible !important;
                overflow-x: visible !important;
                overflow-y: visible !important;
                background: transparent !important;
                border-right: none !important;
                box-shadow: none !important;
                pointer-events: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder::-webkit-scrollbar {
                display: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder:has(.drawer-content.openDrawer) .sf-side-shell,
            body.sf-reading.sf-side-open #top-settings-holder:has(.drawer-content.openDrawer) .sf-side-float-music,
            body.sf-reading.sf-side-open #top-settings-holder:has(.drawer-content.openDrawer) .sf-ext-grid > .drawer > .drawer-toggle,
            body.sf-reading.sf-side-open #top-settings-holder:has(.drawer-content.openDrawer) .sf-ext-deco {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
            }
            /* 兜底确保所有酒馆原生抽屉（预设/角色/背景/API/世界书等）打开时绝对居中且完整显示 */
            body.sf-reading .drawer-content.openDrawer,
            body.sf-reading #left-nav-panel.openDrawer,
            body.sf-reading #right-nav-panel.openDrawer,
            body.sf-reading #Backgrounds.openDrawer,
            body.sf-reading #WorldInfo.openDrawer,
            body.sf-reading #rm_api_block.openDrawer,
            body.sf-reading #user-settings-block.openDrawer,
            body.sf-reading #rm_extensions_block.openDrawer,
            body.sf-reading #persona-management-block.openDrawer,
            body.sf-reading #AdvancedFormatting.openDrawer {
                display: block !important;
                visibility: visible !important;
                opacity: 1 !important;
                position: fixed !important;
                inset: auto !important;
                top: calc(var(--sf-sat, 0px) + 14px) !important;
                left: 3vw !important;
                right: 3vw !important;
                bottom: auto !important;
                width: 94vw !important;
                min-width: 0 !important;
                max-width: 760px !important;
                height: calc(100dvh - var(--sf-sat, 0px) - var(--sf-sab, 0px) - 28px) !important;
                max-height: calc(100dvh - var(--sf-sat, 0px) - var(--sf-sab, 0px) - 28px) !important;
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

            #top-settings-holder .sf-side-shell {
                flex: 0 0 auto !important;
                width: 100% !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: flex-start !important;
                gap: 14px !important;
                box-sizing: border-box !important;
            }

            /* 通用可切换黑白滤镜 */
            #top-settings-holder img.sf-is-gray {
                filter: grayscale(100%) contrast(1.05) !important;
            }

            /* 最顶部左上角：加粗大标题 */
            #top-settings-holder .sf-top-hero {
                display: flex !important;
                flex-direction: column !important;
                gap: 2px !important;
                margin: 2px 0 10px !important;
                padding: 0 !important;
                user-select: none !important;
            }
            #top-settings-holder .sf-top-word {
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 25px !important;
                font-weight: 800 !important;
                letter-spacing: -0.025em !important;
                color: #111111 !important;
                line-height: 1.06 !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            /* 头像 + 名字/签名 + 叠放 4 个无描边小圈 */
            #top-settings-holder .sf-ins-profile {
                display: flex !important;
                align-items: flex-start !important;
                gap: 13px !important;
                padding: 0 !important;
                margin: 0 !important;
            }
            #top-settings-holder .sf-ins-ava-wrap {
                position: relative !important;
                width: 52px !important;
                height: 52px !important;
                flex: 0 0 52px !important;
                border-radius: 50% !important;
                background: #f4f4f6 !important;
                border: none !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-ins-ava {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                border-radius: 50% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-ins-ava.is-loaded {
                display: block !important;
            }
            #top-settings-holder .sf-ins-ava-dot {
                position: absolute !important;
                right: 1px !important;
                bottom: 1px !important;
                width: 11px !important;
                height: 11px !important;
                border-radius: 50% !important;
                background: #27272a !important;
                border: 2px solid #ffffff !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .sf-ins-meta {
                flex: 1 !important;
                min-width: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: stretch !important;
            }
            #top-settings-holder .sf-ins-name {
                font-family: Georgia, "Noto Serif SC", "Songti SC", serif !important;
                font-size: 16px !important;
                font-weight: 600 !important;
                color: #111111 !important;
                line-height: 1.25 !important;
                max-width: 100% !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-ins-name-inp {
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
            #top-settings-holder .sf-ins-bio {
                margin-top: 3px !important;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                letter-spacing: 0.01em !important;
                color: #52525b !important;
                line-height: 1.3 !important;
                max-width: 100% !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-ins-bio-inp {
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

            /* 叠放 4 个小圆圈：靠最右、无描边、展开时隐藏并仅显示极简收起箭头 */
            #top-settings-holder .sf-ava-stack {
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
            #top-settings-holder .sf-ava-stack:active {
                opacity: 0.72 !important;
            }
            #top-settings-holder .sf-stack-circles {
                display: flex !important;
                align-items: center !important;
                margin-left: auto !important;
            }
            #top-settings-holder .sf-ava-stack.is-open .sf-stack-circles {
                display: none !important;
            }
            #top-settings-holder .sf-stack-collapse {
                display: none !important;
                align-items: center !important;
                justify-content: center !important;
                width: 24px !important;
                height: 24px !important;
                color: #a1a1aa !important;
                margin-left: auto !important;
            }
            #top-settings-holder .sf-ava-stack.is-open .sf-stack-collapse {
                display: inline-flex !important;
            }
            #top-settings-holder .sf-stack-item {
                position: relative !important;
                width: 24px !important;
                height: 24px !important;
                border-radius: 50% !important;
                border: none !important;
                box-shadow: none !important;
                background: #f4f4f6 !important;
                overflow: hidden !important;
                margin-left: -7px !important;
                display: grid !important;
                place-items: center !important;
                font-size: 9.5px !important;
                font-weight: 600 !important;
                color: #71717a !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .sf-stack-item:first-child {
                margin-left: 0 !important;
            }
            #top-settings-holder .sf-stack-item img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-stack-item img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .sf-stack-label {
                display: none !important;
            }

            /* 头像切换条（默认隐藏） */
            #top-settings-holder .sf-ava-strip {
                display: none !important;
                align-items: flex-start !important;
                gap: 16px !important;
                overflow-x: auto !important;
                scrollbar-width: none !important;
                padding: 4px 2px 2px !important;
                margin: -2px -2px 0 !important;
            }
            #top-settings-holder .sf-ava-strip.open {
                display: flex !important;
            }
            #top-settings-holder .sf-ava-strip::-webkit-scrollbar {
                display: none !important;
            }
            #top-settings-holder .sf-ava-slot {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                gap: 5px !important;
                flex: 0 0 54px !important;
                width: 54px !important;
            }
            #top-settings-holder .sf-ava-dot {
                position: relative !important;
                width: 50px !important;
                height: 50px !important;
                flex: 0 0 50px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                background: #f4f4f6 !important;
                border: none !important;
                box-shadow: none !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .sf-ava-dot.active {
                box-shadow: 0 0 0 2px #ffffff, 0 0 0 3px rgba(0, 0, 0, 0.18) !important;
            }
            #top-settings-holder .sf-ava-dot img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                border-radius: 50% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-ava-dot img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .sf-ava-initial {
                font-size: 14px !important;
                font-weight: 600 !important;
                color: #71717a !important;
                font-family: Georgia, "Noto Serif SC", serif !important;
            }
            #top-settings-holder .sf-ava-dot.sf-ava-add {
                width: 50px !important;
                height: 50px !important;
                flex: 0 0 50px !important;
                border: 1.2px dashed rgba(0, 0, 0, 0.2) !important;
                background: transparent !important;
                color: #52525b !important;
            }
            #top-settings-holder .sf-ava-label {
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
            #top-settings-holder .sf-ava-slot.is-active .sf-ava-label {
                color: #111111 !important;
                font-weight: 700 !important;
            }

            /* User 简介框 */
            #top-settings-holder .sf-persona-bio {
                display: none !important;
                background: transparent !important;
                border: none !important;
                border-top: 1px solid #f0f0f3 !important;
                border-radius: 0 !important;
                padding: 8px 2px 2px !important;
                margin-top: -4px !important;
            }
            #top-settings-holder .sf-persona-bio.open {
                display: block !important;
            }
            #top-settings-holder .sf-persona-bio-head {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                margin-bottom: 3px !important;
            }
            #top-settings-holder .sf-persona-bio-name {
                font-size: 12px !important;
                font-weight: 700 !important;
                color: #111111 !important;
            }
            #top-settings-holder .sf-persona-bio-tag {
                font-size: 10px !important;
                font-weight: 600 !important;
                color: #a1a1aa !important;
                letter-spacing: 0.08em !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-persona-bio-txt {
                font-size: 12px !important;
                line-height: 1.55 !important;
                color: #52525b !important;
                max-height: 84px !important;
                overflow-y: auto !important;
                white-space: pre-wrap !important;
                word-break: break-word !important;
                scrollbar-width: none !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-persona-bio-txt::-webkit-scrollbar {
                display: none !important;
            }
            #top-settings-holder .sf-persona-bio-area {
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

            /* Tab 栏：HOME / INDEX */
            #top-settings-holder .sf-side-tabs {
                display: flex !important;
                align-items: center !important;
                gap: 28px !important;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06) !important;
                margin: 2px 0 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border-radius: 0 !important;
            }
            #top-settings-holder .sf-side-tab {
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
            #top-settings-holder .sf-side-tab.active {
                color: #111111 !important;
                background: transparent !important;
            }
            #top-settings-holder .sf-side-tab.active::after {
                content: '' !important;
                position: absolute !important;
                left: 0 !important;
                right: 0 !important;
                bottom: -1px !important;
                height: 1.5px !important;
                background: #111111 !important;
                border-radius: 1px !important;
            }

            /* Home 内容区 */
            #top-settings-holder .sf-side-home-box {
                display: flex !important;
                flex-direction: column !important;
                gap: 13px !important;
            }

            /* 三个正方形图片框 */
            #top-settings-holder .sf-trio-grid {
                display: grid !important;
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 8px !important;
            }
            #top-settings-holder .sf-trio-item {
                aspect-ratio: 1 / 1 !important;
                border: 1px solid #e4e4e7 !important;
                border-radius: 2px !important;
                overflow: hidden !important;
                background: #fafafa !important;
                cursor: pointer !important;
                padding: 0 !important;
            }
            #top-settings-holder .sf-trio-item:active {
                opacity: 0.78 !important;
            }
            #top-settings-holder .sf-trio-item img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }

            /* 单个当前聊天极简档案卡：左（名字 + 日期 + 结构化资料行），右（大证件头像） */
            #top-settings-holder .sf-id-card {
                background: #ffffff !important;
                border-radius: 0 !important;
                padding: 13px 14px !important;
                border: 1px solid rgba(0, 0, 0, 0.065) !important;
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
            #top-settings-holder .sf-id-card:active {
                opacity: 0.76 !important;
            }
            #top-settings-holder .sf-id-left {
                flex: 1 !important;
                min-width: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
                gap: 7px !important;
            }
            #top-settings-holder .sf-id-head {
                display: flex !important;
                align-items: baseline !important;
                justify-content: space-between !important;
                gap: 8px !important;
            }
            #top-settings-holder .sf-id-name {
                font-family: Georgia, "Noto Serif SC", "Songti SC", serif !important;
                font-size: 16px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                line-height: 1.25 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .sf-id-date {
                font-size: 10.5px !important;
                font-weight: 600 !important;
                color: #a1a1aa !important;
                font-variant-numeric: tabular-nums !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .sf-id-fields {
                display: flex !important;
                flex-direction: column !important;
                gap: 3px !important;
                padding-top: 6px !important;
                border-top: 1px solid rgba(0, 0, 0, 0.05) !important;
            }
            #top-settings-holder .sf-id-row {
                font-size: 11.5px !important;
                line-height: 1.45 !important;
                color: #52525b !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .sf-id-right {
                flex: 0 0 84px !important;
                width: 84px !important;
            }
            #top-settings-holder .sf-id-photo {
                width: 84px !important;
                height: 94px !important;
                border-radius: 0 !important;
                overflow: hidden !important;
                background: #f4f4f6 !important;
                display: grid !important;
                place-items: center !important;
                font-size: 24px !important;
                font-weight: 700 !important;
                color: #71717a !important;
            }
            #top-settings-holder .sf-id-photo img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                object-position: center 20% !important;
            }
            #top-settings-holder .sf-id-photo img.is-loaded {
                display: block !important;
            }

            /* 书摘卡片 */
            #top-settings-holder .sf-quote-card {
                background: #ffffff !important;
                border-radius: 0 !important;
                padding: 12px 14px 11px !important;
                border: 1px solid rgba(0, 0, 0, 0.06) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-quote-card:active {
                opacity: 0.72 !important;
            }
            #top-settings-holder .sf-quote-mark {
                font-family: Georgia, "Noto Serif SC", serif !important;
                font-size: 22px !important;
                line-height: 0.9 !important;
                color: #d4d4d8 !important;
                margin-bottom: -4px !important;
            }
            #top-settings-holder .sf-quote-body {
                font-size: 12.5px !important;
                line-height: 1.6 !important;
                color: #27272a !important;
                display: -webkit-box !important;
                -webkit-line-clamp: 3 !important;
                -webkit-box-orient: vertical !important;
                overflow: hidden !important;
                word-break: break-word !important;
            }
            #top-settings-holder .sf-quote-foot {
                display: flex !important;
                align-items: center !important;
                gap: 9px !important;
                padding-top: 2px !important;
            }
            #top-settings-holder .sf-quote-cov {
                width: 24px !important;
                height: 32px !important;
                flex: 0 0 24px !important;
                border-radius: 0 !important;
                overflow: hidden !important;
                background: #f4f4f6 !important;
                border: 1px solid rgba(0, 0, 0, 0.05) !important;
            }
            #top-settings-holder .sf-quote-cov img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-quote-meta {
                flex: 1 !important;
                min-width: 0 !important;
            }
            #top-settings-holder .sf-quote-title {
                font-size: 12px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .sf-quote-sub {
                font-size: 10.5px !important;
                color: #8e8e93 !important;
                margin-top: 1px !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }

            /* INDEX 页：扁平横幅卡片（固定保留日文台词 + 可清除随手记 + 评论长框） */
            #top-settings-holder .sf-side-ext-box {
                display: none !important;
                flex-direction: column !important;
                gap: 12px !important;
            }
            #top-settings-holder.sf-tab-ext .sf-side-ext-box {
                display: flex !important;
            }
            #top-settings-holder .sf-ext-promo {
                background: #ffffff !important;
                border: 1px solid rgba(0, 0, 0, 0.07) !important;
                border-radius: 14px !important;
                padding: 11px !important;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 9px !important;
                box-sizing: border-box !important;
            }
            #top-settings-holder .sf-ep-cover {
                position: relative !important;
                width: 100% !important;
                height: 116px !important;
                border-radius: 10px !important;
                overflow: hidden !important;
                background: #f4f4f6 !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-ep-cover img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-ep-body {
                display: flex !important;
                flex-direction: column !important;
                gap: 4px !important;
                padding: 0 2px !important;
            }
            #top-settings-holder .sf-ep-quote {
                font-size: 12px !important;
                font-weight: 500 !important;
                color: #27272a !important;
                line-height: 1.55 !important;
                letter-spacing: 0.02em !important;
                word-break: break-word !important;
            }
            #top-settings-holder .sf-ep-note-row {
                display: none !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 6px !important;
                font-size: 11px !important;
                color: #71717a !important;
            }
            #top-settings-holder .sf-ep-note-row.has-note {
                display: flex !important;
            }
            #top-settings-holder .sf-ep-note-txt {
                flex: 1 !important;
                min-width: 0 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            #top-settings-holder .sf-ep-note-clr {
                border: none !important;
                background: transparent !important;
                color: #a1a1aa !important;
                font-size: 12px !important;
                line-height: 1 !important;
                padding: 2px 4px !important;
                cursor: pointer !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .sf-ep-comment-bar {
                display: flex !important;
                align-items: center !important;
                gap: 8px !important;
                padding-top: 6px !important;
                border-top: 1px solid rgba(0, 0, 0, 0.045) !important;
            }
            #top-settings-holder .sf-ep-c-ava {
                width: 24px !important;
                height: 24px !important;
                flex: 0 0 24px !important;
                border-radius: 50% !important;
                overflow: hidden !important;
                background: #f4f4f6 !important;
            }
            #top-settings-holder .sf-ep-c-ava img {
                display: none !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-ep-c-ava img.is-loaded {
                display: block !important;
            }
            #top-settings-holder .sf-ep-c-inp {
                flex: 1 !important;
                min-width: 0 !important;
                height: 30px !important;
                border: none !important;
                border-radius: 999px !important;
                background: #f4f4f6 !important;
                padding: 0 13px !important;
                font-size: 11.5px !important;
                color: #27272a !important;
                outline: none !important;
            }
            #top-settings-holder .sf-ep-c-inp::placeholder {
                color: #a1a1aa !important;
            }

            /* INDEX 下方：苹果桌面风格（4列x4行：左上2x2大组件 + 右上4小图标 + 左下4小图标 + 右下2x2装饰大组件） */
            #top-settings-holder .sf-ext-bar {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                padding: 2px 2px 0 !important;
            }
            #top-settings-holder .sf-ext-bar-hint {
                font-size: 11px !important;
                font-weight: 600 !important;
                letter-spacing: 0.03em !important;
                color: #a1a1aa !important;
                text-transform: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext {
                display: flex !important;
                flex-direction: column !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder .sf-ext-grid {
                display: grid !important;
                grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
                row-gap: 6px !important;
                column-gap: 10px !important;
                align-items: start !important;
                width: 100% !important;
                margin-top: 8px !important;
                padding: 0 2px !important;
                box-sizing: border-box !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder:not(.sf-tab-ext) .sf-ext-grid {
                display: none !important;
            }
            /* 精确固定 4x4 苹果桌面位置 */
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-0 { grid-column: 1 / 3 !important; grid-row: 1 / 3 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-1 { grid-column: 3 / 4 !important; grid-row: 1 / 2 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-2 { grid-column: 4 / 5 !important; grid-row: 1 / 2 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-3 { grid-column: 3 / 4 !important; grid-row: 2 / 3 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-4 { grid-column: 4 / 5 !important; grid-row: 2 / 3 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-5 { grid-column: 1 / 2 !important; grid-row: 3 / 4 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-6 { grid-column: 2 / 3 !important; grid-row: 3 / 4 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-7 { grid-column: 1 / 2 !important; grid-row: 4 / 5 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-slot-8 { grid-column: 2 / 3 !important; grid-row: 4 / 5 !important; }
            #top-settings-holder .sf-ext-grid > .sf-ext-deco   { grid-column: 3 / 5 !important; grid-row: 3 / 5 !important; }

            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .drawer,
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .sf-ext-deco {
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                overflow: visible !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .drawer > .drawer-toggle,
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .sf-ext-deco > .sf-ext-deco-btn {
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
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .drawer > .drawer-toggle:active,
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .sf-ext-deco > .sf-ext-deco-btn:active {
                opacity: 0.72 !important;
                transform: scale(0.96) !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid > .drawer > .drawer-toggle > :not(.sf-ext-tile-box):not(.sf-ext-short-lb) {
                display: none !important;
            }
            /* 方形图标/小组件本体：无描边、小图标缩小至 78% 与 2x2 大组件严格齐平 */
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-tile-box {
                position: relative !important;
                width: 78% !important;
                aspect-ratio: 1 / 1 !important;
                border-radius: 12px !important;
                background: #f4f4f6 !important;
                border: none !important;
                box-shadow: none !important;
                overflow: hidden !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                box-sizing: border-box !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-slot-0 .sf-ext-tile-box,
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-deco .sf-ext-tile-box {
                width: 100% !important;
                border-radius: 18px !important;
                border: none !important;
                box-shadow: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid.is-editing .sf-ext-tile-box {
                outline: 1.5px dashed rgba(17, 17, 17, 0.28) !important;
                outline-offset: 2px !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-deco-swap {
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
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid.is-editing .sf-ext-deco-swap {
                display: inline-block !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-tile-img {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: none !important;
                pointer-events: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-tile-box.has-img .sf-ext-tile-img {
                display: block !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-tile-box.has-img .drawer-icon,
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-tile-box.has-img .sf-ext-deco-hint {
                display: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .drawer-icon {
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
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .drawer-icon::before {
                font-size: 19px !important;
                color: #71717a !important;
                line-height: 1 !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-slot-0 .drawer-icon::before {
                font-size: 30px !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .drawer-icon::after {
                content: none !important;
                display: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .drawer-icon svg {
                width: 20px !important;
                height: 20px !important;
                color: #71717a !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-slot-0 .drawer-icon svg {
                width: 30px !important;
                height: 30px !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-deco-hint {
                font-size: 11px !important;
                font-weight: 500 !important;
                color: #a1a1aa !important;
                letter-spacing: 0.04em !important;
                text-align: center !important;
                padding: 8px !important;
                pointer-events: none !important;
            }
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .sf-ext-short-lb {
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
            body.sf-reading.sf-side-open #top-settings-holder.sf-tab-ext .sf-ext-grid .sf-ext-short-lb:empty {
                display: none !important;
            }

            /* 侧边栏关闭时彻底隐藏底部悬浮音乐条，防止拦截底部点击 */
            body.sf-reading:not(.sf-side-open) #top-settings-holder .sf-side-float-music,
            body.sf-reading:not(.sf-side-open) #top-settings-holder .sf-side-music-pill {
                display: none !important;
                pointer-events: none !important;
            }
            /* 底部悬浮毛玻璃音乐胶囊 */
            #top-settings-holder .sf-side-float-music {
                position: fixed !important;
                left: 0 !important;
                bottom: 0 !important;
                width: 82vw !important;
                max-width: 356px !important;
                min-width: 280px !important;
                padding: 16px 14px calc(12px + var(--sf-sab, 0px)) !important;
                background: linear-gradient(to top, #ffffff 0%, rgba(255, 255, 255, 0.92) 56%, rgba(255, 255, 255, 0) 100%) !important;
                pointer-events: none !important;
                z-index: 9700 !important;
                box-sizing: border-box !important;
                transition: opacity 0.16s ease !important;
            }
            #top-settings-holder .sf-side-music-pill {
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
            #top-settings-holder .sf-sm-main {
                display: flex !important;
                align-items: center !important;
                gap: 9px !important;
                flex: 1 !important;
                min-width: 0 !important;
                cursor: pointer !important;
            }
            #top-settings-holder .sf-sm-cov {
                width: 38px !important;
                height: 38px !important;
                border-radius: 50% !important;
                overflow: hidden !important;
                flex: 0 0 38px !important;
                background: #ececef !important;
                border: 1px solid rgba(0, 0, 0, 0.06) !important;
            }
            #top-settings-holder .sf-sm-cov img {
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }
            #top-settings-holder .sf-sm-meta {
                flex: 1 !important;
                min-width: 0 !important;
            }
            #top-settings-holder .sf-sm-title {
                font-size: 13px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.25 !important;
            }
            #top-settings-holder .sf-sm-sub {
                margin-top: 1px !important;
                font-size: 11px !important;
                color: #7a7a80 !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                line-height: 1.25 !important;
            }
            #top-settings-holder .sf-sm-ops {
                display: flex !important;
                align-items: center !important;
                gap: 2px !important;
                flex-shrink: 0 !important;
            }
            #top-settings-holder .sf-sm-btn {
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
            #top-settings-holder .sf-sm-btn:active {
                background: rgba(0, 0, 0, 0.06) !important;
            }

            /* 图片上传 / URL / 黑白滤镜极简弹窗 */
            #sf-img-pick-mask {
                display: none !important;
                position: fixed !important;
                inset: 0 !important;
                z-index: 10100 !important;
                background: rgba(0, 0, 0, 0.25) !important;
                align-items: flex-end !important;
                justify-content: center !important;
                padding: 16px 16px calc(16px + var(--sf-sab, 0px)) !important;
            }
            #sf-img-pick-mask.open {
                display: flex !important;
            }
            #sf-img-pick-box {
                width: 100% !important;
                max-width: 360px !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
            }
            .sf-ip-grp {
                background: rgba(255, 255, 255, 0.96) !important;
                border-radius: 14px !important;
                overflow: hidden !important;
            }
            .sf-ip-btn {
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
            .sf-ip-btn:last-child {
                border-bottom: none !important;
            }
            .sf-ip-cancel {
                width: 100% !important;
                padding: 13px 16px !important;
                border: none !important;
                border-radius: 14px !important;
                background: #ffffff !important;
                font-size: 14.5px !important;
                font-weight: 700 !important;
                color: #111111 !important;
                cursor: pointer !important;
            }
        `;

        let sideTab = 'home', stripOpen = false, bioOpen = false, bioOpenFile = '', cachedServerAvatars = null, extEditMode = false;
        let optimisticFile = '', optimisticUntil = 0;
        let recentChats = [], recentBusy = false, switchChatBusy = false;
        let wasKbOpen = false, lockedSheldH = 0, unlockTimer = null, lastBarCloseTime = 0, vpRaf = 0;
        let infoMessage = null, infoTimer = null, loadingEarlier = false, dirSig = '';
        let imgPickTarget = null;

        const sideBackdrop = d.createElement('div');
        sideBackdrop.id = 'wr-side-backdrop';
        d.body.appendChild(sideBackdrop);

        const imgFileInput = d.createElement('input');
        imgFileInput.type = 'file';
        imgFileInput.accept = 'image/*';
        imgFileInput.hidden = true;
        d.body.appendChild(imgFileInput);

        const imgPickMask = d.createElement('div');
        imgPickMask.id = 'sf-img-pick-mask';
        imgPickMask.innerHTML = `
            <div id="sf-img-pick-box">
                <div class="sf-ip-grp">
                    <button type="button" class="sf-ip-btn" data-ip="file">上传本地图片</button>
                    <button type="button" class="sf-ip-btn" data-ip="url">输入图片 URL</button>
                    <button type="button" class="sf-ip-btn" data-ip="rename" style="display:none;">修改名称（留空纯图）</button>
                    <button type="button" class="sf-ip-btn" data-ip="gray">黑白滤镜：关</button>
                    <button type="button" class="sf-ip-btn" data-ip="reset">恢复默认</button>
                </div>
                <button type="button" class="sf-ip-cancel" data-ip="cancel">取消</button>
            </div>
        `;
        d.body.appendChild(imgPickMask);

        function openImgPicker(target) {
            imgPickTarget = target;
            const gKey = getGrayKey(target);
            const fallback = target.kind === 'ext';
            const on = isGrayOn(gKey, fallback);
            const btn = imgPickMask.querySelector('[data-ip="gray"]');
            if (btn) btn.textContent = `黑白滤镜：${on ? '开' : '关'}`;
            const rnBtn = imgPickMask.querySelector('[data-ip="rename"]');
            if (rnBtn) rnBtn.style.display = (target.kind === 'extTile') ? '' : 'none';
            imgPickMask.classList.add('open');
        }

        const infoDlg = d.createElement('dialog');
        infoDlg.id = 'sf-info'; infoDlg.className = 'sf-sheet';
        infoDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head"><h2>消息信息与思维链</h2><button type="button" class="sf-circle-btn" data-close>${ICONS.close}</button></div>
            <dl class="sf-meta-grid">
                <div class="sf-meta-card"><dt>耗时</dt><dd data-timer>暂无</dd></div>
                <div class="sf-meta-card"><dt>Token</dt><dd data-tokens>暂无</dd></div>
                <div class="sf-meta-card"><dt>版本</dt><dd data-swipe>1 / 1</dd></div>
            </dl>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:12px;color:var(--sf-ui-fg2);"><span>思维链</span><small data-state></small></div>
            <div class="sf-reasoning-box" tabindex="0"></div>
            <div class="sf-info-btns">
                <button type="button" data-sw="left">上一版本</button>
                <button type="button" data-sw="right">下一版本 / 换一条</button>
                <button type="button" data-open-shelf>打开书架</button>
                <button type="button" data-open-dir>章节目录</button>
            </div>
        `;
        d.body.appendChild(infoDlg);

        const dirDlg = d.createElement('dialog');
        dirDlg.id = 'sf-dir'; dirDlg.className = 'sf-sheet';
        dirDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head"><h2>目录 <small data-dir-total style="font-size:12px;font-weight:400;color:var(--sf-ui-muted);margin-left:6px;"></small></h2><button type="button" class="sf-circle-btn" data-close>${ICONS.close}</button></div>
            <button type="button" class="sf-ghost-btn" data-load-earlier>加载更早的消息</button>
            <div class="sf-dir-list"></div>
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
            const sh = d.querySelector('#top-settings-holder .sf-side-shell');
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
                    const strip = sh.querySelector('.sf-ava-strip');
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
                    const sh = d.querySelector('#top-settings-holder .sf-side-shell');
                    if (sh) {
                        if (imgPickTarget.kind === 'trio') renderTrioGrid(sh);
                        else if (imgPickTarget.kind === 'ext') renderExtPromoCard(sh);
                        else if (imgPickTarget.kind === 'userAva') renderSideShell();
                        else if (imgPickTarget.kind === 'extTile' || imgPickTarget.kind === 'extDeco') syncSidebarLabels();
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
                if (target && (target.kind === 'extTile' || target.kind === 'extDeco')) {
                    const k = target.slotKey || 'deco';
                    const names = readJsonMap(EXT_TILE_NAMES_KEY);
                    const cur = (k in names) ? names[k] : (target.defaultName || '');
                    const next = w.prompt('输入显示名称（留空则仅显示图片）：', cur);
                    if (next !== null) {
                        names[k] = next.trim();
                        writeJsonMap(EXT_TILE_NAMES_KEY, names);
                        syncSidebarLabels();
                    }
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
            optimisticUntil = Date.now() + 1800;
            touchPersonaMru(file);
            renderSideShell();

            const domHit = d.querySelector(`#user_avatar_block .avatar[imgfile="${CSS.escape(file)}"]`)
                || d.querySelector(`#persona_controls .avatar[imgfile="${CSS.escape(file)}"]`);
            if (domHit && domHit.isConnected) {
                domHit.click();
            } else {
                const ctx = getCtx();
                if (typeof ctx?.setUserAvatar === 'function') {
                    try { await ctx.setUserAvatar(file); } catch {}
                }
            }
            setTimeout(renderSideShell, 180);
            setTimeout(renderSideShell, 480);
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

        function syncSidebarLabels() {
            const holder = d.getElementById('top-settings-holder');
            if (!holder) return;
            let extGrid = holder.querySelector('.sf-ext-grid');
            if (!extGrid) {
                extGrid = d.createElement('div');
                extGrid.className = 'sf-ext-grid';
                extGrid.addEventListener('click', ev => {
                    if (ev.target.closest('[data-deco-swap]')) {
                        ev.preventDefault();
                        ev.stopPropagation();
                        openImgPicker({ kind: 'extDeco', slotKey: 'deco', defaultName: '' });
                        return;
                    }
                    const deco = ev.target.closest('.sf-ext-deco');
                    if (deco) {
                        ev.preventDefault();
                        ev.stopPropagation();
                        extEditMode = !extEditMode;
                        const hint = holder.querySelector('.sf-ext-bar-hint');
                        if (hint) hint.textContent = extEditMode ? 'Setting · 编辑中' : 'Setting';
                        syncSidebarLabels();
                        return;
                    }
                    if (!extEditMode) return;
                    const dr = ev.target.closest('.drawer');
                    if (!dr || !ev.target.closest('.drawer-toggle')) return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    const slotKey = dr.dataset.sfSlotKey || dr.id || '';
                    const defName = dr.dataset.sfDefName || '';
                    openImgPicker({ kind: 'extTile', slotKey, defaultName: defName });
                }, true);
                holder.appendChild(extGrid);
            }
            extGrid.classList.toggle('is-editing', extEditMode);

            const customImgs = readJsonMap(EXT_TILE_IMGS_KEY);
            const customNames = readJsonMap(EXT_TILE_NAMES_KEY);
            const drawers = [...holder.querySelectorAll(':scope > .drawer, .sf-ext-grid > .drawer')];

            drawers.forEach((dr, idx) => {
                if (dr.parentElement !== extGrid) extGrid.appendChild(dr);
                for (let i = 0; i < 12; i++) dr.classList.remove(`sf-ext-slot-${i}`);
                if (idx < 9) dr.classList.add(`sf-ext-slot-${idx}`);

                const toggle = dr.querySelector(':scope > .drawer-toggle');
                if (!toggle) return;
                const icon = toggle.querySelector('.drawer-icon');
                const id = dr.id || toggle.id || `slot_${idx}`;
                const defLabel = EXT_LABEL_MAP[id] || (icon?.getAttribute('title') || toggle.getAttribute('title') || '设置').slice(0, 4);
                dr.dataset.sfSlotKey = id;
                dr.dataset.sfDefName = defLabel;

                let box = toggle.querySelector(':scope > .sf-ext-tile-box');
                if (!box) {
                    box = d.createElement('span');
                    box.className = 'sf-ext-tile-box';
                    const img = d.createElement('img');
                    img.className = 'sf-ext-tile-img';
                    img.alt = '';
                    box.appendChild(img);
                    toggle.prepend(box);
                }
                if (icon && icon.parentElement !== box) box.appendChild(icon);

                const tileImg = box.querySelector('.sf-ext-tile-img');
                const customUrl = customImgs[id] || '';
                if (tileImg) {
                    if (customUrl) {
                        if (tileImg.src !== customUrl) tileImg.src = customUrl;
                        tileImg.classList.toggle('sf-is-gray', isGrayOn(`extTile_${id}`, false));
                        box.classList.add('has-img');
                    } else {
                        tileImg.removeAttribute('src');
                        box.classList.remove('has-img');
                    }
                }

                let lb = toggle.querySelector(':scope > .sf-ext-short-lb');
                if (!lb) {
                    lb = d.createElement('span');
                    lb.className = 'sf-ext-short-lb';
                    toggle.appendChild(lb);
                }
                const displayName = (id in customNames) ? customNames[id] : defLabel;
                lb.textContent = displayName;
            });

            /* 第 10 个位置：右下角 2x2 编辑图标开关小组件（底部无命名，编辑态可点右下角「换图」改自身图片） */
            let deco = extGrid.querySelector(':scope > .sf-ext-deco');
            if (!deco) {
                deco = d.createElement('div');
                deco.className = 'sf-ext-deco';
                deco.innerHTML = `
                    <button type="button" class="sf-ext-deco-btn" title="点击切换编辑模式">
                        <span class="sf-ext-tile-box">
                            <img class="sf-ext-tile-img" alt="">
                            <span class="sf-ext-deco-hint">编辑图标</span>
                            <span class="sf-ext-deco-swap" data-deco-swap>换图</span>
                        </span>
                    </button>
                `;
                extGrid.appendChild(deco);
            } else if (deco !== extGrid.lastElementChild) {
                extGrid.appendChild(deco);
            }
            const decoBox = deco.querySelector('.sf-ext-tile-box');
            const decoImg = deco.querySelector('.sf-ext-tile-img');
            const decoHint = deco.querySelector('.sf-ext-deco-hint');
            const decoUrl = customImgs.deco || '';
            if (decoHint) decoHint.textContent = extEditMode ? '完成编辑' : '编辑图标';
            if (decoUrl) {
                if (decoImg.src !== decoUrl) decoImg.src = decoUrl;
                decoImg.classList.toggle('sf-is-gray', isGrayOn('extTile_deco', false));
                decoBox.classList.add('has-img');
            } else {
                decoImg.removeAttribute('src');
                decoBox.classList.remove('has-img');
            }
        }

        function syncSidebarMusicState() {
            const sh = d.querySelector('#top-settings-holder .sf-side-shell'); if (!sh) return;
            const st = S.music?.getState?.() || { track: null, playing: false, lyric: '' };
            const t = st.track;
            sh.querySelector('.sf-sm-title').textContent = t ? t.title : 'Music';
            const cleanLrc = st.lyric && !/^(Playing|Music)$/i.test(st.lyric) ? st.lyric : '';
            sh.querySelector('.sf-sm-sub').textContent = cleanLrc || (t ? t.artist : 'Not Playing');
            const bImg = sh.querySelector('.sf-sm-cov img');
            const pic = t?.pic ? t.pic.replace(/^http:\/\//i, 'https://') : DEFAULT_COV;
            if (bImg.dataset.s !== pic) { bImg.dataset.s = pic; bImg.src = pic; }
            sh.querySelector('.sf-sm-play').innerHTML = st.playing ? EXTRA_ICONS.pauseSolid : EXTRA_ICONS.playSolid;
        }

        function renderTrioGrid(sh) {
            const grid = sh.querySelector('#sf-trio-grid'); if (!grid) return;
            const imgs = getTrioImgs();
            grid.replaceChildren();
            imgs.forEach((src, idx) => {
                const btn = d.createElement('button');
                btn.type = 'button';
                btn.className = 'sf-trio-item';
                const im = d.createElement('img');
                im.src = src;
                im.alt = '';
                im.classList.toggle('sf-is-gray', isGrayOn(`trio_${idx}`, false));
                im.onerror = () => { im.src = DEFAULT_TRIO_IMGS[idx]; };
                btn.appendChild(im);
                btn.addEventListener('click', () => openImgPicker({ kind: 'trio', index: idx }));
                grid.appendChild(btn);
            });
        }

        function renderExtPromoCard(sh) {
            const card = sh.querySelector('#sf-ext-promo'); if (!card) return;
            const customExt = w.localStorage.getItem(EXT_IMG_KEY) || '';
            const img = card.querySelector('[data-ep-img]');
            img.src = customExt || DEFAULT_EXT_BANNER;
            img.classList.toggle('sf-is-gray', isGrayOn('ext', true));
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

        /* 从角色卡正文中提取结构化字段（有则显示，无则自动跳过往上收） */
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
            const sh = d.querySelector('#top-settings-holder .sf-side-shell'); if (!sh) return;
            const card = sh.querySelector('#sf-active-chat-card'); if (!card) return;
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
            const displayFields = (item.fields && item.fields.length)
                ? item.fields
                : ['纸页留白 · 故事待续', '点击翻开当前章节'];
            fieldsEl.style.display = '';
            displayFields.forEach((line, idx) => {
                const row = d.createElement('div');
                row.className = 'sf-id-row';
                if (!item.fields?.length && idx === 1) row.style.color = '#a1a1aa';
                row.textContent = line;
                fieldsEl.appendChild(row);
            });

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
            const sh = d.querySelector('#top-settings-holder .sf-side-shell'); if (!sh) return;
            const card = sh.querySelector('#sf-quote-card'); if (!card) return;

            let quotes = [];
            try { const qv = JSON.parse(w.localStorage.getItem('sf_txt_quotes_v1') || '[]'); if (Array.isArray(qv)) quotes = qv; } catch {}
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
            const box = sh.querySelector('.sf-persona-bio');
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
            box.querySelector('.sf-persona-bio-name').textContent = target.label;
            const txtEl = box.querySelector('.sf-persona-bio-txt');
            if (!box.querySelector('.sf-persona-bio-area')) {
                txtEl.style.display = '';
                txtEl.textContent = target.desc || '点击此处添加简介设定';
            }
        }

        function renderAvaStack(sh, ps) {
            const stack = sh.querySelector('.sf-ava-stack'); if (!stack) return;
            const circles = stack.querySelector('.sf-stack-circles');
            const top4 = ps.slice(0, 4);
            const sig = top4.map(p => (p.file || '') + '|' + (p.candidates[0] || '') + '|' + p.label).join(';');
            if (stack.dataset.sig === sig) return;
            stack.dataset.sig = sig;
            circles.replaceChildren();
            top4.forEach(p => {
                const dot = d.createElement('span');
                dot.className = 'sf-stack-item';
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
            let sh = holder.querySelector('.sf-side-shell');
            if (!sh) {
                const savedBio = w.localStorage.getItem(BIO_STORAGE_KEY) || DEFAULT_BIO_TEXT;
                sh = d.createElement('div'); sh.className = 'sf-side-shell';
                sh.innerHTML = `
                    <div class="sf-top-hero">
                        <div class="sf-top-word">Folio</div>
                        <div class="sf-top-word">Reading Space</div>
                    </div>
                    <div class="sf-ins-profile">
                        <div class="sf-ins-ava-wrap" data-top-ava title="点击修改头像">
                            <img class="sf-ins-ava" alt="">
                            <span class="sf-ins-ava-dot"></span>
                        </div>
                        <div class="sf-ins-meta">
                            <div class="sf-ins-name" title="点击修改名字"></div>
                            <div class="sf-ins-bio" title="点击修改签名"></div>
                            <button type="button" class="sf-ava-stack" data-toggle-strip title="展开/收起常用人设">
                                <span class="sf-stack-circles"></span>
                                <span class="sf-stack-collapse" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg></span>
                            </button>
                        </div>
                    </div>
                    <div class="sf-ava-strip"></div>
                    <div class="sf-persona-bio">
                        <div class="sf-persona-bio-head">
                            <span class="sf-persona-bio-name"></span>
                            <span class="sf-persona-bio-tag" data-edit-bio>EDIT</span>
                        </div>
                        <div class="sf-persona-bio-txt" title="点击修改简介"></div>
                    </div>
                    <div class="sf-side-tabs">
                        <button type="button" class="sf-side-tab active" data-st="home">HOME</button>
                        <button type="button" class="sf-side-tab" data-st="ext">INDEX</button>
                    </div>
                    <div class="sf-side-home-box">
                        <div class="sf-trio-grid" id="sf-trio-grid"></div>
                        <button type="button" class="sf-id-card" id="sf-active-chat-card" data-enter-chat>
                            <div class="sf-id-left">
                                <div class="sf-id-head">
                                    <div class="sf-id-name" data-id-name></div>
                                    <span class="sf-id-date" data-id-date></span>
                                </div>
                                <div class="sf-id-fields" data-id-fields></div>
                            </div>
                            <div class="sf-id-right">
                                <div class="sf-id-photo">
                                    <img data-id-img alt="">
                                    <span data-id-init></span>
                                </div>
                            </div>
                        </button>
                        <div class="sf-quote-card" id="sf-quote-card">
                            <div class="sf-quote-mark">“</div>
                            <div class="sf-quote-body" data-q-body></div>
                            <div class="sf-quote-foot">
                                <div class="sf-quote-cov"><img data-q-cov alt=""></div>
                                <div class="sf-quote-meta">
                                    <div class="sf-quote-title" data-q-title></div>
                                    <div class="sf-quote-sub" data-q-sub></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="sf-side-ext-box">
                        <div class="sf-ext-promo" id="sf-ext-promo">
                            <div class="sf-ep-cover" data-ep-img-pick>
                                <img data-ep-img alt="">
                            </div>
                            <div class="sf-ep-body">
                                <div class="sf-ep-quote" data-ep-quote></div>
                                <div class="sf-ep-note-row" data-ep-note-row>
                                    <span class="sf-ep-note-txt" data-ep-note-txt></span>
                                    <button type="button" class="sf-ep-note-clr" data-ep-note-clr title="清除">×</button>
                                </div>
                            </div>
                            <div class="sf-ep-comment-bar">
                                <div class="sf-ep-c-ava"><img data-ep-c-ava alt=""></div>
                                <input type="text" class="sf-ep-c-inp" data-ep-c-inp placeholder="Write a note..." maxlength="120">
                            </div>
                        </div>
                        <div class="sf-ext-bar">
                            <span class="sf-ext-bar-hint">Setting</span>
                        </div>
                    </div>
                    <div class="sf-side-float-music">
                        <div class="sf-side-music-pill">
                            <div class="sf-sm-main">
                                <div class="sf-sm-cov"><img alt=""></div>
                                <div class="sf-sm-meta">
                                    <div class="sf-sm-title"></div>
                                    <div class="sf-sm-sub"></div>
                                </div>
                            </div>
                            <div class="sf-sm-ops">
                                <button type="button" class="sf-sm-btn sf-sm-play" data-sm="play" title="Play">${EXTRA_ICONS.playSolid}</button>
                                <button type="button" class="sf-sm-btn" data-sm="next" title="Next">${EXTRA_ICONS.nextSolid}</button>
                            </div>
                        </div>
                    </div>
                `;
                sh.querySelector('.sf-ins-bio').textContent = savedBio;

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
                    const nameEl = e.target.closest('.sf-ins-name');
                    if (nameEl && !nameEl.parentElement.querySelector('.sf-ins-name-inp')) {
                        const curInfo = getUserInfo();
                        const inp = d.createElement('input');
                        inp.type = 'text';
                        inp.className = 'sf-ins-name-inp';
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
                                const strip = sh.querySelector('.sf-ava-strip');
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

                    const bioEl = e.target.closest('.sf-ins-bio');
                    if (bioEl && !bioEl.parentElement.querySelector('.sf-ins-bio-inp')) {
                        const inp = d.createElement('input');
                        inp.type = 'text';
                        inp.className = 'sf-ins-bio-inp';
                        inp.maxLength = 40;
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

                    const bioTxt = e.target.closest('.sf-persona-bio-txt, [data-edit-bio]');
                    if (bioTxt) {
                        const box = sh.querySelector('.sf-persona-bio');
                        const txtEl = box?.querySelector('.sf-persona-bio-txt');
                        if (box && txtEl && !box.querySelector('.sf-persona-bio-area')) {
                            const tFile = box.dataset.targetFile || '';
                            const curDesc = getPersonaDescription(tFile, true);
                            const area = d.createElement('textarea');
                            area.className = 'sf-persona-bio-area';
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
                        sh.querySelector('.sf-ava-strip')?.classList.toggle('open', stripOpen);
                        sh.querySelector('.sf-ava-stack')?.classList.toggle('is-open', stripOpen);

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

                    const st = e.target.closest('[data-st]')?.dataset.st;
                    if (st) {
                        sideTab = st;
                        holder.classList.toggle('sf-tab-home', st === 'home');
                        holder.classList.toggle('sf-tab-ext', st === 'ext');
                        sh.querySelectorAll('.sf-side-tab').forEach(b => b.classList.toggle('active', b.dataset.st === st));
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
                        openImgPicker({ kind: 'ext' });
                        return;
                    }

                    const sm = e.target.closest('[data-sm]')?.dataset.sm;
                    if (sm === 'play') { if (S.music) S.music.togglePlay(); else { setSideBar(false); S.hud?.open?.('music'); } return; }
                    if (sm === 'next') { S.music?.playNext?.(1); return; }
                    if (e.target.closest('.sf-sm-main')) { setSideBar(false); S.hud?.open?.('music'); return; }
                });

                holder.prepend(sh);
            }

            holder.classList.toggle('sf-tab-home', sideTab === 'home');
            holder.classList.toggle('sf-tab-ext', sideTab === 'ext');
            sh.querySelectorAll('.sf-side-tab').forEach(b => b.classList.toggle('active', b.dataset.st === sideTab));

            const { name, file: curFile, candidates: mainCandidates } = getUserInfo();
            sh.querySelector('.sf-ins-name').textContent = name;
            const im = sh.querySelector('.sf-ins-ava');
            im.classList.toggle('sf-is-gray', isGrayOn(`userAva_${curFile || '__default__'}`, false));

            const ps = collectPersonaAvatars();
            const finalMain = mainCandidates.length ? mainCandidates : (ps.find(p => p.act)?.candidates || ps[0]?.candidates || []);
            applyImgWithFallbacks(im, finalMain);

            renderAvaStack(sh, ps);

            const strip = sh.querySelector('.sf-ava-strip');
            strip.classList.toggle('open', stripOpen);
            sh.querySelector('.sf-ava-stack')?.classList.toggle('is-open', stripOpen);
            const sig = ps.map(p => (p.file || p.candidates[0] || '') + (p.act ? '1' : '0') + p.label).join('|');
            if (strip.dataset.sig !== sig) {
                strip.dataset.sig = sig;
                strip.replaceChildren();

                const addSlot = d.createElement('div');
                addSlot.className = 'sf-ava-slot';
                const add = d.createElement('button');
                add.type = 'button';
                add.className = 'sf-ava-dot sf-ava-add';
                add.innerHTML = ICONS.plus;
                add.addEventListener('click', () => d.querySelector('#persona-management-button .drawer-toggle, #user-settings-button .drawer-toggle')?.click());
                const addLb = d.createElement('div');
                addLb.className = 'sf-ava-label';
                addLb.textContent = '管理';
                addSlot.append(add, addLb);
                strip.appendChild(addSlot);

                ps.forEach(p => {
                    const slot = d.createElement('div');
                    slot.className = 'sf-ava-slot' + (p.act ? ' is-active' : '');
                    const b = d.createElement('button');
                    b.type = 'button';
                    b.className = 'sf-ava-dot' + (p.act ? ' active' : '');

                    const init = d.createElement('span');
                    init.className = 'sf-ava-initial';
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
                        const isCurrentlyActive = !!k && k === nowCur;
                        if (bioOpen && bioOpenFile === k && isCurrentlyActive) {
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
                    lb.className = 'sf-ava-label';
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
            syncSidebarMusicState();
        }

        const hasOpenDrawer = () => !!d.querySelector('#top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer');
        const isSideOpen = () => d.body.classList.contains('sf-side-open');
        const isBotOpen = () => d.body.classList.contains('sf-bot-open');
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
                const hint = d.querySelector('#top-settings-holder .sf-ext-bar-hint');
                if (hint) hint.textContent = 'Setting';
                d.querySelector('#top-settings-holder .sf-ext-grid')?.classList.remove('is-editing');
            }
            d.body.classList.toggle('sf-side-open', show);
        }
        sideBackdrop.addEventListener('click', () => {
            d.querySelectorAll('#top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer').forEach(el => el.closest('.drawer')?.querySelector('.drawer-toggle')?.click?.());
            setSideBar(false);
        });
        function setBotBar(open) {
            const show = !!open, was = isBotOpen(), form = d.getElementById('form_sheld');
            d.body.classList.toggle('sf-bot-open', show);
            if (show) { d.body.classList.remove('sf-side-open'); lockSheldHeight(true); syncBottomPos(); setTimeout(syncBottomPos, 60); }
            else {
                if (was) lastBarCloseTime = Date.now();
                if (form) { clearBottomInline(form); if (form.contains(d.activeElement)) d.activeElement?.blur?.(); }
                clearTimeout(unlockTimer);
                unlockTimer = setTimeout(() => { if (!isBotOpen() && !d.body.classList.contains('sf-kb-open')) { lockSheldHeight(false); S.reader?.layout?.(); } }, 220);
            }
        }
        function closeBars() { lastBarCloseTime = Date.now(); if (!hasOpenDrawer()) setSideBar(false); setBotBar(false); }
        function updateVP() {
            vpRaf = 0; if (!S.reader?.isEnabled?.()) return;
            const vv = w.visualViewport, ih = w.innerHeight || d.documentElement.clientHeight || 0, kbOpen = !!(vv && ih - vv.height > 100);
            d.body.classList.toggle('sf-kb-open', kbOpen);
            d.documentElement.style.setProperty('--sf-vh', kbOpen ? Math.round(vv.height) + 'px' : '100dvh');
            d.documentElement.style.setProperty('--sf-vtop', kbOpen ? Math.max(0, Math.round(vv.offsetTop || 0)) + 'px' : '0px');
            syncBottomPos();
            if (wasKbOpen && !kbOpen && !isBotOpen()) { lastBarCloseTime = Date.now(); clearTimeout(unlockTimer); unlockTimer = setTimeout(() => { if (!isBotOpen() && !d.body.classList.contains('sf-kb-open')) { lockSheldHeight(false); S.reader?.layout?.(); } }, 200); }
            wasKbOpen = kbOpen;
        }
        const schedVP = () => { if (!vpRaf && S.reader?.isEnabled?.()) vpRaf = w.requestAnimationFrame(updateVP); };

        function refreshInfo() {
            if (!infoDlg.open || !S.reader?.isEnabled?.() || !infoMessage?.isConnected) { try { infoDlg.close(); } catch {} return; }
            const mesId = Number(infoMessage.getAttribute('mesid')), msg = getCtx()?.chat?.[mesId];
            let tStr = infoMessage.querySelector('.mes_timer')?.textContent?.trim();
            if (!tStr && msg?.gen_started && msg?.gen_finished) { const ms = new Date(msg.gen_finished) - new Date(msg.gen_started); if (Number.isFinite(ms) && ms >= 0) tStr = `${(ms / 1000).toFixed(1)}s`; }
            infoDlg.querySelector('[data-timer]').textContent = tStr || '暂无';
            const tok = infoMessage.querySelector('.tokenCounterDisplay')?.textContent?.trim() || (msg?.extra?.token_count != null ? String(msg.extra.token_count) : '');
            infoDlg.querySelector('[data-tokens]').textContent = tok || '暂无';
            const swIdx = msg?.swipe_id ?? 0, swTot = Math.max(1, msg?.swipes?.length || 1);
            infoDlg.querySelector('[data-swipe]').textContent = `${swIdx + 1} / ${swTot}`;
            infoDlg.querySelector('[data-state]').textContent = infoMessage.dataset.reasoningState === 'thinking' ? '思考中…' : '';
            const reasoning = infoMessage.querySelector('.mes_reasoning')?.textContent?.trim() || msg?.extra?.reasoning || '';
            const box = infoDlg.querySelector('.sf-reasoning-box'), follow = box.scrollHeight - box.clientHeight - box.scrollTop < 32;
            const txt = String(reasoning || (infoMessage.dataset.reasoningState === 'thinking' ? '等待思维链输出…' : '此楼层暂无思维链内容。'));
            if (box.textContent !== txt) box.textContent = txt; if (follow) box.scrollTop = box.scrollHeight;
            infoDlg.querySelector('[data-sw="left"]').disabled = !infoMessage.querySelector('.swipe_left') || swIdx <= 0;
            infoDlg.querySelector('[data-sw="right"]').disabled = !infoMessage.querySelector('.swipe_right');
        }
        function openInfo() {
            if (S.txt?.activeBook?.()) { showToast('当前为 TXT 小说阅读器'); return; }
            const cur = S.reader?.active?.(); if (!cur) return;
            S.reader.cancelTurn(); infoMessage = cur;
            if (!infoDlg.open) infoDlg.showModal();
            infoDlg.querySelector('.sf-reasoning-box').scrollTop = 0; refreshInfo();
            clearInterval(infoTimer); infoTimer = setInterval(refreshInfo, 250);
        }
        infoDlg.querySelector('[data-close]').addEventListener('click', () => infoDlg.close());
        infoDlg.addEventListener('close', () => { clearInterval(infoTimer); infoTimer = null; infoMessage = null; });
        infoDlg.addEventListener('click', e => {
            const sw = e.target.closest('[data-sw]');
            if (sw && infoMessage) { const native = infoMessage.querySelector('.swipe_' + sw.dataset.sw); if (native) { infoDlg.close(); S.reader?.cancelTurn?.(); S.reader?.resetPage?.(); native.click(); S.reader?.schedule?.(); } return; }
            if (e.target.closest('[data-open-shelf]')) { infoDlg.close(); S.shelf?.open?.(); return; }
            if (e.target.closest('[data-open-dir]')) { infoDlg.close(); openDirectory(); }
        });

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
                dirDlg.querySelector('.sf-dir-list').replaceChildren(...chs.map((ch, idx) => {
                    const btn = d.createElement('button'); btn.type = 'button'; btn.className = 'sf-dir-item';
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
            dirDlg.querySelector('.sf-dir-list').replaceChildren(...list.map(mes => {
                const btn = d.createElement('button'); btn.type = 'button'; btn.className = 'sf-dir-item';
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
            if (!S.reader?.isEnabled?.() || d.querySelector('dialog.sf-sheet[open]')) return;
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
                const sh = d.querySelector('#top-settings-holder .sf-side-shell');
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
        S.modals = { openInfo, openDir: openDirectory, closeAll: () => { if (infoDlg.open) infoDlg.close(); if (dirDlg.open) dirDlg.close(); } };

        S.mount('barsModals', () => {
            clearInterval(infoTimer); clearTimeout(unlockTimer); if (vpRaf) w.cancelAnimationFrame(vpRaf);
            ac.abort(); formObs?.disconnect(); offMu(); offTxt(); offChat(); offMut();
            const holder = d.getElementById('top-settings-holder');
            if (holder) {
                holder.querySelectorAll('.sf-ext-short-lb').forEach(el => el.remove());
                const extGrid = holder.querySelector('.sf-ext-grid');
                if (extGrid) {
                    [...extGrid.querySelectorAll(':scope > .drawer')].forEach(dr => holder.appendChild(dr));
                    extGrid.remove();
                }
                holder.classList.remove('sf-tab-home', 'sf-tab-ext');
                holder.querySelector('.sf-side-shell')?.remove();
            }
            styleEl?.remove();
            sideBackdrop.remove(); imgFileInput.remove(); imgPickMask.remove(); infoDlg.remove(); dirDlg.remove();
            delete S.bars; delete S.modals;
        });

        if (isSideOpen()) {
            syncSidebarLabels();
            renderSideShell();
        }
    });
})();
