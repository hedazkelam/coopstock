    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js', { scope: './' })
          .then(function (reg) {
            reg.addEventListener('updatefound', function () {
              var nw = reg.installing;
              if (nw) {
                nw.addEventListener('statechange', function () {
                  if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                    if (typeof showToast === 'function') {
                      showToast(typeof t === 'function'
                        ? t('نسخه جدید CoopStock دریافت شد؛ صفحه را رفرش کنید', 'New CoopStock update available; please refresh', 'Yeni CoopStock güncellemesi alındı; lütfen sayfayı yenileyin')
                        : 'نسخه جدید CoopStock دریافت شد؛ صفحه را رفرش کنید');
                    }
                  }
                });
              }
            });
          })
          .catch(function (err) {
            console.warn('SW registration skipped:', err);
          });
      });
    }

    (function setupOfflineStatus() {
      window._coopNetVerifiedOnline = (navigator.onLine !== false);
      function _trNet(fa, en, tr) {
        return typeof t === 'function' ? t(fa, en, tr) : fa;
      }
      function syncNetState(notify) {
        var dot = document.getElementById('logo-net-dot');
        var logoBox = document.getElementById('header-logo-box');
        var isOff = (window._coopNetVerifiedOnline === false && navigator.onLine === false);
        if (dot) dot.classList.toggle('offline', isOff);
        if (logoBox) {
          logoBox.title = isOff
            ? _trNet('حالت آفلاین (ذخیره روی گوشی فعال است)', 'Offline Mode (Local device storage active)', 'Çevrimdışı Mod (Cihaza yerel kayıt aktif)')
            : _trNet('آنلاین • اتصال اینترنت برقرار است', 'Online • Internet connection active', 'Çevrimiçi • İnternet bağlantısı aktif');
        }
        if (typeof renderFxStrip === 'function') {
          try { renderFxStrip(); } catch (e) {}
        }
        if (notify && typeof showToast === 'function') {
          showToast(isOff
            ? _trNet('حالت آفلاین فعال شد — تمام ثبت‌ها روی گوشی ذخیره می‌شوند', 'Offline mode active — all entries saved locally', 'Çevrimdışı mod aktif — tüm kayıtlar cihaza kaydediliyor')
            : _trNet('اتصال اینترنت برقرار شد', 'Internet connection restored', 'İnternet bağlantısı yeniden kuruldu'));
        }
      }
      window._syncCoopNetDot = syncNetState;
      window.showNetStatusToast = function () {
        var isOff = (window._coopNetVerifiedOnline === false && navigator.onLine === false);
        if (typeof showToast === 'function') {
          showToast(isOff
            ? _trNet('وضعیت: آفلاین — تمام داده‌ها روی گوشی ذخیره می‌شوند', 'Status: Offline — all data is saved locally on device', 'Durum: Çevrimdışı — tüm veriler cihazda saklanıyor')
            : _trNet('وضعیت: آنلاین — ارتباط با سرور و نرخ ارز آماده است', 'Status: Online — server & FX rates ready', 'Durum: Çevrimiçi — sunucu ve döviz kurları hazır'));
        }
      };
      window.addEventListener('offline', function () {
        window._coopNetVerifiedOnline = false;
        syncNetState(true);
      });
      window.addEventListener('online', function () {
        window._coopNetVerifiedOnline = true;
        syncNetState(true);
        if (typeof fetchFxRates === 'function') fetchFxRates(false);
      });
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { syncNetState(false); });
      } else {
        syncNetState(false);
      }
    })();

    /* رفع قطعی باگ بالا ماندن مودال‌ها و گپ زیر کیبورد در موبایل و PWA — نسخه ۸.۱۰.۱۰ */
    (function setupViewportKeyboardFix() {
      var root = document.documentElement;
      function syncVV() {
        try {
          var vv = window.visualViewport;
          var h = vv ? Math.round(vv.height) : window.innerHeight;
          var t = vv ? Math.max(0, Math.round(vv.offsetTop)) : 0;
          if (h > 180) {
            root.style.setProperty('--vvh', h + 'px');
            root.style.setProperty('--vvt', t + 'px');
          }
          document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(function (el) {
            if (el.scrollTop !== 0) el.scrollTop = 0;
          });
        } catch (e) {}
      }
      syncVV();
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncVV);
        window.visualViewport.addEventListener('scroll', syncVV);
      }
      window.addEventListener('resize', syncVV);
      window.addEventListener('orientationchange', function () {
        setTimeout(syncVV, 120);
        setTimeout(syncVV, 350);
      });
      document.addEventListener('focusout', function (ev) {
        var tag = ev && ev.target && ev.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
          setTimeout(syncVV, 80);
          setTimeout(function () {
            syncVV();
            if (document.querySelector('.modal-backdrop:not(.hidden)')) {
              root.style.setProperty('--vvt', '0px');
            }
          }, 280);
        }
      });
    })();

    /* =========================================================================
       موتور سراسری انتخاب چندتایی و گزارش‌ساز دوحالته (اطلاع‌رسانی / حواله حسابدار) — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    const MS_SCOPES = {
      history:     { listId: 'history-list',             btnId: 'ms-btn-history',     fa: 'ثبت‌های تاریخچه',      en: 'History Records',       tr: 'Geçmiş Kayıtlar' },
      drivers:     { listId: 'drivers-crm-list',         btnId: 'ms-btn-drivers',     fa: 'رانندگان',            en: 'Drivers',               tr: 'Şoförler' },
      workers:     { listId: 'workers-crm-list',         btnId: 'ms-btn-workers',     fa: 'پیمانکاران و کارگران', en: 'Crew & Contractors',    tr: 'Ekip ve Taşeronlar' },
      workerJobs:  { listId: 'workers-jobs-list',        btnId: 'ms-btn-workerJobs',  fa: 'سرویس‌های کارگران',   en: 'Crew Loads',            tr: 'Ekip Seferleri' },
      buyers:      { listId: 'buyers-crm-list',          btnId: 'ms-btn-buyers',      fa: 'خریداران',            en: 'Buyers',                tr: 'Alıcılar' },
      farms:       { listId: 'farms-crm-list',           btnId: 'ms-btn-farms',       fa: 'مرغداری‌ها',          en: 'Farms',                 tr: 'Çiftlikler' },
      cheques:     { listId: 'report-cheques-list',      btnId: 'ms-btn-cheques',     fa: 'چک‌ها و سررسیدها',    en: 'Cheques & Due Dates',   tr: 'Çekler ve Vadeler' },
      manualDebts: { listId: 'report-manual-debts-list', btnId: 'ms-btn-manualDebts', fa: 'بدهی‌های دستی',       en: 'Manual Debts',          tr: 'Manuel Borçlar' },
      payments:    { listId: 'report-payments-list',     btnId: 'ms-btn-payments',    fa: 'واریزی‌ها',           en: 'Payments',              tr: 'Ödemeler' }
    };
    function getMsScopeLabel(scKey) {
      const cfg = MS_SCOPES[scKey];
      return cfg ? t(cfg.fa, cfg.en, cfg.tr) : t('گزارش انتخابی', 'Selected Report', 'Seçili Rapor');
    }

    const _msState = {
      activeScope: '',
      selectedIds: new Set(),
      mode: 'info',
      dataUrl: '',
      blob: null,
      filename: 'coopstock-selected.png',
      renderSeq: 0,
      lastRows: []
    };

    function toggleMultiSelectMode(scope) {
      if (_msState.activeScope === scope) {
        exitMultiSelectMode();
        return;
      }
      _msState.activeScope = scope;
      _msState.selectedIds.clear();
      Object.values(MS_SCOPES).forEach(cfg => {
        const b = document.getElementById(cfg.btnId);
        if (b) b.classList.remove('active');
      });
      const activeCfg = MS_SCOPES[scope];
      if (activeCfg) {
        const b = document.getElementById(activeCfg.btnId);
        if (b) b.classList.add('active');
      }
      syncMultiSelectDOM();
      updateMultiSelectFloatBar();
      showToast(t('حالت انتخاب چندتایی فعال شد؛ موارد دلخواه را تیک بزنید', 'Multi-select mode active; check items to report', 'Çoklu seçim modu aktif; istediğiniz öğeleri işaretleyin'));
    }

    function exitMultiSelectMode() {
      _msState.activeScope = '';
      _msState.selectedIds.clear();
      Object.values(MS_SCOPES).forEach(cfg => {
        const b = document.getElementById(cfg.btnId);
        if (b) b.classList.remove('active');
      });
      document.querySelectorAll('.ms-selectable-card').forEach(el => {
        el.classList.remove('ms-selectable-card', 'ms-selected');
      });
      document.querySelectorAll('.ms-check-badge').forEach(el => el.remove());
      const bar = document.getElementById('ms-float-bar');
      if (bar) bar.classList.add('hidden');
    }

    function getCardItemId(card, scope) {
      if (!card) return '';
      if (card.dataset && card.dataset.msId) return card.dataset.msId;
      const htmlStr = card.innerHTML || '';
      let m = null;
      if (scope === 'history' || scope === 'workerJobs') {
        m = htmlStr.match(/(?:openRecordDetail|deleteRecord|editRecord)\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'drivers') {
        m = htmlStr.match(/openDriverProfile\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'workers') {
        m = htmlStr.match(/(?:openWorkerProfile|deleteWorker)\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'buyers') {
        m = htmlStr.match(/openBuyerProfile\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'farms') {
        const strongEl = card.querySelector('strong');
        if (strongEl) return strongEl.textContent.trim();
      } else if (scope === 'cheques') {
        m = htmlStr.match(/(?:toggleChequeCleared|deleteCheque)\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'manualDebts') {
        m = htmlStr.match(/deleteManualDebt\(['"]([^'"]+)['"]\)/);
      } else if (scope === 'payments') {
        m = htmlStr.match(/deletePayment\(['"]([^'"]+)['"]\)/);
      }
      return m ? m[1] : '';
    }

    function syncMultiSelectDOM() {
      document.querySelectorAll('.ms-selectable-card').forEach(el => {
        if (!_msState.activeScope || !el.closest('#' + (MS_SCOPES[_msState.activeScope]?.listId || 'none'))) {
          el.classList.remove('ms-selectable-card', 'ms-selected');
          el.querySelectorAll('.ms-check-badge').forEach(b => b.remove());
        }
      });
      if (!_msState.activeScope) return;
      const cfg = MS_SCOPES[_msState.activeScope];
      const listEl = cfg ? document.getElementById(cfg.listId) : null;
      if (!listEl) return;
      Array.from(listEl.children).forEach(card => {
        const id = getCardItemId(card, _msState.activeScope);
        if (!id) return;
        card.dataset.msId = id;
        card.classList.add('ms-selectable-card');
        card.classList.toggle('ms-selected', _msState.selectedIds.has(id));
        let badge = card.querySelector('.ms-check-badge');
        if (!badge) {
          badge = document.createElement('button');
          badge.type = 'button';
          badge.className = 'ms-check-badge';
          badge.setAttribute('aria-label', 'Select');
          badge.addEventListener('click', (ev) => {
            ev.stopPropagation();
            ev.preventDefault();
            toggleMultiSelectItem(id);
          });
          card.insertBefore(badge, card.firstChild);
        }
        badge.textContent = _msState.selectedIds.has(id) ? '✓' : '';
      });
    }

    function toggleMultiSelectItem(id) {
      if (!id) return;
      if (_msState.selectedIds.has(id)) _msState.selectedIds.delete(id);
      else _msState.selectedIds.add(id);
      syncMultiSelectDOM();
      updateMultiSelectFloatBar();
    }

    function msSelectAllVisible() {
      if (!_msState.activeScope) return;
      const cfg = MS_SCOPES[_msState.activeScope];
      const listEl = cfg ? document.getElementById(cfg.listId) : null;
      if (!listEl) return;
      const cards = Array.from(listEl.children).filter(c => c.dataset && c.dataset.msId);
      const allSelected = cards.length > 0 && cards.every(c => _msState.selectedIds.has(c.dataset.msId));
      cards.forEach(c => {
        if (allSelected) _msState.selectedIds.delete(c.dataset.msId);
        else _msState.selectedIds.add(c.dataset.msId);
      });
      syncMultiSelectDOM();
      updateMultiSelectFloatBar();
    }

    function formatMultiSelectDateSpan(items) {
      const dates = (items || []).map(x => normDateEn(x.date || x)).filter(Boolean).sort();
      if (!dates.length) return formatDateForUI(getShamsiDateEn(0));
      const first = formatDateForUI(dates[0]);
      const last = formatDateForUI(dates[dates.length - 1]);
      return first === last ? first : `${first} → ${last}`;
    }

    function getBankInfoForItem(kind, idOrName) {
      if (kind === 'driver' && idOrName) {
        const reg = findRegisteredDriver(idOrName);
        if (reg && (reg.bankName || reg.bankCard || reg.bankAccount || reg.bankIban)) {
          return {
            bankName: reg.bankName || '',
            holder: reg.bankHolder || '',
            card: reg.bankCard || '',
            account: reg.bankAccount || '',
            iban: reg.bankIban || ''
          };
        }
      } else if (kind === 'worker' && idOrName) {
        const w = getWorkerById(idOrName);
        if (w && (w.bankName || w.bankCard || w.bankAccount || w.bankIban)) {
          return {
            bankName: w.bankName || '',
            holder: w.bankHolder || '',
            card: w.bankCard || '',
            account: w.bankAccount || '',
            iban: w.bankIban || ''
          };
        }
      }
      return null;
    }

    function buildSelectedNormalizedRows() {
      const sc = _msState.activeScope;
      const ids = Array.from(_msState.selectedIds);
      const rows = [];
      const unitCarton = t('کارتن', 'cartons', 'koli');

      if (sc === 'history' || sc === 'workerJobs') {
        ids.forEach(id => {
          const r = state.records.find(x => x && x.id === id);
          if (!r) return;
          const isWk = sc === 'workerJobs';
          const opLbl = r.op === 'in'
            ? t('ورود', 'In', 'Giriş')
            : r.op === 'out'
              ? t('خروج', 'Out', 'Çıkış')
              : r.op === 'transfer'
                ? t('انتقال', 'Transfer', 'Transfer')
                : r.op === 'move'
                  ? t('جابه‌جایی', 'Move', 'Taşıma')
                  : t('ضایعات', 'Waste', 'Fire');
          const cargoLbl = typeof translateCargoName === 'function' ? translateCargoName(r.cargo || 'ساده') : (r.cargo || t('ساده', 'Standard', 'Standart'));
          const qty = r.op === 'waste' ? (getRecordWasteEggs(r) / 180) : (Number(r.qty) || 0);
          const amt = isWk ? (Number(r.workerCost) || 0) : ((Number(r.freightCost) || 0) > 0 ? Number(r.freightCost) : (Number(r.workerCost) || 0));
          const title = isWk
            ? `${getWorkerDisplayNameById(r.workerId)} • ${formatVehicleDisplay(r)}`
            : (r.driver || r.buyer || r.farm || opLbl);
          const sub = isWk
            ? `${opLbl} ${fmtQty(qty)} ${unitCarton} (${cargoLbl})`
            : [
                `${opLbl} ${fmtQty(qty)} ${unitCarton} (${cargoLbl})`,
                r.farm ? `${t('مرغداری', 'Farm', 'Çiftlik')} ${r.farm}` : '',
                r.buyer ? `${t('خریدار', 'Buyer', 'Alıcı')} ${r.buyer}` : '',
                r.plate ? formatPlateDisplay(r.plate) : ''
              ].filter(Boolean).join(' • ');
          const bank = isWk ? getBankInfoForItem('worker', r.workerId) : (r.driver ? getBankInfoForItem('driver', r.driver) : null);
          const drvPhone = (!isWk && r.driver) ? getDriverPhone(r.driver, r.driverPhone || '') : '';
          rows.push({
            date: normDateEn(r.date),
            time: r.time || '00:00',
            title,
            sub,
            phone: drvPhone,
            qty,
            amount: amt,
            amountLabel: isWk
              ? t('دستمزد', 'Wage', 'İşçilik')
              : ((Number(r.freightCost) || 0) > 0 ? t('کرایه', 'Freight', 'Nakliye') : t('کارگر', 'Labor', 'İşçilik')),
            bank
          });
        });
      } else if (sc === 'drivers') {
        ids.forEach(name => {
          const st = calcDriverStats(name);
          const reg = findRegisteredDriver(name);
          const drvPhone = getDriverPhone(name);
          const latestRec = (st.recs || []).slice().sort((a, b) => normDateEn(b.date).localeCompare(normDateEn(a.date)) || String(b.time || '').localeCompare(String(a.time || '')))[0];
          const dt = latestRec ? normDateEn(latestRec.date) : '';
          const dSpan = (st.recs && st.recs.length > 1) ? ` • ${t('بازه:', 'Span:', 'Aralık:')} ${formatMultiSelectDateSpan(st.recs)}` : '';
          const amt = st.balance > 0 ? st.balance : (st.freightTotal || 0);
          const cInfo = formatCargoBreakdown(st.cargoMap, st.totalCartons, false);
          rows.push({
            date: dt,
            time: latestRec?.time || '00:00',
            title: name,
            sub: `${fmtNum(st.totalTrips)} ${t('سرویس', 'trips', 'sefer')}${dSpan}${cInfo ? ' • ' + cInfo : ''}${reg?.plate || st.lastPlate ? ' • ' + formatPlateDisplay(reg?.plate || st.lastPlate) : ''}`,
            phone: drvPhone,
            qty: st.totalCartons,
            amount: amt,
            amountLabel: st.balance > 0 ? t('مانده طلب', 'Balance Due', 'Kalan Alacak') : t('کرایه کل', 'Total Freight', 'Toplam Nakliye'),
            bank: getBankInfoForItem('driver', name)
          });
        });
      } else if (sc === 'workers') {
        ids.forEach(wid => {
          const w = getWorkerById(wid);
          const st = calcWorkerStatement(wid, '', '');
          const name = w ? w.name : t('کارگران انبار', 'Warehouse Crew', 'Depo Ekibi');
          const sortedJobs = (st.periodJobs || []).slice().sort((a, b) => normDateEn(b.date).localeCompare(normDateEn(a.date)) || String(b.time || '').localeCompare(String(a.time || '')));
          const latestJob = sortedJobs[0];
          const wSpan = sortedJobs.length > 1 ? ` • ${t('بازه:', 'Span:', 'Aralık:')} ${formatMultiSelectDateSpan(sortedJobs)}` : '';
          rows.push({
            date: latestJob ? normDateEn(latestJob.date) : '',
            time: latestJob?.time || '00:00',
            title: name,
            sub: `${fmtNum(st.totalJobsCount)} ${t('سرویس', 'loads', 'sefer')}${wSpan} • ${fmtQty(st.totalCartons)} ${unitCarton}`,
            qty: st.totalCartons,
            amount: Math.max(0, st.finalBalance > 0 ? st.finalBalance : st.periodEarned),
            amountLabel: st.finalBalance > 0 ? t('مانده طلب', 'Balance Due', 'Kalan Alacak') : t('دستمزد کل', 'Total Wages', 'Toplam İşçilik'),
            bank: getBankInfoForItem('worker', wid)
          });
        });
      } else if (sc === 'buyers') {
        ids.forEach(name => {
          const st = calcBuyerStats(name);
          const latestRec = (st.recs || []).slice().sort((a, b) => normDateEn(b.date).localeCompare(normDateEn(a.date)) || String(b.time || '').localeCompare(String(a.time || '')))[0];
          const bSpan = (st.recs && st.recs.length > 1) ? ` • ${t('بازه:', 'Span:', 'Aralık:')} ${formatMultiSelectDateSpan(st.recs)}` : '';
          rows.push({
            date: latestRec ? normDateEn(latestRec.date) : '',
            time: latestRec?.time || '00:00',
            title: name,
            sub: `${fmtNum(st.totalOrders)} ${t('سفارش', 'orders', 'sipariş')}${bSpan} • ${formatCargoBreakdown(st.cargoMap, st.totalCartons, false)}`,
            qty: st.totalCartons,
            amount: Math.max(0, st.balance > 0 ? st.balance : st.totalBilled),
            amountLabel: st.balance > 0 ? t('مانده بدهی', 'Receivable Due', 'Kalan Borç') : t('جمع فاکتور', 'Total Billed', 'Toplam Fatura'),
            bank: null
          });
        });
      } else if (sc === 'farms') {
        ids.forEach(name => {
          const fKey = normalizeFaText(name);
          const recs = getScopedRecords().filter(r => r && r.farm && normalizeFaText(r.farm) === fKey);
          let inQty = 0, trips = 0, wasteQty = 0, lastD = '';
          recs.forEach(r => {
            const rd = normDateEn(r.date);
            if (rd && (!lastD || rd > lastD)) lastD = rd;
            if (r.op === 'in') { trips++; inQty += Number(r.qty) || 0; }
            else if (r.op === 'waste') wasteQty += getRecordWasteEggs(r) / 180;
          });
          const fSpan = recs.length > 1 ? ` • ${t('بازه:', 'Span:', 'Aralık:')} ${formatMultiSelectDateSpan(recs)}` : '';
          rows.push({
            date: lastD,
            time: '00:00',
            title: `${t('مرغداری', 'Farm', 'Çiftlik')} ${name}`,
            sub: `${fmtNum(trips)} ${t('سرویس', 'loads', 'sefer')}${fSpan} • ${fmtQty(inQty)} ${unitCarton}${wasteQty > 0 ? ` • ${t('ضایعات:', 'Waste:', 'Fire:')} ${fmtQty(wasteQty)}` : ''}`,
            qty: inQty,
            amount: 0,
            amountLabel: '',
            bank: null
          });
        });
      } else if (sc === 'cheques') {
        ids.forEach(id => {
          const c = (state.cheques || []).find(x => x && x.id === id);
          if (!c) return;
          rows.push({
            date: normDateEn(c.dueDate),
            time: '00:00',
            title: c.party || t('چک', 'Cheque', 'Çek'),
            sub: `${c.type === 'in' ? t('چک دریافتی', 'Receivable Cheque', 'Alınan Çek') : t('چک پرداختی', 'Payable Cheque', 'Verilen Çek')}${c.sayyad ? ` • ${t('صیادی:', 'Ref:', 'Takip No:')} ${fmtNum(c.sayyad)}` : ''}${c.notes ? ' • ' + c.notes : ''}`,
            qty: 0,
            amount: Number(c.amount) || 0,
            amountLabel: c.cleared ? t('پاس شده', 'Cleared', 'Ödendi') : t('سررسید', 'Due', 'Vade'),
            bank: null
          });
        });
      } else if (sc === 'manualDebts') {
        ids.forEach(id => {
          const d = (state.manualDebts || []).find(x => x && x.id === id);
          if (!d) return;
          const who = d.target === 'driver' ? d.driver : getWorkerDisplayNameById(d.workerId);
          rows.push({
            date: normDateEn(d.date),
            time: d.time || '00:00',
            title: who,
            sub: `${d.category || t('بدهی دستی', 'Manual Debt', 'Manuel Borç')}${d.notes ? ' • ' + d.notes : ''}`,
            phone: (d.target === 'driver' && d.driver) ? getDriverPhone(d.driver) : '',
            qty: 0,
            amount: Number(d.amount) || 0,
            amountLabel: t('بدهی دستی', 'Manual Debt', 'Manuel Borç'),
            bank: d.target === 'driver' ? getBankInfoForItem('driver', d.driver) : getBankInfoForItem('worker', d.workerId)
          });
        });
      } else if (sc === 'payments') {
        ids.forEach(id => {
          const p = (state.payments || []).find(x => x && x.id === id);
          if (!p) return;
          const who = p.target === 'driver' ? p.driver : getWorkerDisplayNameById(p.workerId);
          rows.push({
            date: normDateEn(p.date),
            time: p.time || '00:00',
            title: who,
            sub: `${t('واریزی', 'Payment', 'Ödeme')} (${p.method || t('نقدی', 'Cash', 'Nakit')})${p.notes ? ' • ' + p.notes : ''}`,
            phone: (p.target === 'driver' && p.driver) ? getDriverPhone(p.driver) : '',
            qty: 0,
            amount: Number(p.amount) || 0,
            amountLabel: t('واریزی', 'Payment', 'Ödeme'),
            bank: p.target === 'driver' ? getBankInfoForItem('driver', p.driver) : getBankInfoForItem('worker', p.workerId)
          });
        });
      }

      rows.sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.time || '').localeCompare(b.time || ''));
      return rows;
    }

    function updateMultiSelectFloatBar() {
      const bar = document.getElementById('ms-float-bar');
      if (!bar) return;
      if (!_msState.activeScope) { bar.classList.add('hidden'); return; }
      bar.classList.remove('hidden');
      const rows = buildSelectedNormalizedRows();
      const cnt = rows.length;
      const sumAmt = rows.reduce((a, r) => a + (Number(r.amount) || 0), 0);
      const sumQty = rows.reduce((a, r) => a + (Number(r.qty) || 0), 0);
      document.getElementById('ms-sel-count-badge').textContent = `${fmtNum(cnt)} ${t('انتخاب', 'selected', 'seçili')}`;
      const sumEl = document.getElementById('ms-sel-summary');
      if (sumEl) {
        if (!cnt) sumEl.textContent = t('موارد دلخواه را تیک بزنید', 'Check items to include in report', 'Rapora eklenecek öğeleri işaretleyin');
        else {
          const parts = [];
          if (sumQty > 0) parts.push(`${fmtQty(sumQty)} ${t('کارتن', 'cartons', 'koli')}`);
          if (sumAmt > 0) parts.push(fmtMoney(sumAmt, true));
          sumEl.textContent = parts.join(' • ') || `${fmtNum(cnt)} ${t('مورد آماده گزارش', 'items ready', 'öğe hazır')}`;
        }
      }
    }

    function openMultiSelectReportModal(mode = 'info') {
      const rows = buildSelectedNormalizedRows();
      if (!rows.length) return showToast(t('ابتدا حداقل یک مورد را تیک بزنید', 'Please select at least one item first', 'Lütfen önce en az bir öğe seçin'));
      _msState.mode = mode === 'payout' ? 'payout' : 'info';
      const noteEl = document.getElementById('msr-note');
      if (noteEl) noteEl.value = '';
      document.getElementById('ms-report-modal').classList.remove('hidden');
      renderMultiSelectReport();
    }

    function setMsReportMode(mode) {
      _msState.mode = mode === 'payout' ? 'payout' : 'info';
      renderMultiSelectReport();
    }

    async function renderMultiSelectReport() {
      const seq = ++_msState.renderSeq;
      const mode = _msState.mode;
      const isPayout = mode === 'payout';
      const ltr = isLtr();
      document.getElementById('msr-mode-info')?.classList.toggle('active', !isPayout);
      document.getElementById('msr-mode-payout')?.classList.toggle('active', isPayout);

      const rows = buildSelectedNormalizedRows();
      _msState.lastRows = rows;
      const scopeLbl = getMsScopeLabel(_msState.activeScope);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const customNote = (document.getElementById('msr-note')?.value || '').trim();
      const totalAmt = rows.reduce((a, r) => a + (Number(r.amount) || 0), 0);
      const totalQty = rows.reduce((a, r) => a + (Number(r.qty) || 0), 0);
      const unitItem = t('مورد', 'items', 'öğe');
      const unitCarton = t('کارتن', 'cartons', 'koli');

      const title = isPayout
        ? `${t('حواله پرداخت حسابدار', 'Accountant Payment Voucher', 'Muhasebe Ödeme Fişi')} (${scopeLbl})`
        : `${t('گزارش اطلاع‌رسانی', 'Info Report', 'Bilgi Raporu')} (${scopeLbl})`;
      document.getElementById('msr-title').innerHTML = `<svg class="ic" style="color:${isPayout ? 'var(--in)' : 'var(--accent)'};"><use href="#${isPayout ? 'ic-wallet' : 'ic-report-share'}"/></svg> ${escapeHtml(title)}`;

      const kpiEl = document.getElementById('msr-kpi-grid');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="kpi-card"><span class="kpi-label">${t('تعداد انتخاب‌شده', 'Selected Items', 'Seçili Öğe')}</span><span class="kpi-val mono">${fmtNum(rows.length)} ${unitItem}</span>${totalQty > 0 ? `<span style="font-size:0.65rem;color:var(--text-muted);">${fmtQty(totalQty)} ${unitCarton}</span>` : ''}</div>
          <div class="kpi-card"><span class="kpi-label">${isPayout ? t('جمع کل قابل پرداخت', 'Total Payable', 'Toplam Ödenecek') : t('جمع کل مبالغ', 'Total Amount', 'Toplam Tutar')}</span><span class="kpi-val mono" style="font-size:0.9rem;color:${isPayout ? 'var(--in)' : 'var(--accent)'};">${fmtMoney(totalAmt, true)}</span></div>`;
      }

      const todayStr = formatMultiSelectDateSpan(rows.filter(r => r.date));
      const lines = [
        `${isPayout ? '💳' : '📋'} ${title}`,
        `🏢 ${bp.name || 'CoopStock'} — ${wh.name} | 📅 ${todayStr}`,
        ...(customNote ? [`📝 ${customNote}`] : []),
        '────────────────────'
      ];
      rows.forEach((r, idx) => {
        lines.push(`${fmtNum(idx + 1)}. 📅 ${formatDateForUI(r.date)} | 👤 ${r.title}`);
        if (r.phone) lines.push(`   • 📱 ${t('شماره تماس راننده:', 'Driver Phone:', 'Şoför Telefonu:')} ${fmtNum(r.phone)}`);
        if (r.sub) lines.push(`   • ${r.sub}`);
        if (r.amount > 0) lines.push(`   • 💰 ${r.amountLabel || t('مبلغ', 'Amount', 'Tutar')}: ${fmtMoney(r.amount)}`);
        if (isPayout) {
          if (r.bank && (r.bank.bankName || r.bank.card || r.bank.account || r.bank.iban)) {
            if (r.bank.bankName) lines.push(`   • 🏦 ${t('بانک:', 'Bank:', 'Banka:')} ${r.bank.bankName}${r.bank.holder ? ` (${t('به نام:', 'Holder:', 'Sahibi:')} ${r.bank.holder})` : ''}`);
            if (r.bank.card) lines.push(`   • 💳 ${t('کارت:', 'Card:', 'Kart:')} ${ltrSafeText(r.bank.card)}`);
            if (r.bank.account) lines.push(`   • 🔢 ${t('حساب:', 'Account:', 'Hesap:')} ${ltrSafeText(r.bank.account)}`);
            if (r.bank.iban) lines.push(`   • 🌐 ${t('شبا:', 'IBAN:', 'IBAN:')} ${ltrSafeText(r.bank.iban)}`);
          } else {
            lines.push(`   • ⚠️ ${t('اطلاعات حساب بانکی ثبت نشده است', 'Bank account details not registered', 'Banka hesap bilgisi kayıtlı değil')}`);
          }
        }
        lines.push('');
      });
      lines.push('────────────────────');
      if (totalQty > 0) lines.push(`📦 ${t('جمع کل کارتن:', 'Total Cartons:', 'Toplam Koli:')} ${fmtQty(totalQty)} ${unitCarton}`);
      if (totalAmt > 0) lines.push(`✅ ${isPayout ? t('جمع کل قابل واریز:', 'Total Payable:', 'Toplam Ödenecek:') : t('جمع کل مبالغ:', 'Total Amount:', 'Toplam Tutar:')} ${fmtMoney(totalAmt)}`);
      document.getElementById('msr-text').value = lines.join('\n');

      // رندر کارت Ultra-HD 3x PNG (پشتیبانی کامل RTL و LTR)
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399'
      };
      const primaryCol = isPayout ? C.inCol : C.accent;
      const fontBase = ltr ? 'Inter, system-ui, -apple-system, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1040, pad = 42, innerW = W - pad * 2;
      const startAlign = ltr ? 'left' : 'right';
      const endAlign = ltr ? 'right' : 'left';
      const startX = ltr ? (pad + 24) : (W - pad - 24);
      const endX = ltr ? (W - pad - 24) : (pad + 24);

      const rowHeights = rows.map(r => {
        const phExtra = r.phone ? 30 : 0;
        if (!isPayout) return 96 + phExtra;
        let bankLines = 0;
        if (r.bank) {
          if (r.bank.bankName) bankLines++;
          if (r.bank.card) bankLines++;
          if (r.bank.account) bankLines++;
          if (r.bank.iban) bankLines++;
        }
        return 102 + phExtra + Math.max(1, bankLines) * 30 + 14;
      });
      const totalRowsH = rowHeights.reduce((a, b) => a + b + 12, 0);
      const noteH = customNote ? 56 : 0;
      const H = 36 + 136 + 18 + (noteH ? noteH + 14 : 0) + totalRowsH + 16 + 84 + 112;

      const avImg = await loadCanvasImage(bp.logo || '');
      if (seq !== _msState.renderSeq) return;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.direction = ltr ? 'ltr' : 'rtl';
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = primaryCol; ctx.fillRect(0, 0, W, 9);

      let y = 34;
      drawRoundRect(ctx, pad, y, innerW, 136, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = primaryCol; ctx.lineWidth = 2.2; ctx.stroke();
      const logoX = ltr ? (pad + 22) : (W - pad - 112);
      const roosX = ltr ? (pad + 30) : (W - pad - 104);
      const headTextX = ltr ? (pad + 130) : (W - pad - 130);
      if (avImg) drawCoverImage(ctx, avImg, logoX, y + 23, 90, 90, 18);
      else drawRoosterLogoCanvas(ctx, roosX, y + 24, 0.70, primaryCol);
      ctx.textAlign = startAlign;
      ctx.fillStyle = primaryCol; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(title, headTextX, y + 52);
      ctx.fillStyle = C.muted; ctx.font = `700 19px ${fontBase}`;
      ctx.fillText(`${bp.name || 'CoopStock'} • ${wh.name}  |  ${todayStr}  |  ${fmtNum(rows.length)} ${unitItem}`, headTextX, y + 96);
      y += 154;

      if (customNote) {
        drawRoundRect(ctx, pad, y, innerW, noteH, 14);
        ctx.fillStyle = C.surface2; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.textAlign = startAlign;
        ctx.fillStyle = C.text; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(customNote.slice(0, 72), startX, y + noteH / 2);
        y += noteH + 14;
      }

      rows.forEach((r, idx) => {
        const rh = rowHeights[idx];
        drawRoundRect(ctx, pad, y, innerW, rh, 16);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = primaryCol;
        ctx.fillRect(ltr ? pad : (W - pad - 7), y + 12, 7, rh - 24);

        ctx.textAlign = startAlign;
        ctx.fillStyle = C.text; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(`${fmtNum(idx + 1)}. ${r.title}`, startX, y + 32);

        ctx.textAlign = endAlign;
        ctx.fillStyle = primaryCol; ctx.font = `800 22px ${fontBase}`;
        if (r.amount > 0) ctx.fillText(fmtMoney(r.amount), endX, y + 32);

        ctx.textAlign = startAlign;
        ctx.fillStyle = C.muted; ctx.font = `700 17.5px ${fontBase}`;
        ctx.fillText(`${formatDateForUI(r.date)}  •  ${String(r.sub || '').slice(0, 68)}`, startX, y + 66);

        let extraY = 0;
        if (r.phone) {
          ctx.textAlign = startAlign;
          ctx.fillStyle = C.accent; ctx.font = `700 17.5px ${fontBase}`;
          ctx.fillText(`${t('شماره تماس راننده:', 'Driver Phone:', 'Şoför Telefonu:')} ${fmtNum(r.phone)}`, startX, y + 98);
          extraY = 30;
        }

        if (isPayout) {
          let by = y + 100 + extraY;
          ctx.fillStyle = C.text; ctx.font = `700 17.5px ${fontBase}`;
          if (r.bank && (r.bank.bankName || r.bank.card || r.bank.account || r.bank.iban)) {
            if (r.bank.bankName) {
              ctx.textAlign = startAlign;
              ctx.fillText(`${t('بانک:', 'Bank:', 'Banka:')} ${r.bank.bankName}${r.bank.holder ? ' (' + r.bank.holder + ')' : ''}`, startX, by);
              by += 30;
            }
            if (r.bank.card) {
              ctx.textAlign = startAlign;
              ctx.fillText(`${t('کارت:', 'Card:', 'Kart:')} ${ltrSafeText(r.bank.card)}`, startX, by);
              by += 30;
            }
            if (r.bank.account) {
              ctx.textAlign = startAlign;
              ctx.fillText(`${t('حساب:', 'Account:', 'Hesap:')} ${ltrSafeText(r.bank.account)}`, startX, by);
              by += 30;
            }
            if (r.bank.iban) {
              ctx.textAlign = startAlign;
              ctx.fillText(`${t('شبا:', 'IBAN:', 'IBAN:')} ${ltrSafeText(r.bank.iban)}`, startX, by);
            }
          } else {
            ctx.fillStyle = C.muted;
            ctx.textAlign = startAlign;
            ctx.fillText(t('اطلاعات حساب بانکی ثبت نشده است', 'Bank account details not registered', 'Banka hesap bilgisi kayıtlı değil'), startX, by);
          }
        }
        y += rh + 12;
      });

      y += 4;
      drawRoundRect(ctx, pad, y, innerW, 80, 18);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.strokeStyle = primaryCol; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = startAlign;
      ctx.fillStyle = C.text; ctx.font = `800 22px ${fontBase}`;
      const totLbl = isPayout ? t('جمع کل قابل واریز', 'Total Payable', 'Toplam Ödenecek') : t('جمع کل', 'Grand Total', 'Genel Toplam');
      ctx.fillText(`${totLbl} (${fmtNum(rows.length)} ${unitItem}${totalQty > 0 ? ' • ' + fmtQty(totalQty) + ' ' + unitCarton : ''})`, startX, y + 42);
      ctx.textAlign = endAlign;
      ctx.fillStyle = primaryCol; ctx.font = `800 26px ${fontBase}`;
      ctx.fillText(fmtMoney(totalAmt), endX, y + 42);

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, title, bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 • ${title}`, W / 2, H - 22);
      }

      _msState.dataUrl = canvas.toDataURL('image/png');
      _msState.filename = buildExportFileName('Selected-Report', 'png');
      const imgEl = document.getElementById('msr-preview-img');
      if (imgEl) imgEl.src = _msState.dataUrl;
      canvas.toBlob(b => { if (seq === _msState.renderSeq) _msState.blob = b; }, 'image/png');
    }

    async function shareMultiSelectReport() {
      const text = document.getElementById('msr-text')?.value || '';
      const blob = _msState.blob || (_msState.dataUrl ? dataUrlToBlob(_msState.dataUrl) : null);
      try {
        if (blob && navigator.share) {
          const file = new File([blob], _msState.filename, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'CoopStock Selected Report', text, files: [file] });
            return;
          }
        }
        if (navigator.share) { await navigator.share({ title: 'CoopStock Selected Report', text }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      downloadMultiSelectPng(); copyMultiSelectText();
    }

    function downloadMultiSelectPng() {
      if (!_msState.dataUrl) return;
      const a = document.createElement('a'); a.href = _msState.dataUrl; a.download = buildExportFileName('Selected-Report', 'png'); a.click();
      showToast(t('تصویر گزارش انتخابی ذخیره شد', 'Selected report image saved', 'Seçili rapor görseli kaydedildi'));
    }

    function copyMultiSelectText() {
      copyTextToClipboard(document.getElementById('msr-text')?.value || '', t('متن گزارش انتخابی کپی شد', 'Selected report text copied', 'Seçili rapor metni kopyalandı'));
    }

    function printMultiSelectPDF() {
      const root = document.getElementById('print-report-root');
      const rows = _msState.lastRows || [];
      if (!root || !rows.length) return triggerCleanPdfPrint('Selected-Report', 0);
      const isPayout = _msState.mode === 'payout';
      const scopeLbl = getMsScopeLabel(_msState.activeScope);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const totalAmt = rows.reduce((a, r) => a + (Number(r.amount) || 0), 0);
      const customNote = (document.getElementById('msr-note')?.value || '').trim();
      const ltr = isLtr();

      root.innerHTML = `
        <div class="pr-header" style="direction:${ltr ? 'ltr' : 'rtl'};">
          <div class="pr-brand">
            <div>
              <div style="font-size:16px;font-weight:800;">${isPayout ? t('حواله پرداخت حسابدار', 'Accountant Payment Voucher', 'Muhasebe Ödeme Fişi') : t('گزارش اطلاع‌رسانی', 'Info Report', 'Bilgi Raporu')} (${escapeHtml(scopeLbl)})</div>
              <div style="font-size:11.5px;color:#4b5563;">${escapeHtml(bp.name || 'CoopStock')} • ${escapeHtml(wh.name)}${customNote ? ' • ' + escapeHtml(customNote) : ''}</div>
            </div>
          </div>
          <div style="text-align:${ltr ? 'right' : 'left'};font-size:11px;color:#4b5563;">${t('بازه فعالیت:', 'Activity Span:', 'Faaliyet Aralığı:')} ${formatMultiSelectDateSpan(rows.filter(r => r.date))}</div>
        </div>
        <div class="pr-section" style="direction:${ltr ? 'ltr' : 'rtl'};">
          <table class="pr-table">
            <thead>
              <tr>
                <th>#</th><th>${t('تاریخ', 'Date', 'Tarih')}</th><th>${t('نام / عنوان', 'Name / Title', 'Ad / Başlık')}</th><th>${t('شرح', 'Details', 'Açıklama')}</th><th>${t('مبلغ', 'Amount', 'Tutar')}</th>
                ${isPayout ? `<th>${t('اطلاعات حساب بانکی', 'Bank Account Details', 'Banka Hesap Bilgileri')}</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${rows.map((r, i) => {
                const bankHtml = isPayout
                  ? (r.bank && (r.bank.bankName || r.bank.card || r.bank.account || r.bank.iban)
                      ? [r.bank.bankName, r.bank.card ? `${t('کارت:', 'Card:', 'Kart:')} ${r.bank.card}` : '', r.bank.account ? `${t('حساب:', 'Account:', 'Hesap:')} ${r.bank.account}` : '', r.bank.iban ? `IBAN: ${r.bank.iban}` : ''].filter(Boolean).join('<br/>')
                      : t('ثبت نشده', 'Not registered', 'Kayıtlı değil'))
                  : '';
                return `<tr>
                  <td>${fmtNum(i + 1)}</td>
                  <td>${formatDateForUI(r.date)}</td>
                  <td><strong>${escapeHtml(r.title)}</strong>${r.phone ? `<br/><span style="font-size:9.5px;color:#374151;">${t('تماس:', 'Phone:', 'Tel:')} ${escapeHtml(fmtNum(r.phone))}</span>` : ''}</td>
                  <td>${escapeHtml(r.sub || '—')}</td>
                  <td><strong>${r.amount > 0 ? fmtMoney(r.amount) : '—'}</strong></td>
                  ${isPayout ? `<td style="direction:ltr;text-align:left;font-size:9.5px;">${bankHtml}</td>` : ''}
                </tr>`;
              }).join('')}
              <tr style="font-weight:800;background:#f3f4f6;">
                <td colspan="4">${t('جمع کل', 'Grand Total', 'Genel Toplam')} (${fmtNum(rows.length)} ${t('مورد', 'items', 'öğe')})</td>
                <td colspan="${isPayout ? 2 : 1}">${fmtMoney(totalAmt)}</td>
              </tr>
            </tbody>
          </table>
        </div>`;
      closeModal('ms-report-modal');
      triggerCleanPdfPrint('Selected-Report', 150);
    }

    // همگام‌سازی خودکار چک‌باکس‌ها هنگام فیلتر، جستجو یا رندر مجدد لیست‌ها
    (function initMultiSelectObserver() {
      const obs = new MutationObserver(() => {
        if (_msState.activeScope) syncMultiSelectDOM();
      });
      window.addEventListener('DOMContentLoaded', () => {
        Object.values(MS_SCOPES).forEach(cfg => {
          const el = document.getElementById(cfg.listId);
          if (el) obs.observe(el, { childList: true });
        });
        applyMotionLevel((state.settings && state.settings.motionLevel) || 'standard');
        setTimeout(updateNavSpringPills, 80);
        const bnavEl = document.getElementById('main-bottom-nav');
        if (bnavEl && typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(() => updateNavSpringPills()).observe(bnavEl);
        }
      });
      window.addEventListener('resize', updateNavSpringPills, { passive: true });
    })();
