    /* =========================================================================
       ۰. خطایاب ظریف غیرمسدودکننده (ضدقفل در اجرای موبایل)
       ========================================================================= */
    const APP_VERSION = '8.10.10';
    const APP_VERSION_FA = '۸.۱۰.۱۰';
    const APP_VERSION_SLUG = 'v' + APP_VERSION.replace(/\./g, '_');
    function getCoopVersionText(lang) {
      const l = lang || (typeof getAppLang === 'function' ? getAppLang() : 'fa');
      return l === 'fa' ? APP_VERSION_FA : APP_VERSION;
    }
    function syncAppVersionDOM() {
      try {
        const l = typeof getAppLang === 'function' ? getAppLang() : 'fa';
        const vTxt = getCoopVersionText(l);
        document.title = l === 'tr'
          ? `CoopStock — Akıllı Yumurta Deposu ve Finans (v${APP_VERSION})`
          : (l === 'en'
            ? `CoopStock — Smart Egg Warehouse & Finance (v${APP_VERSION})`
            : `CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ${APP_VERSION_FA})`);
        const introPill = document.getElementById('intro-ver-pill');
        if (introPill) {
          introPill.textContent = l === 'fa' ? `CoopStock — نسخه ${APP_VERSION_FA}` : `CoopStock — v${APP_VERSION}`;
        }
        const hdrVerPill = document.getElementById('header-ver-pill');
        if (hdrVerPill) {
          hdrVerPill.textContent = l === 'fa' ? `v${APP_VERSION_FA}` : `v${APP_VERSION}`;
          hdrVerPill.title = l === 'tr'
            ? `CoopStock v${APP_VERSION} — Sürüm Bilgisi`
            : (l === 'en' ? `CoopStock v${APP_VERSION} — Version Info` : `مشخصات نسخه ${APP_VERSION_FA} CoopStock`);
        }
        document.querySelectorAll('.ver-pill').forEach(el => {
          const cur = (el.textContent || '').trim();
          if (/^[0-9۰-۹]+\.[0-9۰-۹]+\.[0-9۰-۹]+$/.test(cur)) {
            el.textContent = vTxt;
          } else if (cur.includes('نسخه')) {
            el.textContent = `نسخه ${APP_VERSION_FA}`;
          } else if (/^v?[0-9]+\.[0-9]+\.[0-9]+$/i.test(cur)) {
            el.textContent = 'v' + APP_VERSION;
          }
        });
        document.querySelectorAll('#set-acc-about .set-acc-pill').forEach(el => {
          el.textContent = l === 'fa' ? `نسخه ${APP_VERSION_FA}` : `v${APP_VERSION}`;
        });
      } catch (e) {}
    }
    document.addEventListener('DOMContentLoaded', syncAppVersionDOM);

    // محافظ ضدخطای کش برای renderSettings و بروزرسانی خودکار Service Worker
    if (typeof window.renderSettings !== 'function') {
      window.renderSettings = function () {
        setTimeout(function () {
          if (typeof window.renderSettings === 'function' && window.renderSettings !== arguments.callee) {
            try { window.renderSettings(); } catch (e) {}
          }
        }, 120);
      };
    }
    if ('serviceWorker' in navigator) {
      let _swReloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (_swReloading) return;
        _swReloading = true;
        try { window.location.reload(); } catch (e) {}
      });
    }

    (function setupSafeErrorTrap() {
      function showErrBanner(msg) {
        try {
          var box = document.getElementById('err-banner');
          var txt = document.getElementById('err-banner-text');
          if (box && txt) {
            txt.textContent = 'خطای اجرایی: ' + String(msg || 'نامشخص');
            box.classList.remove('hidden');
          }
        } catch (e) {}
      }
      window.onerror = function (message) {
        showErrBanner(message);
        return true;
      };
      window.addEventListener('unhandledrejection', function (ev) {
        if (ev && ev.reason) showErrBanner(ev.reason.message || ev.reason);
      });
    })();

    /* =========================================================================
       ۱. موتور ضدهنگ SafeDB (اولویت کامل با IndexedDB برای حفظ ۱۰۰٪ عکس‌ها)
       ========================================================================= */
    const SafeDB = (() => {
      const DB_NAME = 'MorghdooniDB_v5';
      const STORE = 'kv';
      const LS_PREFIX = 'md_v5_';
      let memCache = {};
      let dbPromise = null;

      function openIDB() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve) => {
          let done = false;
          const finish = (val) => { if (!done) { done = true; resolve(val); } };
          setTimeout(() => finish(null), 800);
          try {
            if (!window.indexedDB) return finish(null);
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
              try { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); } catch (e) {}
            };
            req.onsuccess = () => finish(req.result);
            req.onerror = () => finish(null);
          } catch (e) { finish(null); }
        });
        return dbPromise;
      }

      async function getKV(key, fallback) {
        if (memCache[key] !== undefined) return memCache[key];
        try {
          const db = await openIDB();
          if (db) {
            const val = await new Promise((res) => {
              let done = false;
              setTimeout(() => { if (!done) { done = true; res(undefined); } }, 800);
              try {
                const tx = db.transaction(STORE, 'readonly');
                const rq = tx.objectStore(STORE).get(key);
                rq.onsuccess = () => { if (!done) { done = true; res(rq.result); } };
                rq.onerror = () => { if (!done) { done = true; res(undefined); } };
              } catch (e) { if (!done) { done = true; res(undefined); } }
            });
            if (val !== undefined) { memCache[key] = val; return val; }
          }
        } catch (e) {}
        try {
          const raw = localStorage.getItem(LS_PREFIX + key);
          if (raw) { const parsed = JSON.parse(raw); memCache[key] = parsed; return parsed; }
        } catch (e) {}
        return fallback;
      }

      async function setKV(key, val) {
        memCache[key] = val;
        // ذخیره کامل در IndexedDB با انتظار واقعی برای ثبت تراکنش (حفظ ۱۰۰٪ عکس‌های حجیم)
        try {
          const db = await openIDB();
          if (db) {
            await new Promise((res) => {
              let done = false;
              const finish = () => { if (!done) { done = true; res(); } };
              setTimeout(finish, 1500);
              try {
                const tx = db.transaction(STORE, 'readwrite');
                tx.objectStore(STORE).put(val, key);
                tx.oncomplete = finish;
                tx.onerror = finish;
                tx.onabort = finish;
              } catch (e) { finish(); }
            });
          }
        } catch (e) {}
        // ذخیره پشتیبان در localStorage (به‌جز عکس‌ها که فقط در IndexedDB می‌مانند تا رابط کاربری هرگز قفل نشود)
        if (key !== 'photos') {
          try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(val)); } catch (e) {}
        }
      }

      return { getKV, setKV };
    })();

    /* =========================================================================
       ۲. ثابت‌ها، تقویم شمسی و توابع اعداد فارسی
       ========================================================================= */
    const THEMES_DARK = [
      { id: 'dark-blue', name: 'سرمه‌ای مدرن', color: '#0f172a' },
      { id: 'dark-black', name: 'ذغالی طلایی', color: '#12141a' },
      { id: 'dark-red', name: 'زرشکی دارک', color: '#281418' },
      { id: 'dark-green', name: 'زمردی دارک', color: '#0b2018' },
      { id: 'dark-yellow', name: 'طلایی دارک', color: '#29220f' },
      { id: 'dark-orange', name: 'کهربایی دارک', color: '#2d1b11' },
      { id: 'dark-obsidian', name: 'مشکی مطلق', color: '#000000' },
      { id: 'dark-rose', name: 'رز دارک', color: '#3e212a' }
    ];
    const THEMES_DARK_SOFT = [
      { id: 'soft-slate', name: 'سرمه‌ای سافت', color: '#212733' },
      { id: 'soft-charcoal', name: 'ذغالی سافت', color: '#25282e' },
      { id: 'soft-rose', name: 'رز سافت', color: '#2e2126' },
      { id: 'soft-sage', name: 'سبز سافت', color: '#1f2e28' },
      { id: 'soft-sand', name: 'شنی سافت', color: '#2d291f' },
      { id: 'soft-mocha', name: 'موکا سافت', color: '#2f241e' },
      { id: 'soft-indigo', name: 'نیلی سافت', color: '#24283b' },
      { id: 'soft-plum', name: 'یاسی سافت', color: '#2c202e' }
    ];
    const THEMES_LIGHT = [
      { id: 'red', name: 'قرمز', color: '#9f1239' },
      { id: 'black', name: 'مشکی', color: '#1f2937' },
      { id: 'black-light', name: 'بلک لایت', color: '#09090b' },
      { id: 'blue', name: 'آبی', color: '#1d4ed8' },
      { id: 'green', name: 'سبز', color: '#047857' },
      { id: 'yellow', name: 'زرد', color: '#ca8a04' },
      { id: 'orange', name: 'نارنجی', color: '#c2410c' }
    ];
    const VEHICLE_CATS = [
      { id: 'van', label: 'وانت' },
      { id: 'khavar', label: 'خاور' },
      { id: 'truck', label: 'کامیون' }
    ];
    const VEHICLE_BRANDS = {
      van: ['NISSAN', 'ZAMYAD', 'MAZDA'],
      khavar: ['HYUNDAI', 'ISUZU', 'FAW', 'FOTON', 'IVECO', 'JAC', 'BENZ', 'AMICO', 'BAHMAN', 'DIMA'],
      truck: ['HYUNDAI', 'ISUZU', 'FAW', 'FOTON', 'IVECO', 'JAC', 'BENZ', 'AMICO', 'BAHMAN', 'DIMA']
    };
    const VEHICLE_BRAND_EN_MAP = {
      'نیسان': 'NISSAN', 'زامیاد': 'ZAMYAD', 'مزدا': 'MAZDA',
      'هیوندای': 'HYUNDAI', 'ایسوزو': 'ISUZU', 'فاو': 'FAW', 'فوتون': 'FOTON', 'ایوکو': 'IVECO',
      'جک': 'JAC', 'بنز': 'BENZ',
      'nissan': 'NISSAN', 'zamyad': 'ZAMYAD', 'mazda': 'MAZDA',
      'hyundai': 'HYUNDAI', 'isuzu': 'ISUZU', 'faw': 'FAW', 'foton': 'FOTON', 'iveco': 'IVECO',
      'jac': 'JAC', 'benz': 'BENZ'
    };
    function normalizeVehicleBrand(brand, cat = 'van') {
      const b = String(brand || '').trim();
      if (!b) return (VEHICLE_BRANDS[cat] || VEHICLE_BRANDS.van)[0];
      return VEHICLE_BRAND_EN_MAP[b] || VEHICLE_BRAND_EN_MAP[b.toLowerCase()] || b.toUpperCase();
    }
    const CARGO_TYPES = ['ساده', 'پرینت', 'رسمی', 'دوزرده', 'زرده طلایی', 'بسته‌بندی'];
    const WASTE_REASONS = ['حمل‌ونقل', 'تخلیه/بارگیری', 'انبارداری', 'کیفیت کارتن', 'سایر'];
    const WASTE_RESPONSIBILITIES = ['راننده', 'کارگر', 'مرغداری', 'انبار', 'نامشخص'];
    const PAYMENT_METHODS = ['کارت‌به‌کارت', 'نقدی', 'شبا', 'چک'];
    const MANUAL_DEBT_CATS = ['مانده قبلی', 'بارچینی/جابه‌جایی', 'پاداش / اضافه‌کار', 'کسر خسارت / جریمه', 'سایر'];
    const IRAN_PLATE_LETTERS = ['ع', 'ب', 'ج', 'د', 'س', 'ص', 'ط', 'ق', 'ل', 'م', 'ن', 'و', 'ه', 'ی', 'الف', 'ت', 'پ', 'ث', 'ز', 'ش', 'ف', 'ک', 'گ'];
    const IRAN_BANKS = [
      'بانک ملت', 'بانک ملی ایران', 'بانک سپه', 'بانک تجارت', 'بانک صادرات ایران',
      'بانک کشاورزی', 'بانک مسکن', 'بانک رفاه کارگران', 'بانک سامان', 'بلوبانک (سامان)',
      'بانک پاسارگاد', 'ویپاد (پاسارگاد)', 'بانک پارسیان', 'بانک اقتصاد نوین', 'بانک شهر',
      'بانک آینده', 'بانک سینا', 'بانک کارآفرین', 'بانک دی', 'بانک سرمایه',
      'بانک گردشگری', 'بانک ایران‌زمین', 'بانک خاورمیانه', 'پست بانک ایران',
      'بانک توسعه تعاون', 'بانک توسعه صادرات', 'بانک صنعت و معدن',
      'بانک قرض‌الحسنه مهر ایران', 'بانک قرض‌الحسنه رسالت', 'موسسه اعتباری ملل', 'سایر'
    ];
    const TR_BANKS = [
      'Ziraat Bankası', 'Türkiye İş Bankası', 'Garanti BBVA', 'Akbank', 'Yapı Kredi',
      'VakıfBank', 'Halkbank', 'QNB Finansbank', 'DenizBank', 'Kuveyt Türk',
      'TEB', 'Enpara.com', 'Papara', 'ING Türkiye', 'Şekerbank', 'Albaraka Türk', 'Diğer'
    ];
    const GLOBAL_BANKS = [
      'Chase Bank', 'Bank of America', 'Wells Fargo', 'Citibank', 'U.S. Bank',
      'Capital One', 'PNC Bank', 'TD Bank', 'Truist', 'Wise', 'Zelle / Instant Pay',
      'PayPal / Venmo', 'Revolut', 'HSBC', 'Barclays', 'Other'
    ];
    const JALALI_MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const PERSIAN_WEEKDAYS = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنج‌شنبه','جمعه'];
    const BIZ_TYPES = [
      { id: 'company', label: 'شرکت پخش / بازرگانی' },
      { id: 'farm', label: 'مرغداری (تولیدکننده)' },
      { id: 'wholesale', label: 'بنکداری / عمده‌فروشی' }
    ];
    const COMPANY_SUBTYPES = ['سهامی خاص', 'مسئولیت محدود', 'تعاونی', 'تضامنی'];
    const WH_TYPES = ['سردخانه بالای صفر', 'انبار خنک', 'انبار معمولی'];
    const WH_ACCESS_TYPES = ['تردد آزاد', 'فقط خاور/وانت'];
    const DEFAULT_BUSINESS_PROFILE = {
      type: 'company', companySubtype: 'مسئولیت محدود', country: '', name: '', manager: '', logo: '',
      nationalId: '', regNo: '', econCode: '',
      farmCode: '', farmCapacity: '', farmHalls: '', farmDaily: '', farmScale: false, farmCold: false,
      wsLicense: '', wsHours: '',
      phone: '', mobile: '', address: '', location: '', email: '', website: '', social: '', iban: ''
    };
    const DEFAULT_WAREHOUSE = {
      id: 'wh_default', name: 'انبار مرکزی', photo: '', type: 'انبار خنک', capacity: '',
      manager: '', managerPhone: '', phone: '', postal: '', hours: '', access: 'تردد آزاد',
      scale: false, address: '', location: ''
    };

    const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    const TR_MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
    const TR_WEEKDAYS = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
    function getAppLang() { return (typeof state !== 'undefined' && state.settings && state.settings.lang) || 'fa'; }
    function isEn() { return getAppLang() === 'en'; }
    function isTr() { return getAppLang() === 'tr'; }
    function isLtr() { const l = getAppLang(); return l === 'en' || l === 'tr'; }
    function t(fa, en, tr) { const l = getAppLang(); return l === 'tr' ? (tr || en) : (l === 'en' ? en : fa); }
    function getEggsPerCarton() {
      const n = Number(state?.settings?.eggsPerCarton) || 180;
      return n === 360 ? 360 : 180;
    }

    let _appDialogResolver = null;
    function resolveAppDialog(result) {
      const modal = document.getElementById('app-dialog-modal');
      const inpWrap = document.getElementById('app-dialog-input-wrap');
      const inp = document.getElementById('app-dialog-input');
      if (modal) modal.classList.add('hidden');
      const resolver = _appDialogResolver;
      _appDialogResolver = null;
      if (!resolver) return;
      if (inpWrap && !inpWrap.classList.contains('hidden')) {
        resolver(result ? (inp ? inp.value : '') : null);
      } else {
        resolver(Boolean(result));
      }
    }
    function showAppConfirm(message, opts = {}) {
      return new Promise(resolve => {
        if (_appDialogResolver) resolveAppDialog(null);
        _appDialogResolver = resolve;
        const modal = document.getElementById('app-dialog-modal');
        const titleEl = document.querySelector('#app-dialog-title span');
        const msgEl = document.getElementById('app-dialog-msg');
        const inpWrap = document.getElementById('app-dialog-input-wrap');
        const cancelBtn = document.getElementById('app-dialog-cancel-btn');
        const okBtn = document.getElementById('app-dialog-ok-btn');
        if (titleEl) titleEl.textContent = opts.title || t('تایید عملیات', 'Confirm Action', 'İşlemi Onayla');
        if (msgEl) msgEl.textContent = message || '';
        if (inpWrap) inpWrap.classList.add('hidden');
        if (cancelBtn) { cancelBtn.classList.remove('hidden'); cancelBtn.textContent = opts.cancelText || t('انصراف', 'Cancel', 'İptal'); }
        if (okBtn) okBtn.textContent = opts.okText || t('تایید', 'Confirm', 'Onayla');
        if (modal) modal.classList.remove('hidden');
        setTimeout(() => { if (okBtn) okBtn.focus(); }, 30);
      });
    }
    function showAppPrompt(message, defaultValue = '', opts = {}) {
      return new Promise(resolve => {
        if (_appDialogResolver) resolveAppDialog(null);
        _appDialogResolver = resolve;
        const modal = document.getElementById('app-dialog-modal');
        const titleEl = document.querySelector('#app-dialog-title span');
        const msgEl = document.getElementById('app-dialog-msg');
        const inpWrap = document.getElementById('app-dialog-input-wrap');
        const inp = document.getElementById('app-dialog-input');
        const cancelBtn = document.getElementById('app-dialog-cancel-btn');
        const okBtn = document.getElementById('app-dialog-ok-btn');
        if (titleEl) titleEl.textContent = opts.title || t('ورود اطلاعات', 'Enter Details', 'Bilgi Girin');
        if (msgEl) msgEl.textContent = message || '';
        if (inpWrap) inpWrap.classList.remove('hidden');
        if (inp) inp.value = defaultValue || '';
        if (cancelBtn) { cancelBtn.classList.remove('hidden'); cancelBtn.textContent = opts.cancelText || t('انصراف', 'Cancel', 'İptal'); }
        if (okBtn) okBtn.textContent = opts.okText || t('ذخیره', 'Save', 'Kaydet');
        if (modal) modal.classList.remove('hidden');
      
    function showAppAlert(message, opts = {}) {
      return new Promise(resolve => {
        if (_appDialogResolver) resolveAppDialog(null);
        _appDialogResolver = () => resolve(true);
        const modal = document.getElementById('app-dialog-modal');
        const titleEl = document.querySelector('#app-dialog-title span');
        const msgEl = document.getElementById('app-dialog-msg');
        const inpWrap = document.getElementById('app-dialog-input-wrap');
        const cancelBtn = document.getElementById('app-dialog-cancel-btn');
        const okBtn = document.getElementById('app-dialog-ok-btn');
        if (titleEl) titleEl.textContent = opts.title || t('اعلان سیستم', 'System Notice', 'Sistem Bildirimi');
        if (msgEl) msgEl.textContent = String(message || '');
        if (inpWrap) inpWrap.classList.add('hidden');
        if (cancelBtn) cancelBtn.classList.add('hidden');
        if (okBtn) okBtn.textContent = opts.okText || t('متوجه شدم', 'OK', 'Tamam');
        if (modal) modal.classList.remove('hidden');
        setTimeout(() => { if (okBtn) okBtn.focus(); }, 30);
      });
    }
    window.appConfirm = showAppConfirm;
    window.appAlert = showAppAlert;
    window.appPrompt = showAppPrompt;
    try {
      window.alert = function(msg) {
        if (document.getElementById('app-dialog-modal')) {
          showAppAlert(msg);
        } else if (typeof showToast === 'function') {
          showToast(String(msg || ''));
        }
      };
    } catch (e) {}
  setTimeout(() => { if (inp) { inp.focus(); inp.select(); } }, 30);
      });
    }

    function getCurrencyUnit() { return getCurrencySymbol(); }
    function getCurrencySymbol() {
      const c = state?.settings?.currency || 'auto';
      if (c && c !== 'auto') return c;
      const l = getAppLang();
      return l === 'tr' ? '₺' : (l === 'en' ? '$' : 'تومان');
    }
    function fmtMoney(n, short = false) {
      const sym = getCurrencySymbol();
      if (sym === '$') return '$' + fmtNum(n);
      if (sym === '€') return '€' + fmtNum(n);
      if (sym === '₺') return fmtNum(n) + ' ₺';
      return fmtNum(n) + (short ? ' ت' : ' تومان');
    }
    function toFaDigits(v) {
      const s = String(v === null || v === undefined ? '' : v);
      if (isLtr()) return toEnDigits(s);
      return s.replace(/\d/g, d => FA_DIGITS[d]);
    }
    function toEnDigits(v) {
      return String(v === null || v === undefined ? '' : v)
        .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    }
    function parseNum(v) {
      const s = toEnDigits(v).replace(/[,٬\s]/g, '').replace(/[^0-9.\-]/g, '');
      const n = parseFloat(s);
      return Number.isFinite(n) ? n : 0;
    }
    function fmtNum(n, dec = 0) {
      const val = Number(n) || 0;
      return toFaDigits(val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
    }
    function fmtQty(n) {
      const val = Number(n) || 0;
      return Number.isInteger(val) ? fmtNum(val, 0) : fmtNum(val, 2).replace(/۰+$/, '').replace(/\.$/, '');
    }
    function escapeJsStr(s) {
      return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
    }
    function escapeHtml(s) {
      return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    }
    function normalizeFaText(s) {
      return toEnDigits(String(s || '')).trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ');
    }

    function gregorianToJalali(gy, gm, gd) {
      const g_d_m = [0,31,59,90,120,151,181,212,243,273,304,334];
      let gy2 = (gm > 2) ? (gy + 1) : gy;
      let days = 355666 + (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
      let jy = -1595 + (33 * Math.floor(days / 12053));
      days %= 12053;
      jy += 4 * Math.floor(days / 1461);
      days %= 1461;
      if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
      const jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
      const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
      return [jy, jm, jd];
    }
    function jalaliToJdn(jy, jm, jd) {
      if (!jy || !jm || !jd || jy < 1300 || jy > 1500 || jm < 1 || jm > 12 || jd < 1 || jd > 31) return 0;
      const epbase = jy - (jy >= 0 ? 474 : 473);
      const epyear = 474 + (epbase % 2820);
      return jd + (jm <= 7 ? (jm - 1) * 31 : (jm - 1) * 30 + 6) + Math.floor((epyear * 682 - 110) / 2816) + (epyear - 1) * 365 + Math.floor(epbase / 2820) * 1029983 + (1948320 - 1);
    }
    function dateStrToJdn(str) {
      const p = toEnDigits(str || '').replace(/-/g, '/').split('/').map(Number);
      if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return 0;
      if (p[0] >= 1900) {
        const [jy, jm, jd] = gregorianToJalali(p[0], p[1], p[2]);
        return jalaliToJdn(jy, jm, jd);
      }
      return jalaliToJdn(p[0], p[1], p[2]);
    }
    function getShamsiDateEn(offsetDays = 0) {
      const d = new Date(Date.now() + offsetDays * 86400000);
      const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
      return `${jy}/${String(jm).padStart(2,'0')}/${String(jd).padStart(2,'0')}`;
    }
    function getTodayJalaliEn() {
      return getShamsiDateEn(0);
    }
    function getTodayJalali() {
      return getShamsiDateEn(0);
    }
    function getNowTimeEn() {
      const d = new Date();
      return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    }
    function getExportDateTimeSlug() {
      const d = new Date();
      const datePart = (typeof isLtr === 'function' && isLtr())
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
        : getShamsiDateEn(0).replace(/\//g, '-');
      const timePart = `${String(d.getHours()).padStart(2,'0')}-${String(d.getMinutes()).padStart(2,'0')}`;
      return `${toEnDigits(datePart)}_${toEnDigits(timePart)}`;
    }
    function sanitizeEnglishSlug(raw, fallback = 'Export') {
      const ascii = toEnDigits(String(raw || ''))
        .replace(/[^A-Za-z0-9_-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^[-_]+|[-_]+$/g, '');
      return (ascii || fallback).slice(0, 42);
    }
    function buildExportFileName(category = 'Export', ext = '') {
      const cat = sanitizeEnglishSlug(category, 'Export');
      const stamp = getExportDateTimeSlug();
      const base = `CoopStock_${cat}_${stamp}`;
      if (!ext) return base;
      const cleanExt = String(ext).replace(/^\.+/, '').toLowerCase();
      return `${base}.${cleanExt}`;
    }
    let _pdfTitleRestoreTimer = null;
    let _pdfOriginalTitle = '';
    function prepareCleanPdfTitle(category = 'Report') {
      if (!_pdfOriginalTitle) {
        _pdfOriginalTitle = document.title;
      }
      document.title = buildExportFileName(category, '');
      if (_pdfTitleRestoreTimer) clearTimeout(_pdfTitleRestoreTimer);
      _pdfTitleRestoreTimer = setTimeout(() => {
        if (_pdfOriginalTitle) {
          document.title = _pdfOriginalTitle;
          _pdfOriginalTitle = '';
        }
      }, 20000);
    }
    function triggerCleanPdfPrint(category = 'Report', delayMs = 150) {
      prepareCleanPdfTitle(category);
      if (delayMs > 0) {
        setTimeout(() => window.print(), delayMs);
      } else {
        window.print();
      }
    }
    window.addEventListener('beforeprint', () => {
      if (!/^CoopStock_[A-Za-z0-9_-]+_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/.test(document.title)) {
        prepareCleanPdfTitle('Report');
      }
    });
    window.addEventListener('afterprint', () => {
      if (_pdfTitleRestoreTimer) {
        clearTimeout(_pdfTitleRestoreTimer);
        _pdfTitleRestoreTimer = null;
      }
      if (_pdfOriginalTitle) {
        document.title = _pdfOriginalTitle;
        _pdfOriginalTitle = '';
      }
    });
    const GREG_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const GREG_WEEKDAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    function jdnToGregorian(jdn) {
      let l = jdn + 68569;
      let n = Math.floor((4 * l) / 146097);
      l = l - Math.floor((146097 * n + 3) / 4);
      let i = Math.floor((4000 * (l + 1)) / 1461001);
      l = l - Math.floor((1461 * i) / 4) + 31;
      let j = Math.floor((80 * l) / 2447);
      const gd = l - Math.floor((2447 * j) / 80);
      l = Math.floor(j / 11);
      const gm = j + 2 - 12 * l;
      const gy = 100 * (n - 49) + i + l;
      return [gy, gm, gd];
    }
    function jalaliToGregorian(jy, jm, jd) {
      const jdn = jalaliToJdn(jy, jm, jd);
      if (!jdn) return [new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()];
      return jdnToGregorian(jdn);
    }
    function jalaliStrToGregStr(jStr) {
      const p = toEnDigits(jStr || '').trim().split('/').map(Number);
      if (p.length !== 3 || !p[0]) return '';
      if (p[0] >= 1900) return `${p[0]}/${String(p[1]).padStart(2,'0')}/${String(p[2]).padStart(2,'0')}`;
      const [gy, gm, gd] = jalaliToGregorian(p[0], p[1], p[2]);
      return `${gy}/${String(gm).padStart(2,'0')}/${String(gd).padStart(2,'0')}`;
    }
    function formatDateForUI(jStr) {
      if (!jStr) return '';
      return isLtr() ? jalaliStrToGregStr(jStr) : toFaDigits(normDateEn(jStr));
    }
    function getGregDateEn(offsetDays = 0) {
      const d = new Date(Date.now() + offsetDays * 86400000);
      return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
    }
    function normDateEn(s) {
      const clean = toEnDigits(s || '').trim().replace(/-/g, '/');
      const p = clean.split('/').map(Number);
      if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return getShamsiDateEn(0);
      // اگر تاریخ میلادی وارد شده بود (مثلاً در حالت انگلیسی)، به‌صورت خودکار به شمسی استاندارد ذخیره می‌شود
      if (p[0] >= 1900) {
        const [jy, jm, jd] = gregorianToJalali(p[0], p[1], p[2]);
        return `${jy}/${String(jm).padStart(2,'0')}/${String(jd).padStart(2,'0')}`;
      }
      return `${p[0]}/${String(p[1]).padStart(2,'0')}/${String(p[2]).padStart(2,'0')}`;
    }
    function normOptionalDateEn(s) {
      const raw = toEnDigits(s || '').trim();
      if (!raw) return '';
      return normDateEn(raw);
    }
    function drawCanvasFittedText(ctx, text, x, y, maxWidth, fontWeight, baseSize, fontFamily, minSize = 13) {
      const str = String(text ?? '');
      let sz = baseSize;
      ctx.font = `${fontWeight} ${sz}px ${fontFamily}`;
      while (sz > minSize && maxWidth > 40 && ctx.measureText(str).width > maxWidth) {
        sz -= 1;
        ctx.font = `${fontWeight} ${sz}px ${fontFamily}`;
      }
      ctx.fillText(str, x, y);
    }
    function formatActivityDateSpan(records, fallbackDate = '', fallbackTime = '') {
      const items = (records || []).filter(r => r && r.date);
      if (!items.length) {
        return fallbackDate ? formatDateForUI(fallbackDate) : t('ثبت نشده', 'Not recorded', 'Kayıt yok');
      }
      const sorted = items.slice().sort((a, b) =>
        normDateEn(a.date).localeCompare(normDateEn(b.date)) ||
        String(a.time || '').localeCompare(String(b.time || ''))
      );
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const d1 = normDateEn(first.date);
      const d2 = normDateEn(last.date);
      if (sorted.length === 1) {
        const tm = toEnDigits(first.time || fallbackTime || '').trim();
        return tm && tm !== '00:00'
          ? `${formatDateForUI(d1)} — ${isLtr() ? tm : toFaDigits(tm)}`
          : formatDateForUI(d1);
      }
      if (d1 === d2) {
        return `${formatDateForUI(d1)} (${fmtNum(sorted.length)} ${t('سرویس', 'loads', 'sefer')})`;
      }
      return `${formatDateForUI(d1)} ${t('تا', 'to', '–')} ${formatDateForUI(d2)} (${fmtNum(sorted.length)} ${t('سرویس', 'loads', 'sefer')})`;
    }
    function getActivityMinMaxDates(records) {
      const items = (records || []).filter(r => r && r.date).map(r => normDateEn(r.date)).sort();
      return {
        minDate: items.length ? items[0] : '',
        maxDate: items.length ? items[items.length - 1] : '',
        count: items.length
      };
    }
    function isJalaliLeap(jy) {
      return (jalaliToJdn(jy + 1, 1, 1) - jalaliToJdn(jy, 1, 1)) === 366;
    }
    function getJalaliMonthDays(jy, jm) {
      if (jm <= 6) return 31;
      if (jm <= 11) return 30;
      return isJalaliLeap(jy) ? 30 : 29;
    }
    function getJalaliWeekdayIndex(jy, jm, jd) {
      // خروجی: ۰=شنبه تا ۶=جمعه
      const jdn = jalaliToJdn(jy, jm, jd);
      return ((jdn + 3) % 7 + 7) % 7;
    }
    function getPersianWeekdayName(dateStr) {
      const p = toEnDigits(dateStr || '').split('/').map(Number);
      if (p.length !== 3) return '';
      return PERSIAN_WEEKDAYS[getJalaliWeekdayIndex(p[0], p[1], p[2])] || '';
    }

    /* =========================================================================
       ۳. وضعیت مرکزی برنامه (State)
       ========================================================================= */
    const DEFAULT_SETTINGS = {
      lang: 'fa',
      theme: 'dark-blue',
      headerLogoMode: 'theme-mono',
      bgPattern: 'logo-pattern',
      pwaIconBg: '#ffffff',
      pwaIconFg: 'multicolor',
      pwaIconScale: 'standard',
      fontScale: 1,
      pageZoom: 1,
      pinchZoomEnabled: true,
      initialStock: 0,
      rates: { van: 1500000, khavar: 3000000, truck: 6000000 },
      fifoGreenDays: 3,
      fifoRedDays: 7,
      lowStockThreshold: 0,
      maxDebtThreshold: 0,
      backupReminderEnabled: true,
      backupDaysThreshold: 7,
      backupChangesThreshold: 15,
      lastBackupAt: 0,
      changesSinceBackup: 0,
      backupSnoozeUntil: 0,
      authEnabled: false,
      authUser: 'admin',
      authPass: '1234',
      sbUrl: '',
      sbKey: '',
      sbAdminEmail: 'deeas.hedazkelam@gmail.com',
      keeperSignature: '',
      currency: 'auto',
      eggsPerCarton: 180,
      plateMode: 'auto',
      autoGeoLocale: true,
      autoGeoTheme: true,
      langManual: false,
      themeManual: false,
      motionLevel: 'standard',
      userRole: 'owner',
      plan: 'pro',
      lastCloudSyncAt: 0,
      demoDismissed: false,
      autoSync: false,
      fxCross: { eurPerUsd: 0.92, tryPerUsd: 35.0, gbpPerUsd: 0.79 }
    };
    // تنظیمات پیش‌فرض اتصال ابری (در صورت وارد کردن اینجا، برای همه کاربران به‌صورت خودکار فعال می‌شود)
    const HARDCODED_CLOUD = {
      sbUrl: 'https://ohdrcyclrghgboirrpvn.supabase.co',
      sbKey: 'sb_publishable_iTGfEMtIdtNoEzaPI4kGDA_a-40GBri',
      sbAdminEmail: 'deeas.hedazkelam@gmail.com'
    };

    const state = {
      settings: { ...DEFAULT_SETTINGS },
      records: [],
      payments: [],
      drivers: [],      // دیتابیس اختصاصی رانندگان (نسخه ۵.۷.۰)
      workers: [],      // کارگران و پیمانکاران (نسخه ۸.۱۰.۱۰)
      buyers: [],       // دیتابیس اختصاصی خریداران (نسخه ۵.۹.۹)
      templates: [],    // الگوهای ثبت سریع ۱ لمسی (نسخه ۸.۱۰.۱۰)
      containers: [],   // مدیریت امانی‌ها: پالت، سبد و کارتن برگشتی (نسخه ۸.۱۰.۱۰)
      coldLogs: [],     // پایش دمای سردخانه / انبار (نسخه ۸.۱۰.۱۰)
      auditLogs: [],    // تاریخچه تغییرات و حسابرسی (نسخه ۸.۱۰.۱۰)
      containerForm: { dir: 'given', item: 'pallet' },
      storageCleanDays: 90,
      qrLabelUrl: '',
      qrLabelName: '',
      lastCalcInputId: '',
      businessProfile: { ...DEFAULT_BUSINESS_PROFILE },
      warehouses: [{ ...DEFAULT_WAREHOUSE }],
      activeWarehouseId: 'wh_default',
      bizForm: { type: 'company', companySubtype: 'مسئولیت محدود', logo: '' },
      whForm: { id: '', type: 'انبار خنک', access: 'تردد آزاد', photo: '' },
      shareCard: { dataUrl: '', blob: null, filename: 'profile.png' },
      manualDebts: [],  // بدهی‌های دستی / مانده قبلی (نسخه ۵.۷.۰)
      cheques: [],      // چک‌ها و سررسیدها (نسخه ۶.۷.۰)
      fixedCosts: [],   // اجاره و هزینه‌های ثابت انبار (نسخه ۸.۱۰.۱۰)
      fxRates: { usd: 0, eur: 0, try: 0, btc: 0, eth: 0, xrp: 0, updatedAt: 0, source: '' },
      chequeFilter: 'pending',
      chequeModal: { id: '', type: 'in' },
      trendDays: 7,
      receiptCard: { recordId: '', dataUrl: '', blob: null, filename: 'receipt.png', keeperSig: '', receiverSig: '', photo: '', redrawTimer: null },
      workerEmpRep: { workerId: 'all', period: 'today', dataUrl: '', blob: null, filename: 'worker-employer-report.png' },
      sigPad: { role: 'keeper', drawing: false, hasInk: false, bound: false, lastX: 0, lastY: 0 },
      photos: {},
      photoView: { src: '', title: '', filename: '' },
      entityGalleries: {},
      tab: 'dash',
      breakdownMode: 'all',
      historyFilter: 'all',
      historyPayFilter: 'all',
      reportSubTab: 'summary',
      payFilter: 'all',
      manualDebtFilter: 'all',
      driverPayFilter: 'all',
      driversRep: { mode: 'unpaid', dataUrl: '', blob: null, filename: 'drivers-settlement.png', renderSeq: 0 },
      buyerReceipts: [],
      trash: [],
      buyerPayFilter: 'all',
      buyersRep: { mode: 'owing', dataUrl: '', blob: null, filename: 'buyers-receivables.png', renderSeq: 0 },
      buyerRecModal: { id: '', buyer: '', method: 'کارت‌به‌کارت' },
      bankPickerTarget: 'worker',
      driverPayout: { driverName: '', recordId: '', dataUrl: '', blob: null, filename: 'driver-payout.png', renderSeq: 0 },
      form: {
        op: 'in', vehicleCat: 'van', vehicleBrand: 'NISSAN', cargo: 'ساده',
        workerPaid: false, freightPaid: false,
        wasteMode: 'linked', wasteRefId: '', wasteRefFilter: 'all', outSourceId: '', outSourceLots: [], outSourcePhotoKeys: {},
        transferFromWhId: '', transferToWhId: '',
        photos: { cargo: '', bill: '', weighbridge: '', exit: '' }
      },
      editId: '',
      editOp: 'in',
      editCargo: 'ساده',
      editVehicleCat: 'van',
      editVehicleBrand: 'Nissan',
      editWhId: '',
      editTrFromWhId: '',
      editTrToWhId: '',
      editWorkerId: '',
      editPaid: { worker: false, freight: false },
      editPhotos: { cargo: '', bill: '', weighbridge: '', exit: '' },
      payModal: { id: '', target: 'worker', method: 'کارت‌به‌کارت', photo: '' },
      mdModal: { id: '', target: 'worker', category: 'مانده قبلی' },
      drvForm: { id: '', vehicleCat: 'van', vehicleBrand: 'NISSAN' },
      buyForm: { id: '' },
      allowNegStockOnce: false,
      platePickerTarget: 'f',
      acIndex: { drivers: [], farms: [], sellers: [], buyers: [] },
      acActive: null,
      acLastPickAt: 0,
      acOpenedAt: 0,
      eod: { dateEn: '', timeEn: '24:00', dataUrl: '', blob: null, renderSeq: 0 },
      workerPayFilter: 'all',
      workerJobOpFilter: 'all',
      workerJobStatusFilter: 'all',
      workerRep: { workerId: 'all', period: 'week', statusFilter: 'all', dataUrl: '', blob: null, filename: 'worker-report.png', keeperSig: '', workerSig: '', renderSeq: 0 },
      workerPayout: { workerId: '', bankId: '', periodLbl: '', jobsCount: 0, cartons: 0, dataUrl: '', blob: null, filename: 'worker-payout.png', renderSeq: 0 },
      workerJobShare: { recordId: '', dataUrl: '', blob: null, filename: 'worker-job-report.png', renderSeq: 0 },
      workerForm: { id: '', bankAccounts: [], editBankId: '' },
      recordShare: { recordId: '', dataUrl: '', blob: null, filename: 'record-report.png', renderSeq: 0 },
      cloud: { session: null, profile: null, users: [], devices: [], usdtOrders: [], teamMembers: [], adminTab: 'users', userFilter: 'all', orderFilter: 'pending', loading: false },
      jcal: { inputId: '', year: 1405, month: 9, selected: '', allowClear: false, onChange: null },
      cropper: {
        open: false, origImg: null, rotatedCanvas: null, rotation: 0,
        aspect: 'free', defaultAspect: 'free', maxDim: 1200, quality: 0.82,
        crop: { x: 0, y: 0, w: 1, h: 1 },
        dispRect: { x: 0, y: 0, w: 1, h: 1 },
        drag: null, onConfirm: null, bound: false
      }
    };

