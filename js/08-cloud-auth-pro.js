    /* =========================================================================
       ۱۵.۵. سیستم احراز هویت ابری واقعی (Supabase) و پنل مدیریت کاربران (v8.10.10)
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

    function parseJwtExpMs(token) {
      try {
        const parts = String(token || '').split('.');
        if (parts.length !== 3) return 0;
        const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
        const payload = JSON.parse(atob(padded));
        return payload && payload.exp ? Number(payload.exp) * 1000 : 0;
      } catch (e) {
        return 0;
      }
    }

    function isJwtExpiredOrSoon(token, bufferSec = 60) {
      const expMs = parseJwtExpMs(token);
      if (!expMs) return false;
      return Date.now() >= (expMs - bufferSec * 1000);
    }

    let _refreshTokenPromise = null;
    async function refreshCloudSessionToken() {
      if (_refreshTokenPromise) return _refreshTokenPromise;
      _refreshTokenPromise = (async () => {
        const cfg = getCloudCfg();
        const sess = state.cloud?.session;
        if (!cfg.enabled || !sess || !sess.refresh_token) return '';
        try {
          const res = await fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            headers: {
              'apikey': cfg.key,
              'Authorization': 'Bearer ' + cfg.key,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ refresh_token: sess.refresh_token })
          });
          if (!res.ok) return '';
          const data = await res.json();
          if (data && data.access_token) {
            state.cloud.session.access_token = data.access_token;
            if (data.refresh_token) state.cloud.session.refresh_token = data.refresh_token;
            try {
              const saved = await SafeDB.getKV('cloudSession', null);
              if (saved && saved.session) {
                await SafeDB.setKV('cloudSession', {
                  session: state.cloud.session,
                  profile: state.cloud.profile || saved.profile || null
                });
              }
            } catch (e) {}
            return data.access_token;
          }
        } catch (e) {}
        return '';
      })();
      try {
        return await _refreshTokenPromise;
      } finally {
        _refreshTokenPromise = null;
      }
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
      const cleanMsg = String(msg || '')
        .replace(/خطا در\s*In:/gi, t('خطای ورود:', 'Sign-in error:', 'Giriş hatası:'))
        .replace(/خطا در\s*Sign In:/gi, t('خطای ورود:', 'Sign-in error:', 'Giriş hatası:'));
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
      if (!cfg.enabled) throw new Error(t('تنظیمات سرور ابری وارد نشده است', 'Cloud server settings are not configured', 'Bulut sunucu ayarları yapılandırılmamış'));
      let token = opts.token || state.cloud.session?.access_token || cfg.key;
      const isUserToken = Boolean(token && token !== cfg.key && state.cloud?.session?.refresh_token);
      if (isUserToken && isJwtExpiredOrSoon(token, 60)) {
        const fresh = await refreshCloudSessionToken();
        if (fresh) token = fresh;
      }
      const doReq = async (authTok) => {
        const headers = {
          'apikey': cfg.key,
          'Authorization': 'Bearer ' + authTok,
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
        return { res, data };
      };

      let { res, data } = await doReq(token);
      if (!res.ok && !opts._retried && isUserToken) {
        const rawErr = String((data && (data.msg || data.error_description || data.message || data.error)) || '');
        if (res.status === 401 || /jwt expired|invalid jwt|token.*expired/i.test(rawErr)) {
          const fresh = await refreshCloudSessionToken();
          if (fresh && fresh !== token) {
            ({ res, data } = await doReq(fresh));
          }
        }
      }

      if (!res.ok) {
        const errMsg = (data && (data.msg || data.error_description || data.message || data.error)) || (t('خطای سرور: ', 'Server error: ', 'Sunucu hatası: ') + res.status);
        throw new Error(errMsg);
      }
      return data;
    }

    async function handleCloudSignup(ev) {
      ev.preventDefault();
      hideAuthGateAlert();
      const cfg = getCloudCfg();
      if (!cfg.enabled) return showAuthGateAlert(t('سرور ابری هنوز پیکربندی نشده است.', 'Cloud server is not configured yet.', 'Bulut sunucusu henüz yapılandırılmadı.'), 'err');

      const fullName = document.getElementById('reg-fullname').value.trim();
      const phone = toEnDigits(document.getElementById('reg-phone').value.trim());
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const password = document.getElementById('reg-pass').value;
      const btn = document.getElementById('signup-submit-btn');

      if (!fullName || !email || password.length < 6) {
        return showAuthGateAlert(
          t('لطفاً نام کامل، ایمیل معتبر و رمز حداقل ۶ کاراکتری وارد کنید.',
            'Please enter your full name, a valid email, and a password of at least 6 characters.',
            'Lütfen tam adınızı, geçerli bir e-posta ve en az 6 karakterli bir şifre girin.'),
          'err'
        );
      }

      try {
        if (btn) { btn.disabled = true; btn.textContent = t('در حال ثبت‌نام...', 'Signing up...', 'Kaydediliyor...'); }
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
            ? t('حساب مدیر کل ساخته و فعال شد! اکنون با ایمیل و رمز خود وارد شوید.',
                'SuperAdmin account created and activated! Sign in now with your email and password.',
                'Süper Yönetici hesabı oluşturuldu ve etkinleştirildi! Şimdi e-posta ve şifrenizle giriş yapın.')
            : t('ثبت‌نام شما انجام شد! حساب شما در صف انتظار تأیید مدیر قرار گرفت و پس از فعال‌سازی توسط مدیر می‌توانید وارد شوید.',
                'Registration completed! Your account is pending administrator approval and can sign in once activated.',
                'Kaydınız tamamlandı! Hesabınız yönetici onayını bekliyor; etkinleştirildikten sonra giriş yapabilirsiniz.'),
          'ok'
        );
        const lu = document.getElementById('login-user');
        if (lu) lu.value = email;
      } catch (err) {
        const m = String(err.message || '');
        if (m.includes('already registered')) {
          showAuthGateAlert(
            t('این ایمیل قبلاً ثبت‌نام شده است. از تب ورود وارد شوید.',
              'This email is already registered. Please sign in from the Sign In tab.',
              'Bu e-posta zaten kayıtlı. Lütfen Giriş Yap sekmesinden giriş yapın.'),
            'warn'
          );
        } else {
          showAuthGateAlert(t('خطا در ثبت‌نام: ', 'Sign-up error: ', 'Kayıt hatası: ') + m, 'err');
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = t('ثبت‌نام', 'Sign Up', 'Kayıt Ol'); }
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
          showToast(t('خوش آمدید به CoopStock نسخه ۸.۱۰.۱۰', 'Welcome to CoopStock v8.10.10', 'CoopStock v8.10.10 sürümüne hoş geldiniz'));
        } else {
          showAuthGateAlert(t('نام کاربری یا رمز عبور اشتباه است.', 'Invalid username or password.', 'Kullanıcı adı veya şifre hatalı.'), 'err');
        }
        return;
      }

      const btn = document.getElementById('login-submit-btn');
      try {
        if (btn) { btn.disabled = true; btn.textContent = t('در حال بررسی حساب...', 'Verifying account...', 'Hesap doğrulanıyor...'); }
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
          showAuthGateAlert(
            t('حساب شما ثبت شده است اما هنوز توسط مدیر کل تأیید و فعال نشده است. لطفاً پس از تأیید مدیر مجدداً وارد شوید.',
              'Your account is registered, but has not been approved and activated by the administrator yet. Please try again after approval.',
              'Hesabınız kaydedildi ancak henüz yönetici tarafından onaylanıp etkinleştirilmedi. Onaylandıktan sonra tekrar giriş yapın.'),
            'warn'
          );
          return;
        }

        const devCheck = await verifyCloudDeviceLicense(session, prof);
        if (devCheck && devCheck.allowed === false) {
          state.cloud.session = null;
          state.cloud.profile = null;
          await SafeDB.setKV('cloudSession', null);
          const maxD = devCheck.max_devices || 1;
          const reasonMsg = devCheck.reason === 'DEVICE_REVOKED'
            ? t('دسترسی این دستگاه توسط مدیر کل مسدود شده است.', 'Access for this device has been revoked by the administrator.', 'Bu cihazın erişimi yönetici tarafından engellendi.')
            : t(`سقف مجاز دستگاه‌های فعال (${maxD} دستگاه) برای این حساب تکمیل شده است. برای اتصال تا ۵ دستگاه هم‌زمان به پلن Pro ارتقا دهید.`,
                `Active device limit (${maxD} device(s)) reached for this account. Upgrade to Pro to connect up to 5 devices simultaneously.`,
                `Bu hesap için aktif cihaz limiti (${maxD} cihaz) doldu. Aynı anda 5 cihaza kadar bağlanmak için Pro plana yükseltin.`);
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
        showToast(t(`خوش آمدید ${prof.full_name || email}`, `Welcome, ${prof.full_name || email}`, `Hoş geldiniz, ${prof.full_name || email}`));
      } catch (err) {
        const m = String(err.message || '');
        if (m.includes('Invalid login credentials')) {
          showAuthGateAlert(
            t('ایمیل یا رمز عبور اشتباه است. اگر حساب ندارید از تب «ثبت‌نام» اقدام کنید.',
              'Incorrect email or password. If you do not have an account, use the "Sign Up" tab.',
              'E-posta veya şifre hatalı. Hesabınız yoksa "Kayıt Ol" sekmesinden kayıt olun.'),
            'err'
          );
        } else if (m.includes('Failed to fetch') || m.includes('NetworkError')) {
          showAuthGateAlert(
            t('اتصال اینترنت برقرار نیست. برای اولین ورود به سرور ابری نیاز به اینترنت دارید.',
              'No internet connection. An internet connection is required for your first cloud sign-in.',
              'İnternet bağlantısı yok. İlk bulut girişi için internet bağlantısı gereklidir.'),
            'err'
          );
        } else {
          showAuthGateAlert(t('خطا در ورود: ', 'Sign-in error: ', 'Giriş hatası: ') + m, 'err');
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = t('ورود', 'Sign In', 'Giriş Yap'); }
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
      showToast(t('از حساب خارج شدید و برنامه قفل شد', 'Signed out and app locked', 'Oturum kapatıldı ve uygulama kilitlendi'));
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
        showToast(t('تنظیمات سرور ابری ذخیره شد', 'Cloud server settings saved', 'Bulut sunucu ayarları kaydedildi'));
        if (state.cloud.session) { refreshCloudUsersList(); if (isCloudAdmin()) { refreshAdminUsdtOrders(); refreshAdminDevicesList(); } loadTeamMembersList(); }
      } else {
        showToast(t('اتصال سرور ابری پاک شد', 'Cloud server connection cleared', 'Bulut sunucu bağlantısı temizlendi'));
      }
    }

    function syncSuperAdminNavLabels() {
      const sbSaBtn = document.getElementById('sb-nav-superadmin');
      const hdrSaBtn = document.getElementById('hdr-superadmin-btn');
      const subTxt = t('مرکز فرماندهی', 'Command Center', 'Komuta Merkezi');
      const titleTxt = t('مدیریت کل', 'SuperAdmin', 'Süper Yönetici');
      const fullTitle = t('مرکز فرماندهی و داشبورد آماری مدیریت کل', 'SuperAdmin Command Center & Analytics', 'Süper Yönetici Komuta Merkezi');
      if (sbSaBtn) {
        sbSaBtn.setAttribute('title', fullTitle);
        sbSaBtn.setAttribute('aria-label', titleTxt);
        const subEl = sbSaBtn.querySelector('.sb-sa-sub');
        const titleEl = sbSaBtn.querySelector('.sb-sa-title');
        if (subEl) subEl.textContent = subTxt;
        if (titleEl) titleEl.textContent = titleTxt;
      }
      if (hdrSaBtn) {
        hdrSaBtn.setAttribute('title', titleTxt);
        hdrSaBtn.setAttribute('aria-label', titleTxt);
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
      syncSuperAdminNavLabels();

      if (curBox) {
        if (cfg.enabled && (prof || sess)) {
          const name = prof?.full_name || sess?.full_name || t('کاربر سیستم', 'System User', 'Sistem Kullanıcısı');
          const email = prof?.email || sess?.email || '';
          document.getElementById('cloud-cur-name').textContent = name;
          document.getElementById('cloud-cur-email').textContent = email;
          const bdg = document.getElementById('cloud-cur-role-badge');
          if (bdg) {
            bdg.textContent = adm ? t('مدیر کل (Admin)', 'SuperAdmin', 'Süper Yönetici') : t('کاربر تاییدشده', 'Verified User', 'Onaylı Kullanıcı');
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
      if (!cfg.enabled) return showToast(t('ابتدا آدرس و کلید Supabase را وارد کنید', 'Please enter Supabase URL and Key first', 'Önce Supabase URL ve Anahtarını girin'));
      if (!state.cloud.session) return showToast(t('برای دریافت لیست کاربران، با حساب مدیر وارد شوید', 'Sign in with an admin account to fetch users', 'Kullanıcıları görmek için yönetici hesabıyla giriş yapın'));
      try {
        state.cloud.loading = true;
        const rows = await sbFetch('/rest/v1/app_users?select=*&order=created_at.desc', {});
        state.cloud.users = Array.isArray(rows) ? rows : [];
        renderAdminUsersList();
        showToast(t('لیست کاربران بروزرسانی شد', 'Users list updated', 'Kullanıcı listesi güncellendi'));
      } catch (err) {
        showToast(t('خطا در دریافت کاربران: ', 'Error fetching users: ', 'Kullanıcılar alınırken hata: ') + (err.message || ''));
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
        const l = typeof getAppLang === 'function' ? getAppLang() : 'fa';
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        if (l === 'en' || l === 'tr') {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          return `${y}-${m}-${day} • ${hh}:${mm}`;
        }
        const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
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
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">${t('کاربری در این بخش یافت نشد.', 'No users found in this section.', 'Bu bölümde kullanıcı bulunamadı.')}</div>`;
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
                <strong style="font-size:0.8125rem;">${escapeHtml(u.full_name || t('بدون نام', 'Unnamed', 'İsimsiz'))}</strong>
                ${isAdm ? `<span class="badge" style="border-color:var(--accent);color:var(--accent);">${t('مدیر کل', 'SuperAdmin', 'Süper Yönetici')}</span>` : ''}
              </div>
              <span class="badge ${active ? 'badge-in' : 'badge-out'}">${active ? t('فعال', 'Active', 'Aktif') : t('غیرفعال / منتظر تأیید', 'Inactive / Pending', 'Pasif / Onay Bekliyor')}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>${t('ایمیل:', 'Email:', 'E-posta:')} <strong class="ltr" style="color:var(--text);">${escapeHtml(u.email || '')}</strong></div>
              ${u.phone ? `<div>${t('موبایل:', 'Mobile:', 'Telefon:')} <a href="tel:${escapeHtml(u.phone)}" class="ltr mono" style="color:var(--accent);font-weight:800;text-decoration:none;">${fmtNum(u.phone)}</a></div>` : ''}
              <div>${t('تاریخ ثبت‌نام:', 'Registered:', 'Kayıt Tarihi:')} <span class="ltr mono">${fmtIsoToShamsi(u.created_at)}</span></div>
            </div>
            ${!isAdm ? `<div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid var(--border);padding-top:7px;">
              <div style="display:flex;gap:6px;">
                ${!active
                  ? `<button type="button" class="btn btn-xs btn-in btn-full" onclick="toggleCloudUserActive('${u.id}', true)">${t('تأیید و فعال‌سازی حساب', 'Approve & Activate', 'Onayla ve Etkinleştir')}</button>`
                  : `<button type="button" class="btn btn-xs btn-out btn-full" onclick="toggleCloudUserActive('${u.id}', false)">${t('غیرفعال کردن دسترسی', 'Suspend Access', 'Erişimi Askıya Al')}</button>`}
              </div>
              <div style="display:flex;gap:5px;">
                <button type="button" class="btn btn-xs btn-primary btn-full" onclick="adminGrantUserPro('${u.id}', 30)">${t('فعال‌سازی Pro (۳۰ روز)', 'Grant Pro (30d)', 'Pro Ver (30g)')}</button>
                <button type="button" class="btn btn-xs btn-secondary btn-full" onclick="adminGrantUserPro('${u.id}', 365)">${t('Pro (۱ ساله)', 'Pro (1 Yr)', 'Pro (1 Yıl)')}</button>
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
          body: { is_active: nextActive, status: nextActive ? 'approved' : 'suspended' }
        });
        const target = state.cloud.users.find(x => x.id === userId);
        if (target) { target.is_active = nextActive; target.status = nextActive ? 'approved' : 'suspended'; }
        renderAdminUsersList();
        showToast(nextActive
          ? t('حساب کاربر تأیید و فعال شد', 'User account approved and activated', 'Kullanıcı hesabı onaylandı ve etkinleştirildi')
          : t('حساب کاربر غیرفعال شد', 'User account suspended', 'Kullanıcı hesabı askıya alındı'));
      } catch (err) {
        showToast(t('خطا در تغییر وضعیت کاربر: ', 'Error updating user status: ', 'Kullanıcı durumu güncellenemedi: ') + (err.message || ''));
      }
    }

    function renderSupabaseSqlModal() {
      const ta = document.getElementById('sb-sql-code');
      if (!ta) return;
      if (isCloudAdmin()) {
        ta.value = `-- ============================================================================
-- CoopStock v8.10.10 — Master Cloud Auth, Device License Lock, USDT Pro, Visits & Sync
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
        ta.value = `-- CoopStock v8.10.10 — Personal Cloud Backup & Sync Table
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
      try {
        document.execCommand('copy');
        showToast(t('کد SQL کپی شد؛ در Supabase Run کنید', 'SQL code copied; run it in Supabase SQL Editor', 'SQL kodu kopyalandı; Supabase SQL Düzenleyicide çalıştırın'));
      } catch (e) {}
    }

    /* =========================================================================
       ۱۵.۶. قفل سخت‌افزاری دستگاه، اعتبارسنجی لایسنس ابری، پرداخت تتر Pro و پنل سوپرادمین (نسخه ۸.۱۰.۱۰)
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

    function isSuperAdminEmailOrSession(session, prof) {
      const cfg = getCloudCfg();
      const em = String(
        session?.email ||
        session?.user?.email ||
        prof?.email ||
        state.cloud?.session?.email ||
        state.cloud?.profile?.email ||
        document.getElementById('auth-login-email')?.value ||
        ''
      ).trim().toLowerCase();
      return Boolean(
        (em && (em === MASTER_OWNER_EMAIL || (cfg.adminEmail && em === cfg.adminEmail))) ||
        prof?.role === 'super_admin' ||
        prof?.role === 'admin'
      );
    }

    async function verifyCloudDeviceLicense(session, prof = null) {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !session || !session.access_token) return { allowed: true };
      if (isSuperAdminEmailOrSession(session, prof)) {
        return { allowed: true, superAdminBypass: true, unlimited: true };
      }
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

    const USDT_NETWORK_META = {
      TRC20: {
        label: 'TRC20 (TRON)',
        explorerTx: (tx) => `https://tronscan.org/#/transaction/${encodeURIComponent(tx)}`,
        explorerName: 'Tronscan',
        regex: /^T[1-9A-HJ-NP-Za-km-z]{33}$/
      },
      BEP20: {
        label: 'BEP20 (BNB Chain)',
        explorerTx: (tx) => `https://bscscan.com/tx/${encodeURIComponent(tx)}`,
        explorerName: 'BscScan',
        regex: /^0x[a-fA-F0-9]{40}$/
      },
      TON: {
        label: 'TON (Open Network)',
        explorerTx: (tx) => `https://tonviewer.com/transaction/${encodeURIComponent(tx)}`,
        explorerName: 'Tonviewer',
        regex: /^(UQ|EQ|kQ|0Q)[A-Za-z0-9_-]{46}$/
      }
    };

    state.proCheckout = {
      period: 'monthly',
      network: 'TRC20',
      wallets: { TRC20: DEFAULT_USDT_TRC20_WALLET, BEP20: '', TON: '' },
      wallet: DEFAULT_USDT_TRC20_WALLET,
      monthlyUsdt: 9,
      yearlyUsdt: 79,
      coupons: { WELCOME20: { type: 'percent', value: 20, active: true } },
      appliedCoupon: null,
      orders: []
    };

    function extractCleanTxHash(rawInput) {
      let s = String(rawInput || '').trim();
      if (!s) return '';
      const urlMatch = s.match(/(?:transaction|tx)\/([a-zA-Z0-9_-]{20,100})/i);
      if (urlMatch && urlMatch[1]) s = urlMatch[1];
      return s.replace(/[^a-zA-Z0-9_-]/g, '');
    }

    function getEffectiveUsdtAmount() {
      const base = state.proCheckout.period === 'yearly'
        ? Number(state.proCheckout.yearlyUsdt || 79)
        : Number(state.proCheckout.monthlyUsdt || 9);
      const cp = state.proCheckout.appliedCoupon;
      if (!cp || !cp.active) return { base, final: base, discount: 0 };
      const disc = cp.type === 'percent'
        ? Math.round((base * Number(cp.value || 0)) / 100 * 100) / 100
        : Math.min(base - 1, Number(cp.value || 0));
      const final = Math.max(1, Math.round((base - disc) * 100) / 100);
      return { base, final, discount: Math.max(0, Math.round((base - final) * 100) / 100) };
    }

    function updateProCheckoutPriceUI() {
      const { base, final, discount } = getEffectiveUsdtAmount();
      const moLbl = document.getElementById('pro-price-mo-lbl');
      const yrLbl = document.getElementById('pro-price-yr-lbl');
      const finalLbl = document.getElementById('pro-final-usdt-lbl');
      if (moLbl) moLbl.textContent = '$' + state.proCheckout.monthlyUsdt;
      if (yrLbl) yrLbl.textContent = '$' + state.proCheckout.yearlyUsdt;
      if (finalLbl) {
        finalLbl.innerHTML = discount > 0
          ? `<span style="text-decoration:line-through;opacity:0.6;margin-inline-end:6px;">$${base}</span> <strong>$${final} USDT</strong>`
          : `<strong>$${final} USDT</strong>`;
      }
    }

    function selectProUsdtPeriod(period) {
      state.proCheckout.period = period === 'yearly' ? 'yearly' : 'monthly';
      document.getElementById('pro-period-monthly')?.classList.toggle('active', state.proCheckout.period === 'monthly');
      document.getElementById('pro-period-yearly')?.classList.toggle('active', state.proCheckout.period === 'yearly');
      updateProCheckoutPriceUI();
    }

    function selectProUsdtNetwork(net) {
      const key = USDT_NETWORK_META[net] ? net : 'TRC20';
      state.proCheckout.network = key;
      const w = (state.proCheckout.wallets && state.proCheckout.wallets[key]) || DEFAULT_USDT_TRC20_WALLET;
      state.proCheckout.wallet = w;
      const wInp = document.getElementById('pro-usdt-wallet-inp');
      if (wInp) wInp.value = w;
      const netBadge = document.getElementById('pro-usdt-net-badge');
      if (netBadge) netBadge.textContent = USDT_NETWORK_META[key].label;
      ['TRC20', 'BEP20', 'TON'].forEach(n => {
        const btn = document.getElementById('pro-net-' + n);
        if (btn) btn.classList.toggle('active', n === key);
      });
    }

    function applyProUsdtCoupon() {
      const code = (document.getElementById('pro-usdt-coupon-inp')?.value || '').trim().toUpperCase();
      if (!code) {
        state.proCheckout.appliedCoupon = null;
        updateProCheckoutPriceUI();
        return;
      }
      const found = state.proCheckout.coupons && state.proCheckout.coupons[code];
      if (!found || !found.active) {
        state.proCheckout.appliedCoupon = null;
        updateProCheckoutPriceUI();
        return showToast(t('کد تخفیف معتبر نیست یا منقضی شده است', 'Invalid or expired promo code', 'Geçersiz veya süresi dolmuş promosyon kodu'));
      }
      state.proCheckout.appliedCoupon = Object.assign({ code }, found);
      updateProCheckoutPriceUI();
      showToast(t(`کد تخفیف ${code} اعمال شد ✅`, `Promo code ${code} applied ✅`, `${code} promosyon kodu uygulandı ✅`));
    }

    function copyProUsdtAmount() {
      const { final } = getEffectiveUsdtAmount();
      try { navigator.clipboard?.writeText(String(final)); } catch (e) {}
      showToast(t(`مبلغ ${final} USDT کپی شد`, `Amount ${final} USDT copied`, `${final} USDT tutarı kopyalandı`));
    }

    async function pasteProTxHashFromClipboard() {
      try {
        const txt = await navigator.clipboard.readText();
        const clean = extractCleanTxHash(txt);
        const inp = document.getElementById('pro-usdt-txhash-inp');
        if (inp && clean) {
          inp.value = clean;
          showToast(t('شناسه تراکنش استخراج و جای‌گذاری شد', 'TX Hash extracted & pasted', 'İşlem Hash çıkarıldı ve yapıştırıldı'));
        }
      } catch (e) {
        showToast(t('دسترسی به کلیپ‌بورد مسدود است؛ دستی Paste کنید', 'Clipboard blocked; please paste manually', 'Pano engellendi; manuel yapıştırın'));
      }
    }

    function copyProUsdtWallet() {
      const inp = document.getElementById('pro-usdt-wallet-inp');
      const val = (inp && inp.value && inp.value.indexOf('YOUR_USDT') === -1 && inp.value.indexOf('در حال') === -1)
        ? inp.value
        : (state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET);
      if (inp && inp.value !== val) inp.value = val;
      try {
        if (inp) inp.select();
        navigator.clipboard?.writeText(val);
        document.execCommand('copy');
        showToast(t(`آدرس کیف پول USDT (${state.proCheckout.network}) کپی شد`, `USDT (${state.proCheckout.network}) wallet copied`, `USDT (${state.proCheckout.network}) cüzdanı kopyalandı`));
      } catch (e) {}
    }

    async function loadProUsdtMetadata() {
      const cfg = getCloudCfg();
      const box = document.getElementById('pro-usdt-checkout-box');
      if (!box) return;
      state.proCheckout.wallet = state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      box.classList.remove('hidden');

      if (cfg.enabled && state.cloud.session) {
        try {
          const settingsRows = await sbFetch('/rest/v1/app_settings?select=key,value', {});
          if (Array.isArray(settingsRows)) {
            settingsRows.forEach(r => {
              if (r.key === 'usdt_trc20_wallet' && typeof r.value === 'string' && r.value.trim()) {
                state.proCheckout.wallets.TRC20 = r.value.trim();
                state.proCheckout.wallet = r.value.trim();
              } else if (r.key === 'usdt_wallets' && r.value && typeof r.value === 'object') {
                if (r.value.trc20) state.proCheckout.wallets.TRC20 = r.value.trc20.trim();
                if (r.value.bep20) state.proCheckout.wallets.BEP20 = r.value.bep20.trim();
                if (r.value.ton) state.proCheckout.wallets.TON = r.value.ton.trim();
              } else if (r.key === 'pro_pricing' && r.value && typeof r.value === 'object') {
                if (r.value.monthly_usdt) state.proCheckout.monthlyUsdt = Number(r.value.monthly_usdt);
                if (r.value.yearly_usdt) state.proCheckout.yearlyUsdt = Number(r.value.yearly_usdt);
              } else if (r.key === 'usdt_coupons' && r.value && typeof r.value === 'object') {
                state.proCheckout.coupons = r.value;
              }
            });
          }
        } catch (e) {}
      }

      ['BEP20', 'TON'].forEach(net => {
        const btn = document.getElementById('pro-net-' + net);
        if (btn) btn.classList.toggle('hidden', !(state.proCheckout.wallets && state.proCheckout.wallets[net]));
      });
      selectProUsdtNetwork(state.proCheckout.network || 'TRC20');
      updateProCheckoutPriceUI();

      const admWalletInp = document.getElementById('adm-usdt-wallet-inp');
      if (admWalletInp && !admWalletInp.value) admWalletInp.value = state.proCheckout.wallets.TRC20 || DEFAULT_USDT_TRC20_WALLET;
      const admMoInp = document.getElementById('adm-pro-mo-inp');
      const admYrInp = document.getElementById('adm-pro-yr-inp');
      if (admMoInp) admMoInp.value = String(state.proCheckout.monthlyUsdt);
      if (admYrInp) admYrInp.value = String(state.proCheckout.yearlyUsdt);

      if (!cfg.enabled || !state.cloud.session) return;

      try {
        const orders = await sbFetch(`/rest/v1/usdt_orders?user_id=eq.${encodeURIComponent(state.cloud.session.user_id)}&select=*&order=created_at.desc&limit=5`, {});
        state.proCheckout.orders = Array.isArray(orders) ? orders : [];
      } catch (e) { state.proCheckout.orders = []; }

      const listEl = document.getElementById('pro-usdt-orders-list');
      if (listEl) {
        listEl.innerHTML = state.proCheckout.orders.map(o => {
          const isOk = o.status === 'verified';
          const isRej = o.status === 'rejected';
          const stLbl = isOk
            ? t('۱.ثبت ✓ ← ۲.تأیید شبکه ✓ ← ۳.فعال 🚀', '1.Sent ✓ → 2.Verified ✓ → 3.Active 🚀', '1.Gönderildi ✓ → 2.Onaylı ✓ → 3.Aktif 🚀')
            : (isRej
              ? t('رد شده ❌ (شناسه تراکنش نامعتبر)', 'Rejected ❌ (Invalid TX)', 'Reddedildi ❌ (Geçersiz İşlem)')
              : t('۱.ثبت ✓ ← ۲.در صف بررسی ⏳ ← ۳.فعال‌سازی', '1.Sent ✓ → 2.Reviewing ⏳ → 3.Activate', '1.Gönderildi ✓ → 2.İnceleniyor ⏳ → 3.Aktif'));
          const net = escapeHtml(o.network || 'TRC20');
          return `<div style="display:flex;flex-direction:column;gap:3px;font-size:0.6562rem;padding:6px 8px;border-radius:9px;background:var(--surface-1);border:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="ltr mono">${escapeHtml((o.tx_hash || '').slice(0, 14))}... (${o.amount_usdt} USDT • ${net})</span>
            </div>
            <strong style="color:${isOk ? 'var(--in)' : (isRej ? 'var(--out)' : 'var(--waste)')};">${stLbl}</strong>
          </div>`;
        }).join('');
      }
    }

    async function submitProUsdtOrder() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) return showToast(t('ابتدا به حساب ابری وارد شوید', 'Please sign in to your cloud account first', 'Önce bulut hesabınıza giriş yapın'));
      const rawTx = document.getElementById('pro-usdt-txhash-inp')?.value || '';
      const txHash = extractCleanTxHash(rawTx);
      if (txHash.length < 16) return showToast(t('لطفاً شناسه تراکنش (TX Hash) معتبر وارد کنید', 'Please enter a valid Transaction Hash (TX Hash)', 'Lütfen geçerli bir İşlem Hash (TX Hash) girin'));
      const net = state.proCheckout.network || 'TRC20';
      const wallet = (state.proCheckout.wallets && state.proCheckout.wallets[net]) || state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      const { final, discount } = getEffectiveUsdtAmount();
      const couponCode = state.proCheckout.appliedCoupon?.code || '';
      const btn = document.getElementById('pro-usdt-submit-btn');
      try {
        if (btn) { btn.disabled = true; btn.textContent = t('در حال ثبت تراکنش...', 'Submitting transaction...', 'İşlem gönderiliyor...'); }
        await sbFetch('/rest/v1/usdt_orders', {
          method: 'POST',
          headers: { 'Prefer': 'return=minimal' },
          body: {
            user_id: state.cloud.session.user_id,
            user_email: state.cloud.session.email || '',
            plan_type: state.proCheckout.period,
            plan_period: state.proCheckout.period,
            amount_usdt: final,
            network: net,
            wallet_address: wallet,
            receiver_wallet: wallet,
            tx_hash: txHash,
            coupon_code: couponCode,
            discount_usdt: discount
          }
        });
        document.getElementById('pro-usdt-txhash-inp').value = '';
        showToast(t('تراکنش ثبت شد! پس از تأیید مدیر کل، اشتراک Pro شما فعال می‌شود ✅', 'Transaction submitted! Pro activates once verified by SuperAdmin ✅', 'İşlem gönderildi! Süper Yönetici onayladıktan sonra Pro etkinleşir ✅'));
        await loadProUsdtMetadata();
      } catch (err) {
        showToast(t('خطا در ثبت تراکنش: ', 'Error submitting transaction: ', 'İşlem gönderilirken hata: ') + (err.message || ''));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = t('ثبت تراکنش و درخواست فعال‌سازی Pro', 'Submit TX & Request Pro Activation', 'İşlemi Gönder ve Pro Aktivasyonu İste'); }
      }
    }

    async function adminGrantUserPro(userId, days) {
      if (!state.cloud.session) return;
      try {
        const isGrant = days > 0;
        const expiry = isGrant ? new Date(Date.now() + days * 86400000).toISOString() : null;
        await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(userId)}`, {
          method: 'PATCH',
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
        showToast(isGrant
          ? t(`اشتراک Pro (${fmtNum(days)} روزه) فعال شد`, `Pro subscription (${days} days) activated`, `Pro abonelik (${days} gün) etkinleştirildi`)
          : t('پلن کاربر به رایگان تغییر یافت', 'User plan reverted to Free', 'Kullanıcı planı Ücretsiz olarak değiştirildi'));
      } catch (err) {
        showToast(t('خطا در تغییر پلن کاربر: ', 'Error updating user plan: ', 'Kullanıcı planı güncellenemedi: ') + (err.message || ''));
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
        const rows = await sbFetch('/rest/v1/usdt_orders?select=*&order=created_at.desc&limit=50', {});
        state.cloud.usdtOrders = Array.isArray(rows) ? rows : [];
        renderAdminUsdtOrders();
      } catch (err) {
        showToast(t('خطا در دریافت سفارش‌های تتر: ', 'Error fetching USDT orders: ', 'USDT siparişleri alınırken hata: ') + (err.message || ''));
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
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">${t('هیچ سفارش پرداخت تتری ثبت نشده است.', 'No USDT payment orders recorded yet.', 'Henüz USDT ödeme siparişi kaydedilmedi.')}</div>`;
        return;
      }

      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });

      box.innerHTML = orders.map(o => {
        const u = usersMap[o.user_id] || {};
        const isPending = o.status === 'pending';
        const isOk = o.status === 'verified';
        const borderCol = isPending ? 'var(--waste)' : (isOk ? 'var(--in)' : 'var(--out)');
        const stText = isPending
          ? t('منتظر بررسی ⏳', 'Pending Review ⏳', 'İnceleme Bekliyor ⏳')
          : (isOk ? t('تأیید شده ✅', 'Verified ✅', 'Onaylandı ✅') : t('رد شده ❌', 'Rejected ❌', 'Reddedildi ❌'));
        const periodLbl = o.plan_period === 'yearly'
          ? t('اشتراک ۱ ساله Pro', '1-Year Pro Plan', '1 Yıllık Pro Plan')
          : t('اشتراک ۳۰ روزه Pro', '30-Day Pro Plan', '30 Günlük Pro Plan');
        const tx = String(o.tx_hash || '');
        return `
          <div class="tx-card" style="border-right-color:${borderCol};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.7812rem;">${escapeHtml(u.full_name || u.email || String(o.user_id || '').slice(0, 8))}</strong>
              <span class="badge ${isOk ? 'badge-in' : (isPending ? '' : 'badge-out')}">${stText}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>${t('پلن:', 'Plan:', 'Plan:')} <strong style="color:var(--text);">${periodLbl}</strong> — ${t('مبلغ:', 'Amount:', 'Tutar:')} <strong class="ltr mono" style="color:var(--accent);">${o.amount_usdt} USDT (TRC20)</strong></div>
              <div>${t('شناسه تراکنش:', 'TX Hash:', 'İşlem Hash:')} <a href="${(USDT_NETWORK_META[o.network || 'TRC20'] || USDT_NETWORK_META.TRC20).explorerTx(tx)}" target="_blank" rel="noopener noreferrer" class="ltr mono" style="color:var(--accent);text-decoration:underline;word-break:break-all;">${escapeHtml(tx)}</a></div>
              <div>${t('زمان ثبت:', 'Submitted:', 'Gönderim:')} <span class="ltr mono">${fmtIsoToShamsi(o.created_at)}</span></div>
            </div>
            ${isPending ? `<div class="grid-2" style="border-top:1px solid var(--border);padding-top:7px;">
              <button type="button" class="btn btn-xs btn-in" onclick="reviewAdminUsdtOrder('${o.id}', 'verified')">${t('تأیید و فعال‌سازی Pro', 'Verify & Activate Pro', 'Onayla ve Pro Etkinleştir')}</button>
              <button type="button" class="btn btn-xs btn-out" onclick="reviewAdminUsdtOrder('${o.id}', 'rejected')">${t('رد تراکنش', 'Reject TX', 'İşlemi Reddet')}</button>
            </div>` : ''}
          </div>`;
      }).join('');
    }

    async function reviewAdminUsdtOrder(orderId, decision) {
      if (!state.cloud.session || !isCloudAdmin()) return;
      try {
        await sbFetch('/rest/v1/rpc/review_usdt_order', {
          method: 'POST',
          body: {
            p_order_id: orderId,
            p_decision: decision,
            p_admin_note: decision === 'verified' ? 'Verified by SuperAdmin' : 'Rejected by SuperAdmin'
          }
        });
        showToast(decision === 'verified'
          ? t('سفارش تأیید و اشتراک Pro کاربر فعال شد ✅', 'Order verified and Pro subscription activated ✅', 'Sipariş onaylandı ve Pro abonelik etkinleştirildi ✅')
          : t('سفارش تتر رد شد', 'USDT order rejected', 'USDT siparişi reddedildi'));
        await Promise.all([refreshAdminUsdtOrders(), refreshCloudUsersList()]);
      } catch (err) {
        showToast(t('خطا در بررسی سفارش: ', 'Error reviewing order: ', 'Sipariş incelenirken hata: ') + (err.message || ''));
      }
    }

    async function refreshAdminDevicesList() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session || !isCloudAdmin()) return;
      try {
        const rows = await sbFetch('/rest/v1/device_licenses?select=*&order=last_seen_at.desc&limit=100', {});
        state.cloud.devices = Array.isArray(rows) ? rows : [];
        renderAdminDevicesList();
      } catch (e) {}
    }

    function renderAdminDevicesList() {
      const box = document.getElementById('admin-devices-list');
      if (!box) return;
      const devs = state.cloud.devices || [];
      if (!devs.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:8px;">${t('دستگاهی ثبت نشده است.', 'No devices registered yet.', 'Henüz kayıtlı cihaz yok.')}</div>`;
        return;
      }
      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
      box.innerHTML = devs.slice(0, 20).map(d => {
        const u = usersMap[d.user_id] || {};
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);font-size:0.6875rem;">
            <div style="min-width:0;">
              <div class="truncate"><strong>${escapeHtml(u.full_name || u.email || t('کاربر', 'User', 'Kullanıcı'))}</strong> • <span class="ltr">${escapeHtml(d.device_name || d.platform || 'Device')}</span></div>
              <div class="ltr mono" style="color:var(--text-muted);font-size:0.6125rem;">${escapeHtml(d.device_fingerprint)} • ${fmtIsoToShamsi(d.last_seen_at)}</div>
            </div>
            <button type="button" class="btn btn-xs ${d.is_active ? 'btn-out' : 'btn-in'}" onclick="toggleAdminDeviceLicense('${d.id}', ${!d.is_active})">${d.is_active ? t('لغو مجوز', 'Revoke', 'İptal Et') : t('فعال‌سازی', 'Activate', 'Etkinleştir')}</button>
          </div>`;
      }).join('');
    }

    async function toggleAdminDeviceLicense(deviceId, nextActive) {
      if (!state.cloud.session || !isCloudAdmin()) return;
      try {
        await sbFetch(`/rest/v1/device_licenses?id=eq.${encodeURIComponent(deviceId)}`, {
          method: 'PATCH',
          body: { is_active: nextActive }
        });
        showToast(nextActive
          ? t('مجوز دستگاه فعال شد', 'Device license activated', 'Cihaz lisansı etkinleştirildi')
          : t('دسترسی دستگاه مسدود شد', 'Device access revoked', 'Cihaz erişimi engellendi'));
        await refreshAdminDevicesList();
      } catch (err) {
        showToast(t('خطا در تغییر وضعیت دستگاه: ', 'Error updating device status: ', 'Cihaz durumu güncellenemedi: ') + (err.message || ''));
      }
    }

    async function saveAdminWalletAndPricing() {
      if (!state.cloud.session || !isCloudAdmin()) return;
      if (isJwtExpiredOrSoon(state.cloud.session.access_token, 90)) {
        await refreshCloudSessionToken();
      }
      const wallet = (document.getElementById('adm-usdt-wallet-inp')?.value || '').trim() || DEFAULT_USDT_TRC20_WALLET;
      const mo = Math.max(1, Number(document.getElementById('adm-pro-mo-inp')?.value || 9));
      const yr = Math.max(1, Number(document.getElementById('adm-pro-yr-inp')?.value || 79));
      try {
        await sbFetch('/rest/v1/app_settings', {
          method: 'POST',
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
        showToast(t('آدرس کیف پول USDT TRC20 و تعرفه‌های Pro در سرور ذخیره شد', 'USDT TRC20 wallet & Pro pricing saved to server', 'USDT TRC20 cüzdanı ve Pro tarifeleri sunucuya kaydedildi'));
      } catch (err) {
        showToast(t('خطا در ذخیره تنظیمات کیف پول: ', 'Error saving wallet settings: ', 'Cüzdan ayarları kaydedilirken hata: ') + (err.message || ''));
      }
    }

    async function loadTeamMembersList() {
      const cfg = getCloudCfg();
      const box = document.getElementById('team-members-list');
      if (!box) return;
      if (!cfg.enabled || !state.cloud.session) {
        box.innerHTML = `<div style="font-size:0.6875rem;color:var(--text-muted);">${t('برای مدیریت تیم چندکاربره، ابتدا به سرور ابری متصل شوید.', 'Connect to the cloud server first to manage multi-user teams.', 'Çok kullanıcılı ekibi yönetmek için önce bulut sunucusuna bağlanın.')}</div>`;
        return;
      }
      try {
        const uid = state.cloud.session.user_id;
        const rows = await sbFetch(`/rest/v1/app_users?owner_id=eq.${encodeURIComponent(uid)}&select=*&order=created_at.desc`, {});
        state.cloud.teamMembers = Array.isArray(rows) ? rows : [];
        if (!state.cloud.teamMembers.length) {
          box.innerHTML = `<div style="font-size:0.6875rem;color:var(--text-muted);">${t('هنوز اپراتور یا حسابداری به تیم شما متصل نشده است.', 'No operators or accountants linked to your team yet.', 'Ekibinize henüz operatör veya muhasebeci bağlanmadı.')}</div>`;
          return;
        }
        box.innerHTML = state.cloud.teamMembers.map(m => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:var(--surface-1);border:1px solid var(--border);font-size:0.6875rem;">
            <div>
              <strong>${escapeHtml(m.full_name || m.email)}</strong>
              <div class="ltr" style="color:var(--text-muted);font-size:0.625rem;">${escapeHtml(m.email)} • ${t('نقش:', 'Role:', 'Rol:')} ${escapeHtml(m.role)}</div>
            </div>
            <button type="button" class="btn btn-xs btn-out" onclick="removeTeamMember('${m.id}')">${t('حذف از تیم', 'Remove', 'Ekipten Çıkar')}</button>
          </div>
        `).join('');
      } catch (e) {}
    }

    async function linkTeamMemberByEmail() {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) return showToast(t('ابتدا به حساب ابری وارد شوید', 'Please sign in to your cloud account first', 'Önce bulut hesabınıza giriş yapın'));
      const email = (document.getElementById('team-invite-email')?.value || '').trim().toLowerCase();
      const role = document.getElementById('team-invite-role')?.value || 'operator';
      if (!email || !email.includes('@')) return showToast(t('ایمیل معتبر همکار را وارد کنید', 'Please enter a valid teammate email', 'Geçerli bir ekip arkadaşı e-postası girin'));
      try {
        const res = await sbFetch('/rest/v1/rpc/assign_team_member', {
          method: 'POST',
          body: { p_member_email: email, p_role: role }
        });
        if (res && res.ok === false) {
          return showToast(res.reason === 'NOT_FOUND'
            ? t('این ایمیل هنوز در برنامه ثبت‌نام نکرده است', 'This email has not signed up in the app yet', 'Bu e-posta henüz uygulamaya kaydolmamış')
            : t('امکان افزودن وجود ندارد', 'Unable to add team member', 'Ekip üyesi eklenemedi'));
        }
        document.getElementById('team-invite-email').value = '';
        showToast(t('همکار به تیم انبار اضافه شد و مجوز نقش اعمال گردید', 'Teammate added to warehouse team with assigned role', 'Ekip arkadaşı depo ekibine eklendi ve rol atandı'));
        await loadTeamMembersList();
      } catch (err) {
        showToast(t('خطا در افزودن عضو تیم: ', 'Error adding team member: ', 'Ekip üyesi eklenirken hata: ') + (err.message || ''));
      }
    }

    async function removeTeamMember(memberId) {
      if (!state.cloud.session) return;
      try {
        await sbFetch(`/rest/v1/app_users?id=eq.${encodeURIComponent(memberId)}`, {
          method: 'PATCH',
          body: { owner_id: null, role: 'owner' }
        });
        showToast(t('عضو از تیم جدا شد', 'Member removed from team', 'Üye ekipten çıkarıldı'));
        await loadTeamMembersList();
      } catch (err) {
        showToast(t('خطا در حذف عضو تیم: ', 'Error removing team member: ', 'Ekip üyesi çıkarılırken hata: ') + (err.message || ''));
      }
    }

    /* =========================================================================
       ۱۵.۸. مرکز فرماندهی، داشبورد آماری و ردیاب هوشمند بازدیدهای سوپرادمین (v8.10.10)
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
        syncSuperAdminWalletInputsFromState();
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
      if (isJwtExpiredOrSoon(state.cloud.session.access_token, 90)) {
        await refreshCloudSessionToken();
      }
      try {
        const [usersRes, ordersRes, devRes, visitsRes] = await Promise.allSettled([
          sbFetch('/rest/v1/app_users?select=*&order=created_at.desc&limit=500', {}),
          sbFetch('/rest/v1/usdt_orders?select=*&order=created_at.desc&limit=200', {}),
          sbFetch('/rest/v1/device_licenses?select=*&order=last_seen_at.desc&limit=300', {}),
          sbFetch('/rest/v1/app_visits?select=*&order=created_at.desc&limit=500', {})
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
        if (lbl) lbl.textContent = t('آخرین همگام‌سازی زنده: ', 'Last live sync: ', 'Son canlı eşitleme: ') + fmtIsoToShamsi(new Date().toISOString());

        renderAdminUsersList();
        renderAdminUsdtOrders();
        renderAdminDevicesList();
        renderSuperAdminDashboard();
        if (showToastMsg) showToast(t('آمار و داده‌های مدیریت کل به‌روزرسانی شد ✅', 'SuperAdmin stats & data updated ✅', 'Süper Yönetici verileri güncellendi ✅'));
      } catch (err) {
        if (showToastMsg) showToast(t('خطا در بروزرسانی مدیریت کل: ', 'Error refreshing SuperAdmin: ', 'Süper Yönetici yenilenirken hata: ') + (err.message || ''));
      }
    }

    function computeSuperAdminMetrics() {
      const users = state.cloud.users || [];
      const orders = state.cloud.usdtOrders || [];
      const devices = state.cloud.devices || [];
      const visits = state.cloud.visits || [];

      const now = new Date();
      const todayKey = now.toISOString().slice(0, 10);
      const l = typeof getAppLang === 'function' ? getAppLang() : 'fa';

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
        let lbl = '';
        if (l === 'en' || l === 'tr') {
          lbl = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
        } else {
          const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
          lbl = toFaDigits(`${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`);
        }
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
      const pctUnit = t('٪', '%', '%');

      // KPIs
      const elVisTot = document.getElementById('sa-kpi-visits-total');
      const elVisSub = document.getElementById('sa-kpi-visits-sub');
      if (elVisTot) elVisTot.textContent = fmtNum(m.totalVisits);
      if (elVisSub) elVisSub.textContent = t(
        `امروز: ${fmtNum(m.todayVisits)} بازدید • نصب PWA: ${fmtNum(m.pwaPct)}٪`,
        `Today: ${fmtNum(m.todayVisits)} visits • PWA: ${fmtNum(m.pwaPct)}%`,
        `Bugün: ${fmtNum(m.todayVisits)} ziyaret • PWA: %${fmtNum(m.pwaPct)}`
      );

      const elUsrTot = document.getElementById('sa-kpi-users-total');
      const elUsrSub = document.getElementById('sa-kpi-users-sub');
      if (elUsrTot) elUsrTot.textContent = fmtNum(m.totalUsers);
      if (elUsrSub) elUsrSub.textContent = t(
        `فعال: ${fmtNum(m.activeUsers)} • منتظر تأیید: ${fmtNum(m.pendingUsers)} • Pro: ${fmtNum(m.proUsers)}`,
        `Active: ${fmtNum(m.activeUsers)} • Pending: ${fmtNum(m.pendingUsers)} • Pro: ${fmtNum(m.proUsers)}`,
        `Aktif: ${fmtNum(m.activeUsers)} • Bekleyen: ${fmtNum(m.pendingUsers)} • Pro: ${fmtNum(m.proUsers)}`
      );

      const elRevTot = document.getElementById('sa-kpi-rev-total');
      const elRevSub = document.getElementById('sa-kpi-rev-sub');
      if (elRevTot) elRevTot.textContent = '$' + m.totalUsdt.toLocaleString('en-US');
      if (elRevSub) elRevSub.textContent = t(
        `تأییدشده: ${fmtNum(m.verifiedOrders.length)} • منتظر بررسی: ${fmtNum(m.pendingOrders.length)}`,
        `Verified: ${fmtNum(m.verifiedOrders.length)} • Pending: ${fmtNum(m.pendingOrders.length)}`,
        `Onaylı: ${fmtNum(m.verifiedOrders.length)} • Bekleyen: ${fmtNum(m.pendingOrders.length)}`
      );

      const elDevTot = document.getElementById('sa-kpi-dev-total');
      const elDevSub = document.getElementById('sa-kpi-dev-sub');
      if (elDevTot) elDevTot.textContent = fmtNum(m.activeDevices);
      if (elDevSub) elDevSub.textContent = t(
        `کل ثبت‌شده: ${fmtNum(m.devices.length)} • مسدود: ${fmtNum(m.revokedDevices)}`,
        `Total Registered: ${fmtNum(m.devices.length)} • Revoked: ${fmtNum(m.revokedDevices)}`,
        `Toplam Kayıtlı: ${fmtNum(m.devices.length)} • Engelli: ${fmtNum(m.revokedDevices)}`
      );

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
      const pctUnit = t('٪', '%', '%');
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
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:9px;height:9px;border-radius:50%;background:var(--accent);"></span> ${t('بازدید روزانه', 'Daily Visits', 'Günlük Ziyaret')}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:9px;height:9px;border-radius:50%;background:var(--in);"></span> ${t('ثبت‌نام جدید', 'New Sign-ups', 'Yeni Kayıtlar')}</span>
          </div>`;
      }

      // 2. Donut Chart (Pro vs Free vs Pending Users)
      const cDonut = document.getElementById('sa-chart-plan-donut');
      if (cDonut) {
        const tot = Math.max(1, m.totalUsers);
        const proPct = m.totalUsers ? Math.round((m.proUsers / m.totalUsers) * 100) : 0;
        const freeActive = Math.max(0, m.activeUsers - m.proUsers);
        const r = 44, cx = 62, cy = 62, circ = 2 * Math.PI * r;
        const proLen = (m.proUsers / tot) * circ;
        const freeLen = (freeActive / tot) * circ;
        const pendLen = (m.pendingUsers / tot) * circ;
        const userUnit = t(' نفر', '', '');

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
              <text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="900">${fmtNum(proPct)}${pctUnit}</text>
              <text x="${cx}" y="${cy + 13}" text-anchor="middle" fill="var(--text-muted)" font-size="8.5">${t('سهم Pro', 'Pro Share', 'Pro Payı')}</text>
            </svg>
            <div style="flex:1;min-width:140px;display:flex;flex-direction:column;gap:7px;font-size:0.75rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--accent);"></span> ${t('اشتراک Pro', 'Pro Plan', 'Pro Abonelik')}</span>
                <strong class="mono">${fmtNum(m.proUsers)}${userUnit}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--in);"></span> ${t('رایگان فعال', 'Active Free', 'Aktif Ücretsiz')}</span>
                <strong class="mono">${fmtNum(freeActive)}${userUnit}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:3px;background:var(--waste);"></span> ${t('منتظر تأیید', 'Pending', 'Onay Bekleyen')}</span>
                <strong class="mono">${fmtNum(m.pendingUsers)}${userUnit}</strong>
              </div>
            </div>
          </div>`;
      }

      // 3. Revenue Bars Chart (USDT TRC20 Monthly vs Yearly vs Pending)
      const cRev = document.getElementById('sa-chart-revenue-bars');
      if (cRev) {
        const pendingSum = m.pendingOrders.reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
        const bars = [
          { lbl: t('پلن ماهانه', 'Monthly Plan', 'Aylık Plan'), val: m.monthlyRev, col: 'var(--accent)' },
          { lbl: t('پلن سالانه', 'Yearly Plan', 'Yıllık Plan'), val: m.yearlyRev, col: 'var(--in)' },
          { lbl: t('در انتظار تأیید', 'Pending Review', 'Onay Bekleyen'), val: pendingSum, col: 'var(--waste)' }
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
              <span>${t('کل تراکنش‌های ثبت‌شده:', 'Total Transactions:', 'Toplam İşlem:')} ${fmtNum(m.orders.length)}</span>
              <span>${t('میانگین هر اشتراک:', 'Avg. per Plan:', 'Plan Ortalaması:')} $${m.verifiedOrders.length ? (m.totalUsdt / m.verifiedOrders.length).toFixed(1) : '0'}</span>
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
                    <span class="mono" style="color:var(--text-muted);">${fmtNum(e.count)} (${fmtNum(pct)}${pctUnit})</span>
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
        items.push(t(
          '⚠️ <strong>جدول آمار بازدیدها (<code>app_visits</code>) هنوز در Supabase ایجاد نشده است:</strong> برای ثبت خودکار بازدیدهای کاربران و نمایش نمودار ترافیک زنده، روی دکمه «کد SQL دیتابیس» در بالا کلیک کرده و کد را در بخش SQL Editor پنل Supabase اجرا کنید.',
          '⚠️ <strong>Visits table (<code>app_visits</code>) is not created in Supabase yet:</strong> Click "Database SQL Code" above and run it in your Supabase SQL Editor to track live traffic.',
          '⚠️ <strong>Ziyaret tablosu (<code>app_visits</code>) henüz Supabase içinde oluşturulmadı:</strong> Canlı trafiği izlemek için yukarıdaki "Veritabanı SQL Kodu" düğmesine tıklayıp Supabase SQL Düzenleyicide çalıştırın.'
        ));
      }

      if (m.pendingUsers > 0) {
        items.push(t(
          `🔔 <strong>اقدام فوری — ${fmtNum(m.pendingUsers)} کاربر در انتظار تأیید:</strong> هم‌اکنون ${fmtNum(m.pendingUsers)} حساب کاربری جدید ثبت‌نام کرده‌اند که منتظر تأیید شما برای ورود به سیستم هستند.`,
          `🔔 <strong>Action Required — ${fmtNum(m.pendingUsers)} user(s) awaiting approval:</strong> ${fmtNum(m.pendingUsers)} newly registered account(s) are waiting for your activation.`,
          `🔔 <strong>Acil İşlem — ${fmtNum(m.pendingUsers)} kullanıcı onay bekliyor:</strong> Yeni kaydolan ${fmtNum(m.pendingUsers)} hesap aktivasyonunuzu bekliyor.`
        ));
      }

      if (m.pendingOrders.length > 0) {
        const pendAmt = m.pendingOrders.reduce((s, o) => s + (Number(o.amount_usdt) || 0), 0);
        items.push(t(
          `💰 <strong>تراکنش تتر در صف بررسی:</strong> ${fmtNum(m.pendingOrders.length)} سفارش ارتقا به پلن Pro به مجموع <strong>$${pendAmt} USDT</strong> ثبت شده و منتظر بررسی در Tronscan است.`,
          `💰 <strong>USDT Transactions Pending Review:</strong> ${fmtNum(m.pendingOrders.length)} Pro upgrade order(s) totaling <strong>$${pendAmt} USDT</strong> are awaiting verification on Tronscan.`,
          `💰 <strong>İnceleme Bekleyen USDT İşlemleri:</strong> Toplam <strong>$${pendAmt} USDT</strong> tutarında ${fmtNum(m.pendingOrders.length)} Pro yükseltme siparişi Tronscan doğrulaması bekliyor.`
        ));
      }

      const convRate = m.totalUsers > 0 ? ((m.proUsers / m.totalUsers) * 100).toFixed(1) : '0';
      const avgDailyVisits = (m.days.reduce((s, d) => s + d.visits, 0) / 7).toFixed(1);
      items.push(t(
        `📊 <strong>تحلیل رشد و تبدیل:</strong> از مجموع <strong>${fmtNum(m.totalUsers)}</strong> کاربر ثبت‌نامی، <strong>${fmtNum(m.proUsers)}</strong> کاربر (${toFaDigits(convRate)}٪) دارای اشتراک حرفه‌ای Pro هستند و میانگین بازدید روزانه در هفته اخیر <strong>${toFaDigits(avgDailyVisits)}</strong> بازدید بوده است.`,
        `📊 <strong>Growth & Conversion Analysis:</strong> Out of <strong>${m.totalUsers}</strong> registered users, <strong>${m.proUsers}</strong> (${convRate}%) hold a Pro plan, with an average of <strong>${avgDailyVisits}</strong> daily visits over the last 7 days.`,
        `📊 <strong>Büyüme ve Dönüşüm Analizi:</strong> Kayıtlı <strong>${m.totalUsers}</strong> kullanıcıdan <strong>${m.proUsers}</strong> tanesi (%${convRate}) Pro plana sahip ve son 7 günde günlük ortalama <strong>${avgDailyVisits}</strong> ziyaret gerçekleşti.`
      ));

      const topOs = Object.entries(m.osCounts).sort((a, b) => b[1] - a[1])[0];
      if (topOs && topOs[1] > 0) {
        items.push(t(
          `📱 <strong>رفتار کاربران و نصب PWA:</strong> بیشترین سهم بازدیدکنندگان مربوط به سیستم‌عامل <strong>${topOs[0]}</strong> است و <strong>${fmtNum(m.pwaPct)}٪</strong> از بازدیدها از طریق نسخه نصب‌شده (PWA Standalone) انجام شده است.`,
          `📱 <strong>User Behavior & PWA Adoption:</strong> Top visitor platform is <strong>${topOs[0]}</strong>, and <strong>${m.pwaPct}%</strong> of sessions launched via the installed PWA Standalone app.`,
          `📱 <strong>Kullanıcı Davranışı ve PWA Kullanımı:</strong> En çok ziyaretçi platformu <strong>${topOs[0]}</strong> olup ziyaretlerin <strong>%${m.pwaPct}</strong> kadarı yüklü PWA uygulaması üzerinden gerçekleşti.`
        ));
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
          uBox.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">${t('کاربری با این فیلتر یافت نشد.', 'No users match this filter.', 'Bu filtreyle eşleşen kullanıcı bulunamadı.')}</div>`;
        } else {
          uBox.innerHTML = filtered.map(u => {
            const isAdm = (u.email || '').toLowerCase() === cfg.adminEmail || u.role === 'admin' || u.role === 'super_admin';
            const active = Boolean(u.is_active);
            const isPro = u.plan === 'pro' || isAdm;
            return `
              <div class="tx-card" style="border-right-color:${active ? 'var(--in)' : 'var(--out)'};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
                    <strong style="font-size:0.8125rem;">${escapeHtml(u.full_name || t('بدون نام', 'Unnamed', 'İsimsiz'))}</strong>
                    ${isAdm ? `<span class="badge" style="border-color:var(--accent);color:var(--accent);">${t('مالک و مدیر کل', 'Owner & SuperAdmin', 'Sahip ve Süper Yönetici')}</span>` : ''}
                    ${isPro ? '<span class="badge badge-ok">PRO</span>' : '<span class="badge">Free</span>'}
                  </div>
                  <span class="badge ${active ? 'badge-in' : 'badge-out'}">${active ? t('فعال', 'Active', 'Aktif') : t('منتظر تأیید', 'Pending', 'Onay Bekliyor')}</span>
                </div>
                <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
                  <div>${t('ایمیل:', 'Email:', 'E-posta:')} <strong class="ltr" style="color:var(--text);">${escapeHtml(u.email || '')}</strong></div>
                  ${u.phone ? `<div>${t('موبایل:', 'Mobile:', 'Telefon:')} <a href="tel:${escapeHtml(u.phone)}" class="ltr mono" style="color:var(--accent);font-weight:800;text-decoration:none;">${fmtNum(u.phone)}</a></div>` : ''}
                  <div>${t('تاریخ عضویت:', 'Joined:', 'Katılım:')} <span class="ltr mono">${fmtIsoToShamsi(u.created_at)}</span>${u.pro_expires_at ? ` • ${t('انقضای Pro:', 'Pro Expires:', 'Pro Bitiş:')} <span class="ltr mono">${fmtIsoToShamsi(u.pro_expires_at)}</span>` : ''}</div>
                </div>
                ${!isAdm ? `<div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid var(--border);padding-top:7px;">
                  <div style="display:flex;gap:6px;">
                    ${!active
                      ? `<button type="button" class="btn btn-xs btn-in btn-full" onclick="toggleCloudUserActive('${u.id}', true).then(()=>renderSuperAdminDashboard())">${t('تأیید و فعال‌سازی حساب', 'Approve & Activate', 'Onayla ve Etkinleştir')}</button>`
                      : `<button type="button" class="btn btn-xs btn-out btn-full" onclick="toggleCloudUserActive('${u.id}', false).then(()=>renderSuperAdminDashboard())">${t('تعلیق / غیرفعال کردن', 'Suspend Account', 'Hesabı Askıya Al')}</button>`}
                  </div>
                  <div style="display:flex;gap:5px;">
                    <button type="button" class="btn btn-xs btn-primary btn-full" onclick="adminGrantUserPro('${u.id}', 30).then(()=>renderSuperAdminDashboard())">${t('فعال‌سازی Pro (۳۰ روز)', 'Grant Pro (30d)', 'Pro Ver (30g)')}</button>
                    <button type="button" class="btn btn-xs btn-secondary btn-full" onclick="adminGrantUserPro('${u.id}', 365).then(()=>renderSuperAdminDashboard())">${t('Pro (۱ ساله)', 'Pro (1 Yr)', 'Pro (1 Yıl)')}</button>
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
          dBox.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:8px;">${t('دستگاهی ثبت نشده است.', 'No devices registered yet.', 'Henüz kayıtlı cihaz yok.')}</div>`;
        } else {
          const usersMap = {};
          (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
          dBox.innerHTML = devs.slice(0, 30).map(d => {
            const u = usersMap[d.user_id] || {};
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 9px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border);font-size:0.6875rem;">
                <div style="min-width:0;">
                  <div class="truncate"><strong>${escapeHtml(u.full_name || u.email || t('کاربر', 'User', 'Kullanıcı'))}</strong> • <span class="ltr">${escapeHtml(d.device_name || d.platform || 'Device')}</span></div>
                  <div class="ltr mono" style="color:var(--text-muted);font-size:0.6125rem;">${escapeHtml(d.device_fingerprint)} • ${fmtIsoToShamsi(d.last_seen_at)}</div>
                </div>
                <button type="button" class="btn btn-xs ${d.is_active ? 'btn-out' : 'btn-in'}" onclick="toggleAdminDeviceLicense('${d.id}', ${!d.is_active}).then(()=>renderSuperAdminDashboard())">${d.is_active ? t('لغو مجوز', 'Revoke', 'İptal Et') : t('فعال‌سازی', 'Activate', 'Etkinleştir')}</button>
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
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">${t('هنوز سفارش پرداخت تتری ثبت نشده است.', 'No USDT payment orders submitted yet.', 'Henüz USDT ödeme siparişi gönderilmedi.')}</div>`;
        return;
      }
      const usersMap = {};
      (state.cloud.users || []).forEach(u => { usersMap[u.id] = u; });
      box.innerHTML = orders.map(o => {
        const u = usersMap[o.user_id] || {};
        const isPending = o.status === 'pending';
        const isOk = o.status === 'verified';
        const borderCol = isPending ? 'var(--waste)' : (isOk ? 'var(--in)' : 'var(--out)');
        const stText = isPending
          ? t('منتظر بررسی ⏳', 'Pending Review ⏳', 'İnceleme Bekliyor ⏳')
          : (isOk ? t('تأیید شده ✅', 'Verified ✅', 'Onaylandı ✅') : t('رد شده ❌', 'Rejected ❌', 'Reddedildi ❌'));
        const periodLbl = o.plan_period === 'yearly'
          ? t('اشتراک ۱ ساله Pro', '1-Year Pro Plan', '1 Yıllık Pro Plan')
          : t('اشتراک ۳۰ روزه Pro', '30-Day Pro Plan', '30 Günlük Pro Plan');
        const tx = String(o.tx_hash || '');
        return `
          <div class="tx-card" style="border-right-color:${borderCol};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.7812rem;">${escapeHtml(u.full_name || u.email || String(o.user_id || '').slice(0, 8))}</strong>
              <span class="badge ${isOk ? 'badge-in' : (isPending ? '' : 'badge-out')}">${stText}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
              <div>${t('پلن:', 'Plan:', 'Plan:')} <strong style="color:var(--text);">${periodLbl}</strong> — ${t('مبلغ:', 'Amount:', 'Tutar:')} <strong class="ltr mono" style="color:var(--accent);">${o.amount_usdt} USDT (TRC20)</strong></div>
              <div>${t('هش تراکنش:', 'TX Hash:', 'İşlem Hash:')} <a href="${(USDT_NETWORK_META[o.network || 'TRC20'] || USDT_NETWORK_META.TRC20).explorerTx(tx)}" target="_blank" rel="noopener noreferrer" class="ltr mono" style="color:var(--accent);text-decoration:underline;word-break:break-all;">${escapeHtml(tx)}</a></div>
              <div>${t('زمان ثبت:', 'Submitted:', 'Gönderim:')} <span class="ltr mono">${fmtIsoToShamsi(o.created_at)}</span></div>
            </div>
            ${isPending ? `<div class="grid-2" style="border-top:1px solid var(--border);padding-top:7px;">
              <button type="button" class="btn btn-xs btn-in" onclick="reviewAdminUsdtOrder('${o.id}', 'verified').then(()=>renderSuperAdminDashboard())">${t('تأیید و فعال‌سازی Pro', 'Verify & Activate Pro', 'Onayla ve Pro Etkinleştir')}</button>
              <button type="button" class="btn btn-xs btn-out" onclick="reviewAdminUsdtOrder('${o.id}', 'rejected').then(()=>renderSuperAdminDashboard())">${t('رد تراکنش', 'Reject TX', 'İşlemi Reddet')}</button>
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
            ? t('جدول app_visits در Supabase ساخته نشده است. از دکمه «کد SQL دیتابیس» در بالا برای ایجاد آن استفاده کنید.',
                'The app_visits table has not been created in Supabase yet. Click "Database SQL Code" above to create it.',
                'Supabase içinde app_visits tablosu henüz oluşturulmadı. Oluşturmak için yukarıdaki "Veritabanı SQL Kodu" düğmesini kullanın.')
            : t('هنوز بازدیدی در جدول ثبت نشده است.', 'No visits recorded yet.', 'Henüz ziyaret kaydedilmedi.')}
        </div>`;
        return;
      }
      box.innerHTML = visits.slice(0, 60).map(v => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border);font-size:0.7188rem;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span class="badge ${v.is_pwa ? 'badge-ok' : ''}">${v.is_pwa ? 'PWA' : 'Web'}</span>
            <strong class="ltr">${escapeHtml(v.os_name || 'Unknown')}</strong>
            <span class="ltr" style="color:var(--text-muted);">${escapeHtml(v.visitor_email || t('بازدیدکننده مهمان', 'Guest Visitor', 'Misafir Ziyaretçi'))}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;color:var(--text-muted);font-size:0.6562rem;">
            <span class="badge">${String(v.lang || 'fa').toUpperCase()}</span>
            <span class="ltr mono">${fmtIsoToShamsi(v.created_at)}</span>
          </div>
        </div>
      `).join('');
    }

    async function saveSuperAdminWalletConfig() {
      const trcW = (document.getElementById('sa-usdt-wallet-inp')?.value || '').trim() || DEFAULT_USDT_TRC20_WALLET;
      const bepW = (document.getElementById('sa-usdt-bep20-inp')?.value || '').trim();
      const tonW = (document.getElementById('sa-usdt-ton-inp')?.value || '').trim();
      const mo = Math.max(1, Number(document.getElementById('sa-pro-mo-inp')?.value || 9));
      const yr = Math.max(1, Number(document.getElementById('sa-pro-yr-inp')?.value || 79));

      state.proCheckout.wallets = { TRC20: trcW, BEP20: bepW, TON: tonW };
      state.proCheckout.wallet = trcW;
      state.proCheckout.monthlyUsdt = mo;
      state.proCheckout.yearlyUsdt = yr;
      persistLocalWalletAndCoupons();

      const admW = document.getElementById('adm-usdt-wallet-inp');
      const admM = document.getElementById('adm-pro-mo-inp');
      const admY = document.getElementById('adm-pro-yr-inp');
      if (admW) admW.value = trcW;
      if (admM) admM.value = mo;
      if (admY) admY.value = yr;

      const cfg = getCloudCfg();
      if (cfg.enabled && state.cloud.session && isCloudAdmin()) {
        if (isJwtExpiredOrSoon(state.cloud.session.access_token, 90)) {
          await refreshCloudSessionToken();
        }
        try {
          await sbFetch('/rest/v1/app_settings', {
            method: 'POST',
            headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: [
              { key: 'usdt_trc20_wallet', value: trcW },
              { key: 'usdt_wallets', value: { trc20: trcW, bep20: bepW, ton: tonW } },
              { key: 'pro_pricing', value: { monthly_usdt: mo, yearly_usdt: yr, free_max_devices: 1, pro_max_devices: 5 } },
              { key: 'usdt_coupons', value: state.proCheckout.coupons || {} }
            ]
          });
        } catch (err) {
          showToast(t('خطا در ذخیره ابری (در حافظه محلی ذخیره شد): ', 'Cloud save error (saved locally): ', 'Bulut kayıt hatası (yerel kaydedildi): ') + (err.message || ''));
        }
      }

      ['BEP20', 'TON'].forEach(net => {
        const btn = document.getElementById('pro-net-' + net);
        if (btn) btn.classList.toggle('hidden', !(state.proCheckout.wallets && state.proCheckout.wallets[net]));
      });
      selectProUsdtNetwork(state.proCheckout.network || 'TRC20');
      updateProCheckoutPriceUI();
      renderSaCouponsManager();
      showToast(t('کیف پول‌های چندشبکه، تعرفه‌ها و کدهای تخفیف ذخیره شدند ✅', 'Multi-network wallets, pricing & coupons saved ✅', 'Çok ağlı cüzdanlar, tarifeler ve kuponlar kaydedildi ✅'));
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
        badge.textContent = valid ? t('فرمت TRC20 معتبر', 'Valid TRC20 Format', 'Geçerli TRC20 Formatı') : t('بررسی فرمت', 'Check Format', 'Formatı Kontrol Et');
        badge.className = 'badge ' + (valid ? 'badge-ok' : 'badge-warn');
      }
      if (help) {
        help.style.color = valid ? 'var(--in)' : 'var(--text-muted)';
        help.textContent = valid
          ? t('آدرس TRC20 از نظر ساختار و طول استاندارد است. پس از ذخیره در سرور فوراً برای کاربران اعمال می‌شود.',
              'TRC20 address structure and length are valid. Once saved, it applies immediately for all users.',
              'TRC20 adres yapısı ve uzunluğu geçerlidir. Kaydedildikten sonra tüm kullanıcılar için anında uygulanır.')
          : t('آدرس استاندارد TRC20 معمولاً با T شروع می‌شود و ۳۴ کاراکتر دارد؛ در صورت نیاز می‌توانید آدرس را وارد و ذخیره کنید.',
              'Standard TRC20 addresses start with T and have 34 characters; you may still save a custom address if needed.',
              'Standart TRC20 adresleri T ile başlar ve 34 karakterdir; gerekirse özel adresi kaydedebilirsiniz.');
      }
      return valid;
    }

    function copyMasterWalletAddress() {
      const inp = document.getElementById('adm-usdt-wallet-inp') || document.getElementById('sa-usdt-wallet-inp');
      const addr = (inp?.value || '').trim();
      if (!addr) return showToast(t('آدرسی برای کپی وجود ندارد', 'No address to copy', 'Kopyalanacak adres yok'));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast(t('آدرس کیف پول کپی شد', 'Wallet address copied', 'Cüzdan adresi kopyalandı'))).catch(() => {});
      } else {
        try {
          const tmp = document.createElement('textarea');
          tmp.value = addr;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
          showToast(t('آدرس کیف پول کپی شد', 'Wallet address copied', 'Cüzdan adresi kopyalandı'));
        } catch (e) {}
      }
    }

    // === تاریخچه تغییر آدرس کیف پول تتر در بخش مدیریت کل (نسخه ۸.۱۰.۱۰) ===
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
        wrap.innerHTML = `<div style="font-size:0.6875rem;color:var(--text-muted);padding:8px;background:var(--surface-2);border-radius:10px;border:1px dashed var(--border);">${t('هنوز تغییری برای آدرس کیف پول ثبت نشده است.', 'No wallet address changes recorded yet.', 'Henüz cüzdan adresi değişikliği kaydedilmedi.')}</div>`;
        return;
      }
      wrap.innerHTML = list.map((item, idx) => {
        const l = typeof getAppLang === 'function' ? getAppLang() : 'fa';
        const dtLabel = (l === 'fa' && typeof formatJalaliDateTime === 'function')
          ? formatJalaliDateTime(item.changedAt)
          : fmtIsoToShamsi(item.changedAt);
        return `
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <span class="badge ${idx === 0 ? 'badge-ok' : 'badge-muted'}">${idx === 0 ? t('آخرین ثبت', 'Latest', 'Son Kayıt') : t('سابقه', 'History', 'Geçmiş')}</span>
              <span class="mono" style="font-size:0.625rem;color:var(--text-muted);">${dtLabel}</span>
            </div>
            <div class="ltr mono" style="font-size:0.6875rem;color:var(--text);word-break:break-all;user-select:all;">${item.address}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:0.625rem;color:var(--text-muted);flex-wrap:wrap;">
              <span>${t('تعرفه:', 'Pricing:', 'Tarife:')} <strong class="mono">${item.monthlyUsdt}</strong> ${t('USDT ماهانه', 'USDT/mo', 'USDT/ay')} • <strong class="mono">${item.yearlyUsdt}</strong> ${t('USDT سالانه', 'USDT/yr', 'USDT/yıl')}</span>
              <button type="button" class="btn btn-xs btn-secondary" onclick="copySpecificWalletAddr('${item.address.replace(/'/g, '')}')">${t('کپی', 'Copy', 'Kopyala')}</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function copySpecificWalletAddr(addr) {
      if (!addr) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast(t('آدرس کیف پول کپی شد', 'Wallet address copied', 'Cüzdan adresi kopyalandı'))).catch(() => {});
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
          if (!addr) return showToast(t('لطفاً آدرس کیف پول تتر را وارد کنید', 'Please enter a USDT wallet address', 'Lütfen USDT cüzdan adresini girin'));
          if (!isValidTrc20Address(addr)) {
            const ok = await (typeof appConfirm === 'function'
              ? appConfirm(t(
                  'این آدرس با فرمت استاندارد ۳۴ کاراکتری TRC20 همخوانی ندارد. با این حال ذخیره شود؟',
                  'This address does not match the standard 34-character TRC20 format. Save anyway?',
                  'Bu adres standart 34 karakterli TRC20 formatıyla eşleşmiyor. Yine de kaydedilsin mi?'
                ))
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


    const COUPONS_LOCAL_KEY = 'coopstock_usdt_coupons_v1';
    const WALLETS_LOCAL_KEY = 'coopstock_usdt_wallets_v1';

    function loadLocalWalletAndCouponsFallback() {
      try {
        const rawW = localStorage.getItem(WALLETS_LOCAL_KEY);
        if (rawW) {
          const pw = JSON.parse(rawW);
          if (pw && typeof pw === 'object') {
            state.proCheckout.wallets = Object.assign({ TRC20: DEFAULT_USDT_TRC20_WALLET, BEP20: '', TON: '' }, pw);
            if (state.proCheckout.wallets.TRC20) state.proCheckout.wallet = state.proCheckout.wallets.TRC20;
          }
        }
      } catch (e) {}
      try {
        const rawC = localStorage.getItem(COUPONS_LOCAL_KEY);
        if (rawC) {
          const pc = JSON.parse(rawC);
          if (pc && typeof pc === 'object') {
            state.proCheckout.coupons = pc;
          }
        }
      } catch (e) {}
    }

    function persistLocalWalletAndCoupons() {
      try { localStorage.setItem(WALLETS_LOCAL_KEY, JSON.stringify(state.proCheckout.wallets || {})); } catch (e) {}
      try { localStorage.setItem(COUPONS_LOCAL_KEY, JSON.stringify(state.proCheckout.coupons || {})); } catch (e) {}
    }

    function syncSuperAdminWalletInputsFromState() {
      loadLocalWalletAndCouponsFallback();
      const ws = state.proCheckout.wallets || { TRC20: DEFAULT_USDT_TRC20_WALLET, BEP20: '', TON: '' };
      const trcInp = document.getElementById('sa-usdt-wallet-inp');
      const bepInp = document.getElementById('sa-usdt-bep20-inp');
      const tonInp = document.getElementById('sa-usdt-ton-inp');
      const moInp = document.getElementById('sa-pro-mo-inp');
      const yrInp = document.getElementById('sa-pro-yr-inp');
      if (trcInp) trcInp.value = ws.TRC20 || state.proCheckout.wallet || DEFAULT_USDT_TRC20_WALLET;
      if (bepInp) bepInp.value = ws.BEP20 || '';
      if (tonInp) tonInp.value = ws.TON || '';
      if (moInp) moInp.value = String(state.proCheckout.monthlyUsdt || 9);
      if (yrInp) yrInp.value = String(state.proCheckout.yearlyUsdt || 79);
      renderSaCouponsManager();
    }

    function copySaNetworkWallet(net) {
      const mapId = { TRC20: 'sa-usdt-wallet-inp', BEP20: 'sa-usdt-bep20-inp', TON: 'sa-usdt-ton-inp' };
      const val = (document.getElementById(mapId[net])?.value || '').trim();
      if (!val) return showToast(t(`آدرس شبکه ${net} خالی است`, `${net} wallet address is empty`, `${net} cüzdan adresi boş`));
      try { navigator.clipboard?.writeText(val); } catch (e) {}
      showToast(t(`آدرس ${net} کپی شد`, `${net} address copied`, `${net} adresi kopyalandı`));
    }

    function renderSaCouponsManager() {
      const box = document.getElementById('sa-coupons-list');
      if (!box) return;
      const coupons = state.proCheckout.coupons || {};
      const entries = Object.entries(coupons);
      if (!entries.length) {
        box.innerHTML = `<div style="font-size:0.6875rem;color:var(--text-muted);text-align:center;padding:8px;border:1px dashed var(--border);border-radius:10px;">${t('هنوز کد تخفیفی ثبت نشده است.', 'No promo codes created yet.', 'Henüz promosyon kodu oluşturulmadı.')}</div>`;
        return;
      }
      box.innerHTML = entries.map(([code, cfg]) => {
        const active = Boolean(cfg && cfg.active);
        const valText = cfg.type === 'fixed' ? `$${cfg.value} USDT` : `${cfg.value}%`;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 9px;border-radius:10px;background:var(--surface-1);border:1px solid var(--border);font-size:0.7188rem;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong class="ltr mono" style="color:var(--accent);">${escapeHtml(code)}</strong>
              <span class="badge">${escapeHtml(valText)}</span>
              <span class="badge ${active ? 'badge-in' : 'badge-out'}">${active ? t('فعال', 'Active', 'Aktif') : t('غیرفعال', 'Off', 'Kapalı')}</span>
            </div>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-xs btn-secondary" onclick="toggleSaCoupon('${escapeHtml(code)}')">${active ? t('غیرفعال', 'Disable', 'Kapat') : t('فعال', 'Enable', 'Aç')}</button>
              <button type="button" class="btn btn-xs btn-out" onclick="deleteSaCoupon('${escapeHtml(code)}')">${t('حذف', 'Delete', 'Sil')}</button>
            </div>
          </div>`;
      }).join('');
    }

    function addOrUpdateSaCoupon() {
      const codeRaw = (document.getElementById('sa-coupon-code-inp')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const valNum = Number(document.getElementById('sa-coupon-val-inp')?.value || 0);
      const type = document.getElementById('sa-coupon-type-sel')?.value === 'fixed' ? 'fixed' : 'percent';
      if (!codeRaw || codeRaw.length < 3) {
        return showToast(t('یک کد تخفیف معتبر (حداقل ۳ حرف/عدد انگلیسی) وارد کنید', 'Enter a valid promo code (min 3 chars)', 'Geçerli bir promosyon kodu girin (en az 3 karakter)'));
      }
      if (!valNum || valNum <= 0 || (type === 'percent' && valNum > 95)) {
        return showToast(t('میزان تخفیف معتبر نیست (درصد باید بین ۱ تا ۹۵ باشد)', 'Invalid discount value (percent must be 1–95)', 'Geçersiz indirim değeri (yüzde 1–95 olmalı)'));
      }
      state.proCheckout.coupons = state.proCheckout.coupons || {};
      state.proCheckout.coupons[codeRaw] = { type, value: valNum, active: true };
      persistLocalWalletAndCoupons();
      document.getElementById('sa-coupon-code-inp').value = '';
      document.getElementById('sa-coupon-val-inp').value = '';
      renderSaCouponsManager();
      updateProCheckoutPriceUI();
      showToast(t(`کد تخفیف ${codeRaw} ذخیره شد (برای ثبت ابری دکمه ذخیره را بزنید)`, `Coupon ${codeRaw} saved (click Save to sync cloud)`, `${codeRaw} kodu kaydedildi (buluta kaydetmek için Kaydet'e basın)`));
    }

    function toggleSaCoupon(code) {
      if (!state.proCheckout.coupons || !state.proCheckout.coupons[code]) return;
      state.proCheckout.coupons[code].active = !state.proCheckout.coupons[code].active;
      persistLocalWalletAndCoupons();
      renderSaCouponsManager();
      updateProCheckoutPriceUI();
    }

    function deleteSaCoupon(code) {
      if (!state.proCheckout.coupons || !state.proCheckout.coupons[code]) return;
      delete state.proCheckout.coupons[code];
      if (state.proCheckout.appliedCoupon && state.proCheckout.appliedCoupon.code === code) {
        state.proCheckout.appliedCoupon = null;
      }
      persistLocalWalletAndCoupons();
      renderSaCouponsManager();
      updateProCheckoutPriceUI();
    }
