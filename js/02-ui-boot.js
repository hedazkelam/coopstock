    (function(){
      var l = document.documentElement.lang || 'fa';
      var pill = document.getElementById('intro-ver-pill');
      var sub = document.getElementById('intro-subtitle');
      var st = document.getElementById('intro-stage-status');
      var cred = document.getElementById('intro-credit');
      if (l === 'en') {
        if (pill) pill.textContent = 'CoopStock — v8.10.10';
        if (sub) sub.textContent = 'Smart Egg Warehouse, Finance & Driver Management';
        if (st) st.textContent = 'Preparing workspace...';
        if (cred) cred.innerHTML = 'Created by <span class="creator-signature" style="font-size:1.1875rem;vertical-align:middle;">Saeed Malekzadeh</span>';
      } else if (l === 'tr') {
        if (pill) pill.textContent = 'CoopStock — v8.10.10';
        if (sub) sub.textContent = 'Akıllı Yumurta Deposu, Finans ve Sürücü Yönetimi';
        if (st) st.textContent = 'Çalışma alanı hazırlanıyor...';
        if (cred) cred.innerHTML = 'Geliştirici: <span class="creator-signature" style="font-size:1.1875rem;vertical-align:middle;">Saeed Malekzadeh</span>';
      }
      window.__csBootFinished = false;
      window.setAppStage = function(stage) {
        var target = (stage === 'auth' || stage === 'app') ? stage : 'intro';
        document.documentElement.setAttribute('data-boot-stage', target);
        var introEl = document.getElementById('intro-screen');
        var loginEl = document.getElementById('login-screen');
        var appEl = document.getElementById('app-shell');
        if (introEl) {
          if (target === 'intro') {
            introEl.style.display = 'flex';
            introEl.style.visibility = 'visible';
            introEl.style.opacity = '1';
            introEl.style.pointerEvents = 'auto';
          } else {
            introEl.style.opacity = '0';
            introEl.style.pointerEvents = 'none';
            introEl.style.display = 'none';
            introEl.style.visibility = 'hidden';
          }
        }
        if (loginEl) loginEl.classList.toggle('hidden', target !== 'auth');
        if (appEl) appEl.classList.toggle('hidden', target !== 'app');
        if (target === 'app' && typeof syncHeaderSpacer === 'function') {
          syncHeaderSpacer();
          if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(function(){ syncHeaderSpacer(); });
          }
          setTimeout(syncHeaderSpacer, 120);
          setTimeout(syncHeaderSpacer, 380);
        }
      };
      window.completeBootStage = function(nextStage) {
        if (window.__csBootFinished) return;
        window.__csBootFinished = true;
        var target = (nextStage === 'auth') ? 'auth' : 'app';
        var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        var t0 = window.__CS_BOOT_T0 || now;
        var minIntroMs = 840;
        var waitMs = Math.max(0, Math.round(minIntroMs - (now - t0)));
        setTimeout(function(){
          var introEl = document.getElementById('intro-screen');
          if (introEl) {
            introEl.style.opacity = '0';
            introEl.style.pointerEvents = 'none';
          }
          setTimeout(function(){
            window.setAppStage(target);
          }, 210);
        }, waitMs);
      };
      // تایمر اضطراری ۳.۸ ثانیه‌ای برای تضمین خروج حتی در کندترین دستگاه‌ها
      setTimeout(function(){
        if (!window.__csBootFinished) {
          if (typeof CoopI18n !== 'undefined' && CoopI18n.applyAll) {
            try { CoopI18n.applyAll(); } catch(e) {}
          }
          window.completeBootStage('app');
        }
      }, 3800);
    })();

    /* =========================================================================
       ۴. توابع کمکی UI، تم، مودال و توست
       ========================================================================= */
    let toastTimer = null;
    function haptic(ms = 14) {
      try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(ms); } catch (_) {}
    }
    let _toastUndoCb = null;
    function triggerToastUndo() {
      const cb = _toastUndoCb;
      _toastUndoCb = null;
      const el = document.getElementById('toast');
      if (el) { el.classList.remove('show', 'has-undo'); }
      haptic(16);
      if (typeof cb === 'function') cb();
    }
    function showToast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      _toastUndoCb = null;
      const out = (typeof CoopI18n !== 'undefined' && isLtr()) ? CoopI18n.translateText(String(msg || '')) : toFaDigits(msg);
      el.classList.remove('has-undo');
      el.textContent = out;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
    }
    function showUndoToast(msg, onUndo) {
      const el = document.getElementById('toast');
      if (!el) return;
      _toastUndoCb = onUndo;
      const out = (typeof CoopI18n !== 'undefined' && isLtr()) ? CoopI18n.translateText(String(msg || '')) : toFaDigits(msg);
      const undoLbl = t('بازگردانی', 'Undo', 'Geri Al');
      el.innerHTML = `<span>${escapeHtml(out)}</span><button type="button" class="toast-undo-btn" onclick="triggerToastUndo()">${undoLbl}</button>`;
      el.classList.add('show', 'has-undo');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { _toastUndoCb = null; el.classList.remove('show', 'has-undo'); }, 5200);
    }
    const _openModalStack = [];

    function openModal(id) {
      if (id === 'supabase-sql-modal' && typeof renderSupabaseSqlModal === 'function') {
        renderSupabaseSqlModal();
      }
      const el = document.getElementById(id);
      if (!el) return;

      const idx = _openModalStack.indexOf(id);
      if (idx !== -1) _openModalStack.splice(idx, 1);
      _openModalStack.push(id);

      el.style.removeProperty('display');
      el.classList.remove('hidden');

      // پشته پویا برای مودال‌های تو در تو + اولویت قطعی ماشین‌حساب بالای تمام مودال‌های فرم
      if (id === 'app-dialog-modal') {
        el.style.zIndex = '9950';
      } else if (id === 'mini-calc-modal') {
        el.style.zIndex = '9880';
      } else {
        const baseZ = 9420 + (_openModalStack.length * 16);
        el.style.zIndex = String(Math.min(baseZ, 9840));
      }
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('hidden');
        el.style.removeProperty('display');
        el.style.removeProperty('z-index');
      }
      const idx = _openModalStack.indexOf(id);
      if (idx !== -1) _openModalStack.splice(idx, 1);
      if (typeof closeAcPortal === 'function') closeAcPortal();
    }
    function applyTheme(id, opts = {}) {
      state.settings.theme = id || 'dark-blue';
      if (!opts.auto) {
        state.settings.themeManual = true;
        try { localStorage.setItem('coopstock_theme_manual', '1'); } catch (e) {}
      }
      document.documentElement.setAttribute('data-theme', state.settings.theme);
      const isDark = state.settings.theme.startsWith('dark-') || state.settings.theme.startsWith('soft-');
      const cs = getComputedStyle(document.documentElement);
      const bgHex = cs.getPropertyValue('--bg').trim() || (isDark ? '#070d19' : '#f3f5f8');
      const THEME_BAR_COLORS = {
        'dark-blue': '#070d19', 'dark-black': '#000000', 'dark-red': '#1a080c',
        'dark-green': '#051a12', 'dark-yellow': '#1a1506', 'dark-orange': '#1c0f07',
        'dark-obsidian': '#000000', 'dark-rose': '#241217',
        'soft-slate': '#181c24', 'soft-charcoal': '#1b1d21', 'soft-rose': '#23191d',
        'soft-sage': '#16211d', 'soft-sand': '#221f17', 'soft-mocha': '#231b16',
        'soft-indigo': '#1a1b26', 'soft-plum': '#211822',
        'red': '#9f1239', 'black': '#1e293b', 'black-light': '#09090b', 'blue': '#1d4ed8',
        'green': '#047857', 'yellow': '#92400e', 'orange': '#c2410c'
      };
      const barHex = THEME_BAR_COLORS[state.settings.theme] || (isDark ? bgHex : (cs.getPropertyValue('--accent').trim() || '#1e293b'));
      document.documentElement.style.setProperty('--sys-bar-color', barHex);
      try { localStorage.setItem('coopstock_theme', state.settings.theme); } catch (e) {}

      // جایگزینی واقعی تگ meta theme-color (در تم‌های روشن از رنگ اکسنت تیره استفاده می‌شود تا آیکون‌های ساعت و باتری اندروید همیشه کاملاً خوانا بمانند)
      const oldMeta = document.getElementById('meta-theme-color');
      if (oldMeta) oldMeta.remove();
      const newMeta = document.createElement('meta');
      newMeta.name = 'theme-color';
      newMeta.id = 'meta-theme-color';
      newMeta.content = barHex;
      document.head.appendChild(newMeta);
      const msMeta = document.getElementById('meta-ms-nav-color');
      if (msMeta) msMeta.setAttribute('content', barHex);
      const apMeta = document.getElementById('meta-apple-status');
      if (apMeta) apMeta.setAttribute('content', isDark ? 'black-translucent' : 'default');

      if (typeof applyBgPattern === 'function') applyBgPattern(state.settings.bgPattern || 'logo-pattern');
      let csMeta = document.getElementById('meta-color-scheme');
      if (!csMeta) {
        csMeta = document.createElement('meta');
        csMeta.name = 'color-scheme';
        csMeta.id = 'meta-color-scheme';
        document.head.appendChild(csMeta);
      }
      csMeta.content = isDark ? 'dark' : 'light';

      const appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
      if (appleStatus) appleStatus.setAttribute('content', isDark ? 'black-translucent' : 'default');
      document.documentElement.style.backgroundColor = bgHex;
      document.body.style.backgroundColor = bgHex;
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
      document.body.style.colorScheme = isDark ? 'dark' : 'light';
      document.documentElement.setAttribute('data-logo-mode', state.settings.headerLogoMode || 'theme-mono');
      syncHeaderIconsWithTheme();
      if (typeof syncCustomPwaIcon === 'function') syncCustomPwaIcon();
      applyFontScale(state.settings.fontScale || 1, { skipSave: true });
      applyPageZoom(state.settings.pageZoom || 1, { skipSave: true });
      togglePinchZoom(state.settings.pinchZoomEnabled !== false, { skipSave: true });
      SafeDB.setKV('settings', state.settings);
      renderThemeGrids();
      updateSettingsAccPills();
    }

    const LOGO_MODES = [
      { id: 'default', name: 'دیفالت', cls: 'ip-default' },
      { id: 'light', name: 'لایت', cls: 'ip-light' },
      { id: 'dark', name: 'دارک', cls: 'ip-dark' },
      { id: 'pixelated', name: 'پیکسلی', cls: 'ip-pixelated' },
      { id: 'minimal', name: 'مینیمال', cls: 'ip-minimal' },
      { id: 'fancy', name: 'فانتزی', cls: 'ip-fancy' }
    ];
    let _defaultSvgFaviconHref = '';

    function syncHeaderIconsWithTheme() {
      const root = document.documentElement;
      const cs = getComputedStyle(root);
      const accent = cs.getPropertyValue('--accent').trim() || '#60a5fa';
      const logoColor = cs.getPropertyValue('--logo-color').trim() || accent;
      const inCol = cs.getPropertyValue('--in').trim() || '#34d399';
      const wasteCol = cs.getPropertyValue('--waste').trim() || '#fbbf24';
      const logoMode = state.settings.headerLogoMode || root.getAttribute('data-logo-mode') || 'theme-mono';

      // ۱. بروزرسانی متغیرهای CSS پویا و استاپ‌های واقعی گرادینت SVG (سازگار ۱۰۰٪ با کروم اندروید و سافاری)
      root.style.setProperty('--header-icon-color', accent);
      root.style.setProperty('--logo-g1', logoColor);
      root.style.setProperty('--logo-g2', inCol);
      root.style.setProperty('--logo-g3', wasteCol);

      const s1 = document.getElementById('cs-dyn-s1'); if (s1) s1.setAttribute('stop-color', logoColor);
      const s2 = document.getElementById('cs-dyn-s2'); if (s2) s2.setAttribute('stop-color', wasteCol);
      const s3 = document.getElementById('cs-dyn-s3'); if (s3) s3.setAttribute('stop-color', inCol);
      const y1 = document.getElementById('cs-dyn-y1'); if (y1) y1.setAttribute('stop-color', wasteCol);
      const y2 = document.getElementById('cs-dyn-y2'); if (y2) y2.setAttribute('stop-color', logoColor);

      // ۲. هماهنگ‌سازی مستقیم لوگوی هدر (موبایل و سایدبار دسکتاپ) با حالت انتخابی و رنگ تم
      const targetHref = logoMode === 'multicolor' ? '#coopstock-logo' : (logoMode === 'theme-gradient' ? '#coopstock-logo-grad' : '#coopstock-logo-theme');
      document.querySelectorAll('.header-logo-box').forEach(box => {
        box.style.color = logoColor;
        const svg = box.querySelector('svg');
        if (svg) svg.style.color = logoColor;
      });
      document.querySelectorAll('.header-logo-use').forEach(u => {
        u.setAttribute('href', targetHref);
        u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', targetHref);
      });

      // ۳. بروزرسانی فاوآیکون SVG تب مرورگر متناسب با حالت رنگ لوگو و تم
      try {
        const fav = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
        if (fav) {
          if (!_defaultSvgFaviconHref) _defaultSvgFaviconHref = fav.getAttribute('href') || '';
          if (logoMode === 'multicolor') {
            if (_defaultSvgFaviconHref) fav.setAttribute('href', _defaultSvgFaviconHref);
          } else {
            const sym = document.getElementById('coopstock-logo');
            const pShell = sym?.querySelector('.cs-shell-base')?.getAttribute('d') || '';
            const pEye = sym?.querySelector('.cs-eye-layer')?.getAttribute('d') || '';
            const pYolk = sym?.querySelector('.cs-yolk-layer')?.getAttribute('d') || '';
            if (pShell && pEye && pYolk) {
              let svgMarkup = '';
              if (logoMode === 'theme-mono') {
                svgMarkup = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 115'><path fill-rule='evenodd' fill='${logoColor}' d='${pShell}'/><path fill-rule='evenodd' fill='${logoColor}' d='${pEye}'/><path fill-rule='evenodd' fill='${logoColor}' d='${pYolk}'/></svg>`;
              } else {
                svgMarkup = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 115'><defs><linearGradient id='g1' gradientUnits='userSpaceOnUse' x1='25' y1='10' x2='88' y2='96'><stop offset='0%' stop-color='${logoColor}'/><stop offset='55%' stop-color='${wasteCol}'/><stop offset='100%' stop-color='${inCol}'/></linearGradient><linearGradient id='g2' gradientUnits='userSpaceOnUse' x1='38' y1='56' x2='76' y2='94'><stop offset='0%' stop-color='${wasteCol}'/><stop offset='100%' stop-color='${logoColor}'/></linearGradient></defs><path fill-rule='evenodd' fill='url(#g1)' d='${pShell}'/><path fill-rule='evenodd' fill='${logoColor}' d='${pEye}'/><path fill-rule='evenodd' fill='url(#g2)' d='${pYolk}'/></svg>`;
              }
              fav.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svgMarkup));
            }
          }
        }
      } catch (e) {}
    }

    const FONT_SCALE_PRESETS = [
      { val: 0.82, label: 'خیلی کوچک' },
      { val: 0.90, label: 'کوچک' },
      { val: 1.00, label: 'استاندارد' },
      { val: 1.10, label: 'بزرگ' },
      { val: 1.20, label: 'خیلی بزرگ' }
    ];

    function syncHeaderSpacer() {
      try {
        const wrap = document.querySelector('.top-floating-wrap');
        if (!wrap) return;
        const rect = wrap.getBoundingClientRect();
        const pz = Number(state.settings.pageZoom) || 1;
        if (rect.height > 20) {
          const topPad = Math.ceil((rect.bottom / pz) + 8);
          document.documentElement.style.setProperty('--app-top-pad', topPad + 'px');
          document.documentElement.style.setProperty('--sticky-bar-top', (topPad + 2) + 'px');
        }
      } catch (e) {}
    }

    const PAGE_ZOOM_PRESETS = [
      { val: 0.75, label: '۷۵٪' },
      { val: 0.85, label: '۸۵٪' },
      { val: 1.00, label: '۱۰۰٪' },
      { val: 1.15, label: '۱۱۵٪' },
      { val: 1.25, label: '۱۲۵٪' }
    ];

    function applyPageZoom(zoomVal, opts = {}) {
      let z = parseFloat(zoomVal);
      if (!Number.isFinite(z)) z = 1;
      z = Math.round(Math.max(0.70, Math.min(1.30, z)) * 100) / 100;
      state.settings.pageZoom = z;
      document.documentElement.style.setProperty('--page-zoom', String(z));
      try { localStorage.setItem('coopstock_page_zoom', String(z)); } catch (e) {}
      if (!opts.skipSave) SafeDB.setKV('settings', state.settings);
      syncPageZoomControlsInPlace();
      requestAnimationFrame(() => syncHeaderSpacer());
    }

    function stepPageZoom(delta) {
      const cur = Number(state.settings.pageZoom) || 1;
      applyPageZoom(cur + delta);
    }

    function togglePinchZoom(enabled, opts = {}) {
      const on = enabled !== false;
      state.settings.pinchZoomEnabled = on;
      const vp = document.getElementById('meta-viewport') || document.querySelector('meta[name="viewport"]');
      if (vp) {
        vp.setAttribute('content', on
          ? 'width=device-width, initial-scale=1.0, minimum-scale=0.5, maximum-scale=3.0, user-scalable=yes, viewport-fit=cover, interactive-widget=resizes-content'
          : 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content'
        );
      }
      try { localStorage.setItem('coopstock_pinch_zoom', on ? '1' : '0'); } catch (e) {}
      if (!opts.skipSave) SafeDB.setKV('settings', state.settings);
      syncPageZoomControlsInPlace();
    }

    function syncPageZoomControlsInPlace() {
      const z = Number(state.settings.pageZoom) || 1;
      const pct = Math.round(z * 100);
      const pinchOn = state.settings.pinchZoomEnabled !== false;
      ['modal-page-zoom-box', 'settings-page-zoom-box'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const rng = el.querySelector('.pz-range');
        if (!rng) { renderPageZoomControls(); return; }
        rng.value = String(pct);
        const valEl = el.querySelector('.pz-cur-val');
        if (valEl) valEl.textContent = `${fmtNum(pct)}٪`;
        const rstBtn = el.querySelector('.pz-reset-btn');
        if (rstBtn) rstBtn.classList.toggle('hidden', pct === 100);
        const chk = el.querySelector('.pz-pinch-chk');
        if (chk) chk.checked = pinchOn;
        el.querySelectorAll('.pz-preset').forEach(btn => {
          const pv = parseFloat(btn.getAttribute('data-zoom') || '1');
          btn.classList.toggle('active', Math.abs(z - pv) < 0.03);
        });
      });
    }

    function renderPageZoomControls() {
      const z = Number(state.settings.pageZoom) || 1;
      const pct = Math.round(z * 100);
      const pinchOn = state.settings.pinchZoomEnabled !== false;
      const markup = `
        <div class="font-scale-head">
          <span>${t('زوم فعلی قالب:', 'Page Zoom:', 'Sayfa Yakınlaştırma:')} <strong class="mono pz-cur-val" style="color:var(--accent);">${fmtNum(pct)}٪</strong></span>
          <button type="button" class="btn btn-xs btn-secondary pz-reset-btn ${pct === 100 ? 'hidden' : ''}" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="applyPageZoom(1)">${t('بازنشانی ۱۰۰٪', 'Reset 100%', 'Sıfırla %100')}</button>
        </div>
        <div class="font-scale-slider-row">
          <button type="button" class="btn btn-xs btn-secondary" style="min-width:38px;min-height:30px;padding:0 6px;font-size:0.75rem;" onclick="stepPageZoom(-0.05)" title="${t('کوچک‌نمایی (Zoom Out)', 'Zoom Out', 'Uzaklaştır')}">− 🔍</button>
          <input type="range" class="font-scale-range pz-range" min="70" max="130" step="5" value="${pct}" oninput="applyPageZoom(this.value / 100, { skipSave: true })" onchange="applyPageZoom(this.value / 100)" aria-label="${t('زوم صفحه', 'Page zoom', 'Sayfa yakınlaştırma')}" />
          <button type="button" class="btn btn-xs btn-secondary" style="min-width:38px;min-height:30px;padding:0 6px;font-size:0.75rem;" onclick="stepPageZoom(0.05)" title="${t('بزرگ‌نمایی (Zoom In)', 'Zoom In', 'Yakınlaştır')}">+ 🔍</button>
        </div>
        <div class="font-scale-presets">
          ${PAGE_ZOOM_PRESETS.map(p => {
            const active = Math.abs(z - p.val) < 0.03;
            return `<button type="button" class="font-scale-preset pz-preset ${active ? 'active' : ''}" data-zoom="${p.val}" onclick="applyPageZoom(${p.val})">
              <span class="mono" style="font-size:0.68rem;">${fmtNum(Math.round(p.val * 100))}٪</span>
            </button>`;
          }).join('')}
        </div>
        <label style="display:flex;align-items:center;gap:7px;font-size:0.7rem;color:var(--text-muted);font-weight:700;cursor:pointer;padding-top:2px;">
          <input type="checkbox" class="pz-pinch-chk" ${pinchOn ? 'checked' : ''} onchange="togglePinchZoom(this.checked)" />
          <span>${t('زوم لمسی دو انگشتی در صفحه (Pinch Zoom)', 'Two-finger Pinch Zoom on page', 'İki parmakla yakınlaştırma (Pinch Zoom)')}</span>
        </label>`;
      ['modal-page-zoom-box', 'settings-page-zoom-box'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = markup;
      });
    }
    window.addEventListener('resize', () => syncHeaderSpacer());

    function getFontScaleLabel(sc) {
      const pct = Math.round((Number(sc) || 1) * 100);
      if (pct <= 84) return t('خیلی کوچک', 'Extra Small', 'Çok Küçük');
      if (pct <= 94) return t('کوچک (فشرده)', 'Compact', 'Küçük');
      if (pct <= 104) return t('استاندارد', 'Default', 'Standart');
      if (pct <= 114) return t('بزرگ', 'Large', 'Büyük');
      return t('خیلی بزرگ', 'Extra Large', 'Çok Büyük');
    }

    function applyFontScale(scale, opts = {}) {
      let sc = parseFloat(scale);
      if (!Number.isFinite(sc)) sc = 1;
      sc = Math.round(Math.max(0.75, Math.min(1.30, sc)) * 100) / 100;
      const uiSc = Math.max(0.84, Math.min(1.16, 1 + (sc - 1) * 0.65));
      state.settings.fontScale = sc;
      document.documentElement.style.setProperty('--font-scale', String(sc));
      document.documentElement.style.setProperty('--ui-scale', uiSc.toFixed(3));
      try { localStorage.setItem('coopstock_font_scale', String(sc)); } catch (e) {}
      if (!opts.skipSave) SafeDB.setKV('settings', state.settings);
      syncFontScaleControlsInPlace();
      requestAnimationFrame(() => syncHeaderSpacer());
    }

    function stepFontScale(delta) {
      const cur = Number(state.settings.fontScale) || 1;
      applyFontScale(cur + delta);
    }

    function syncFontScaleControlsInPlace() {
      const sc = Number(state.settings.fontScale) || 1;
      const pct = Math.round(sc * 100);
      const lbl = getFontScaleLabel(sc);
      ['modal-font-scale-box', 'settings-font-scale-box'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const rng = el.querySelector('.font-scale-range');
        if (!rng) { renderFontScaleControls(); return; }
        rng.value = String(pct);
        const valEl = el.querySelector('.fs-cur-val');
        if (valEl) valEl.textContent = `${fmtNum(pct)}٪ (${lbl})`;
        const rstBtn = el.querySelector('.fs-reset-btn');
        if (rstBtn) rstBtn.classList.toggle('hidden', pct === 100);
        el.querySelectorAll('.font-scale-preset').forEach(btn => {
          const pv = parseFloat(btn.getAttribute('data-scale') || '1');
          btn.classList.toggle('active', Math.abs(sc - pv) < 0.03);
        });
      });
    }

    function renderFontScaleControls() {
      const sc = Number(state.settings.fontScale) || 1;
      const pct = Math.round(sc * 100);
      const lbl = getFontScaleLabel(sc);
      const markup = `
        <div class="font-scale-head">
          <span>${t('مقیاس فعلی:', 'Current Scale:', 'Mevcut Ölçek:')} <strong class="mono fs-cur-val" style="color:var(--accent);">${fmtNum(pct)}٪ (${lbl})</strong></span>
          <button type="button" class="btn btn-xs btn-secondary fs-reset-btn ${pct === 100 ? 'hidden' : ''}" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="applyFontScale(1)">${t('بازنشانی ۱۰۰٪', 'Reset 100%', 'Sıfırla %100')}</button>
        </div>
        <div class="font-scale-slider-row">
          <button type="button" class="btn btn-xs btn-secondary" style="width:32px;min-height:30px;padding:0;font-size:0.85rem;" onclick="stepFontScale(-0.05)" title="${t('کوچک‌تر کردن قلم', 'Decrease size', 'Küçült')}">−</button>
          <input type="range" class="font-scale-range" min="75" max="130" step="5" value="${pct}" oninput="applyFontScale(this.value / 100, { skipSave: true })" onchange="applyFontScale(this.value / 100)" aria-label="${t('اندازه قلم', 'Font size', 'Yazı boyutu')}" />
          <button type="button" class="btn btn-xs btn-secondary" style="width:32px;min-height:30px;padding:0;font-size:0.85rem;" onclick="stepFontScale(0.05)" title="${t('بزرگ‌تر کردن قلم', 'Increase size', 'Büyüt')}">+</button>
        </div>
        <div class="font-scale-presets">
          ${FONT_SCALE_PRESETS.map(p => {
            const active = Math.abs(sc - p.val) < 0.03;
            return `<button type="button" class="font-scale-preset ${active ? 'active' : ''}" data-scale="${p.val}" onclick="applyFontScale(${p.val})">
              <span>${p.label}</span>
              <span class="mono" style="font-size:0.6rem;opacity:0.8;">${fmtNum(Math.round(p.val * 100))}٪</span>
            </button>`;
          }).join('')}
        </div>
        <div class="font-scale-preview">
          <span style="font-size:0.75rem;font-weight:700;color:var(--text-muted);">${t('پیش‌نمایش:', 'Preview:', 'Önizleme:')} <strong style="color:var(--text);">${t('ورود ۱۷۱ کارتن ساده', 'Inbound 171 Plain Cartons', 'Giriş 171 Sade Koli')}</strong></span>
          <span class="badge badge-in mono" style="font-size:0.68rem;">${fmtNum(1240)}</span>
        </div>`;
      ['modal-font-scale-box', 'settings-font-scale-box'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = markup;
      });
    }

    function applyLogoMode(mode, opts = {}) {
      const valid = ['default', 'light', 'dark', 'pixelated', 'minimal', 'fancy', 'theme-mono', 'theme-gradient', 'multicolor'];
      const m = valid.includes(mode) ? mode : 'default';
      state.settings.headerLogoMode = m;
      document.documentElement.setAttribute('data-logo-mode', m);
      try { localStorage.setItem('coopstock_header_logo_mode', m); } catch (e) {}
      syncHeaderIconsWithTheme();
      if (!opts.skipSave) SafeDB.setKV('settings', state.settings);
      renderThemeGrids();
    }

    
    /* =========================================================================
       موتور سفارشی‌سازی دستی آیکون صفحه اصلی گوشی (PWA Home Icon) — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    const PWA_ICON_BG_PRESETS = [
      { id: '#ffffff',   fa: 'سفید',     en: 'White',     tr: 'Beyaz',      swatch: '#ffffff' },
      { id: '#090d16',   fa: 'مشکی',     en: 'Black',     tr: 'Siyah',      swatch: '#090d16' },
      { id: '#0f172a',   fa: 'سرمه‌ای',   en: 'Navy',      tr: 'Lacivert',   swatch: '#0f172a' },
      { id: 'grad-gold', fa: 'طلایی',    en: 'Gold',      tr: 'Altın',      swatch: 'linear-gradient(135deg,#fbbf24,#b45309)' },
      { id: '#052e22',   fa: 'زمردی',    en: 'Emerald',   tr: 'Zümrüt',     swatch: '#052e22' },
      { id: '#2a0a12',   fa: 'زرشکی',    en: 'Crimson',   tr: 'Bordo',      swatch: '#2a0a12' },
      { id: 'theme',     fa: 'هم‌تم اپ', en: 'App Theme', tr: 'Tema Rengi', swatch: 'var(--bg)' }
    ];
    const PWA_ICON_FG_MODES = [
      { id: 'multicolor', fa: 'چندرنگ', en: 'Multicolor', tr: 'Çok Renkli', swatch: 'linear-gradient(135deg,#ef4444,#f59e0b,#10b981)' },
      { id: 'gold',       fa: 'طلایی',  en: 'Gold',       tr: 'Altın',      swatch: 'linear-gradient(135deg,#fde68a,#d97706)' },
      { id: 'white',      fa: 'سفید',   en: 'White',      tr: 'Beyaz',      swatch: '#ffffff' },
      { id: 'dark',       fa: 'مشکی',   en: 'Black',      tr: 'Siyah',      swatch: '#0f172a' },
      { id: 'theme',      fa: 'هم‌تم',  en: 'Theme',      tr: 'Tema',       swatch: 'var(--accent)' }
    ];
    const PWA_ICON_SCALES = [
      { id: 'large',    fa: 'بزرگ',           en: 'Large',            tr: 'Büyük',         ratio: 0.76 },
      { id: 'standard', fa: 'استاندارد اندروید', en: 'Android Standard', tr: 'Android Standart', ratio: 0.65 },
      { id: 'compact',  fa: 'ظریف',           en: 'Compact',          tr: 'İnce / Zarif',  ratio: 0.55 }
    ];
    const PWA_CP_SWATCHES = [
      '#ffffff', '#f8fafc', '#fef3c7', '#fde047', '#f59e0b', '#ea580c', '#ef4444', '#be123c',
      '#ec4899', '#a855f7', '#6366f1', '#2563eb', '#0284c7', '#06b6d4', '#0d9488', '#10b981',
      '#84cc16', '#4d7c0f', '#334155', '#1e293b', '#0f172a', '#052e22', '#2a0a12', '#090d16'
    ];

    let _pwaCustomIconDataUrl1024 = '';
    let _pwaCustomIconDataUrl512 = '';
    let _pwaCustomIconDataUrl192 = '';
    let _pwaManifestBlobUrl = '';
    let _deferredInstallPrompt = null;
    let _pwaColorPickerState = { target: 'bg', hex: '#ffffff', h: 210, s: 80, l: 55 };

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      _deferredInstallPrompt = e;
      renderPwaIconCustomizer();
    });

    function isValidHexColor(val) {
      return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
    }

    function normalizeHexColor(val, fallback = '#ffffff') {
      if (!val) return fallback;
      let s = String(val).trim();
      if (!s.startsWith('#')) s = '#' + s;
      if (/^#[0-9a-fA-F]{3}$/.test(s)) {
        s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
      }
      return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : fallback;
    }

    function hexToHsl(hex) {
      const clean = normalizeHexColor(hex, '#3b82f6').slice(1);
      const r = parseInt(clean.slice(0, 2), 16) / 255;
      const g = parseInt(clean.slice(2, 4), 16) / 255;
      const b = parseInt(clean.slice(4, 6), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    function hslToHex(h, s, l) {
      h = ((Number(h) % 360) + 360) % 360;
      s = Math.max(0, Math.min(100, Number(s))) / 100;
      l = Math.max(0, Math.min(100, Number(l))) / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = l - c / 2;
      let r = 0, g = 0, b = 0;
      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }
      const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function resolvePwaIconBgHex(bgVal) {
      if (!bgVal || bgVal === '#ffffff') return '#ffffff';
      if (bgVal === 'grad-gold') return '#d97706';
      if (bgVal === 'theme') {
        const cs = getComputedStyle(document.documentElement);
        return cs.getPropertyValue('--bg').trim() || '#070d19';
      }
      return isValidHexColor(bgVal) ? bgVal.toLowerCase() : '#ffffff';
    }

    function buildPwaIconSvgMarkup(fgMode, renderW = 1024, renderH = 1178) {
      const sym = document.getElementById('coopstock-logo');
      const pShell = sym?.querySelector('.cs-shell-base')?.getAttribute('d') || '';
      const pEye = sym?.querySelector('.cs-eye-layer')?.getAttribute('d') || '';
      const pYolk = sym?.querySelector('.cs-yolk-layer')?.getAttribute('d') || '';
      if (!pShell || !pEye || !pYolk) return '';

      const wAttr = Math.max(256, Math.round(Number(renderW) || 1024));
      const hAttr = Math.max(294, Math.round(Number(renderH) || 1178));

      const cs = getComputedStyle(document.documentElement);
      const accent = cs.getPropertyValue('--accent').trim() || '#3b82f6';
      const logoCol = cs.getPropertyValue('--logo-color').trim() || accent;

      if (fgMode === 'white' || fgMode === 'dark' || fgMode === 'theme' || isValidHexColor(fgMode)) {
        const fillCol = fgMode === 'white'
          ? '#ffffff'
          : (fgMode === 'dark'
            ? '#0f172a'
            : (fgMode === 'theme' ? logoCol : fgMode.toLowerCase()));
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${wAttr}" height="${hAttr}" viewBox="0 0 100 115" shape-rendering="geometricPrecision">
          <path fill-rule="evenodd" fill="${fillCol}" d="${pShell}"/>
          <path fill-rule="evenodd" fill="${fillCol}" d="${pEye}"/>
          <path fill-rule="evenodd" fill="${fillCol}" d="${pYolk}"/>
        </svg>`;
      }

      if (fgMode === 'gold') {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${wAttr}" height="${hAttr}" viewBox="0 0 100 115" shape-rendering="geometricPrecision">
          <defs>
            <linearGradient id="pg-shell" gradientUnits="userSpaceOnUse" x1="25" y1="10" x2="88" y2="96">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="45%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="pg-yolk" gradientUnits="userSpaceOnUse" x1="38" y1="56" x2="76" y2="94">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
          </defs>
          <path fill-rule="evenodd" fill="url(#pg-shell)" d="${pShell}"/>
          <path fill-rule="evenodd" fill="#d97706" d="${pEye}"/>
          <path fill-rule="evenodd" fill="url(#pg-yolk)" d="${pYolk}"/>
        </svg>`;
      }

      return `<svg xmlns="http://www.w3.org/2000/svg" width="${wAttr}" height="${hAttr}" viewBox="0 0 100 115" shape-rendering="geometricPrecision">
        <defs>
          <linearGradient id="pm-base" gradientUnits="userSpaceOnUse" x1="25" y1="10" x2="88" y2="96">
            <stop offset="0%" stop-color="#EA3829"/>
            <stop offset="32%" stop-color="#F59E0B"/>
            <stop offset="62%" stop-color="#EAB308"/>
            <stop offset="100%" stop-color="#10B981"/>
          </linearGradient>
          <radialGradient id="pm-gold" gradientUnits="userSpaceOnUse" cx="22" cy="56" r="38">
            <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.92"/>
            <stop offset="55%" stop-color="#FBBF24" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#FBBF24" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="pm-red" gradientUnits="userSpaceOnUse" cx="50" cy="14" r="34">
            <stop offset="0%" stop-color="#E11D48" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#EF4444" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="pm-green" gradientUnits="userSpaceOnUse" cx="84" cy="74" r="46">
            <stop offset="0%" stop-color="#059669" stop-opacity="0.98"/>
            <stop offset="45%" stop-color="#10B981" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="pm-yolk" gradientUnits="userSpaceOnUse" x1="38" y1="56" x2="76" y2="94">
            <stop offset="0%" stop-color="#FBBF24"/>
            <stop offset="55%" stop-color="#F59E0B"/>
            <stop offset="100%" stop-color="#EA580C"/>
          </linearGradient>
          <linearGradient id="pm-eye" gradientUnits="userSpaceOnUse" x1="40" y1="33" x2="49" y2="42">
            <stop offset="0%" stop-color="#DC2626"/>
            <stop offset="100%" stop-color="#EA580C"/>
          </linearGradient>
        </defs>
        <path fill-rule="evenodd" fill="url(#pm-base)" d="${pShell}"/>
        <path fill-rule="evenodd" fill="url(#pm-gold)" d="${pShell}"/>
        <path fill-rule="evenodd" fill="url(#pm-red)" d="${pShell}"/>
        <path fill-rule="evenodd" fill="url(#pm-green)" d="${pShell}"/>
        <path fill-rule="evenodd" fill="url(#pm-eye)" d="${pEye}"/>
        <path fill-rule="evenodd" fill="url(#pm-yolk)" d="${pYolk}"/>
      </svg>`;
    }

    function renderCustomPwaIconCanvas(size, bgVal, fgMode, scaleId) {
      return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');

        if (bgVal === 'grad-gold') {
          const g = ctx.createLinearGradient(0, 0, size, size);
          g.addColorStop(0, '#fde047');
          g.addColorStop(0.5, '#f59e0b');
          g.addColorStop(1, '#b45309');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = resolvePwaIconBgHex(bgVal);
        }
        ctx.fillRect(0, 0, size, size);

        const scaleObj = PWA_ICON_SCALES.find(s => s.id === scaleId) || PWA_ICON_SCALES[1];
        const targetH = Math.round(size * scaleObj.ratio);
        const targetW = Math.round(targetH * (100 / 115));
        const dx = Math.round((size - targetW) / 2);
        const dy = Math.round((size - targetH) / 2);

        // رستر کردن برداری با وضوح 2x Super-Sampled تا در تمام گوشی‌ها و لانچرها کاملاً شارپ و کریستالی باشد
        const superW = Math.max(1536, targetW * 4);
        const superH = Math.round(superW * (115 / 100));
        const svgMarkup = buildPwaIconSvgMarkup(fgMode, superW, superH);
        if (!svgMarkup) return resolve(canvas.toDataURL('image/png'));

        const img = new Image();
        img.onload = () => {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, dx, dy, targetW, targetH);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(canvas.toDataURL('image/png'));
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
      });
    }

    async function syncCustomPwaIcon() {
      const bgVal = state.settings.pwaIconBg || '#ffffff';
      const fgMode = state.settings.pwaIconFg || 'multicolor';
      const scaleId = state.settings.pwaIconScale || 'standard';

      try {
        localStorage.setItem('coopstock_pwa_icon_cfg', JSON.stringify({ bg: bgVal, fg: fgMode, scale: scaleId }));
      } catch (e) {}

      const [d1024, d512, d192] = await Promise.all([
        renderCustomPwaIconCanvas(1024, bgVal, fgMode, scaleId),
        renderCustomPwaIconCanvas(512, bgVal, fgMode, scaleId),
        renderCustomPwaIconCanvas(192, bgVal, fgMode, scaleId)
      ]);
      if (!d512) return;
      _pwaCustomIconDataUrl1024 = d1024 || d512;
      _pwaCustomIconDataUrl512 = d512;
      _pwaCustomIconDataUrl192 = d192 || d512;

      document.querySelectorAll('.pwa-live-preview-img').forEach(img => {
        img.src = _pwaCustomIconDataUrl512;
      });

      const appleLink = document.querySelector('link[rel="apple-touch-icon"]');
      if (appleLink) appleLink.setAttribute('href', _pwaCustomIconDataUrl192);
      const pngIconLink = document.querySelector('link[rel="icon"][type="image/png"]');
      if (pngIconLink) pngIconLink.setAttribute('href', _pwaCustomIconDataUrl192);

      try {
        const baseHref = window.location.href;
        const startUrl = new URL('./index.html', baseHref).href;
        const scopeUrl = new URL('./', baseHref).href;
        const resolvedBg = resolvePwaIconBgHex(bgVal);
        const themeCol = getComputedStyle(document.documentElement).getPropertyValue('--sys-bar-color').trim() || '#070d19';
        const appLang = getAppLang();

        const dynManifest = {
          id: './?app=coopstock',
          name: 'CoopStock',
          short_name: 'CoopStock',
          description: appLang === 'tr'
            ? 'Akıllı Yumurta Deposu, Finans ve Sürücü Yönetimi'
            : (appLang === 'en'
              ? 'Smart Egg Warehouse, Finance & Driver Management'
              : 'انبارداری هوشمند تخم‌مرغ، مالی و رانندگان'),
          start_url: startUrl,
          scope: scopeUrl,
          display: 'standalone',
          orientation: 'any',
          dir: appLang === 'fa' ? 'rtl' : 'ltr',
          lang: appLang,
          background_color: resolvedBg,
          theme_color: themeCol,
          icons: [
            { src: _pwaCustomIconDataUrl192, sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: _pwaCustomIconDataUrl512, sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: _pwaCustomIconDataUrl1024, sizes: '1024x1024', type: 'image/png', purpose: 'any' },
            { src: _pwaCustomIconDataUrl192, sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: _pwaCustomIconDataUrl512, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        };
        const blob = new Blob([JSON.stringify(dynManifest)], { type: 'application/manifest+json' });
        const newBlobUrl = URL.createObjectURL(blob);
        const manLink = document.querySelector('link[rel="manifest"]');
        if (manLink) {
          manLink.setAttribute('href', newBlobUrl);
          if (_pwaManifestBlobUrl) URL.revokeObjectURL(_pwaManifestBlobUrl);
          _pwaManifestBlobUrl = newBlobUrl;
        }
      } catch (e) {}
    }

    function setPwaIconBg(val) {
      state.settings.pwaIconBg = val || '#ffffff';
      SafeDB.setKV('settings', state.settings);
      renderPwaIconCustomizer();
      syncCustomPwaIcon();
    }

    function setPwaIconFg(val) {
      state.settings.pwaIconFg = val || 'multicolor';
      SafeDB.setKV('settings', state.settings);
      renderPwaIconCustomizer();
      syncCustomPwaIcon();
    }

    function setPwaIconScale(val) {
      state.settings.pwaIconScale = val || 'standard';
      SafeDB.setKV('settings', state.settings);
      renderPwaIconCustomizer();
      syncCustomPwaIcon();
    }

    /* --- پاپ‌آپ یکپارچه و هم‌تم انتخاب رنگ دلخواه (بدون پاپ‌آپ مرورگر) --- */
    function openPwaColorModal(target) {
      const mode = target === 'fg' ? 'fg' : 'bg';
      let initialHex = '#ffffff';
      if (mode === 'bg') {
        const curBg = state.settings.pwaIconBg || '#ffffff';
        initialHex = isValidHexColor(curBg) ? curBg.toLowerCase() : resolvePwaIconBgHex(curBg);
      } else {
        const curFg = state.settings.pwaIconFg || 'multicolor';
        if (isValidHexColor(curFg)) {
          initialHex = curFg.toLowerCase();
        } else if (curFg === 'white') {
          initialHex = '#ffffff';
        } else if (curFg === 'dark') {
          initialHex = '#0f172a';
        } else if (curFg === 'gold') {
          initialHex = '#f59e0b';
        } else {
          const cs = getComputedStyle(document.documentElement);
          initialHex = normalizeHexColor(cs.getPropertyValue('--accent').trim(), '#3b82f6');
        }
      }

      const hsl = hexToHsl(initialHex);
      _pwaColorPickerState = { target: mode, hex: initialHex, h: hsl.h, s: hsl.s, l: hsl.l };

      const titleSpan = document.querySelector('#pwa-cp-title span');
      if (titleSpan) {
        titleSpan.textContent = mode === 'bg'
          ? t('انتخاب رنگ دلخواه پس‌زمینه', 'Custom Background Color', 'Özel Arka Plan Rengi')
          : t('انتخاب رنگ دلخواه لوگوی آیکون', 'Custom Icon Logo Color', 'Özel Simge Logo Rengi');
      }
      const closeBtn = document.getElementById('pwa-cp-close-btn');
      if (closeBtn) closeBtn.textContent = t('بستن', 'Close', 'Kapat');
      const lblH = document.getElementById('pwa-cp-lbl-h');
      if (lblH) lblH.textContent = t('طیف رنگ (Hue)', 'Hue', 'Renk Tonu (Hue)');
      const lblS = document.getElementById('pwa-cp-lbl-s');
      if (lblS) lblS.textContent = t('غلظت رنگ (Saturation)', 'Saturation', 'Doygunluk');
      const lblL = document.getElementById('pwa-cp-lbl-l');
      if (lblL) lblL.textContent = t('روشنایی (Lightness)', 'Lightness', 'Parlaklık');
      const hexLbl = document.getElementById('pwa-cp-hex-lbl');
      if (hexLbl) hexLbl.textContent = t('کد رنگ:', 'HEX:', 'Renk Kodu:');
      const cancelBtn = document.getElementById('pwa-cp-cancel-btn');
      if (cancelBtn) cancelBtn.textContent = t('انصراف', 'Cancel', 'İptal');
      const applyBtn = document.getElementById('pwa-cp-apply-btn');
      if (applyBtn) applyBtn.textContent = t('تأیید و اعمال رنگ', 'Apply Color', 'Rengi Uygula');

      const modal = document.getElementById('pwa-color-modal');
      if (modal) modal.classList.remove('hidden');
      syncPwaColorModalUI();
    }

    function closePwaColorModal() {
      const modal = document.getElementById('pwa-color-modal');
      if (modal) modal.classList.add('hidden');
    }

    function selectPwaCpSwatch(hex) {
      const clean = normalizeHexColor(hex, '#ffffff');
      const hsl = hexToHsl(clean);
      _pwaColorPickerState.hex = clean;
      _pwaColorPickerState.h = hsl.h;
      _pwaColorPickerState.s = hsl.s;
      _pwaColorPickerState.l = hsl.l;
      syncPwaColorModalUI();
    }

    function onPwaColorSliderInput() {
      const h = Number(document.getElementById('pwa-cp-range-h')?.value ?? 210);
      const s = Number(document.getElementById('pwa-cp-range-s')?.value ?? 80);
      const l = Number(document.getElementById('pwa-cp-range-l')?.value ?? 55);
      _pwaColorPickerState.h = h;
      _pwaColorPickerState.s = s;
      _pwaColorPickerState.l = l;
      _pwaColorPickerState.hex = hslToHex(h, s, l);
      syncPwaColorModalUI(true);
    }

    function onPwaColorHexInput(raw) {
      const s = String(raw || '').trim();
      const withHash = s.startsWith('#') ? s : '#' + s;
      if (/^#[0-9a-fA-F]{6}$/.test(withHash)) {
        const clean = withHash.toLowerCase();
        const hsl = hexToHsl(clean);
        _pwaColorPickerState.hex = clean;
        _pwaColorPickerState.h = hsl.h;
        _pwaColorPickerState.s = hsl.s;
        _pwaColorPickerState.l = hsl.l;
        syncPwaColorModalUI(false, true);
      }
    }

    async function syncPwaColorModalUI(fromSlider = false, fromHexInput = false) {
      const { target, hex, h, s, l } = _pwaColorPickerState;

      const palEl = document.getElementById('pwa-cp-palette');
      if (palEl) {
        palEl.innerHTML = PWA_CP_SWATCHES.map(sw => `
          <button type="button" class="pwa-cp-chip ${sw.toLowerCase() === hex.toLowerCase() ? 'active' : ''}"
                  style="background:${sw};" title="${sw.toUpperCase()}"
                  onclick="selectPwaCpSwatch('${sw}')"></button>
        `).join('');
      }

      const rh = document.getElementById('pwa-cp-range-h');
      const rs = document.getElementById('pwa-cp-range-s');
      const rl = document.getElementById('pwa-cp-range-l');
      if (!fromSlider) {
        if (rh) rh.value = h;
        if (rs) rs.value = s;
        if (rl) rl.value = l;
      }
      if (rs) {
        rs.style.background = `linear-gradient(to right, ${hslToHex(h, 0, l)}, ${hslToHex(h, 100, l)})`;
      }
      if (rl) {
        rl.style.background = `linear-gradient(to right, #000000, ${hslToHex(h, s, 50)}, #ffffff)`;
      }

      const vh = document.getElementById('pwa-cp-val-h');
      const vs = document.getElementById('pwa-cp-val-s');
      const vl = document.getElementById('pwa-cp-val-l');
      if (vh) vh.textContent = `${h}°`;
      if (vs) vs.textContent = `${s}%`;
      if (vl) vl.textContent = `${l}%`;

      const dot = document.getElementById('pwa-cp-live-dot');
      if (dot) dot.style.background = hex;

      const hexInp = document.getElementById('pwa-cp-hex-input');
      if (hexInp && !fromHexInput) hexInp.value = hex.toUpperCase();

      const previewBg = target === 'bg' ? hex : (state.settings.pwaIconBg || '#ffffff');
      const previewFg = target === 'fg' ? hex : (state.settings.pwaIconFg || 'multicolor');
      const previewScale = state.settings.pwaIconScale || 'standard';
      const dataUrl = await renderCustomPwaIconCanvas(512, previewBg, previewFg, previewScale);
      if (dataUrl) {
        const sq = document.getElementById('pwa-cp-prev-sq');
        const ci = document.getElementById('pwa-cp-prev-ci');
        if (sq) sq.src = dataUrl;
        if (ci) ci.src = dataUrl;
      }
    }

    function applyPwaColorModal() {
      const { target, hex } = _pwaColorPickerState;
      if (target === 'bg') {
        setPwaIconBg(hex);
      } else {
        setPwaIconFg(hex);
      }
      closePwaColorModal();
      showToast(t('رنگ سفارشی آیکون اعمال شد', 'Custom icon color applied', 'Özel simge rengi uygulandı'));
    }

    async function downloadCustomPwaIconPng() {
      const bgVal = state.settings.pwaIconBg || '#ffffff';
      const fgMode = state.settings.pwaIconFg || 'multicolor';
      const scaleId = state.settings.pwaIconScale || 'standard';
      const hdUrl = _pwaCustomIconDataUrl1024 || await renderCustomPwaIconCanvas(1024, bgVal, fgMode, scaleId);
      if (!hdUrl) return;
      const a = document.createElement('a');
      a.href = hdUrl;
      a.download = buildExportFileName('App-Icon-HD', 'png');
      a.click();
      showToast(t(
        'آیکون Ultra-HD (۱۰۲۴×۱۰۲۴) با کیفیت کریستالی ذخیره شد',
        'Ultra-HD 1024×1024 PNG icon downloaded',
        'Ultra-HD 1024×1024 PNG simge indirildi'
      ));
    }

    async function triggerPwaInstallOrGuide() {
      if (_deferredInstallPrompt) {
        try {
          _deferredInstallPrompt.prompt();
          const res = await _deferredInstallPrompt.userChoice;
          if (res && res.outcome === 'accepted') {
            _deferredInstallPrompt = null;
            showToast(t(
              'برنامه با آیکون جدید در حال نصب روی صفحه اصلی است',
              'Installing app with the new icon to your home screen',
              'Uygulama yeni simgeyle ana ekrana yükleniyor'
            ));
            return;
          }
        } catch (e) {}
      }
      showToast(t(
        'اگر میان‌بر قبلی روی صفحه است، یک‌بار حذفش کنید و از منوی مرورگر «افزودن به صفحه اصلی (Add to Home Screen)» را بزنید.',
        'If an old CoopStock shortcut is on your home screen, remove it first, then tap "Add to Home Screen" in your browser menu.',
        'Ana ekranınızda eski CoopStock kısayolu varsa önce kaldırın, ardından tarayıcı menüsünden "Ana Ekrana Ekle" seçeneğine dokunun.'
      ));
    }

    function renderPwaIconCustomizer() {
      const bgVal = state.settings.pwaIconBg || '#ffffff';
      const fgMode = state.settings.pwaIconFg || 'multicolor';
      const scaleId = state.settings.pwaIconScale || 'standard';

      const isPresetBg = PWA_ICON_BG_PRESETS.some(p => p.id === bgVal);
      const customBgHex = isValidHexColor(bgVal) ? bgVal.toLowerCase() : '#ffffff';

      const isPresetFg = PWA_ICON_FG_MODES.some(f => f.id === fgMode);
      const customFgHex = isValidHexColor(fgMode) ? fgMode.toLowerCase() : '#3b82f6';

      const previewSrc = _pwaCustomIconDataUrl512 || './icon-maskable-512.png';

      const cardTitle = t(
        'آیکون برنامه در صفحه اصلی گوشی',
        'Home Screen App Icon',
        'Ana Ekran Uygulama Simgesi'
      );
      ['modal-pwa-icon-title', 'settings-pwa-icon-title'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = cardTitle;
      });

      const squircleLbl = t('مربع گوشی', 'Squircle', 'Kare İkon');
      const circleLbl = t('دایره / پیکسل', 'Circle / Pixel', 'Daire / Pixel');

      const sec1Title = t('۱. رنگ پس‌زمینه آیکون', '1. Icon Background Color', '1. Simge Arka Plan Rengi');
      const sec2Title = t('۲. رنگ لوگوی داخل آیکون', '2. Inner Logo Color', '2. İç Logo Rengi');
      const sec3Title = t('۳. اندازه لوگو داخل کادر', '3. Logo Size Inside Frame', '3. Çerçeve İçi Logo Boyutu');

      const customLbl = t('دلخواه', 'Custom', 'Özel');
      const dlLbl = t('دانلود PNG (۱۰۲۴×۱۰۲۴ HD)', 'Download PNG (1024×1024 HD)', 'PNG İndir (1024×1024 HD)');
      const guideLbl = _deferredInstallPrompt
        ? t('نصب روی صفحه اصلی', 'Install to Home Screen', 'Ana Ekrana Yükle')
        : t('راهنمای بروزرسانی آیکون', 'How to Update Icon', 'Simge Güncelleme Rehberi');

      const hintHtml = t(
        '<strong>نکته مهم اندروید:</strong> این تغییر بلافاصله روی برنامه فعال می‌شود. اگر میان‌بر <strong>CoopStock</strong> را از قبل روی صفحه اصلی دارید، اندروید آیکون قبلی را کش نگه می‌دارد؛ کافی است میان‌بر قبلی را حذف کنید و دوباره گزینه <strong>افزودن به صفحه اصلی (Add to Home Screen)</strong> مرورگر را بزنید — یا با دکمه <strong>دانلود PNG</strong> بالا، آیکون را مستقیماً در لانچر گوشی (مثل Smart Launcher) جایگزین کنید.',
        '<strong>Android Tip:</strong> This update applies immediately. If you already have an older <strong>CoopStock</strong> shortcut on your home screen, Android caches the previous icon—simply remove the old shortcut and tap <strong>Add to Home Screen</strong> in your browser menu again, or tap <strong>Download PNG</strong> above to replace the icon directly in your launcher (such as Smart Launcher).',
        '<strong>Android İpucu:</strong> Bu değişiklik anında etkinleşir. Ana ekranınızda eski bir <strong>CoopStock</strong> kısayolu varsa Android eski simgeyi önbellekte tutar; eski kısayolu kaldırıp tarayıcı menüsünden yeniden <strong>Ana Ekrana Ekle</strong> seçeneğine dokunun veya yukarıdaki <strong>PNG İndir</strong> düğmesiyle simgeyi doğrudan başlatıcınızda (ör. Smart Launcher) değiştirin.'
      );

      const markup = `
        <div class="pwa-icon-stage">
          <div class="pwa-home-item">
            <img class="pwa-home-ic squircle pwa-live-preview-img" src="${previewSrc}" alt="CoopStock Squircle" />
            <span class="pwa-home-lbl">CoopStock</span>
            <span class="pwa-home-shape-tag">${squircleLbl}</span>
          </div>
          <div class="pwa-home-item">
            <img class="pwa-home-ic circle pwa-live-preview-img" src="${previewSrc}" alt="CoopStock Circle" />
            <span class="pwa-home-lbl">CoopStock</span>
            <span class="pwa-home-shape-tag">${circleLbl}</span>
          </div>
        </div>

        <div class="pwa-sub-label">
          <span>${sec1Title}</span>
          <span class="mono" style="font-size:0.63rem;direction:ltr;">${escapeHtml(bgVal.toUpperCase())}</span>
        </div>
        <div class="pwa-swatch-grid">
          ${PWA_ICON_BG_PRESETS.map(p => `
            <button type="button" class="pwa-swatch-btn ${bgVal === p.id ? 'active' : ''}" onclick="setPwaIconBg('${p.id}')">
              <span class="pwa-swatch-dot" style="background:${p.swatch};"></span>
              <span>${t(p.fa, p.en, p.tr)}</span>
            </button>
          `).join('')}
          <button type="button" class="pwa-swatch-btn custom-trigger ${!isPresetBg ? 'active' : ''}" onclick="openPwaColorModal('bg')">
            <span class="pwa-swatch-dot" style="background:${customBgHex};"></span>
            <span>${customLbl}</span>
          </button>
        </div>

        <div class="pwa-sub-label">
          <span>${sec2Title}</span>
          <span class="mono" style="font-size:0.63rem;direction:ltr;">${escapeHtml(fgMode.toUpperCase())}</span>
        </div>
        <div class="pwa-fg-grid">
          ${PWA_ICON_FG_MODES.map(f => `
            <button type="button" class="pwa-swatch-btn ${fgMode === f.id ? 'active' : ''}" onclick="setPwaIconFg('${f.id}')">
              <span class="pwa-swatch-dot" style="background:${f.swatch};"></span>
              <span>${t(f.fa, f.en, f.tr)}</span>
            </button>
          `).join('')}
          <button type="button" class="pwa-swatch-btn custom-trigger ${!isPresetFg ? 'active' : ''}" onclick="openPwaColorModal('fg')">
            <span class="pwa-swatch-dot" style="background:${customFgHex};"></span>
            <span>${customLbl}</span>
          </button>
        </div>

        <div class="pwa-sub-label"><span>${sec3Title}</span></div>
        <div class="pwa-scale-grid">
          ${PWA_ICON_SCALES.map(s => `
            <button type="button" class="pwa-swatch-btn ${scaleId === s.id ? 'active' : ''}" onclick="setPwaIconScale('${s.id}')">${t(s.fa, s.en, s.tr)}</button>
          `).join('')}
        </div>

        <div class="grid-2 pwa-action-row">
          <button type="button" class="btn btn-xs btn-primary" onclick="downloadCustomPwaIconPng()">
            <svg class="ic ic-sm"><use href="#ic-download"/></svg> <span>${dlLbl}</span>
          </button>
          <button type="button" class="btn btn-xs btn-secondary" onclick="triggerPwaInstallOrGuide()">
            <svg class="ic ic-sm"><use href="#ic-share"/></svg> <span>${guideLbl}</span>
          </button>
        </div>

        <div class="pwa-icon-hint">${hintHtml}</div>
      `;

      ['modal-pwa-icon-box', 'settings-pwa-icon-box'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = markup;
      });
    }
    function applyBgPattern(mode) {
      const m = (mode === 'plain') ? 'plain' : 'logo-pattern';
      state.settings.bgPattern = m;
      document.documentElement.setAttribute('data-bg-pattern', m);
      try { localStorage.setItem('coopstock_bg_pattern', m); } catch (e) {}
      const layer = document.getElementById('cs-bg-pattern');
      if (!layer) return;
      if (m === 'plain') {
        layer.style.backgroundImage = 'none';
        return;
      }
      const isDark = (state.settings.theme || 'dark-blue').startsWith('dark-') || (state.settings.theme || '').startsWith('soft-');
      const cs = getComputedStyle(document.documentElement);
      const accentHex = (cs.getPropertyValue('--accent').trim() || (isDark ? '#60a5fa' : '#1d4ed8'));
      const op = isDark ? '0.06' : '0.05';
      const p1 = 'M 31.2 29.5 C 32.8 19.6, 39.8 10.6, 46.8 6.8 C 48.2 6.1, 49.4 6.7, 49.2 8.4 C 49.0 10.2, 48.9 11.5, 49.8 12.1 C 51.0 12.8, 55.6 11.4, 58.6 11.8 C 60.2 12.0, 60.5 13.3, 59.6 14.8 C 58.7 16.3, 58.4 17.1, 59.3 17.7 C 60.4 18.4, 62.5 17.8, 63.5 18.6 C 64.5 19.4, 64.1 21.1, 62.7 22.9 C 61.5 24.4, 61.7 25.4, 63.5 26.6 C 75.6 34.4, 84.5 46.6, 88.2 59.4 C 91.6 70.8, 90.3 83.2, 84.0 93.2 C 77.6 103.4, 67.2 108.5, 55.7 108.5 C 43.8 108.5, 33.2 102.6, 26.8 93.2 C 20.6 84.0, 18.6 71.4, 20.3 56.8 C 20.9 51.6, 20.7 49.6, 18.6 48.4 C 16.2 47.0, 12.8 46.4, 10.5 46.0 C 9.5 45.8, 9.6 45.0, 10.6 44.2 C 14.8 40.8, 21.2 37.0, 26.4 34.6 C 29.1 33.3, 30.5 31.8, 31.2 29.5 Z M 49.6 25.4 C 38.8 25.4, 30.0 35.2, 26.2 50.4 C 22.6 64.4, 23.6 78.8, 30.2 89.0 C 36.8 99.0, 46.4 103.6, 55.7 103.6 C 65.2 103.6, 74.8 99.0, 81.2 88.8 C 87.6 78.6, 87.6 64.2, 82.8 51.8 C 76.2 34.8, 62.2 25.4, 49.6 25.4 Z';
      const p2 = 'M 43.4 31.35 A 4.95 4.95 0 1 1 43.4 41.25 A 4.95 4.95 0 1 1 43.4 31.35 Z';
      const p3 = 'M 56.85 55.45 A 19.05 19.05 0 1 1 56.85 93.55 A 19.05 19.05 0 1 1 56.85 55.45 Z M 50.3 60.6 C 44.6 63.6, 41.6 70.0, 42.3 77.2 C 43.1 84.8, 49.4 90.4, 58.2 90.6 C 59.7 90.6, 60.2 89.8, 58.6 89.3 C 51.4 87.3, 46.2 81.8, 45.2 74.8 C 44.3 68.6, 46.7 63.6, 50.7 61.1 C 51.3 60.7, 50.9 60.3, 50.3 60.6 Z';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">` +
        `<g transform="translate(18,12) rotate(-18 50 57) scale(0.46)" fill="${accentHex}" fill-opacity="${op}" fill-rule="evenodd">` +
        `<path d="${p1}"/><path d="${p2}"/><path d="${p3}"/></g>` +
        `<g transform="translate(98,88) rotate(-18 50 57) scale(0.46)" fill="${accentHex}" fill-opacity="${op}" fill-rule="evenodd">` +
        `<path d="${p1}"/><path d="${p2}"/><path d="${p3}"/></g></svg>`;
      layer.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
    function setBgPattern(mode) {
      applyBgPattern(mode);
      if (typeof saveAll === 'function') saveAll();
      renderBgPatternControls();
      showToast(mode === 'plain' ? t('پس‌زمینه ساده فعال شد', 'Plain background enabled', 'Düz arka plan etkinleştirildi') : t('پترن لوگوی هم‌رنگ تم فعال شد', 'Theme-colored logo pattern enabled', 'Tema renkli logo deseni etkinleştirildi'));
    }
    function renderBgPatternControls() {
      const cur = (state.settings.bgPattern === 'plain') ? 'plain' : 'logo-pattern';
      const opts = [
        {
          id: 'logo-pattern',
          label: t('پترن لوگو (هم‌رنگ تم)', 'Logo Pattern (Theme Color)', 'Logo Deseni (Tema Rengi)'),
          icon: '<svg width="16" height="18"><use href="#coopstock-logo-theme"/></svg>'
        },
        {
          id: 'plain',
          label: t('ساده (بدون پترن)', 'Plain (No Pattern)', 'Düz (Desensiz)'),
          icon: '<span style="width:14px;height:14px;border-radius:4px;background:var(--surface-2);border:1px solid var(--border-strong);display:inline-block;"></span>'
        }
      ];
      const markup = opts.map(o => `
        <button type="button" class="bg-pattern-opt ${cur === o.id ? 'active' : ''}" onclick="setBgPattern('${o.id}')">
          <span class="bg-pattern-swatch">${o.icon}</span>
          <span>${o.label}</span>
        </button>`).join('');
      ['settings-bg-pattern-box', 'modal-bg-pattern-box'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = markup;
      });
    }

    function renderThemeGrids() {
      const mk = (list) => list.map(t => `
        <button type="button" class="theme-chip ${state.settings.theme === t.id ? 'active' : ''}" onclick="applyTheme('${t.id}')">
          <span class="theme-dot" style="background:${t.color};"></span><span>${t.name}</span>
        </button>`).join('');
      ['modal-themes-dark', 'settings-themes-dark'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mk(THEMES_DARK); });
      ['modal-themes-dark-soft', 'settings-themes-dark-soft'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mk(THEMES_DARK_SOFT); });
      ['modal-themes-light', 'settings-themes-light'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mk(THEMES_LIGHT); });
      const curMode = state.settings.headerLogoMode || 'default';
      const mkLm = LOGO_MODES.map(m => `
        <button type="button" class="icon-pack-card ${curMode === m.id ? 'active' : ''}" onclick="applyLogoMode('${m.id}')">
          <span class="icon-pack-preview ${m.cls}">
            <svg class="ic" style="width:20px;height:20px;"><use href="#coopstock-logo"/></svg>
          </span>
          <span style="font-size:0.6875rem;font-weight:800;">${t(m.name, m.id.charAt(0).toUpperCase() + m.id.slice(1), m.id === 'default' ? 'Varsayılan' : m.id === 'light' ? 'Açık' : m.id === 'dark' ? 'Koyu' : m.id === 'pixelated' ? 'Piksel' : m.id === 'minimal' ? 'Minimal' : 'Fantastik')}</span>
        </button>`).join('');
      ['modal-logo-modes', 'settings-logo-modes'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mkLm; });
      if (typeof renderBgPatternControls === 'function') renderBgPatternControls();
      renderFontScaleControls();
      renderPageZoomControls();
      renderPwaIconCustomizer();
    }
    function openThemeModal() { renderThemeGrids(); document.getElementById('theme-modal').classList.remove('hidden'); }
    function toggleFeaturesAccordion() { const el = document.getElementById('app-features-acc'); if (el) { el.classList.toggle('open'); if (el.classList.contains('open')) renderAppFeatures(); } }


    /* =========================================================================
       ۴.۲. موتور جستجوی سراسری در کل اپلیکیشن (نسخه ۶.۶.۰)
       ========================================================================= */
    function toggleGlobalSearch() {
      const bar = document.getElementById('global-search-bar');
      const inp = document.getElementById('global-search-input');
      const btn = document.getElementById('btn-global-search');
      if (!bar) return;
      const isOpen = bar.classList.toggle('open');
      if (btn) btn.classList.toggle('active', isOpen);
      if (isOpen) {
        setTimeout(() => { if (inp) inp.focus(); }, 140);
        if (inp && inp.value.trim()) runGlobalSearch();
      } else {
        closeGlobalSearch();
      }
    }
    function closeGlobalSearch() {
      document.getElementById('global-search-bar')?.classList.remove('open');
      document.getElementById('btn-global-search')?.classList.remove('active');
      const res = document.getElementById('global-search-results');
      if (res) { res.innerHTML = ''; res.classList.add('hidden'); }
      if (typeof syncHeaderSpacer === 'function') {
        syncHeaderSpacer();
        setTimeout(syncHeaderSpacer, 260);
      }
    }
    function runGlobalSearch() {
      const inp = document.getElementById('global-search-input');
      const box = document.getElementById('global-search-results');
      if (!inp || !box) return;
      const raw = inp.value.trim();
      const q = normalizeFaText(raw);
      if (!q) { box.innerHTML = ''; box.classList.add('hidden'); return; }

      // ۱. ثبت‌ها (ورود، خروج، انتقال، ضایعات)
      const recHits = state.records.filter(r => {
        if (!r) return false;
        const fromW = r.fromWarehouseId ? getWhById(r.fromWarehouseId).name : '';
        const toW = r.toWarehouseId ? getWhById(r.toWarehouseId).name : '';
        const moveKw = r.op === 'move' ? 'جابه‌جایی جابجایی بارچینی داخلی کارگر ' + formatVehicleDisplay(r) : '';
        const hay = normalizeFaText(`${r.op} ${moveKw} ${r.qty} ${r.cargo||''} ${r.weight||''} ${r.driver||''} ${r.driverPhone||''} ${r.plate||''} ${r.farm||''} ${r.seller||''} ${r.buyer||''} ${r.exitSlipNo||''} ${fromW} ${toW} ${r.wasteReason||''} ${r.wasteResp||''} ${r.date||''} ${r.notes||''}`);
        return hay.includes(q);
      }).slice(0, 6);

      // ۲. رانندگان
      const drvHits = getAllUniqueDriverNames().filter(name => {
        const reg = findRegisteredDriver(name);
        const hay = normalizeFaText(`${name} ${reg?.phone||''} ${reg?.plate||''} ${reg?.vehicleBrand||''}`);
        return hay.includes(q);
      }).slice(0, 5);

      // ۳. خریداران
      const buyHits = getAllUniqueBuyerNames().filter(name => {
        const reg = findRegisteredBuyer(name);
        const hay = normalizeFaText(`${name} ${reg?.phone||''} ${reg?.notes||''}`);
        return hay.includes(q);
      }).slice(0, 5);

      // ۴. اسناد مالی (واریزی‌ها و بدهی‌های دستی)
      const payHits = state.payments.filter(p => {
        const hay = normalizeFaText(`${p.driver||'کارگران'} ${p.amount} ${p.method||''} ${p.date||''} ${p.notes||''}`);
        return hay.includes(q);
      }).slice(0, 4);
      const mdHits = state.manualDebts.filter(d => {
        const hay = normalizeFaText(`${d.driver||'کارگران'} ${d.amount} ${d.category||''} ${d.date||''} ${d.notes||''}`);
        return hay.includes(q);
      }).slice(0, 4);

      const total = recHits.length + drvHits.length + buyHits.length + payHits.length + mdHits.length;
      if (!total) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">نتیجه‌ای برای «${escapeHtml(raw)}» پیدا نشد.</div>`;
        box.classList.remove('hidden');
        return;
      }

      let out = '';
      if (recHits.length) {
        out += `<div class="gs-group-title"><span>ثبت‌های انبار</span><span class="mono">${fmtNum(recHits.length)}</span></div>`;
        out += recHits.map(r => {
          const opLbl = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابه‌جایی' : 'ضایعات';
          const bdgCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : r.op === 'transfer' ? 'badge-transfer' : r.op === 'move' ? 'badge-move' : 'badge-waste';
          const sub = r.op === 'move' ? [formatVehicleDisplay(r), fmtNum(r.workerCost || 0) + ' ت'].filter(Boolean).join(' • ') : [r.driver, r.buyer, r.farm, r.plate ? formatPlateDisplay(r.plate) : ''].filter(Boolean).slice(0, 2).join(' • ');
          const gsQtyTxt = r.op === 'move' ? (Number(r.qty) > 0 ? fmtQty(r.qty) : formatVehicleDisplay(r)) : fmtQty(r.op==='waste'?getRecordWasteEggs(r)/180:r.qty);
          return `<button type="button" class="gs-item" onclick="closeGlobalSearch(); openRecordPreviewModal('${r.id}')">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span class="badge ${bdgCls}" style="flex-shrink:0;">${opLbl} ${gsQtyTxt}</span>
              <span class="truncate" style="font-size:0.7188rem;">${escapeHtml(sub || r.cargo || 'ساده')}</span>
            </div>
            <span class="ltr mono" style="font-size:0.6562rem;color:var(--text-muted);flex-shrink:0;">${toFaDigits(r.date)}</span>
          </button>`;
        }).join('');
      }
      if (drvHits.length) {
        out += `<div class="gs-group-title"><span>رانندگان</span><span class="mono">${fmtNum(drvHits.length)}</span></div>`;
        out += drvHits.map(name => {
          const st = calcDriverStats(name);
          return `<button type="button" class="gs-item" onclick="closeGlobalSearch(); openDriverProfileModal('${escapeJsStr(name)}')">
            <span style="font-size:0.75rem;font-weight:800;">${escapeHtml(name)}</span>
            <span class="mono" style="font-size:0.6875rem;">${fmtBalanceText(st.balance)}</span>
          </button>`;
        }).join('');
      }
      if (buyHits.length) {
        out += `<div class="gs-group-title"><span>خریداران</span><span class="mono">${fmtNum(buyHits.length)}</span></div>`;
        out += buyHits.map(name => {
          const st = calcBuyerStats(name);
          return `<button type="button" class="gs-item" onclick="closeGlobalSearch(); openBuyerProfileModal('${escapeJsStr(name)}')">
            <span style="font-size:0.75rem;font-weight:800;">${escapeHtml(name)}</span>
            <span class="mono" style="font-size:0.6875rem;color:var(--accent);">${fmtQty(st.totalCartons)} کارتن</span>
          </button>`;
        }).join('');
      }
      if (payHits.length || mdHits.length) {
        out += `<div class="gs-group-title"><span>اسناد مالی</span><span class="mono">${fmtNum(payHits.length + mdHits.length)}</span></div>`;
        out += payHits.map(p => `<button type="button" class="gs-item" onclick="closeGlobalSearch(); openPaymentModal('${p.id}')">
          <span style="font-size:0.7188rem;"><span class="badge badge-in">واریزی</span> ${escapeHtml(p.target==='driver'?p.driver:'کارگران')}</span>
          <strong class="mono" style="font-size:0.7188rem;color:var(--in);">${fmtNum(p.amount)} ت</strong>
        </button>`).join('');
        out += mdHits.map(d => `<button type="button" class="gs-item" onclick="closeGlobalSearch(); openManualDebtModal('${d.id}')">
          <span style="font-size:0.7188rem;"><span class="badge badge-out">بدهی دستی</span> ${escapeHtml(d.target==='driver'?d.driver:'کارگران')}</span>
          <strong class="mono" style="font-size:0.7188rem;color:var(--out);">${fmtNum(d.amount)} ت</strong>
        </button>`).join('');
      }
      box.innerHTML = out;
      box.classList.remove('hidden');
    }


    /* =========================================================================
       CoopStock v8.10.10 — موتور انیمیشن‌های فیزیکی، شمارنده نرم، نمودار SVG و Motion Level
       ========================================================================= */
    function getEffectiveMotionLevel() {
      const pref = (state.settings && state.settings.motionLevel) || 'standard';
      if (pref === 'off') return 'off';
      try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
      } catch (e) {}
      return pref;
    }

    function applyMotionLevel(level) {
      const valid = ['standard', 'gentle', 'off'].includes(level) ? level : 'standard';
      if (state.settings) state.settings.motionLevel = valid;
      document.documentElement.setAttribute('data-motion', valid);
      ['standard', 'gentle', 'off'].forEach(m => {
        document.getElementById('mot-btn-' + m)?.classList.toggle('active', m === valid);
      });
    }

    function setMotionLevel(level) {
      applyMotionLevel(level);
      SafeDB.setKV('settings', state.settings);
      updateNavSpringPills();
      const lbl = level === 'off'
        ? t('انیمیشن‌ها خاموش شد', 'Animations turned off', 'Animasyonlar kapatıldı')
        : level === 'gentle'
          ? t('حالت انیمیشن ملایم فعال شد', 'Gentle motion mode enabled', 'Hafif hareket modu etkin')
          : t('حالت انیمیشن استاندارد فعال شد', 'Standard motion mode enabled', 'Standart hareket modu etkin');
      showToast(lbl);
    }

    function positionSpringPill(containerId, pillId, activeBtnId) {
      const wrap = document.getElementById(containerId);
      const pill = document.getElementById(pillId);
      const btn = document.getElementById(activeBtnId);
      if (!wrap || !pill || !btn) return;
      const wW = wrap.clientWidth;
      const bW = btn.offsetWidth;
      if (wW <= 0 || bW <= 0) {
        pill.style.opacity = '0';
        return;
      }
      const rawLeft = btn.offsetLeft;
      const clampedLeft = Math.max(0, Math.min(wW - bW, rawLeft));
      pill.style.opacity = '1';
      pill.style.width = `${Math.round(bW)}px`;
      pill.style.transform = `translate3d(${Math.round(clampedLeft)}px, 0, 0)`;
    }

    function updateNavSpringPills() {
      requestAnimationFrame(() => {
        positionSpringPill('main-bottom-nav', 'bnav-spring-pill', 'nav-' + (state.tab || 'dash'));
      });
    }

    function applyStaggerAnimation(containerSelector) {
      if (getEffectiveMotionLevel() === 'off') return;
      const root = document.querySelector(containerSelector);
      if (!root) return;
      const items = root.querySelectorAll(':scope > .card, :scope > .dash-bento-grid > .card, :scope > .dash-fin-row > .card, :scope > .fx-strip-card, .tx-card, .tx-item');
      items.forEach((el, idx) => {
        if (idx > 14) return;
        el.style.setProperty('--stagger-i', String(idx));
        el.classList.remove('stagger-in');
        void el.offsetWidth;
        el.classList.add('stagger-in');
      });
    }

    function animateNumberElement(el, targetVal, formatterFn) {
      if (!el) return;
      const target = Number(targetVal) || 0;
      const formattedFinal = formatterFn(target);
      const motion = getEffectiveMotionLevel();
      const prevRaw = el.dataset.animVal;
      el.dataset.animVal = String(target);
      if (motion === 'off' || prevRaw === undefined || Number(prevRaw) === target) {
        el.textContent = formattedFinal;
        return;
      }
      const start = Number(prevRaw) || 0;
      const dur = motion === 'gentle' ? 210 : 320;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = start + (target - start) * eased;
        el.textContent = formatterFn(Number.isInteger(target) ? Math.round(cur) : cur);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = formattedFinal;
      };
      requestAnimationFrame(step);
    }

    function renderDashboardVisualGauges(s, fifo) {
      const box = document.getElementById('dash-gauges-body');
      const badge = document.getElementById('dash-gauges-badge');
      if (!box) return;

      let totalCap = 0;
      if (state.activeWarehouseId === 'all') {
        totalCap = (state.warehouses || []).reduce((acc, w) => acc + (parseNum(w.capacity) || 0), 0);
      } else {
        const wh = getWhById(state.activeWarehouseId);
        totalCap = parseNum(wh?.capacity) || 0;
      }
      const curStock = Math.max(0, Number(s.stock) || 0);
      const capPct = totalCap > 0
        ? Math.min(100, Math.max(0, Math.round((curStock / totalCap) * 100)))
        : (curStock > 0 ? Math.min(100, Math.max(15, Math.round((curStock / Math.max(curStock * 1.35, 500)) * 100))) : 0);
      const capCol = capPct >= 90 ? 'var(--out)' : capPct >= 70 ? 'var(--waste)' : 'var(--accent)';
      const capSub = totalCap > 0
        ? `${fmtQty(curStock)} / ${fmtQty(totalCap)} ${t('کارتن', 'cartons', 'koli')}`
        : `${fmtQty(curStock)} ${t('کارتن موجود', 'cartons in stock', 'koli stok')}`;

      const rMax = Math.max(1, Number(state.settings.fifoRedDays) || 7);
      const gMax = Math.max(1, Number(state.settings.fifoGreenDays) || 3);
      let freshPct = 100;
      let freshCol = 'var(--in)';
      let freshSub = t('بدون بار مانده', 'No aged stock', 'Bekleyen stok yok');
      if (fifo && fifo.oldest && curStock > 0) {
        const age = Math.max(0, Number(fifo.oldest.ageDays) || 0);
        freshPct = Math.max(8, Math.min(100, Math.round(100 - (age / (rMax + 2)) * 85)));
        freshCol = age <= gMax ? 'var(--in)' : age < rMax ? 'var(--waste)' : 'var(--out)';
        freshSub = `${t('قدیمی‌ترین:', 'Oldest:', 'En eski:')} ${fmtNum(age)} ${t('روزه', 'days', 'gün')}`;
      }

      if (badge) {
        badge.textContent = totalCap > 0
          ? `${fmtNum(capPct)}٪ ${t('ظرفیت', 'Cap', 'Kapasite')}`
          : `${fmtNum(freshPct)}٪ ${t('سلامت FIFO', 'Freshness', 'Tazelik')}`;
      }

      const R = 23;
      const C = 2 * Math.PI * R;
      const offCap = C * (1 - capPct / 100);
      const offFresh = C * (1 - freshPct / 100);

      const bMap = calcCargoBreakdownMap(state.activeWarehouseId);
      const activeCargos = CARGO_TYPES
        .map(c => ({ name: c, qty: Math.max(0, Number(bMap[c]) || 0) }))
        .filter(x => x.qty > 0)
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 4);
      const maxCargoQty = activeCargos.length ? Math.max(...activeCargos.map(x => x.qty), 1) : 1;

      const barsHtml = activeCargos.length
        ? `<div class="cargo-bars-list">${activeCargos.map(item => {
            const wPct = Math.min(100, Math.max(8, Math.round((item.qty / maxCargoQty) * 100)));
            return `
              <div class="cargo-bar-row">
                <div class="cargo-bar-head">
                  <span>${escapeHtml(translateCargoName(item.name, isLtr()))}</span>
                  <span class="mono" style="color:var(--accent);">${fmtQty(item.qty)} ${t('کارتن', 'cartons', 'koli')}</span>
                </div>
                <div class="cargo-bar-track"><div class="cargo-bar-fill" data-target-w="${wPct}%" style="width:0%;"></div></div>
              </div>`;
          }).join('')}</div>`
        : '';

      box.innerHTML = `
        <div class="gauge-duo-grid">
          <div class="gauge-tile">
            <div class="gauge-ring-wrap">
              <svg viewBox="0 0 60 60">
                <circle class="gauge-ring-bg" cx="30" cy="30" r="${R}"></circle>
                <circle class="gauge-ring-fg" data-target-off="${offCap.toFixed(2)}" cx="30" cy="30" r="${R}" stroke="${capCol}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}"></circle>
              </svg>
              <span class="gauge-ring-val mono">${fmtNum(capPct)}٪</span>
            </div>
            <div class="gauge-meta">
              <span class="gauge-title">${totalCap > 0 ? t('اشغال ظرفیت انبار', 'Warehouse Capacity', 'Depo Kapasitesi') : t('تراز حجم انبار', 'Stock Volume Index', 'Stok Hacim İndeksi')}</span>
              <span class="gauge-sub mono">${capSub}</span>
            </div>
          </div>
          <div class="gauge-tile">
            <div class="gauge-ring-wrap">
              <svg viewBox="0 0 60 60">
                <circle class="gauge-ring-bg" cx="30" cy="30" r="${R}"></circle>
                <circle class="gauge-ring-fg" data-target-off="${offFresh.toFixed(2)}" cx="30" cy="30" r="${R}" stroke="${freshCol}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}"></circle>
              </svg>
              <span class="gauge-ring-val mono">${fmtNum(freshPct)}٪</span>
            </div>
            <div class="gauge-meta">
              <span class="gauge-title">${t('شاخص تازگی (FIFO)', 'FIFO Freshness', 'FIFO Tazelik')}</span>
              <span class="gauge-sub">${freshSub}</span>
            </div>
          </div>
        </div>
        ${barsHtml}
      `;

      const isOff = getEffectiveMotionLevel() === 'off';
      requestAnimationFrame(() => {
        box.querySelectorAll('.gauge-ring-fg').forEach(circle => {
          const targetOff = circle.getAttribute('data-target-off');
          if (isOff) circle.style.transition = 'none';
          if (targetOff !== null) circle.style.strokeDashoffset = targetOff;
        });
        box.querySelectorAll('.cargo-bar-fill').forEach(bar => {
          const targetW = bar.getAttribute('data-target-w');
          if (isOff) bar.style.transition = 'none';
          if (targetW) bar.style.width = targetW;
        });
      });
    }

    function setPreviewShimmer(imgId, active) {
      const img = document.getElementById(imgId);
      const wrap = img ? img.closest('.eod-preview-wrap') : null;
      if (!wrap) return;
      wrap.classList.toggle('preview-shimmer', !!active);
    }

    function triggerNewItemPulse(itemId) {
      state._lastNewId = itemId;
      clearTimeout(state._pulseTimer);
      state._pulseTimer = setTimeout(() => { state._lastNewId = ''; }, 5500);
    }

    function switchTab(tab) {
      if (tab === 'superadmin' && !(typeof isCloudAdmin === 'function' && isCloudAdmin())) {
        document.documentElement.classList.remove('is-superadmin-authorized');
        tab = 'dash';
      }
      if (state.tab !== tab) haptic(10);
      state.tab = tab;
      closeAcPortal();
      closeGlobalSearch();
      ['dash','entry','history','reports','settings','superadmin'].forEach(t => {
        document.getElementById('tab-' + t)?.classList.toggle('active', t === tab);
        document.getElementById('nav-' + t)?.classList.toggle('active', t === tab);
        document.getElementById('sb-nav-' + t)?.classList.toggle('active', t === tab);
      });
      document.getElementById('hdr-superadmin-btn')?.classList.toggle('active', tab === 'superadmin');
      if (tab === 'dash') renderDashboard();
      if (tab === 'history') renderHistory();
      if (tab === 'reports') { renderReports(); if (typeof setReportSubTab === 'function') setReportSubTab(state.reportSubTab || 'summary'); }
      if (tab === 'settings') renderSettings();
      if (tab === 'superadmin' && typeof openSuperAdminCommandCenter === 'function') openSuperAdminCommandCenter(false);
      updateNavSpringPills();
      applyStaggerAnimation('#tab-' + tab);
      window.scrollTo(0, 0);
    }
    function goQuickEntry(op) { switchTab('entry'); setOpType(op); }
    function openDriversSubTab() { switchTab('reports'); setReportSubTab('drivers'); }

    /* =========================================================================
       ۴.۵. تقویم شمسی فارسی مینیمال هم‌تم (نسخه ۵.۹.۶)
       ========================================================================= */
    function openJalaliPicker(inputId, opts = {}) {
      const el = document.getElementById(inputId);
      if (!el) return;
      const curVal = toEnDigits(el.value || '').trim();
      const hasVal = /^\d{4}[\/-]\d{1,2}[\/-]\d{1,2}$/.test(curVal);
      const selJalali = hasVal ? normDateEn(curVal) : '';
      const baseJalali = selJalali || getShamsiDateEn(0);
      let y, m;
      if (isLtr()) {
        const gBase = jalaliStrToGregStr(baseJalali).split('/').map(Number);
        y = gBase[0] || new Date().getFullYear();
        m = gBase[1] || (new Date().getMonth() + 1);
      } else {
        const jBase = baseJalali.split('/').map(Number);
        y = jBase[0] || 1405;
        m = jBase[1] || 1;
      }
      state.jcal = {
        inputId,
        year: y,
        month: m,
        selected: selJalali,
        allowClear: !!opts.allowClear,
        onChange: typeof opts.onChange === 'function' ? opts.onChange : null
      };
      const clrBtn = document.getElementById('jcal-clear-btn');
      if (clrBtn) clrBtn.classList.toggle('hidden', !state.jcal.allowClear);
      renderJalaliPickerGrid();
      document.getElementById('jalali-picker-modal').classList.remove('hidden');
    }
    function shiftJalaliPicker(dYear, dMonth) {
      let y = state.jcal.year + dYear;
      let m = state.jcal.month + dMonth;
      while (m > 12) { m -= 12; y++; }
      while (m < 1) { m += 12; y--; }
      state.jcal.year = isLtr() ? Math.max(2000, Math.min(2099, y)) : Math.max(1350, Math.min(1450, y));
      state.jcal.month = m;
      renderJalaliPickerGrid();
    }
    function renderJalaliPickerGrid() {
      const { year, month, selected } = state.jcal;
      const todayJalali = getShamsiDateEn(0);
      const wdEl = document.querySelector('#jalali-picker-modal .jcal-weekdays');
      if (isLtr()) {
        const mNames = isTr() ? TR_MONTHS : GREG_MONTHS;
        const wNames = isTr() ? TR_WEEKDAYS : GREG_WEEKDAYS;
        document.getElementById('jcal-month-label').textContent = mNames[month - 1] || '';
        document.getElementById('jcal-year-label').textContent = String(year);
        if (wdEl) wdEl.innerHTML = wNames.map((w, i) => `<span${i === 0 ? ' style="color:var(--out);"' : ''}>${w}</span>`).join('');
        const firstWd = new Date(year, month - 1, 1).getDay();
        const daysCount = new Date(year, month, 0).getDate();
        let html = '';
        for (let i = 0; i < firstWd; i++) html += '<div class="jcal-empty"></div>';
        for (let d = 1; d <= daysCount; d++) {
          const [jy, jm, jd] = gregorianToJalali(year, month, d);
          const jStr = `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
          const wd = (firstWd + d - 1) % 7;
          const cls = ['jcal-day', 'mono'];
          if (jStr === todayJalali) cls.push('today');
          if (jStr === selected) cls.push('selected');
          if (wd === 0) cls.push('friday');
          html += `<button type="button" class="${cls.join(' ')}" onclick="selectJalaliDay('${jStr}')">${d}</button>`;
        }
        document.getElementById('jcal-days-grid').innerHTML = html;
      } else {
        document.getElementById('jcal-month-label').textContent = JALALI_MONTHS[month - 1] || '';
        document.getElementById('jcal-year-label').textContent = toFaDigits(year);
        if (wdEl) wdEl.innerHTML = '<span>ش</span><span>ی</span><span>د</span><span>س</span><span>چ</span><span>پ</span><span style="color:var(--out);">ج</span>';
        const firstWd = getJalaliWeekdayIndex(year, month, 1);
        const daysCount = getJalaliMonthDays(year, month);
        let html = '';
        for (let i = 0; i < firstWd; i++) html += '<div class="jcal-empty"></div>';
        for (let d = 1; d <= daysCount; d++) {
          const dStr = `${year}/${String(month).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
          const wd = (firstWd + d - 1) % 7;
          const cls = ['jcal-day', 'mono'];
          if (dStr === todayJalali) cls.push('today');
          if (dStr === selected) cls.push('selected');
          if (wd === 6) cls.push('friday');
          html += `<button type="button" class="${cls.join(' ')}" onclick="selectJalaliDay('${dStr}')">${toFaDigits(d)}</button>`;
        }
        document.getElementById('jcal-days-grid').innerHTML = html;
      }
    }
    function selectJalaliDay(dateEn) {
      const el = document.getElementById(state.jcal.inputId);
      if (el) el.value = formatDateForUI(dateEn);
      const cb = state.jcal.onChange;
      closeModal('jalali-picker-modal');
      if (cb) cb(dateEn);
    }
    function pickJalaliToday() { selectJalaliDay(getShamsiDateEn(0)); }
    function clearJalaliPickerField() {
      const el = document.getElementById(state.jcal.inputId);
      if (el) el.value = '';
      const cb = state.jcal.onChange;
      closeModal('jalali-picker-modal');
      if (cb) cb('');
    }
    function syncQuickRangeBtns(activeKey) {
      ['all', 'today', 'week', 'month'].forEach(k => {
        const b = document.getElementById('rq-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === activeKey ? 'btn-primary' : 'btn-secondary');
      });
    }
    function setReportQuickRange(mode) {
      const fromEl = document.getElementById('rep-from');
      const toEl = document.getElementById('rep-to');
      if (mode === 'all') {
        if (fromEl) fromEl.value = '';
        if (toEl) toEl.value = '';
      } else if (mode === 'today') {
        const td = formatDateForUI(getShamsiDateEn(0));
        if (fromEl) fromEl.value = td;
        if (toEl) toEl.value = td;
      } else if (mode === 'week') {
        if (fromEl) fromEl.value = formatDateForUI(getShamsiDateEn(-6));
        if (toEl) toEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (mode === 'month') {
        if (fromEl) fromEl.value = formatDateForUI(getShamsiDateEn(-29));
        if (toEl) toEl.value = formatDateForUI(getShamsiDateEn(0));
      }
      syncQuickRangeBtns(mode);
      renderReports();
    }


    function syncBodyModalScrollLock() {
      const anyOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
        el => !el.classList.contains('hidden')
      );
      document.documentElement.classList.toggle('modal-open', anyOpen);
    }
    (function enhanceModalHelpers() {
      const _origOpen = window.openModal;
      window.openModal = function(id) {
        if (typeof _origOpen === 'function') _origOpen.apply(this, arguments);
        const el = document.getElementById(id);
        if (el) {
          el.classList.remove('hidden');
          el.style.removeProperty('display');
        }
        syncBodyModalScrollLock();
      };
      const _origClose = window.closeModal;
      window.closeModal = function(id) {
        if (typeof _origClose === 'function') _origClose.apply(this, arguments);
        const el = document.getElementById(id);
        if (el) {
          el.classList.add('hidden');
          el.style.removeProperty('display');
        }
        syncBodyModalScrollLock();
      };
      document.addEventListener('keydown', function(ev) {
        if (ev.key === 'Escape') {
          document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(el => {
            el.classList.add('hidden');
            el.style.removeProperty('display');
          });
          syncBodyModalScrollLock();
        }
      });
    })();


    const APP_SELECT_OPTIONS = {
      'set-currency': {
        title: 'انتخاب واحد پول',
        icon: 'ic-cash',
        options: [
          { value: 'auto', label: 'خودکار (بر اساس زبان)' },
          { value: 'تومان', label: 'تومان (IRR)' },
          { value: '$', label: 'دلار ($ USD)' },
          { value: '₺', label: 'لیر ترکیه (₺ TRY)' },
          { value: '€', label: 'یورو (€ EUR)' }
        ]
      },
      'set-eggs-per-carton': {
        title: 'تعداد تخم‌مرغ در کارتن',
        icon: 'ic-box',
        options: [
          { value: '180', label: '۱۸۰ عددی (۶ شانه)' },
          { value: '360', label: '۳۶۰ عددی (30-Dozen US)' }
        ]
      },
      'set-plate-mode': {
        title: 'انتخاب فرمت پلاک',
        icon: 'ic-truck',
        options: [
          { value: 'auto', label: 'خودکار (بر اساس زبان)' },
          { value: 'iran', label: 'ایران (۴ بخشی)' },
          { value: 'turkey', label: 'ترکیه (TR)' },
          { value: 'intl', label: 'بین‌المللی (Global)' }
        ]
      },
      'team-invite-role': {
        title: 'انتخاب نقش همکار تیمی',
        icon: 'ic-user',
        options: [
          { value: 'operator', label: 'انباردار' },
          { value: 'accountant', label: 'حسابدار' },
          { value: 'manager', label: 'مدیر داخلی' },
          { value: 'viewer', label: 'ناظر' }
        ]
      }
    };
    function syncAppSelectDisplay(fieldId, val) {
      const cfg = APP_SELECT_OPTIONS[fieldId];
      if (!cfg) return;
      const inp = document.getElementById(fieldId);
      const txt = document.getElementById(fieldId + '-txt');
      const v = val !== undefined ? String(val) : (inp ? inp.value : '');
      const found = cfg.options.find(o => o.value === v) || cfg.options[0];
      if (inp && found) inp.value = found.value;
      if (txt && found) {
        txt.textContent = (typeof translateText === 'function') ? translateText(found.label) : found.label;
      }
    }
    function openAppSelectPicker(fieldId) {
      const cfg = APP_SELECT_OPTIONS[fieldId];
      if (!cfg) return;
      const curVal = document.getElementById(fieldId)?.value || cfg.options[0].value;
      const titleEl = document.getElementById('wsp-modal-title');
      if (titleEl) {
        const titleTxt = (typeof translateText === 'function') ? translateText(cfg.title) : cfg.title;
        titleEl.innerHTML = `<svg class="ic"><use href="#${cfg.icon}"/></svg> ${escapeHtml(titleTxt)}`;
      }
      const box = document.getElementById('wsp-options-list');
      if (box) {
        box.innerHTML = cfg.options.map(opt => {
          const lbl = (typeof translateText === 'function') ? translateText(opt.label) : opt.label;
          return `
          <button type="button" class="custom-select-opt ${opt.value === curVal ? 'active' : ''}" onclick="selectAppOption('${escapeJsStr(fieldId)}','${escapeJsStr(opt.value)}')">
            <span>${escapeHtml(lbl)}</span>
            <span class="custom-select-radio"></span>
          </button>`;
        }).join('');
      }
      openModal('waste-select-modal');
    }
    function selectAppOption(fieldId, val) {
      syncAppSelectDisplay(fieldId, val);
      closeModal('waste-select-modal');
    }


    /* =========================================================================
       پورتال انتخاب‌گر اختصاصی هم‌رنگ با تم و مودال مشخصات نسخه (نسخه ۸.۱۰.۱۰)
       ========================================================================= */
    function openVersionInfoModal() {
      const modal = document.getElementById('version-info-modal');
      if (!modal) return;
      const l = typeof getAppLang === 'function' ? getAppLang() : 'fa';
      const vBadge = document.getElementById('ver-modal-badge');
      const vTitle = document.getElementById('ver-modal-title');
      const vSub = document.getElementById('ver-modal-sub');
      const vList = document.getElementById('ver-modal-highlights');
      if (vBadge) vBadge.textContent = l === 'fa' ? `نسخه ${APP_VERSION_FA}` : `v${APP_VERSION}`;
      if (vTitle) vTitle.textContent = t('CoopStock — سیستم هوشمند مدیریت انبار و مالی', 'CoopStock — Smart Warehouse & Finance System', 'CoopStock — Akıllı Depo ve Finans Sistemi');
      if (vSub) vSub.textContent = t('نسخه پایدار PWA آفلاین و ابری با همگام‌سازی لحظه‌ای', 'Offline-First & Cloud-Synced Progressive Web App', 'Çevrimdışı Öncelikli ve Bulut Eşitlemeli PWA');
      if (vList) {
        const items = l === 'tr' ? [
          'Otomatik JWT oturum yenileme ve kesintisiz Süper Yönetici erişimi',
          'Tamamen tema uyumlu özel seçim menüleri ve uygulama içi onay pencereleri',
          'Giriş, kayıt ve Süper Yönetici paneli için eksiksiz 3 dilli destek',
          'Raporlar sekmesinde yatay kaydırılabilir tek satırlı sekme çubuğu'
        ] : (l === 'en' ? [
          'Automatic JWT session refresh for uninterrupted SuperAdmin & cloud access',
          'Theme-matched custom select portals & in-app confirmation dialogs',
          'Complete trilingual localization across Auth, Sign-up & SuperAdmin Center',
          'Single-row horizontally scrollable Reports tab bar & balanced grid cards'
        ] : [
          'تمدید خودکار توکن ابری (JWT) برای جلوگیری از انقضای نشست در مدیریت کل',
          'منوهای انتخاب‌گر اختصاصی و پاپ‌آپ‌های کاملاً هم‌رنگ با تم اپلیکیشن',
          'ترجمه کامل سه‌زبانه (فارسی، انگلیسی، ترکی) در ورود، ثبت‌نام و مدیریت کل',
          'نوار تب‌های گزارش‌ها با اسکرول افقی روان و چیدمان متوازن کارت‌ها'
        ]);
        vList.innerHTML = items.map(x => `<li style="margin-bottom:5px;">${x}</li>`).join('');
      }
      modal.classList.remove('hidden');
    }

    let _activeCustomSelect = null;
    function closeThemeSelectPortal() {
      const portal = document.getElementById('coop-select-portal');
      if (portal) portal.classList.add('hidden');
      _activeCustomSelect = null;
    }

    function openThemeSelectPortal(sel) {
      if (!sel || sel.disabled) return;
      const portal = document.getElementById('coop-select-portal');
      const titleEl = document.getElementById('coop-select-portal-title');
      const searchWrap = document.getElementById('coop-select-portal-search-wrap');
      const searchInp = document.getElementById('coop-select-portal-search');
      const listEl = document.getElementById('coop-select-portal-list');
      if (!portal || !listEl) return;

      _activeCustomSelect = sel;
      const fieldLbl = sel.closest('.field')?.querySelector('label')?.textContent?.trim()
        || sel.getAttribute('aria-label')
        || sel.getAttribute('title')
        || t('انتخاب گزینه', 'Select Option', 'Seçenek Seçin');
      if (titleEl) titleEl.textContent = fieldLbl;

      const opts = Array.from(sel.options || []).map((o, idx) => ({
        idx,
        value: o.value,
        text: (o.textContent || o.label || '').trim(),
        disabled: o.disabled,
        selected: o.selected
      }));

      if (searchWrap && searchInp) {
        searchInp.value = '';
        searchWrap.classList.toggle('hidden', opts.length <= 8);
      }

      const renderOpts = (qStr = '') => {
        const q = (typeof normalizeFaText === 'function' ? normalizeFaText(qStr) : qStr.toLowerCase().trim());
        const filtered = q ? opts.filter(o => (typeof normalizeFaText === 'function' ? normalizeFaText(o.text) : o.text.toLowerCase()).includes(q)) : opts;
        if (!filtered.length) {
          listEl.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.78rem;padding:16px;">${t('موردی یافت نشد', 'No matching options', 'Eşleşen seçenek yok')}</div>`;
          return;
        }
        listEl.innerHTML = filtered.map(o => `
          <button type="button" class="coop-select-opt ${o.selected ? 'active' : ''}" ${o.disabled ? 'disabled' : ''} data-opt-idx="${o.idx}">
            <span class="truncate">${escapeHtml(o.text)}</span>
            ${o.selected ? '<span class="coop-select-check">✓</span>' : ''}
          </button>
        `).join('');
        listEl.querySelectorAll('.coop-select-opt').forEach(btn => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-opt-idx'));
            if (_activeCustomSelect && !isNaN(idx)) {
              _activeCustomSelect.selectedIndex = idx;
              _activeCustomSelect.dispatchEvent(new Event('change', { bubbles: true }));
              syncCustomSelectTrigger(_activeCustomSelect);
            }
            closeThemeSelectPortal();
          };
        });
      };

      if (searchInp) {
        searchInp.oninput = () => renderOpts(searchInp.value);
      }
      renderOpts('');
      portal.classList.remove('hidden');
      if (searchInp && opts.length > 8) {
        setTimeout(() => searchInp.focus(), 40);
      }
    }

    function syncCustomSelectTrigger(sel) {
      if (!sel || !sel._coopCustomBtn) return;
      const btn = sel._coopCustomBtn;
      const lblSpan = btn.querySelector('.coop-cs-lbl');
      const selectedOpt = sel.options && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
      if (lblSpan) lblSpan.textContent = selectedOpt ? (selectedOpt.textContent || '').trim() : '';
      btn.disabled = Boolean(sel.disabled);
      btn.classList.toggle('hidden', sel.classList.contains('hidden') || sel.style.display === 'none');
    }

    function enhanceNativeSelect(sel) {
      if (!sel || sel.nodeName !== 'SELECT' || sel.dataset.nativeSelect === '1' || sel._coopEnhanced) return;
      if (sel.multiple || Number(sel.size) > 1) return;
      sel._coopEnhanced = true;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coop-custom-select-btn';
      if (sel.classList.contains('input')) btn.classList.add('is-input-sized');
      btn.innerHTML = `<span class="coop-cs-lbl truncate"></span><svg class="ic ic-sm coop-cs-arrow" aria-hidden="true"><use href="#ic-chev-down"/></svg>`;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openThemeSelectPortal(sel);
      });

      sel.classList.add('coop-native-select-hidden');
      sel.parentNode.insertBefore(btn, sel.nextSibling);
      sel._coopCustomBtn = btn;
      syncCustomSelectTrigger(sel);

      sel.addEventListener('change', () => syncCustomSelectTrigger(sel));
      const optObserver = new MutationObserver(() => syncCustomSelectTrigger(sel));
      optObserver.observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class', 'style'] });
    }

    function initCustomThemeSelects() {
      try {
        document.querySelectorAll('select').forEach(enhanceNativeSelect);
        const mo = new MutationObserver((mutations) => {
          for (const m of mutations) {
            m.addedNodes.forEach(node => {
              if (!node || node.nodeType !== 1) return;
              if (node.nodeName === 'SELECT') enhanceNativeSelect(node);
              else if (node.querySelectorAll) node.querySelectorAll('select').forEach(enhanceNativeSelect);
            });
          }
        });
        if (document.body) {
          mo.observe(document.body, { childList: true, subtree: true });
        }
      } catch (e) {}
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initCustomThemeSelects);
    } else {
      setTimeout(initCustomThemeSelects, 50);
    }
