/* =========================================================================
       ۱۳. گزارش‌ها، PDF و اکسل CSV
       ========================================================================= */
    function setReportSubTab(t) {
      state.reportSubTab = t;
      ['summary','finance','workers','drivers','buyers','farms','waste'].forEach(k => {
        document.getElementById('rtab-' + k)?.classList.toggle('active', k === t);
        document.getElementById('rep-pane-' + k)?.classList.toggle('hidden', k !== t);
      });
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
                ${p.photoKey ? `<button type="button" class="btn btn-xs btn-secondary" onclick="viewPhotoByKey('${p.photoKey}','فیش واریزی ${escapeHtml(p.target === 'driver' ? p.driver : getWorkerDisplayNameById(p.workerId))}','${escapeHtml(normDateEn(p.date).replace(/\//g, '-') + '-فیش-واریزی-' + (p.target === 'driver' ? p.driver : 'کارگران'))}')">فیش</button>
                <button type="button" class="btn btn-xs btn-primary" onclick="downloadPhotoByKey('${p.photoKey}','${escapeHtml(normDateEn(p.date).replace(/\//g, '-') + '-فیش-واریزی-' + (p.target === 'driver' ? p.driver : 'کارگران'))}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود فیش</button>` : ''}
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
