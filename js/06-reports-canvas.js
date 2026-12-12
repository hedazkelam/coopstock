    /* =========================================================================
       ۱۳. گزارش‌ها، PDF و اکسل CSV
       ========================================================================= */
    function setReportSubTab(t) {
      state.reportSubTab = t;
      ['summary','finance','workers','drivers','buyers','farms','waste'].forEach(k => {
        document.getElementById('rtab-' + k)?.classList.toggle('active', k === t);
        document.getElementById('rep-pane-' + k)?.classList.toggle('hidden', k !== t);
      });
      const activeRepBtn = document.getElementById('rtab-' + t);
      const repTabsWrap = document.getElementById('report-sub-tabs') || activeRepBtn?.parentElement;
      if (activeRepBtn && repTabsWrap && repTabsWrap.scrollWidth > repTabsWrap.clientWidth) {
        const targetScroll = activeRepBtn.offsetLeft - (repTabsWrap.clientWidth - activeRepBtn.offsetWidth) / 2;
        try {
          repTabsWrap.scrollTo({ left: targetScroll, behavior: (typeof getEffectiveMotionLevel === 'function' && getEffectiveMotionLevel() === 'off') ? 'auto' : 'smooth' });
        } catch (e) {
          repTabsWrap.scrollLeft = targetScroll;
        }
      }
      renderReports();
    }
    function setPayFilter(f) {
      state.payFilter = f;
      ['all','worker','driver'].forEach(k => document.getElementById('pf-'+k).className = 'btn btn-xs ' + (k===f?'btn-primary':'btn-secondary'));
      renderReports();
    }
    function setManualDebtFilter(f) {
      state.manualDebtFilter = f;
      ['all','worker','driver'].forEach(k => document.getElementById('mdf-'+k).className = 'btn btn-xs ' + (k===f?'btn-primary':'btn-secondary'));
      renderReports();
    }
    function getFilteredReportRecords() {
      const from = toEnDigits(document.getElementById('rep-from')?.value || '').trim();
      const to = toEnDigits(document.getElementById('rep-to')?.value || '').trim();
      return getScopedRecords().filter(r => {
        const d = normDateEn(r.date);
        if (from && d < normDateEn(from)) return false;
        if (to && d > normDateEn(to)) return false;
        return true;
      });
    }

    function renderReports() {
      try {
        const repWhCard = document.getElementById('rep-wh-compare-card');
        const repWhBody = document.getElementById('rep-wh-compare-body');
        if (repWhCard && repWhBody) {
          repWhCard.classList.toggle('hidden', state.warehouses.length <= 1);
          if (state.warehouses.length > 1) {
            repWhBody.innerHTML = state.warehouses.map(w => {
              const ws = calcStats(w.id);
              return `<tr>
                <td><strong>${escapeHtml(w.name)}</strong></td>
                <td class="mono" style="color:var(--accent);font-weight:800;">${fmtQty(ws.stock)}</td>
                <td class="mono">${ws.totalKg > 0 ? fmtQty(ws.totalKg) : '—'}</td>
                <td class="mono"><span style="color:var(--in);">+${fmtQty(ws.inToday)}</span> / <span style="color:var(--out);">-${fmtQty(ws.outToday)}</span></td>
                <td class="mono">${fmtBalanceText(ws.debtWorker)}</td>
              </tr>`;
            }).join('');
          }
        }
        const recs = getFilteredReportRecords();
        const invMap = {}, reasonMap = {}, respMap = {};
        for (const r of recs) {
          const k = `${r.cargo || 'ساده'} (${r.weight ? fmtQty(r.weight)+' ک' : 'نامشخص'})`;
          if (!invMap[k]) invMap[k] = { in: 0, out: 0, waste: 0, kg: 0 };
          const kg = calcRecordTotalKg(r);
          if (r.op === 'in') { invMap[k].in += Number(r.qty)||0; invMap[k].kg += kg; }
          else if (r.op === 'out') { invMap[k].out += Number(r.qty)||0; invMap[k].kg -= kg; }
          else if (r.op === 'waste') {
            const eggs = getRecordWasteEggs(r);
            if (r.deductStock !== false) { invMap[k].waste += eggs/180; invMap[k].kg -= kg; }
            reasonMap[r.wasteReason || 'سایر'] = (reasonMap[r.wasteReason || 'سایر'] || 0) + eggs;
            respMap[r.wasteResp || 'انبار'] = (respMap[r.wasteResp || 'انبار'] || 0) + eggs;
          }
        }
        renderTrendChart();
        const invRows = Object.entries(invMap);
        document.getElementById('report-breakdown-body').innerHTML = invRows.length ? invRows.map(([k,v]) => `
          <tr><td>${k}</td><td class="mono" style="color:var(--in);">${fmtQty(v.in)}</td><td class="mono" style="color:var(--out);">${fmtQty(v.out)}</td><td class="mono" style="color:var(--waste);">${fmtQty(v.waste)}</td><td class="mono" style="font-weight:800;">${fmtQty(v.in-v.out-v.waste)}</td><td class="mono">${fmtQty(v.kg)}</td></tr>`).join('')
          : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">داده‌ای ثبت نشده است</td></tr>`;

        const fifo = calcFIFO();
        document.getElementById('report-fifo-list').innerHTML = fifo.activeLots.length ? `<div class="tx-info-grid">` + fifo.activeLots.map(l => {
          const ageCls = l.ageDays >= (state.settings.fifoRedDays || 7) ? 'badge-debt' : l.ageDays >= (state.settings.fifoGreenDays || 3) ? 'badge-waste' : 'badge-ok';
          return `<div class="tx-info-cell">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="tx-info-lbl">${escapeHtml(l.cargo || 'ساده')} • ${formatDateForUI(l.date)}</span>
              <span class="badge ${ageCls} mono" style="font-size:0.5938rem;padding:1px 6px;">${fmtNum(l.ageDays)} روزه</span>
            </div>
            <span class="tx-info-val mono" style="color:var(--accent);">${fmtQty(l.rem)} کارتن</span>
          </div>`;
        }).join('') + `</div>` : '<div style="font-size:0.7188rem;color:var(--text-muted);">موجودی فعالی ثبت نشده است.</div>';

        // مالی (تفکیک دقیق اجزای تراز حساب + فیلتر بازه زمانی — نسخه ۶.۶.۰)
        const s = calcStats();
        document.getElementById('report-finance-summary').innerHTML = `
          <div class="fin-detail-card">
            <div style="font-size:0.75rem;font-weight:800;color:var(--accent);">تراز کارگران</div>
            <div class="fin-detail-row"><span>بدهی ثبت‌های بار:</span><strong class="mono">${fmtNum(s.recDebtWorker)}</strong></div>
            <div class="fin-detail-row"><span>بدهی دستی / قبلی:</span><strong class="mono">${fmtNum(s.manualWorker)}</strong></div>
            <div class="fin-detail-row"><span>مجموع واریزی‌ها:</span><strong class="mono" style="color:var(--in);">${fmtNum(s.paidWorker)}−</strong></div>
            <div class="fin-detail-net"><span>مانده خالص:</span><span class="mono">${fmtBalanceText(s.debtWorker)}</span></div>
          </div>
          <div class="fin-detail-card">
            <div style="font-size:0.75rem;font-weight:800;color:var(--accent);">تراز رانندگان</div>
            <div class="fin-detail-row"><span>کرایه ثبت‌های بار:</span><strong class="mono">${fmtNum(s.recDebtFreight)}</strong></div>
            <div class="fin-detail-row"><span>بدهی دستی / قبلی:</span><strong class="mono">${fmtNum(s.manualDriver)}</strong></div>
            <div class="fin-detail-row"><span>مجموع واریزی‌ها:</span><strong class="mono" style="color:var(--in);">${fmtNum(s.paidDriver)}−</strong></div>
            <div class="fin-detail-net"><span>مانده خالص:</span><span class="mono">${fmtBalanceText(s.debtFreight)}</span></div>
          </div>`;

        const fromF = toEnDigits(document.getElementById('rep-from')?.value || '').trim();
        const toF = toEnDigits(document.getElementById('rep-to')?.value || '').trim();
        const inRepRange = (dt) => {
          const d = normDateEn(dt);
          if (fromF && d < normDateEn(fromF)) return false;
          if (toF && d > normDateEn(toF)) return false;
          return true;
        };
        renderChequesList(); if (typeof renderFixedCostsSection === 'function') renderFixedCostsSection();
        const mdList = getScopedManualDebts().filter(d => inRepRange(d.date) && (state.manualDebtFilter === 'all' || d.target === state.manualDebtFilter));
        document.getElementById('report-manual-debts-list').innerHTML = mdList.length ? mdList.map(d => {
          const isDed = isDeductionCategory(d.category);
          const who = d.target === 'driver' ? ('راننده: ' + escapeHtml(d.driver)) : escapeHtml(getWorkerDisplayNameById(d.workerId));
          return `
          <div class="tx-card tx-acc ${isDed ? 'tx-waste' : 'tx-out'}">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <span class="badge ${isDed ? 'badge-in' : 'badge-out'} mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${isDed ? '−' : '+'}${fmtNum(d.amount)} ت</span>
                <strong class="truncate" style="font-size:0.7812rem;">${who}</strong>
                <span class="tx-acc-sub ltr mono truncate">${toFaDigits(d.date)}</span>
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); shareQuickEntityCard('manualDebt','${d.id}')" title="ارسال سند" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openManualDebtModal('${d.id}')" title="مشاهده و ویرایش" aria-label="مشاهده">
                  <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('بابت / دسته‌بندی', 'Category', 'Kategori')}</span>
                  <span class="tx-info-val">${escapeHtml(d.category)}</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('زمان ثبت', 'Date & Time', 'Tarih & Saat')}</span>
                  <span class="tx-info-val ltr mono">${formatDateForUI(d.date)} — ${toFaDigits(d.time || '')}</span>
                </div>
              </div>
              <div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${isDed ? t('مبلغ کسورات', 'Deduction', 'Kesinti') : t('مبلغ بدهی', 'Debt Amount', 'Borç Tutarı')}</span>
                  <strong class="mono" style="color:${isDed ? 'var(--in)' : 'var(--out)'};">${isDed ? '−' : '+'}${fmtMoney(d.amount)}</strong>
                </div>
              </div>
              ${d.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(d.notes))}</div>` : ''}
              <div class="tx-actions-bar">
                <button type="button" class="btn btn-xs btn-secondary" onclick="openManualDebtModal('${d.id}')">ویرایش</button>
                <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteManualDebt('${d.id}')">حذف</button>
              </div>
            </div>
          </div>`;
        }).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);text-align:center;">بدهی دستی ثبت نشده است.</div>';

        const payList = getScopedPayments().filter(p => inRepRange(p.date) && (state.payFilter === 'all' || p.target === state.payFilter));
        document.getElementById('report-payments-list').innerHTML = payList.length ? payList.map(p => `
          <div class="tx-card tx-acc tx-in">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <span class="badge badge-in mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${fmtNum(p.amount)} ت</span>
                <strong class="truncate" style="font-size:0.7812rem;">${p.target === 'driver' ? escapeHtml(p.driver) : 'کارگران'}</strong>
                <span class="tx-acc-sub ltr mono truncate">${toFaDigits(p.date)}</span>
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); shareQuickEntityCard('payment','${p.id}')" title="ارسال رسید واریزی" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); ${p.photoKey ? `viewPhotoByKey('${p.photoKey}','فیش واریزی')` : `openPaymentModal('${p.id}')`}" title="${p.photoKey ? 'مشاهده فیش واریزی' : 'مشاهده و ویرایش'}" aria-label="مشاهده">
                  <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('دریافت‌کننده', 'Recipient', 'Alıcı')}</span>
                  <span class="tx-info-val">${p.target === 'driver' ? escapeHtml(p.driver) : escapeHtml(getWorkerDisplayNameById(p.workerId))}</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('روش پرداخت', 'Method', 'Ödeme Yöntemi')}</span>
                  <span class="tx-info-val">${escapeHtml(p.method || '—')}</span>
                </div>
                <div class="tx-info-cell full">
                  <span class="tx-info-lbl">${t('زمان واریزی', 'Date & Time', 'Tarih & Saat')}</span>
                  <span class="tx-info-val ltr mono">${formatDateForUI(p.date)} — ${toFaDigits(p.time || '')}</span>
                </div>
              </div>
              <div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مبلغ واریزی', 'Paid Amount', 'Ödenen Tutar')}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="mono" style="color:var(--in);">${fmtMoney(p.amount)}</strong>
                    <span class="badge badge-ok" style="font-size:0.625rem;">${t('ثبت‌شده', 'Paid', 'Ödendi')}</span>
                  </div>
                </div>
              </div>
              ${p.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(p.notes))}</div>` : ''}
              <div class="tx-actions-bar">
                <button type="button" class="btn btn-xs btn-secondary" onclick="openPaymentModal('${p.id}')">ویرایش</button>
                ${p.photoKey ? `<button type="button" class="btn btn-xs btn-secondary" onclick="viewPhotoByKey('${p.photoKey}','فیش واریزی ${escapeJsStr(p.target === 'driver' ? p.driver : getWorkerDisplayNameById(p.workerId))}','${escapeJsStr(normDateEn(p.date).replace(/\//g, '-') + '-فیش-واریزی-' + (p.target === 'driver' ? p.driver : 'کارگران'))}')">فیش</button>
                <button type="button" class="btn btn-xs btn-primary" onclick="downloadPhotoByKey('${p.photoKey}','${escapeJsStr(normDateEn(p.date).replace(/\//g, '-') + '-فیش-واریزی-' + (p.target === 'driver' ? p.driver : 'کارگران'))}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود فیش</button>` : ''}
                <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deletePayment('${p.id}')">حذف</button>
              </div>
            </div>
          </div>`).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);text-align:center;">واریزی ثبت نشده است.</div>';

        // کارگران و رانندگان
        if (state.reportSubTab === 'workers') renderWorkersTab();
        if (state.reportSubTab === 'drivers') renderDriversTab();
        if (state.reportSubTab === 'buyers') renderBuyersTab();
        if (state.reportSubTab === 'farms') renderFarmsTab();
        renderProfitSummary(recs);

        // ضایعات
        const renderBars = (obj, elId) => {
          const entries = Object.entries(obj).sort((a,b) => b[1]-a[1]);
          const max = entries[0] ? entries[0][1] : 1;
          document.getElementById(elId).innerHTML = entries.length ? entries.map(([k,v]) => `
            <div class="bar-row">
              <div style="display:flex;justify-content:space-between;font-size:0.7188rem;"><span>${k}</span><strong class="mono">${fmtQty(v/180)} کارتن</strong></div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round((v/max)*100)}%;"></div></div>
            </div>`).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);">ضایعاتی ثبت نشده است.</div>';
        };
        renderBars(reasonMap, 'report-waste-reason-bars');
        renderBars(respMap, 'report-waste-resp-bars');
      } catch (err) { console.error('renderReports error:', err); }
    }

    /* =========================================================================
       ۱۳.۵. گزارش پایان روز کارفرما — اینفوگرافیک مدرن + عکس‌های امروز (نسخه ۵.۹.۶)
       ========================================================================= */
    function openEodModal() {
      const todayEn = getShamsiDateEn(0);
      state.eod.dateEn = todayEn;
      state.eod.timeEn = '24:00';
      document.getElementById('eod-date').value = toFaDigits(todayEn);
      document.getElementById('eod-time').value = toFaDigits('24:00');
      document.getElementById('eod-note').value = '';
      const incEl = document.getElementById('eod-include-photos');
      if (incEl) incEl.checked = true;
      syncEodTimePresetBtns('24:00');
      renderEodReport();
      document.getElementById('eod-modal').classList.remove('hidden');
    }

    function setEodTimePreset(preset) {
      const tEn = preset === 'now' ? getNowTimeEn() : preset;
      document.getElementById('eod-time').value = toFaDigits(tEn);
      syncEodTimePresetBtns(preset);
      renderEodReport();
    }

    function syncEodTimePresetBtns(active) {
      const map = { '24:00': 'eod-tp-24', '22:00': 'eod-tp-22', 'now': 'eod-tp-now' };
      Object.entries(map).forEach(([k, id]) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active', k === active);
      });
    }

    function calcEodData(selDateEn) {
      const s = calcStats();
      const fifo = calcFIFO();
      let dayInCartons = 0, dayInKg = 0, dayOutCartons = 0, dayOutKg = 0;
      let dayWasteEggs = 0, dayWasteLoss = 0;
      let dayWorkerCost = 0, dayFreightCost = 0;
      let dayMoveCount = 0, dayMoveWorkerCost = 0;

      for (const r of state.records) {
        if (!r || normDateEn(r.date) !== selDateEn) continue;
        const q = Number(r.qty) || 0;
        const kg = calcRecordTotalKg(r);
        if (r.op === 'in') {
          dayInCartons += q; dayInKg += kg;
          dayWorkerCost += Number(r.workerCost) || 0;
          dayFreightCost += Number(r.freightCost) || 0;
        } else if (r.op === 'out') {
          dayOutCartons += q; dayOutKg += kg;
          dayWorkerCost += Number(r.workerCost) || 0;
          dayFreightCost += Number(r.freightCost) || 0;
        } else if (r.op === 'move') {
          dayMoveCount++;
          const wc = Number(r.workerCost) || 0;
          dayMoveWorkerCost += wc;
          dayWorkerCost += wc;
        } else if (r.op === 'waste') {
          dayWasteEggs += getRecordWasteEggs(r);
          dayWasteLoss += Number(r.wasteLoss) || 0;
        }
      }

      let dayWorkerPaid = 0, dayDriverPaid = 0;
      for (const p of state.payments) {
        if (!p || normDateEn(p.date) !== selDateEn) continue;
        if (p.target === 'driver') dayDriverPaid += Number(p.amount) || 0;
        else dayWorkerPaid += Number(p.amount) || 0;
      }

      const workerBeforePay = s.debtWorker + dayWorkerPaid;
      const driverBeforePay = s.debtFreight + dayDriverPaid;

      return {
        stock: s.stock,
        totalKg: s.totalKg,
        dayInCartons, dayInKg, dayOutCartons, dayOutKg,
        dayWasteCartons: dayWasteEggs / 180, dayWasteLoss,
        dayMoveCount, dayMoveWorkerCost,
        dayWorkerCost, dayFreightCost,
        dayWorkerPaid, dayDriverPaid,
        workerBeforePay, workerNet: s.debtWorker,
        driverBeforePay, driverNet: s.debtFreight,
        oldestAgeDays: fifo.oldest ? fifo.oldest.ageDays : null,
        oldestDate: fifo.oldest ? fifo.oldest.date : ''
      };
    }

    function fmtPlainBalance(val) {
      if (val < 0) return `${fmtNum(Math.abs(val))} تومان (بستانکار)`;
      if (val === 0) return 'تسویه (۰ تومان)';
      return `${fmtNum(val)} تومان`;
    }

    function buildEodText(d, dateFa, timeFa, note) {
      const lines = [];
      lines.push(`گزارش پایان روز ${getBusinessAndWarehousePhrase()}`);
      lines.push(`تاریخ: ${dateFa} — ساعت: ${timeFa}`);
      lines.push('');
      const weightPart = d.totalKg > 0 ? ` (معادل ${fmtQty(d.totalKg)} کیلوگرم | ${fmtNum(d.totalKg / 1000, 2)} تن)` : '';
      lines.push(`موجودی فعلی انبار: ${fmtQty(d.stock)} کارتن${weightPart}`);
      const inW = d.dayInKg > 0 ? ` (${fmtQty(d.dayInKg)} کیلو)` : '';
      const outW = d.dayOutKg > 0 ? ` (${fmtQty(d.dayOutKg)} کیلو)` : '';
      lines.push(`ورود امروز: ${fmtQty(d.dayInCartons)} کارتن${inW} | خروج امروز: ${fmtQty(d.dayOutCartons)} کارتن${outW}`);
      if (d.stock > 0 && d.oldestAgeDays !== null) {
        lines.push(`سن قدیمی‌ترین بار (FIFO): ${fmtNum(d.oldestAgeDays)} روزه (ورودی ${toFaDigits(d.oldestDate)})`);
      }
      if (d.dayMoveCount > 0) {
        lines.push(`جابجایی انبار: ${fmtNum(d.dayMoveCount)} مورد (هزینه کارگر: ${fmtNum(d.dayMoveWorkerCost)} تومان)`);
      }
      if (d.dayWasteCartons > 0) {
        lines.push(`ضایعات امروز: ${fmtQty(d.dayWasteCartons)} کارتن${d.dayWasteLoss > 0 ? ` (خسارت: ${fmtNum(d.dayWasteLoss)} تومان)` : ''}`);
      }
      lines.push('');
      lines.push('وضعیت مالی کارگران:');
      if (d.dayWorkerCost > 0) lines.push(`هزینه کارگری امروز: ${fmtNum(d.dayWorkerCost)} تومان`);
      if (d.dayWorkerPaid > 0) {
        lines.push(`از طلب ${fmtNum(Math.max(0, d.workerBeforePay))} تومان، مبلغ ${fmtNum(d.dayWorkerPaid)} تومان واریز شده است؛ مانده طلب کارگران: ${fmtPlainBalance(d.workerNet)}`);
      } else {
        lines.push(`مانده کل طلب کارگران: ${fmtPlainBalance(d.workerNet)}`);
      }
      lines.push('');
      lines.push('وضعیت کرایه ماشین‌ها:');
      if (d.dayFreightCost > 0) lines.push(`کرایه بارهای امروز: ${fmtNum(d.dayFreightCost)} تومان`);
      if (d.dayDriverPaid > 0) {
        lines.push(`از طلب ${fmtNum(Math.max(0, d.driverBeforePay))} تومان، مبلغ ${fmtNum(d.dayDriverPaid)} تومان واریز شده است؛ مانده کرایه ماشین‌ها: ${fmtPlainBalance(d.driverNet)}`);
      } else {
        lines.push(`مانده کل کرایه ماشین‌ها: ${fmtPlainBalance(d.driverNet)}`);
      }
      if (note) {
        lines.push('');
        lines.push(`توضیحات: ${toFaDigits(note)}`);
      }
      return lines.join('\n');
    }

    function createHiDPICanvas(logicalW, logicalH, targetScale = 3) {
      // تولید تصویر Ultra-HD (تا ۳ برابر در هر بُعد = ۹ برابر پیکسل بیشتر) با محافظ هوشمند رم در گزارش‌های بسیار بلند
      const MAX_W = 3240;
      const MAX_H = 12000;
      const MAX_AREA = 30000000;
      let scale = targetScale;
      if (logicalW * scale > MAX_W) scale = Math.min(scale, MAX_W / logicalW);
      if (logicalH * scale > MAX_H) scale = Math.min(scale, MAX_H / logicalH);
      const area = (logicalW * scale) * (logicalH * scale);
      if (area > MAX_AREA) scale = Math.min(scale, Math.sqrt(MAX_AREA / (logicalW * logicalH)));
      scale = Math.max(1.5, Math.round(scale * 100) / 100);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(logicalW * scale);
      canvas.height = Math.round(logicalH * scale);
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.direction = isEn() ? 'ltr' : 'rtl';
      ctx.textBaseline = 'middle';
      return { canvas, ctx, scale };
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    function drawRoosterLogoCanvas(ctx, x, y, scale, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const pShell = new Path2D("M 48.4 6.2 C 46.2 6.2, 41.2 10.6, 36.6 17.8 C 32.8 23.8, 30.8 29.6, 27.6 33.4 C 24.4 37.2, 17.6 40.4, 12.2 43.3 C 10.5 44.2, 10.6 45.6, 12.5 46.2 C 15.8 47.2, 19.2 48.1, 19.8 50.2 C 20.4 52.4, 19.6 60.2, 19.7 69.2 C 19.8 78.6, 22.0 86.2, 26.8 92.2 C 32.4 99.2, 43.2 108.4, 55.2 108.4 C 68.4 108.4, 80.2 100.4, 86.2 88.2 C 90.6 79.2, 91.0 67.4, 87.6 56.2 C 84.2 45.0, 76.4 34.4, 66.2 26.2 C 63.4 24.0, 62.6 21.8, 62.5 19.6 C 62.4 17.6, 61.2 16.6, 59.4 16.0 C 59.4 13.6, 58.2 12.0, 55.2 11.8 C 51.4 11.5, 50.2 9.8, 49.4 7.2 C 49.1 6.4, 48.8 6.2, 48.4 6.2 Z M 49.4 24.6 C 61.8 24.6, 75.6 35.4, 82.2 52.8 C 86.6 64.4, 86.4 78.2, 79.6 89.6 C 73.6 99.6, 64.4 103.2, 55.8 103.2 C 46.2 103.2, 36.2 98.4, 29.8 88.4 C 23.6 78.6, 22.8 64.8, 26.6 50.2 C 30.6 34.8, 39.2 24.6, 49.4 24.6 Z");
      const pEye   = new Path2D("M 44.3 33.05 A 4.45 4.45 0 1 1 44.29 33.05 Z");
      const pYolk  = new Path2D("M 57.0 55.6 A 19.0 19.0 0 1 1 56.99 55.6 Z M 50.4 60.5 C 44.6 63.6, 41.6 70.2, 42.3 77.2 C 43.1 84.6, 49.2 90.2, 57.8 90.4 C 59.8 90.4, 60.6 89.7, 58.6 89.2 C 51.6 87.5, 46.4 82.2, 45.4 75.2 C 44.5 69.0, 46.8 63.8, 50.8 61.1 C 51.4 60.7, 51.0 60.2, 50.4 60.5 Z");

      const gBase = ctx.createLinearGradient(25, 10, 88, 96);
      gBase.addColorStop(0, '#EA3829');
      gBase.addColorStop(0.32, '#F59E0B');
      gBase.addColorStop(0.62, '#EAB308');
      gBase.addColorStop(1, '#10B981');
      ctx.fillStyle = gBase;
      ctx.fill(pShell, 'evenodd');

      const gGold = ctx.createRadialGradient(22, 56, 0, 22, 56, 38);
      gGold.addColorStop(0, 'rgba(245,158,11,0.92)');
      gGold.addColorStop(0.55, 'rgba(251,191,36,0.55)');
      gGold.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = gGold;
      ctx.fill(pShell, 'evenodd');

      const gRed = ctx.createRadialGradient(50, 14, 0, 50, 14, 34);
      gRed.addColorStop(0, 'rgba(225,29,72,0.95)');
      gRed.addColorStop(0.55, 'rgba(239,68,68,0.65)');
      gRed.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = gRed;
      ctx.fill(pShell, 'evenodd');

      const gGreen = ctx.createRadialGradient(84, 74, 0, 84, 74, 46);
      gGreen.addColorStop(0, 'rgba(5,150,105,0.98)');
      gGreen.addColorStop(0.45, 'rgba(16,185,129,0.85)');
      gGreen.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.fillStyle = gGreen;
      ctx.fill(pShell, 'evenodd');

      const gEye = ctx.createLinearGradient(40, 33, 49, 42);
      gEye.addColorStop(0, '#DC2626');
      gEye.addColorStop(1, '#EA580C');
      ctx.fillStyle = gEye;
      ctx.fill(pEye, 'evenodd');

      const gYolk = ctx.createLinearGradient(38, 56, 76, 94);
      gYolk.addColorStop(0, '#FBBF24');
      gYolk.addColorStop(0.55, '#F59E0B');
      gYolk.addColorStop(1, '#EA580C');
      ctx.fillStyle = gYolk;
      ctx.fill(pYolk, 'evenodd');

      ctx.restore();
    }

    function wrapCanvasLines(ctx, text, maxWidth) {
      const words = String(text || '').split(/\s+/);
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function loadCanvasImage(src) {
      return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }

    function drawCoverImage(ctx, img, x, y, w, h, radius) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      drawRoundRect(ctx, x, y, w, h, radius);
      ctx.clip();
      const iw = img.naturalWidth || img.width || 1;
      const ih = img.naturalHeight || img.height || 1;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale, dh = ih * scale;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.restore();
    }

    function buildEodNarrativeParagraphs(d, dateFa, timeFa, note) {
      const p1Weight = d.totalKg > 0 ? ` (معادل ${fmtQty(d.totalKg)} کیلوگرم / ${fmtNum(d.totalKg / 1000, 2)} تن)` : '';
      const paras = [
        `در تاریخ ${dateFa} ساعت ${timeFa}، موجودی فعلی انبار ${fmtQty(d.stock)} کارتن${p1Weight} می‌باشد. گردش امروز شامل ${fmtQty(d.dayInCartons)} کارتن ورود و ${fmtQty(d.dayOutCartons)} کارتن خروج بوده است.`
      ];
      if (d.dayWorkerPaid > 0) {
        paras.push(`کارگران: هزینه امروز ${fmtNum(d.dayWorkerCost)} تومان؛ از طلب ${fmtNum(Math.max(0, d.workerBeforePay))} تومان، مبلغ ${fmtNum(d.dayWorkerPaid)} تومان واریز شد و مانده طلب ${fmtPlainBalance(d.workerNet)} می‌باشد.`);
      } else {
        paras.push(`کارگران: هزینه کارگری امروز ${fmtNum(d.dayWorkerCost)} تومان و مانده کل طلب کارگران ${fmtPlainBalance(d.workerNet)} می‌باشد.`);
      }
      if (d.dayDriverPaid > 0) {
        paras.push(`کرایه ماشین‌ها: کرایه امروز ${fmtNum(d.dayFreightCost)} تومان؛ از طلب ${fmtNum(Math.max(0, d.driverBeforePay))} تومان، مبلغ ${fmtNum(d.dayDriverPaid)} تومان واریز شد و مانده ${fmtPlainBalance(d.driverNet)} می‌باشد.`);
      } else {
        paras.push(`کرایه ماشین‌ها: کرایه ثبت‌شده امروز ${fmtNum(d.dayFreightCost)} تومان و مانده کل کرایه رانندگان ${fmtPlainBalance(d.driverNet)} می‌باشد.`);
      }
      if (note) paras.push(`توضیحات تکمیلی: ${toFaDigits(note)}`);
      return paras;
    }


    /* =========================================================================
       موتور تولید QR کد استاندارد ISO/IEC 18004 (نسخه 2-L، ۱۰۰٪ آفلاین) و فوتر وایرال
       ========================================================================= */
    const _qrMatrixCache = {};
    function generateCoopStockQrMatrix(text) {
      const payload = String(text || 'https://coopstock.xyz');
      if (_qrMatrixCache[payload]) return _qrMatrixCache[payload];
      // Encode UTF-8 bytes
      const bytes = [];
      for (let i = 0; i < payload.length; i++) {
        const c = payload.charCodeAt(i);
        if (c < 0x80) bytes.push(c);
        else if (c < 0x800) { bytes.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F)); }
        else { bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F)); }
      }
      // QR Version 2-L (25x25): 34 data codewords, 10 EC codewords
      const SIZE = 25, DATA_CW = 34, EC_CW = 10;
      const msgBytes = bytes.slice(0, 32);
      const bits = [];
      const pushBits = (val, len) => { for (let b = len - 1; b >= 0; b--) bits.push((val >> b) & 1); };
      pushBits(0b0100, 4); // Byte mode
      pushBits(msgBytes.length, 8);
      for (const b of msgBytes) pushBits(b, 8);
      pushBits(0, Math.min(4, DATA_CW * 8 - bits.length));
      while (bits.length % 8 !== 0) bits.push(0);
      const dataCw = [];
      for (let i = 0; i < bits.length; i += 8) {
        let v = 0;
        for (let b = 0; b < 8; b++) v = (v << 1) | (bits[i + b] || 0);
        dataCw.push(v);
      }
      const padBytes = [0xEC, 0x11];
      let pIdx = 0;
      while (dataCw.length < DATA_CW) { dataCw.push(padBytes[pIdx % 2]); pIdx++; }

      // GF(256) Reed-Solomon (primitive poly 0x11D)
      const gfExp = new Uint8Array(512), gfLog = new Uint8Array(256);
      let x = 1;
      for (let i = 0; i < 255; i++) {
        gfExp[i] = x; gfLog[x] = i;
        x <<= 1; if (x & 0x100) x ^= 0x11D;
      }
      for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
      const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : gfExp[gfLog[a] + gfLog[b]];
      // Generator polynomial for degree 10
      let gen = [1];
      for (let i = 0; i < EC_CW; i++) {
        const next = new Array(gen.length + 1).fill(0);
        const factor = gfExp[i];
        for (let j = 0; j < gen.length; j++) {
          next[j] ^= gen[j];
          next[j + 1] ^= gfMul(gen[j], factor);
        }
        gen = next;
      }
      const rem = dataCw.concat(new Array(EC_CW).fill(0));
      for (let i = 0; i < DATA_CW; i++) {
        const coef = rem[i];
        if (coef !== 0) {
          for (let j = 0; j < gen.length; j++) rem[i + j] ^= gfMul(gen[j], coef);
        }
      }
      const allCw = dataCw.concat(rem.slice(DATA_CW));
      const allBits = [];
      for (const cw of allCw) for (let b = 7; b >= 0; b--) allBits.push((cw >> b) & 1);

      const grid = Array.from({ length: SIZE }, () => new Int8Array(SIZE));
      const isFunc = Array.from({ length: SIZE }, () => new Uint8Array(SIZE));
      const setMod = (r, c, v) => {
        if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) { grid[r][c] = v ? 1 : 0; isFunc[r][c] = 1; }
      };
      const drawFinder = (r0, c0) => {
        for (let dr = -1; dr <= 7; dr++) {
          for (let dc = -1; dc <= 7; dc++) {
            const rr = r0 + dr, cc = c0 + dc;
            if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
            const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            setMod(rr, cc, inOuter && (onBorder || inInner) ? 1 : 0);
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(0, SIZE - 7);
      drawFinder(SIZE - 7, 0);
      // Alignment pattern at (18, 18) for Version 2
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const v = (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0;
          setMod(18 + dr, 18 + dc, v);
        }
      }
      // Timing patterns
      for (let i = 8; i < SIZE - 8; i++) {
        if (!isFunc[6][i]) setMod(6, i, i % 2 === 0 ? 1 : 0);
        if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0 ? 1 : 0);
      }
      // Dark module + reserve format info
      setMod(SIZE - 8, 8, 1);
      for (let i = 0; i < 9; i++) {
        if (!isFunc[8][i]) isFunc[8][i] = 1;
        if (!isFunc[i][8]) isFunc[i][8] = 1;
      }
      for (let i = 0; i < 8; i++) {
        if (!isFunc[8][SIZE - 1 - i]) isFunc[8][SIZE - 1 - i] = 1;
        if (!isFunc[SIZE - 1 - i][8]) isFunc[SIZE - 1 - i][8] = 1;
      }
      // Zigzag data placement + Mask 0 ((r + c) % 2 === 0)
      let bitIdx = 0, dirUp = true;
      for (let col = SIZE - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < SIZE; step++) {
          const r = dirUp ? (SIZE - 1 - step) : step;
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (!isFunc[r][c]) {
              const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
              const mask = ((r + c) % 2 === 0) ? 1 : 0;
              grid[r][c] = bit ^ mask;
            }
          }
        }
        dirUp = !dirUp;
      }
      // Format info for Level L + Mask 0 = 0x77C4 (15 bits MSB to LSB)
      const fmt = 0x77C4;
      for (let i = 0; i < 15; i++) {
        const b = (fmt >> (14 - i)) & 1;
        if (i < 6) grid[8][i] = b;
        else if (i === 6) grid[8][7] = b;
        else if (i === 7) grid[8][8] = b;
        else if (i === 8) grid[7][8] = b;
        else grid[14 - i][8] = b;

        if (i < 8) grid[SIZE - 1 - i][8] = b;
        else grid[8][SIZE - 15 + i] = b;
      }
      _qrMatrixCache[payload] = grid;
      return grid;
    }

    function drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, labelText, subText) {
      const qrBoxSize = 68;
      const qrPad = 6;
      const qrX = pad;
      const qrY = H - qrBoxSize - 16;
      const lineY = qrY - 10;

      ctx.save();
      ctx.strokeStyle = C.border || 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pad, lineY);
      ctx.lineTo(W - pad, lineY);
      ctx.stroke();

      // White quiet-zone badge for scannable QR code
      drawRoundRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = C.accent || '#e5b887';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const matrix = generateCoopStockQrMatrix('https://coopstock.xyz');
      const n = matrix.length;
      const cell = (qrBoxSize - qrPad * 2) / n;
      ctx.fillStyle = '#090d16';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (matrix[r][c]) {
            ctx.fillRect(
              qrX + qrPad + c * cell,
              qrY + qrPad + r * cell,
              Math.ceil(cell * 100) / 100,
              Math.ceil(cell * 100) / 100
            );
          }
        }
      }

      const verStr = typeof APP_VERSION !== 'undefined' ? APP_VERSION : '8.10.10';
      const rightX = W - pad;
      ctx.textAlign = 'right';
      ctx.fillStyle = C.text || '#f1f5f9';
      ctx.font = `800 18px ${fontBase}`;
      ctx.fillText(`CoopStock v${verStr}  •  ${labelText || 'گزارش هوشمند انبارداری'}`, rightX, qrY + 26);

      ctx.fillStyle = C.accent || '#e5b887';
      ctx.font = `700 15px ${fontBase}`;
      const rightSub = subText ? `${subText}  •  coopstock.xyz` : 'مدیریت هوشمند انبار و پخش تخم‌مرغ  •  coopstock.xyz';
      ctx.fillText(rightSub, rightX, qrY + 52);

      ctx.textAlign = 'left';
      ctx.fillStyle = C.muted || '#94a3b8';
      ctx.font = `700 13px Inter, ${fontBase}`;
      ctx.fillText('Scan QR', qrX + qrBoxSize + 12, qrY + 30);
      ctx.fillText('coopstock.xyz', qrX + qrBoxSize + 12, qrY + 50);
      ctx.restore();
    }

    async function renderEodCanvas(d, dateFa, timeFa, note, selDateEn, seq) {
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#1a0709',
        surface: cs.getPropertyValue('--surface').trim() || '#280d11',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#341217',
        inputBg: cs.getPropertyValue('--input-bg').trim() || '#1e080b',
        text: cs.getPropertyValue('--text').trim() || '#fdf2f3',
        muted: cs.getPropertyValue('--text-muted').trim() || '#c99ca2',
        border: cs.getPropertyValue('--border').trim() || '#4a1c23',
        accent: cs.getPropertyValue('--accent').trim() || '#e5b887',
        accentText: cs.getPropertyValue('--accent-text').trim() || '#1a0709',
        accentBg: cs.getPropertyValue('--accent-bg').trim() || 'rgba(229,184,135,0.14)',
        inCol: cs.getPropertyValue('--in').trim() || '#4ade80',
        inBg: cs.getPropertyValue('--in-bg').trim() || 'rgba(74,222,128,0.14)',
        outCol: cs.getPropertyValue('--out').trim() || '#f87171',
        outBg: cs.getPropertyValue('--out-bg').trim() || 'rgba(248,113,113,0.14)',
        wasteCol: cs.getPropertyValue('--waste').trim() || '#fbbf24',
        wasteBg: cs.getPropertyValue('--waste-bg').trim() || 'rgba(251,191,36,0.15)'
      };
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1080;
      const pad = 44;
      const innerW = W - pad * 2;
      const includePhotos = !!document.getElementById('eod-include-photos')?.checked;

      // پیش‌بارگذاری لیست ثبت‌ها و عکس‌های روز انتخاب‌شده
      const dayEntries = [];
      if (includePhotos) {
        const matched = state.records.filter(r => r && normDateEn(r.date) === selDateEn);
        for (const r of matched) {
          const pk = r.photoKeys || {};
          const slotDefs = [
            ['cargo', 'خود بار'],
            ['bill', r.op === 'waste' ? 'ضایعات' : 'بارنامه'],
            ['weighbridge', 'باسکول'],
            ['exit', 'برگه خروج']
          ];
          const loadedPhotos = [];
          for (const [slot, cap] of slotDefs) {
            if (pk[slot] && state.photos[pk[slot]]) {
              const img = await loadCanvasImage(state.photos[pk[slot]]);
              if (img) loadedPhotos.push({ img, cap });
            }
          }
          dayEntries.push({ r, photos: loadedPhotos });
        }
      }
      if (seq !== state.eod.renderSeq) return;

      // محاسبه داینامیک ارتفاع کارت خلاصه مدیریتی و بخش ثبت‌ها
      const tmpC = document.createElement('canvas').getContext('2d');
      tmpC.font = `600 24px ${fontBase}`;
      const narrativeParas = buildEodNarrativeParagraphs(d, dateFa, timeFa, note);
      const narrativeBlocks = narrativeParas.map(p => wrapCanvasLines(tmpC, p, innerW - 72));
      const totalNarrativeLines = narrativeBlocks.reduce((acc, b) => acc + b.length, 0);
      const narrativeH = 74 + totalNarrativeLines * 38 + Math.max(0, narrativeBlocks.length - 1) * 14 + 26;

      const headerH = 166;
      const heroH = 176;
      const bento3H = 132;
      const finH = (d.dayWorkerPaid > 0 || d.dayDriverPaid > 0) ? 248 : 196;

      // محاسبه ارتفاع بخش ثبت‌ها و مستندات تصویری امروز
      let entriesSectionH = 0;
      const entryLayouts = dayEntries.map(item => {
        const hasMeta2 = !!(item.r.buyer || item.r.farm || item.r.seller || item.r.notes);
        const topInfoH = hasMeta2 ? 126 : 94;
        let photosH = 0;
        if (item.photos.length > 0) {
          const cols = item.photos.length === 1 ? 1 : (item.photos.length === 2 ? 2 : 3);
          const rows = Math.ceil(item.photos.length / cols);
          const tileH = cols === 1 ? 300 : (cols === 2 ? 230 : 195);
          photosH = 16 + rows * tileH + (rows - 1) * 14 + 14;
        }
        const cardH = topInfoH + photosH + 14;
        return { ...item, cardH, topInfoH };
      });
      if (entryLayouts.length > 0) {
        entriesSectionH = 58 + entryLayouts.reduce((a, b) => a + b.cardH + 18, 0);
      }

      const H = 36 + headerH + 22 + heroH + 18 + bento3H + 22 + narrativeH + 22 + finH + (entriesSectionH ? 24 + entriesSectionH : 0) + 78;

      const { canvas, ctx } = createHiDPICanvas(W, H, 3);

      // پس‌زمینه کل پوستر و نوار بالای گرافیکی
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.accent;
      ctx.fillRect(0, 0, W, 8);

      let y = 36;
      const wdName = getPersianWeekdayName(selDateEn);

      // ۱. سربرگ ادیتوریال مدرن
      drawRoundRect(ctx, pad, y, innerW, headerH, 26);
      ctx.fillStyle = C.surface;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      // لوگو داخل کادر مربع گوشه‌گرد هم‌تم
      drawRoundRect(ctx, W - pad - 120, y + 31, 96, 104, 22);
      ctx.fillStyle = C.surface2;
      ctx.fill();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawRoosterLogoCanvas(ctx, W - pad - 110, y + 39, 0.76, C.accent);

      ctx.textAlign = 'right';
      ctx.fillStyle = C.accent;
      ctx.font = `800 38px ${fontBase}`;
      ctx.fillText('گزارش اجرایی پایان روز انبار', W - pad - 144, y + 58);

      ctx.fillStyle = C.muted;
      ctx.font = `600 22px ${fontBase}`;
      ctx.fillText(`${getBusinessAndWarehousePhrase()}  •  ${wdName ? wdName : 'گزارش رسمی'}`, W - pad - 144, y + 108);

      // کپسول تاریخ و ساعت در سمت چپ سربرگ
      const bW = 290, bH = 104;
      drawRoundRect(ctx, pad + 24, y + 31, bW, bH, 20);
      ctx.fillStyle = C.accentBg;
      ctx.fill();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.text;
      ctx.font = `800 28px ${fontBase}`;
      ctx.fillText(dateFa, pad + 24 + bW / 2, y + 65);
      ctx.fillStyle = C.accent;
      ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(`ساعت ${timeFa}`, pad + 24 + bW / 2, y + 104);

      y += headerH + 22;

      // ۲. کارت قهرمان موجودی کل انبار (Hero Card)
      drawRoundRect(ctx, pad, y, innerW, heroH, 26);
      ctx.fillStyle = C.surface;
      ctx.fill();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // نوار تاکیدی سمت راست Hero Card
      drawRoundRect(ctx, W - pad - 10, y + 22, 10, heroH - 44, 5);
      ctx.fillStyle = C.accent;
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = C.muted;
      ctx.font = `700 23px ${fontBase}`;
      ctx.fillText('موجودی فعلی کل انبار', W - pad - 36, y + 44);

      ctx.fillStyle = C.accent;
      ctx.font = `800 58px ${fontBase}`;
      ctx.fillText(`${fmtQty(d.stock)} کارتن`, W - pad - 36, y + 110);

      // بج‌های وزن کل و FIFO در سمت چپ کارت قهرمان
      let pillY = y + 36;
      if (d.totalKg > 0) {
        drawRoundRect(ctx, pad + 28, pillY, 370, 48, 14);
        ctx.fillStyle = C.surface2;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.text;
        ctx.font = `700 22px ${fontBase}`;
        ctx.fillText(`${fmtQty(d.totalKg)} کیلو  |  ${fmtNum(d.totalKg / 1000, 2)} تن`, pad + 28 + 185, pillY + 25);
        pillY += 60;
      }
      if (d.stock > 0 && d.oldestAgeDays !== null) {
        drawRoundRect(ctx, pad + 28, pillY, 370, 44, 14);
        ctx.fillStyle = C.accentBg;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.accent;
        ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(`قدیمی‌ترین بار (FIFO): ${fmtNum(d.oldestAgeDays)} روزه`, pad + 28 + 185, pillY + 23);
      }

      y += heroH + 18;

      // ۳. گرید ۳ ستونه Bento برای گردش امروز (ورود / خروج / ضایعات)
      const col3W = (innerW - 32) / 3;
      const kpi3 = [
        { title: 'ورود امروز', val: `${fmtQty(d.dayInCartons)} کارتن`, sub: d.dayInKg > 0 ? `${fmtQty(d.dayInKg)} کیلوگرم` : 'ثبت ورودی روز', col: C.inCol, bg: C.inBg },
        { title: 'خروج امروز', val: `${fmtQty(d.dayOutCartons)} کارتن`, sub: d.dayOutKg > 0 ? `${fmtQty(d.dayOutKg)} کیلوگرم` : 'ثبت خروجی روز', col: C.outCol, bg: C.outBg },
        { title: 'ضایعات امروز', val: `${fmtQty(d.dayWasteCartons)} کارتن`, sub: d.dayWasteLoss > 0 ? `خسارت: ${fmtNum(d.dayWasteLoss)} ت` : 'بدون خسارت مالی', col: C.wasteCol, bg: C.wasteBg }
      ];
      kpi3.forEach((k, idx) => {
        const bx = W - pad - col3W - idx * (col3W + 16);
        drawRoundRect(ctx, bx, y, col3W, bento3H, 20);
        ctx.fillStyle = C.surface;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 2;
        ctx.stroke();

        // کپسول عنوان رنگی
        drawRoundRect(ctx, bx + col3W - 150, y + 16, 132, 32, 10);
        ctx.fillStyle = k.bg;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = k.col;
        ctx.font = `800 18px ${fontBase}`;
        ctx.fillText(k.title, bx + col3W - 84, y + 33);

        ctx.textAlign = 'right';
        ctx.fillStyle = k.col;
        ctx.font = `800 32px ${fontBase}`;
        ctx.fillText(k.val, bx + col3W - 18, y + 76);

        ctx.fillStyle = C.muted;
        ctx.font = `600 18px ${fontBase}`;
        ctx.fillText(k.sub, bx + col3W - 18, y + 109);
      });

      y += bento3H + 22;

      // ۴. کارت گرافیکی «خلاصه مدیریتی روز» (ارائه خلاقانه و شیک متن نوشتاری داخل تصویر)
      drawRoundRect(ctx, pad, y, innerW, narrativeH, 24);
      ctx.fillStyle = C.surface2;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      // خط عمودی گرافیکی سمت راست
      drawRoundRect(ctx, W - pad - 10, y + 20, 8, narrativeH - 40, 4);
      ctx.fillStyle = C.accent;
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = C.accent;
      ctx.font = `800 24px ${fontBase}`;
      ctx.fillText('خلاصه مدیریتی روز', W - pad - 34, y + 38);

      let ny = y + 78;
      ctx.fillStyle = C.text;
      ctx.font = `600 24px ${fontBase}`;
      narrativeBlocks.forEach((lines, bIdx) => {
        lines.forEach(ln => {
          ctx.fillText(ln, W - pad - 34, ny);
          ny += 38;
        });
        if (bIdx < narrativeBlocks.length - 1) ny += 14;
      });

      y += narrativeH + 22;

      // ۵. دو کارت کنار هم تراز مالی (کارگران و کرایه ماشین‌ها)
      const col2W = (innerW - 20) / 2;
      const finCards = [
        {
          title: 'تراز مالی کارگران',
          todayLbl: `هزینه امروز: ${fmtNum(d.dayWorkerCost)} تومان`,
          paid: d.dayWorkerPaid,
          beforePay: d.workerBeforePay,
          net: d.workerNet
        },
        {
          title: 'تراز کرایه ماشین‌ها',
          todayLbl: `کرایه امروز: ${fmtNum(d.dayFreightCost)} تومان`,
          paid: d.dayDriverPaid,
          beforePay: d.driverBeforePay,
          net: d.driverNet
        }
      ];
      finCards.forEach((fc, idx) => {
        const fx = idx === 0 ? (W - pad - col2W) : pad;
        drawRoundRect(ctx, fx, y, col2W, finH, 24);
        ctx.fillStyle = C.surface;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent;
        ctx.font = `800 25px ${fontBase}`;
        ctx.fillText(fc.title, fx + col2W - 24, y + 38);

        ctx.fillStyle = C.muted;
        ctx.font = `600 20px ${fontBase}`;
        ctx.fillText(fc.todayLbl, fx + col2W - 24, y + 74);

        if (fc.paid > 0) {
          ctx.fillStyle = C.inCol;
          ctx.font = `700 20px ${fontBase}`;
          ctx.fillText(`واریزی امروز: ${fmtNum(fc.paid)} تومان`, fx + col2W - 24, y + 112);
          ctx.fillStyle = C.muted;
          ctx.font = `600 18px ${fontBase}`;
          ctx.fillText(`از طلب قبلی: ${fmtNum(Math.max(0, fc.beforePay))} تومان`, fx + col2W - 24, y + 144);
        }

        // باکس مانده نهایی
        const balBoxY = y + finH - 76;
        drawRoundRect(ctx, fx + 20, balBoxY, col2W - 40, 56, 14);
        ctx.fillStyle = fc.net > 0 ? C.outBg : C.inBg;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = fc.net > 0 ? C.outCol : C.inCol;
        ctx.font = `800 23px ${fontBase}`;
        ctx.fillText(`مانده: ${fmtPlainBalance(fc.net)}`, fx + col2W / 2, balBoxY + 29);
      });

      y += finH;

      // ۶. بخش ثبت‌ها و مستندات تصویری امروز (ورود، خروج و ضایعات با عکس‌های مرتب)
      if (entryLayouts.length > 0) {
        y += 24;
        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent;
        ctx.font = `800 27px ${fontBase}`;
        ctx.fillText(`ثبت‌ها و مستندات تصویری امروز (${fmtNum(entryLayouts.length)} مورد)`, W - pad, y + 22);
        y += 56;

        entryLayouts.forEach(({ r, photos, cardH }) => {
          const isIn = r.op === 'in', isOut = r.op === 'out', isMove = r.op === 'move';
          const opCol = isIn ? C.inCol : isOut ? C.outCol : isMove ? '#a78bfa' : C.wasteCol;
          const opBg = isIn ? C.inBg : isOut ? C.outBg : isMove ? 'rgba(167,139,250,0.16)' : C.wasteBg;
          const opTitle = isIn ? `ورود ${fmtQty(r.qty)} کارتن` : isOut ? `خروج ${fmtQty(r.qty)} کارتن` : isMove ? `جابه‌جایی ${formatVehicleDisplay(r)}` : `ضایعات ${fmtQty(getRecordWasteEggs(r) / 180)} کارتن`;
          const kg = calcRecordTotalKg(r);

          drawRoundRect(ctx, pad, y, innerW, cardH, 22);
          ctx.fillStyle = C.surface;
          ctx.fill();
          ctx.strokeStyle = C.border;
          ctx.lineWidth = 2;
          ctx.stroke();

          // نوار رنگی سمت راست کارت ثبت
          drawRoundRect(ctx, W - pad - 8, y + 14, 8, cardH - 28, 4);
          ctx.fillStyle = opCol;
          ctx.fill();

          // ردیف اول: بج نوع عملیات + نوع بار + وزن + ساعت
          drawRoundRect(ctx, W - pad - 246, y + 16, 220, 38, 12);
          ctx.fillStyle = opBg;
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = opCol;
          ctx.font = `800 21px ${fontBase}`;
          ctx.fillText(opTitle, W - pad - 136, y + 36);

          ctx.textAlign = 'right';
          ctx.fillStyle = C.text;
          ctx.font = `700 21px ${fontBase}`;
          const specTxt = `${r.cargo || 'ساده'}${kg > 0 ? ' • ' + fmtQty(kg) + ' کیلو' : ''}${r.op !== 'waste' ? ' • ' + formatVehicleDisplay(r) : ''}`;
          ctx.fillText(specTxt, W - pad - 264, y + 36);

          ctx.textAlign = 'left';
          ctx.fillStyle = C.muted;
          ctx.font = `700 20px ${fontBase}`;
          ctx.fillText(`ساعت ${toFaDigits(r.time || '')}`, pad + 24, y + 36);

          // ردیف دوم: راننده و پلاک
          ctx.textAlign = 'right';
          ctx.fillStyle = C.muted;
          ctx.font = `600 20px ${fontBase}`;
          const meta1 = [
            r.driver ? `راننده: ${r.driver}` : '',
            r.plate ? `پلاک: ${formatPlateDisplay(r.plate)}` : ''
          ].filter(Boolean).join('   |   ') || 'بدون مشخصات راننده';
          ctx.fillText(meta1, W - pad - 28, y + 74);

          let curCardY = y + 96;
          if (r.buyer || r.farm || r.seller || r.notes) {
            const meta2 = [
              r.buyer ? `خریدار: ${r.buyer}` : '',
              r.exitSlipNo ? `حواله: ${toFaDigits(r.exitSlipNo)}` : '',
              r.farm ? `مرغداری: ${r.farm}` : '',
              r.seller ? `فروشنده: ${r.seller}` : '',
              r.notes ? `توضیح: ${toFaDigits(r.notes).slice(0, 48)}` : ''
            ].filter(Boolean).join('   |   ');
            ctx.fillText(meta2, W - pad - 28, y + 106);
            curCardY = y + 128;
          }

          // گرید تصاویر ثبت‌شده برای این رکورد
          if (photos.length > 0) {
            const cols = photos.length === 1 ? 1 : (photos.length === 2 ? 2 : 3);
            const gap = 14;
            const gridW = innerW - 56;
            const tileW = (gridW - (cols - 1) * gap) / cols;
            const tileH = cols === 1 ? 300 : (cols === 2 ? 230 : 195);

            photos.forEach((ph, pIdx) => {
              const row = Math.floor(pIdx / cols);
              const col = pIdx % cols;
              const tx = W - pad - 28 - tileW - col * (tileW + gap);
              const ty = curCardY + 10 + row * (tileH + gap);

              drawCoverImage(ctx, ph.img, tx, ty, tileW, tileH, 14);
              // کادر ظریف دور عکس
              drawRoundRect(ctx, tx, ty, tileW, tileH, 14);
              ctx.strokeStyle = C.border;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              // برچسب تیره و خوانای پایین هر عکس
              drawRoundRect(ctx, tx + 10, ty + tileH - 40, tileW - 20, 30, 9);
              ctx.fillStyle = 'rgba(0,0,0,0.68)';
              ctx.fill();
              ctx.textAlign = 'center';
              ctx.fillStyle = '#ffffff';
              ctx.font = `700 17px ${fontBase}`;
              ctx.fillText(ph.cap, tx + tileW / 2, ty + tileH - 24);
            });
          }

          y += cardH + 18;
        });
      }

      // ۷. فوتر رسمی و وایرال همراه با QR کد
      drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'گزارش هوشمند پایان روز انبار', `تاریخ گزارش عملیات: ${dateFa}`);

      const dataUrl = canvas.toDataURL('image/png');
      state.eod.dataUrl = dataUrl;
      const img = document.getElementById('eod-preview-img');
      if (img) img.src = dataUrl;
      try {
        canvas.toBlob(b => { state.eod.blob = b; }, 'image/png');
      } catch (e) { state.eod.blob = null; }
    }

    function renderEodReport() {
      const dateRaw = document.getElementById('eod-date')?.value || getShamsiDateEn(0);
      const timeRaw = document.getElementById('eod-time')?.value || '24:00';
      const note = (document.getElementById('eod-note')?.value || '').trim();
      const dateEn = normDateEn(dateRaw);
      const timeEn = toEnDigits(timeRaw).trim() || '24:00';
      state.eod.dateEn = dateEn;
      state.eod.timeEn = timeEn;
      state.eod.renderSeq = (state.eod.renderSeq || 0) + 1;

      const dateFa = toFaDigits(dateEn);
      const timeFa = toFaDigits(timeEn);
      const d = calcEodData(dateEn);

      const ta = document.getElementById('eod-text');
      if (ta) ta.value = buildEodText(d, dateFa, timeFa, note);
      renderEodCanvas(d, dateFa, timeFa, note, dateEn, state.eod.renderSeq);
    }

    /* =========================================================================
       ۱۳.۶. خروجی مدرن و مینیمال چاپ / PDF هفتگی و دوره‌ای همراه با عکس‌ها (نسخه ۵.۹.۶)
       ========================================================================= */
    function printExecutivePDF() {
      try {
        const root = document.getElementById('print-report-root');
        if (!root) return triggerCleanPdfPrint('Report', 0);

        const fromRaw = toEnDigits(document.getElementById('rep-from')?.value || '').trim();
        const toRaw = toEnDigits(document.getElementById('rep-to')?.value || '').trim();
        const includePhotos = !!document.getElementById('rep-pdf-photos')?.checked;
        const recs = getFilteredReportRecords();
        const s = calcStats();

        const rangeLabel = (fromRaw || toRaw)
          ? `بازه گزارش: از ${fromRaw ? toFaDigits(normDateEn(fromRaw)) : 'ابتدا'} تا ${toRaw ? toFaDigits(normDateEn(toRaw)) : 'امروز'}`
          : 'بازه گزارش: کل سوابق ثبت‌شده';

        let sumIn = 0, sumInKg = 0, sumOut = 0, sumOutKg = 0, sumWaste = 0;
        recs.forEach(r => {
          const kg = calcRecordTotalKg(r);
          if (r.op === 'in') { sumIn += Number(r.qty) || 0; sumInKg += kg; }
          else if (r.op === 'out') { sumOut += Number(r.qty) || 0; sumOutKg += kg; }
          else if (r.op === 'waste') { sumWaste += getRecordWasteEggs(r) / 180; }
        });

        // فیلتر واریزی‌ها و بدهی‌های دستی در همین بازه
        const inRange = (dt) => {
          const d = normDateEn(dt);
          if (fromRaw && d < normDateEn(fromRaw)) return false;
          if (toRaw && d > normDateEn(toRaw)) return false;
          return true;
        };
        const rangePays = state.payments.filter(p => p && inRange(p.date));
        const rangeMds = state.manualDebts.filter(d => d && inRange(d.date));

        let html = `
          <div class="pr-header">
            <div class="pr-brand">
              <div class="pr-logo-box"><svg width="30" height="34" style="color:#ffffff;"><use href="#coopstock-logo"/></svg></div>
              <div>
                <div style="font-size:16px;font-weight:800;color:#111827;">گزارش عملکرد و مستندات ${escapeHtml(getBusinessAndWarehousePhrase())}</div>
                <div style="font-size:11px;color:#4b5563;margin-top:2px;">${rangeLabel}</div>
              </div>
            </div>
            <div style="text-align:left;font-size:10.5px;color:#4b5563;">
              <div>تاریخ چاپ: <strong class="mono">${toFaDigits(getShamsiDateEn(0))}</strong></div>
              <div>ساعت: <strong class="mono">${toFaDigits(getNowTimeEn())}</strong></div>
            </div>
          </div>

          <div class="pr-kpi-grid">
            <div class="pr-kpi">
              <span class="pr-kpi-lbl">موجودی فعلی انبار</span>
              <span class="pr-kpi-val mono">${fmtQty(s.stock)} کارتن</span>
              ${s.totalKg > 0 ? `<div style="font-size:9.5px;color:#6b7280;">${fmtQty(s.totalKg)} ک (${fmtNum(s.totalKg/1000,2)} تن)</div>` : ''}
            </div>
            <div class="pr-kpi">
              <span class="pr-kpi-lbl">جمع ورود بازه</span>
              <span class="pr-kpi-val mono" style="color:#15803d;">${fmtQty(sumIn)} کارتن</span>
              ${sumInKg > 0 ? `<div style="font-size:9.5px;color:#6b7280;">${fmtQty(sumInKg)} کیلو</div>` : ''}
            </div>
            <div class="pr-kpi">
              <span class="pr-kpi-lbl">جمع خروج / ضایعات بازه</span>
              <span class="pr-kpi-val mono" style="color:#b91c1c;">${fmtQty(sumOut)} / ${fmtQty(sumWaste)}</span>
              ${sumOutKg > 0 ? `<div style="font-size:9.5px;color:#6b7280;">خروج: ${fmtQty(sumOutKg)} کیلو</div>` : ''}
            </div>
            <div class="pr-kpi">
              <span class="pr-kpi-lbl">تراز مالی (کارگر / راننده)</span>
              <span class="pr-kpi-val mono" style="font-size:11px;">کارگر: ${fmtPlainBalance(s.debtWorker)}</span>
              <div style="font-size:9.5px;color:#374151;font-weight:700;">راننده: ${fmtPlainBalance(s.debtFreight)}</div>
            </div>
          </div>

          ${(() => {
            const days = state.trendDays || 7;
            const scopedAll = getScopedRecords();
            const buckets = [];
            for (let i = days - 1; i >= 0; i--) {
              const dStr = getShamsiDateEn(-i);
              buckets.push({ date: dStr, lbl: toFaDigits(dStr.slice(5)), inQ: 0, outQ: 0, wQ: 0 });
            }
            const bMap = Object.fromEntries(buckets.map(b => [b.date, b]));
            for (const r of scopedAll) {
              if (!r) continue;
              const b = bMap[normDateEn(r.date)];
              if (!b) continue;
              if (r.op === 'in') b.inQ += Number(r.qty) || 0;
              else if (r.op === 'out') b.outQ += Number(r.qty) || 0;
              else if (r.op === 'waste') b.wQ += getRecordWasteEggs(r) / 180;
            }
            const maxVal = Math.max(1, ...buckets.map(b => Math.max(b.inQ, b.outQ, b.wQ)));
            const W = 620, H = 136, topP = 12, botP = 22, ch = H - topP - botP;
            const step = W / days;
            const bw = days === 7 ? 14 : 5;
            let barsSvg = '';
            buckets.forEach((b, idx) => {
              const cx = idx * step + step / 2;
              const hIn = (b.inQ / maxVal) * ch;
              const hOut = (b.outQ / maxVal) * ch;
              const hW = (b.wQ / maxVal) * ch;
              if (hIn > 0) barsSvg += `<rect x="${(cx - bw * 1.55).toFixed(1)}" y="${(topP + ch - hIn).toFixed(1)}" width="${bw}" height="${hIn.toFixed(1)}" rx="2.5" fill="#16a34a"/>`;
              if (hOut > 0) barsSvg += `<rect x="${(cx - bw * 0.45).toFixed(1)}" y="${(topP + ch - hOut).toFixed(1)}" width="${bw}" height="${hOut.toFixed(1)}" rx="2.5" fill="#dc2626"/>`;
              if (hW > 0) barsSvg += `<rect x="${(cx + bw * 0.65).toFixed(1)}" y="${(topP + ch - hW).toFixed(1)}" width="${bw}" height="${hW.toFixed(1)}" rx="2.5" fill="#d97706"/>`;
              if (days === 7 || idx % 5 === 0 || idx === days - 1) {
                barsSvg += `<text x="${cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="#475569" font-size="9.5" font-weight="700">${b.lbl}</text>`;
              }
            });
            return `
              <div class="pr-trend-card">
                <div class="pr-trend-head">
                  <span style="font-size:12px;font-weight:800;color:#0f172a;">روند ورود و خروج (${toFaDigits(days)} روزه)</span>
                  <span style="font-size:10px;color:#64748b;font-weight:700;">مقیاس نمودار: حداکثر ${fmtQty(maxVal)} کارتن</span>
                </div>
                <svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;max-width:620px;height:136px;margin:0 auto;">
                  <line x1="0" y1="${topP + ch}" x2="${W}" y2="${topP + ch}" stroke="#cbd5e1" stroke-width="1.2"/>
                  ${barsSvg}
                </svg>
                <div class="pr-trend-legend">
                  <span><i class="pr-trend-dot" style="background:#16a34a;"></i>ورود</span>
                  <span><i class="pr-trend-dot" style="background:#dc2626;"></i>خروج</span>
                  <span><i class="pr-trend-dot" style="background:#d97706;"></i>ضایعات</span>
                </div>
              </div>`;
          })()}

          ${(() => {
            const invMap = {};
            for (const r of recs) {
              const k = `${r.cargo || 'ساده'} (${r.weight ? fmtQty(r.weight) + ' ک' : 'نامشخص'})`;
              if (!invMap[k]) invMap[k] = { in: 0, out: 0, waste: 0, kg: 0 };
              const kg = calcRecordTotalKg(r);
              if (r.op === 'in') { invMap[k].in += Number(r.qty) || 0; invMap[k].kg += kg; }
              else if (r.op === 'out') { invMap[k].out += Number(r.qty) || 0; invMap[k].kg -= kg; }
              else if (r.op === 'waste') {
                const eggs = getRecordWasteEggs(r);
                if (r.deductStock !== false) { invMap[k].waste += eggs / 180; invMap[k].kg -= kg; }
              }
            }
            const invRows = Object.entries(invMap);
            if (!invRows.length) return '';
            return `
              <div class="pr-section">
                <h3 class="pr-sec-title">گردش انبار و تفکیک موجودی بر اساس نوع بار (${fmtNum(invRows.length)} ردیف)</h3>
                <table class="pr-table">
                  <thead>
                    <tr>
                      <th style="width:6%;text-align:center;">#</th>
                      <th style="width:30%;">نوع بار (وزن)</th>
                      <th style="width:15%;text-align:center;">ورود (کارتن)</th>
                      <th style="width:15%;text-align:center;">خروج (کارتن)</th>
                      <th style="width:14%;text-align:center;">ضایعات</th>
                      <th style="width:20%;text-align:center;">خالص / وزن کل (کیلو)</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${invRows.map(([k, v], idx) => `
                      <tr>
                        <td class="pr-num mono">${fmtNum(idx + 1)}</td>
                        <td><strong>${escapeHtml(k)}</strong></td>
                        <td class="pr-num mono" style="color:#15803d;font-weight:700;">${fmtQty(v.in)}</td>
                        <td class="pr-num mono" style="color:#b91c1c;font-weight:700;">${fmtQty(v.out)}</td>
                        <td class="pr-num mono" style="color:#b45309;font-weight:700;">${fmtQty(v.waste)}</td>
                        <td class="pr-num mono"><strong>${fmtQty(v.in - v.out - v.waste)}</strong> کارتن • ${fmtQty(v.kg)} ک</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>`;
          })()}

          <div class="pr-section">
            <h3 class="pr-sec-title">جدول گردش بارها و ثبت‌های بازه (${fmtNum(recs.length)} مورد)</h3>
            <table class="pr-table">
              <thead>
                <tr>
                  <th>تاریخ / ساعت</th><th>عملیات</th><th>مقدار (نوع)</th><th>وزن کل</th>
                  <th>راننده و پلاک</th><th>مرغداری / فروشنده</th><th>کارگر / کرایه</th>
                </tr>
              </thead>
              <tbody>
                ${recs.length ? recs.map(r => {
                  const pillCls = r.op === 'in' ? 'pr-pill-in' : r.op === 'out' ? 'pr-pill-out' : r.op === 'transfer' ? 'pr-pill-transfer' : r.op === 'move' ? 'pr-pill-move' : 'pr-pill-waste';
                  const pillTxt = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابه‌جایی' : 'ضایعات';
                  const kg = calcRecordTotalKg(r);
                  const qtyTxt = r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty);
                  return `<tr>
                    <td class="mono">${toFaDigits(r.date)}<br/>${toFaDigits(r.time || '')}</td>
                    <td><span class="pr-pill ${pillCls}">${pillTxt}</span></td>
                    <td class="mono"><strong>${qtyTxt}</strong> کارتن<br/>${escapeHtml(r.cargo || 'ساده')}</td>
                    <td class="mono">${kg > 0 ? fmtQty(kg) + ' ک' : '—'}</td>
                    <td>${escapeHtml(r.driver || '—')}<br/><span class="ltr" dir="ltr">${escapeHtml(formatPlateDisplay(r.plate || ''))}</span></td>
                    <td>${r.op === 'move' ? ('داخلی • ' + escapeHtml(formatVehicleDisplay(r))) : r.op === 'out' ? ((r.buyer ? 'خریدار: ' + escapeHtml(r.buyer) : '—') + (r.exitSlipNo ? '<br/>حواله: ' + escapeHtml(toFaDigits(r.exitSlipNo)) : '')) : (escapeHtml(r.farm || '—') + (r.seller ? '<br/>واسطه: ' + escapeHtml(r.seller) : ''))}</td>
                    <td class="mono">${r.op === 'waste' ? 'خسارت: ' + fmtNum(r.wasteLoss || 0) : `کارگر: ${fmtNum(r.workerCost || 0)}<br/>کرایه: ${fmtNum(r.freightCost || 0)}`}</td>
                  </tr>`;
                }).join('') : '<tr><td colspan="7" style="text-align:center;color:#6b7280;">ثبتی در این بازه وجود ندارد.</td></tr>'}
              </tbody>
            </table>
          </div>`;

        // خلاصه مالی بازه (واریزی‌ها و بدهی‌های دستی)
        if (rangePays.length || rangeMds.length) {
          html += `
            <div class="pr-section">
              <h3 class="pr-sec-title">گردش مالی بازه (واریزی‌ها و بدهی‌های دستی)</h3>
              <table class="pr-table">
                <thead><tr><th>تاریخ</th><th>نوع سند</th><th>طرف حساب</th><th>مبلغ (تومان)</th><th>توضیحات</th></tr></thead>
                <tbody>
                  ${rangePays.map(p => `<tr>
                    <td class="mono">${toFaDigits(p.date)}</td>
                    <td><span class="pr-pill pr-pill-in">واریزی (${escapeHtml(p.method || '')})</span></td>
                    <td>${p.target === 'driver' ? 'راننده: ' + escapeHtml(p.driver) : 'کارگران'}</td>
                    <td class="mono"><strong>${fmtNum(p.amount)}</strong></td>
                    <td>${escapeHtml(toFaDigits(p.notes || '—'))}</td>
                  </tr>`).join('')}
                  ${rangeMds.map(d => `<tr>
                    <td class="mono">${toFaDigits(d.date)}</td>
                    <td><span class="pr-pill pr-pill-out">بدهی دستی (${escapeHtml(d.category || '')})</span></td>
                    <td>${d.target === 'driver' ? 'راننده: ' + escapeHtml(d.driver) : 'کارگران'}</td>
                    <td class="mono"><strong>${fmtNum(d.amount)}</strong></td>
                    <td>${escapeHtml(toFaDigits(d.notes || '—'))}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>`;
        }

        // گالری مستندات تصویری ثبت‌ها و فیش‌های واریزی بازه
        if (includePhotos) {
          const photoCards = [];
          recs.forEach(r => {
            const pk = r.photoKeys || {};
            const imgs = [
              ['cargo', 'خود بار'],
              ['bill', r.op === 'waste' ? 'عکس ضایعات' : 'بارنامه'],
              ['weighbridge', 'باسکول'],
              ['exit', 'برگه خروج']
            ].filter(([slot]) => pk[slot] && state.photos[pk[slot]]);
            if (!imgs.length) return;
            const pillCls = r.op === 'in' ? 'pr-pill-in' : r.op === 'out' ? 'pr-pill-out' : r.op === 'transfer' ? 'pr-pill-transfer' : r.op === 'move' ? 'pr-pill-move' : 'pr-pill-waste';
            const pillTxt = r.op === 'in' ? `ورود ${fmtQty(r.qty)} کارتن` : r.op === 'out' ? `خروج ${fmtQty(r.qty)} کارتن` : r.op === 'transfer' ? `انتقال ${fmtQty(r.qty)} کارتن` : r.op === 'move' ? `جابه‌جایی ${formatVehicleDisplay(r)}` : `ضایعات ${fmtQty(getRecordWasteEggs(r)/180)} کارتن`;
            photoCards.push(`
              <div class="pr-photo-block">
                <div class="pr-photo-head">
                  <div><span class="pr-pill ${pillCls}">${pillTxt}</span> <strong>${escapeHtml(r.cargo || 'ساده')}</strong> ${r.driver ? '• راننده: ' + escapeHtml(r.driver) : ''} ${r.farm ? '• مرغداری: ' + escapeHtml(r.farm) : ''}</div>
                  <div class="mono" style="color:#4b5563;">${toFaDigits(r.date)} • ${toFaDigits(r.time || '')} ${r.plate ? '| ' + escapeHtml(formatPlateDisplay(r.plate)) : ''}</div>
                </div>
                <div class="pr-photo-grid">
                  ${imgs.map(([slot, cap]) => `
                    <div class="pr-photo-item">
                      <img src="${state.photos[pk[slot]]}" alt="${cap}" />
                      <div class="pr-photo-cap">${cap}</div>
                    </div>`).join('')}
                </div>
              </div>`);
          });

          rangePays.forEach(p => {
            if (!p.photoKey || !state.photos[p.photoKey]) return;
            photoCards.push(`
              <div class="pr-photo-block">
                <div class="pr-photo-head">
                  <div><span class="pr-pill pr-pill-in">فیش واریزی</span> <strong>${p.target === 'driver' ? 'راننده: ' + escapeHtml(p.driver) : 'کارگران'}</strong> • مبلغ: <strong class="mono">${fmtNum(p.amount)} تومان</strong></div>
                  <div class="mono" style="color:#4b5563;">${toFaDigits(p.date)} • ${toFaDigits(p.time || '')}</div>
                </div>
                <div class="pr-photo-grid">
                  <div class="pr-photo-item">
                    <img src="${state.photos[p.photoKey]}" alt="فیش واریزی" />
                    <div class="pr-photo-cap">فیش واریزی (${escapeHtml(p.method || '')})</div>
                  </div>
                </div>
              </div>`);
          });

          if (photoCards.length) {
            html += `
              <div class="pr-section">
                <h3 class="pr-sec-title">مستندات تصویری ثبت‌ها و فیش‌های بازه (${fmtNum(photoCards.length)} سند)</h3>
                ${photoCards.join('')}
              </div>`;
          }
        }

        root.innerHTML = html;
        triggerCleanPdfPrint('Report', 160);
      } catch (err) {
        console.error('printExecutivePDF error:', err);
        triggerCleanPdfPrint('Report', 0);
      }
    }

    function dataUrlToBlob(dataUrl, fallbackMime = 'image/png') {
      const parts = dataUrl.split(',');
      const mimeMatch = (parts[0] || '').match(/data:([^;]+);/i);
      const mime = (mimeMatch && mimeMatch[1]) ? mimeMatch[1] : fallbackMime;
      const bin = atob(parts[1]);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    }

    function downloadEodPng() {
      if (!state.eod.dataUrl) return showToast('تصویر گزارش آماده نیست');
      const fname = buildExportFileName('EOD-Report', 'png');
      const a = document.createElement('a');
      a.href = state.eod.dataUrl;
      a.download = fname;
      a.click();
      showToast('کارت تصویری گزارش ذخیره شد');
    }

    function copyEodText(silent = false) {
      const txt = document.getElementById('eod-text')?.value || '';
      if (!txt) return;
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (!silent) showToast('متن گزارش پایان روز کپی شد');
      } catch (e) {
        if (!silent) showToast('خطا در کپی متن');
      }
      document.body.removeChild(ta);
    }

    async function shareEodReport() {
      const txt = document.getElementById('eod-text')?.value || '';
      const fname = `report-eod-${(state.eod.dateEn || getShamsiDateEn(0)).replace(/\//g, '-')}.png`;
      try {
        const blob = state.eod.blob || (state.eod.dataUrl ? dataUrlToBlob(state.eod.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'گزارش پایان روز انبار CoopStock', text: txt });
            return;
          }
          // فال‌بک مرورگرهایی که فقط متن را در Web Share پشتیبانی می‌کنند
          downloadEodPng();
          await navigator.share({ title: 'گزارش پایان روز انبار CoopStock', text: txt });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      // پلن B کامل برای مسیر content:// یا مرورگرهای بدون Web Share
      downloadEodPng();
      copyEodText(true);
      showToast('عکس ذخیره و متن گزارش کپی شد؛ در پیام‌رسان ارسال کنید');
    }

    function downloadFile(content, name, mime) {
      const blob = new Blob([content], { type: mime });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    function exportCSV() {
      const header = ['تاریخ','ساعت','عملیات','تعداد کارتن','ماشین','نوع بار','وزن کارتن','وزن کل (کیلو)','راننده','پلاک','مرغداری','فروشنده/واسطه','هزینه کارگر','تسویه کارگر','کرایه','تسویه کرایه','توضیحات'];
      const rows = getFilteredReportRecords().map(r => [
        toFaDigits(r.date), toFaDigits(r.time), r.op==='in'?'ورود':r.op==='out'?'خروج':r.op==='transfer'?'انتقال':r.op==='move'?'جابه‌جایی':'ضایعات',
        fmtQty(r.qty), r.op==='waste'?'-':formatVehicleDisplay(r), r.cargo||'ساده', r.weight?fmtQty(r.weight):'',
        calcRecordTotalKg(r)>0?fmtQty(calcRecordTotalKg(r)):'', r.driver||'', toFaDigits(r.plate||''), r.farm||'', r.seller||'',
        fmtNum(r.workerCost||0), r.workerPaid?'تسویه':'بدهکار', fmtNum(r.freightCost||0), r.freightPaid?'تسویه':'بدهکار',
        (r.notes||'').replace(/[\r\n,]/g,' ')
      ]);
      const csv = '\uFEFF' + [header, ...rows].map(r => r.join(',')).join('\n');
      downloadFile(csv, buildExportFileName('Records', 'csv'), 'text/csv;charset=utf-8;');
      showToast('فایل اکسل دانلود شد');
    }
    function downloadSampleCSV() {
      const sample = '\uFEFFتاریخ,ساعت,عملیات,تعداد کارتن,ماشین,نوع بار,وزن کارتن,وزن کل (کیلو),راننده,پلاک,مرغداری,فروشنده/واسطه,هزینه کارگر,تسویه کارگر,کرایه,تسویه کرایه,توضیحات\n1405/09/01,09:30,ورود,300,خاور ایسوزو,ساده,11.5,3450,ابوالفضل سیستانی,۱۲ ع ۳۴۵ ایران ۶۶,مرغداری نطنزی,آقای کریمی,3000000,بدهکار,2500000,بدهکار,نمونه';
      downloadFile(sample, buildExportFileName('Sample', 'csv'), 'text/csv;charset=utf-8;');
    }
    function importCSVFile(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const lines = ev.target.result.split(/\r?\n/).filter(l => l.trim());
          let added = 0;
          for (let i = 1; i < lines.length; i++) {
            const c = lines[i].split(',');
            const qty = parseNum(c[3]);
            const opTxt = (c[2] || '').trim();
            const op = opTxt.includes('ضایعات') ? 'waste' : (opTxt.includes('جابه‌جایی') || opTxt.includes('جابجایی')) ? 'move' : opTxt.includes('خروج') ? 'out' : 'in';
            if (op !== 'move' && qty <= 0) continue;
            state.records.unshift({
              id: 'imp_' + Date.now() + '_' + i,
              date: normDateEn(c[0] || getShamsiDateEn(0)), time: toEnDigits(c[1] || '12:00'), op, qty,
              vehicleCat: (c[4]||'').includes('کامیون')?'truck':(c[4]||'').includes('خاور')?'khavar':'van',
              vehicleBrand: 'NISSAN', cargo: CARGO_TYPES.includes((c[5]||'').trim())?(c[5]||'').trim():'ساده',
              weight: parseNum(c[6]) || '', driver: (c[8]||'').trim(), plate: toFaDigits((c[9]||'').trim()),
              farm: (c[10]||'').trim(), seller: (c[11]||'').trim(),
              workerCost: parseNum(c[12]), workerPaid: (c[13]||'').includes('تسویه'),
              freightCost: parseNum(c[14]), freightPaid: (c[15]||'').includes('تسویه'), notes: (c[16]||'').trim()
            });
            added++;
          }
          await SafeDB.setKV('records', state.records);
          buildAutocompleteIndex(); renderDashboard();
          showToast(`${fmtNum(added)} رکورد از CSV وارد شد`);
        } catch (e) { showToast('خطا در خواندن CSV'); }
      };
      reader.readAsText(file);
      try { input.value = ''; } catch (e) {}
    }

    /* =========================================================================
       ۱۴. تنظیمات، بکاپ JSON و سازنده
       ========================================================================= */
    function renderSettings() {
      try {
        renderThemeGrids();
        updateSettingsAccPills();
        const s = state.settings;
        const imgCount = Object.keys(state.photos || {}).length + (s.creatorPhoto ? 1 : 0);
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; if (typeof syncAppSelectDisplay === 'function') syncAppSelectDisplay(id, val); };

        setTxt('db-cnt-recs', fmtNum(state.records.length));
        setTxt('db-cnt-photos', fmtNum(imgCount));
        setTxt('db-cnt-drivers', fmtNum(state.drivers.length));
        setTxt('db-cnt-pays', fmtNum(state.payments.length + state.manualDebts.length));
        setTxt('db-last-backup', s.lastBackupAt ? toFaDigits(new Date(s.lastBackupAt).toLocaleDateString('fa-IR')) : 'ثبت نشده');
        setTxt('db-changes-since', fmtNum(s.changesSinceBackup || 0));

        const badge = document.getElementById('db-backup-status-badge');
        if (badge) {
          const needBk = (s.changesSinceBackup || 0) >= (s.backupChangesThreshold || 15);
          badge.className = 'badge ' + (needBk ? 'badge-debt' : 'badge-ok');
          badge.textContent = needBk ? 'نیاز به بکاپ' : 'امن';
        }

        setVal('set-init-stock', fmtQty(s.initialStock || 0));
        setVal('set-currency', s.currency || 'auto');
        setVal('set-eggs-per-carton', String(s.eggsPerCarton || 180));
        setVal('set-plate-mode', s.plateMode || 'auto');
        applyMotionLevel(s.motionLevel || 'standard');
        if (typeof CoopGeoSmart !== 'undefined') CoopGeoSmart.updateStatusUI();
        const trCnt = document.getElementById('set-trash-cnt');
        if (trCnt) trCnt.textContent = fmtNum((state.trash || []).length);
        renderCloudSyncStatus();
        syncRoleUI();
        const asEl = document.getElementById('set-auto-sync');
        if (asEl) asEl.checked = Boolean(s.autoSync);
        if (typeof renderStorageHealth === 'function') renderStorageHealth();
        setVal('set-rate-van', fmtNum(s.rates?.van || 1500000));
        setVal('set-rate-khavar', fmtNum(s.rates?.khavar || 3000000));
        setVal('set-rate-truck', fmtNum(s.rates?.truck || 6000000));
        setVal('set-fifo-green', fmtNum(s.fifoGreenDays || 3));
        setVal('set-fifo-red', fmtNum(s.fifoRedDays || 7));
        setVal('set-low-stock', fmtNum(s.lowStockThreshold || 0));
        setVal('set-max-debt', fmtNum(s.maxDebtThreshold || 0));
        setVal('set-bk-days', fmtNum(s.backupDaysThreshold || 7));
        setVal('set-bk-changes', fmtNum(s.backupChangesThreshold || 15));
        const bkEn = document.getElementById('set-bk-enabled');
        if (bkEn) bkEn.checked = s.backupReminderEnabled !== false;
        const authEn = document.getElementById('set-auth-enabled');
        if (authEn) authEn.checked = !!s.authEnabled;
        setVal('set-auth-user', s.authUser || 'admin');
        setVal('set-auth-pass', s.authPass || '1234');
        const cfg = getCloudCfg();
        setVal('set-sb-url', cfg.url);
        setVal('set-sb-key', cfg.key);
        setVal('set-sb-admin', cfg.adminEmail);
        renderCloudAccountUI();
        if (cfg.enabled && isCloudAdmin()) renderAdminUsersList();
        renderSettingsBusinessAndWarehouses();
      } catch (err) { console.error('renderSettings error:', err); }
    }
    async function saveAuthCredentials() {
      const u = (document.getElementById('set-auth-user')?.value || '').trim();
      const p = toEnDigits((document.getElementById('set-auth-pass')?.value || '').trim());
      if (!u || !p) return showToast('نام کاربری و رمز عبور نمی‌تواند خالی باشد');
      state.settings.authUser = u;
      state.settings.authPass = p;
      await SafeDB.setKV('settings', state.settings);
      showToast('اطلاعات ورود ذخیره شد');
    }
    function openClearAllModal() {
      const m = document.getElementById('clear-all-modal');
      if (m) m.classList.remove('hidden');
    }
    async function confirmClearAllData() {
      state.records = [];
      state.payments = [];
      state.drivers = [];
      state.workers = [];
      state.buyers = [];
      state.manualDebts = [];
      state.cheques = [];
      state.fixedCosts = [];
      state.templates = [];
      state.containers = [];
      state.coldLogs = [];
      state.auditLogs = [];
      state.photos = {};
      state.settings.changesSinceBackup = 0;
      await Promise.all([
        SafeDB.setKV('records', []),
        SafeDB.setKV('payments', []),
        SafeDB.setKV('drivers', []),
        SafeDB.setKV('workers', []),
        SafeDB.setKV('buyers', []),
        SafeDB.setKV('manualDebts', []),
        SafeDB.setKV('cheques', []),
        SafeDB.setKV('fixedCosts', []),
        SafeDB.setKV('templates', []),
        SafeDB.setKV('containers', []),
        SafeDB.setKV('coldLogs', []),
        SafeDB.setKV('auditLogs', []),
        SafeDB.setKV('photos', {}),
        SafeDB.setKV('settings', state.settings)
      ]);
      buildAutocompleteIndex();
      closeModal('clear-all-modal');
      renderDashboard(); renderHistory(); renderReports(); renderSettings();
      showToast('تمام اطلاعات انبار پاک‌سازی شد');
    }
    async function saveSettingsForm() {
      state.settings.initialStock = parseNum(document.getElementById('set-init-stock').value);
      state.settings.rates = {
        van: parseNum(document.getElementById('set-rate-van').value) || 1500000,
        khavar: parseNum(document.getElementById('set-rate-khavar').value) || 3000000,
        truck: parseNum(document.getElementById('set-rate-truck').value) || 6000000
      };
      state.settings.fifoGreenDays = Math.max(1, parseNum(document.getElementById('set-fifo-green').value) || 3);
      state.settings.fifoRedDays = Math.max(state.settings.fifoGreenDays + 1, parseNum(document.getElementById('set-fifo-red').value) || 7);
      state.settings.lowStockThreshold = Math.max(0, parseNum(document.getElementById('set-low-stock')?.value));
      state.settings.maxDebtThreshold = Math.max(0, parseNum(document.getElementById('set-max-debt')?.value));
      state.settings.backupDaysThreshold = Math.max(1, parseNum(document.getElementById('set-bk-days').value) || 7);
      state.settings.backupChangesThreshold = Math.max(1, parseNum(document.getElementById('set-bk-changes').value) || 15);
      state.settings.backupReminderEnabled = document.getElementById('set-bk-enabled').checked;
      state.settings.authEnabled = document.getElementById('set-auth-enabled').checked;
      state.settings.currency = document.getElementById('set-currency')?.value || 'auto';
      state.settings.eggsPerCarton = Number(document.getElementById('set-eggs-per-carton')?.value) === 360 ? 360 : 180;
      state.settings.plateMode = document.getElementById('set-plate-mode')?.value || 'auto';
      syncPlateModeUI();
      await SafeDB.setKV('settings', state.settings);
      renderDashboard();
      showToast('تنظیمات ذخیره شد');
    }


    /* =========================================================================
       ۱۳.۷. ۵ قابلیت حرفه‌ای نسخه ۶.۷.۰ (رسید PNG، اشتراک بکاپ، نمودار، هشدارها، چک‌ها)
       ========================================================================= */
    function renderLastEntryQuickBar() {
      const bar = document.getElementById('dash-last-entry-bar');
      if (!bar) return;
      const id = state.lastSubmittedRecordId;
      const r = id ? (state.records || []).find(x => x.id === id) : null;
      if (!r) { bar.innerHTML = ''; bar.classList.add('hidden'); return; }
      const opLbl = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابجایی' : 'ضایعات';
      const party = r.buyer || r.farm || r.driver || formatVehicleDisplay(r);
      bar.innerHTML = `
        <div class="card" style="padding:10px 12px;border-color:color-mix(in srgb, var(--in) 45%, transparent);background:linear-gradient(145deg, color-mix(in srgb, var(--in) 12%, transparent), var(--surface));display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:0.75rem;font-weight:800;color:var(--in);">✓ ثبت شد: ${opLbl} ${fmtQty(r.qty || 0)} کارتن${party ? ' • ' + escapeHtml(party) : ''}</span>
            <button type="button" class="btn btn-xs btn-secondary" style="padding:2px 8px;" onclick="dismissLastEntryQuickBar()" aria-label="بستن">×</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${r.op !== 'waste' ? `<button type="button" class="btn btn-xs btn-primary" onclick="openRecordReceiptModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> رسید امضادار</button>` : ''}
            <button type="button" class="btn btn-xs btn-in" onclick="openRecordShareModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال کارت بار</button>
            <button type="button" class="btn btn-xs btn-secondary" onclick="openQrLabelModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-qr"/></svg> لیبل QR</button>
            <button type="button" class="btn btn-xs btn-secondary" onclick="duplicateRecordToEntry('${r.id}')"><svg class="ic ic-sm"><use href="#ic-copy"/></svg> تکرار بار</button>
          </div>
        </div>`;
      bar.classList.remove('hidden');
    }
    function dismissLastEntryQuickBar() {
      state.lastSubmittedRecordId = '';
      renderLastEntryQuickBar();
    }

    function renderSmartAlerts(s) {
      renderLastEntryQuickBar();
      const box = document.getElementById('dash-smart-alerts');
      if (!box) return;
      const alerts = [];
      const fifoData = (typeof calcFIFO === 'function') ? calcFIFO() : { activeLots: [], oldest: null };
      const fifoRedMax = Number(state.settings.fifoRedDays) || 7;
      const agedLots = (fifoData.activeLots || []).filter(l => (Number(l.ageDays) || 0) >= fifoRedMax);
      if (agedLots.length > 0) {
        const agedCartons = agedLots.reduce((acc, l) => acc + (Number(l.rem) || 0), 0);
        const maxAge = Math.max(...agedLots.map(l => Number(l.ageDays) || 0));
        const unitCtnFifo = t('کارتن', 'cartons', 'koli');
        alerts.push({
          cls: '',
          msg: t(
            `هشدار ماندگاری بار (ریسک افت کیفیت FIFO): ${fmtNum(agedLots.length)} پارت (${fmtQty(agedCartons)} ${unitCtnFifo}) بیش از ${fmtNum(fifoRedMax)} روز در انبار مانده‌اند (قدیمی‌ترین: ${fmtNum(maxAge)} روزه)!`,
            `FIFO Aging Alert (Quality Risk): ${fmtNum(agedLots.length)} batch(es) (${fmtQty(agedCartons)} ${unitCtnFifo}) exceeded ${fmtNum(fifoRedMax)} days in stock (oldest: ${fmtNum(maxAge)}d)!`,
            `FIFO Bekleme Uyarısı (Kalite Riski): ${fmtNum(agedLots.length)} parti (${fmtQty(agedCartons)} ${unitCtnFifo}) ${fmtNum(fifoRedMax)} günü aştı (en eski: ${fmtNum(maxAge)} gün)!`
          ),
          act: "openFifoModal()",
          actTxt: t('بررسی صف FIFO', 'Inspect FIFO Queue', 'FIFO Sırasını Gör')
        });
      }
      const lowTh = Number(state.settings.lowStockThreshold) || 0;
      const debtTh = Number(state.settings.maxDebtThreshold) || 0;
      const unitCtn = t('کارتن', 'cartons', 'koli');
      const curUnit = t('تومان', 'USD', 'TRY');
      if (lowTh > 0 && s.stock <= lowTh) {
        alerts.push({
          cls: '',
          msg: t(
            `هشدار کمبود موجودی: موجودی انبار (${fmtQty(s.stock)} ${unitCtn}) کمتر از حد مجاز (${fmtNum(lowTh)}) است!`,
            `Low stock alert: Warehouse stock (${fmtQty(s.stock)} ${unitCtn}) is below the threshold (${fmtNum(lowTh)})!`,
            `Düşük stok uyarısı: Depo stoğu (${fmtQty(s.stock)} ${unitCtn}) limitin (${fmtNum(lowTh)}) altında!`
          ),
          act: "goQuickEntry('in')",
          actTxt: t('ثبت ورود', 'Log Stock In', 'Giriş Kaydet')
        });
      }
      if (debtTh > 0 && s.debtTotal >= debtTh) {
        alerts.push({
          cls: 'smart-alert-warn',
          msg: t(
            `هشدار سقف بدهی: جمع بدهی (${fmtNum(s.debtTotal)} ${curUnit}) از سقف تعیین‌شده عبور کرده است.`,
            `Debt limit alert: Total balance (${fmtNum(s.debtTotal)} ${curUnit}) exceeded the set limit.`,
            `Borç limiti uyarısı: Toplam bakiye (${fmtNum(s.debtTotal)} ${curUnit}) belirlenen limiti aştı.`
          ),
          act: "openPaymentModal()",
          actTxt: t('ثبت واریزی', 'Record Payment', 'Ödeme Kaydet')
        });
      }
      const todayStr = getShamsiDateEn(0);
      const todayJdn = dateStrToJdn(todayStr);
      const dueSoon = (state.cheques || []).filter(c => c && !c.cleared && dateStrToJdn(c.dueDate) > 0 && (dateStrToJdn(c.dueDate) - todayJdn) <= 3);
      if (dueSoon.length) {
        const overdue = dueSoon.filter(c => dateStrToJdn(c.dueDate) < todayJdn).length;
        alerts.push({
          cls: overdue > 0 ? '' : 'smart-alert-warn',
          msg: t(
            `یادآور چک/سررسید: ${fmtNum(dueSoon.length)} مورد در ۳ روز آینده یا سررسید گذشته دارید.`,
            `Cheque/due reminder: ${fmtNum(dueSoon.length)} item(s) due within 3 days or overdue.`,
            `Çek/vade hatırlatıcı: Önümüzdeki 3 gün içinde veya vadesi geçmiş ${fmtNum(dueSoon.length)} kayıt var.`
          ),
          act: "switchTab('reports'); setReportSubTab('finance');",
          actTxt: t('مشاهده چک‌ها', 'View Cheques', 'Çekleri Gör')
        });
      }
      const scoped = getScopedRecords();
      const unpaidToday = scoped.filter(r => r && r.date === todayStr && r.op !== 'waste' && ((!r.workerPaid && (Number(r.workerCost) || 0) > 0) || (!r.freightPaid && (Number(r.freightCost) || 0) > 0)));
      if (unpaidToday.length) {
        alerts.push({
          cls: 'smart-alert-warn',
          msg: t(
            `کارهای روزانه: ${fmtNum(unpaidToday.length)} سرویس امروز هنوز تسویه نشده است.`,
            `Today's tasks: ${fmtNum(unpaidToday.length)} trip(s) today are still unpaid.`,
            `Bugünkü işler: Bugünkü ${fmtNum(unpaidToday.length)} sefer henüz ödenmedi.`
          ),
          act: "switchTab('history'); setHistoryPayFilter('debt');",
          actTxt: t('مشاهده بدهی‌ها', 'View Balances', 'Bakiyeleri Gör')
        });
      }
      const openContainers = (state.containers || []).filter(c => c && !c.returned);
      if (openContainers.length) {
        alerts.push({
          cls: 'smart-alert-warn',
          msg: t(
            `امانی و پالت: ${fmtNum(openContainers.length)} مورد امانی هنوز برگشت داده نشده است.`,
            `Returnables & pallets: ${fmtNum(openContainers.length)} item(s) not yet returned.`,
            `İade/palet: Henüz iade edilmemiş ${fmtNum(openContainers.length)} kayıt var.`
          ),
          act: "openContainersModal()",
          actTxt: t('امانی و پالت', 'Pallets & Returns', 'Palet ve İade')
        });
      }
      if (!alerts.length) { box.innerHTML = ''; box.classList.add('hidden'); return; }
      box.innerHTML = alerts.map(a => `
        <div class="smart-alert-box ${a.cls}">
          <span style="flex:1;min-width:160px;">${a.msg}</span>
          <button type="button" class="btn btn-xs btn-secondary" onclick="${a.act}">${a.actTxt}</button>
        </div>`).join('');
      box.classList.remove('hidden');
    }

    function setTrendDays(days) {
      state.trendDays = days;
      document.getElementById('trd-7')?.classList.toggle('btn-primary', days === 7);
      document.getElementById('trd-7')?.classList.toggle('btn-secondary', days !== 7);
      document.getElementById('trd-30')?.classList.toggle('btn-primary', days === 30);
      document.getElementById('trd-30')?.classList.toggle('btn-secondary', days !== 30);
      renderTrendChart();
    }
    function renderTrendChart() {
      const box = document.getElementById('report-trend-chart');
      if (!box) return;
      const days = state.trendDays || 7;
      const scoped = getScopedRecords();
      const buckets = [];
      for (let i = days - 1; i >= 0; i--) {
        const dStr = getShamsiDateEn(-i);
        buckets.push({ date: dStr, lbl: toFaDigits(dStr.slice(5)), inQ: 0, outQ: 0, wQ: 0 });
      }
      const bMap = Object.fromEntries(buckets.map(b => [b.date, b]));
      for (const r of scoped) {
        if (!r) continue;
        const b = bMap[normDateEn(r.date)];
        if (!b) continue;
        if (r.op === 'in') b.inQ += Number(r.qty) || 0;
        else if (r.op === 'out') b.outQ += Number(r.qty) || 0;
        else if (r.op === 'waste') b.wQ += getRecordWasteEggs(r) / 180;
      }
      const maxVal = Math.max(1, ...buckets.map(b => Math.max(b.inQ, b.outQ, b.wQ)));
      const W = Math.max(320, days * (days === 7 ? 46 : 20));
      const H = 148, topP = 12, botP = 24, ch = H - topP - botP;
      const step = W / days;
      const bw = days === 7 ? 9 : 4.5;
      let bars = '';
      buckets.forEach((b, idx) => {
        const cx = idx * step + step / 2;
        const hIn = (b.inQ / maxVal) * ch;
        const hOut = (b.outQ / maxVal) * ch;
        const hW = (b.wQ / maxVal) * ch;
        if (hIn > 0) bars += `<rect x="${cx - bw * 1.5}" y="${topP + ch - hIn}" width="${bw}" height="${hIn}" rx="2" fill="var(--in)"/>`;
        if (hOut > 0) bars += `<rect x="${cx - bw * 0.4}" y="${topP + ch - hOut}" width="${bw}" height="${hOut}" rx="2" fill="var(--out)"/>`;
        if (hW > 0) bars += `<rect x="${cx + bw * 0.7}" y="${topP + ch - hW}" width="${bw}" height="${hW}" rx="2" fill="var(--waste)"/>`;
        if (days === 7 || idx % 5 === 0 || idx === days - 1) {
          bars += `<text x="${cx}" y="${H - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-weight="700">${b.lbl}</text>`;
        }
      });
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin:0 auto;">
        <line x1="0" y1="${topP + ch}" x2="${W}" y2="${topP + ch}" stroke="var(--border)" stroke-width="1"/>
        ${bars}
      </svg>`;
    }

    function setChequeFilter(f) {
      state.chequeFilter = f;
      ['pending','cleared','all'].forEach(k => {
        const el = document.getElementById('chf-' + k);
        if (el) el.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderChequesList();
    }
    function openChequeModal(editId = '') {
      const c = editId ? state.cheques.find(x => x.id === editId) : null;
      state.chequeModal = { id: c ? c.id : '', type: c ? (c.type || 'in') : 'in' };
      document.getElementById('ch-modal-title').innerHTML = `<svg class="ic"><use href="#ic-calendar"/></svg> ${c ? 'ویرایش چک / سررسید' : 'ثبت چک / سررسید'}`;
      document.getElementById('ch-party').value = c ? (c.party || '') : '';
      document.getElementById('ch-amount').value = c ? fmtNum(c.amount || 0) : '';
      document.getElementById('ch-due').value = toFaDigits(c ? c.dueDate : getShamsiDateEn(7));
      document.getElementById('ch-sayyad').value = c ? toFaDigits(c.sayyad || '') : '';
      document.getElementById('ch-notes').value = c ? (c.notes || '') : '';
      setChequeType(state.chequeModal.type);
      document.getElementById('cheque-modal').classList.remove('hidden');
    }
    function setChequeType(t) {
      state.chequeModal.type = t;
      document.getElementById('ch-t-in')?.classList.toggle('active', t === 'in');
      document.getElementById('ch-t-out')?.classList.toggle('active', t === 'out');
    }
    async function saveCheque(ev) {
      ev.preventDefault();
      const amount = parseNum(document.getElementById('ch-amount').value);
      if (amount <= 0) return showToast('مبلغ چک را معتبر وارد کنید');
      const id = state.chequeModal.id || ('chq_' + Date.now());
      const prev = state.cheques.find(x => x.id === id);
      const obj = {
        id, type: state.chequeModal.type,
        party: document.getElementById('ch-party').value.trim(),
        amount, dueDate: normDateEn(document.getElementById('ch-due').value),
        sayyad: toEnDigits(document.getElementById('ch-sayyad').value.trim()),
        notes: document.getElementById('ch-notes').value.trim(),
        cleared: prev ? !!prev.cleared : false
      };
      const idx = state.cheques.findIndex(x => x.id === id);
      if (idx >= 0) state.cheques[idx] = obj; else state.cheques.unshift(obj);
      bumpChangeCounter();
      await SafeDB.setKV('cheques', state.cheques);
      closeModal('cheque-modal');
      renderDashboard(); renderChequesList();
      showToast('چک / سررسید ذخیره شد');
    }
    async function toggleChequeCleared(id) {
      const c = state.cheques.find(x => x.id === id);
      if (!c) return;
      c.cleared = !c.cleared;
      bumpChangeCounter();
      await SafeDB.setKV('cheques', state.cheques);
      renderDashboard(); renderChequesList();
      showToast(c.cleared ? 'چک پاس شد' : 'وضعیت به در جریان برگشت');
    }
    async function deleteCheque(id) {
      const target = state.cheques.find(x => x.id === id);
      if (target) await moveToTrash('cheque', target, `چک ${fmtNum(target.amount)} (${target.party || ''})`);
      state.cheques = state.cheques.filter(x => x.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('cheques', state.cheques);
      renderDashboard(); renderChequesList();
      showToast('چک به سطل زباله منتقل شد');
    }
    function renderChequesList() {
      const box = document.getElementById('report-cheques-list');
      if (!box) return;
      const f = state.chequeFilter || 'pending';
      const todayJdn = dateStrToJdn(getShamsiDateEn(0));
      const list = (state.cheques || []).filter(c => f === 'all' || (f === 'cleared' ? c.cleared : !c.cleared))
        .sort((a, b) => dateStrToJdn(a.dueDate) - dateStrToJdn(b.dueDate));
      if (!list.length) {
        box.innerHTML = '<div style="font-size:0.7188rem;color:var(--text-muted);text-align:center;">چک یا سررسیدی در این بخش ثبت نشده است.</div>';
        return;
      }
      box.innerHTML = list.map(c => {
        const diff = dateStrToJdn(c.dueDate) - todayJdn;
        const dueLbl = c.cleared ? 'پاس شده' : diff < 0 ? `${fmtNum(Math.abs(diff))} روز گذشته!` : diff === 0 ? 'سررسید امروز!' : `${fmtNum(diff)} روز مانده`;
        const dueCls = c.cleared ? 'badge-ok' : diff <= 3 ? 'badge-debt' : 'badge-waste';
        return `<div class="tx-card tx-acc ${c.type==='in'?'tx-in':'tx-out'}">
          <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
            <div class="tx-acc-main">
              <span class="badge ${c.type==='in'?'badge-in':'badge-out'} mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${fmtNum(c.amount)} ت</span>
              <strong class="truncate" style="font-size:0.7812rem;">${escapeHtml(c.party)}</strong>
              <span class="tx-acc-sub ltr mono truncate">${toFaDigits(c.dueDate)}</span>
            </div>
            <div class="tx-acc-actions">
              <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); shareQuickEntityCard('cheque','${c.id}')" title="ارسال مشخصات چک" aria-label="ارسال">
                <svg class="ic ic-sm"><use href="#ic-share"/></svg>
              </button>
              <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openChequeModal('${c.id}')" title="مشاهده و ویرایش" aria-label="مشاهده">
                <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
              </button>
              <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
            </div>
          </div>
          <div class="tx-acc-body">
            <div class="tx-info-grid">
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('نوع چک', 'Type', 'Çek Türü')}</span>
                <span class="tx-info-val">${c.type === 'in' ? t('دریافتی (طلب)', 'Incoming', 'Alınan') : t('پرداختی (بدهی)', 'Outgoing', 'Verilen')}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('تاریخ سررسید', 'Due Date', 'Vade Tarihi')}</span>
                <span class="tx-info-val ltr mono">${formatDateForUI(c.dueDate)}</span>
              </div>
              ${c.sayyad ? `<div class="tx-info-cell full">
                <span class="tx-info-lbl">${t('شناسه صیادی', 'Reference ID', 'Referans No')}</span>
                <span class="tx-info-val ltr mono">${toFaDigits(c.sayyad)}</span>
              </div>` : ''}
            </div>
            <div class="tx-fin-bar">
              <div class="tx-fin-row">
                <span style="color:var(--text-muted);font-weight:700;">${t('مبلغ چک', 'Amount', 'Tutar')}</span>
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong class="mono" style="color:${c.type === 'in' ? 'var(--in)' : 'var(--out)'};">${fmtMoney(c.amount)}</strong>
                  <span class="badge ${dueCls}" style="font-size:0.625rem;">${dueLbl}</span>
                </div>
              </div>
            </div>
            ${c.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(c.notes))}</div>` : ''}
            <div class="tx-actions-bar">
              <button type="button" class="btn btn-xs ${c.cleared?'btn-secondary':'btn-in'}" onclick="toggleChequeCleared('${c.id}')">${c.cleared?'برگشت به در جریان':'تأیید پاس شدن'}</button>
              <button type="button" class="btn btn-xs btn-secondary" onclick="openChequeModal('${c.id}')">ویرایش</button>
              <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteCheque('${c.id}')">حذف</button>
            </div>
          </div>
        </div>`;
      }).join('');
    }

    async function shareBackupJSON() {
      state.settings.lastBackupAt = Date.now();
      state.settings.changesSinceBackup = 0;
      SafeDB.setKV('settings', state.settings);
      const payload = {
        version: APP_VERSION, exportedAt: new Date().toISOString(),
        settings: state.settings, businessProfile: state.businessProfile, warehouses: state.warehouses,
        records: state.records, payments: state.payments,
        drivers: state.drivers, workers: state.workers, buyers: state.buyers, buyerReceipts: state.buyerReceipts, manualDebts: state.manualDebts, cheques: state.cheques, fixedCosts: state.fixedCosts, trash: state.trash, templates: state.templates, containers: state.containers, coldLogs: state.coldLogs, auditLogs: state.auditLogs, photos: state.photos
      };
      const fname = buildExportFileName('Backup', 'json');
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      try {
        if (navigator.share) {
          const file = new File([blob], fname, { type: 'application/json' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'بکاپ کامل CoopStock', text: `فایل پشتیبان کامل CoopStock (${toFaDigits(getShamsiDateEn(0))})` });
            renderBackupBanner(); renderSettings();
            return;
          }
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      downloadFile(jsonStr, fname, 'application/json');
      renderBackupBanner(); renderSettings();
      showToast('بکاپ دانلود شد (مرورگر از ارسال مستقیم فایل پشتیبانی نکرد)');
    }

    function syncReceiptSigDots() {
      document.getElementById('sig-dot-keeper')?.classList.toggle('signed', !!state.receiptCard.keeperSig);
      document.getElementById('sig-dot-receiver')?.classList.toggle('signed', !!state.receiptCard.receiverSig);
    }

    function buildFormalReceiptText(r) {
      const wh = getWhById(r.warehouseId);
      const bizWhPhrase = getBusinessAndWarehousePhrase(wh);
      const drvName = (r.driver || '').trim() || '........................';
      const veh = formatVehicleDisplay(r) || 'خودرو';
      const plate = r.plate ? formatPlateDisplay(r.plate) : 'ثبت نشده';
      const phone = r.driverPhone ? toFaDigits(r.driverPhone) : 'ثبت نشده';
      const dateFa = toFaDigits(r.date || getShamsiDateEn(0));
      const timeFa = toFaDigits(r.time || getNowTimeEn());
      const qtyFa = fmtQty(r.op === 'waste' ? getRecordWasteEggs(r) / 180 : (r.qty || 0));
      const cargoFa = r.cargo || 'ساده';
      const totalKg = calcRecordTotalKg(r);
      const kgPart = totalKg > 0 ? ` (به وزن کل ${fmtQty(totalKg)} کیلوگرم)` : '';

      if (r.op === 'in') {
        const farmPart = r.farm ? ` از مبدأ مرغداری ${r.farm}` : '';
        return `اینجانب ${drvName} با خودرو ${veh} به شماره پلاک ${plate} و شماره همراه ${phone}، در تاریخ ${dateFa} ساعت ${timeFa}، تعداد ${qtyFa} کارتن تخم‌مرغ (${cargoFa})${kgPart}${farmPart} را سالم و کامل به ${bizWhPhrase} تحویل دادم.`;
      }
      if (r.op === 'out') {
        const buyerPart = r.buyer ? ` جهت تحویل به ${r.buyer}` : '';
        const lotsPart = (Array.isArray(r.refLots) && r.refLots.length > 1)
          ? ` (تجمیع ${toFaDigits(String(r.refLots.length))} پارت ورودی: ${r.refLots.map(l => `${l.farm || l.seller || 'ورودی'} ${fmtQty(l.qty)} کارتن`).join('، ')})`
          : '';
        return `اینجانب ${drvName} با خودرو ${veh} به شماره پلاک ${plate} و شماره همراه ${phone}، در تاریخ ${dateFa} ساعت ${timeFa}، تعداد ${qtyFa} کارتن تخم‌مرغ (${cargoFa})${kgPart}${lotsPart} را سالم و کامل از ${bizWhPhrase}${buyerPart} دریافت و تحویل گرفتم.`;
      }
      if (r.op === 'transfer') {
        const fromWh = getBusinessAndWarehousePhrase(r.fromWarehouseId || wh);
        const toWh = getWarehouseFullTitle(r.toWarehouseId);
        return `اینجانب ${drvName} با خودرو ${veh} به شماره پلاک ${plate} و شماره همراه ${phone}، در تاریخ ${dateFa} ساعت ${timeFa}، تعداد ${qtyFa} کارتن تخم‌مرغ (${cargoFa})${kgPart} را جهت انتقال از ${fromWh} به ${toWh} سالم تحویل گرفتم.`;
      }
      if (r.op === 'move') {
        const qtyPart = (Number(r.qty) || 0) > 0 ? `به تعداد ${qtyFa} کارتن تخم‌مرغ (${cargoFa})${kgPart} ` : '';
        const drvPart = (r.driver || '').trim() ? `توسط ${drvName} (${veh}${r.plate ? ' - پلاک ' + plate : ''}) ` : `(مقیاس ${veh}) `;
        return `در تاریخ ${dateFa} ساعت ${timeFa}، عملیات جابجایی داخلی ${qtyPart}${drvPart}در ${bizWhPhrase} با تأیید انباردار و طرف مقابل انجام و تحویل شد.`;
      }
      return `در تاریخ ${dateFa} ساعت ${timeFa}، تعداد ${qtyFa} کارتن تخم‌مرغ (${cargoFa}) در ${bizWhPhrase} ثبت و صورت‌جلسه گردید.`;
    }

    function wrapReceiptTextLines(ctx, text, maxWidth) {
      const paragraphs = String(text || '').split('\n');
      const lines = [];
      for (const p of paragraphs) {
        const words = p.trim().split(/\s+/).filter(Boolean);
        if (!words.length) { lines.push(''); continue; }
        let line = words[0];
        for (let i = 1; i < words.length; i++) {
          const test = line + ' ' + words[i];
          if (ctx.measureText(test).width > maxWidth) {
            lines.push(line);
            line = words[i];
          } else {
            line = test;
          }
        }
        lines.push(line);
      }
      return lines;
    }

    function syncReceiptPhotoUI() {
      const hasPhoto = !!state.receiptCard.photo;
      const delBtn = document.getElementById('rcp-photo-del-btn');
      if (delBtn) delBtn.classList.toggle('hidden', !hasPhoto);
      const st = document.getElementById('rcp-photo-status');
      if (st) st.textContent = hasPhoto
        ? 'عکس جلوی ماشین و راننده آماده نمایش با کیفیت بالا در پایین رسید است.'
        : 'یک عکس جداگانه از جلوی ماشین (پلاک) و راننده بگیرید تا در پایین رسید ثبت شود.';
    }

    async function handleReceiptPhotoUpload(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: 'برش عکس جلوی ماشین و راننده (رسید)', defaultAspect: '4:3', maxDim: 1600, quality: 0.92,
          onConfirm: async (dataUrl) => {
            state.receiptCard.photo = dataUrl;
            const r = state.records.find(x => x.id === state.receiptCard.recordId);
            if (r) {
              const pk = `${r.id}_receipt`;
              state.photos[pk] = dataUrl;
              r.receiptPhotoKey = pk;
              await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('photos', state.photos)]);
            }
            const cb = document.getElementById('rcp-include-photo');
            if (cb) cb.checked = true;
            syncReceiptPhotoUI();
            await renderReceiptCanvas();
            showToast('عکس جلوی ماشین و راننده به پایین رسید اضافه شد');
          }
        });
      } catch (e) { showToast('خطا در بارگذاری عکس'); }
      try { input.value = ''; } catch (e) {}
    }

    async function clearReceiptPhoto() {
      state.receiptCard.photo = '';
      const r = state.records.find(x => x.id === state.receiptCard.recordId);
      if (r && r.receiptPhotoKey) {
        delete state.photos[r.receiptPhotoKey];
        r.receiptPhotoKey = '';
        await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('photos', state.photos)]);
      }
      syncReceiptPhotoUI();
      await renderReceiptCanvas();
    }

    function resetReceiptFormalText() {
      const r = state.records.find(x => x.id === state.receiptCard.recordId);
      if (!r) return;
      const el = document.getElementById('rcp-formal-text');
      if (el) el.value = buildFormalReceiptText(r);
      renderReceiptCanvas();
    }

    function scheduleReceiptCanvasRedraw() {
      clearTimeout(state.receiptCard.redrawTimer);
      state.receiptCard.redrawTimer = setTimeout(() => renderReceiptCanvas(), 260);
    }

    function sendReceiptToDriverWhatsApp() {
      const r = state.records.find(x => x.id === state.receiptCard.recordId);
      if (!r) return;
      const drvPhone = r.driver ? getDriverPhone(r.driver, r.driverPhone || '') : (r.driverPhone || '');
      const rawPhone = toEnDigits(drvPhone).replace(/[^\d]/g, '');
      if (!rawPhone) return showToast('شماره موبایل راننده ثبت نشده است');
      let waPhone = rawPhone;
      if (waPhone.startsWith('0') && waPhone.length === 11) waPhone = '98' + waPhone.slice(1);
      const txt = document.getElementById('rcp-text')?.value || '';
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
    }

    async function openRecordReceiptModal(id) {
      const r = state.records.find(x => x.id === id);
      if (!r) return;
      state.receiptCard.recordId = id;
      state.receiptCard.keeperSig = r.keeperSig || state.settings.keeperSignature || '';
      state.receiptCard.receiverSig = r.receiverSig || '';
      const existingPhoto = (r.receiptPhotoKey && state.photos[r.receiptPhotoKey]) || '';
      state.receiptCard.photo = existingPhoto;
      state.receiptCard.filename = buildExportFileName('Receipt', 'png');

      const formalEl = document.getElementById('rcp-formal-text');
      if (formalEl) formalEl.value = r.receiptFormalText || buildFormalReceiptText(r);

      const waBtn = document.getElementById('rcp-wa-driver-btn');
      const waLbl = document.getElementById('rcp-wa-driver-lbl');
      if (waBtn) {
        const drvPhone = r.driver ? getDriverPhone(r.driver, r.driverPhone || '') : (r.driverPhone || '');
        const hasPhone = !!toEnDigits(drvPhone).replace(/[^\d]/g, '');
        waBtn.classList.toggle('hidden', !hasPhone);
        if (hasPhone && waLbl) waLbl.textContent = `ارسال مستقیم واتساپ به ${r.driver || 'راننده'} (${toFaDigits(drvPhone)})`;
      }

      syncReceiptSigDots();
      syncReceiptPhotoUI();
      document.getElementById('receipt-modal').classList.remove('hidden');
      await renderReceiptCanvas();
    }

    async function renderReceiptCanvas() {
      const r = state.records.find(x => x.id === state.receiptCard.recordId);
      if (!r) return;
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getWhById(r.warehouseId);
      const opTitle = r.op === 'in' ? 'رسید رسمی ورود و تحویل بار به انبار'
        : r.op === 'out' ? 'رسید رسمی خروج و تحویل بار به راننده'
        : r.op === 'transfer' ? 'رسید رسمی انتقال بار بین انبارها'
        : r.op === 'move' ? 'رسید رسمی جابجایی داخلی انبار'
        : 'صورت‌جلسه ضایعات انبار';

      const formalEl = document.getElementById('rcp-formal-text');
      const formalText = (formalEl?.value || '').trim() || buildFormalReceiptText(r);
      r.receiptFormalText = formalText;

      const qtyTxt = `${fmtQty(r.op === 'waste' ? getRecordWasteEggs(r) / 180 : (r.qty || 0))} کارتن (${r.cargo || 'ساده'})`;
      const totalKg = calcRecordTotalKg(r);
      const rows = [
        ['تاریخ و ساعت', `${toFaDigits(r.date)} — ساعت ${toFaDigits(r.time || '')}`],
        ['مقدار و نوع بار', qtyTxt + (totalKg > 0 ? `  |  وزن کل: ${fmtQty(totalKg)} کیلو` : '')]
      ];
      if (r.op === 'transfer') rows.push(['مسیر انتقال', `از ${getWhById(r.fromWarehouseId).name} به ${getWhById(r.toWarehouseId).name}`]);
      const rcpDrvPhone = r.driver ? getDriverPhone(r.driver, r.driverPhone || '') : (r.driverPhone || '');
      if (r.driver || rcpDrvPhone) rows.push(['راننده / تماس', [r.driver, rcpDrvPhone ? toFaDigits(rcpDrvPhone) : ''].filter(Boolean).join('  •  ')]);
      if (r.plate || r.op !== 'waste') rows.push(['خودرو و پلاک', [formatVehicleDisplay(r), r.plate ? formatPlateDisplay(r.plate) : ''].filter(Boolean).join('  |  ')]);
      if (r.buyer) rows.push(['خریدار / مقصد', r.buyer + (r.exitSlipNo ? ' (حواله ' + toFaDigits(r.exitSlipNo) + ')' : '')]);
      if (r.farm) rows.push(['مرغداری / مبدأ', r.farm + (r.seller ? ' • ' + r.seller : '')]);
      if (r.notes) rows.push(['توضیحات', toFaDigits(r.notes)]);

      const txtLines = [
        `📄 ${opTitle}`,
        `🏢 ${getBusinessFullTitle()} — ${getWarehouseFullTitle(wh)}`,
        '────────────────────',
        formalText,
        '────────────────────',
        ...rows.map(([k, v]) => `• ${k}: ${v}`),
        `✅ وضعیت امضا: انباردار (${state.receiptCard.keeperSig ? 'امضا شده' : 'بدون امضا'}) | راننده (${state.receiptCard.receiverSig ? 'امضا شده' : 'بدون امضا'})`
      ];
      const rcpTextEl = document.getElementById('rcp-text');
      if (rcpTextEl) rcpTextEl.value = txtLines.join('\n');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border').trim() || '#293548',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399'
      };
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 44, innerW = W - pad * 2;
      const includePhoto = document.getElementById('rcp-include-photo')?.checked !== false && !!state.receiptCard.photo;

      const [avImg, kSigImg, rSigImg, attImg] = await Promise.all([
        loadCanvasImage(bp.logo || ''),
        loadCanvasImage(state.receiptCard.keeperSig || ''),
        loadCanvasImage(state.receiptCard.receiverSig || ''),
        includePhoto ? loadCanvasImage(state.receiptCard.photo) : Promise.resolve(null)
      ]);

      // اندازه‌گیری خطوط متن رسمی
      const measureCanvas = document.createElement('canvas');
      const mCtx = measureCanvas.getContext('2d');
      mCtx.font = `700 22px ${fontBase}`;
      const formalLines = wrapReceiptTextLines(mCtx, formalText, innerW - 48);
      const formalBoxH = Math.max(96, 48 + formalLines.length * 36);
      const photoInnerW = innerW - 28;
      const photoImgH = attImg ? Math.round(Math.max(300, Math.min(540, photoInnerW * ((attImg.height || 3) / (attImg.width || 4))))) : 0;
      const photoBlockH = attImg ? (photoImgH + 66) : 0;
      const H = 36 + 136 + 18 + formalBoxH + 18 + rows.length * 64 + 176 + (photoBlockH ? photoBlockH + 18 : 0) + 54;

      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.direction = 'rtl';
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, 8);

      let y = 36;
      // هدر رسید
      drawRoundRect(ctx, pad, y, innerW, 136, 24);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2.4; ctx.stroke();
      if (avImg) drawCoverImage(ctx, avImg, W - pad - 114, y + 22, 92, 92, 18);
      else drawRoosterLogoCanvas(ctx, W - pad - 104, y + 24, 0.70, C.accent);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.accent; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(opTitle, W - pad - 134, y + 54);
      ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
      ctx.fillText(`${getBusinessFullTitle()}  •  ${getWarehouseFullTitle(wh)}`, W - pad - 134, y + 98);
      y += 154;

      // کادر تعهدنامه / متن رسمی تحویل و دریافت
      drawRoundRect(ctx, pad, y, innerW, formalBoxH, 18);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.strokeStyle = C.inCol; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillStyle = C.text; ctx.font = `700 22px ${fontBase}`;
      formalLines.forEach((ln, idx) => {
        ctx.fillText(ln, W - pad - 24, y + 36 + idx * 36);
      });
      y += formalBoxH + 18;

      // ردیف‌های مشخصات
      rows.forEach(([k, v]) => {
        drawRoundRect(ctx, pad, y, innerW, 54, 13);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent; ctx.font = `800 19px ${fontBase}`;
        ctx.fillText(k + ':', W - pad - 18, y + 33);
        ctx.fillStyle = C.text; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(String(v).slice(0, 62), W - pad - 210, y + 33);
        y += 64;
      });

      // کادر امضای دوطرفه (انباردار و راننده)
      const sigW = (innerW - 20) / 2;
      const sigH = 152;
      const leftLbl = r.op === 'in' ? 'امضای تحویل‌دهنده (راننده)' : 'امضای تحویل‌گیرنده (راننده / خریدار)';
      const rightLbl = r.op === 'in' ? 'امضای تحویل‌گیرنده (انباردار)' : 'امضای تحویل‌دهنده (انباردار)';
      [
        { lbl: rightLbl, img: kSigImg },
        { lbl: leftLbl, img: rSigImg }
      ].forEach((item, idx) => {
        const sx = idx === 0 ? (W - pad - sigW) : pad;
        drawRoundRect(ctx, sx, y + 6, sigW, sigH, 16);
        ctx.fillStyle = C.surface2; ctx.fill();
        ctx.strokeStyle = item.img ? C.accent : C.border; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
        ctx.fillText(item.lbl, sx + sigW / 2, y + 32);
        if (item.img) {
          const boxW = sigW - 36, boxH = sigH - 56;
          const sc = Math.min(boxW / (item.img.width || 1), boxH / (item.img.height || 1));
          const dw = item.img.width * sc, dh = item.img.height * sc;
          ctx.drawImage(item.img, sx + (sigW - dw) / 2, y + 46 + (boxH - dh) / 2, dw, dh);
        }
      });
      y += sigH + 24;

      // مدرک تصویری جلوی خودرو و راننده (اختصاصی پایین رسید با کیفیت بالا و بدون برش پلاک)
      if (attImg) {
        drawRoundRect(ctx, pad, y, innerW, photoBlockH, 18);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent; ctx.font = `800 19px ${fontBase}`;
        ctx.fillText('مدرک تصویری جلوی خودرو و راننده', W - pad - 20, y + 33);
        const evMeta = [r.plate ? formatPlateDisplay(r.plate) : '', `${toFaDigits(r.date)} — ${toFaDigits(r.time || '')}`].filter(Boolean).join('  |  ');
        ctx.textAlign = 'left';
        ctx.fillStyle = C.muted; ctx.font = `700 16px ${fontBase}`;
        ctx.fillText(evMeta, pad + 20, y + 33);
        // رسم کامل و شفاف تصویر با حفظ نسبت واقعی
        ctx.save();
        drawRoundRect(ctx, pad + 14, y + 50, photoInnerW, photoImgH, 12);
        ctx.clip();
        ctx.fillStyle = C.bg;
        ctx.fillRect(pad + 14, y + 50, photoInnerW, photoImgH);
        const scImg = Math.min(photoInnerW / (attImg.width || 1), photoImgH / (attImg.height || 1));
        const dwImg = (attImg.width || 1) * scImg;
        const dhImg = (attImg.height || 1) * scImg;
        ctx.drawImage(attImg, pad + 14 + (photoInnerW - dwImg) / 2, y + 50 + (photoImgH - dhImg) / 2, dwImg, dhImg);
        ctx.restore();
        y += photoBlockH + 18;
      }

      drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'رسید رسمی دیجیتال امضادار', toFaDigits(r.date || ''));

      const dataUrl = canvas.toDataURL('image/png');
      state.receiptCard.dataUrl = dataUrl;
      const img = document.getElementById('rcp-preview-img');
      if (img) img.src = dataUrl;
      try { canvas.toBlob(b => { state.receiptCard.blob = b; }, 'image/png'); } catch (e) { state.receiptCard.blob = null; }
    }

    /* --- موتور پد امضای لمسی (نسخه ۶.۸.۲.۵) --- */
    function openSigPad(role) {
      state.sigPad.role = role;
      state.sigPad.hasInk = false;
      const isKeeper = (role === 'keeper' || role === 'wk_keeper');
      const titleMap = {
        keeper: 'امضای تحویل‌دهنده (انباردار)',
        receiver: 'امضای تحویل‌گیرنده (راننده / خریدار)',
        wk_keeper: 'امضای انباردار (تأیید صورت‌حساب)',
        wk_worker: 'امضای کارگر ارشد / پیمانکار'
      };
      document.getElementById('sig-pad-title').innerHTML = `<svg class="ic"><use href="#ic-edit"/></svg> ${titleMap[role] || 'ثبت امضای لمسی'}`;
      const defWrap = document.getElementById('sig-save-default-wrap');
      if (defWrap) defWrap.classList.toggle('hidden', !isKeeper);
      document.getElementById('sig-pad-modal').classList.remove('hidden');

      requestAnimationFrame(() => {
        initSigPadCanvas();
        const existing = role === 'keeper' ? state.receiptCard.keeperSig
          : role === 'receiver' ? state.receiptCard.receiverSig
          : role === 'wk_keeper' ? state.workerRep.keeperSig
          : state.workerRep.workerSig;
        if (existing) {
          loadCanvasImage(existing).then(img => {
            if (!img) return;
            const canvas = document.getElementById('sig-pad-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const rect = canvas.getBoundingClientRect();
            const sc = Math.min(rect.width / (img.width || 1), rect.height / (img.height || 1));
            const dw = img.width * sc, dh = img.height * sc;
            ctx.drawImage(img, (rect.width - dw) / 2, (rect.height - dh) / 2, dw, dh);
            state.sigPad.hasInk = true;
            document.getElementById('sig-pad-hint')?.classList.add('hidden');
          });
        }
      });
    }
    function initSigPadCanvas() {
      const canvas = document.getElementById('sig-pad-canvas');
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(260, Math.floor(rect.width * dpr));
      canvas.height = Math.max(160, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      const inkCol = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e5b887';
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      document.getElementById('sig-pad-hint')?.classList.remove('hidden');

      if (!state.sigPad.bound) {
        state.sigPad.bound = true;
        const getPt = (e) => {
          const r = canvas.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const pt = getPt(e);
          state.sigPad.drawing = true;
          state.sigPad.hasInk = true;
          state.sigPad.lastX = pt.x;
          state.sigPad.lastY = pt.y;
          document.getElementById('sig-pad-hint')?.classList.add('hidden');
          const c2 = canvas.getContext('2d');
          c2.beginPath();
          c2.moveTo(pt.x, pt.y);
          c2.lineTo(pt.x + 0.5, pt.y + 0.5);
          c2.stroke();
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        });
        canvas.addEventListener('pointermove', (e) => {
          if (!state.sigPad.drawing) return;
          e.preventDefault();
          const pt = getPt(e);
          const c2 = canvas.getContext('2d');
          c2.beginPath();
          c2.moveTo(state.sigPad.lastX, state.sigPad.lastY);
          c2.lineTo(pt.x, pt.y);
          c2.stroke();
          state.sigPad.lastX = pt.x;
          state.sigPad.lastY = pt.y;
        });
        const stopDraw = () => { state.sigPad.drawing = false; };
        canvas.addEventListener('pointerup', stopDraw);
        canvas.addEventListener('pointercancel', stopDraw);
      }
    }
    function clearSigPad() {
      const canvas = document.getElementById('sig-pad-canvas');
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.getContext('2d').clearRect(0, 0, rect.width, rect.height);
      state.sigPad.hasInk = false;
      document.getElementById('sig-pad-hint')?.classList.remove('hidden');
    }
    async function removeSigForRole() {
      const role = state.sigPad.role;
      if (role === 'wk_keeper' || role === 'wk_worker') {
        if (role === 'wk_keeper') {
          state.workerRep.keeperSig = '';
          if (document.getElementById('sig-save-default')?.checked) {
            state.settings.keeperSignature = '';
            SafeDB.setKV('settings', state.settings);
          }
        } else {
          state.workerRep.workerSig = '';
        }
        closeModal('sig-pad-modal');
        syncWorkerSigDots();
        await renderWorkerReportModal();
        showToast('امضا حذف شد');
        return;
      }
      const rec = state.records.find(x => x.id === state.receiptCard.recordId);
      if (role === 'keeper') {
        state.receiptCard.keeperSig = '';
        if (rec) rec.keeperSig = '';
        if (document.getElementById('sig-save-default')?.checked) {
          state.settings.keeperSignature = '';
          SafeDB.setKV('settings', state.settings);
        }
      } else {
        state.receiptCard.receiverSig = '';
        if (rec) rec.receiverSig = '';
      }
      if (rec) await SafeDB.setKV('records', state.records);
      closeModal('sig-pad-modal');
      syncReceiptSigDots();
      await renderReceiptCanvas();
      showToast('امضا حذف شد');
    }
    async function confirmSigPad() {
      if (!state.sigPad.hasInk) return showToast('ابتدا با انگشت داخل کادر امضا بزنید');
      haptic(18);
      const canvas = document.getElementById('sig-pad-canvas');
      const sigUrl = canvas.toDataURL('image/png');
      const role = state.sigPad.role;
      if (role === 'wk_keeper' || role === 'wk_worker') {
        if (role === 'wk_keeper') {
          state.workerRep.keeperSig = sigUrl;
          if (document.getElementById('sig-save-default')?.checked) {
            state.settings.keeperSignature = sigUrl;
            SafeDB.setKV('settings', state.settings);
          }
        } else {
          state.workerRep.workerSig = sigUrl;
        }
        closeModal('sig-pad-modal');
        syncWorkerSigDots();
        await renderWorkerReportModal();
        showToast('امضای لمسی روی صورت‌حساب ثبت شد');
        return;
      }
      const rec = state.records.find(x => x.id === state.receiptCard.recordId);
      if (role === 'keeper') {
        state.receiptCard.keeperSig = sigUrl;
        if (rec) rec.keeperSig = sigUrl;
        if (document.getElementById('sig-save-default')?.checked) {
          state.settings.keeperSignature = sigUrl;
          SafeDB.setKV('settings', state.settings);
        }
      } else {
        state.receiptCard.receiverSig = sigUrl;
        if (rec) rec.receiverSig = sigUrl;
      }
      if (rec) await SafeDB.setKV('records', state.records);
      closeModal('sig-pad-modal');
      syncReceiptSigDots();
      await renderReceiptCanvas();
      showToast('امضای لمسی روی رسید ثبت شد');
    }
    function downloadReceiptPng() {
      if (!state.receiptCard.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.receiptCard.dataUrl; a.download = buildExportFileName('Receipt', 'png'); a.click();
      showToast('رسید تصویری ذخیره شد');
    }
    function copyReceiptText(silent = false) {
      const txt = document.getElementById('rcp-text')?.value || '';
      if (!txt) return;
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); if (!silent) showToast('متن رسید کپی شد'); } catch (e) {}
      document.body.removeChild(ta);
    }
    async function shareReceiptCard() {
      const txt = document.getElementById('rcp-text')?.value || '';
      const fname = state.receiptCard.filename || 'receipt.png';
      try {
        const blob = state.receiptCard.blob || (state.receiptCard.dataUrl ? dataUrlToBlob(state.receiptCard.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'رسید تحویل بار', text: txt });
            return;
          }
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      downloadReceiptPng(); copyReceiptText(true);
      showToast('رسید ذخیره و متن کپی شد؛ در پیام‌رسان ارسال کنید');
    }


    /* =========================================================================
       ۱۳.۸. ۴ قابلیت نسخه ۶.۹.۰ (پرونده مرغداری‌ها، انبارگردانی، سود و زیان، صورت‌حساب PNG)
       ========================================================================= */
    function renderFarmsTab() {
      const box = document.getElementById('farms-crm-list');
      if (!box) return;
      const q = normalizeFaText(document.getElementById('farm-search')?.value || '');
      const map = new Map();
      for (const r of getScopedRecords()) {
        if (!r || !r.farm) continue;
        const k = normalizeFaText(r.farm);
        if (!map.has(k)) map.set(k, { name: r.farm.trim(), inQty: 0, inKg: 0, trips: 0, wasteQty: 0, wasteLoss: 0 });
        const st = map.get(k);
        if (r.op === 'in') {
          st.trips++;
          st.inQty += Number(r.qty) || 0;
          st.inKg += calcRecordTotalKg(r);
        } else if (r.op === 'waste') {
          st.wasteQty += getRecordWasteEggs(r) / 180;
          st.wasteLoss += Number(r.wasteLoss) || 0;
        }
      }
      const items = Array.from(map.values())
        .filter(x => !q || normalizeFaText(x.name).includes(q))
        .sort((a, b) => b.inQty - a.inQty);
      if (!items.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:16px;">هنوز مرغداری در ثبت‌ها وارد نشده است.</div>';
        return;
      }
      box.innerHTML = items.map(f => {
        const rate = f.inQty > 0 ? (f.wasteQty / f.inQty) * 100 : 0;
        const rCls = rate <= 1 ? 'badge-ok' : rate <= 3 ? 'badge-waste' : 'badge-debt';
        const fKey = normalizeFaText(f.name);
        const fRecs = getScopedRecords().filter(r => r && r.farm && normalizeFaText(r.farm) === fKey);
        const fPhotoCnt = fRecs.reduce((sum, r) => sum + getRecordAttachedPhotos(r).length, 0);
        return `<div class="tx-card tx-acc tx-in">
          <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
            <div class="tx-acc-main">
              <strong class="truncate" style="font-size:0.8125rem;">${escapeHtml(f.name)}</strong>
              <span class="badge ${rCls} mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${fmtNum(rate, 2)}٪</span>
              ${fPhotoCnt > 0 ? `<span class="photo-cnt-chip" style="flex-shrink:0;"><svg class="ic ic-sm" style="width:11px;height:11px;"><use href="#ic-image"/></svg> ${fmtNum(fPhotoCnt)}</span>` : ''}
            </div>
            <div class="tx-acc-actions">
              <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); shareQuickEntityCard('farm','${escapeJsStr(f.name)}')" title="ارسال گزارش مرغداری" aria-label="ارسال">
                <svg class="ic ic-sm"><use href="#ic-share"/></svg>
              </button>
              <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openFarmProfileModal('${escapeJsStr(f.name)}')" title="پرونده و گالری عکس‌ها" aria-label="مشاهده پرونده">
                <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
              </button>
              <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
            </div>
          </div>
          <div class="tx-acc-body">
            <div class="tx-info-grid">
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('مجموع بار ورودی', 'Total Inbound', 'Toplam Giriş')}</span>
                <span class="tx-info-val mono" style="color:var(--in);">${fmtQty(f.inQty)} ${t('کارتن', 'cartons', 'koli')} • ${fmtNum(f.trips)} ${t('سرویس', 'trips', 'sefer')}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('وزن کل بار', 'Total Weight', 'Toplam Ağırlık')}</span>
                <span class="tx-info-val mono">${f.inKg > 0 ? `${fmtQty(f.inKg)} ${t('کیلو', 'kg', 'kg')} (${fmtNum(f.inKg/1000, 2)} ${t('تن', 't', 't')})` : '—'}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('مجموع ضایعات', 'Total Waste', 'Toplam Fire')}</span>
                <span class="tx-info-val mono" style="color:var(--waste);">${fmtQty(f.wasteQty)} ${t('کارتن', 'cartons', 'koli')} (${fmtNum(rate, 2)}٪)</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('خسارت مالی', 'Financial Loss', 'Maddi Zarar')}</span>
                <span class="tx-info-val mono" style="color:${f.wasteLoss > 0 ? 'var(--out)' : 'var(--text-muted)'};">${f.wasteLoss > 0 ? fmtMoney(f.wasteLoss) : '۰'}</span>
              </div>
            </div>
            <div class="tx-actions-bar">
              <button type="button" class="btn btn-xs btn-primary" onclick="openFarmProfileModal('${escapeJsStr(f.name)}')"><svg class="ic ic-sm"><use href="#ic-image"/></svg> سوابق و عکس‌ها (${fmtNum(fPhotoCnt)})</button> <button type="button" class="btn btn-xs btn-in" onclick="openEntityPeriodReportModal('farm','${escapeJsStr(f.name)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش دوره‌ای</button>
              <button type="button" class="btn btn-xs btn-in" onclick="shareQuickEntityCard('farm','${escapeJsStr(f.name)}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال گزارش</button>
            </div>
          </div>
        </div>`;
      }).join('');
    }

    // =========================================================================
    // مدیریت اجاره، رهن/پول پیش و هزینه‌های ثابت انبار (نسخه ۸.۱۰.۱۰)
    // =========================================================================
    const FIXED_COST_CATS = ['اجاره ماهانه', 'برق سردخانه', 'نگهبانی', 'آب/گاز/شارژ', 'تعمیرات', 'سایر'];
    const _fcModal = { warehouseId: '', category: 'اجاره ماهانه', method: 'کارت‌به‌کارت', photo: '' };
    const _rpoState = { warehouseId: '', dataUrl: '', blob: null, filename: 'rent-payout.png' };

    function setWhOwnership(mode) {
      state.whForm.ownership = mode === 'leased' ? 'leased' : 'owned';
      const bOwn = document.getElementById('wh-own-owned');
      const bLs = document.getElementById('wh-own-leased');
      const box = document.getElementById('wh-lease-fields');
      if (bOwn) bOwn.classList.toggle('active', state.whForm.ownership === 'owned');
      if (bLs) bLs.classList.toggle('active', state.whForm.ownership === 'leased');
      if (box) box.classList.toggle('hidden', state.whForm.ownership !== 'leased');
      const depLbl = document.getElementById('wh-deposit-lbl');
      if (depLbl) depLbl.textContent = t('رهن / پول پیش', 'Security Deposit', 'Depozito');
    }

    function setDepositMultiplier(mult) {
      const rent = parseNum(document.getElementById('wh-rent-amt')?.value) || 0;
      if (!rent) return showToast(t('ابتدا اجاره ماهانه را وارد کنید', 'Enter monthly rent first', 'Önce aylık kirayı girin'));
      const el = document.getElementById('wh-deposit-amt');
      if (el) el.value = fmtNum(rent * mult);
    }

    function syncWhContractPhotoUI() {
      const has = !!(state.whForm && state.whForm.contractPhoto);
      const lbl = document.getElementById('wh-contract-lbl');
      if (lbl) lbl.textContent = has ? t('عکس قرارداد پیوست شد ✓', 'Lease photo attached ✓', 'Sözleşme eklendi ✓') : t('عکس قرارداد (اختیاری)', 'Lease photo (optional)', 'Sözleşme fotoğrafı');
      document.getElementById('wh-contract-view-btn')?.classList.toggle('hidden', !has);
      document.getElementById('wh-contract-del-btn')?.classList.toggle('hidden', !has);
    }

    async function handleWhContractUpload(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: t('برش عکس قرارداد', 'Crop Lease Photo', 'Sözleşmeyi Kırp'),
          defaultAspect: '3:4', maxDim: 1000, quality: 0.82,
          onConfirm: (url) => { state.whForm.contractPhoto = url; syncWhContractPhotoUI(); }
        });
      } catch (e) { showToast('خطا در بارگذاری عکس'); }
      try { input.value = ''; } catch (e) {}
    }

    function viewWhContractPhoto() {
      if (state.whForm.contractPhoto) openPhotoViewerDirect(state.whForm.contractPhoto, t('عکس قرارداد انبار', 'Warehouse Lease', 'Depo Sözleşmesi'));
    }
    function clearWhContractPhoto() { state.whForm.contractPhoto = ''; syncWhContractPhotoUI(); }

    function getScopedFixedCostsInReportRange() {
      const fromEn = normOptionalDateEn(document.getElementById('rep-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('rep-to')?.value || '');
      return (state.fixedCosts || []).filter(fc => {
        if (!fc) return false;
        if (state.activeWarehouseId !== 'all' && fc.warehouseId && fc.warehouseId !== state.activeWarehouseId) return false;
        const d = normDateEn(fc.date);
        if (fromEn && d < fromEn) return false;
        if (toEn && d > toEn) return false;
        return true;
      });
    }

    function renderFixedCostsSection() {
      const lsBox = document.getElementById('report-leases-summary');
      const listBox = document.getElementById('report-fixed-costs-list');
      if (!lsBox || !listBox) return;

      const leasedWhs = (state.warehouses || []).filter(w => w && w.lease && w.lease.ownership === 'leased' && (state.activeWarehouseId === 'all' || w.id === state.activeWarehouseId));
      if (!leasedWhs.length) {
        lsBox.innerHTML = `<div style="font-size:0.7188rem;color:var(--text-muted);background:var(--surface-2);padding:8px 10px;border-radius:11px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span>${t('انبار استیجاری ثبت نشده است.', 'No leased warehouse configured.', 'Kiralık depo tanımlanmadı.')}</span>
          <button type="button" class="btn btn-xs btn-secondary" onclick="openWarehouseModal(state.activeWarehouseId==='all'?'':state.activeWarehouseId)">${t('تنظیم قرارداد', 'Set Lease', 'Sözleşme')}</button>
        </div>`;
      } else {
        lsBox.innerHTML = leasedWhs.map(w => {
          const ls = w.lease;
          return `<div class="fin-detail-card" style="border-color:color-mix(in srgb, var(--accent) 35%, transparent);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.7812rem;">${escapeHtml(w.name)}${ls.landlord ? ' • ' + escapeHtml(ls.landlord) : ''}</strong>
              <span class="badge mono">${t('سررسید:', 'Due:', 'Vade:')} ${toFaDigits(ls.dueDay || 1)}</span>
            </div>
            <div class="grid-2" style="font-size:0.7rem;">
              <div>${t('اجاره ماهانه:', 'Monthly Rent:', 'Aylık Kira:')} <strong class="mono" style="color:var(--out);">${fmtMoney(ls.rent || 0)}</strong></div>
              <div>${t('رهن / پیش:', 'Deposit:', 'Depozito:')} <strong class="mono" style="color:var(--accent);">${fmtMoney(ls.deposit || 0)}</strong></div>
            </div>
            ${ls.endDate ? `<div style="font-size:0.6562rem;color:var(--text-muted);">${t('پایان قرارداد:', 'Lease Ends:', 'Bitiş:')} <strong class="mono">${formatDateForUI(ls.endDate)}</strong></div>` : ''}
            <div class="grid-3" style="margin-top:2px;">
              <button type="button" class="btn btn-xs btn-in" onclick="openFixedCostModal('${w.id}','اجاره ماهانه')">${t('ثبت اجاره', 'Pay Rent', 'Kira Öde')}</button>
              <button type="button" class="btn btn-xs btn-primary" onclick="openRentPayoutModal('${w.id}')">${t('حواله حسابدار', 'Payout Slip', 'Muhasebe')}</button>
              <button type="button" class="btn btn-xs btn-secondary" onclick="openWarehouseModal('${w.id}')">${t('قرارداد', 'Lease', 'Sözleşme')}</button>
            </div>
          </div>`;
        }).join('');
      }

      const items = getScopedFixedCostsInReportRange().sort((a, b) => (b.ts || 0) - (a.ts || 0));
      if (!items.length) {
        listBox.innerHTML = `<div style="text-align:center;font-size:0.7188rem;color:var(--text-muted);padding:8px;">${t('هزینه ثابتی در این بازه ثبت نشده است.', 'No fixed costs in this period.', 'Bu dönemde sabit gider yok.')}</div>`;
      } else {
        const sum = items.reduce((a, x) => a + (Number(x.amount) || 0), 0);
        listBox.innerHTML = `<div class="badge" style="justify-content:space-between;padding:6px 10px;">
            <span>${t('جمع هزینه‌های ثابت دوره:', 'Period Fixed Costs:', 'Dönem Sabit Giderleri:')}</span>
            <strong class="mono" style="color:var(--waste);">${fmtMoney(sum)}</strong>
          </div>` + items.map(fc => {
          const wh = getWhById(fc.warehouseId);
          return `<div class="profile-rec-row" style="cursor:default;">
            <div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
              <strong>${escapeHtml(fc.category)} <span style="font-weight:600;color:var(--text-muted);">(${escapeHtml(wh.name)})</span></strong>
              <span class="mono" style="font-size:0.6562rem;color:var(--text-muted);">${formatDateForUI(fc.date)} • ${escapeHtml(fc.method || '')}${fc.notes ? ' • ' + escapeHtml(fc.notes) : ''}</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;">
              <strong class="mono" style="color:var(--out);">${fmtMoney(fc.amount)}</strong>
              ${fc.photo ? `<button type="button" class="btn btn-xs btn-secondary" onclick="openPhotoViewerDirect('${fc.photo}','${escapeJsStr(fc.category)}')"><svg class="ic ic-sm"><use href="#ic-image"/></svg></button>` : ''}
              <button type="button" class="btn btn-xs btn-out" onclick="deleteFixedCost('${fc.id}')"><svg class="ic ic-sm"><use href="#ic-trash"/></svg></button>
            </div>
          </div>`;
        }).join('');
      }
    }

    function openFixedCostModal(whId = '', cat = 'اجاره ماهانه') {
      const targetWh = whId || (state.activeWarehouseId !== 'all' ? state.activeWarehouseId : (state.warehouses[0]?.id || 'wh_default'));
      _fcModal.warehouseId = targetWh;
      _fcModal.category = FIXED_COST_CATS.includes(cat) ? cat : 'اجاره ماهانه';
      _fcModal.method = 'کارت‌به‌کارت';
      _fcModal.photo = '';
      const w = getWhById(targetWh);
      const defRent = (_fcModal.category === 'اجاره ماهانه' && w && w.lease && w.lease.rent) ? w.lease.rent : 0;
      document.getElementById('fc-amount').value = defRent > 0 ? fmtNum(defRent) : '';
      document.getElementById('fc-date').value = formatDateForUI(getShamsiDateEn(0));
      document.getElementById('fc-notes').value = '';
      const prev = document.getElementById('prev-fc-photo');
      if (prev) { prev.classList.add('hidden'); prev.innerHTML = ''; }
      renderFixedCostModalPickers();
      openModal('fixed-cost-modal');
    }

    function renderFixedCostModalPickers() {
      const whGrid = document.getElementById('fc-wh-grid');
      if (whGrid) {
        whGrid.innerHTML = (state.warehouses || []).map(w => `
          <button type="button" class="choice-btn ${_fcModal.warehouseId === w.id ? 'active' : ''}" style="font-size:0.6875rem;" onclick="_fcModal.warehouseId='${w.id}';renderFixedCostModalPickers()">${escapeHtml(w.name)}</button>`).join('');
      }
      const catGrid = document.getElementById('fc-cat-grid');
      if (catGrid) {
        catGrid.innerHTML = FIXED_COST_CATS.map(c => `
          <button type="button" class="choice-btn ${_fcModal.category === c ? 'active' : ''}" style="font-size:0.6875rem;" onclick="_fcModal.category='${c}';renderFixedCostModalPickers()">${c}</button>`).join('');
      }
      const mGrid = document.getElementById('fc-method-grid');
      if (mGrid) {
        mGrid.innerHTML = PAYMENT_METHODS.map(m => `
          <button type="button" class="choice-btn ${_fcModal.method === m ? 'active' : ''}" style="font-size:0.6562rem;" onclick="_fcModal.method='${m}';renderFixedCostModalPickers()">${m}</button>`).join('');
      }
    }

    async function handleFcPhoto(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: 'برش عکس فیش / قبض', defaultAspect: '3:4', maxDim: 900, quality: 0.82,
          onConfirm: (url) => {
            _fcModal.photo = url;
            const prev = document.getElementById('prev-fc-photo');
            if (prev) { prev.classList.remove('hidden'); prev.innerHTML = `<img src="${url}" alt="فیش" />`; }
          }
        });
      } catch (e) { showToast('خطا در بارگذاری عکس'); }
      try { input.value = ''; } catch (e) {}
    }

    async function saveFixedCost(ev) {
      ev.preventDefault();
      const amount = parseNum(document.getElementById('fc-amount').value);
      if (!amount || amount <= 0) return showToast('مبلغ معتبر وارد کنید');
      const obj = {
        id: 'fc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        warehouseId: _fcModal.warehouseId,
        category: _fcModal.category,
        amount,
        date: normDateEn(document.getElementById('fc-date').value) || getShamsiDateEn(0),
        method: _fcModal.method,
        notes: document.getElementById('fc-notes').value.trim(),
        photo: _fcModal.photo || '',
        ts: Date.now()
      };
      state.fixedCosts.unshift(obj);
      bumpChangeCounter();
      await SafeDB.setKV('fixedCosts', state.fixedCosts);
      closeModal('fixed-cost-modal');
      renderDashboard();
      if (state.tab === 'reports') renderReports();
      showToast('پرداخت هزینه ثابت ذخیره شد');
    }

    async function deleteFixedCost(id) {
      state.fixedCosts = (state.fixedCosts || []).filter(x => x.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('fixedCosts', state.fixedCosts);
      renderDashboard();
      if (state.tab === 'reports') renderReports();
      showToast('حذف شد');
    }

    function openRentPayoutModal(whId) {
      const w = getWhById(whId);
      if (!w || !w.lease || w.lease.ownership !== 'leased') return showToast('ابتدا قرارداد اجاره انبار را ثبت کنید');
      _rpoState.warehouseId = w.id;
      document.getElementById('rpo-amount').value = w.lease.rent ? fmtNum(w.lease.rent) : '';
      document.getElementById('rpo-note').value = '';
      openModal('rent-payout-modal');
      renderRentPayoutCard();
    }

    function renderRentPayoutCard() {
      const w = getWhById(_rpoState.warehouseId);
      if (!w || !w.lease) return;
      const ls = w.lease;
      const amt = parseNum(document.getElementById('rpo-amount')?.value) || ls.rent || 0;
      const note = document.getElementById('rpo-note')?.value.trim() || '';
      const todayTxt = formatDateForUI(getShamsiDateEn(0));

      const lines = [
        `🏢 ${t('حواله پرداخت اجاره انبار', 'Warehouse Rent Payout Slip', 'Depo Kira Ödeme Emri')}`,
        `📦 ${t('انبار:', 'Warehouse:', 'Depo:')} ${w.name}`,
        `👤 ${t('موجر:', 'Landlord:', 'Mal Sahibi:')} ${ls.landlord || '—'}${ls.landlordPhone ? ' (' + toFaDigits(ls.landlordPhone) + ')' : ''}`,
        `💰 ${t('مبلغ قابل واریز:', 'Amount:', 'Tutar:')} ${fmtMoney(amt)}`,
        ...(ls.bank ? [`🏦 ${t('بانک:', 'Bank:', 'Banka:')} ${ls.bank}`] : []),
        ...(ls.card ? [`💳 ${t('کارت/حساب:', 'Card/Acc:', 'Kart/Hesap:')} ${ls.card}`] : []),
        ...(ls.iban ? [`🔖 ${t('شبا / IBAN:', 'IBAN:', 'IBAN:')} ${ls.iban}`] : []),
        ...(note ? [`📝 ${note}`] : []),
        `📅 ${todayTxt}`
      ];
      document.getElementById('rpo-text').value = lines.join('\n');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inC: cs.getPropertyValue('--in').trim() || '#34d399'
      };
      const fontBase = isLtr() ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 900, H = 610, pad = 38;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.inC; ctx.fillRect(0, 0, W, 8);
      drawRoundRect(ctx, pad, 34, W - pad * 2, H - 68, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.inC; ctx.lineWidth = 2; ctx.stroke();

      const align = isLtr() ? 'left' : 'right';
      const x = isLtr() ? pad + 28 : W - pad - 28;
      ctx.textAlign = align;
      ctx.fillStyle = C.inC; ctx.font = `800 28px ${fontBase}`;
      ctx.fillText(t('حواله پرداخت اجاره انبار', 'Warehouse Rent Payout Slip', 'Depo Kira Ödeme Emri'), x, 90);
      ctx.fillStyle = C.text; ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(`${w.name}  •  ${ls.landlord || '—'}`, x, 134);

      drawRoundRect(ctx, pad + 24, 160, W - pad * 2 - 48, 86, 16);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
      ctx.fillText(t('مبلغ قابل واریز', 'Amount Payable', 'Ödenecek Tutar'), W / 2, 192);
      ctx.fillStyle = C.inC; ctx.font = `800 32px ${fontBase}`;
      ctx.fillText(fmtMoney(amt), W / 2, 232);

      ctx.textAlign = align;
      ctx.fillStyle = C.text; ctx.font = `700 20px ${fontBase}`;
      let y = 290;
      if (ls.bank) { ctx.fillText(`${t('بانک:', 'Bank:', 'Banka:')} ${ls.bank}`, x, y); y += 38; }
      if (ls.card) { ctx.fillText(`${t('کارت / حساب:', 'Card / Acc:', 'Kart / Hesap:')} ${ls.card}`, x, y); y += 38; }
      if (ls.iban) { ctx.fillText(`IBAN: ${ls.iban}`, x, y); y += 38; }
      if (note) { ctx.fillStyle = C.muted; ctx.fillText(note, x, y); }

      drawCoopStockViralQrFooter(ctx, W, H - 24, pad + 20, C, fontBase, t('حواله پرداخت اجاره انبار', 'Warehouse Rent Payout Slip', 'Depo Kira Ödeme Emri'), todayTxt);

      _rpoState.dataUrl = canvas.toDataURL('image/png');
      _rpoState.filename = buildExportFileName('Rent-Payout', 'png');
      const imgEl = document.getElementById('rpo-preview-img');
      if (imgEl) imgEl.src = _rpoState.dataUrl;
      canvas.toBlob(b => { _rpoState.blob = b; }, 'image/png');
    }

    function downloadRentPayoutPng() {
      if (!_rpoState.dataUrl) return;
      const a = document.createElement('a'); a.href = _rpoState.dataUrl; a.download = buildExportFileName('Rent-Payout', 'png'); a.click();
      showToast('حواله اجاره ذخیره شد');
    }
    function copyRentPayoutText() {
      copyTextToClipboard(document.getElementById('rpo-text')?.value || '', 'متن حواله کپی شد');
    }
    async function shareRentPayoutCard() {
      const txt = document.getElementById('rpo-text')?.value || '';
      try {
        const blob = _rpoState.blob || (_rpoState.dataUrl ? dataUrlToBlob(_rpoState.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], _rpoState.filename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'حواله اجاره انبار', text: txt });
            return;
          }
          await navigator.share({ title: 'حواله اجاره انبار', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyRentPayoutText();
      downloadRentPayoutPng();
    }

    // =========================================================================
    // گزارش دوره‌ای اختصاصی خریدار و مرغداری (روز، ساعت، ماشین، وزن، ورود/خروج + PNG + PDF + CSV — نسخه ۸.۱۰.۱۰)
    // =========================================================================
    const _eprState = { kind: 'buyer', name: '', period: 'week', dataUrl: '', blob: null, filename: 'party-report.png', renderSeq: 0, lastData: null };

    function getWeekdayNameForDate(dateEn) {
      const p = normDateEn(dateEn).split('/').map(Number);
      if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return '';
      try {
        const [gy, gm, gd] = jalaliToGregorian(p[0], p[1], p[2]);
        const d = new Date(gy, gm - 1, gd);
        const day = d.getDay(); // 0=Sun..6=Sat
        const faDays = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
        const enDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const trDays = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
        return t(faDays[day], enDays[day], trDays[day]);
      } catch (e) { return ''; }
    }

    function openEntityPeriodReportModal(kind, name) {
      _eprState.kind = kind === 'farm' ? 'farm' : 'buyer';
      _eprState.name = String(name || '').trim();
      const titleEl = document.getElementById('epr-title');
      if (titleEl) {
        const lbl = _eprState.kind === 'farm' ? t('گزارش دوره‌ای مرغداری', 'Farm Period Report', 'Çiftlik Dönem Raporu') : t('گزارش دوره‌ای خریدار', 'Buyer Period Report', 'Alıcı Dönem Raporu');
        titleEl.innerHTML = `<svg class="ic" style="color:var(--in);"><use href="#ic-report-share"/></svg> ${lbl}: ${escapeHtml(_eprState.name)}`;
      }
      const finChk = document.getElementById('epr-include-fin');
      if (finChk) finChk.checked = true;
      openModal('entity-period-report-modal');
      setEntityPeriodPreset('week');
    }

    function syncEntityPeriodBtns(p) {
      _eprState.period = p || 'custom';
      ['today', 'week', 'month', 'all'].forEach(k => {
        const b = document.getElementById('epr-p-' + k);
        if (b) b.className = 'btn btn-xs ' + (_eprState.period === k ? 'btn-primary' : 'btn-secondary');
      });
    }

    function setEntityPeriodPreset(p) {
      syncEntityPeriodBtns(p);
      const fromEl = document.getElementById('epr-from');
      const toEl = document.getElementById('epr-to');
      if (!fromEl || !toEl) return;
      if (p === 'today') {
        const d = getShamsiDateEn(0);
        fromEl.value = formatDateForUI(d);
        toEl.value = formatDateForUI(d);
      } else if (p === 'week') {
        fromEl.value = formatDateForUI(getShamsiDateEn(-6));
        toEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (p === 'month') {
        fromEl.value = formatDateForUI(getShamsiDateEn(-29));
        toEl.value = formatDateForUI(getShamsiDateEn(0));
      } else {
        fromEl.value = '';
        toEl.value = '';
      }
      renderEntityPeriodReport();
    }

    function calcEntityPeriodData(kind, name, fromEn, toEn) {
      const nKey = normalizeFaText(name);
      const fNorm = fromEn ? normDateEn(fromEn) : '';
      const tNorm = toEn ? normDateEn(toEn) : '';
      const recs = getScopedRecords(state.records).filter(r => {
        if (!r || r.isStocktake) return false;
        const match = kind === 'farm'
          ? (r.farm && normalizeFaText(r.farm) === nKey)
          : ((r.buyer && normalizeFaText(r.buyer) === nKey) || (r.seller && normalizeFaText(r.seller) === nKey));
        if (!match) return false;
        const d = normDateEn(r.date);
        if (fNorm && d < fNorm) return false;
        if (tNorm && d > tNorm) return false;
        return true;
      }).sort((a, b) => {
        const da = normDateEn(a.date), db = normDateEn(b.date);
        if (da !== db) return da.localeCompare(db);
        return String(a.time || '').localeCompare(String(b.time || ''));
      });

      let inQty = 0, outQty = 0, wasteQty = 0, totalKg = 0, inKg = 0, outKg = 0;
      let totalValue = 0;
      const cargoMap = {};
      for (const r of recs) {
        const q = Number(r.qty) || 0;
        const kg = calcRecordTotalKg(r);
        const uPrice = Number(r.unitPrice) || 0;
        if (r.op === 'in') {
          inQty += q; inKg += kg; totalKg += kg;
          if (uPrice > 0) totalValue += q * uPrice;
          const c = r.cargo || 'ساده';
          cargoMap[c] = (cargoMap[c] || 0) + q;
        } else if (r.op === 'out') {
          outQty += q; outKg += kg; totalKg += kg;
          if (uPrice > 0) totalValue += q * uPrice;
          const c = r.cargo || 'ساده';
          cargoMap[c] = (cargoMap[c] || 0) + q;
        } else if (r.op === 'waste') {
          wasteQty += getRecordWasteEggs(r) / 180;
        }
      }

      let balance = 0, received = 0;
      if (kind === 'buyer') {
        const bst = calcBuyerStats(name);
        balance = bst.balance || 0;
        received = bst.totalReceived || 0;
      }
      return { recs, inQty, outQty, wasteQty, totalKg, inKg, outKg, totalValue, balance, received, cargoMap };
    }

    async function renderEntityPeriodReport() {
      const seq = ++_eprState.renderSeq;
      const kind = _eprState.kind;
      const name = _eprState.name;
      const rawFromEpr = (document.getElementById('epr-from')?.value || '').trim();
      const rawToEpr = (document.getElementById('epr-to')?.value || '').trim();
      const fromEn = rawFromEpr ? normDateEn(rawFromEpr) : '';
      const toEn = rawToEpr ? normDateEn(rawToEpr) : '';
      const includeFin = !!document.getElementById('epr-include-fin')?.checked;
      const d = calcEntityPeriodData(kind, name, fromEn, toEn);
      _eprState.lastData = { ...d, fromEn, toEn, includeFin };

      const eprSpan = getActivityMinMaxDates(d.recs);
      const periodLbl = (fromEn || toEn)
        ? `${fromEn ? formatDateForUI(fromEn) : (eprSpan.minDate ? formatDateForUI(eprSpan.minDate) : '...')} تا ${toEn ? formatDateForUI(toEn) : (eprSpan.maxDate ? formatDateForUI(eprSpan.maxDate) : '...')}`
        : (eprSpan.minDate
            ? `${t('کل دوره', 'All Time', 'Tüm Dönem')} (${formatDateForUI(eprSpan.minDate)}${eprSpan.maxDate && eprSpan.maxDate !== eprSpan.minDate ? ' تا ' + formatDateForUI(eprSpan.maxDate) : ''})`
            : t('کل دوره', 'All Time', 'Tüm Dönem'));

      const kpiBox = document.getElementById('epr-kpi-grid');
      if (kpiBox) {
        const mainQty = kind === 'farm' ? d.inQty : d.outQty;
        const altQty = kind === 'farm' ? d.wasteQty : d.inQty;
        const mainLbl = kind === 'farm' ? t('جمع ورودی (کارتن)', 'Total In (Cartons)', 'Toplam Giriş') : t('جمع خروجی / خرید', 'Total Out / Purchased', 'Toplam Çıkış');
        const altLbl = kind === 'farm' ? t('ضایعات دوره', 'Period Waste', 'Dönem Fire') : t('ورودی / برگشتی', 'Inbound / Return', 'Giriş / İade');
        kpiBox.innerHTML = `
          <div class="kpi-card">
            <span class="kpi-label">${mainLbl}</span>
            <span class="kpi-val mono" style="color:${kind === 'farm' ? 'var(--in)' : 'var(--out)'};">${fmtQty(mainQty)}</span>
            <span style="font-size:0.625rem;color:var(--text-muted);">${fmtNum(d.recs.length)} ${t('سرویس', 'loads', 'sefer')}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${t('وزن کل دوره', 'Total Weight', 'Toplam Ağırlık')}</span>
            <span class="kpi-val mono" style="color:var(--accent);">${d.totalKg > 0 ? fmtQty(d.totalKg) + ' ک' : '—'}</span>
            <span style="font-size:0.625rem;color:var(--text-muted);">${d.totalKg > 0 ? fmtNum(d.totalKg / 1000, 2) + ' ' + t('تن', 't', 't') : ''}</span>
          </div>
          ${altQty > 0 ? `<div class="kpi-card"><span class="kpi-label">${altLbl}</span><span class="kpi-val mono" style="font-size:0.9375rem;color:var(--waste);">${fmtQty(altQty)}</span></div>` : ''}
          ${includeFin && d.totalValue > 0 ? `<div class="kpi-card"><span class="kpi-label">${t('ارزش بار دوره', 'Period Value', 'Dönem Tutarı')}</span><span class="kpi-val mono" style="font-size:0.875rem;">${fmtMoney(d.totalValue, true)}</span></div>` : ''}`;
      }

      const pillsEl = document.getElementById('epr-cargo-pills');
      if (pillsEl) {
        const entries = Object.entries(d.cargoMap);
        pillsEl.innerHTML = entries.map(([c, q]) => `<span class="badge mono">${escapeHtml(c)}: ${fmtQty(q)} ${t('کارتن', 'c', 'k')}</span>`).join('');
      }

      const tbody = document.getElementById('epr-table-body');
      if (tbody) {
        if (!d.recs.length) {
          tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:16px;">${t('سرویسی در این بازه زمانی ثبت نشده است.', 'No loads recorded in this period.', 'Bu dönemde kayıt yok.')}</td></tr>`;
        } else {
          tbody.innerHTML = d.recs.map(r => {
            const wd = getWeekdayNameForDate(r.date);
            const opLbl = r.op === 'in' ? t('ورود', 'In', 'Giriş') : r.op === 'out' ? t('خروج', 'Out', 'Çıkış') : t('ضایعات', 'Waste', 'Fire');
            const opCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : 'badge-waste';
            const qty = r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty);
            const kg = calcRecordTotalKg(r);
            const wEach = Number(r.weight) || 0;
            const kgTxt = kg > 0 ? `${fmtQty(kg)}${wEach > 0 ? ' (' + toFaDigits(wEach) + ')' : ''}` : '—';
            return `<tr onclick="openRecordPreviewModal('${r.id}')" style="cursor:pointer;">
              <td class="mono">${escapeHtml(wd)} ${formatDateForUI(r.date)}</td>
              <td class="ltr mono">${toFaDigits(r.time || '--')}</td>
              <td><span class="badge ${opCls}" style="padding:1px 6px;font-size:0.625rem;">${opLbl}</span></td>
              <td>${escapeHtml(formatVehicleDisplay(r))}</td>
              <td class="mono"><strong>${qty}</strong></td>
              <td class="mono">${kgTxt}</td>
              <td>${escapeHtml(r.cargo || 'ساده')}</td>
            </tr>`;
          }).join('');
        }
      }

      // متن گزارش آماده ارسال برای مدیر در تلگرام / واتساپ
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const whName = state.activeWarehouseId === 'all' ? (bp.name || t('کل انبارها', 'All Warehouses', 'Tüm Depolar')) : getWhById(state.activeWarehouseId).name;
      const kindTitle = kind === 'farm' ? t('گزارش دوره‌ای مرغداری', 'Poultry Farm Period Report', 'Çiftlik Dönem Raporu') : t('گزارش دوره‌ای خریدار', 'Buyer Period Report', 'Alıcı Dönem Raporu');
      const txtLines = [
        `📊 ${kindTitle}: ${name}`,
        `🏢 ${whName} | 📅 ${periodLbl}`,
        '────────────────────',
        `• تعداد سرویس: ${fmtNum(d.recs.length)}`,
        ...(d.outQty > 0 ? [`• جمع خروجی (خرید): ${fmtQty(d.outQty)} کارتن${d.outKg > 0 ? ` (${fmtQty(d.outKg)} کیلو)` : ''}`] : []),
        ...(d.inQty > 0 ? [`• جمع ورودی: ${fmtQty(d.inQty)} کارتن${d.inKg > 0 ? ` (${fmtQty(d.inKg)} کیلو)` : ''}`] : []),
        ...(d.wasteQty > 0 ? [`• ضایعات: ${fmtQty(d.wasteQty)} کارتن`] : []),
        ...(d.totalKg > 0 ? [`• وزن کل دوره: ${fmtQty(d.totalKg)} کیلوگرم (${fmtNum(d.totalKg / 1000, 2)} تن)`] : []),
        ...(includeFin && d.totalValue > 0 ? [`• ارزش بار دوره: ${fmtMoney(d.totalValue)}`] : []),
        ...(includeFin && kind === 'buyer' && d.balance > 0 ? [`• مانده بدهی فعلی: ${fmtMoney(d.balance)}`] : []),
        '────────────────────',
        ...d.recs.map((r, i) => {
          const wd = getWeekdayNameForDate(r.date);
          const opLbl = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : 'ضایعات';
          const qty = r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty);
          const kg = calcRecordTotalKg(r);
          return `${fmtNum(i + 1)}. ${wd} ${formatDateForUI(r.date)} (${toFaDigits(r.time || '--')}) | ${opLbl} ${qty} کارتن ${r.cargo || 'ساده'} | ${formatVehicleDisplay(r)}${kg > 0 ? ` | ${fmtQty(kg)} ک` : ''}`;
        })
      ];
      document.getElementById('epr-text').value = txtLines.join('\n');

      // رندر کارت تصویری Ultra-HD 3x PNG
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inC: cs.getPropertyValue('--in').trim() || '#34d399',
        outC: cs.getPropertyValue('--out').trim() || '#fb7185'
      };
      const ltr = isLtr();
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1040, pad = 40, innerW = W - pad * 2;
      const shownRecs = d.recs.slice(0, 28);
      const rowH = 54;
      const H = 36 + 146 + 18 + 114 + 20 + 54 + Math.max(1, shownRecs.length) * rowH + (d.recs.length > 28 ? 44 : 0) + 64;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      if (seq !== _eprState.renderSeq) return;

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, 8);

      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 146, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.stroke();

      const alignP = ltr ? 'left' : 'right';
      const tx = ltr ? pad + 26 : W - pad - 26;
      ctx.textAlign = alignP;
      ctx.fillStyle = C.accent; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(`${kindTitle}: ${name}`, tx, y + 52);
      ctx.fillStyle = C.text; ctx.font = `700 21px ${fontBase}`;
      ctx.fillText(`${whName}  •  ${periodLbl}`, tx, y + 100);

      y += 164;
      const kpis = [
        [t('تعداد سرویس', 'Loads', 'Sefer'), fmtNum(d.recs.length), C.text],
        [kind === 'farm' ? t('جمع ورودی', 'Total In', 'Giriş') : t('جمع خروجی', 'Total Out', 'Çıkış'), fmtQty(kind === 'farm' ? d.inQty : d.outQty) + ' کارتن', kind === 'farm' ? C.inC : C.outC],
        [t('وزن کل', 'Weight', 'Ağırlık'), d.totalKg > 0 ? fmtNum(d.totalKg / 1000, 2) + ' تن' : '—', C.accent]
      ];
      const kw = (innerW - 24) / 3;
      kpis.forEach(([lbl, val, col], idx) => {
        const kx = pad + idx * (kw + 12);
        drawRoundRect(ctx, kx, y, kw, 108, 16);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
        ctx.fillText(lbl, kx + kw / 2, y + 36);
        ctx.fillStyle = col; ctx.font = `800 28px ${fontBase}`;
        ctx.fillText(val, kx + kw / 2, y + 78);
      });

      y += 128;
      // Table header
      drawRoundRect(ctx, pad, y, innerW, 48, 12);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.fillStyle = C.muted; ctx.font = `800 18px ${fontBase}`;
      const cols = [
        { x: W - pad - 18, t: 'روز و تاریخ', a: 'right' },
        { x: W - pad - 220, t: 'ساعت', a: 'center' },
        { x: W - pad - 315, t: 'عملیات', a: 'center' },
        { x: W - pad - 485, t: 'ماشین', a: 'center' },
        { x: W - pad - 675, t: 'کارتن', a: 'center' },
        { x: pad + 120, t: 'وزن (کیلو)', a: 'center' }
      ];
      cols.forEach(c => { ctx.textAlign = c.a; ctx.fillText(c.t, c.x, y + 30); });

      y += 54;
      if (!shownRecs.length) {
        ctx.textAlign = 'center'; ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(t('سرویسی در این بازه ثبت نشده است', 'No loads in this period', 'Kayıt yok'), W / 2, y + 32);
      } else {
        shownRecs.forEach((r, idx) => {
          drawRoundRect(ctx, pad, y, innerW, rowH - 6, 10);
          ctx.fillStyle = idx % 2 === 0 ? C.surface : C.surface2; ctx.fill();
          const wd = getWeekdayNameForDate(r.date);
          const opLbl = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : 'ضایعات';
          const qty = r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty);
          const kg = calcRecordTotalKg(r);
          ctx.font = `700 18px ${fontBase}`;
          ctx.fillStyle = C.text;
          ctx.textAlign = 'right'; ctx.fillText(`${wd} ${formatDateForUI(r.date)}`, cols[0].x, y + 30);
          ctx.textAlign = 'center'; ctx.fillText(toFaDigits(r.time || '--'), cols[1].x, y + 30);
          ctx.fillStyle = r.op === 'in' ? C.inC : C.outC; ctx.fillText(opLbl, cols[2].x, y + 30);
          ctx.fillStyle = C.text; ctx.fillText(formatVehicleDisplay(r).slice(0, 18), cols[3].x, y + 30);
          ctx.font = `800 19px ${fontBase}`; ctx.fillText(qty, cols[4].x, y + 30);
          ctx.fillStyle = C.accent; ctx.fillText(kg > 0 ? fmtQty(kg) : '—', cols[5].x, y + 30);
          y += rowH;
        });
      }

      if (d.recs.length > 28) {
        ctx.textAlign = 'center'; ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
        ctx.fillText(`+ ${fmtNum(d.recs.length - 28)} سرویس دیگر (برای لیست کامل از PDF یا CSV استفاده کنید)`, W / 2, y + 26);
      }

      drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('صورت‌حساب دوره‌ای', 'Period Statement', 'Dönem Ekstresi'), periodLbl);

      _eprState.dataUrl = canvas.toDataURL('image/png');
      _eprState.filename = buildExportFileName('Statement', 'png');
      const imgEl = document.getElementById('epr-preview-img');
      if (imgEl) imgEl.src = _eprState.dataUrl;
      canvas.toBlob(b => { _eprState.blob = b; }, 'image/png');
    }

    function downloadEntityPeriodReportPng() {
      if (!_eprState.dataUrl) return;
      const a = document.createElement('a');
      a.href = _eprState.dataUrl;
      a.download = buildExportFileName('Statement', 'png');
      a.click();
      showToast('تصویر گزارش ذخیره شد');
    }

    function copyEntityPeriodReportText() {
      const txt = document.getElementById('epr-text')?.value || '';
      if (!txt) return;
      copyTextToClipboard(txt, 'متن گزارش کپی شد');
    }

    async function shareEntityPeriodReport() {
      const txt = document.getElementById('epr-text')?.value || '';
      const fname = _eprState.filename || 'party-report.png';
      try {
        const blob = _eprState.blob || (_eprState.dataUrl ? dataUrlToBlob(_eprState.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: `گزارش ${_eprState.name}`, text: txt });
            return;
          }
          await navigator.share({ title: `گزارش ${_eprState.name}`, text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyEntityPeriodReportText();
      downloadEntityPeriodReportPng();
    }

    function printEntityPeriodReportPDF() {
      const root = document.getElementById('print-report-root');
      const ld = _eprState.lastData;
      if (!root || !ld) return triggerCleanPdfPrint('Statement', 0);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const whName = state.activeWarehouseId === 'all' ? (bp.name || 'کل انبارها') : getWhById(state.activeWarehouseId).name;
      const eprPdfSpan = getActivityMinMaxDates(ld.recs);
      const periodLbl = (ld.fromEn || ld.toEn)
        ? `${ld.fromEn ? formatDateForUI(ld.fromEn) : (eprPdfSpan.minDate ? formatDateForUI(eprPdfSpan.minDate) : '...')} تا ${ld.toEn ? formatDateForUI(ld.toEn) : (eprPdfSpan.maxDate ? formatDateForUI(eprPdfSpan.maxDate) : '...')}`
        : (eprPdfSpan.minDate ? `کل دوره (${formatDateForUI(eprPdfSpan.minDate)}${eprPdfSpan.maxDate && eprPdfSpan.maxDate !== eprPdfSpan.minDate ? ' تا ' + formatDateForUI(eprPdfSpan.maxDate) : ''})` : 'کل دوره');
      const kindTitle = _eprState.kind === 'farm' ? 'گزارش دوره‌ای مرغداری' : 'گزارش دوره‌ای خریدار';

      root.innerHTML = `
        <div class="pr-header">
          <div class="pr-brand">
            <div>
              <div style="font-size:16px;font-weight:800;">${kindTitle}: ${escapeHtml(_eprState.name)}</div>
              <div style="font-size:11.5px;color:#4b5563;">${escapeHtml(whName)}</div>
            </div>
          </div>
          <div style="text-align:left;font-size:11px;color:#4b5563;">بازه فعالیت: ${escapeHtml(periodLbl)}</div>
        </div>
        <div class="pr-kpi-grid">
          <div class="pr-kpi"><span class="pr-kpi-lbl">تعداد سرویس</span><span class="pr-kpi-val">${fmtNum(ld.recs.length)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">جمع خروجی (کارتن)</span><span class="pr-kpi-val">${fmtQty(ld.outQty)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">جمع ورودی (کارتن)</span><span class="pr-kpi-val">${fmtQty(ld.inQty)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">وزن کل (کیلوگرم)</span><span class="pr-kpi-val">${ld.totalKg > 0 ? fmtQty(ld.totalKg) : '—'}</span></div>
        </div>
        <div class="pr-section">
          <table class="pr-table">
            <thead><tr><th>#</th><th>روز و تاریخ</th><th>ساعت</th><th>عملیات</th><th>ماشین</th><th>کارتن</th><th>وزن کل (کیلو)</th><th>نوع بار</th></tr></thead>
            <tbody>
              ${ld.recs.map((r, i) => `<tr>
                <td>${fmtNum(i + 1)}</td>
                <td>${escapeHtml(getWeekdayNameForDate(r.date))} ${formatDateForUI(r.date)}</td>
                <td>${toFaDigits(r.time || '--')}</td>
                <td>${r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : 'ضایعات'}</td>
                <td>${escapeHtml(formatVehicleDisplay(r))}</td>
                <td><strong>${r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty)}</strong></td>
                <td>${calcRecordTotalKg(r) > 0 ? fmtQty(calcRecordTotalKg(r)) : '—'}</td>
                <td>${escapeHtml(r.cargo || 'ساده')}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
      closeModal('entity-period-report-modal');
      triggerCleanPdfPrint('Statement', 150);
    }

    function exportEntityPeriodReportCSV() {
      const ld = _eprState.lastData;
      if (!ld || !ld.recs.length) return showToast('داده‌ای برای خروجی CSV وجود ندارد');
      const header = ['روز', 'تاریخ', 'ساعت', 'عملیات', 'ماشین', 'تعداد کارتن', 'وزن کارتن', 'وزن کل (کیلو)', 'نوع بار', 'توضیحات'];
      const rows = ld.recs.map(r => [
        getWeekdayNameForDate(r.date),
        normDateEn(r.date),
        r.time || '',
        r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : 'ضایعات',
        formatVehicleDisplay(r),
        r.op === 'waste' ? (getRecordWasteEggs(r) / 180).toFixed(2) : (Number(r.qty) || 0),
        Number(r.weight) || 0,
        calcRecordTotalKg(r),
        r.cargo || 'ساده',
        (r.notes || '').replace(/[\r\n,]+/g, ' ')
      ]);
      const csv = '\uFEFF' + [header, ...rows].map(arr => arr.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = buildExportFileName('Statement', 'csv');
      a.click();
      showToast('فایل CSV اختصاصی دانلود شد');
    }

    function openFarmProfileModal(farmName) {
      const fKey = normalizeFaText(farmName);
      const recs = getScopedRecords()
        .filter(r => r && r.farm && normalizeFaText(r.farm) === fKey)
        .sort((a, b) => (b.ts || 0) - (a.ts || 0));
      let inQty = 0, inKg = 0, trips = 0, wasteQty = 0, wasteLoss = 0;
      for (const r of recs) {
        if (r.op === 'in') { trips++; inQty += Number(r.qty) || 0; inKg += calcRecordTotalKg(r); }
        else if (r.op === 'waste') { wasteQty += getRecordWasteEggs(r) / 180; wasteLoss += Number(r.wasteLoss) || 0; }
      }
      const rate = inQty > 0 ? (wasteQty / inQty) * 100 : 0;
      document.getElementById('fp-title').innerHTML = `<svg class="ic"><use href="#ic-building"/></svg> پرونده مرغداری ${escapeHtml(farmName)}`;
      document.getElementById('fp-content').innerHTML = `
        <div class="grid-3">
          <div class="kpi-card"><span class="kpi-label">ورودی کل</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--in);">${fmtQty(inQty)}</span><span style="font-size:0.625rem;color:var(--text-muted);">${fmtNum(trips)} سرویس</span></div>
          <div class="kpi-card"><span class="kpi-label">وزن کل</span><span class="kpi-val mono" style="font-size:0.8438rem;">${inKg > 0 ? fmtQty(inKg) + ' ک' : '—'}</span><span style="font-size:0.625rem;color:var(--text-muted);">${inKg > 0 ? fmtNum(inKg/1000, 2) + ' تن' : ''}</span></div>
          <div class="kpi-card"><span class="kpi-label">نرخ ضایعات</span><span class="kpi-val mono" style="font-size:0.875rem;color:${rate > 3 ? 'var(--out)' : rate > 1 ? 'var(--waste)' : 'var(--in)'};">${fmtNum(rate, 2)}٪</span><span style="font-size:0.625rem;color:var(--text-muted);">${fmtQty(wasteQty)} کارتن</span></div>
        </div>
        <div class="grid-2">
          <button type="button" class="btn btn-sm btn-primary" onclick="openEntityPeriodReportModal('farm','${escapeJsStr(farmName)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش دوره‌ای</button>
          <button type="button" class="btn btn-sm btn-in" onclick="shareQuickEntityCard('farm','${escapeJsStr(farmName)}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> کارت خلاصه</button>
        </div>
        <div style="font-size:0.75rem;font-weight:800;">سوابق ثبت‌شده (${fmtNum(recs.length)}) <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:600;">(برای مشاهده جزئیات و عکس‌ها لمس کنید)</span></div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${recs.length ? recs.slice(0, 25).map(r => {
            const pc = getRecordAttachedPhotos(r).length;
            const opTxt = r.op === 'in' ? 'ورود' : r.op === 'waste' ? 'ضایعات' : r.op === 'out' ? 'خروج' : 'انتقال';
            const qTxt = r.op === 'waste' ? fmtQty(getRecordWasteEggs(r) / 180) : fmtQty(r.qty);
            return `
            <div class="profile-rec-row" onclick="openRecordPreviewModal('${r.id}')">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>${opTxt} <strong>${qTxt}</strong> کارتن (${escapeHtml(r.cargo || 'ساده')})${r.driver ? ' • ' + escapeHtml(r.driver) : ''}</span>
                ${pc > 0 ? `<span class="photo-cnt-chip"><svg class="ic ic-sm" style="width:11px;height:11px;"><use href="#ic-image"/></svg> ${fmtNum(pc)} عکس</span>` : ''}
              </div>
              <span class="mono" style="color:var(--text-muted);">${toFaDigits(r.date)}</span>
            </div>`;
          }).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);">موردی ثبت نشده است.</div>'}
        </div>
        ${buildEntityPhotoGalleryHTML('farm_' + fKey, collectEntityPhotos(recs, [], farmName), 'گالری کل عکس‌های این مرغداری')}`;
      document.getElementById('farm-profile-modal').classList.remove('hidden');
    }

    function openStocktakeModal() {
      const s = calcStats();
      document.getElementById('st-sys-stock').textContent = fmtQty(s.stock) + ' کارتن';
      document.getElementById('st-real-stock').value = '';
      document.getElementById('st-note').value = '';
      const diffEl = document.getElementById('st-diff-box');
      if (diffEl) { diffEl.className = 'badge'; diffEl.textContent = 'عدد شمارش‌شده را وارد کنید'; }
      document.getElementById('stocktake-modal').classList.remove('hidden');
    }
    function previewStocktakeDiff() {
      const sys = calcStats().stock;
      const real = parseNum(document.getElementById('st-real-stock').value);
      const diff = real - sys;
      const diffEl = document.getElementById('st-diff-box');
      if (!diffEl) return;
      if (Math.abs(diff) < 0.001) {
        diffEl.className = 'badge badge-ok';
        diffEl.textContent = 'موجودی کاملاً تراز است (بدون اختلاف)';
      } else if (diff > 0) {
        diffEl.className = 'badge badge-in';
        diffEl.textContent = `اضافه انبار: +${fmtQty(diff)} کارتن (ثبت تعدیل ورود)`;
      } else {
        diffEl.className = 'badge badge-out';
        diffEl.textContent = `کسری انبار: ${fmtQty(diff)} کارتن (ثبت تعدیل خروج)`;
      }
    }
    function calcCargoBreakdownMap(whId = state.activeWarehouseId) {
      const map = {};
      CARGO_TYPES.forEach(c => { map[c] = 0; });
      const scoped = getScopedRecords(state.records, whId);
      for (const r of scoped) {
        if (!r) continue;
        if (r.isStocktake && r.cargoAdjusts && typeof r.cargoAdjusts === 'object') {
          Object.entries(r.cargoAdjusts).forEach(([ck, cv]) => {
            map[ck] = (map[ck] || 0) + (Number(cv) || 0);
          });
          continue;
        }
        const k = r.cargo || 'ساده';
        if (map[k] === undefined) map[k] = 0;
        if (r.op === 'in') map[k] += Number(r.qty) || 0;
        else if (r.op === 'out') map[k] -= Number(r.qty) || 0;
        else if (r.op === 'transfer' && whId !== 'all') {
          if (r.fromWarehouseId === whId) map[k] -= Number(r.qty) || 0;
          else if (r.toWarehouseId === whId) map[k] += Number(r.qty) || 0;
        } else if (r.op === 'waste' && r.deductStock !== false) {
          map[k] -= getRecordWasteEggs(r) / 180;
        }
      }
      Object.keys(map).forEach(k => { if (Math.abs(map[k]) < 0.0005) map[k] = 0; });
      return map;
    }

    async function submitStocktake(ev) {
      ev.preventDefault();
      const real = Math.max(0, parseNum(document.getElementById('st-real-stock').value));
      const noteUser = document.getElementById('st-note').value.trim();
      const targetWhIds = (state.activeWarehouseId === 'all' && real === 0)
        ? (state.warehouses || []).map(w => w.id)
        : [state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId];

      let created = 0;
      const baseTs = Date.now();
      for (let i = 0; i < targetWhIds.length; i++) {
        const whId = targetWhIds[i];
        const st = calcStats(whId);
        const sys = st.stock;
        const diff = real - sys;
        const cargoMap = calcCargoBreakdownMap(whId);
        const hasCargoImbalance = real === 0 && Object.values(cargoMap).some(v => Math.abs(v) > 0.0005);
        const hasKgLeftover = real === 0 && Math.abs(st.rawTotalKg || 0) > 0.01;

        if (Math.abs(diff) < 0.0005 && !hasCargoImbalance && !hasKgLeftover) continue;

        const cargoAdjusts = {};
        if (real === 0) {
          Object.keys(cargoMap).forEach(c => {
            if (Math.abs(cargoMap[c]) > 0.0005) cargoAdjusts[c] = -cargoMap[c];
          });
        } else {
          cargoAdjusts['ساده'] = diff;
        }

        const rec = {
          id: 'rec_' + (baseTs + i),
          op: diff >= 0 ? 'in' : 'out',
          isStocktake: true,
          stocktakeReal: real,
          kgAdjust: real === 0 ? -(st.rawTotalKg || 0) : 0,
          cargoAdjusts,
          warehouseId: whId,
          date: getShamsiDateEn(0),
          time: getNowTimeEn(),
          qty: Math.abs(diff),
          cargo: 'ساده',
          weight: '',
          driver: '', plate: '', farm: '', seller: '', buyer: '',
          workerCost: 0, workerPaid: true, freightCost: 0, freightPaid: true,
          notes: `تطبیق انبارگردانی (${real === 0 ? 'صفر کردن انبار' : (diff > 0 ? 'اضافه' : 'کسری')})${noteUser ? ' — ' + noteUser : ''}`,
          photoKeys: {}
        };
        state.records.unshift(rec);
        created++;
      }

      if (!created) {
        closeModal('stocktake-modal');
        return showToast('موجودی سیستم با شمارش واقعی کاملاً برابر است');
      }
      bumpChangeCounter();
      await SafeDB.setKV('records', state.records);
      closeModal('stocktake-modal');
      renderDashboard();
      if (state.tab === 'history') renderHistory();
      if (state.tab === 'reports') renderReports();
      showToast(real === 0 ? 'موجودی، وزن و صف انبار به‌طور کامل صفر شد' : 'موجودی انبار با موفقیت تراز شد');
    }

    function renderProfitSummary(recs) {
      const box = document.getElementById('report-profit-body');
      if (!box) return;
      let buyTotal = 0, sellTotal = 0, opsCost = 0, pricedCount = 0;
      for (const r of (recs || [])) {
        if (!r) continue;
        const tp = Number(r.totalPrice) || ((Number(r.unitPrice) || 0) * (Number(r.qty) || 0));
        if (tp > 0) pricedCount++;
        if (r.op === 'in') { buyTotal += tp; opsCost += (Number(r.workerCost) || 0) + (Number(r.freightCost) || 0); }
        else if (r.op === 'out') { sellTotal += tp; opsCost += (Number(r.workerCost) || 0); }
        else if (r.op === 'move') { opsCost += (Number(r.workerCost) || 0); }
        else if (r.op === 'waste') { opsCost += Number(r.wasteLoss) || 0; }
      }
      if (!pricedCount) {
        box.innerHTML = '<div style="font-size:0.7188rem;color:var(--text-muted);text-align:center;">برای مشاهده سود و زیان، هنگام ثبت ورود یا خروج فیلد اختیاری «قیمت فی هر کارتن» را پر کنید.</div>';
        return;
      }
      const fcPeriod = getScopedFixedCostsInReportRange();
      const fixedTotal = fcPeriod.reduce((a, x) => a + (Number(x.amount) || 0), 0);
      const net = sellTotal - buyTotal - opsCost - fixedTotal;
      box.innerHTML = `
        <div class="fin-detail-card">
          <div class="fin-detail-row"><span>جمع فروش (خروجی‌ها):</span><strong class="mono" style="color:var(--in);">${fmtNum(sellTotal)} ت</strong></div>
          <div class="fin-detail-row"><span>جمع خرید (ورودی‌ها):</span><strong class="mono">${fmtNum(buyTotal)} ت</strong></div>
          <div class="fin-detail-row"><span>هزینه‌ها (کارگر، کرایه، خسارت):</span><strong class="mono" style="color:var(--out);">${fmtNum(opsCost)} ت</strong></div>
          <div class="fin-detail-net"><span>سود / زیان خالص:</span><strong class="mono" style="color:${net >= 0 ? 'var(--in)' : 'var(--out)'};">${net >= 0 ? '+' : ''}${fmtNum(net)} تومان</strong></div>
        </div>`;
    }

    async function openPartyStatementPNG(kind, partyName) {
      const isDriver = kind === 'driver';
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const st = isDriver ? calcDriverStats(partyName) : calcBuyerStats(partyName);
      const drvReg = isDriver ? findRegisteredDriver(partyName) : null;
      const drvPhone = isDriver ? getDriverPhone(partyName) : '';
      const drvPlate = isDriver ? (drvReg?.plate || st.lastPlate || '') : '';
      const title = isDriver ? `صورت‌حساب راننده: ${partyName}` : `صورت‌حساب خریدار: ${partyName}`;
      const cargoTypeStr = formatCargoTypesOnly(st.cargoMap, false);
      const partyActItems = (st.recs && st.recs.length) ? st.recs : (st.mds || []);
      const rows = [
        ['طرف حساب', partyName],
        ...(isDriver ? [['شماره تماس راننده', drvPhone ? toFaDigits(drvPhone) : 'ثبت نشده']] : []),
        ...(isDriver && drvPlate ? [['پلاک خودرو', formatPlateDisplay(drvPlate)]] : []),
        ['تاریخ انجام بارها', formatActivityDateSpan(partyActItems)],
        ['تعداد سرویس', `${fmtNum(isDriver ? st.totalTrips : st.totalOrders)} بار`],
        ['جمع کل کارتن', `${fmtQty(st.totalCartons)} کارتن${st.totalKg > 0 ? ' (' + fmtQty(st.totalKg) + ' کیلو)' : ''}`],
        ...(cargoTypeStr ? [['نوع تخم‌مرغ', cargoTypeStr]] : [])
      ];
      if (isDriver) {
        rows.push(['کرایه بدهکار + بدهی دستی', `${fmtNum(st.freightUnpaid + st.manualTotal)} تومان`]);
        rows.push(['مجموع واریزی‌ها', `${fmtNum(st.paidTotal)} تومان`]);
        rows.push(['مانده نهایی', fmtPlainBalance(st.balance)]);
      } else {
        const totalBuyPrice = st.recs.reduce((a, r) => a + (Number(r.totalPrice) || ((Number(r.unitPrice)||0)*(Number(r.qty)||0))), 0);
        if (totalBuyPrice > 0) rows.push(['جمع مبلغ فاکتورها', `${fmtNum(totalBuyPrice)} تومان`]);
      }

      document.getElementById('psh-title').innerHTML = `<svg class="ic"><use href="#ic-report-share"/></svg> ${escapeHtml(title)}`;
      document.getElementById('psh-text').value = [bp.name || 'CoopStock', title, ...rows.slice(1).map(([k,v]) => `${k}: ${v}`)].join('\n');
      state.shareCard.filename = buildExportFileName('Account-Statement', 'png');
      closeModal(isDriver ? 'driver-profile-modal' : 'buyer-profile-modal');
      document.getElementById('profile-share-modal').classList.remove('hidden');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#1a0709',
        surface: cs.getPropertyValue('--surface').trim() || '#280d11',
        text: cs.getPropertyValue('--text').trim() || '#fdf2f3',
        muted: cs.getPropertyValue('--text-muted').trim() || '#c99ca2',
        border: cs.getPropertyValue('--border').trim() || '#4a1c23',
        accent: cs.getPropertyValue('--accent').trim() || '#e5b887'
      };
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 44, innerW = W - pad * 2;
      const avImg = await loadCanvasImage(bp.logo || '');
      const H = 36 + 150 + 24 + rows.length * 70 + 114;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, 8);

      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 150, 24);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.stroke();
      if (avImg) drawCoverImage(ctx, avImg, W - pad - 120, y + 25, 100, 100, 20);
      else drawRoosterLogoCanvas(ctx, W - pad - 110, y + 30, 0.74, C.accent);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.accent; ctx.font = `800 32px ${fontBase}`;
      ctx.fillText(isDriver ? 'صورت‌حساب رسمی راننده' : 'فاکتور و صورت‌حساب خریدار', W - pad - 140, y + 56);
      ctx.fillStyle = C.muted; ctx.font = `700 21px ${fontBase}`;
      ctx.fillText(`${getBusinessFullTitle()} • ${partyName}`, W - pad - 140, y + 102);

      y += 174;
      rows.forEach(([k, v]) => {
        drawRoundRect(ctx, pad, y, innerW, 58, 14);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent; ctx.font = `800 20px ${fontBase}`;
        ctx.fillText(k + ':', W - pad - 20, y + 29);
        ctx.fillStyle = C.text; ctx.font = `700 21px ${fontBase}`;
        ctx.fillText(String(v).slice(0, 56), W - pad - 245, y + 29);
        y += 70;
      });
      drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'صورت‌حساب رسمی طرف حساب', partyName);

      const dataUrl = canvas.toDataURL('image/png');
      state.shareCard.dataUrl = dataUrl;
      const img = document.getElementById('psh-preview-img');
      if (img) img.src = dataUrl;
      try { canvas.toBlob(b => { state.shareCard.blob = b; }, 'image/png'); } catch (e) { state.shareCard.blob = null; }
    }

    function exportBackupJSON() {
      state.settings.lastBackupAt = Date.now();
      state.settings.changesSinceBackup = 0;
      SafeDB.setKV('settings', state.settings);

      // جمع‌آوری کامل و بدون حذف تمام عکس‌های base64 از state.photos، رکوردها، واریزی‌ها و عکس سازنده
      const fullPhotos = { ...(state.photos || {}) };
      const exportedRecords = state.records.map(r => {
        const rec = { ...r, photoKeys: { ...(r.photoKeys || {}) } };
        const slots = ['cargo', 'bill', 'weighbridge', 'exit'];
        slots.forEach(slot => {
          const pk = rec.photoKeys[slot];
          const dataUrl = (pk && fullPhotos[pk]) || rec[slot + 'Photo'] || (rec.photos && rec.photos[slot]) || '';
          if (dataUrl && typeof dataUrl === 'string' && dataUrl.startsWith('data:image')) {
            const finalKey = pk || `${rec.id}_${slot}`;
            fullPhotos[finalKey] = dataUrl;
            rec.photoKeys[slot] = finalKey;
          }
        });
        return rec;
      });
      const exportedPayments = state.payments.map(p => {
        const pay = { ...p };
        const dataUrl = (pay.photoKey && fullPhotos[pay.photoKey]) || pay.receiptPhoto || pay.photo || '';
        if (dataUrl && typeof dataUrl === 'string' && dataUrl.startsWith('data:image')) {
          const finalKey = pay.photoKey || `${pay.id}_slip`;
          fullPhotos[finalKey] = dataUrl;
          pay.photoKey = finalKey;
        }
        return pay;
      });

      const imgCount = Object.keys(fullPhotos).filter(k => typeof fullPhotos[k] === 'string' && fullPhotos[k].startsWith('data:image')).length
        + (state.settings.creatorPhoto && state.settings.creatorPhoto.startsWith('data:image') ? 1 : 0);

      const payload = {
        version: APP_VERSION, exportedAt: new Date().toISOString(),
        settings: state.settings, businessProfile: state.businessProfile, warehouses: state.warehouses,
        records: exportedRecords, payments: exportedPayments,
        drivers: state.drivers, workers: state.workers, buyers: state.buyers, buyerReceipts: state.buyerReceipts, manualDebts: state.manualDebts, cheques: state.cheques, fixedCosts: state.fixedCosts, trash: state.trash, templates: state.templates, containers: state.containers, coldLogs: state.coldLogs, auditLogs: state.auditLogs, photos: fullPhotos
      };
      downloadFile(JSON.stringify(payload, null, 2), buildExportFileName('Backup', 'json'), 'application/json');
      renderBackupBanner(); renderSettings();
      showToast(`فایل بکاپ کامل ذخیره شد (${fmtNum(exportedRecords.length)} ثبت و ${fmtNum(imgCount)} تصویر)`);
    }
    function importBackupJSON(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data.settings) state.settings = { ...DEFAULT_SETTINGS, ...data.settings, rates: { ...DEFAULT_SETTINGS.rates, ...(data.settings.rates || {}) } };
          const restoredPhotos = {};
          // بازیابی نقشه عکس‌ها از کلیدهای photos یا images (پشتیبانی از بکاپ‌های قدیمی و جدید)
          [data.photos, data.images].forEach(map => {
            if (map && typeof map === 'object') {
              Object.entries(map).forEach(([k, v]) => {
                if (typeof v === 'string' && v.startsWith('data:image')) restoredPhotos[k] = v;
              });
            }
          });

          // بازیابی رکوردها و استخراج هرگونه عکس جاسازی‌شده داخل رکوردها
          if (Array.isArray(data.records)) {
            state.records = data.records.map((r, idx) => {
              const rec = { ...r, id: r.id || ('rec_imp_' + Date.now() + '_' + idx), photoKeys: { ...(r.photoKeys || {}) } };
              const fieldMap = [
                ['cargo', rec.cargoPhoto || (rec.photos && rec.photos.cargo) || rec.photo],
                ['bill', rec.billPhoto || rec.wastePhoto || (rec.photos && (rec.photos.bill || rec.photos.waste))],
                ['weighbridge', rec.weighbridgePhoto || rec.scalePhoto || (rec.photos && (rec.photos.weighbridge || rec.photos.scale))],
                ['exit', rec.exitPhoto || (rec.photos && rec.photos.exit)]
              ];
              fieldMap.forEach(([slot, embedded]) => {
                if (typeof embedded === 'string' && embedded.startsWith('data:image')) {
                  const pk = rec.photoKeys[slot] || `${rec.id}_${slot}`;
                  restoredPhotos[pk] = embedded;
                  rec.photoKeys[slot] = pk;
                }
              });
              return rec;
            });
          }

          // بازیابی واریزی‌ها و استخراج عکس فیش جاسازی‌شده در صورت وجود
          if (Array.isArray(data.payments)) {
            state.payments = data.payments.map((p, idx) => {
              const pay = { ...p, id: p.id || ('pay_imp_' + Date.now() + '_' + idx) };
              const embedded = pay.receiptPhoto || pay.photo || '';
              if (typeof embedded === 'string' && embedded.startsWith('data:image')) {
                const pk = pay.photoKey || `${pay.id}_slip`;
                restoredPhotos[pk] = embedded;
                pay.photoKey = pk;
              }
              return pay;
            });
          }

          if (data.businessProfile && typeof data.businessProfile === 'object') state.businessProfile = { ...DEFAULT_BUSINESS_PROFILE, ...data.businessProfile };
          if (Array.isArray(data.warehouses) && data.warehouses.length) state.warehouses = data.warehouses;
          if (Array.isArray(data.drivers)) state.drivers = data.drivers;
          if (Array.isArray(data.workers)) state.workers = data.workers;
          if (Array.isArray(data.buyers)) state.buyers = data.buyers;
          if (Array.isArray(data.buyerReceipts)) state.buyerReceipts = data.buyerReceipts;
          if (Array.isArray(data.trash)) state.trash = data.trash;
          if (Array.isArray(data.templates)) state.templates = data.templates;
          if (Array.isArray(data.containers)) state.containers = data.containers;
          if (Array.isArray(data.coldLogs)) state.coldLogs = data.coldLogs;
          if (Array.isArray(data.auditLogs)) state.auditLogs = data.auditLogs;
          if (Array.isArray(data.manualDebts)) state.manualDebts = data.manualDebts;
          if (Array.isArray(data.cheques)) state.cheques = data.cheques;
          if (Array.isArray(data.fixedCosts)) state.fixedCosts = data.fixedCosts;
          state.photos = restoredPhotos;

          // ذخیره کامل و منتظر ماندن برای ثبت قطعی در IndexedDB قبل از رندر UI
          migrateLegacyWorkerData();
          await Promise.all([
            SafeDB.setKV('settings', state.settings), SafeDB.setKV('businessProfile', state.businessProfile), SafeDB.setKV('warehouses', state.warehouses), SafeDB.setKV('records', state.records),
            SafeDB.setKV('payments', state.payments), SafeDB.setKV('drivers', state.drivers), SafeDB.setKV('workers', state.workers), SafeDB.setKV('buyers', state.buyers),
            SafeDB.setKV('manualDebts', state.manualDebts),
            SafeDB.setKV('buyerReceipts', state.buyerReceipts), SafeDB.setKV('trash', state.trash), SafeDB.setKV('cheques', state.cheques), SafeDB.setKV('fixedCosts', state.fixedCosts), SafeDB.setKV('templates', state.templates), SafeDB.setKV('containers', state.containers), SafeDB.setKV('coldLogs', state.coldLogs), SafeDB.setKV('auditLogs', state.auditLogs), SafeDB.setKV('photos', state.photos)
          ]);

          const restoredImgCount = Object.keys(state.photos).length
            + (state.settings.creatorPhoto && state.settings.creatorPhoto.startsWith('data:image') ? 1 : 0);

          applyTheme(state.settings.theme, { auto: !state.settings.themeManual });
        setTimeout(() => { CoopGeoSmart.applySmartAuto({ force: false, notify: false }); }, 450);
          buildAutocompleteIndex();
          renderWarehouseSwitcherBar();
          renderDashboard(); renderHistory(); renderReports(); renderSettings();
          showToast(`پشتیبان بازیابی شد (${fmtNum(state.records.length)} ثبت و ${fmtNum(restoredImgCount)} تصویر)`);
        } catch (e) { showToast('فایل بکاپ نامعتبر است'); }
      };
      reader.readAsText(file);
      try { input.value = ''; } catch (e) {}
    }

    /* تصویر سازنده در نسخه ۸.۱۰.۱۰ به‌صورت ثابت و غیرقابل‌تغییر قفل شده است */

