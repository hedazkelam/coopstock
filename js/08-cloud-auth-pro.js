/* =========================================================================
       ۱۵.۵. سیستم احراز هویت ابری واقعی (Supabase) و پنل مدیریت کاربران
       ========================================================================= */
    function getCloudCfg() {
      const url = (HARDCODED_CLOUD.sbUrl || state.settings.sbUrl || '').trim().replace(/\/+$/, '');
      const key = (HARDCODED_CLOUD.sbKey || state.settings.sbKey || '').trim();
      const adminEmail = (HARDCODED_CLOUD.sbAdminEmail || state.settings.sbAdminEmail || 'deeas.hedazkelam@gmail.com').trim().toLowerCase();
      return { url, key, adminEmail, enabled: Boolean(url && key) };
    }

    function isCloudAdmin() {
      const cfg = getCloudCfg();
      const em = (state.cloud.session?.email || state.cloud.profile?.email || '').trim().toLowerCase();
      if (!em) return false;
      return em === cfg.adminEmail || state.cloud.profile?.role === 'admin' || state.cloud.profile?.role === 'super_admin';
    }

    function switchAuthGateTab(tab) {
      const isLogin = tab === 'login';
      document.getElementById('auth-tab-login')?.classList.toggle('active', isLogin);
      document.getElementById('auth-tab-signup')?.classList.toggle('active', !isLogin);
      document.getElementById('login-form-box')?.classList.toggle('hidden', !isLogin);
      document.getElementById('signup-form-box')?.classList.toggle('hidden', isLogin);
      hideAuthGateAlert();
    }

    function showAuthGateAlert(msg, type = 'warn') {
      const box = document.getElementById('auth-gate-alert');
      if (!box) return;
      box.textContent = msg;
      if (type === 'ok') {
        box.style.background = 'var(--in-bg)';
        box.style.border = '1px solid var(--in)';
        box.style.color = 'var(--in)';
      } else if (type === 'err') {
        box.style.background = 'var(--out-bg)';
        box.style.border = '1px solid var(--out)';
        box.style.color = 'var(--out)';
      } else {
        box.style.background = 'var(--waste-bg)';
        box.style.border = '1px solid var(--waste)';
        box.style.color = 'var(--waste)';
      }
      box.classList.remove('hidden');
    }

    function hideAuthGateAlert() {
      document.getElementById('auth-gate-alert')?.classList.add('hidden');
    }

    function togglePassVisibility(inputId, btn) {
      const inp = document.getElementById(inputId);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      const targetBtn = btn || document.getElementById(inputId + '-eye');
      if (targetBtn) {
        targetBtn.classList.toggle('revealed', show);
        const lbl = show
          ? t('مخفی کردن رمز عبور', 'Hide password', 'Şifreyi gizle')
          : t('نمایش رمز عبور', 'Show password', 'Şifreyi göster');
        targetBtn.setAttribute('aria-label', lbl);
        targetBtn.setAttribute('title', lbl);
        targetBtn.innerHTML = `<svg class="ic ic-sm"><use href="#${show ? 'ic-eye-off' : 'ic-eye'}"/></svg>`;
      }
      inp.focus();
    }

    function resetPassVisibility() {
      ['login-pass', 'reg-pass'].forEach(id => {
        const inp = document.getElementById(id);
        if (inp) inp.type = 'password';
        const btn = document.getElementById(id + '-eye');
        if (btn) {
          btn.classList.remove('revealed');
          const lbl = t('نمایش رمز عبور', 'Show password', 'Şifreyi göster');
          btn.setAttribute('aria-label', lbl);
          btn.setAttribute('title', lbl);
          btn.innerHTML = '<svg class="ic ic-sm"><use href="#ic-eye"/></svg>';
        }
      });
    }

    function configureAuthGateUI() {
      const cfg = getCloudCfg();
      const tabs = document.getElementById('cloud-auth-tabs');
      const lbl = document.getElementById('login-user-lbl');
      const inp = document.getElementById('login-user');
      resetPassVisibility();
      if (cfg.enabled) {
        tabs?.classList.remove('hidden');
        if (lbl) lbl.textContent = t('ایمیل حساب کاربری', 'Account Email', 'Hesap E-postası');
        if (inp) { inp.type = 'email'; inp.placeholder = 'user@gmail.com'; }
      } else {
        tabs?.classList.add('hidden');
        switchAuthGateTab('login');
        if (lbl) lbl.textContent = t('نام کاربری', 'Username', 'Kullanıcı Adı');
        if (inp) { inp.type = 'text'; inp.placeholder = 'admin'; }
      }
    }

    async function sbFetch(path, opts = {}) {
      const cfg = getCloudCfg();
      if (!cfg.enabled) throw new Error('تنظیمات سرور ابری وارد نشده است');
      const token = opts.token || state.cloud.session?.access_token || cfg.key;
      const headers = {
        'apikey': cfg.key,
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        ...(opts.headers || {})
      };
      const res = await fetch(cfg.url + path, {
        method: opts.method || 'GET',
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
      if (!res.ok) {
        const errMsg = (data && (data.msg || data.error_description || data.message || data.error)) || ('خطای سرور: ' + res.status);
        throw new Error(errMsg);
      }
      return data;
    }

    async function handleCloudSignup(ev) {
      ev.preventDefault();
      hideAuthGateAlert();
      const cfg = getCloudCfg();
      if (!cfg.enabled) return showAuthGateAlert('سرور ابری هنوز پیکربندی نشده است.', 'err');

      const fullName = document.getElementById('reg-fullname').value.trim();
      const phone = toEnDigits(document.getElementById('reg-phone').value.trim());
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const password = document.getElementById('reg-pass').value;
      const btn = document.getElementById('signup-submit-btn');

      if (!fullName || !email || password.length < 6) {
        return showAuthGateAlert('لطفاً نام کامل، ایمیل معتبر و رمز حداقل ۶ کاراکتری وارد کنید.', 'err');
      }

      try {
        if (btn) { btn.disabled = true; btn.textContent = 'در حال ثبت‌نام...'; }
        const data = await sbFetch('/auth/v1/signup', {
          method: 'POST',
          token: cfg.key,
          body: {
            email,
            password,
            data: { full_name: fullName, phone }
          }
        });

        const userObj = data?.user || data;
        const accessToken = data?.access_token;
        const autoAdmin = email === cfg.adminEmail;

        if (userObj && userObj.id) {
          try {
            await sbFetch('/rest/v1/app_users', {
              method: 'POST',
              token: accessToken || cfg.key,
              headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
              body: {
                id: userObj.id,
                email,
                full_name: fullName,
                phone,
                role: autoAdmin ? 'admin' : 'user',
                status: autoAdmin ? 'approved' : 'pending',
                is_active: autoAdmin ? true : false
              }
            });
          } catch (e) {}
        }

        document.getElementById('reg-pass').value = '';
        switchAuthGateTab('login');
        showAuthGateAlert(
          autoAdmin
            ? 'حساب مدیر کل ساخته و فعال شد! اکنون با ایمیل و رمز خود وارد شوید.'
            : 'ثبت‌نام شما انجام شد! حساب شما در صف انتظار تأیید مدیر قرار گرفت و پس از فعال‌سازی توسط مدیر می‌توانید وارد شوید.',
          'ok'
        );
        const lu = document.getElementById('login-user');
        if (lu) lu.value = email;
      } catch (err) {
        const m = String(err.message || '');
        if (m.includes('already registered')) {
          showAuthGateAlert('این ایمیل قبلاً ثبت‌نام شده است. از تب ورود وارد شوید.', 'warn');
        } else {
          showAuthGateAlert('خطا در ثبت‌نام: ' + m, 'err');
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'ثبت‌نام'; }
      }
    }

    async function fetchOrCreateCloudProfile(session) {
      const cfg = getCloudCfg();
      const email = (session.email || '').trim().toLowerCase();
      const autoAdmin = email === cfg.adminEmail;
      let rows = [];
      try {
        rows = await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(session.user_id)}&select=*`, {
          token: session.access_token
        });
      } catch (e) {}

      if (Array.isArray(rows) && rows.length > 0) {
        const prof = rows[0];
        if (autoAdmin && (!prof.is_active || prof.role !== 'admin' || prof.status !== 'approved')) {
          try {
            await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(session.user_id)}`, {
              method: 'PATCH',
              token: session.access_token,
              body: { role: 'admin', status: 'approved', is_active: true }
            });
            prof.role = 'admin';
            prof.status = 'approved';
            prof.is_active = true;
          } catch (e) {}
        }
        return prof;
      }

      const fallbackProf = {
        id: session.user_id,
        email,
        full_name: session.full_name || '',
        phone: session.phone || '',
        role: autoAdmin ? 'admin' : 'user',
        status: autoAdmin ? 'approved' : 'pending',
        is_active: autoAdmin ? true : false
      };
      try {
        await sbFetch('/rest/v1/app_users', {
          method: 'POST',
          token: session.access_token,
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: fallbackProf
        });
      } catch (e) {}
      return fallbackProf;
    }

    async function handleLogin(ev) {
      ev.preventDefault();
      hideAuthGateAlert();
      const cfg = getCloudCfg();
      const u = document.getElementById('login-user').value.trim();
      const p = toEnDigits(document.getElementById('login-pass').value.trim());
      const remember = document.getElementById('login-remember')?.checked !== false;

      if (!cfg.enabled) {
        if (u === (state.settings.authUser || 'admin') && p === toEnDigits(state.settings.authPass || '1234')) {
          if (typeof window.setAppStage === 'function') window.setAppStage('app');
          else {
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('app-shell').classList.remove('hidden');
          }
          showToast('خوش آمدید به CoopStock نسخه ۸.۳.۱');
        } else {
          showAuthGateAlert('نام کاربری یا رمز عبور اشتباه است.', 'err');
        }
        return;
      }

      const btn = document.getElementById('login-submit-btn');
      try {
        if (btn) { btn.disabled = true; btn.textContent = 'در حال بررسی حساب...'; }
        const email = u.toLowerCase();
        const data = await sbFetch('/auth/v1/token?grant_type=password', {
          method: 'POST',
          token: cfg.key,
          body: { email, password: p }
        });

        const session = {
          access_token: data.access_token,
          refresh_token: data.refresh_token || '',
          user_id: data.user?.id || '',
          email: data.user?.email || email,
          full_name: data.user?.user_metadata?.full_name || '',
          phone: data.user?.user_metadata?.phone || ''
        };

        const prof = await fetchOrCreateCloudProfile(session);
        const approved = isCloudProfileApproved(prof, email, cfg);

        if (!approved) {
          state.cloud.session = null;
          state.cloud.profile = null;
          await SafeDB.setKV('cloudSession', null);
          showAuthGateAlert('حساب شما ثبت شده است اما هنوز توسط مدیر کل تأیید و فعال نشده است. لطفاً پس از تأیید مدیر مجدداً وارد شوید.', 'warn');
          return;
        }

        const devCheck = await verifyCloudDeviceLicense(session);
        if (devCheck && devCheck.allowed === false) {
          state.cloud.session = null;
          state.cloud.profile = null;
          await SafeDB.setKV('cloudSession', null);
          const reasonMsg = devCheck.reason === 'DEVICE_REVOKED'
            ? 'دسترسی این دستگاه توسط مدیر کل مسدود شده است.'
            : `سقف مجاز دستگاه‌های فعال (${devCheck.max_devices || 1} دستگاه) برای این حساب تکمیل شده است. برای اتصال تا ۵ دستگاه هم‌زمان به پلن Pro ارتقا دهید.`;
          showAuthGateAlert(reasonMsg, 'err');
          return;
        }

        syncCloudPlanToLocal(prof);
        state.cloud.session = session;
        state.cloud.profile = prof;
        await SafeDB.setKV('cloudSession', remember ? { session, profile: prof } : null);

        if (typeof window.setAppStage === 'function') window.setAppStage('app');
        else {
          document.getElementById('login-screen').classList.add('hidden');
          document.getElementById('app-shell').classList.remove('hidden');
        }
        renderCloudAccountUI();
        if (isCloudAdmin()) refreshCloudUsersList();
        showToast(`خوش آمدید ${prof.full_name || email}`);
      } catch (err) {
        const m = String(err.message || '');
        if (m.includes('Invalid login credentials')) {
          showAuthGateAlert('ایمیل یا رمز عبور اشتباه است. اگر حساب ندارید از تب «ثبت‌نام» اقدام کنید.', 'err');
        } else if (m.includes('Failed to fetch') || m.includes('NetworkError')) {
          showAuthGateAlert('اتصال اینترنت برقرار نیست. برای اولین ورود به سرور ابری نیاز به اینترنت دارید.', 'err');
        } else {
          showAuthGateAlert('خطا در ورود: ' + m, 'err');
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'ورود'; }
      }
    }

    async function lockAppNow() {
      closeAcPortal();
      state.cloud.session = null;
      state.cloud.profile = null;
      await SafeDB.setKV('cloudSession', null);
      configureAuthGateUI();
      hideAuthGateAlert();
      const cfg = getCloudCfg();
      const userEl = document.getElementById('login-user');
      if (userEl) userEl.value = cfg.enabled ? '' : (state.settings.authUser || 'admin');
      const passEl = document.getElementById('login-pass');
      if (passEl) passEl.value = '';
      if (typeof window.setAppStage === 'function') window.setAppStage('auth');
      else {
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('app-shell').classList.add('hidden');
      }
      showToast('از حساب خارج شدید و برنامه قفل شد');
    }

    async function saveCloudConfig() {
      const url = (document.getElementById('set-sb-url')?.value || '').trim().replace(/\/+$/, '');
      const key = (document.getElementById('set-sb-key')?.value || '').trim();
      const adminEmail = (document.getElementById('set-sb-admin')?.value || '').trim().toLowerCase();
      state.settings.sbUrl = url;
      state.settings.sbKey = key;
      state.settings.sbAdminEmail = adminEmail || 'deeas.hedazkelam@gmail.com';
      if (url && key) state.settings.authEnabled = true;
      await SafeDB.setKV('settings', state.settings);
      if (typeof updateSettingsAccPills === 'function') updateSettingsAccPills();
      configureAuthGateUI();
      renderCloudAccountUI();
      if (url && key) {
        showToast('تنظیمات سرور ابری ذخیره شد');
        if (state.cloud.session) refreshCloudUsersList();
      } else {
        showToast('اتصال سرور ابری پاک شد');
      }
    }
    window.saveCloudConfig = saveCloudConfig;

    function renderCloudAccountUI() {
      const cfg = getCloudCfg();
      const curBox = document.getElementById('cloud-current-user-box');
      const admPanel = document.getElementById('admin-users-panel');
      const prof = state.cloud.profile;
      const sess = state.cloud.session;

      if (curBox) {
        if (cfg.enabled && (prof || sess)) {
          const name = prof?.full_name || sess?.full_name || 'کاربر سیستم';
          const email = prof?.email || sess?.email || '';
          const adm = isCloudAdmin();
          document.getElementById('cloud-cur-name').textContent = name;
          document.getElementById('cloud-cur-email').textContent = email;
          const bdg = document.getElementById('cloud-cur-role-badge');
          if (bdg) {
            bdg.textContent = adm ? 'مدیر کل (Admin)' : 'کاربر تاییدشده';
            bdg.className = 'badge ' + (adm ? 'badge-in' : 'badge-ok');
          }
          curBox.classList.remove('hidden');
        } else {
          curBox.classList.add('hidden');
        }
      }

      if (admPanel) {
        admPanel.classList.toggle('hidden', !(cfg.enabled && isCloudAdmin()));
      }
    }

    async function refreshCloudUsersList() {
      const cfg = getCloudCfg();
      if (!cfg.enabled) return showToast('ابتدا آدرس و کلید Supabase را وارد کنید');
      if (!state.cloud.session) return showToast('برای دریافت لیست کاربران، با حساب مدیر وارد شوید');
      try {
        state.cloud.loading = true;
        const rows = await sbFetch('/rest/v1/app_users?select=*&order=created_at.desc', {
          token: state.cloud.session.access_token
        });
        state.cloud.users = Array.isArray(rows) ? rows : [];
        renderAdminUsersList();
        showToast('لیست کاربران بروزرسانی شد');
      } catch (err) {
        showToast('خطا در دریافت کاربران: ' + (err.message || ''));
      } finally {
        state.cloud.loading = false;
      }
    }

    function setAdminUserFilter(f) {
      state.cloud.userFilter = f;
      ['all', 'inactive', 'active'].forEach(k => {
        const b = document.getElementById('auf-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderAdminUsersList();
    }

    function fmtIsoToShamsi(isoStr) {
      if (!isoStr) return '--';
      try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return '--';
        const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return toFaDigits(`${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')} • ${hh}:${mm}`);
      } catch (e) { return '--'; }
    }

    function renderAdminUsersList() {
      const box = document.getElementById('admin-users-list');
      if (!box) return;
      const all = state.cloud.users || [];
      const activeCnt = all.filter(u => u.is_active).length;
      const inactiveCnt = all.length - activeCnt;

      const elAll = document.getElementById('adm-cnt-all');
      const elAct = document.getElementById('adm-cnt-active');
      const elInact = document.getElementById('adm-cnt-inactive');
      if (elAll) elAll.textContent = fmtNum(all.length);
      if (elAct) elAct.textContent = fmtNum(activeCnt);
      if (elInact) elInact.textContent = fmtNum(inactiveCnt);

      const q = normalizeFaText(document.getElementById('adm-user-search')?.value || '');
      const f = state.cloud.userFilter || 'all';
      const filtered = all.filter(u => {
        if (f === 'active' && !u.is_active) return false;
        if (f === 'inactive' && u.is_active) return false;
        if (q) {
          const hay = normalizeFaText(`${u.full_name || ''} ${u.email || ''} ${u.phone || ''}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (!filtered.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">کاربری در این بخش یافت نشد.</div>';
        return;
      }

      const cfg = getCloudCfg();
      box.innerHTML = filtered.map(u => {
        const isAdm = (u.email || '').toLowerCase() === cfg.adminEmail || u.role === 'admin';
        const active = Boolean(u.is_active);
        return `
          <div class="tx-card" style="border-right-color:${active ? 'var(--in)' : 'var(--out)'};">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <strong style="font-size:0.8125rem;">${escapeHtml(u.full_name || 'بدون نام')}</strong>
                ${isAdm ? '<span class="badge" style="border-color:var(--accent);color:var(--accent);">مدیر کل</span>' : ''}
              </div>
              <span class="badge ${active ? 'badge-in' : 'badge-out'}">${active ? 'فعال' : 'غیرفعال / منتظر تأیید'}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>ایمیل: <strong class="ltr" style="color:var(--text);">${escapeHtml(u.email || '')}</strong></div>
              ${u.phone ? `<div>موبایل: <a href="tel:${escapeHtml(u.phone)}" class="ltr mono" style="color:var(--accent);font-weight:800;text-decoration:none;">${toFaDigits(u.phone)}</a></div>` : ''}
              <div>تاریخ ثبت‌نام: <span class="ltr mono">${fmtIsoToShamsi(u.created_at)}</span></div>
            </div>
            ${!isAdm ? `<div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid var(--border);padding-top:7px;">
              <div style="display:flex;gap:6px;">
                ${!active
                  ? `<button type="button" class="btn btn-xs btn-in btn-full" onclick="toggleCloudUserActive('${u.id}', true)">تأیید و فعال‌سازی حساب</button>`
                  : `<button type="button" class="btn btn-xs btn-out btn-full" onclick="toggleCloudUserActive('${u.id}', false)">غیرفعال کردن دسترسی</button>`}
              </div>
              <div style="display:flex;gap:5px;">
                <button type="button" class="btn btn-xs btn-primary btn-full" onclick="adminGrantUserPro('${u.id}', 30)">فعال‌سازی Pro (۳۰ روز)</button>
                <button type="button" class="btn btn-xs btn-secondary btn-full" onclick="adminGrantUserPro('${u.id}', 365)">Pro (۱ ساله)</button>
                ${u.plan === 'pro' ? `<button type="button" class="btn btn-xs btn-secondary" onclick="adminGrantUserPro('${u.id}', 0)">Free</button>` : ''}
              </div>
            </div>` : ''}
          </div>`;
      }).join('');
    }

    async function toggleCloudUserActive(userId, nextActive) {
      if (!state.cloud.session) return;
      try {
        await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(userId)}`, {
          method: 'PATCH',
          token: state.cloud.session.access_token,
          body: { is_active: nextActive, status: nextActive ? 'approved' : 'suspended' }
        });
        const target = state.cloud.users.find(x => x.id === userId);
        if (target) { target.is_active = nextActive; target.status = nextActive ? 'approved' : 'suspended'; }
        renderAdminUsersList();
        showToast(nextActive ? 'حساب کاربر تأیید و فعال شد' : 'حساب کاربر غیرفعال شد');
      } catch (err) {
        showToast('خطا در تغییر وضعیت کاربر: ' + (err.message || ''));
      }
    }

    function copySupabaseSQL() {
      const ta = document.getElementById('sb-sql-code');
      if (!ta) return;
      ta.select();
      try { document.execCommand('copy'); showToast('کد SQL کپی شد؛ در Supabase Run کنید'); } catch (e) {}
    }

    /* =========================================================================
       ۱۵.۶. قفل سخت‌افزاری دستگاه، اعتبارسنجی لایسنس ابری و پرداخت تتر Pro (نسخه ۸.۳.۱)
       ========================================================================= */
    function getDeviceFingerprint() {
      try {
        let baseId = localStorage.getItem('md_v5_device_fp') || '';
        if (!baseId) {
          const rawSeed = [
            navigator.userAgent || '',
            navigator.platform || '',
            navigator.language || '',
            String(screen.width || 0) + 'x' + String(screen.height || 0),
            String(screen.colorDepth || 0),
            String(new Date().getTimezoneOffset()),
            String(navigator.hardwareConcurrency || 0),
            Math.random().toString(36).slice(2, 10),
            Date.now().toString(36)
          ].join('|');
          let h1 = 0x811c9dc5, h2 = 0x1b873593;
          for (let i = 0; i < rawSeed.length; i++) {
            const c = rawSeed.charCodeAt(i);
            h1 ^= c;
            h1 = Math.imul(h1, 0x01000193);
            h2 ^= (c + i);
            h2 = Math.imul(h2, 0x85ebca6b);
          }
          baseId = 'CS-FP-' + (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
          localStorage.setItem('md_v5_device_fp', baseId);
        }
        const ua = navigator.userAgent || '';
        let osName = 'Web';
        if (ua.indexOf('Android') !== -1) osName = 'Android';
        else if (/iPhone|iPad|iPod/.test(ua)) osName = 'iOS';
        else if (ua.indexOf('Windows') !== -1) osName = 'Windows';
        else if (ua.indexOf('Mac OS X') !== -1) osName = 'macOS';
        else if (ua.indexOf('Linux') !== -1) osName = 'Linux';
        let brName = 'Browser';
        if (ua.indexOf('Edg/') !== -1) brName = 'Edge';
        else if (ua.indexOf('Chrome/') !== -1) brName = 'Chrome';
        else if (ua.indexOf('Firefox/') !== -1) brName = 'Firefox';
        else if (ua.indexOf('Safari/') !== -1) brName = 'Safari';
        return {
          fingerprint: baseId,
          deviceName: osName + ' • ' + brName,
          platform: osName
        };
      } catch (e) {
        return { fingerprint: 'CS-FP-FALLBACK', deviceName: 'PWA Device', platform: 'Web' };
      }
    }

    function isCloudProfileApproved(prof, email, cfg) {
      if (!prof) return false;
      const em = (email || prof.email || '').trim().toLowerCase();
      if (em && cfg && em === cfg.adminEmail) return true;
      if (prof.role === 'super_admin' || prof.role === 'admin') return true;
      if (prof.status === 'suspended') return false;
      if (prof.status === 'approved' || Boolean(prof.is_active)) return true;
      return false;
    }

    async function verifyCloudDeviceLicense(session) {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !session || !session.access_token) return { allowed: true };
      const dev = getDeviceFingerprint();
      try {
        const res = await sbFetch('/rest/v1/rpc/register_or_verify_device', {
          method: 'POST',
          token: session.access_token,
          body: {
            p_fingerprint: dev.fingerprint,
            p_device_name: dev.deviceName,
            p_platform: dev.platform
          }
        });
        if (res && typeof res === 'object' && res.allowed === false) {
          return res;
        }
        return { allowed: true, data: res };
      } catch (err) {
        const msg = String(err.message || '');
        if (msg.indexOf('PGRST202') !== -1 || msg.indexOf('404') !== -1 || msg.indexOf('register_or_verify_device') !== -1) {
          return { allowed: true, skipped: true };
        }
        return { allowed: true, warn: msg };
      }
    }

    function syncCloudPlanToLocal(prof) {
      if (!prof) return;
      let nextPlan = (prof.plan === 'pro' || prof.role === 'super_admin' || prof.role === 'admin') ? 'pro' : 'free';
      if (nextPlan === 'pro' && prof.pro_expires_at && prof.role !== 'super_admin' && prof.role !== 'admin') {
        const expMs = new Date(prof.pro_expires_at).getTime();
        if (!isNaN(expMs) && expMs < Date.now()) nextPlan = 'free';
      }
      if (state.settings.plan !== nextPlan) {
        state.settings.plan = nextPlan;
        SafeDB.setKV('settings', state.settings);
      }
    }

    state.proCheckout = { period: 'monthly', wallet: '', monthlyUsdt: 9, yearlyUsdt: 79, orders: [] };

    function selectProUsdtPeriod(period) {
      state.proCheckout.period = period === 'yearly' ? 'yearly' : 'monthly';
      document.getElementById('pro-period-monthly')?.classList.toggle('active', state.proCheckout.period === 'monthly');
      document.getElementById('pro-period-yearly')?.classList.toggle('active', state.proCheckout.period === 'yearly');
    }

    function copyProUsdtWallet() {
      const inp = document.getElementById('pro-usdt-wallet-inp');
      if (!inp || !inp.value || inp.value.indexOf('YOUR_USDT') !== -1 || inp.value.indexOf('در حال') !== -1) {
        return showToast('آدرس کیف پول تتر هنوز توسط مدیر تنظیم نشده است');
      }
      inp.select();
      try {
        navigator.clipboard?.writeText(inp.value);
        document.execCommand('copy');
        showToast('آدرس کیف پول USDT TRC20 کپی شد');
      } catch (e) {}
    }

    async function loadProUsdtMetadata() {
      const cfg = getCloudCfg();
      const box = document.getElementById('pro-usdt-checkout-box');
      if (!box) return;
      if (!cfg.enabled || !state.cloud.session) {
        box.classList.add('hidden');
        return;
      }
      box.classList.remove('hidden');
      try {
        const settingsRows = await sbFetch('/rest/v1/app_settings?select=key,value', {
          token: state.cloud.session.access_token
        });
        if (Array.isArray(settingsRows)) {
          settingsRows.forEach(r => {
            if (r.key === 'usdt_trc20_wallet' && typeof r.value === 'string') {
              state.proCheckout.wallet = r.value;
            } else if (r.key === 'pro_pricing' && r.value && typeof r.value === 'object') {
              if (r.value.monthly_usdt) state.proCheckout.monthlyUsdt = Number(r.value.monthly_usdt);
              if (r.value.yearly_usdt) state.proCheckout.yearlyUsdt = Number(r.value.yearly_usdt);
            }
          });
        }
      } catch (e) {}
      const wInp = document.getElementById('pro-usdt-wallet-inp');
      if (wInp) wInp.value = state.proCheckout.wallet || 'تنظیم نشده (با پشتیبانی تماس بگیرید)';
      const moLbl = document.getElementById('pro-price-mo-lbl');
      const yrLbl = document.getElementById('pro-price-yr-lbl');
      if (moLbl) moLbl.textContent = '$' + state.proCheckout.monthlyUsdt;
      if (yrLbl) yrLbl.textContent = '$' + state.proCheckout.yearlyUsdt;

      try {
        const orders = await sbFetch(`/rest/v1/usdt_orders?user_id=eq.${encodeURIComponent(state.cloud.session.user_id)}&select=*&order=created_at.desc&limit=5`, {
          token: state.cloud.session.access_token
        });
        state.proCheckout.orders = Array.isArray(orders) ? orders : [];
      } catch (e) { state.proCheckout.orders = []; }

      const listEl = document.getElementById('pro-usdt-orders-list');
      if (listEl) {
        listEl.innerHTML = state.proCheckout.orders.map(o => {
          const stLbl = o.status === 'verified' ? 'تأیید شده ✅' : (o.status === 'rejected' ? 'رد شده ❌' : 'در انتظار بررسی ⏳');
          return `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.6562rem;padding:4px 7px;border-radius:8px;background:var(--surface-1);border:1px solid var(--border);">
            <span class="ltr mono">${escapeHtml((o.tx_hash || '').slice(0, 14))}... (${o.amount_usdt} USDT)</span>
            <strong>${stLbl}</strong>
          </div>`;
        }).join('');
      }
    }

    async function submitProUsdtOrder() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) return showToast('ابتدا به حساب ابری وارد شوید');
      const txHash = (document.getElementById('pro-usdt-txhash-inp')?.value || '').trim();
      if (txHash.length < 10) return showToast('لطفاً شناسه تراکنش (TX Hash) معتبر وارد کنید');
      const wallet = state.proCheckout.wallet || '';
      if (!wallet || wallet.indexOf('YOUR_USDT') !== -1) return showToast('آدرس کیف پول مقصد هنوز تنظیم نشده است');
      const amount = state.proCheckout.period === 'yearly' ? state.proCheckout.yearlyUsdt : state.proCheckout.monthlyUsdt;
      const btn = document.getElementById('pro-usdt-submit-btn');
      try {
        if (btn) { btn.disabled = true; btn.textContent = 'در حال ثبت تراکنش...'; }
        await sbFetch('/rest/v1/usdt_orders', {
          method: 'POST',
          token: state.cloud.session.access_token,
          headers: { 'Prefer': 'return=minimal' },
          body: {
            user_id: state.cloud.session.user_id,
            plan_period: state.proCheckout.period,
            amount_usdt: amount,
            network: 'TRC20',
            receiver_wallet: wallet,
            tx_hash: txHash
          }
        });
        document.getElementById('pro-usdt-txhash-inp').value = '';
        showToast('تراکنش ثبت شد! پس از بررسی مدیر کل، پلن Pro فعال می‌شود');
        await loadProUsdtMetadata();
      } catch (err) {
        showToast('خطا در ثبت تراکنش: ' + (err.message || ''));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'ثبت تراکنش و درخواست فعال‌سازی Pro'; }
      }
    }

    async function adminGrantUserPro(userId, days) {
      if (!state.cloud.session) return;
      try {
        const isGrant = days > 0;
        const expiry = isGrant ? new Date(Date.now() + days * 86400000).toISOString() : null;
        await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(userId)}`, {
          method: 'PATCH',
          token: state.cloud.session.access_token,
          body: {
            plan: isGrant ? 'pro' : 'free',
            max_devices: isGrant ? 5 : 1,
            pro_expires_at: expiry,
            status: 'approved',
            is_active: true
          }
        });
        const target = state.cloud.users.find(x => x.id === userId);
        if (target) {
          target.plan = isGrant ? 'pro' : 'free';
          target.max_devices = isGrant ? 5 : 1;
          target.pro_expires_at = expiry;
          target.status = 'approved';
          target.is_active = true;
        }
        renderAdminUsersList();
        showToast(isGrant ? `اشتراک Pro (${days} روزه) فعال شد` : 'پلن کاربر به رایگان تغییر یافت');
      } catch (err) {
        showToast('خطا در تغییر پلن کاربر: ' + (err.message || ''));
      }
    }

    /* =========================================================================
       ۱۶. راه‌اندازی فوری بدون قفل شدن روی اندروید
       ========================================================================= */
