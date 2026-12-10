    /* =========================================================================
       ۱۵.۵. سیستم احراز هویت ابری واقعی (Supabase) و پنل مدیریت کاربران
       ========================================================================= */
    function getCloudCfg() {
      const url = (HARDCODED_CLOUD.sbUrl || state.settings.sbUrl || '').trim().replace(/\/+$/, '');
      const key = (HARDCODED_CLOUD.sbKey || state.settings.sbKey || '').trim();
      const adminEmail = (HARDCODED_CLOUD.sbAdminEmail || state.settings.sbAdminEmail || 'deeas.hedazkelam@gmail.com').trim().toLowerCase();
      return { url, key, adminEmail, enabled: Boolean(url && key) };
    }

    const MASTER_OWNER_EMAIL = 'deeas.hedazkelam@gmail.com';
    function isCloudAdmin() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session || !state.cloud.session.access_token) return false;
      const em = (state.cloud.session?.email || state.cloud.profile?.email || '').trim().toLowerCase();
      return Boolean(em && em === MASTER_OWNER_EMAIL);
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
      const cleanMsg = String(msg || '').replace(/خطا در\s*In:/gi, 'خطای ورود:').replace(/خطا در\s*Sign In:/gi, 'خطای ورود:');
      box.textContent = cleanMsg;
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
        if (autoAdmin && !prof.is_active) {
          try {
            await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(session.user_id)}`, {
              method: 'PATCH',
              token: session.access_token,
              body: { role: 'admin', is_active: true }
            });
            prof.role = 'admin';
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
          showToast('خوش آمدید به CoopStock نسخه ۸.۶.۱');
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
        if (typeof trackAppVisit === 'function') trackAppVisit(true);
        if (isCloudAdmin()) { refreshAllSuperAdminData(false); } loadTeamMembersList();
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
      state.settings.sbUrl = url;
      state.settings.sbKey = key;
      state.settings.sbAdminEmail = MASTER_OWNER_EMAIL;
      if (url && key) state.settings.authEnabled = true;
      await SafeDB.setKV('settings', state.settings);
      updateSettingsAccPills();
      configureAuthGateUI();
      renderCloudAccountUI();
      if (url && key) {
        showToast('تنظیمات سرور ابری ذخیره شد');
        if (state.cloud.session) { refreshCloudUsersList(); if (isCloudAdmin()) { refreshAdminUsdtOrders(); refreshAdminDevicesList(); } loadTeamMembersList(); }
      } else {
        showToast('اتصال سرور ابری پاک شد');
      }
    }

    function renderCloudAccountUI() {
      const cfg = getCloudCfg();
      const curBox = document.getElementById('cloud-current-user-box');
      const admPanel = document.getElementById('admin-users-panel');
      const rolePlanBox = document.getElementById('user-role-plan-box');
      const hdrSaBtn = document.getElementById('hdr-superadmin-btn');
      const sbSaBtn = document.getElementById('sb-nav-superadmin');
      const prof = state.cloud.profile;
      const sess = state.cloud.session;
      const adm = Boolean(cfg.enabled && isCloudAdmin());
      document.documentElement.classList.toggle('is-superadmin-authorized', adm);

      if (curBox) {
        if (cfg.enabled && (prof || sess)) {
          const name = prof?.full_name || sess?.full_name || 'کاربر سیستم';
          const email = prof?.email || sess?.email || '';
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
        admPanel.classList.toggle('hidden', !adm);
        admPanel.style.display = adm ? 'flex' : 'none';
      }
      if (rolePlanBox) {
        rolePlanBox.classList.toggle('hidden', adm);
      }
      if (hdrSaBtn) {
        hdrSaBtn.classList.toggle('hidden', !adm);
        hdrSaBtn.style.display = adm ? '' : 'none';
      }
      if (sbSaBtn) {
        sbSaBtn.classList.toggle('hidden', !adm);
        sbSaBtn.style.display = adm ? '' : 'none';
      }
      const saMaster = document.getElementById('sa-master-controls');
      if (saMaster) {
        saMaster.classList.toggle('hidden', !adm);
        saMaster.style.display = adm ? '' : 'none';
      }

      if (adm) {
        state.settings.plan = 'pro';
        state.settings.userRole = 'owner';
      } else if (state.tab === 'superadmin' && typeof switchTab === 'function') {
        switchTab('dash');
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

    function renderSupabaseSqlModal() {
      const ta = document.getElementById('sb-sql-code');
      if (!ta) return;
      if (isCloudAdmin()) {
        ta.value = `-- ============================================================================
-- CoopStock v8.6.1 — Master Cloud Auth, Device License Lock, USDT Pro, Visits & Sync
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO public.app_settings (key, value) VALUES
    ('usdt_trc20_wallet', '"TPoH5von9EieKngbvifrU53N8HsrVAaYBG"'::jsonb),
    ('pro_pricing', '{"monthly_usdt": 9, "yearly_usdt": 79, "free_max_devices": 1, "pro_max_devices": 5}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();

CREATE TABLE IF NOT EXISTS public.app_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    company_name TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'owner',
    owner_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    plan TEXT NOT NULL DEFAULT 'free',
    pro_expires_at TIMESTAMPTZ,
    max_devices INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.device_licenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
    device_fingerprint TEXT NOT NULL,
    device_name TEXT DEFAULT 'Unknown Device',
    platform TEXT DEFAULT 'Web',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, device_fingerprint)
);

CREATE TABLE IF NOT EXISTS public.usdt_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
    user_email TEXT NOT NULL,
    plan_type TEXT NOT NULL DEFAULT 'monthly',
    amount_usdt NUMERIC(10, 2) NOT NULL,
    wallet_address TEXT NOT NULL,
    tx_hash TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    admin_note TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.coopstock_sync (
    owner_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.app_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_email TEXT DEFAULT '',
    page_path TEXT DEFAULT '/',
    lang TEXT DEFAULT 'fa',
    platform TEXT DEFAULT 'Web',
    is_pwa BOOLEAN DEFAULT FALSE,
    referrer TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.app_users
        WHERE id = auth.uid() AND LOWER(email) = 'deeas.hedazkelam@gmail.com'
    );
$$;

ALTER TABLE public.app_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone insert app_visits" ON public.app_visits;
CREATE POLICY "Anyone insert app_visits" ON public.app_visits FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin read app_visits" ON public.app_visits;
CREATE POLICY "Admin read app_visits" ON public.app_visits FOR SELECT TO authenticated USING (public.is_super_admin());`;
      } else {
        ta.value = `-- CoopStock v8.6.1 — Personal Cloud Backup & Sync Table
CREATE TABLE IF NOT EXISTS public.coopstock_sync (
    owner_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.coopstock_sync ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own sync" ON public.coopstock_sync;
CREATE POLICY "Users manage own sync" ON public.coopstock_sync
    FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);`;
      }
    }

    function copySupabaseSQL() {
      renderSupabaseSqlModal();
      const ta = document.getElementById('sb-sql-code');
      if (!ta) return;
      ta.select();
      try { document.execCommand('copy'); showToast('کد SQL کپی شد؛ در Supabase Run کنید'); } catch (e) {}
    }

    /* =========================================================================
       ۱۵.۶. قفل سخت‌افزاری دستگاه، اعتبارسنجی لایسنس ابری، پرداخت تتر Pro و پنل سوپرادمین (نسخه ۸.۶.۱)
       ========================================================================= */
    const DEFAULT_USDT_TRC20_WALLET = 'TPoH5von9EieKngbvifrU53N8HsrVAaYBG';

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
      const cfg = getCloudCfg();
      const em = (prof.email || state.cloud.session?.email || '').trim().toLowerCase();
      const isOwnerAdmin = Boolean((em && em === cfg.adminEmail) || prof.role === 'super_admin' || prof.role === 'admin');
      if (isOwnerAdmin) {
        state.settings.plan = 'pro';
        state.settings.userRole = 'owner';
        SafeDB.setKV('settings', state.settings);
        return;
      }
      let nextPlan = (prof.plan === 'pro') ? 'pro' : 'free';
      if (nextPlan === 'pro' && prof.pro_expires_at) {
        const expMs = new Date(prof.pro_expires_at).getTime();
        if (!isNaN(expMs) && expMs < Date.now()) nextPlan = 'free';
      }
      if (state.settings.plan !== nextPlan) {
        state.settings.plan = nextPlan;
        SafeDB.setKV('settings', state.settings);
      }
      if (prof.role && ['owner', 'manager', 'operator', 'accountant', 'viewer'].includes(prof.role)) {
        state.settings.userRole = prof.role;
      }
    }

    state.proCheckout = {
      period: 'monthly',
      wallet: DEFAULT_USDT_TRC20_WALLET,
      monthlyUsdt: 9,
      yearlyUsdt: 79,
      orders: []
    };

    function selectProUsdtPeriod(period) {
      state.proCheckout.period = period === 'yearly' ? 'yearly' : 'monthly';
      document.getElementById('pro-period-monthly')?.classList.toggle('active', state.proCheckout.period === 'monthly');
      document.getElementById('pro-period-yearly')?.classList.toggle('active', state.proCheckout.period === 'yearly');
    }

    function copyProUsdtWallet() {
      const inp = document.getElementById('pro-usdt-wallet-inp');
      const val = (inp && inp.value && inp.value.indexOf('YOUR_USDT') === -1 && inp.value.indexOf('در حال') === -1)
        ? inp.value
        : DEFAULT_USDT_TRC20_WALLET;
      if (inp && inp.value !== val) inp.value = val;
      try {
        if (inp) inp.select();
        navigator.clipboard?.writeText(val);
        document.execCommand('copy');
        showToast('آدرس کیف پول USDT TRC20 کپی شد');
      } catch (e) {}
    }

    async function loadProUsdtMetadata() {
      const cfg = getCloudCfg();
      const box = document.getElementById('pro-usdt-checkout-box');
      if (!box) return;
      state.proCheckout.wallet = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      const wInp = document.getElementById('pro-usdt-wallet-inp');
      if (wInp && (!wInp.value || wInp.value.indexOf('در حال') !== -1 || wInp.value.indexOf('YOUR_USDT') !== -1)) {
        wInp.value = state.proCheckout.wallet;
      }
      if (!cfg.enabled || !state.cloud.session) {
        box.classList.remove('hidden');
        return;
      }
      box.classList.remove('hidden');
      try {
        const settingsRows = await sbFetch('/rest/v1/app_settings?select=key,value', {
          token: state.cloud.session.access_token
        });
        if (Array.isArray(settingsRows)) {
          settingsRows.forEach(r => {
            if (r.key === 'usdt_trc20_wallet' && typeof r.value === 'string' && r.value.trim() && r.value.indexOf('YOUR_USDT') === -1) {
              state.proCheckout.wallet = r.value.trim();
            } else if (r.key === 'pro_pricing' && r.value && typeof r.value === 'object') {
              if (r.value.monthly_usdt) state.proCheckout.monthlyUsdt = Number(r.value.monthly_usdt);
              if (r.value.yearly_usdt) state.proCheckout.yearlyUsdt = Number(r.value.yearly_usdt);
            }
          });
        }
      } catch (e) {}
      if (wInp) wInp.value = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      const admWalletInp = document.getElementById('adm-usdt-wallet-inp');
      if (admWalletInp && !admWalletInp.value) admWalletInp.value = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      const admMoInp = document.getElementById('adm-pro-mo-inp');
      const admYrInp = document.getElementById('adm-pro-yr-inp');
      if (admMoInp) admMoInp.value = String(state.proCheckout.monthlyUsdt);
      if (admYrInp) admYrInp.value = String(state.proCheckout.yearlyUsdt);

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
      const wallet = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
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
       ۱۵.۷. مرکز فرماندهی سوپرادمین (تأیید سفارش‌های تتر، قفل دستگاه‌ها و مدیریت تیم چندکاربره)
       ========================================================================= */
    function switchSuperAdminTab(tab) {
      state.cloud.adminTab = tab || 'users';
      ['users', 'orders', 'wallet'].forEach(k => {
        const btn = document.getElementById('adm-subtab-' + k);
        const pane = document.getElementById('adm-pane-' + k);
        if (btn) btn.className = 'btn btn-xs ' + (k === state.cloud.adminTab ? 'btn-primary' : 'btn-secondary');
        if (pane) pane.classList.toggle('hidden', k !== state.cloud.adminTab);
      });
      if (tab === 'orders') refreshAdminUsdtOrders();
      if (tab === 'users') { refreshCloudUsersList(); refreshAdminDevicesList(); }
      if (tab === 'wallet') loadProUsdtMetadata();
    }

    async function refreshAdminUsdtOrders() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session || !isCloudAdmin()) return;
      try {
        const rows = await sbFetch('/rest/v1/usdt_orders?select=*&order=created_at.desc&limit=50', {
          token: state.cloud.session.access_token
        });
        state.cloud.usdtOrders = Array.isArray(rows) ? rows : [];
        renderAdminUsdtOrders();
      } catch (err) {
        showToast('خطا در دریافت سفارش‌های تتر: ' + (err.message || ''));
      }
    }

    function renderAdminUsdtOrders() {
      const box = document.getElementById('admin-usdt-orders-list');
      if (!box) return;
      const orders = state.cloud.usdtOrders || [];
      const pendingCnt = orders.filter(o => o.status === 'pending').length;
      const badgeEl = document.getElementById('adm-pending-orders-badge');
      if (badgeEl) badgeEl.textContent = fmtNum(pendingCnt);

      if (!orders.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">هیچ سفارش پرداخت تتری ثبت نشده است.</div>';
        return;
      }

      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });

      box.innerHTML = orders.map(o => {
        const u = usersMap[o.user_id] || {};
        const isPending = o.status === 'pending';
        const isOk = o.status === 'verified';
        const borderCol = isPending ? 'var(--waste)' : (isOk ? 'var(--in)' : 'var(--out)');
        const stText = isPending ? 'منتظر بررسی ⏳' : (isOk ? 'تأیید شده ✅' : 'رد شده ❌');
        const periodFa = o.plan_period === 'yearly' ? 'اشتراک ۱ ساله Pro' : 'اشتراک ۳۰ روزه Pro';
        const tx = String(o.tx_hash || '');
        return `
          <div class="tx-card" style="border-right-color:${borderCol};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.7812rem;">${escapeHtml(u.full_name || u.email || o.user_id.slice(0, 8))}</strong>
              <span class="badge ${isOk ? 'badge-in' : (isPending ? '' : 'badge-out')}">${stText}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>پلن: <strong style="color:var(--text);">${periodFa}</strong> — مبلغ: <strong class="ltr mono" style="color:var(--accent);">${o.amount_usdt} USDT (TRC20)</strong></div>
              <div>شناسه تراکنش: <a href="https://tronscan.org/#/transaction/${encodeURIComponent(tx)}" target="_blank" rel="noopener noreferrer" class="ltr mono" style="color:var(--accent);text-decoration:underline;word-break:break-all;">${escapeHtml(tx)}</a></div>
              <div>زمان ثبت: <span class="ltr mono">${fmtIsoToShamsi(o.created_at)}</span></div>
            </div>
            ${isPending ? `<div class="grid-2" style="border-top:1px solid var(--border);padding-top:7px;">
              <button type="button" class="btn btn-xs btn-in" onclick="reviewAdminUsdtOrder('${o.id}', 'verified')">تأیید و فعال‌سازی Pro</button>
              <button type="button" class="btn btn-xs btn-out" onclick="reviewAdminUsdtOrder('${o.id}', 'rejected')">رد تراکنش</button>
            </div>` : ''}
          </div>`;
      }).join('');
    }

    async function reviewAdminUsdtOrder(orderId, decision) {
      if (!state.cloud.session || !isCloudAdmin()) return;
      try {
        await sbFetch('/rest/v1/rpc/review_usdt_order', {
          method: 'POST',
          token: state.cloud.session.access_token,
          body: {
            p_order_id: orderId,
            p_decision: decision,
            p_admin_note: decision === 'verified' ? 'Verified by SuperAdmin' : 'Rejected by SuperAdmin'
          }
        });
        showToast(decision === 'verified' ? 'سفارش تأیید و اشتراک Pro کاربر فعال شد ✅' : 'سفارش تتر رد شد');
        await Promise.all([refreshAdminUsdtOrders(), refreshCloudUsersList()]);
      } catch (err) {
        showToast('خطا در بررسی سفارش: ' + (err.message || ''));
      }
    }

    async function refreshAdminDevicesList() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session || !isCloudAdmin()) return;
      try {
        const rows = await sbFetch('/rest/v1/device_licenses?select=*&order=last_seen_at.desc&limit=100', {
          token: state.cloud.session.access_token
        });
        state.cloud.devices = Array.isArray(rows) ? rows : [];
        renderAdminDevicesList();
      } catch (e) {}
    }

    function renderAdminDevicesList() {
      const box = document.getElementById('admin-devices-list');
      if (!box) return;
      const devs = state.cloud.devices || [];
      if (!devs.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:8px;">دستگاهی ثبت نشده است.</div>';
        return;
      }
      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
      box.innerHTML = devs.slice(0, 20).map(d => {
        const u = usersMap[d.user_id] || {};
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);font-size:0.6875rem;">
            <div style="min-width:0;">
              <div class="truncate"><strong>${escapeHtml(u.full_name || u.email || 'کاربر')}</strong> • <span class="ltr">${escapeHtml(d.device_name || d.platform || 'Device')}</span></div>
              <div class="ltr mono" style="color:var(--text-muted);font-size:0.6125rem;">${escapeHtml(d.device_fingerprint)} • ${fmtIsoToShamsi(d.last_seen_at)}</div>
            </div>
            <button type="button" class="btn btn-xs ${d.is_active ? 'btn-out' : 'btn-in'}" onclick="toggleAdminDeviceLicense('${d.id}', ${!d.is_active})">${d.is_active ? 'لغو مجوز' : 'فعال‌سازی'}</button>
          </div>`;
      }).join('');
    }

    async function toggleAdminDeviceLicense(deviceId, nextActive) {
      if (!state.cloud.session || !isCloudAdmin()) return;
      try {
        await sbFetch(`/rest/v1/device_licenses?id=eq.${encodeURIComponent(deviceId)}`, {
          method: 'PATCH',
          token: state.cloud.session.access_token,
          body: { is_active: nextActive }
        });
        showToast(nextActive ? 'مجوز دستگاه فعال شد' : 'دسترسی دستگاه مسدود شد');
        await refreshAdminDevicesList();
      } catch (err) {
        showToast('خطا در تغییر وضعیت دستگاه: ' + (err.message || ''));
      }
    }

    async function saveAdminWalletAndPricing() {
      if (!state.cloud.session || !isCloudAdmin()) return;
      const wallet = (document.getElementById('adm-usdt-wallet-inp')?.value || '').trim() || DEFAULT_USDT_TRC20_WALLET;
      const mo = Math.max(1, Number(document.getElementById('adm-pro-mo-inp')?.value || 9));
      const yr = Math.max(1, Number(document.getElementById('adm-pro-yr-inp')?.value || 79));
      try {
        await sbFetch('/rest/v1/app_settings', {
          method: 'POST',
          token: state.cloud.session.access_token,
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: [
            { key: 'usdt_trc20_wallet', value: wallet },
            { key: 'pro_pricing', value: { monthly_usdt: mo, yearly_usdt: yr, free_max_devices: 1, pro_max_devices: 5 } }
          ]
        });
        state.proCheckout.wallet = wallet;
        state.proCheckout.monthlyUsdt = mo;
        state.proCheckout.yearlyUsdt = yr;
        await loadProUsdtMetadata();
        showToast('آدرس کیف پول USDT TRC20 و تعرفه‌های Pro در سرور ذخیره شد');
      } catch (err) {
        showToast('خطا در ذخیره تنظیمات کیف پول: ' + (err.message || ''));
      }
    }

    async function loadTeamMembersList() {
      const cfg = getCloudCfg();
      const box = document.getElementById('team-members-list');
      if (!box) return;
      if (!cfg.enabled || !state.cloud.session) {
        box.innerHTML = '<div style="font-size:0.6875rem;color:var(--text-muted);">برای مدیریت تیم چندکاربره، ابتدا به سرور ابری متصل شوید.</div>';
        return;
      }
      try {
        const uid = state.cloud.session.user_id;
        const rows = await sbFetch(`/rest/v1/app_users?owner_id=eq.${encodeURIComponent(uid)}&select=*&order=created_at.desc`, {
          token: state.cloud.session.access_token
        });
        state.cloud.teamMembers = Array.isArray(rows) ? rows : [];
        if (!state.cloud.teamMembers.length) {
          box.innerHTML = '<div style="font-size:0.6875rem;color:var(--text-muted);">هنوز اپراتور یا حسابداری به تیم شما متصل نشده است.</div>';
          return;
        }
        box.innerHTML = state.cloud.teamMembers.map(m => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:var(--surface-1);border:1px solid var(--border);font-size:0.6875rem;">
            <div>
              <strong>${escapeHtml(m.full_name || m.email)}</strong>
              <div class="ltr" style="color:var(--text-muted);font-size:0.625rem;">${escapeHtml(m.email)} • نقش: ${escapeHtml(m.role)}</div>
            </div>
            <button type="button" class="btn btn-xs btn-out" onclick="removeTeamMember('${m.id}')">حذف از تیم</button>
          </div>
        `).join('');
      } catch (e) {}
    }

    async function linkTeamMemberByEmail() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) return showToast('ابتدا به حساب ابری وارد شوید');
      const email = (document.getElementById('team-invite-email')?.value || '').trim().toLowerCase();
      const role = document.getElementById('team-invite-role')?.value || 'operator';
      if (!email || !email.includes('@')) return showToast('ایمیل معتبر همکار را وارد کنید');
      try {
        const res = await sbFetch('/rest/v1/rpc/assign_team_member', {
          method: 'POST',
          token: state.cloud.session.access_token,
          body: { p_member_email: email, p_role: role }
        });
        if (res && res.ok === false) {
          return showToast(res.reason === 'NOT_FOUND' ? 'این ایمیل هنوز در برنامه ثبت‌نام نکرده است' : 'امکان افزودن وجود ندارد');
        }
        document.getElementById('team-invite-email').value = '';
        showToast('همکار به تیم انبار اضافه شد و مجوز نقش اعمال گردید');
        await loadTeamMembersList();
      } catch (err) {
        showToast('خطا در افزودن عضو تیم: ' + (err.message || ''));
      }
    }

    async function removeTeamMember(memberId) {
      if (!state.cloud.session) return;
      try {
        await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(memberId)}`, {
          method: 'PATCH',
          token: state.cloud.session.access_token,
          body: { owner_id: null, role: 'owner' }
        });
        showToast('عضو از تیم جدا شد');
        await loadTeamMembersList();
      } catch (err) {
        showToast('خطا در حذف عضو تیم: ' + (err.message || ''));
      }
    }

    /* =========================================================================
       ۱۶. راه‌اندازی فوری بدون قفل شدن روی اندروید
       ========================================================================= */


    /* =========================================================================
       ۱۵.۸. مرکز فرماندهی، داشبورد آماری و ردیاب هوشمند بازدیدهای سوپرادمین (v8.6.1)
       ========================================================================= */
    state.cloud.visits = state.cloud.visits || [];
    state.cloud.visitsTableMissing = false;
    state.cloud.saSection = 'users';
    state.cloud.saUserFilter = 'all';

    function detectVisitorEnv() {
      const ua = navigator.userAgent || '';
      let os = 'Other';
      if (/Android/i.test(ua)) os = 'Android';
      else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
      else if (/Windows/i.test(ua)) os = 'Windows';
      else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
      else if (/Linux/i.test(ua)) os = 'Linux';

      const isPwa = Boolean(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
      );
      const platform = isPwa ? 'PWA App' : 'Web Browser';
      const lang = typeof getAppLang === 'function' ? getAppLang() : 'fa';
      return { os, isPwa, platform, lang };
    }

    async function trackAppVisit(force = false) {
      try {
        const cfg = getCloudCfg();
        if (!cfg.enabled || !navigator.onLine) return;
        const sessKey = 'coopstock_visit_logged_v860';
        const loggedUser = state.cloud.session?.user_id || '';
        const prevLogged = sessionStorage.getItem(sessKey);
        if (!force && prevLogged && (prevLogged === '1' || prevLogged === loggedUser)) return;

        const env = detectVisitorEnv();
        const payload = {
          user_id: loggedUser || null,
          visitor_email: state.cloud.session?.email || state.cloud.profile?.email || null,
          platform: env.platform,
          os_name: env.os,
          is_pwa: env.isPwa,
          lang: env.lang,
          page_path: location.pathname || '/'
        };
        await fetch(cfg.url + '/rest/v1/app_visits', {
          method: 'POST',
          headers: {
            'apikey': cfg.key,
            'Authorization': 'Bearer ' + (state.cloud.session?.access_token || cfg.key),
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify(payload)
        });
        sessionStorage.setItem(sessKey, loggedUser || '1');
      } catch (e) {}
    }

    function openSuperAdminCommandCenter(forceRefresh = true) {
      if (!isCloudAdmin()) return;
      renderSuperAdminDashboard();
      if (forceRefresh || !(state.cloud.users || []).length) {
        refreshAllSuperAdminData(false);
      }
    }

    function switchSuperAdminSection(sec) {
      state.cloud.saSection = sec || 'users';
      ['users', 'orders', 'visits', 'wallet'].forEach(k => {
        const active = k === state.cloud.saSection;
        const btn = document.getElementById('sa-tab-btn-' + k);
        const pane = document.getElementById('sa-pane-' + k);
        if (btn) btn.className = 'btn btn-xs ' + (active ? 'btn-primary' : 'btn-secondary');
        if (pane) {
          pane.classList.toggle('hidden', !active);
          pane.style.display = active ? 'flex' : 'none';
        }
      });
      if (sec === 'wallet') {
        const wInp = document.getElementById('sa-usdt-wallet-inp');
        const mInp = document.getElementById('sa-pro-mo-inp');
        const yInp = document.getElementById('sa-pro-yr-inp');
        if (wInp) wInp.value = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
        if (mInp) mInp.value = state.proCheckout.monthlyUsdt || 9;
        if (yInp) yInp.value = state.proCheckout.yearlyUsdt || 79;
        if (typeof validateAndPreviewMasterWallet === 'function') validateAndPreviewMasterWallet();
        if (typeof renderWalletChangeHistory === 'function') renderWalletChangeHistory();
      }
    }

    function setSuperAdminUserFilter(f) {
      state.cloud.saUserFilter = f || 'all';
      ['all', 'pending', 'active', 'pro'].forEach(k => {
        const b = document.getElementById('sa-uf-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === state.cloud.saUserFilter ? 'btn-primary' : 'btn-secondary');
      });
      renderSuperAdminUsersAndDevices();
    }

    async function refreshAllSuperAdminData(showToastMsg = false) {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session || !isCloudAdmin()) return;
      const tok = state.cloud.session.access_token;
      try {
        const [usersRes, ordersRes, devRes, visitsRes] = await Promise.allSettled([
          sbFetch('/rest/v1/app_users?select=*&order=created_at.desc&limit=500', { token: tok }),
          sbFetch('/rest/v1/usdt_orders?select=*&order=created_at.desc&limit=200', { token: tok }),
          sbFetch('/rest/v1/device_licenses?select=*&order=last_seen_at.desc&limit=300', { token: tok }),
          sbFetch('/rest/v1/app_visits?select=*&order=created_at.desc&limit=500', { token: tok })
        ]);

        if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
          state.cloud.users = usersRes.value;
        }
        if (ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value)) {
          state.cloud.usdtOrders = ordersRes.value;
        }
        if (devRes.status === 'fulfilled' && Array.isArray(devRes.value)) {
          state.cloud.devices = devRes.value;
        }
        if (visitsRes.status === 'fulfilled' && Array.isArray(visitsRes.value)) {
          state.cloud.visits = visitsRes.value;
          state.cloud.visitsTableMissing = false;
        } else if (visitsRes.status === 'rejected') {
          const msg = String(visitsRes.reason?.message || '');
          if (msg.includes('app_visits') || msg.includes('404') || msg.includes('does not exist') || msg.includes('schema cache')) {
            state.cloud.visitsTableMissing = true;
          }
        }

        await loadProUsdtMetadata();
        const wInp = document.getElementById('sa-usdt-wallet-inp');
        const mInp = document.getElementById('sa-pro-mo-inp');
        const yInp = document.getElementById('sa-pro-yr-inp');
        if (wInp) wInp.value = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
        if (mInp) mInp.value = state.proCheckout.monthlyUsdt || 9;
        if (yInp) yInp.value = state.proCheckout.yearlyUsdt || 79;

        const lbl = document.getElementById('sa-last-updated-lbl');
        if (lbl) lbl.textContent = 'آخرین همگام‌سازی زنده: ' + fmtIsoToShamsi(new Date().toISOString());

        renderAdminUsersList();
        renderAdminUsdtOrders();
        renderAdminDevicesList();
        renderSuperAdminDashboard();
        if (showToastMsg) showToast('آمار و داده‌های مدیریت کل به‌روزرسانی شد ✅');
      } catch (err) {
        if (showToastMsg) showToast('خطا در بروزرسانی مدیریت کل: ' + (err.message || ''));
      }
    }

    function computeSuperAdminMetrics() {
      const users = state.cloud.users || [];
      const orders = state.cloud.usdtOrders || [];
      const devices = state.cloud.devices || [];
      const visits = state.cloud.visits || [];

      const now = new Date();
      const todayKey = now.toISOString().slice(0, 10);

      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.is_active).length;
      const pendingUsers = users.filter(u => !u.is_active).length;
      const proUsers = users.filter(u => u.plan === 'pro' || u.role === 'admin' || u.role === 'super_admin').length;
      const freeUsers = Math.max(0, totalUsers - proUsers);

      const verifiedOrders = orders.filter(o => o.status === 'verified');
      const pendingOrders = orders.filter(o => o.status === 'pending');
      const totalUsdt = verifiedOrders.reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
      const monthlyRev = verifiedOrders.filter(o => o.plan_period !== 'yearly').reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
      const yearlyRev = verifiedOrders.filter(o => o.plan_period === 'yearly').reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);

      const activeDevices = devices.filter(d => d.is_active).length;
      const revokedDevices = devices.filter(d => !d.is_active).length;

      const totalVisits = visits.length;
      const todayVisits = visits.filter(v => String(v.created_at || '').slice(0, 10) === todayKey).length;
      const pwaVisits = visits.filter(v => v.is_pwa).length;
      const pwaPct = totalVisits > 0 ? Math.round((pwaVisits / totalVisits) * 100) : 0;

      // Last 7 days trend buckets
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 86400000);
        const isoDay = d.toISOString().slice(0, 10);
        const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
        const lbl = toFaDigits(`${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`);
        const vCnt = visits.filter(v => String(v.created_at || '').slice(0, 10) === isoDay).length;
        const uCnt = users.filter(u => String(u.created_at || '').slice(0, 10) === isoDay).length;
        days.push({ isoDay, lbl, visits: vCnt, signups: uCnt });
      }

      // OS breakdown (from visits, or fallback to devices if visits empty)
      const osCounts = { Android: 0, Windows: 0, iOS: 0, macOS: 0, Other: 0 };
      const sourceList = visits.length ? visits.map(v => v.os_name || v.platform || 'Other') : devices.map(d => d.platform || 'Other');
      sourceList.forEach(raw => {
        const s = String(raw || '');
        if (/android/i.test(s)) osCounts.Android++;
        else if (/win/i.test(s)) osCounts.Windows++;
        else if (/ios|iphone|ipad/i.test(s)) osCounts.iOS++;
        else if (/mac/i.test(s)) osCounts.macOS++;
        else osCounts.Other++;
      });

      return {
        totalUsers, activeUsers, pendingUsers, proUsers, freeUsers,
        orders, verifiedOrders, pendingOrders, totalUsdt, monthlyRev, yearlyRev,
        devices, activeDevices, revokedDevices,
        visits, totalVisits, todayVisits, pwaVisits, pwaPct,
        days, osCounts
      };
    }

    function renderSuperAdminDashboard() {
      const m = computeSuperAdminMetrics();

      // KPIs
      const elVisTot = document.getElementById('sa-kpi-visits-total');
      const elVisSub = document.getElementById('sa-kpi-visits-sub');
      if (elVisTot) elVisTot.textContent = fmtNum(m.totalVisits);
      if (elVisSub) elVisSub.textContent = `امروز: ${fmtNum(m.todayVisits)} بازدید • نصب PWA: ${fmtNum(m.pwaPct)}٪`;

      const elUsrTot = document.getElementById('sa-kpi-users-total');
      const elUsrSub = document.getElementById('sa-kpi-users-sub');
      if (elUsrTot) elUsrTot.textContent = fmtNum(m.totalUsers);
      if (elUsrSub) elUsrSub.textContent = `فعال: ${fmtNum(m.activeUsers)} • منتظر تأیید: ${fmtNum(m.pendingUsers)} • Pro: ${fmtNum(m.proUsers)}`;

      const elRevTot = document.getElementById('sa-kpi-rev-total');
      const elRevSub = document.getElementById('sa-kpi-rev-sub');
      if (elRevTot) elRevTot.textContent = '$' + m.totalUsdt.toLocaleString('en-US');
      if (elRevSub) elRevSub.textContent = `تأییدشده: ${fmtNum(m.verifiedOrders.length)} • منتظر بررسی: ${fmtNum(m.pendingOrders.length)}`;

      const elDevTot = document.getElementById('sa-kpi-dev-total');
      const elDevSub = document.getElementById('sa-kpi-dev-sub');
      if (elDevTot) elDevTot.textContent = fmtNum(m.activeDevices);
      if (elDevSub) elDevSub.textContent = `کل ثبت‌شده: ${fmtNum(m.devices.length)} • مسدود: ${fmtNum(m.revokedDevices)}`;

      // Badges
      const bU = document.getElementById('sa-badge-users');
      const bO = document.getElementById('sa-badge-orders');
      const bV = document.getElementById('sa-badge-visits');
      if (bU) bU.textContent = fmtNum(m.totalUsers);
      if (bO) bO.textContent = fmtNum(m.orders.length);
      if (bV) bV.textContent = fmtNum(m.totalVisits);

      renderSuperAdminCharts(m);
      renderSuperAdminInsights(m);
      renderSuperAdminUsersAndDevices();
      renderSuperAdminOrdersPane();
      renderSuperAdminVisitsPane();
    }

    function renderSuperAdminCharts(m) {
      // 1. Area/Line Trend Chart (7-day visits & signups)
      const cVisits = document.getElementById('sa-chart-visits');
      if (cVisits) {
        const W = 360, H = 150, padL = 26, padR = 14, padT = 18, padB = 26;
        const maxVal = Math.max(4, ...m.days.map(d => Math.max(d.visits, d.signups)));
        const stepX = (W - padL - padR) / Math.max(1, m.days.length - 1);
        const ptsV = m.days.map((d, idx) => {
          const x = padL + idx * stepX;
          const y = H - padB - ((d.visits / maxVal) * (H - padT - padB));
          return { x, y, val: d.visits, lbl: d.lbl };
        });
        const ptsU = m.days.map((d, idx) => {
          const x = padL + idx * stepX;
          const y = H - padB - ((d.signups / maxVal) * (H - padT - padB));
          return { x, y, val: d.signups };
        });
        const lineV = ptsV.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        const areaV = `${lineV} L${ptsV[ptsV.length - 1].x.toFixed(1)},${H - padB} L${ptsV[0].x.toFixed(1)},${H - padB} Z`;
        const lineU = ptsU.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

        cVisits.innerHTML = `
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:155px;display:block;">
            <defs>
              <linearGradient id="saVisGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.38"/>
                <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
              </linearGradient>
            </defs>
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border)" stroke-width="1"/>
            <path d="${areaV}" fill="url(#saVisGrad)"/>
            <path d="${lineV}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${lineU}" fill="none" stroke="var(--in)" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>
            ${ptsV.map(p => `
              <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="var(--accent)"/>
              <text x="${p.x.toFixed(1)}" y="${Math.max(11, p.y - 6).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="8.5" font-weight="700">${fmtNum(p.val)}</text>
              <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="8.5">${p.lbl}</text>
            `).join('')}
          </svg>
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;font-size:0.6875rem;color:var(--text-muted);">
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:9px;height:9px;border-radius:50%;background:var(--accent);"></span> بازدید روزانه</span>
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:9px;height:9px;border-radius:50%;background:var(--in);"></span> ثبت‌نام جدید</span>
          </div>`;
      }

      // 2. Donut Chart (Pro vs Free vs Pending Users)
      const cDonut = document.getElementById('sa-chart-plan-donut');
      if (cDonut) {
        const tot = Math.max(1, m.totalUsers);
        const proDeg = (m.proUsers / tot) * 360;
        const pendDeg = (m.pendingUsers / tot) * 360;
        const proPct = m.totalUsers ? Math.round((m.proUsers / m.totalUsers) * 100) : 0;
        const freeActive = Math.max(0, m.activeUsers - m.proUsers);
        const r = 44, cx = 62, cy = 62, circ = 2 * Math.PI * r;
        const proLen = (m.proUsers / tot) * circ;
        const freeLen = (freeActive / tot) * circ;
        const pendLen = (m.pendingUsers / tot) * circ;

        cDonut.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <svg width="124" height="124" viewBox="0 0 124 124" style="flex-shrink:0;">
              <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="14"/>
              ${m.totalUsers > 0 ? `
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="14"
                  stroke-dasharray="${proLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--in)" stroke-width="14"
                  stroke-dasharray="${freeLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-proLen).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--waste)" stroke-width="14"
                  stroke-dasharray="${pendLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-(proLen + freeLen)).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
              ` : ''}
              <text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="900">${fmtNum(proPct)}٪</text>
              <text x="${cx}" y="${cy + 13}" text-anchor="middle" fill="var(--text-muted)" font-size="8.5">سهم Pro</text>
            </svg>
            <div style="flex:1;min-width:140px;display:flex;flex-direction:column;gap:7px;font-size:0.75rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--accent);"></span> اشتراک Pro</span>
                <strong class="mono">${fmtNum(m.proUsers)} نفر</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--in);"></span> رایگان فعال</span>
                <strong class="mono">${fmtNum(freeActive)} نفر</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--waste);"></span> منتظر تأیید</span>
                <strong class="mono">${fmtNum(m.pendingUsers)} نفر</strong>
              </div>
            </div>
          </div>`;
      }

      // 3. Revenue Bars Chart (USDT TRC20 Monthly vs Yearly vs Pending)
      const cRev = document.getElementById('sa-chart-revenue-bars');
      if (cRev) {
        const pendingSum = m.pendingOrders.reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
        const bars = [
          { lbl: 'پلن ماهانه', val: m.monthlyRev, col: 'var(--accent)' },
          { lbl: 'پلن سالانه', val: m.yearlyRev, col: 'var(--in)' },
          { lbl: 'در انتظار تأیید', val: pendingSum, col: 'var(--waste)' }
        ];
        const maxR = Math.max(10, ...bars.map(b => b.val));
        cRev.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:10px;padding-top:4px;">
            ${bars.map(b => {
              const pct = Math.min(100, Math.round((b.val / maxR) * 100));
              return `
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.7188rem;">
                    <span style="color:var(--text-muted);font-weight:700;">${b.lbl}</span>
                    <strong class="ltr mono" style="color:${b.col};">$${b.val.toLocaleString('en-US')} USDT</strong>
                  </div>
                  <div class="sa-bar-track">
                    <div class="sa-bar-fill" style="width:${pct}%;background:${b.col};"></div>
                  </div>
                </div>`;
            }).join('')}
            <div style="font-size:0.6875rem;color:var(--text-muted);border-top:1px dashed var(--border);padding-top:6px;display:flex;justify-content:space-between;">
              <span>کل تراکنش‌های ثبت‌شده: ${fmtNum(m.orders.length)}</span>
              <span>میانگین هر اشتراک: $${m.verifiedOrders.length ? (m.totalUsdt / m.verifiedOrders.length).toFixed(1) : '0'}</span>
            </div>
          </div>`;
      }

      // 4. Platform & OS Distribution
      const cPlat = document.getElementById('sa-chart-platforms');
      if (cPlat) {
        const entries = [
          { name: 'Android', count: m.osCounts.Android, col: 'var(--in)' },
          { name: 'Windows', count: m.osCounts.Windows, col: 'var(--accent)' },
          { name: 'iOS (iPhone/iPad)', count: m.osCounts.iOS, col: '#38bdf8' },
          { name: 'macOS / Linux', count: m.osCounts.macOS + m.osCounts.Other, col: 'var(--waste)' }
        ];
        const totalOs = Math.max(1, entries.reduce((s, e) => s + e.count, 0));
        cPlat.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:8px;padding-top:2px;">
            ${entries.map(e => {
              const pct = Math.round((e.count / totalOs) * 100);
              return `
                <div style="display:flex;flex-direction:column;gap:3px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.7188rem;">
                    <span class="ltr" style="font-weight:700;color:var(--text);">${e.name}</span>
                    <span class="mono" style="color:var(--text-muted);">${fmtNum(e.count)} (${fmtNum(pct)}٪)</span>
                  </div>
                  <div class="sa-bar-track">
                    <div class="sa-bar-fill" style="width:${pct}%;background:${e.col};"></div>
                  </div>
                </div>`;
            }).join('')}
          </div>`;
      }
    }

    function renderSuperAdminInsights(m) {
      const box = document.getElementById('sa-written-insights');
      if (!box) return;
      const items = [];

      if (m.visitsTableMissing) {
        items.push(`⚠️ <strong>جدول آمار بازدیدها (<code>app_visits</code>) هنوز در Supabase ایجاد نشده است:</strong> برای ثبت خودکار بازدیدهای کاربران و نمایش نمودار ترافیک زنده، روی دکمه «کد SQL دیتابیس» در بالا کلیک کرده و کد را در بخش SQL Editor پنل Supabase اجرا کنید.`);
      }

      if (m.pendingUsers > 0) {
        items.push(`🔔 <strong>اقدام فوری — ${fmtNum(m.pendingUsers)} کاربر در انتظار تأیید:</strong> هم‌اکنون ${fmtNum(m.pendingUsers)} حساب کاربری جدید ثبت‌نام کرده‌اند که منتظر تأیید شما برای ورود به سیستم هستند.`);
      }

      if (m.pendingOrders.length > 0) {
        const pendAmt = m.pendingOrders.reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
        items.push(`💰 <strong>تراکنش تتر در صف بررسی:</strong> ${fmtNum(m.pendingOrders.length)} سفارش ارتقا به پلن Pro به مجموع <strong>$${pendAmt} USDT</strong> ثبت شده و منتظر بررسی در Tronscan است.`);
      }

      const convRate = m.totalUsers > 0 ? ((m.proUsers / m.totalUsers) * 100).toFixed(1) : '0';
      const avgDailyVisits = (m.days.reduce((s, d) => s + d.visits, 0) / 7).toFixed(1);
      items.push(`📊 <strong>تحلیل رشد و تبدیل:</strong> از مجموع <strong>${fmtNum(m.totalUsers)}</strong> کاربر ثبت‌نامی، <strong>${fmtNum(m.proUsers)}</strong> کاربر (${toFaDigits(convRate)}٪) دارای اشتراک حرفه‌ای Pro هستند و میانگین بازدید روزانه در هفته اخیر <strong>${toFaDigits(avgDailyVisits)}</strong> بازدید بوده است.`);

      const topOs = Object.entries(m.osCounts).sort((a, b) => b[1] - a[1])[0];
      if (topOs && topOs[1] > 0) {
        items.push(`📱 <strong>رفتار کاربران و نصب PWA:</strong> بیشترین سهم بازدیدکنندگان مربوط به سیستم‌عامل <strong>${topOs[0]}</strong> است و <strong>${fmtNum(m.pwaPct)}٪</strong> از بازدیدها از طریق نسخه نصب‌شده (PWA Standalone) انجام شده است.`);
      }

      box.innerHTML = items.map(txt => `<div class="sa-insight-item"><div>${txt}</div></div>`).join('');
    }

    function renderSuperAdminUsersAndDevices() {
      const uBox = document.getElementById('sa-users-list');
      const dBox = document.getElementById('sa-devices-list');
      const cfg = getCloudCfg();

      if (uBox) {
        const all = state.cloud.users || [];
        const q = normalizeFaText(document.getElementById('sa-user-search')?.value || '');
        const f = state.cloud.saUserFilter || 'all';
        const filtered = all.filter(u => {
          if (f === 'pending' && u.is_active) return false;
          if (f === 'active' && !u.is_active) return false;
          if (f === 'pro' && u.plan !== 'pro' && u.role !== 'admin') return false;
          if (q) {
            const hay = normalizeFaText(`${u.full_name || ''} ${u.email || ''} ${u.phone || ''}`);
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (!filtered.length) {
          uBox.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">کاربری با این فیلتر یافت نشد.</div>';
        } else {
          uBox.innerHTML = filtered.map(u => {
            const isAdm = (u.email || '').toLowerCase() === cfg.adminEmail || u.role === 'admin' || u.role === 'super_admin';
            const active = Boolean(u.is_active);
            const isPro = u.plan === 'pro' || isAdm;
            return `
              <div class="tx-card" style="border-right-color:${active ? 'var(--in)' : 'var(--out)'};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
                    <strong style="font-size:0.8125rem;">${escapeHtml(u.full_name || 'بدون نام')}</strong>
                    ${isAdm ? '<span class="badge" style="border-color:var(--accent);color:var(--accent);">مالک و مدیر کل</span>' : ''}
                    ${isPro ? '<span class="badge badge-ok">PRO</span>' : '<span class="badge">Free</span>'}
                  </div>
                  <span class="badge ${active ? 'badge-in' : 'badge-out'}">${active ? 'فعال' : 'منتظر تأیید'}</span>
                </div>
                <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
                  <div>ایمیل: <strong class="ltr" style="color:var(--text);">${escapeHtml(u.email || '')}</strong></div>
                  ${u.phone ? `<div>موبایل: <a href="tel:${escapeHtml(u.phone)}" class="ltr mono" style="color:var(--accent);font-weight:800;text-decoration:none;">${toFaDigits(u.phone)}</a></div>` : ''}
                  <div>تاریخ عضویت: <span class="ltr mono">${fmtIsoToShamsi(u.created_at)}</span>${u.pro_expires_at ? ` • انقضای Pro: <span class="ltr mono">${fmtIsoToShamsi(u.pro_expires_at)}</span>` : ''}</div>
                </div>
                ${!isAdm ? `<div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid var(--border);padding-top:7px;">
                  <div style="display:flex;gap:6px;">
                    ${!active
                      ? `<button type="button" class="btn btn-xs btn-in btn-full" onclick="toggleCloudUserActive('${u.id}', true).then(()=>renderSuperAdminDashboard())">تأیید و فعال‌سازی حساب</button>`
                      : `<button type="button" class="btn btn-xs btn-out btn-full" onclick="toggleCloudUserActive('${u.id}', false).then(()=>renderSuperAdminDashboard())">تعلیق / غیرفعال کردن</button>`}
                  </div>
                  <div style="display:flex;gap:5px;">
                    <button type="button" class="btn btn-xs btn-primary btn-full" onclick="adminGrantUserPro('${u.id}', 30).then(()=>renderSuperAdminDashboard())">فعال‌سازی Pro (۳۰ روز)</button>
                    <button type="button" class="btn btn-xs btn-secondary btn-full" onclick="adminGrantUserPro('${u.id}', 365).then(()=>renderSuperAdminDashboard())">Pro (۱ ساله)</button>
                    ${u.plan === 'pro' ? `<button type="button" class="btn btn-xs btn-secondary" onclick="adminGrantUserPro('${u.id}', 0).then(()=>renderSuperAdminDashboard())">Free</button>` : ''}
                  </div>
                </div>` : ''}
              </div>`;
          }).join('');
        }
      }

      if (dBox) {
        const devs = state.cloud.devices || [];
        if (!devs.length) {
          dBox.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:8px;">دستگاهی ثبت نشده است.</div>';
        } else {
          const usersMap = {};
          (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
          dBox.innerHTML = devs.slice(0, 30).map(d => {
            const u = usersMap[d.user_id] || {};
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 9px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border);font-size:0.6875rem;">
                <div style="min-width:0;">
                  <div class="truncate"><strong>${escapeHtml(u.full_name || u.email || 'کاربر')}</strong> • <span class="ltr">${escapeHtml(d.device_name || d.platform || 'Device')}</span></div>
                  <div class="ltr mono" style="color:var(--text-muted);font-size:0.6125rem;">${escapeHtml(d.device_fingerprint)} • ${fmtIsoToShamsi(d.last_seen_at)}</div>
                </div>
                <button type="button" class="btn btn-xs ${d.is_active ? 'btn-out' : 'btn-in'}" onclick="toggleAdminDeviceLicense('${d.id}', ${!d.is_active}).then(()=>renderSuperAdminDashboard())">${d.is_active ? 'لغو مجوز' : 'فعال‌سازی'}</button>
              </div>`;
          }).join('');
        }
      }
    }

    function renderSuperAdminOrdersPane() {
      const box = document.getElementById('sa-orders-list');
      if (!box) return;
      const orders = state.cloud.usdtOrders || [];
      if (!orders.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">هنوز سفارش پرداخت تتری ثبت نشده است.</div>';
        return;
      }
      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
      box.innerHTML = orders.map(o => {
        const u = usersMap[o.user_id] || {};
        const isPending = o.status === 'pending';
        const isOk = o.status === 'verified';
        const borderCol = isPending ? 'var(--waste)' : (isOk ? 'var(--in)' : 'var(--out)');
        const stText = isPending ? 'منتظر بررسی ⏳' : (isOk ? 'تأیید شده ✅' : 'رد شده ❌');
        const periodFa = o.plan_period === 'yearly' ? 'اشتراک ۱ ساله Pro' : 'اشتراک ۳۰ روزه Pro';
        const tx = String(o.tx_hash || '');
        return `
          <div class="tx-card" style="border-right-color:${borderCol};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.7812rem;">${escapeHtml(u.full_name || u.email || String(o.user_id || '').slice(0, 8))}</strong>
              <span class="badge ${isOk ? 'badge-in' : (isPending ? '' : 'badge-out')}">${stText}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>پلن: <strong style="color:var(--text);">${periodFa}</strong> — مبلغ: <strong class="ltr mono" style="color:var(--accent);">${o.amount_usdt} USDT (TRC20)</strong></div>
              <div>هش تراکنش: <a href="https://tronscan.org/#/transaction/${encodeURIComponent(tx)}" target="_blank" rel="noopener noreferrer" class="ltr mono" style="color:var(--accent);text-decoration:underline;word-break:break-all;">${escapeHtml(tx)}</a></div>
              <div>زمان ثبت: <span class="ltr mono">${fmtIsoToShamsi(o.created_at)}</span></div>
            </div>
            ${isPending ? `<div class="grid-2" style="border-top:1px solid var(--border);padding-top:7px;">
              <button type="button" class="btn btn-xs btn-in" onclick="reviewAdminUsdtOrder('${o.id}', 'verified').then(()=>renderSuperAdminDashboard())">تأیید و فعال‌سازی Pro</button>
              <button type="button" class="btn btn-xs btn-out" onclick="reviewAdminUsdtOrder('${o.id}', 'rejected').then(()=>renderSuperAdminDashboard())">رد تراکنش</button>
            </div>` : ''}
          </div>`;
      }).join('');
    }

    function renderSuperAdminVisitsPane() {
      const box = document.getElementById('sa-visits-list');
      if (!box) return;
      const visits = state.cloud.visits || [];
      if (!visits.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">
          ${state.cloud.visitsTableMissing
            ? 'جدول app_visits در Supabase ساخته نشده است. از دکمه «کد SQL دیتابیس» در بالا برای ایجاد آن استفاده کنید.'
            : 'هنوز بازدیدی در جدول ثبت نشده است.'}
        </div>`;
        return;
      }
      box.innerHTML = visits.slice(0, 60).map(v => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border);font-size:0.7188rem;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span class="badge ${v.is_pwa ? 'badge-ok' : ''}">${v.is_pwa ? 'PWA' : 'Web'}</span>
            <strong class="ltr">${escapeHtml(v.os_name || 'Unknown')}</strong>
            <span class="ltr" style="color:var(--text-muted);">${escapeHtml(v.visitor_email || 'بازدیدکننده مهمان')}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;color:var(--text-muted);font-size:0.6562rem;">
            <span class="badge">${String(v.lang || 'fa').toUpperCase()}</span>
            <span class="ltr mono">${fmtIsoToShamsi(v.created_at)}</span>
          </div>
        </div>
      `).join('');
    }

    async function saveSuperAdminWalletConfig() {
      const w = (document.getElementById('sa-usdt-wallet-inp')?.value || '').trim();
      const mo = document.getElementById('sa-pro-mo-inp')?.value || 9;
      const yr = document.getElementById('sa-pro-yr-inp')?.value || 79;
      const admW = document.getElementById('adm-usdt-wallet-inp');
      const admM = document.getElementById('adm-pro-mo-inp');
      const admY = document.getElementById('adm-pro-yr-inp');
      if (admW) admW.value = w;
      if (admM) admM.value = mo;
      if (admY) admY.value = yr;
      await saveAdminWalletAndPricing();
    }

    function isValidTrc20Address(addr) {
      return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test((addr || '').trim());
    }

    function validateAndPreviewMasterWallet() {
      const inp = document.getElementById('adm-usdt-wallet-inp') || document.getElementById('sa-usdt-wallet-inp');
      const preview = document.getElementById('adm-wallet-active-preview');
      const badge = document.getElementById('adm-wallet-status-badge');
      const help = document.getElementById('adm-wallet-help-msg');
      if (!inp) return true;
      const val = inp.value.trim();
      if (preview) preview.textContent = val || '--';
      const valid = isValidTrc20Address(val);
      if (badge) {
        badge.textContent = valid ? 'فرمت TRC20 معتبر' : 'بررسی فرمت';
        badge.className = 'badge ' + (valid ? 'badge-ok' : 'badge-warn');
      }
      if (help) {
        help.style.color = valid ? 'var(--in)' : 'var(--text-muted)';
        help.textContent = valid
          ? 'آدرس TRC20 از نظر ساختار و طول استاندارد است. پس از ذخیره در سرور فوراً برای کاربران اعمال می‌شود.'
          : 'آدرس استاندارد TRC20 معمولاً با T شروع می‌شود و ۳۴ کاراکتر دارد؛ در صورت نیاز می‌توانید آدرس را وارد و ذخیره کنید.';
      }
      return valid;
    }

    function copyMasterWalletAddress() {
      const inp = document.getElementById('adm-usdt-wallet-inp') || document.getElementById('sa-usdt-wallet-inp');
      const addr = (inp?.value || '').trim();
      if (!addr) return showToast('آدرسی برای کپی وجود ندارد');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast('آدرس کیف پول کپی شد')).catch(() => {});
      } else {
        try {
          const tmp = document.createElement('textarea');
          tmp.value = addr;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
          showToast('آدرس کیف پول کپی شد');
        } catch (e) {}
      }
    }




    // === تاریخچه تغییر آدرس کیف پول تتر در بخش مدیریت کل (نسخه ۸.۶.۱) ===
    const WALLET_HISTORY_STORAGE_KEY = 'coopstock_wallet_history_v1';

    function getWalletChangeHistory() {
      try {
        const raw = localStorage.getItem(WALLET_HISTORY_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (e) {
        return [];
      }
    }

    function recordWalletChangeHistory(newAddress, prevAddress, moPrice, yrPrice) {
      const addr = (newAddress || '').trim();
      if (!addr) return;
      const list = getWalletChangeHistory();
      const top = list[0];
      const sameAsTop = top && top.address === addr && Number(top.monthlyUsdt) === Number(moPrice) && Number(top.yearlyUsdt) === Number(yrPrice);
      if (sameAsTop) return;
      const entry = {
        id: 'wh-' + Date.now(),
        address: addr,
        prevAddress: (prevAddress || '').trim(),
        monthlyUsdt: Number(moPrice) || 9,
        yearlyUsdt: Number(yrPrice) || 79,
        changedAt: new Date().toISOString(),
        changedBy: (state.cloud?.session?.email || state.cloud?.profile?.email || 'deeas.hedazkelam@gmail.com')
      };
      list.unshift(entry);
      try { localStorage.setItem(WALLET_HISTORY_STORAGE_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
      renderWalletChangeHistory();
    }

    function renderWalletChangeHistory() {
      const wrap = document.getElementById('adm-wallet-history-list');
      if (!wrap) return;
      const list = getWalletChangeHistory();
      if (!list.length) {
        wrap.innerHTML = '<div style="font-size:0.6875rem;color:var(--text-muted);padding:8px;background:var(--surface-2);border-radius:10px;border:1px dashed var(--border);">هنوز تغییری برای آدرس کیف پول ثبت نشده است.</div>';
        return;
      }
      wrap.innerHTML = list.map((item, idx) => {
        const dtLabel = typeof formatJalaliDateTime === 'function'
          ? formatJalaliDateTime(item.changedAt)
          : new Date(item.changedAt).toLocaleString('fa-IR');
        return `
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <span class="badge ${idx === 0 ? 'badge-ok' : 'badge-muted'}">${idx === 0 ? 'آخرین ثبت' : 'سابقه'}</span>
              <span class="mono" style="font-size:0.625rem;color:var(--text-muted);">${dtLabel}</span>
            </div>
            <div class="ltr mono" style="font-size:0.6875rem;color:var(--text);word-break:break-all;user-select:all;">${item.address}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:0.625rem;color:var(--text-muted);flex-wrap:wrap;">
              <span>تعرفه: <strong class="mono">${item.monthlyUsdt}</strong> USDT ماهانه • <strong class="mono">${item.yearlyUsdt}</strong> USDT سالانه</span>
              <button type="button" class="btn btn-xs btn-secondary" onclick="copySpecificWalletAddr('${item.address.replace(/'/g, '')}')">کپی</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function copySpecificWalletAddr(addr) {
      if (!addr) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast('آدرس کیف پول کپی شد')).catch(() => {});
      }
    }

    (function initUnifiedMasterWalletController() {
      if (window.__coopMasterWalletUnified) return;
      window.__coopMasterWalletUnified = true;

      const prevAddrInit = (document.getElementById('adm-usdt-wallet-inp')?.value || 'TPoH5von9EieKngbvifrU53N8HsrVAaYBG').trim();
      if (prevAddrInit && !getWalletChangeHistory().length) {
        const moInit = Number(document.getElementById('adm-pro-mo-inp')?.value || 9);
        const yrInit = Number(document.getElementById('adm-pro-yr-inp')?.value || 79);
        recordWalletChangeHistory(prevAddrInit, '', moInit, yrInit);
      }
      renderWalletChangeHistory();

      const origSwitchTab = window.switchSuperAdminTab;
      if (typeof origSwitchTab === 'function') {
        window.switchSuperAdminTab = function(tab) {
          origSwitchTab.apply(this, arguments);
          ['users', 'orders', 'wallet'].forEach(k => {
            const p = document.getElementById('adm-pane-' + k);
            if (p) p.style.display = (k === (tab || 'users')) ? 'flex' : 'none';
          });
          if (tab === 'wallet') {
            validateAndPreviewMasterWallet();
            renderWalletChangeHistory();
          }
        };
      }

      const origSave = window.saveAdminWalletAndPricing;
      if (typeof origSave === 'function') {
        window.saveAdminWalletAndPricing = async function() {
          const admInp = document.getElementById('adm-usdt-wallet-inp');
          const saInp = document.getElementById('sa-usdt-wallet-inp');
          const prevAddr = (document.getElementById('adm-wallet-active-preview')?.textContent || admInp?.value || '').trim();
          const addr = (admInp?.value || saInp?.value || '').trim();
          if (!addr) return showToast('لطفاً آدرس کیف پول تتر را وارد کنید');
          if (!isValidTrc20Address(addr)) {
            const ok = await (typeof appConfirm === 'function'
              ? appConfirm('این آدرس با فرمت استاندارد ۳۴ کاراکتری TRC20 همخوانی ندارد. با این حال ذخیره شود؟')
              : Promise.resolve(true));
            if (!ok) return;
          }
          const moVal = Number(document.getElementById('adm-pro-mo-inp')?.value || 9);
          const yrVal = Number(document.getElementById('adm-pro-yr-inp')?.value || 79);
          await origSave.apply(this, arguments);
          if (saInp) saInp.value = addr;
          const saMo = document.getElementById('sa-pro-mo-inp');
          const saYr = document.getElementById('sa-pro-yr-inp');
          if (saMo) saMo.value = moVal;
          if (saYr) saYr.value = yrVal;
          validateAndPreviewMasterWallet();
          recordWalletChangeHistory(addr, prevAddr, moVal, yrVal);
        };
      }
    })();
