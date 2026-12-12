    /* =========================================================================
       ماژول مدیریت پیمانکار / کارگر ارشد و صورت‌حساب دوره‌ای کارگران — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    function isDeductionCategory(cat) {
      return String(cat || '').includes('کسر') || String(cat || '').includes('جریمه');
    }
    function calcManualDebtSignedAmount(d) {
      if (!d) return 0;
      const amt = Math.abs(Number(d.amount) || 0);
      return isDeductionCategory(d.category) ? -amt : amt;
    }
    function getDefaultWorker() {
      if (!Array.isArray(state.workers) || !state.workers.length) return null;
      return state.workers.find(w => w && w.isDefault) || state.workers[0];
    }
    function getWorkerById(id) {
      if (!id || id === 'all') return getDefaultWorker();
      return (state.workers || []).find(w => w && w.id === id) || getDefaultWorker();
    }
    function getWorkerDisplayNameById(id) {
      if (!id || id === 'all') {
        const def = getDefaultWorker();
        return def ? def.name : 'کارگران (تیم انبار)';
      }
      const w = (state.workers || []).find(x => x && x.id === id);
      if (w) return w.name;
      const def = getDefaultWorker();
      return def ? def.name : 'کارگران (تیم انبار)';
    }
    function matchesWorkerScope(item, workerId) {
      if (!workerId || workerId === 'all') return true;
      const def = getDefaultWorker();
      const itemWId = item && item.workerId ? item.workerId : (def ? def.id : '');
      return itemWId === workerId;
    }

    function renderEntryWorkerPicker() {
      const wrap = document.getElementById('f-worker-picker-wrap');
      const grid = document.getElementById('f-worker-picker-grid');
      if (!wrap || !grid) return;
      if (!state.workers || state.workers.length <= 1) {
        wrap.classList.add('hidden');
        state.form.workerId = getDefaultWorker()?.id || '';
        return;
      }
      wrap.classList.remove('hidden');
      if (!state.form.workerId || !state.workers.some(w => w.id === state.form.workerId)) {
        state.form.workerId = getDefaultWorker()?.id || state.workers[0].id;
      }
      grid.innerHTML = state.workers.map(w => `
        <button type="button" class="choice-btn ${state.form.workerId === w.id ? 'active' : ''}" onclick="state.form.workerId='${w.id}';renderEntryWorkerPicker()">${escapeHtml(w.name)}</button>`).join('');
    }

    /* --- مدیریت چند حساب بانکی مجزا برای پیمانکار + ارسال مستقیم به شبکه‌های اجتماعی (نسخه ۸.۱۰.۱۰) --- */
    function normalizeCardDigits(raw) {
      return toEnDigits(String(raw || '')).replace(/[^0-9]/g, '');
    }
    function formatCardGrouped(raw) {
      const d = normalizeCardDigits(raw);
      if (d.length === 16) return d.replace(/(\d{4})(?=\d)/g, '$1-');
      return toEnDigits(String(raw || '')).trim();
    }
    function ltrSafeText(val) {
      const s = String(val || '').trim();
      if (!s) return '';
      return '\u2066\u200E' + s + '\u2069';
    }
    function normalizeIbanClean(raw) {
      const s = toEnDigits(String(raw || '')).replace(/\s+/g, '').toUpperCase();
      if (!s) return '';
      if (/^\d{24}$/.test(s)) return 'IR' + s;
      return s;
    }
    function getWorkerBankAccounts(w) {
      if (!w) return [];
      if (Array.isArray(w.bankAccounts) && w.bankAccounts.length) return w.bankAccounts;
      if (w.cardNo && String(w.cardNo).trim()) {
        const raw = toEnDigits(String(w.cardNo)).trim();
        const isIban = raw.toUpperCase().startsWith('IR') || raw.replace(/\D/g, '').length >= 22;
        return [{
          id: 'ba_legacy_' + (w.id || '0'),
          bankName: 'سایر',
          holderName: '',
          accountNo: '',
          cardNo: isIban ? '' : raw,
          iban: isIban ? normalizeIbanClean(raw) : ''
        }];
      }
      return [];
    }
    function buildBankAccountShareText(acc, fallbackName) {
      if (!acc) return '';
      const holder = (acc.holderName || fallbackName || 'پیمانکار انبار').trim();
      const lines = [
        '💳 اطلاعات حساب جهت واریز',
        `👤 به نام: ${holder}`,
        `🏦 بانک: ${acc.bankName || 'سایر'}`
      ];
      if (acc.accountNo) lines.push(`🔢 شماره حساب: ${ltrSafeText(toEnDigits(acc.accountNo).trim())}`);
      if (acc.cardNo) lines.push(`💳 شماره کارت: ${ltrSafeText(formatCardGrouped(acc.cardNo))}`);
      if (acc.iban) lines.push(`🌐 شماره شبا: ${ltrSafeText(normalizeIbanClean(acc.iban))}`);
      return lines.join('\n');
    }
    function findBankAccountTarget(workerId, accId, fromDraft = false) {
      if (fromDraft) {
        const acc = (state.workerForm.bankAccounts || []).find(x => x.id === accId);
        const wName = (document.getElementById('wf-name')?.value || '').trim();
        return { acc, wName };
      }
      const w = (state.workers || []).find(x => x && x.id === workerId) || getDefaultWorker();
      const acc = getWorkerBankAccounts(w).find(x => x.id === accId);
      return { acc, wName: w ? w.name : '' };
    }
    function copyTextToClipboard(txt, okMsg = 'کپی شد') {
      if (!txt) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast(okMsg)).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); showToast(okMsg); } catch (e) {}
          document.body.removeChild(ta);
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); showToast(okMsg); } catch (e) {}
        document.body.removeChild(ta);
      }
    }
    async function shareWorkerBankAccount(workerId, accId, fromDraft = false) {
      const { acc, wName } = findBankAccountTarget(workerId, accId, fromDraft);
      if (!acc) return showToast('اطلاعات حساب یافت نشد');
      const txt = buildBankAccountShareText(acc, wName);
      try {
        if (navigator.share) {
          await navigator.share({ title: `اطلاعات حساب ${acc.bankName || ''}`, text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyTextToClipboard(txt, 'اطلاعات حساب کپی شد؛ در پیام‌رسان ارسال کنید');
    }
    function copyWorkerBankAccount(workerId, accId, fromDraft = false) {
      const { acc, wName } = findBankAccountTarget(workerId, accId, fromDraft);
      if (!acc) return showToast('اطلاعات حساب یافت نشد');
      copyTextToClipboard(buildBankAccountShareText(acc, wName), 'اطلاعات حساب کپی شد');
    }

    function buildBankAccountCardHTML(acc, opts = {}) {
      const wid = opts.workerId || '';
      const fromDraft = !!opts.fromDraft;
      const allowEdit = !!opts.allowEdit;
      const holderTag = acc.holderName ? `<span style="font-size:0.6562rem;color:var(--text-muted);">به نام: ${escapeHtml(acc.holderName)}</span>` : '';
      return `
        <div class="bank-acc-card">
          <div class="bank-acc-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-ok" style="font-size:0.6875rem;">${escapeHtml(acc.bankName || 'سایر')}</span>
              ${holderTag}
            </div>
            <button type="button" class="btn btn-xs btn-primary" onclick="shareWorkerBankAccount('${wid}','${acc.id}',${fromDraft})">
              <svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال
            </button>
          </div>
          <div class="bank-acc-lines">
            ${acc.accountNo ? `<div class="bank-acc-line"><span>شماره حساب</span><strong class="ltr mono">${escapeHtml(toEnDigits(acc.accountNo))}</strong></div>` : ''}
            ${acc.cardNo ? `<div class="bank-acc-line"><span>شماره کارت</span><strong class="ltr mono" dir="ltr">${escapeHtml(ltrSafeText(formatCardGrouped(acc.cardNo)))}</strong></div>` : ''}
            ${acc.iban ? `<div class="bank-acc-line"><span>شماره شبا</span><strong class="ltr mono" dir="ltr">${escapeHtml(ltrSafeText(normalizeIbanClean(acc.iban)))}</strong></div>` : ''}
          </div>
          <div class="bank-acc-actions">
            <button type="button" class="btn btn-xs btn-secondary" onclick="copyWorkerBankAccount('${wid}','${acc.id}',${fromDraft})"><svg class="ic ic-sm"><use href="#ic-copy"/></svg> کپی</button>
            ${allowEdit ? `<button type="button" class="btn btn-xs btn-secondary" onclick="openWorkerBankModal('${acc.id}')"><svg class="ic ic-sm"><use href="#ic-edit"/></svg> ویرایش</button>
            <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteDraftBankAccount('${acc.id}')"><svg class="ic ic-sm"><use href="#ic-trash"/></svg> حذف</button>` : ''}
          </div>
        </div>`;
    }

    function renderDraftWorkerBanksList() {
      const box = document.getElementById('wf-bank-list');
      if (!box) return;
      const list = state.workerForm.bankAccounts || [];
      if (!list.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:10px;">هنوز حساب بانکی ثبت نشده است. دکمه «+ افزودن حساب» را بزنید.</div>';
        return;
      }
      box.innerHTML = list.map(acc => buildBankAccountCardHTML(acc, { fromDraft: true, allowEdit: true })).join('');
    }

    function openWorkerBankModal(editBankId = '') {
      state.workerForm.editBankId = editBankId || '';
      const acc = editBankId ? (state.workerForm.bankAccounts || []).find(x => x.id === editBankId) : null;
      document.getElementById('wbm-title').innerHTML = `<svg class="ic"><use href="#ic-wallet"/></svg> ${acc ? 'ویرایش اطلاعات حساب بانکی' : 'افزودن حساب بانکی جدید'}`;
      const bName = acc ? (acc.bankName || 'بانک ملت') : 'بانک ملت';
      document.getElementById('wbm-bank').value = bName;
      document.getElementById('wbm-bank-txt').textContent = bName;
      document.getElementById('wbm-holder').value = acc ? (acc.holderName || '') : '';
      document.getElementById('wbm-account').value = acc ? toEnDigits(acc.accountNo || '') : '';
      document.getElementById('wbm-card').value = acc ? formatCardGrouped(acc.cardNo || '') : '';
      document.getElementById('wbm-iban').value = acc ? normalizeIbanClean(acc.iban || '') : '';
      document.getElementById('worker-bank-modal').classList.remove('hidden');
    }

    function saveWorkerBankAccount(ev) {
      ev.preventDefault();
      const bankName = document.getElementById('wbm-bank').value.trim() || 'سایر';
      const holderName = document.getElementById('wbm-holder').value.trim();
      const accountNo = toEnDigits(document.getElementById('wbm-account').value.trim()).replace(/\s+/g, '');
      const cardNo = normalizeCardDigits(document.getElementById('wbm-card').value);
      const iban = normalizeIbanClean(document.getElementById('wbm-iban').value);
      if (!accountNo && !cardNo && !iban) {
        return showToast('حداقل یکی از شماره حساب، کارت یا شبا را وارد کنید');
      }
      const id = state.workerForm.editBankId || ('ba_' + Date.now() + '_' + Math.floor(Math.random() * 1000));
      const item = { id, bankName, holderName, accountNo, cardNo, iban };
      if (!Array.isArray(state.workerForm.bankAccounts)) state.workerForm.bankAccounts = [];
      const idx = state.workerForm.bankAccounts.findIndex(x => x.id === id);
      if (idx >= 0) state.workerForm.bankAccounts[idx] = item;
      else state.workerForm.bankAccounts.push(item);
      closeModal('worker-bank-modal');
      renderDraftWorkerBanksList();
      showToast('حساب بانکی به لیست اضافه شد (برای نهایی شدن، ذخیره پیمانکار را بزنید)');
    }

    function deleteDraftBankAccount(accId) {
      state.workerForm.bankAccounts = (state.workerForm.bankAccounts || []).filter(x => x.id !== accId);
      renderDraftWorkerBanksList();
      showToast('حساب بانکی حذف شد');
    }

    function getRegionalBankList() {
      const l = getAppLang();
      if (l === 'tr') return TR_BANKS;
      if (l === 'en') return GLOBAL_BANKS;
      return IRAN_BANKS;
    }

    function openBankPickerModal(target = 'worker') {
      state.bankPickerTarget = target || 'worker';
      const s = document.getElementById('bank-picker-search');
      if (s) s.value = '';
      renderBankPickerList();
      document.getElementById('bank-picker-modal').classList.remove('hidden');
    }

    function renderBankPickerList() {
      const box = document.getElementById('bank-picker-list');
      if (!box) return;
      const q = normalizeFaText(document.getElementById('bank-picker-search')?.value || '');
      const cur = state.bankPickerTarget === 'driver'
        ? (document.getElementById('df-bank-name')?.value || '')
        : (document.getElementById('wbm-bank')?.value || '');
      const list = getRegionalBankList();
      const filtered = list.filter(b => !q || normalizeFaText(b).includes(q));
      box.innerHTML = filtered.length ? filtered.map(b => `
        <button type="button" class="bank-picker-opt ${b === cur ? 'active' : ''}" onclick="selectIranBank('${escapeJsStr(b)}')">
          <span>${escapeHtml(b)}</span>
        </button>`).join('') : `<div style="grid-column:1/-1;text-align:center;font-size:0.75rem;color:var(--text-muted);padding:12px;">${t('بانکی با این نام یافت نشد', 'No matching bank found', 'Eşleşen banka bulunamadı')}</div>`;
    }

    function selectIranBank(bankName) {
      if (state.bankPickerTarget === 'driver') {
        const el = document.getElementById('df-bank-name');
        if (el) el.value = bankName;
      } else {
        document.getElementById('wbm-bank').value = bankName;
        document.getElementById('wbm-bank-txt').textContent = bankName;
      }
      closeModal('bank-picker-modal');
    }

    function openWorkerFormModal(editId = '') {
      const w = editId ? state.workers.find(x => x.id === editId) : null;
      const existingBanks = getWorkerBankAccounts(w).map(x => ({ ...x }));
      state.workerForm = { id: w ? w.id : '', bankAccounts: existingBanks, editBankId: '' };
      document.getElementById('wf-title').innerHTML = `<svg class="ic"><use href="#ic-user"/></svg> ${w ? 'ویرایش مشخصات پیمانکار' : 'ثبت کارگر ارشد / پیمانکار جدید'}`;
      document.getElementById('wf-name').value = w ? (w.name || '') : '';
      document.getElementById('wf-phone').value = w ? toFaDigits(w.phone || '') : '';
      document.getElementById('wf-default').checked = w ? !!w.isDefault : (state.workers.length === 0);
      document.getElementById('wf-notes').value = w ? (w.notes || '') : '';
      renderDraftWorkerBanksList();
      document.getElementById('worker-form-modal').classList.remove('hidden');
    }

    function openDefaultOrSelectedWorkerEdit() {
      const targetId = (state.workerRep.workerId && state.workerRep.workerId !== 'all')
        ? state.workerRep.workerId
        : (getDefaultWorker()?.id || '');
      openWorkerFormModal(targetId);
    }

    async function saveWorkerCRM(ev) {
      ev.preventDefault();
      const name = document.getElementById('wf-name').value.trim();
      if (!name) return showToast('نام کارگر ارشد را وارد کنید');
      const id = state.workerForm.id || ('wrk_' + Date.now());
      const isDefault = document.getElementById('wf-default').checked || state.workers.length === 0;
      if (isDefault) state.workers.forEach(x => { if (x) x.isDefault = false; });
      const banks = Array.isArray(state.workerForm.bankAccounts) ? state.workerForm.bankAccounts.map(x => ({ ...x })) : [];
      const firstCardOrIban = banks[0] ? (banks[0].cardNo || banks[0].iban || banks[0].accountNo || '') : '';
      const obj = {
        id, name,
        phone: toEnDigits(document.getElementById('wf-phone').value.trim()),
        cardNo: firstCardOrIban,
        bankAccounts: banks,
        isDefault,
        notes: document.getElementById('wf-notes').value.trim()
      };
      const idx = state.workers.findIndex(x => x.id === id);
      if (idx >= 0) state.workers[idx] = obj; else state.workers.push(obj);
      if (!state.workers.some(x => x.isDefault) && state.workers[0]) state.workers[0].isDefault = true;
      bumpChangeCounter();
      await SafeDB.setKV('workers', state.workers);
      closeModal('worker-form-modal');
      renderEntryWorkerPicker();
      if (state.tab === 'reports') renderWorkersTab();
      if (!document.getElementById('worker-report-modal').classList.contains('hidden')) renderWorkerReportModal();
      showToast('مشخصات کارگر ارشد و حساب‌ها ذخیره شد');
    }

    async function deleteWorkerCRM(id) {
      state.workers = state.workers.filter(w => w.id !== id);
      if (state.workers.length && !state.workers.some(w => w.isDefault)) state.workers[0].isDefault = true;
      bumpChangeCounter();
      await SafeDB.setKV('workers', state.workers);
      renderEntryWorkerPicker();
      renderWorkersTab();
      showToast('پیمانکار حذف شد');
    }

    function migrateLegacyWorkerData() {
      const def = getDefaultWorker();
      if (!def || !def.id) return false;
      let changed = false;
      (state.records || []).forEach(r => {
        if (r && r.op !== 'waste' && !r.isStocktake && !r.workerId && (Number(r.workerCost) || 0) > 0) {
          r.workerId = def.id;
          changed = true;
        }
      });
      (state.manualDebts || []).forEach(m => {
        if (m && m.target !== 'driver' && !m.workerId) {
          m.workerId = def.id;
          changed = true;
        }
      });
      (state.payments || []).forEach(p => {
        if (p && p.target !== 'driver' && !p.workerId) {
          p.workerId = def.id;
          changed = true;
        }
      });
      return changed;
    }

    function calcWorkerStatement(workerId = 'all', fromEn = '', toEn = '', whId = state.activeWarehouseId) {
      const scopedRecs = getScopedRecords(state.records, whId).filter(r => r && r.op !== 'waste' && !r.isStocktake && matchesWorkerScope(r, workerId));
      const scopedWaste = getScopedRecords(state.records, whId).filter(r => r && r.op === 'waste' && r.wasteResp === 'کارگر');
      const scopedPays = getScopedPayments(state.payments, whId).filter(p => p && p.target !== 'driver' && matchesWorkerScope(p, workerId));
      const scopedMds = getScopedManualDebts(state.manualDebts, whId).filter(d => d && d.target !== 'driver' && matchesWorkerScope(d, workerId));
      const activePayIds = new Set((state.payments || []).map(p => p && p.id).filter(Boolean));

      const fNorm = fromEn ? normDateEn(fromEn) : '';
      const tNorm = toEn ? normDateEn(toEn) : '';

      let priorEarned = 0, priorPaidOnRec = 0, priorManual = 0, priorPays = 0;
      let periodEarned = 0, periodPaidOnRec = 0, periodManual = 0, periodPays = 0;
      let totalCartons = 0, totalKg = 0;
      let unpaidJobsCount = 0, unpaidJobsAmount = 0, paidJobsCount = 0, paidJobsAmount = 0;

      const breakdown = {
        van: { label: 'وانت', count: 0, amount: 0 },
        khavar: { label: 'خاور', count: 0, amount: 0 },
        truck: { label: 'کامیون', count: 0, amount: 0 },
        move: { label: 'جابجایی', count: 0, amount: 0 }
      };
      const opBreakdown = {
        in: { label: 'ورود', count: 0, qty: 0, kg: 0, amount: 0 },
        out: { label: 'خروج', count: 0, qty: 0, kg: 0, amount: 0 },
        move: { label: 'جابجایی', count: 0, qty: 0, kg: 0, amount: 0 },
        transfer: { label: 'انتقال', count: 0, qty: 0, kg: 0, amount: 0 }
      };
      const dailyMap = {};
      const periodJobs = [];
      const periodPayList = [];
      const periodMdList = [];

      for (const r of scopedRecs) {
        if (r.op === 'transfer' && whId !== 'all' && r.fromWarehouseId !== whId) continue;
        const d = normDateEn(r.date);
        const wCost = Number(r.workerCost) || 0;
        const q = Number(r.qty) || 0;
        const kg = calcRecordTotalKg(r);
        const settledViaPay = Boolean(r.workerPaid && r.settledByPaymentId && activePayIds.has(r.settledByPaymentId));
        const paidOnSpot = (r.workerPaid && !settledViaPay) ? wCost : 0;

        if (fNorm && d < fNorm) {
          priorEarned += wCost;
          priorPaidOnRec += paidOnSpot;
        } else if (!tNorm || d <= tNorm) {
          periodEarned += wCost;
          periodPaidOnRec += paidOnSpot;
          totalCartons += q;
          totalKg += kg;
          if (r.workerPaid) {
            paidJobsCount++;
            paidJobsAmount += wCost;
          } else {
            unpaidJobsCount++;
            unpaidJobsAmount += wCost;
          }
          if (r.op === 'move') {
            breakdown.move.count++;
            breakdown.move.amount += wCost;
          } else {
            const cat = (r.vehicleCat === 'khavar' || r.vehicleCat === 'truck') ? r.vehicleCat : 'van';
            breakdown[cat].count++;
            breakdown[cat].amount += wCost;
          }
          const opKey = opBreakdown[r.op] ? r.op : 'in';
          opBreakdown[opKey].count++;
          opBreakdown[opKey].qty += q;
          opBreakdown[opKey].kg += kg;
          opBreakdown[opKey].amount += wCost;

          if (!dailyMap[d]) {
            dailyMap[d] = { date: d, count: 0, unpaidCount: 0, paidCount: 0, qty: 0, kg: 0, amount: 0, inCnt: 0, outCnt: 0, moveCnt: 0 };
          }
          dailyMap[d].count++;
          if (r.workerPaid) dailyMap[d].paidCount++; else dailyMap[d].unpaidCount++;
          dailyMap[d].qty += q;
          dailyMap[d].kg += kg;
          dailyMap[d].amount += wCost;
          if (r.op === 'in') dailyMap[d].inCnt++;
          else if (r.op === 'out') dailyMap[d].outCnt++;
          else if (r.op === 'move') dailyMap[d].moveCnt++;

          periodJobs.push(r);
        }
      }

      const workerWaste = { count: 0, totalEggs: 0, cartons: 0, totalLoss: 0 };
      for (const w of scopedWaste) {
        const d = normDateEn(w.date);
        if ((fNorm && d < fNorm) || (tNorm && d > tNorm)) continue;
        const eggs = getRecordWasteEggs(w);
        workerWaste.count++;
        workerWaste.totalEggs += eggs;
        workerWaste.totalLoss += Number(w.wasteLoss) || 0;
      }
      workerWaste.cartons = workerWaste.totalEggs / (Number(state.settings.eggsPerCarton) || 180);

      for (const m of scopedMds) {
        const d = normDateEn(m.date);
        const signed = calcManualDebtSignedAmount(m);
        if (fNorm && d < fNorm) {
          priorManual += signed;
        } else if (!tNorm || d <= tNorm) {
          periodManual += signed;
          periodMdList.push(m);
        }
      }

      for (const p of scopedPays) {
        const d = normDateEn(p.date);
        const amt = Number(p.amount) || 0;
        if (fNorm && d < fNorm) {
          priorPays += amt;
        } else if (!tNorm || d <= tNorm) {
          periodPays += amt;
          periodPayList.push(p);
        }
      }

      const priorBalance = (priorEarned + priorManual) - (priorPaidOnRec + priorPays);
      const totalPeriodPaid = periodPaidOnRec + periodPays;
      const finalBalance = priorBalance + periodEarned + periodManual - totalPeriodPaid;
      const totalJobsCount = breakdown.van.count + breakdown.khavar.count + breakdown.truck.count + breakdown.move.count;
      const dailyRows = Object.values(dailyMap).sort((a, b) => b.date.localeCompare(a.date));

      return {
        priorBalance, periodEarned, periodManual, periodPaidOnRec, periodPays, totalPeriodPaid,
        finalBalance, totalJobsCount, totalCartons, totalKg,
        unpaidJobsCount, unpaidJobsAmount, paidJobsCount, paidJobsAmount,
        breakdown, opBreakdown, dailyRows, workerWaste,
        periodJobs, periodPayList, periodMdList
      };
    }

    function setWorkerPayFilter(mode) {
      state.workerPayFilter = mode || 'all';
      ['all', 'unpaid', 'settled'].forEach(k => {
        const b = document.getElementById('wkf-' + k);
        if (b) b.className = 'btn btn-xs ' + (state.workerPayFilter === k ? (k === 'unpaid' ? 'btn-out' : k === 'settled' ? 'btn-in' : 'btn-primary') : 'btn-secondary');
      });
      renderWorkersTab();
    }

    function renderWorkersTab() {
      const box = document.getElementById('workers-crm-list');
      const sumBox = document.getElementById('workers-smart-summary');
      if (!box) return;
      const q = (document.getElementById('wk-search')?.value || '').trim().toLowerCase();
      const pf = state.workerPayFilter || 'all';
      const list = state.workers || [];

      if (!list.length) {
        const st = calcWorkerStatement('all', '', '');
        if (sumBox) {
          sumBox.classList.remove('hidden');
          sumBox.innerHTML = `<span>${t('سرویس:', 'Jobs:', 'İş:')} <strong class="mono">${fmtNum(st.totalJobsCount)}</strong> • <strong class="mono">${fmtQty(st.totalCartons)} ${t('کارتن', 'cartons', 'koli')}</strong></span><span style="color:${st.finalBalance > 0 ? 'var(--out)' : 'var(--in)'};">${t('مانده:', 'Bal:', 'Bakiye:')} <strong class="mono">${fmtMoney(Math.abs(st.finalBalance), true)}</strong></span>`;
        }
        box.innerHTML = `
          <div class="tx-card tx-acc tx-in">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <strong class="truncate" style="font-size:0.8125rem;">کارگر ارشد / تیم انبار</strong>
                <span class="badge ${st.finalBalance > 0 ? 'badge-out' : 'badge-ok'} mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${st.finalBalance > 0 ? fmtMoney(st.finalBalance, true) : t('تسویه', 'Paid', 'Ödendi')}</span>
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openWorkerReportModal('all')" title="گزارش و ارسال" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openWorkerFormModal()" title="مشاهده و ویرایش مشخصات" aria-label="مشاهده">
                  <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('تعداد سرویس‌ها', 'Total Jobs', 'Toplam İş')}</span>
                  <span class="tx-info-val mono">${fmtNum(st.totalJobsCount)} ${t('سرویس', 'jobs', 'iş')} (${fmtQty(st.totalCartons)} ${t('کارتن', 'c', 'k')})</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('تفکیک عملیات', 'Ops Split', 'İşlem Dağılımı')}</span>
                  <span class="tx-info-val mono" style="font-size:0.6875rem;">${t('ورود', 'In', 'G')}: ${fmtNum(st.opBreakdown.in.count)} • ${t('خروج', 'Out', 'Ç')}: ${fmtNum(st.opBreakdown.out.count)} • ${t('جابجایی', 'Move', 'T')}: ${fmtNum(st.opBreakdown.move.count)}</span>
                </div>
              </div>
              <div class="tx-note-box">نام، موبایل و شماره کارت کارگر ارشد هنوز ثبت نشده است. با ثبت مشخصات، نام ایشان روی تمام گزارش‌ها و صورت‌حساب‌ها درج می‌شود.</div>
              <div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مانده طلب فعلی', 'Current Balance', 'Güncel Bakiye')}</span>
                  <strong class="mono" style="color:${st.finalBalance > 0 ? 'var(--out)' : 'var(--in)'};">${fmtBalanceText(st.finalBalance)}</strong>
                </div>
              </div>
              <div class="tx-actions-bar">
                <button type="button" class="btn btn-xs btn-primary" onclick="openWorkerFormModal()"><svg class="ic ic-sm"><use href="#ic-edit"/></svg> ثبت مشخصات کارگر ارشد</button>
                <button type="button" class="btn btn-xs btn-in" onclick="openWorkerReportModal('all')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش و صورت‌حساب</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openPaymentModal()">واریزی</button>
              </div>
            </div>
          </div>`;
        renderWorkerJobsList();
        return;
      }

      const enriched = list.map(w => ({ w, st: calcWorkerStatement(w.id, '', '') }));
      const filtered = enriched.filter(({ w, st }) => {
        if (q) {
          const hay = `${w.name || ''} ${w.phone || ''} ${w.notes || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (pf === 'unpaid') return st.finalBalance > 0;
        if (pf === 'settled') return st.finalBalance <= 0;
        return true;
      });

      const sumJobs = filtered.reduce((a, x) => a + x.st.totalJobsCount, 0);
      const sumCartons = filtered.reduce((a, x) => a + x.st.totalCartons, 0);
      const sumEarned = filtered.reduce((a, x) => a + x.st.periodEarned, 0);
      const sumPaid = filtered.reduce((a, x) => a + x.st.totalPeriodPaid, 0);
      const sumBal = filtered.reduce((a, x) => a + x.st.finalBalance, 0);
      if (sumBox) {
        sumBox.classList.remove('hidden');
        sumBox.innerHTML = `
          <span>${t('سرویس:', 'Jobs:', 'İş:')} <strong class="mono">${fmtNum(sumJobs)}</strong> • <strong class="mono">${fmtQty(sumCartons)} ${t('کارتن', 'cartons', 'koli')}</strong></span>
          <span>${t('دستمزد:', 'Wages:', 'Ücret:')} <strong class="mono" style="color:var(--accent);">${fmtMoney(sumEarned, true)}</strong> • ${t('پرداختی:', 'Paid:', 'Ödenen:')} <strong class="mono" style="color:var(--in);">${fmtMoney(sumPaid, true)}</strong></span>
          <span style="color:${sumBal > 0 ? 'var(--out)' : 'var(--in)'};">${t('مانده:', 'Balance:', 'Bakiye:')} <strong class="mono">${fmtMoney(Math.abs(sumBal), true)}</strong></span>`;
      }

      if (!filtered.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:18px;">${t('پیمانکاری با این فیلتر یافت نشد.', 'No contractors match this filter.', 'Bu filtreye uyan taşeron bulunamadı.')}</div>`;
        renderWorkerJobsList();
        return;
      }

      box.innerHTML = filtered.map(({ w, st }) => {
        const banks = getWorkerBankAccounts(w);
        const daysCnt = st.dailyRows.length;
        const avgPerDay = daysCnt > 0 ? (st.totalJobsCount / daysCnt).toFixed(1) : '0';
        return `
          <div class="tx-card tx-acc ${w.isDefault ? 'tx-in' : ''}">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <strong class="truncate" style="font-size:0.8125rem;">${escapeHtml(w.name)}</strong>
                <span class="badge ${st.finalBalance > 0 ? 'badge-out' : 'badge-ok'} mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${st.finalBalance > 0 ? fmtMoney(st.finalBalance, true) : t('تسویه', 'Paid', 'Ödendi')}</span>
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openWorkerReportModal('${w.id}')" title="گزارش و ارسال" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openWorkerPayoutModal('${w.id}')" title="حواله حسابدار" aria-label="حواله">
                  <svg class="ic ic-sm"><use href="#ic-wallet"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('سرویس و حجم کار', 'Jobs & Volume', 'İş ve Hacim')}</span>
                  <span class="tx-info-val mono">${fmtNum(st.totalJobsCount)} ${t('سرویس', 'jobs', 'iş')} • ${fmtQty(st.totalCartons)} ${t('کارتن', 'c', 'k')}</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('میانگین روزانه', 'Daily Avg', 'Günlük Ort.')}</span>
                  <span class="tx-info-val mono">${toFaDigits(avgPerDay)} ${t('سرویس/روز', 'jobs/day', 'iş/gün')} (${fmtNum(daysCnt)} ${t('روز', 'd', 'g')})</span>
                </div>
                <div class="tx-info-cell full">
                  <span class="tx-info-lbl">${t('تفکیک سرویس‌ها', 'Operations Breakdown', 'İşlem Dağılımı')}</span>
                  <span class="tx-info-val mono" style="font-size:0.6875rem;">${t('ورود', 'In', 'Giriş')}: ${fmtNum(st.opBreakdown.in.count)} • ${t('خروج', 'Out', 'Çıkış')}: ${fmtNum(st.opBreakdown.out.count)} • ${t('جابجایی', 'Move', 'Taşıma')}: ${fmtNum(st.opBreakdown.move.count)}${st.opBreakdown.transfer.count ? ' • ' + t('انتقال', 'Transfer', 'Transfer') + ': ' + fmtNum(st.opBreakdown.transfer.count) : ''}</span>
                </div>
                ${w.phone ? `<div class="tx-info-cell full">
                  <span class="tx-info-lbl">${t('شماره تماس', 'Phone', 'Telefon')}</span>
                  <a href="tel:${w.phone}" class="tx-info-val ltr mono" style="color:var(--in);text-decoration:none;">${toFaDigits(w.phone)}</a>
                </div>` : ''}
              </div>
              ${banks.length ? `<div style="display:flex;flex-direction:column;gap:6px;">
                ${banks.map(acc => buildBankAccountCardHTML(acc, { workerId: w.id, fromDraft: false, allowEdit: false })).join('')}
              </div>` : ''}
              <div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('کل دستمزد / پرداختی', 'Earned / Paid', 'Hakediş / Ödenen')}</span>
                  <span class="mono" style="font-size:0.7188rem;">${fmtMoney(st.periodEarned, true)} / <strong style="color:var(--in);">${fmtMoney(st.totalPeriodPaid, true)}</strong></span>
                </div>
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مانده طلب فعلی', 'Current Balance', 'Güncel Bakiye')}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="mono" style="color:${st.finalBalance > 0 ? 'var(--out)' : 'var(--in)'};">${fmtBalanceText(st.finalBalance)}</strong>
                    <span class="badge ${st.finalBalance > 0 ? 'badge-debt' : 'badge-ok'}" style="font-size:0.625rem;">${st.finalBalance > 0 ? t('تسویه‌نشده', 'Unpaid', 'Ödenmemiş') : t('تسویه‌شده', 'Settled', 'Ödenmiş')}</span>
                  </div>
                </div>
              </div>
              <div class="tx-actions-bar">
                ${st.finalBalance > 0 ? `<button type="button" class="btn btn-xs btn-in" onclick="quickSettleWorker('${w.id}')">✓ تسویه کامل</button>` : ''}
                <button type="button" class="btn btn-xs btn-in" onclick="openWorkerReportModal('${w.id}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش و تسویه</button>
                <button type="button" class="btn btn-xs btn-primary" onclick="openWorkerPayoutModal('${w.id}')"><svg class="ic ic-sm"><use href="#ic-wallet"/></svg> حواله حسابدار</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openPaymentModalForWorker('${w.id}')">واریزی</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openWorkerFormModal('${w.id}')">ویرایش</button>
                ${list.length > 1 ? `<button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteWorkerCRM('${w.id}')">حذف</button>` : ''}
              </div>
            </div>
          </div>`;
      }).join('');
      renderWorkerJobsList();
    }

    function setWorkerJobOpFilter(op) {
      state.workerJobOpFilter = op || 'all';
      ['all', 'in', 'out', 'move'].forEach(k => {
        const b = document.getElementById('wkj-op-' + k);
        if (b) b.className = 'btn btn-xs ' + (state.workerJobOpFilter === k ? (k === 'in' ? 'btn-in' : k === 'out' ? 'btn-out' : k === 'move' ? 'btn-move' : 'btn-primary') : 'btn-secondary');
      });
      renderWorkerJobsList();
    }

    function setWorkerJobStatusFilter(st) {
      state.workerJobStatusFilter = st || 'all';
      ['all', 'unpaid', 'settled'].forEach(k => {
        const b = document.getElementById('wkj-st-' + k);
        if (b) b.className = 'btn btn-xs ' + (state.workerJobStatusFilter === k ? (k === 'unpaid' ? 'btn-out' : k === 'settled' ? 'btn-in' : 'btn-primary') : 'btn-secondary');
      });
      renderWorkerJobsList();
    }

    async function toggleWorkerJobPaid(recordId) {
      const r = (state.records || []).find(x => x && x.id === recordId);
      if (!r) return;
      r.workerPaid = !r.workerPaid;
      if (!r.workerPaid && r.settledByPaymentId) delete r.settledByPaymentId;
      bumpChangeCounter();
      await SafeDB.setKV('records', state.records);
      logAudit('finance', 'edit', `Worker Paid Toggle (${r.id.slice(-5)}): ${r.workerPaid ? 'Paid' : 'Unpaid'}`);
      renderDashboard(); renderHistory(); renderReports();
      showToast(r.workerPaid ? t('وضعیت کارگر به «تسویه شده» تغییر یافت', 'Marked as Paid', 'Ödendi olarak işaretlendi') : t('وضعیت کارگر به «بدهکار» تغییر یافت', 'Marked as Unpaid', 'Ödenmedi olarak işaretlendi'));
    }

    function buildWorkerJobCardHTML(r, allocMap = null) {
      const fifo = getWorkerJobFifoStatus(r, allocMap);
      const isPaid = fifo.status === 'paid';
      const isPartial = fifo.status === 'partial';
      const wObj = getWorkerById(r.workerId) || getDefaultWorker();
      const wName = wObj ? wObj.name : t('کارگران (تیم انبار)', 'Warehouse Crew', 'Depo Ekibi');
      const totalKg = calcRecordTotalKg(r);
      const cls = r.op === 'in' ? 'tx-in' : r.op === 'out' ? 'tx-out' : r.op === 'transfer' ? 'tx-transfer' : 'tx-move';
      const bdgCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : r.op === 'transfer' ? 'badge-transfer' : 'badge-move';
      const opLbl = r.op === 'in' ? t('ورود', 'In', 'Giriş') : r.op === 'out' ? t('خروج', 'Out', 'Çıkış') : r.op === 'transfer' ? t('انتقال', 'Transfer', 'Transfer') : t('جابه‌جایی', 'Move', 'Taşıma');
      const qtyTxt = Number(r.qty) > 0 ? `${fmtQty(r.qty)} ${t('کارتن', 'c', 'k')}` : '';
      const cargoPhotoKey = (r.photoKeys && r.photoKeys.cargo && state.photos[r.photoKeys.cargo]) ? r.photoKeys.cargo : '';
      const wCost = Number(r.workerCost) || 0;

      return `
        <div class="tx-card tx-acc ${cls}">
          <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
            <div class="tx-acc-main">
              <span class="badge ${bdgCls}" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${opLbl}${qtyTxt ? ' ' + qtyTxt : ''}</span>
              <span class="tx-acc-sub ltr mono">${formatDateForUI(r.date)}</span>
              <span class="sig-status-dot ${isPaid ? 'signed' : ''}" style="${isPaid ? '' : (isPartial ? 'background:var(--waste);' : 'background:var(--out);')}" title="${isPaid ? t('تسویه شده', 'Paid', 'Ödendi') : (isPartial ? t('علی‌الحساب (تسویه جزئی)', 'Partial Paid', 'Kısmi Ödendi') : t('بدهکار', 'Unpaid', 'Ödenmedi'))}"></span>
            </div>
            <div class="tx-acc-actions">
              <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openWorkerJobShareModal('${r.id}')" title="ارسال گزارش کارگری" aria-label="ارسال">
                <svg class="ic ic-sm"><use href="#ic-share"/></svg>
              </button>
              <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openWorkerJobPreviewModal('${r.id}')" title="مشاهده جزئیات سرویس" aria-label="مشاهده">
                <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
              </button>
              <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
            </div>
          </div>
          <div class="tx-acc-body">
            <div class="tx-info-grid">
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('پیمانکار / تیم مسئول', 'Contractor / Crew', 'Taşeron / Ekip')}</span>
                <span class="tx-info-val">${escapeHtml(wName)}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('تاریخ و ساعت', 'Date & Time', 'Tarih & Saat')}</span>
                <span class="tx-info-val ltr mono">${formatDateForUI(r.date)} • ${toFaDigits(r.time || '--')}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${r.op === 'move' ? t('مقیاس کارگری', 'Labor Tier', 'İşçilik Ölçeği') : t('نوع و مدل ماشین', 'Vehicle & Model', 'Araç Tipi')}</span>
                <span class="tx-info-val">${escapeHtml(formatVehicleDisplay(r))}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('مقدار و نوع بار', 'Cargo & Qty', 'Yük ve Miktar')}</span>
                <span class="tx-info-val mono">${qtyTxt ? qtyTxt + ' • ' : ''}${escapeHtml(r.cargo || 'ساده')}${totalKg > 0 ? ' (' + fmtQty(totalKg) + ' ک)' : ''}</span>
              </div>
            </div>
            ${r.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(r.notes))}</div>` : ''}
            <div class="tx-fin-bar">
              <div class="tx-fin-row">
                <span style="color:var(--text-muted);font-weight:700;">${t('دستمزد کارگر', 'Crew Labor Cost', 'Ekip İşçiliği')}</span>
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong class="mono" style="color:var(--accent);">${fmtMoney(wCost)}</strong>
                  <span class="badge ${isPaid ? 'badge-ok' : (isPartial ? 'badge-waste' : 'badge-debt')}" style="font-size:0.625rem;">${isPaid ? (fifo.via === 'fifo' ? t('تسویه خودکار', 'Auto-Settled', 'Oto-Ödendi') : t('تسویه شده', 'Paid', 'Ödendi')) : (isPartial ? t('علی‌الحساب', 'Partial', 'Kısmi') : t('بدهکار', 'Unpaid', 'Ödenmedi'))}</span>
                </div>
              </div>
              ${isPartial ? `
              <div class="tx-fin-row" style="font-size:0.6875rem;">
                <span style="color:var(--in);font-weight:700;">${t('پرداخت‌شده (FIFO):', 'Paid (FIFO):', 'Ödenen:')} <strong class="mono">${fmtMoney(fifo.paid, true)}</strong></span>
                <span style="color:var(--out);font-weight:700;">${t('مانده:', 'Rem:', 'Kalan:')} <strong class="mono">${fmtMoney(fifo.remaining, true)}</strong></span>
              </div>
              <div class="fifo-track"><div class="fifo-fill" style="width:${Math.min(100, Math.round((fifo.paid / Math.max(1, wCost)) * 100))}%;background:var(--waste);"></div></div>` : ''}
            </div>
            ${cargoPhotoKey ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button type="button" class="btn btn-xs btn-secondary" onclick="viewPhotoByKey('${cargoPhotoKey}','عکس بار','${escapeJsStr(buildRecordPhotoFileName(r, 'عکس بار'))}')"><svg class="ic ic-sm"><use href="#ic-image"/></svg> عکس بار</button>
            </div>` : ''}
            <div class="tx-actions-bar">
              <button type="button" class="btn btn-xs btn-secondary" onclick="openWorkerJobPreviewModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-eye"/></svg> مشاهده</button>
              <button type="button" class="btn btn-xs btn-secondary" onclick="openEditModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-edit"/></svg> ویرایش</button>
              <button type="button" class="btn btn-xs btn-in" onclick="openWorkerJobShareModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
              <button type="button" class="btn btn-xs ${r.workerPaid ? 'btn-waste' : 'btn-in'}" onclick="toggleWorkerJobPaid('${r.id}')">${r.workerPaid ? t('بدهکار کن', 'Mark Unpaid', 'Ödenmedi') : t('تسویه شد', 'Mark Paid', 'Ödendi')}</button>
              <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteRecord('${r.id}')">حذف</button>
            </div>
          </div>
        </div>`;
    }

    function openWorkerJobPreviewModal(id) {
      const r = (state.records || []).find(x => x && x.id === id);
      if (!r) return showToast(t('ثبت مورد نظر یافت نشد', 'Record not found', 'Kayıt bulunamadı'));
      const wObj = getWorkerById(r.workerId) || getDefaultWorker();
      const wName = wObj ? wObj.name : t('کارگران (تیم انبار)', 'Warehouse Crew', 'Depo Ekibi');
      const totalKg = calcRecordTotalKg(r);
      const opLbl = r.op === 'in' ? t('تخلیه (ورود بار)', 'Unloading (Stock In)', 'Boşaltma (Giriş)')
        : r.op === 'out' ? t('بارگیری (خروج بار)', 'Loading (Stock Out)', 'Yükleme (Çıkış)')
        : r.op === 'transfer' ? t('انتقال بین انبارها', 'Warehouse Transfer', 'Depo Transferi')
        : t('جابه‌جایی داخلی انبار', 'Internal Move', 'Depo İçi Taşıma');
      const bdgCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : r.op === 'transfer' ? 'badge-transfer' : 'badge-move';
      const wCost = Number(r.workerCost) || 0;
      const cargoPhotoKey = (r.photoKeys && r.photoKeys.cargo && state.photos[r.photoKeys.cargo]) ? r.photoKeys.cargo : '';
      const fnCargo = cargoPhotoKey ? escapeHtml(buildRecordPhotoFileName(r, 'عکس بار')) : '';

      document.getElementById('wjp-title').innerHTML = `<svg class="ic" style="color:var(--in);"><use href="#ic-truck"/></svg> ${escapeHtml(opLbl)}`;
      document.getElementById('wjp-body').innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="badge ${bdgCls}">${escapeHtml(opLbl)}</span>
          <span class="mono ltr" style="font-size:0.75rem;color:var(--text-muted);font-weight:700;">${formatDateForUI(r.date)} • ${toFaDigits(r.time || '--')}</span>
        </div>
        <div class="tx-info-grid">
          <div class="tx-info-cell">
            <span class="tx-info-lbl">${t('پیمانکار / تیم مسئول', 'Contractor / Crew', 'Taşeron / Ekip')}</span>
            <span class="tx-info-val">${escapeHtml(wName)}</span>
          </div>
          <div class="tx-info-cell">
            <span class="tx-info-lbl">${r.op === 'move' ? t('مقیاس کارگری', 'Labor Tier', 'İşçilik Ölçeği') : t('نوع و مدل ماشین', 'Vehicle & Model', 'Araç Tipi')}</span>
            <span class="tx-info-val">${escapeHtml(formatVehicleDisplay(r))}</span>
          </div>
          <div class="tx-info-cell">
            <span class="tx-info-lbl">${t('مقدار و نوع بار', 'Cargo & Qty', 'Yük ve Miktar')}</span>
            <span class="tx-info-val mono">${Number(r.qty) > 0 ? fmtQty(r.qty) + ' ' + t('کارتن', 'cartons', 'koli') + ' • ' : ''}${escapeHtml(r.cargo || 'ساده')}</span>
          </div>
          <div class="tx-info-cell">
            <span class="tx-info-lbl">${t('وزن کل بار', 'Total Weight', 'Toplam Ağırlık')}</span>
            <span class="tx-info-val mono">${totalKg > 0 ? fmtQty(totalKg) + ' ' + t('کیلوگرم', 'kg', 'kg') + ' (' + fmtNum(totalKg / 1000, 2) + ' ' + t('تن', 't', 't') + ')' : t('ثبت نشده', 'Not set', 'Kayıtlı değil')}</span>
          </div>
        </div>
        ${r.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(r.notes))}</div>` : ''}
        <div class="tx-fin-bar">
          <div class="tx-fin-row">
            <span style="color:var(--text-muted);font-weight:700;">${t('دستمزد کارگر', 'Crew Labor Cost', 'Ekip İşçiliği')}</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <strong class="mono" style="font-size:0.875rem;color:var(--accent);">${fmtMoney(wCost)}</strong>
              <span class="badge ${r.workerPaid ? 'badge-ok' : 'badge-debt'}">${r.workerPaid ? t('تسویه شده', 'Paid', 'Ödendi') : t('بدهکار', 'Unpaid', 'Ödenmedi')}</span>
            </div>
          </div>
        </div>
        ${cargoPhotoKey ? `
          <div style="display:flex;flex-direction:column;gap:6px;">
            <span style="font-size:0.7188rem;font-weight:800;color:var(--text-muted);">${t('مستند تصویری بار', 'Cargo Photo', 'Yük Fotoğrafı')}</span>
            <div class="preview-photo-card" onclick="viewPhotoByKey('${cargoPhotoKey}','عکس بار','${fnCargo}')">
              <img src="${state.photos[cargoPhotoKey]}" alt="عکس بار" style="height:170px;" />
              <div class="preview-photo-cap">عکس بار</div>
              <div class="preview-photo-actions-bar" onclick="event.stopPropagation()">
                <button type="button" class="btn btn-xs btn-secondary" onclick="downloadPhotoByKey('${cargoPhotoKey}','${fnCargo}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود</button>
                <button type="button" class="btn btn-xs btn-in" onclick="sharePhotoByKey('${cargoPhotoKey}','عکس بار','${fnCargo}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
              </div>
            </div>
          </div>` : ''}`;

      document.getElementById('wjp-share-btn').onclick = () => { closeModal('worker-job-preview-modal'); openWorkerJobShareModal(r.id); };
      const tpBtn = document.getElementById('wjp-toggle-paid-btn');
      tpBtn.className = 'btn btn-sm ' + (r.workerPaid ? 'btn-waste' : 'btn-primary');
      tpBtn.textContent = r.workerPaid ? t('تغییر به بدهکار', 'Mark Unpaid', 'Ödenmedi Yap') : t('ثبت به‌عنوان تسویه‌شده', 'Mark Paid', 'Ödendi Yap');
      tpBtn.onclick = async () => { await toggleWorkerJobPaid(r.id); openWorkerJobPreviewModal(r.id); };
      document.getElementById('wjp-edit-btn').onclick = () => { closeModal('worker-job-preview-modal'); openEditModal(r.id); };
      document.getElementById('worker-job-preview-modal').classList.remove('hidden');
    }

    function openWorkerJobShareModal(id) {
      const r = (state.records || []).find(x => x && x.id === id);
      if (!r) return showToast(t('ثبت مورد نظر یافت نشد', 'Record not found', 'Kayıt bulunamadı'));
      state.workerJobShare.recordId = id;
      const wageChk = document.getElementById('wjsh-include-wage');
      const phChk = document.getElementById('wjsh-include-photo');
      if (wageChk) wageChk.checked = true;
      if (phChk) phChk.checked = true;
      document.getElementById('worker-job-share-modal').classList.remove('hidden');
      renderWorkerJobShareModal();
    }

    async function renderWorkerJobShareModal() {
      const r = (state.records || []).find(x => x && x.id === state.workerJobShare.recordId);
      if (!r) return;
      const seq = ++state.workerJobShare.renderSeq;
      const includeWage = !!document.getElementById('wjsh-include-wage')?.checked;
      const cargoPhotoSrc = (r.photoKeys && r.photoKeys.cargo && state.photos[r.photoKeys.cargo]) ? state.photos[r.photoKeys.cargo] : '';
      const phWrap = document.getElementById('wjsh-photo-toggle-wrap');
      if (phWrap) phWrap.classList.toggle('hidden', !cargoPhotoSrc);
      const includePhoto = Boolean(cargoPhotoSrc && document.getElementById('wjsh-include-photo')?.checked);

      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getWhById(r.warehouseId);
      const wObj = getWorkerById(r.workerId) || getDefaultWorker();
      const wName = wObj ? wObj.name : t('کارگران (تیم انبار)', 'Warehouse Crew', 'Depo Ekibi');
      const totalKg = calcRecordTotalKg(r);
      const opTitle = r.op === 'in' ? t('گزارش کارکرد تخلیه (ورود بار)', 'Crew Unloading Report (In)', 'Ekip Boşaltma Raporu (Giriş)')
        : r.op === 'out' ? t('گزارش کارکرد بارگیری (خروج بار)', 'Crew Loading Report (Out)', 'Ekip Yükleme Raporu (Çıkış)')
        : r.op === 'transfer' ? t('گزارش کارکرد انتقال بار', 'Crew Transfer Report', 'Ekip Transfer Raporu')
        : t('گزارش کارکرد جابه‌جایی انبار', 'Crew Internal Move Report', 'Ekip İç Taşıma Raporu');

      const rows = [
        [t('پیمانکار / تیم مسئول', 'Contractor / Crew', 'Taşeron / Ekip'), wName],
        [t('تاریخ و ساعت', 'Date & Time', 'Tarih & Saat'), `${formatDateForUI(r.date)} — ${toFaDigits(r.time || '--')}`],
        [r.op === 'move' ? t('مقیاس کارگری', 'Labor Tier', 'İşçilik Ölçeği') : t('نوع و مدل ماشین', 'Vehicle & Model', 'Araç Tipi'), formatVehicleDisplay(r)],
        [t('مقدار و نوع بار', 'Cargo & Qty', 'Yük ve Miktar'), `${Number(r.qty) > 0 ? fmtQty(r.qty) + ' ' + t('کارتن', 'cartons', 'koli') + ' • ' : ''}${r.cargo || 'ساده'}`]
      ];
      if (totalKg > 0) {
        rows.push([t('وزن کل بار', 'Total Weight', 'Toplam Ağırlık'), `${fmtQty(totalKg)} ${t('کیلوگرم', 'kg', 'kg')} (${fmtNum(totalKg / 1000, 2)} ${t('تن', 't', 't')})`]);
      }
      if (includeWage) {
        rows.push([t('دستمزد کارگر', 'Crew Labor Cost', 'Ekip İşçiliği'), `${fmtMoney(r.workerCost || 0)} (${r.workerPaid ? t('تسویه شده', 'Paid', 'Ödendi') : t('بدهکار', 'Unpaid', 'Ödenmedi')})`]);
      }
      if (r.notes) rows.push([t('توضیحات', 'Notes', 'Notlar'), toFaDigits(r.notes)]);

      const headerSub = `${getBusinessFullTitle()} • ${getWarehouseFullTitle(wh)}`;
      const textLines = [
        `👷 ${opTitle}`,
        `🏢 ${headerSub}`,
        '────────────────────',
        ...rows.map(([k, v]) => `• ${k}: ${v}`)
      ];
      document.getElementById('wjsh-text').value = textLines.join('\n');

      // رندر کارت تصویری Ultra-HD 3x PNG اختصاصی کارگران
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        inC: cs.getPropertyValue('--in').trim() || '#34d399',
        outC: cs.getPropertyValue('--out').trim() || '#fb7185',
        moveC: cs.getPropertyValue('--move').trim() || '#a78bfa',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa'
      };
      const opAccent = r.op === 'in' ? C.inC : r.op === 'out' ? C.outC : r.op === 'move' ? C.moveC : C.accent;
      const ltr = isLtr();
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2;

      const [logoImg, cargoImg] = await Promise.all([
        loadCanvasImage(bp.logo || ''),
        includePhoto ? loadCanvasImage(cargoPhotoSrc) : Promise.resolve(null)
      ]);
      if (seq !== state.workerJobShare.renderSeq) return;

      const tmpCtx = document.createElement('canvas').getContext('2d');
      tmpCtx.font = `700 22px ${fontBase}`;
      const wrappedRows = rows.map(([k, v]) => {
        const lines = wrapCanvasLines(tmpCtx, v, innerW - 255);
        return { k, lines, h: Math.max(58, lines.length * 32 + 26) };
      });
      const rowsTotalH = wrappedRows.reduce((a, b) => a + b.h + 10, 0);
      const photoBlockH = cargoImg ? 420 : 0;
      const H = 36 + 148 + 20 + rowsTotalH + (photoBlockH ? 14 + photoBlockH : 0) + 114;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = opAccent; ctx.fillRect(0, 0, W, 8);

      const alignPrimary = ltr ? 'left' : 'right';
      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 148, 24);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = opAccent; ctx.lineWidth = 2.2; ctx.stroke();

      const logoX = ltr ? pad + 20 : W - pad - 118;
      if (logoImg) drawCoverImage(ctx, logoImg, logoX, y + 24, 98, 98, 20);
      else {
        drawRoundRect(ctx, logoX, y + 24, 98, 98, 20);
        ctx.fillStyle = C.surface2; ctx.fill();
        drawRoosterLogoCanvas(ctx, logoX + 12, y + 30, 0.72, opAccent);
      }

      const headTxtX = ltr ? pad + 138 : W - pad - 138;
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = opAccent; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(opTitle, headTxtX, y + 55);
      ctx.fillStyle = C.text; ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(headerSub, headTxtX, y + 100);

      y += 168;
      wrappedRows.forEach(row => {
        drawRoundRect(ctx, pad, y, innerW, row.h, 15);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();

        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(row.k + ':', ltr ? pad + 20 : W - pad - 20, y + 29);

        ctx.fillStyle = C.text; ctx.font = `800 22px ${fontBase}`;
        row.lines.forEach((ln, idx) => {
          ctx.fillText(ln, ltr ? pad + 225 : W - pad - 225, y + 29 + idx * 32);
        });
        y += row.h + 10;
      });

      if (cargoImg) {
        y += 14;
        drawCoverImage(ctx, cargoImg, pad, y, innerW, 380, 18);
        drawRoundRect(ctx, pad, y, innerW, 380, 18);
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();
        drawRoundRect(ctx, pad + 16, y + 334, 160, 32, 10);
        ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff'; ctx.font = `700 17px ${fontBase}`;
        ctx.fillText(t('عکس بار', 'Cargo Photo', 'Yük Fotoğrafı'), pad + 96, y + 350);
      }

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('گزارش اختصاصی کارکرد کارگران', 'Crew Work Report', 'Ekip İş Raporu'), bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 • ${t('گزارش اختصاصی کارکرد کارگران', 'Crew Work Report', 'Ekip İş Raporu')}`, W / 2, H - 28);
      }

      state.workerJobShare.dataUrl = canvas.toDataURL('image/png');
      state.workerJobShare.filename = buildExportFileName('Crew-Job', 'png');
      const imgEl = document.getElementById('wjsh-preview-img');
      if (imgEl) imgEl.src = state.workerJobShare.dataUrl;
      canvas.toBlob(b => { state.workerJobShare.blob = b; }, 'image/png');
    }

    function downloadWorkerJobSharePng() {
      if (!state.workerJobShare.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.workerJobShare.dataUrl;
      a.download = buildExportFileName('Crew-Job', 'png');
      a.click();
      showToast(t('تصویر گزارش سرویس کارگر ذخیره شد', 'Crew job PNG saved', 'Ekip iş PNG kaydedildi'));
    }

    function copyWorkerJobShareText(silent = false) {
      const txt = document.getElementById('wjsh-text')?.value || '';
      if (!txt) return;
      if (silent) {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      } else {
        copyTextToClipboard(txt, t('متن گزارش سرویس کارگر کپی شد', 'Crew job report copied', 'Ekip iş metni kopyalandı'));
      }
    }

    async function shareWorkerJobCardPNG() {
      const txt = document.getElementById('wjsh-text')?.value || '';
      const fname = state.workerJobShare.filename || 'worker-job-report.png';
      try {
        const blob = state.workerJobShare.blob || (state.workerJobShare.dataUrl ? dataUrlToBlob(state.workerJobShare.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'گزارش سرویس کارگر CoopStock', text: txt });
            return;
          }
          await navigator.share({ title: 'گزارش سرویس کارگر CoopStock', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyWorkerJobShareText(true);
      downloadWorkerJobSharePng();
      showToast(t('متن کپی و تصویر گزارش ذخیره شد', 'Text copied & PNG saved', 'Metin kopyalandı ve PNG kaydedildi'));
    }

    // =========================================================================
    // گزارش لیست‌وار فیلترشده سرویس‌ها و بارهای کارگران (نسخه ۸.۱۰.۱۰)
    // =========================================================================
    const _wkjrState = { dataUrl: '', blob: null, filename: 'worker-jobs-list.png' };

    function getFilteredWorkerJobsData() {
      const fromEn = normOptionalDateEn(document.getElementById('rep-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('rep-to')?.value || '');
      const q = (document.getElementById('wkj-search')?.value || '').trim().toLowerCase();
      const opF = state.workerJobOpFilter || 'all';
      const stF = state.workerJobStatusFilter || 'all';

      const allocMap = {};
      if ((state.workers || []).length > 1) {
        (state.workers || []).forEach(w => Object.assign(allocMap, computeWorkerFifoAllocation(w.id).map));
      } else {
        Object.assign(allocMap, computeWorkerFifoAllocation('all').map);
      }

      const jobs = getScopedRecords(state.records).filter(r => {
        if (!r || r.op === 'waste' || r.isStocktake) return false;
        if (r.op === 'transfer' && state.activeWarehouseId !== 'all' && r.fromWarehouseId !== state.activeWarehouseId) return false;
        const d = normDateEn(r.date);
        if (fromEn && d < fromEn) return false;
        if (toEn && d > toEn) return false;
        if (opF !== 'all' && r.op !== opF) return false;
        const stObj = getWorkerJobFifoStatus(r, allocMap);
        if (stF === 'unpaid' && stObj.status === 'paid') return false;
        if (stF === 'settled' && stObj.status !== 'paid') return false;
        if (q) {
          const wObj = getWorkerById(r.workerId) || getDefaultWorker();
          const hay = `${r.date || ''} ${formatVehicleDisplay(r)} ${r.cargo || ''} ${r.notes || ''} ${wObj ? wObj.name : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      return { jobs, allocMap, fromEn, toEn, q, opF, stF };
    }

    function openWorkerJobsListReport() {
      const { jobs, allocMap, fromEn, toEn, q, opF, stF } = getFilteredWorkerJobsData();
      if (!jobs.length) return showToast(t('سرویسی در این فیلتر برای ارسال وجود ندارد', 'No jobs match current filter', 'Bu filtrede kayıt yok'));

      const opLabels = {
        all: t('همه عملیات‌ها', 'All Ops', 'Tüm İşlemler'),
        in: t('فقط ورود', 'Inbound Only', 'Sadece Giriş'),
        out: t('فقط خروج', 'Outbound Only', 'Sadece Çıkış'),
        move: t('فقط جابجایی', 'Internal Moves', 'Sadece Taşıma')
      };
      const stLabels = {
        all: t('همه وضعیت‌ها', 'All Status', 'Tüm Durumlar'),
        unpaid: t('تسویه‌نشده', 'Unpaid', 'Ödenmedi'),
        settled: t('تسویه‌شده', 'Settled', 'Ödendi')
      };
      const dateLbl = (fromEn || toEn)
        ? `${fromEn ? formatDateForUI(fromEn) : t('ابتدا', 'Start', 'Başlangıç')} ${t('تا', 'to', '-')} ${toEn ? formatDateForUI(toEn) : t('امروز', 'Today', 'Bugün')}`
        : t('کل دوره', 'All Time', 'Tüm Dönem');

      const whName = state.activeWarehouseId === 'all' ? t('همه انبارها', 'All Warehouses', 'Tüm Depolar') : getWhById(state.activeWarehouseId).name;
      const pillsBox = document.getElementById('wkjr-filter-pills');
      if (pillsBox) {
        pillsBox.innerHTML = [
          `<span class="badge">${escapeHtml(whName)}</span>`,
          `<span class="badge">${escapeHtml(opLabels[opF] || opF)}</span>`,
          `<span class="badge">${escapeHtml(stLabels[stF] || stF)}</span>`,
          `<span class="badge mono">${escapeHtml(dateLbl)}</span>`,
          ...(q ? [`<span class="badge">🔍 ${escapeHtml(q)}</span>`] : [])
        ].join('');
      }

      const sumCartons = jobs.reduce((a, r) => a + (Number(r.qty) || 0), 0);
      const sumCost = jobs.reduce((a, r) => a + (Number(r.workerCost) || 0), 0);
      const sumUnpaid = jobs.reduce((a, r) => a + (getWorkerJobFifoStatus(r, allocMap).remaining || 0), 0);

      const opShort = (op) => op === 'in' ? t('ورود', 'In', 'Giriş') : op === 'out' ? t('خروج', 'Out', 'Çıkış') : op === 'move' ? t('جابجایی', 'Move', 'Taşıma') : t('انتقال', 'Trans', 'Trans');
      const lines = [
        `📋 ${t('گزارش لیست سرویس‌های کارگران', 'Worker Jobs List Report', 'İşçi Servis Listesi')}`,
        `🏢 ${whName} | 📅 ${dateLbl}`,
        `🔎 ${opLabels[opF] || opF} • ${stLabels[stF] || stF}${q ? ' • ' + q : ''}`,
        `────────────────────`,
        ...jobs.map((r, i) => {
          const stObj = getWorkerJobFifoStatus(r, allocMap);
          const stMark = stObj.status === 'paid' ? '✅' : '🔴';
          const veh = formatVehicleDisplay(r) || '—';
          return `${toFaDigits(i + 1)}. ${formatDateForUI(r.date)} | ${opShort(r.op)} ${fmtQty(r.qty)} ${t('کارتن', 'c', 'k')} | ${veh} | ${fmtMoney(r.workerCost || 0, true)} ${stMark}`;
        }),
        `────────────────────`,
        `📦 ${t('جمع:', 'Total:', 'Toplam:')} ${fmtNum(jobs.length)} ${t('سرویس', 'jobs', 'iş')} • ${fmtQty(sumCartons)} ${t('کارتن', 'cartons', 'koli')}`,
        `💰 ${t('جمع دستمزد:', 'Total Wages:', 'Toplam Ücret:')} ${fmtMoney(sumCost)}`,
        ...(sumUnpaid > 0 ? [`🔴 ${t('مانده بدهکار:', 'Unpaid:', 'Kalan:')} ${fmtMoney(sumUnpaid)}`] : [`✅ ${t('وضعیت: تسویه‌شده', 'Status: Settled', 'Durum: Ödendi')}`])
      ];
      document.getElementById('wkjr-text').value = lines.join('\n');

      // Render Ultra-HD 3x PNG list card
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inC: cs.getPropertyValue('--in').trim() || '#34d399',
        outC: cs.getPropertyValue('--out').trim() || '#fb7185'
      };
      const fontBase = isLtr() ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const maxRows = Math.min(jobs.length, 32);
      const W = 960, rowH = 44, headH = 215, footH = 148;
      const H = headH + (maxRows * rowH) + (jobs.length > maxRows ? 38 : 0) + footH;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.inC; ctx.fillRect(0, 0, W, 8);
      drawRoundRect(ctx, 28, 28, W - 56, H - 56, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.5; ctx.stroke();

      const align = isLtr() ? 'left' : 'right';
      const xStart = isLtr() ? 56 : W - 56;
      const xEnd = isLtr() ? W - 56 : 56;
      ctx.textAlign = align;
      ctx.fillStyle = C.inC; ctx.font = `800 26px ${fontBase}`;
      ctx.fillText(t('لیست سرویس‌ها و بارهای کارگران', 'Worker Jobs List', 'İşçi Servis Listesi'), xStart, 78);
      ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
      ctx.fillText(`${whName}  •  ${dateLbl}  •  ${opLabels[opF] || opF}  •  ${stLabels[stF] || stF}`, xStart, 112);

      // Summary bar
      drawRoundRect(ctx, 50, 132, W - 100, 56, 14);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = C.text; ctx.font = `800 19px ${fontBase}`;
      ctx.fillText(`${fmtNum(jobs.length)} ${t('سرویس', 'jobs', 'iş')}   •   ${fmtQty(sumCartons)} ${t('کارتن', 'c', 'k')}   •   ${t('دستمزد:', 'Wages:', 'Ücret:')} ${fmtMoney(sumCost, true)}`, W / 2, 167);

      let y = headH;
      for (let i = 0; i < maxRows; i++) {
        const r = jobs[i];
        const stObj = getWorkerJobFifoStatus(r, allocMap);
        if (i % 2 === 0) {
          drawRoundRect(ctx, 50, y - 26, W - 100, rowH - 6, 10);
          ctx.fillStyle = C.surface2; ctx.fill();
        }
        ctx.textAlign = align;
        ctx.fillStyle = C.text; ctx.font = `700 17px ${fontBase}`;
        const rowTxt = `${toFaDigits(i + 1)}.  ${formatDateForUI(r.date)}  •  ${opShort(r.op)} ${fmtQty(r.qty)} ${t('کارتن', 'c', 'k')}  •  ${formatVehicleDisplay(r) || '—'}`;
        ctx.fillText(rowTxt, xStart, y);
        ctx.textAlign = isLtr() ? 'right' : 'left';
        ctx.fillStyle = stObj.status === 'paid' ? C.inC : C.outC;
        ctx.font = `800 17px ${fontBase}`;
        ctx.fillText(`${fmtMoney(r.workerCost || 0, true)} ${stObj.status === 'paid' ? '✓' : '●'}`, xEnd, y);
        y += rowH;
      }
      if (jobs.length > maxRows) {
        ctx.textAlign = 'center'; ctx.fillStyle = C.muted; ctx.font = `700 16px ${fontBase}`;
        ctx.fillText(`+ ${fmtNum(jobs.length - maxRows)} ${t('مورد دیگر (لیست کامل در متن گزارش)', 'more items in text', 'kayıt daha (tam metinde)')}`, W / 2, y + 6);
      }

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H - 36, 50, C, fontBase, t('لیست سرویس‌ها و بارهای کارگران', 'Worker Jobs List', 'İşçi Servis Listesi'), dateLbl);
      } else {
        ctx.textAlign = 'center'; ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v${APP_VERSION}  •  ${dateLbl}`, W / 2, H - 46);
      }

      _wkjrState.dataUrl = canvas.toDataURL('image/png');
      _wkjrState.filename = buildExportFileName('Crew-Jobs-List', 'png');
      const imgEl = document.getElementById('wkjr-preview-img');
      if (imgEl) imgEl.src = _wkjrState.dataUrl;
      canvas.toBlob(b => { _wkjrState.blob = b; }, 'image/png');
      openModal('worker-jobs-report-modal');
    }

    function downloadWorkerJobsListPng() {
      if (!_wkjrState.dataUrl) return;
      const a = document.createElement('a'); a.href = _wkjrState.dataUrl; a.download = buildExportFileName('Crew-Jobs-List', 'png'); a.click();
      showToast('عکس لیست سرویس‌ها ذخیره شد');
    }
    function copyWorkerJobsListText() {
      copyTextToClipboard(document.getElementById('wkjr-text')?.value || '', 'متن لیست کپی شد');
    }
    async function shareWorkerJobsListReport() {
      const txt = document.getElementById('wkjr-text')?.value || '';
      try {
        const blob = _wkjrState.blob || (_wkjrState.dataUrl ? dataUrlToBlob(_wkjrState.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], _wkjrState.filename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'لیست سرویس‌های کارگران', text: txt });
            return;
          }
          await navigator.share({ title: 'لیست سرویس‌های کارگران', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyWorkerJobsListText();
      downloadWorkerJobsListPng();
    }

    function renderWorkerJobsList() {
      const box = document.getElementById('workers-jobs-list');
      const sumBox = document.getElementById('workers-jobs-summary');
      const cntBadge = document.getElementById('wkj-count-badge');
      if (!box) return;

      const fromEn = normOptionalDateEn(document.getElementById('rep-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('rep-to')?.value || '');
      const q = (document.getElementById('wkj-search')?.value || '').trim().toLowerCase();
      const opF = state.workerJobOpFilter || 'all';
      const stF = state.workerJobStatusFilter || 'all';

      // محاسبه تخصیص خودکار واریزی‌ها (FIFO) برای هر پیمانکار
      const allocMap = {};
      const workerIds = new Set(['all', ...(state.workers || []).map(w => w.id)]);
      if ((state.workers || []).length > 1) {
        (state.workers || []).forEach(w => Object.assign(allocMap, computeWorkerFifoAllocation(w.id).map));
      } else {
        Object.assign(allocMap, computeWorkerFifoAllocation('all').map);
      }

      const jobs = getScopedRecords(state.records).filter(r => {
        if (!r || r.op === 'waste' || r.isStocktake) return false;
        if (r.op === 'transfer' && state.activeWarehouseId !== 'all' && r.fromWarehouseId !== state.activeWarehouseId) return false;
        const d = normDateEn(r.date);
        if (fromEn && d < fromEn) return false;
        if (toEn && d > toEn) return false;
        if (opF !== 'all' && r.op !== opF) return false;
        const stObj = getWorkerJobFifoStatus(r, allocMap);
        if (stF === 'unpaid' && stObj.status === 'paid') return false;
        if (stF === 'settled' && stObj.status !== 'paid') return false;
        if (q) {
          const wObj = getWorkerById(r.workerId) || getDefaultWorker();
          const hay = `${r.date || ''} ${formatVehicleDisplay(r)} ${r.cargo || ''} ${r.notes || ''} ${wObj ? wObj.name : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (cntBadge) cntBadge.textContent = `${fmtNum(jobs.length)} ${t('سرویس', 'jobs', 'iş')}`;
      const sumCartons = jobs.reduce((a, r) => a + (Number(r.qty) || 0), 0);
      const sumCost = jobs.reduce((a, r) => a + (Number(r.workerCost) || 0), 0);
      const sumUnpaid = jobs.reduce((a, r) => a + (getWorkerJobFifoStatus(r, allocMap).remaining || 0), 0);

      if (sumBox) {
        if (jobs.length) {
          sumBox.classList.remove('hidden');
          sumBox.innerHTML = `
            <span>${t('تعداد:', 'Jobs:', 'İş:')} <strong class="mono">${fmtNum(jobs.length)}</strong> • <strong class="mono">${fmtQty(sumCartons)} ${t('کارتن', 'c', 'k')}</strong></span>
            <span>${t('دستمزد:', 'Wages:', 'Ücret:')} <strong class="mono" style="color:var(--accent);">${fmtMoney(sumCost, true)}</strong> • ${t('بدهکار:', 'Unpaid:', 'Ödenmedi:')} <strong class="mono" style="color:${sumUnpaid > 0 ? 'var(--out)' : 'var(--in)'};">${fmtMoney(sumUnpaid, true)}</strong></span>`;
        } else {
          sumBox.classList.add('hidden');
        }
      }

      if (!jobs.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:18px;">${t('سرویسی با این فیلتر برای کارگران یافت نشد.', 'No crew jobs match this filter.', 'Bu filtreye uyan ekip işi bulunamadı.')}</div>`;
        return;
      }

      box.innerHTML = jobs.map(r => buildWorkerJobCardHTML(r, allocMap)).join('');
    }

    function openPaymentModalForWorker(workerId) {
      openPaymentModal();
      setPayTarget('worker');
      state.payModal.workerId = workerId || (getDefaultWorker()?.id || '');
    }
    function openPaymentForActiveWorker() {
      const wid = (state.workerRep.workerId && state.workerRep.workerId !== 'all') ? state.workerRep.workerId : (getDefaultWorker()?.id || '');
      openPaymentModalForWorker(wid);
      fillCurrentDebtInPay();
    }
    function openManualDebtForActiveWorker() {
      openManualDebtModal();
      setManualDebtTarget('worker');
      state.mdModal.workerId = (state.workerRep.workerId && state.workerRep.workerId !== 'all') ? state.workerRep.workerId : (getDefaultWorker()?.id || '');
    }

    function syncWorkerSigDots() {
      document.getElementById('sig-dot-wk-keeper')?.classList.toggle('signed', !!state.workerRep.keeperSig);
      document.getElementById('sig-dot-wk-worker')?.classList.toggle('signed', !!state.workerRep.workerSig);
    }

    function syncWorkerPeriodBtns(activeKey) {
      ['today', 'week', 'month', 'year', 'all'].forEach(k => {
        const b = document.getElementById('wkp-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === activeKey ? 'btn-primary' : 'btn-secondary');
      });
    }

    function setWorkerReportStatusFilter(mode) {
      state.workerRep.statusFilter = mode || 'all';
      ['all', 'unpaid', 'settled'].forEach(k => {
        const b = document.getElementById('wkr-sf-' + k);
        if (b) b.className = 'btn btn-xs ' + (state.workerRep.statusFilter === k ? (k === 'unpaid' ? 'btn-out' : k === 'settled' ? 'btn-in' : 'btn-primary') : 'btn-secondary');
      });
      renderWorkerReportModal();
    }

    function setWorkerReportPeriod(mode) {
      state.workerRep.period = mode;
      const fEl = document.getElementById('wkr-from');
      const tEl = document.getElementById('wkr-to');
      if (mode === 'today') {
        const t = formatDateForUI(getShamsiDateEn(0));
        if (fEl) fEl.value = t; if (tEl) tEl.value = t;
      } else if (mode === 'week') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-6));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (mode === 'month') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-29));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (mode === 'year') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-364));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else {
        if (fEl) fEl.value = ''; if (tEl) tEl.value = '';
      }
      syncWorkerPeriodBtns(mode);
      renderWorkerReportModal();
    }

    function openWorkerReportModal(workerId = 'all', period = 'week', statusFilter = 'all') {
      state.workerRep.workerId = workerId || 'all';
      state.workerRep.statusFilter = statusFilter || 'all';
      if (!state.workerRep.keeperSig && state.settings.keeperSignature) {
        state.workerRep.keeperSig = state.settings.keeperSignature;
      }
      syncWorkerSigDots();
      ['all', 'unpaid', 'settled'].forEach(k => {
        const b = document.getElementById('wkr-sf-' + k);
        if (b) b.className = 'btn btn-xs ' + (state.workerRep.statusFilter === k ? (k === 'unpaid' ? 'btn-out' : k === 'settled' ? 'btn-in' : 'btn-primary') : 'btn-secondary');
      });
      document.getElementById('worker-report-modal').classList.remove('hidden');
      setWorkerReportPeriod(period);
    }

    function getWorkerPeriodLabel() {
      const m = state.workerRep.period;
      const rawF = (document.getElementById('wkr-from')?.value || '').trim();
      const rawT = (document.getElementById('wkr-to')?.value || '').trim();
      const f = rawF ? normDateEn(rawF) : '';
      const tEnd = rawT ? normDateEn(rawT) : '';
      const allWRecs = getScopedRecords(state.records).filter(r => r && r.op !== 'waste' && !r.isStocktake && matchesWorkerScope(r, state.workerRep.workerId || 'all'));
      const span = getActivityMinMaxDates(allWRecs);
      const fUi = f ? formatDateForUI(f) : (span.minDate ? formatDateForUI(span.minDate) : t('ابتدا', 'Start', 'Başlangıç'));
      const tUi = tEnd ? formatDateForUI(tEnd) : (span.maxDate ? formatDateForUI(span.maxDate) : formatDateForUI(getShamsiDateEn(0)));
      if (m === 'today') return `${t('گزارش روزانه', 'Daily Report', 'Günlük Rapor')} (${tUi})`;
      if (m === 'week') return `${t('گزارش هفتگی', 'Weekly Report', 'Haftalık Rapor')} (${fUi} ${t('تا', 'to', '–')} ${tUi})`;
      if (m === 'month') return `${t('گزارش ماهانه', 'Monthly Report', 'Aylık Rapor')} (${fUi} ${t('تا', 'to', '–')} ${tUi})`;
      if (m === 'year') return `${t('گزارش سالانه', 'Yearly Report', 'Yıllık Rapor')} (${fUi} ${t('تا', 'to', '–')} ${tUi})`;
      if (m === 'all') {
        return span.minDate
          ? `${t('گزارش کل دوره', 'All-Time Report', 'Tüm Dönem Raporu')} (${formatDateForUI(span.minDate)}${span.maxDate && span.maxDate !== span.minDate ? ' ' + t('تا', 'to', '–') + ' ' + formatDateForUI(span.maxDate) : ''})`
          : t('گزارش کل دوره', 'All-Time Report', 'Tüm Zamanlar Raporu');
      }
      return `${fUi} ${t('تا', 'to', '–')} ${tUi}`;
    }

    async function quickSettleWorkerPeriod() {
      const wid = (state.workerRep.workerId && state.workerRep.workerId !== 'all') ? state.workerRep.workerId : (getDefaultWorker()?.id || '');
      const fromEn = normOptionalDateEn(document.getElementById('wkr-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wkr-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const fifoAlloc = computeWorkerFifoAllocation(wid || 'all');
      const unpaidJobs = st.periodJobs.filter(r => (getWorkerJobFifoStatus(r, fifoAlloc.map).remaining || 0) > 0);
      const settleAmt = Math.max(0, Math.round(st.finalBalance > 0 ? st.finalBalance : st.unpaidJobsAmount));
      if (!unpaidJobs.length && settleAmt <= 0) {
        return showToast(t('سرویس تسویه‌نشده یا مانده بدهی در این بازه وجود ندارد', 'No unpaid jobs or balance in this period', 'Bu dönemde ödenmemiş iş veya bakiye yok'));
      }
      const msg = t(
        `تسویه یکجای بازه انجام شود؟\n• مبلغ واریزی ثبتی: ${fmtMoney(settleAmt)}\n• تعداد سرویس‌های علامت‌گذاری‌شده به «تسویه شده»: ${fmtNum(unpaidJobs.length)} سرویس`,
        `Quick-settle this period?\n• Payment amount: ${fmtMoney(settleAmt)}\n• Unpaid jobs marked as Paid: ${unpaidJobs.length}`,
        `Bu dönem toplu kapatılsın mı?\n• Ödeme tutarı: ${fmtMoney(settleAmt)}\n• Ödendi işaretlenecek iş: ${unpaidJobs.length}`
      );
      if (!(await showAppConfirm(msg))) return;

      const payId = 'pay_' + Date.now();
      const pay = {
        id: payId,
        target: 'worker',
        driver: '',
        workerId: wid,
        amount: settleAmt,
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        date: getShamsiDateEn(0),
        time: getNowTimeEn(),
        method: 'شبا',
        notes: `${t('تسویه یکجا', 'Quick Settle', 'Toplu Ödeme')} — ${getWorkerPeriodLabel()} (${fmtNum(unpaidJobs.length)} ${t('سرویس', 'jobs', 'iş')})`,
        photoKey: ''
      };
      if (settleAmt > 0) state.payments.unshift(pay);
      unpaidJobs.forEach(r => {
        r.workerPaid = true;
        if (settleAmt > 0) r.settledByPaymentId = payId;
      });
      bumpChangeCounter();
      await Promise.all([SafeDB.setKV('payments', state.payments), SafeDB.setKV('records', state.records)]);
      logAudit('finance', 'create', `Quick Settle Worker: ${fmtNum(settleAmt)} (${unpaidJobs.length} jobs)`);
      renderDashboard(); renderHistory(); renderReports(); renderWorkerReportModal();
      showToast(t('تسویه یکجای بازه با موفقیت ثبت شد', 'Period settled cleanly!', 'Dönem toplu olarak kapatıldı!'));
    }

    function openWorkerPayoutFromReport() {
      const wid = (state.workerRep.workerId && state.workerRep.workerId !== 'all') ? state.workerRep.workerId : (getDefaultWorker()?.id || '');
      const fromEn = normOptionalDateEn(document.getElementById('wkr-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wkr-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const defaultAmt = st.finalBalance > 0 ? st.finalBalance : st.unpaidJobsAmount;
      openWorkerPayoutModal(wid, defaultAmt, getWorkerPeriodLabel(), st.totalJobsCount, st.totalCartons);
    }

    function openWorkerPayoutModal(workerId = '', presetAmt = null, periodLbl = '', jobsCount = 0, cartons = 0) {
      const wObj = getWorkerById(workerId) || getDefaultWorker();
      const wid = wObj ? wObj.id : 'all';
      const st = calcWorkerStatement(wid, '', '');
      const banks = wObj ? getWorkerBankAccounts(wObj) : [];
      const unpaidWJobs = (st.periodJobs || []).filter(j => j && !j.workerPaid && (Number(j.workerCost) || 0) > 0);
      const targetWJobs = unpaidWJobs.length ? unpaidWJobs : (st.periodJobs || []);
      const autoPeriodLbl = targetWJobs.length
        ? formatActivityDateSpan(targetWJobs)
        : t('مانده کل کارکرد', 'Total Work Balance', 'Toplam İş Bakiyesi');

      state.workerPayout.workerId = wid;
      state.workerPayout.bankId = banks[0] ? banks[0].id : '';
      state.workerPayout.periodLbl = periodLbl || autoPeriodLbl;
      state.workerPayout.jobsCount = jobsCount || (unpaidWJobs.length ? unpaidWJobs.length : st.totalJobsCount);
      state.workerPayout.cartons = cartons || (unpaidWJobs.length ? unpaidWJobs.reduce((a, b) => a + (Number(b.qty) || 0), 0) : st.totalCartons);

      const amt = presetAmt !== null ? Math.max(0, Math.round(presetAmt)) : Math.max(0, Math.round(st.finalBalance > 0 ? st.finalBalance : st.periodEarned));
      document.getElementById('wpo-amount').value = amt > 0 ? fmtNum(amt) : '';
      document.getElementById('wpo-note').value = '';
      document.getElementById('wpo-missing-bank-alert')?.classList.toggle('hidden', banks.length > 0);
      renderWorkerPayoutBankChips(banks);
      document.getElementById('worker-payout-modal').classList.remove('hidden');
      renderWorkerPayoutCard();
    }

    function renderWorkerPayoutBankChips(banks) {
      const wrap = document.getElementById('wpo-bank-picker-wrap');
      const box = document.getElementById('wpo-bank-chips');
      if (!wrap || !box) return;
      if (banks.length <= 1) {
        wrap.classList.add('hidden');
        box.innerHTML = '';
        return;
      }
      wrap.classList.remove('hidden');
      box.innerHTML = banks.map(acc => `
        <button type="button" class="btn btn-xs ${state.workerPayout.bankId === acc.id ? 'btn-primary' : 'btn-secondary'}" onclick="state.workerPayout.bankId='${acc.id}';renderWorkerPayoutBankChips(getWorkerBankAccounts(getWorkerById('${state.workerPayout.workerId}')));renderWorkerPayoutCard()">${escapeHtml(acc.bankName || t('حساب بانکی', 'Bank Account', 'Banka Hesabı'))}</button>`).join('');
    }

    function editWorkerBankFromPayout() {
      const wObj = getWorkerById(state.workerPayout.workerId) || getDefaultWorker();
      closeModal('worker-payout-modal');
      openWorkerFormModal(wObj ? wObj.id : '');
    }

    async function renderWorkerPayoutCard() {
      const seq = ++state.workerPayout.renderSeq;
      setPreviewShimmer('wpo-preview-img', true);
      const wObj = getWorkerById(state.workerPayout.workerId) || getDefaultWorker();
      const wName = wObj ? wObj.name : t('کارگران (تیم انبار)', 'Warehouse Crew', 'Depo Ekibi');
      const banks = wObj ? getWorkerBankAccounts(wObj) : [];
      const acc = banks.find(b => b.id === state.workerPayout.bankId) || banks[0] || null;
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const ltr = isLtr();
      const l = getAppLang();

      const amount = Math.round(parseNum(document.getElementById('wpo-amount')?.value || 0));
      const note = (document.getElementById('wpo-note')?.value || '').trim();
      const stW = calcWorkerStatement(wObj ? wObj.id : 'all', '', '');
      const periodVal = state.workerPayout.periodLbl || formatActivityDateSpan(stW.periodJobs || []);
      const title = t('حواله پرداخت دستمزد کارگران (حواله حسابدار)', 'Crew Wages Payout Order (Accounting)', 'Ekip İşçilik Ödeme Talimatı (Muhasebe)');

      const rows = [
        [t('پیمانکار / کارگر ارشد', 'Contractor / Crew Lead', 'Taşeron / Ekip Başı'), wName],
        [t('شماره تماس', 'Phone Number', 'Telefon'), (wObj && wObj.phone) ? toFaDigits(wObj.phone) : t('ثبت نشده', 'Not set', 'Kayıtlı değil')],
        [t('بازه انجام کارکرد', 'Work Activity Period', 'İşlem Dönemi'), periodVal],
        [t('حجم کارکرد', 'Work Volume', 'İş Hacmi'), `${fmtNum(state.workerPayout.jobsCount)} ${t('سرویس', 'jobs', 'iş')} • ${fmtQty(state.workerPayout.cartons)} ${t('کارتن', 'cartons', 'koli')}`],
        [t('مبلغ قابل پرداخت', 'Payout Amount Due', 'Ödenecek Tutar'), fmtMoney(amount)],
        [t('نام بانک', 'Bank / Provider', 'Banka Adı'), acc?.bankName || t('ثبت نشده', 'Not set', 'Kayıtlı değil')],
        ...(acc?.holderName ? [[t('صاحب حساب', 'Account Holder', 'Hesap Sahibi'), acc.holderName]] : []),
        ...(acc?.cardNo ? [[l === 'fa' ? 'شماره کارت' : (l === 'tr' ? 'Kart No' : 'Card / Zelle'), l === 'fa' ? formatCardGrouped(acc.cardNo) : acc.cardNo, true]] : []),
        ...(acc?.accountNo ? [[t('شماره حساب', 'Account Number', 'Hesap No'), toEnDigits(acc.accountNo).trim(), true]] : []),
        ...(acc?.iban ? [[l === 'fa' ? 'شماره شبا' : (l === 'tr' ? 'TR IBAN' : 'IBAN / Routing'), l === 'fa' ? normalizeIbanClean(acc.iban) : acc.iban, true]] : []),
        ...(note ? [[t('توضیحات', 'Notes', 'Not'), note]] : [])
      ];

      const lines = [
        `💳 ${title}`,
        `🏢 ${getBusinessFullTitle()} — ${getWarehouseFullTitle(wh)}`,
        `📅 ${t('بازه کارکرد:', 'Work Period:', 'Dönem:')} ${periodVal}`,
        '────────────────────',
        ...rows.map(([k, v, forceLtr]) => `• ${k}: ${forceLtr ? ltrSafeText(v) : v}`)
      ];
      const txtEl = document.getElementById('wpo-text');
      if (txtEl) txtEl.value = lines.join('\n');
      state.workerPayout.filename = buildExportFileName('Worker-Payout', 'png');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399'
      };
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2, rowH = 62;
      const H = 36 + 140 + 20 + rows.length * (rowH + 8) + 112;
      const avImg = await loadCanvasImage(bp.logo || '');
      if (seq !== state.workerPayout.renderSeq) return;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.inCol; ctx.fillRect(0, 0, W, 9);

      const xPrimary = ltr ? pad + 126 : W - pad - 126;
      const alignPrimary = ltr ? 'left' : 'right';
      const alignOpposite = ltr ? 'right' : 'left';
      let y = 34;

      drawRoundRect(ctx, pad, y, innerW, 140, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.inCol; ctx.lineWidth = 2.2; ctx.stroke();
      const logoX = ltr ? pad + 20 : W - pad - 110;
      if (avImg) drawCoverImage(ctx, avImg, logoX, y + 25, 90, 90, 18);
      else drawRoosterLogoCanvas(ctx, logoX + 5, y + 26, 0.72, C.inCol);
      const headMaxW = innerW - 156;
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.inCol;
      drawCanvasFittedText(ctx, title, xPrimary, y + 54, headMaxW, '800', 27, fontBase, 19);
      ctx.fillStyle = C.muted;
      drawCanvasFittedText(ctx, `${getBusinessFullTitle()} • ${getWarehouseFullTitle(wh)}`, xPrimary, y + 98, headMaxW, '700', 19, fontBase, 14);
      y += 160;

      rows.forEach(([k, v, forceLtr], idx) => {
        const isMoneyRow = idx === 4;
        drawRoundRect(ctx, pad, y, innerW, rowH, 14);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = isMoneyRow ? C.inCol : C.border;
        ctx.lineWidth = isMoneyRow ? 2 : 1.4;
        ctx.stroke();

        ctx.direction = ltr ? 'ltr' : 'rtl';
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.muted; ctx.font = `700 18.5px ${fontBase}`;
        const labelStr = k + ':';
        const labelW = ctx.measureText(labelStr).width;
        ctx.fillText(labelStr, ltr ? pad + 20 : W - pad - 20, y + rowH / 2);

        ctx.save();
        if (forceLtr) ctx.direction = 'ltr';
        ctx.textAlign = alignOpposite;
        ctx.fillStyle = isMoneyRow ? C.inCol : C.text;
        const valMaxW = Math.max(220, innerW - labelW - 56);
        drawCanvasFittedText(ctx, String(v), ltr ? W - pad - 20 : pad + 20, y + rowH / 2, valMaxW, isMoneyRow ? '800' : '700', isMoneyRow ? 23 : 19, fontBase, 13.5);
        ctx.restore();
        y += rowH + 8;
      });

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('رسید تسویه دستمزد کارگر', 'Worker Wage Payout Slip', 'İşçi Ücret Ödeme Makbuzu'), bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 — ${bp.name || 'Smart Egg Warehouse'}`, W / 2, H - 24);
      }

      const dataUrl = canvas.toDataURL('image/png');
      state.workerPayout.dataUrl = dataUrl;
      const imgEl = document.getElementById('wpo-preview-img');
      if (imgEl) imgEl.src = dataUrl;
      setPreviewShimmer('wpo-preview-img', false);
      canvas.toBlob(b => { if (seq === state.workerPayout.renderSeq) state.workerPayout.blob = b; }, 'image/png');
    }

    async function shareWorkerPayoutCard() {
      const text = document.getElementById('wpo-text')?.value || '';
      const blob = state.workerPayout.blob || (state.workerPayout.dataUrl ? dataUrlToBlob(state.workerPayout.dataUrl) : null);
      if (blob && navigator.share) {
        const file = new File([blob], state.workerPayout.filename || buildExportFileName('Worker-Payout', 'png'), { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ title: 'CoopStock Crew Payout', text, files: [file] });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
            try {
              await navigator.share({ title: 'CoopStock Crew Payout', files: [file] });
              return;
            } catch (e2) {
              if (e2 && e2.name === 'AbortError') return;
            }
          }
        }
      }
      if (navigator.share && text) {
        try {
          await navigator.share({ title: 'CoopStock Crew Payout', text });
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      downloadWorkerPayoutPng();
      copyWorkerPayoutText();
    }
    function downloadWorkerPayoutPng() {
      if (!state.workerPayout.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.workerPayout.dataUrl;
      a.download = state.workerPayout.filename || buildExportFileName('Worker-Payout', 'png');
      a.click();
      showToast(t('تصویر حواله دستمزد ذخیره شد', 'Crew payout PNG saved', 'Ekip ödeme PNG kaydedildi'));
    }
    function copyWorkerPayoutText() {
      copyTextToClipboard(document.getElementById('wpo-text')?.value || '', t('متن حواله کپی شد', 'Payout text copied', 'Ödeme metni kopyalandı'));
    }

    async function renderWorkerReportModal() {
      const seq = ++state.workerRep.renderSeq;
      const wid = state.workerRep.workerId || 'all';
      const sf = state.workerRep.statusFilter || 'all';
      const wObj = getWorkerById(wid);
      const wName = wid === 'all' && state.workers.length > 1
        ? t('کل کارگران (همه پیمانکاران)', 'All Crew Contractors', 'Tüm Ekip Taşeronları')
        : (wObj ? wObj.name : t('کارگران (تیم انبار)', 'Warehouse Crew', 'Depo Ekibi'));

      document.getElementById('wkr-active-name').textContent = wName;
      const wBanks = (wObj && (wid !== 'all' || state.workers.length <= 1)) ? getWorkerBankAccounts(wObj) : [];
      const metaParts = [];
      if (wObj && (wid !== 'all' || state.workers.length <= 1)) {
        if (wObj.phone) metaParts.push(t('تماس: ', 'Phone: ', 'Tel: ') + toFaDigits(wObj.phone));
        if (wBanks.length) metaParts.push(fmtNum(wBanks.length) + ' ' + t('حساب بانکی', 'bank accounts', 'banka hesabı'));
      }
      document.getElementById('wkr-active-meta').textContent = metaParts.join(' • ') || t('پیمانکار پیش‌فرض انبار', 'Default Warehouse Crew', 'Varsayılan Depo Ekibi');
      const wBanksBox = document.getElementById('wkr-banks-box');
      if (wBanksBox) {
        if (wBanks.length) {
          wBanksBox.classList.remove('hidden');
          wBanksBox.innerHTML = wBanks.map(acc => buildBankAccountCardHTML(acc, { workerId: wObj.id, fromDraft: false, allowEdit: false })).join('');
        } else {
          wBanksBox.classList.add('hidden');
          wBanksBox.innerHTML = '';
        }
      }

      const chipsBox = document.getElementById('wkr-worker-chips');
      if (chipsBox) {
        if (state.workers.length > 1) {
          chipsBox.classList.remove('hidden');
          chipsBox.innerHTML = [
            `<button type="button" class="btn btn-xs ${wid === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="state.workerRep.workerId='all';renderWorkerReportModal()">همه</button>`,
            ...state.workers.map(w => `<button type="button" class="btn btn-xs ${wid === w.id ? 'btn-primary' : 'btn-secondary'}" onclick="state.workerRep.workerId='${w.id}';renderWorkerReportModal()">${escapeHtml(w.name)}</button>`)
          ].join('');
        } else {
          chipsBox.classList.add('hidden');
        }
      }

      const fromEn = normOptionalDateEn(document.getElementById('wkr-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wkr-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const periodLbl = getWorkerPeriodLabel();

      // فیلتر سرویس‌ها بر اساس وضعیت (همه / تسویه‌نشده / تسویه‌شده)
      const filteredJobs = st.periodJobs.filter(r => sf === 'unpaid' ? !r.workerPaid : (sf === 'settled' ? !!r.workerPaid : true));
      const sfLabel = sf === 'unpaid' ? t('فقط تسویه‌نشده‌ها', 'Unpaid Only', 'Sadece Ödenmemişler') : (sf === 'settled' ? t('فقط تسویه‌شده‌ها', 'Settled Only', 'Sadece Ödenmişler') : t('همه سرویس‌ها', 'All Jobs', 'Tüm İşler'));

      // بروزرسانی تعداد روی دکمه‌های فیلتر وضعیت
      const sfAllBtn = document.getElementById('wkr-sf-all');
      const sfUnpBtn = document.getElementById('wkr-sf-unpaid');
      const sfSetBtn = document.getElementById('wkr-sf-settled');
      if (sfAllBtn) sfAllBtn.textContent = `${t('همه', 'All', 'Tümü')} (${fmtNum(st.periodJobs.length)})`;
      if (sfUnpBtn) sfUnpBtn.textContent = `${t('تسویه‌نشده', 'Unpaid', 'Ödenmemiş')} (${fmtNum(st.unpaidJobsCount)})`;
      if (sfSetBtn) sfSetBtn.textContent = `${t('تسویه‌شده', 'Settled', 'Ödenmiş')} (${fmtNum(st.paidJobsCount)})`;

      // تفکیک نوع عملیات و حجم کارتن
      const opBox = document.getElementById('wkr-op-breakdown');
      if (opBox) {
        const ob = st.opBreakdown;
        opBox.innerHTML = [
          `<span class="badge badge-in mono">${t('ورود', 'In', 'Giriş')}: ${fmtNum(ob.in.count)} (${fmtQty(ob.in.qty)} ${t('کارتن', 'c', 'k')})</span>`,
          `<span class="badge badge-out mono">${t('خروج', 'Out', 'Çıkış')}: ${fmtNum(ob.out.count)} (${fmtQty(ob.out.qty)} ${t('کارتن', 'c', 'k')})</span>`,
          ob.move.count ? `<span class="badge badge-move mono">${t('جابجایی', 'Move', 'Taşıma')}: ${fmtNum(ob.move.count)} (${fmtQty(ob.move.qty)} ${t('کارتن', 'c', 'k')})</span>` : '',
          ob.transfer.count ? `<span class="badge badge-transfer mono">${t('انتقال', 'Transfer', 'Transfer')}: ${fmtNum(ob.transfer.count)}</span>` : '',
          `<span class="badge mono">${t('کل حجم', 'Total', 'Toplam')}: ${fmtQty(st.totalCartons)} ${t('کارتن', 'cartons', 'koli')}${st.totalKg > 0 ? ' • ' + fmtNum(st.totalKg / 1000, 1) + ' ' + t('تن', 't', 't') : ''}</span>`
        ].filter(Boolean).join('');
      }

      // نمایش هشدار ضایعات منتسب به کارگر در صورت وجود
      const wBox = document.getElementById('wkr-waste-box');
      if (wBox) {
        if (st.workerWaste.count > 0) {
          wBox.classList.remove('hidden');
          wBox.innerHTML = `<span>⚠️ ${t('ضایعات منتسب به کارگر در این دوره:', 'Crew-attributed breakage:', 'Ekip kaynaklı fire:')} <strong>${fmtNum(st.workerWaste.count)} ${t('مورد', 'cases', 'kayıt')} (${fmtQty(st.workerWaste.cartons)} ${t('کارتن', 'cartons', 'koli')})</strong></span>${st.workerWaste.totalLoss > 0 ? `<strong class="mono">${t('خسارت:', 'Loss:', 'Zarar:')} ${fmtMoney(st.workerWaste.totalLoss, true)}</strong>` : ''}`;
        } else {
          wBox.classList.add('hidden');
        }
      }

      // ۱. تفکیک ماشین‌ها و جابجایی
      const bd = st.breakdown;
      document.getElementById('wkr-veh-breakdown').innerHTML = `
        <div class="wk-veh-tile">
          <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:700;">وانت</span>
          <strong class="mono" style="font-size:0.8125rem;">${fmtNum(bd.van.count)} ${t('سرویس', 'jobs', 'sefer')}</strong>
          <span class="mono" style="font-size:0.6875rem;color:var(--accent);font-weight:700;">${fmtMoney(bd.van.amount, true)}</span>
        </div>
        <div class="wk-veh-tile">
          <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:700;">خاور</span>
          <strong class="mono" style="font-size:0.8125rem;">${fmtNum(bd.khavar.count)} ${t('سرویس', 'jobs', 'sefer')}</strong>
          <span class="mono" style="font-size:0.6875rem;color:var(--accent);font-weight:700;">${fmtMoney(bd.khavar.amount, true)}</span>
        </div>
        <div class="wk-veh-tile">
          <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:700;">کامیون</span>
          <strong class="mono" style="font-size:0.8125rem;">${fmtNum(bd.truck.count)} ${t('سرویس', 'jobs', 'sefer')}</strong>
          <span class="mono" style="font-size:0.6875rem;color:var(--accent);font-weight:700;">${fmtMoney(bd.truck.amount, true)}</span>
        </div>
        <div class="wk-veh-tile">
          <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:700;">جابجایی</span>
          <strong class="mono" style="font-size:0.8125rem;">${fmtNum(bd.move.count)} ${t('مورد', 'jobs', 'iş')}</strong>
          <span class="mono" style="font-size:0.6875rem;color:var(--move);font-weight:700;">${fmtMoney(bd.move.amount, true)}</span>
        </div>`;

      // ۲. ترازنامه مالی ۵ خطی
      const finalClr = st.finalBalance > 0 ? 'var(--out)' : 'var(--in)';
      const finalStatus = st.finalBalance > 0 ? `${fmtMoney(st.finalBalance)} (${t('طلبکار از ما', 'Payable', 'Alacaklı')})` : st.finalBalance < 0 ? `${fmtMoney(Math.abs(st.finalBalance))} (${t('بستانکاری ما', 'Credit', 'Alacağımız')})` : `${fmtMoney(0)} (${t('تسویه کامل', 'Settled', 'Tamamlandı')})`;
      document.getElementById('wkr-ledger-box').innerHTML = `
        <div class="wk-ledger-row"><span style="color:var(--text-muted);">${t('۱. مانده طلب از قبل', '1. Prior Balance', '1. Önceki Bakiye')}</span><strong class="mono">${fmtMoney(st.priorBalance)}</strong></div>
        <div class="wk-ledger-row"><span style="color:var(--text-muted);">${t('۲. دستمزد کارکرد دوره', '2. Period Wages', '2. Dönem Ücreti')} (${fmtNum(st.totalJobsCount)} ${t('سرویس', 'jobs', 'iş')})</span><strong class="mono" style="color:var(--accent);">+ ${fmtMoney(st.periodEarned)}</strong></div>
        ${st.periodManual !== 0 ? `<div class="wk-ledger-row"><span style="color:var(--text-muted);">${t('۳. مانده دستی / پاداش / کسورات', '3. Manual / Bonus / Deductions', '3. Manuel / Prim / Kesinti')}</span><strong class="mono" style="color:${st.periodManual > 0 ? 'var(--out)' : 'var(--in)'};">${st.periodManual > 0 ? '+ ' : '− '}${fmtMoney(Math.abs(st.periodManual))}</strong></div>` : ''}
        <div class="wk-ledger-row"><span style="color:var(--text-muted);">${st.periodManual !== 0 ? '۴' : '۳'}. ${t('جمع پرداختی‌ها در این دوره', 'Period Payments', 'Dönem Ödemeleri')}</span><strong class="mono" style="color:var(--in);">− ${fmtMoney(st.totalPeriodPaid)}</strong></div>
        <div class="wk-ledger-row total"><span>${t('مانده طلب نهایی تا پایان دوره', 'Final Balance', 'Nihai Bakiye')}</span><span class="mono" style="color:${finalClr};">${finalStatus}</span></div>`;

      // ۲.۵ کارنامه عملکرد روزبه‌روز
      const dailyTitleEl = document.getElementById('wkr-daily-title');
      const dailyBodyEl = document.getElementById('wkr-daily-body');
      if (dailyTitleEl) dailyTitleEl.textContent = `${t('عملکرد روزانه', 'Daily Activity', 'Günlük Performans')} (${fmtNum(st.dailyRows.length)} ${t('روز کاری', 'work days', 'iş günü')})`;
      if (dailyBodyEl) {
        dailyBodyEl.innerHTML = st.dailyRows.length ? st.dailyRows.map(dr => `
          <div class="profile-rec-row" style="padding:6px 8px;font-size:0.6875rem;background:var(--surface);cursor:default;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong class="ltr mono">${formatDateForUI(dr.date)}</strong>
              <span class="badge mono" style="font-size:0.6125rem;">${fmtNum(dr.count)} ${t('سرویس', 'jobs', 'iş')}</span>
              <span style="color:var(--text-muted);">${fmtQty(dr.qty)} ${t('کارتن', 'c', 'k')} (${t('و', 'I', 'G')}:${fmtNum(dr.inCnt)} ${t('خ', 'O', 'Ç')}:${fmtNum(dr.outCnt)}${dr.moveCnt ? ' ' + t('ج', 'M', 'T') + ':' + fmtNum(dr.moveCnt) : ''})</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;">
              <strong class="mono" style="color:var(--accent);">${fmtMoney(dr.amount, true)}</strong>
              ${dr.unpaidCount > 0 ? `<span class="badge badge-debt" style="font-size:0.5938rem;">${fmtNum(dr.unpaidCount)} ${t('باز', 'due', 'açık')}</span>` : `<span class="badge badge-ok" style="font-size:0.5938rem;">${t('تسویه', 'paid', 'tamam')}</span>`}
            </div>
          </div>`).join('') : `<div style="font-size:0.6875rem;color:var(--text-muted);text-align:center;padding:8px;">${t('روز کاری در این بازه ثبت نشده است.', 'No work days in this period.', 'Bu dönemde iş günü yok.')}</div>`;
      }

      // ۳. ریز ماشین‌ها (فیلترشده بر اساس تسویه‌نشده/تسویه‌شده/همه) و واریزی‌های دوره
      document.getElementById('wkr-details-title').textContent = `${t('ریز سرویس‌ها', 'Jobs', 'İşler')} (${fmtNum(filteredJobs.length)} • ${sfLabel}) & ${t('واریزی‌ها', 'Payments', 'Ödemeler')} (${fmtNum(st.periodPayList.length)})`;
      const detLines = [];
      filteredJobs.slice(0, 60).forEach(r => {
        const opLbl = r.op === 'in' ? t('ورود', 'In', 'Giriş') : r.op === 'out' ? t('خروج', 'Out', 'Çıkış') : r.op === 'transfer' ? t('انتقال', 'Transfer', 'Transfer') : t('جابه‌جایی', 'Move', 'Taşıma');
        const pc = getRecordAttachedPhotos(r).length;
        detLines.push(`<div class="profile-rec-row" style="padding:6px 8px;font-size:0.6875rem;background:var(--surface);" onclick="openRecordPreviewModal('${r.id}')">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <span><strong>${opLbl}</strong> • ${escapeHtml(formatVehicleDisplay(r))} • ${fmtQty(r.qty || 0)} ${t('کارتن', 'c', 'k')} <span class="ltr mono" style="color:var(--text-muted);">(${formatDateForUI(r.date)})</span></span>
            ${pc > 0 ? `<span class="photo-cnt-chip"><svg class="ic ic-sm" style="width:10px;height:10px;"><use href="#ic-image"/></svg> ${fmtNum(pc)}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <strong class="mono" style="color:var(--accent);">${fmtMoney(r.workerCost || 0, true)}</strong>
            <span class="badge ${r.workerPaid ? 'badge-ok' : 'badge-debt'}" style="font-size:0.5938rem;">${r.workerPaid ? t('تسویه', 'Paid', 'Ödendi') : t('بدهکار', 'Due', 'Ödenmedi')}</span>
          </div>
        </div>`);
      });
      if (sf !== 'unpaid') {
        st.periodPayList.forEach(p => {
          const hasPh = p.photoKey && state.photos[p.photoKey];
          const fn = escapeHtml(`${normDateEn(p.date).replace(/\//g, '-')}-فیش-واریزی-${wName}`);
          detLines.push(`<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.6875rem;background:var(--in-bg);padding:6px 8px;border-radius:9px;border:1px solid color-mix(in srgb, var(--in) 30%, transparent);">
            <span><strong>${t('واریزی', 'Payment', 'Ödeme')}</strong> (${escapeHtml(p.method || 'نقدی')}) <span class="ltr mono">(${formatDateForUI(p.date)})</span></span>
            <div style="display:flex;align-items:center;gap:5px;">
              <strong class="mono" style="color:var(--in);">− ${fmtMoney(p.amount, true)}</strong>
              ${hasPh ? `<button type="button" class="btn btn-xs btn-secondary" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="viewPhotoByKey('${p.photoKey}','فیش واریزی ${escapeJsStr(wName)}','${fn}')">فیش</button>
              <button type="button" class="btn btn-xs btn-primary" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="downloadPhotoByKey('${p.photoKey}','${fn}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg></button>` : ''}
            </div>
          </div>`);
        });
      }
      document.getElementById('wkr-details-body').innerHTML = detLines.length ? detLines.join('') : `<div style="font-size:0.6875rem;color:var(--text-muted);text-align:center;padding:8px;">${t('موردی در این فیلتر ثبت نشده است.', 'No items match this filter.', 'Bu filtrede kayıt yok.')}</div>`;

      const wkrGalWrap = document.getElementById('wkr-photos-gallery-wrap');
      if (wkrGalWrap) {
        const wkrPhotos = collectEntityPhotos(filteredJobs, st.periodPayList, wName, { cargoOnly: true });
        if (wkrPhotos.length) {
          wkrGalWrap.innerHTML = buildEntityPhotoGalleryHTML('wkr_' + (state.workerRep.workerId || 'all'), wkrPhotos, 'گالری مستندات و فیش‌های این دوره');
          wkrGalWrap.classList.remove('hidden');
        } else {
          wkrGalWrap.innerHTML = '';
          wkrGalWrap.classList.add('hidden');
        }
      }

      // ۴. متن رسمی قابل ارسال (با تفکیک روزانه، عملیات و وضعیت تسویه)
      const whName = state.activeWarehouseId === 'all' ? (state.businessProfile.name || t('کل انبارها', 'All Warehouses', 'Tüm Depolar')) : getWhById(state.activeWarehouseId).name;
      const ob = st.opBreakdown;
      const lines = [
        `📋 ${t('صورت‌حساب کارکرد و تسویه کارگران', 'Crew Work & Settlement Statement', 'Ekip Hakediş ve Hesap Ekstresi')} — ${whName}`,
        `👤 ${t('پیمانکار / کارگر ارشد:', 'Contractor / Crew Lead:', 'Taşeron / Ekip Başı:')} ${wName}`,
        `📅 ${periodLbl}${sf !== 'all' ? ' | ' + sfLabel : ''}`,
        `────────────────────`,
        `📦 ${t('حجم و تفکیک عملیات:', 'Operations & Volume:', 'İşlem ve Hacim:')}`,
        `• ${t('کل سرویس‌ها:', 'Total Jobs:', 'Toplam İş:')} ${fmtNum(st.totalJobsCount)} (${fmtNum(st.unpaidJobsCount)} ${t('تسویه‌نشده', 'unpaid', 'ödenmemiş')} • ${fmtNum(st.paidJobsCount)} ${t('تسویه‌شده', 'settled', 'ödenmiş')})`,
        `• ${t('حجم کل بار:', 'Total Volume:', 'Toplam Hacim:')} ${fmtQty(st.totalCartons)} ${t('کارتن', 'cartons', 'koli')}${st.totalKg > 0 ? ` (${fmtNum(st.totalKg / 1000, 1)} ${t('تن', 't', 't')})` : ''}`,
        `• ${t('ورود:', 'In:', 'Giriş:')} ${fmtNum(ob.in.count)} | ${t('خروج:', 'Out:', 'Çıkış:')} ${fmtNum(ob.out.count)} | ${t('جابجایی:', 'Move:', 'Taşıma:')} ${fmtNum(ob.move.count)}${ob.transfer.count ? ` | ${t('انتقال:', 'Transfer:', 'Transfer:')} ${fmtNum(ob.transfer.count)}` : ''}`,
        `────────────────────`,
        `🚛 ${t('تفکیک ماشین‌ها:', 'Vehicle Breakdown:', 'Araç Dağılımı:')}`,
        `• ${t('وانت:', 'Pickup:', 'Kamyonet:')} ${fmtNum(bd.van.count)} (${fmtMoney(bd.van.amount)})`,
        `• ${t('خاور:', 'Box Truck:', 'Kamyon:')} ${fmtNum(bd.khavar.count)} (${fmtMoney(bd.khavar.amount)})`,
        `• ${t('کامیون:', 'Semi Truck:', 'Tır:')} ${fmtNum(bd.truck.count)} (${fmtMoney(bd.truck.amount)})`,
        `• ${t('جابجایی:', 'Internal Move:', 'İç Taşıma:')} ${fmtNum(bd.move.count)} (${fmtMoney(bd.move.amount)})`
      ];
      if (st.dailyRows.length) {
        lines.push('────────────────────');
        lines.push(`📆 ${t('عملکرد روزانه:', 'Daily Breakdown:', 'Günlük Döküm:')}`);
        st.dailyRows.slice(0, 10).forEach(dr => {
          lines.push(`• ${formatDateForUI(dr.date)}: ${fmtNum(dr.count)} ${t('سرویس', 'jobs', 'iş')} (${fmtQty(dr.qty)} ${t('کارتن', 'c', 'k')}) — ${fmtMoney(dr.amount)}`);
        });
      }
      if (st.workerWaste.count > 0) {
        lines.push(`⚠️ ${t('ضایعات منتسب به کارگر:', 'Crew Breakage:', 'Ekip Firesi:')} ${fmtNum(st.workerWaste.count)} ${t('مورد', 'cases', 'kayıt')} (${fmtQty(st.workerWaste.cartons)} ${t('کارتن', 'c', 'k')})`);
      }
      lines.push('────────────────────');
      lines.push(`💰 ${t('وضعیت مالی:', 'Financial Summary:', 'Finansal Özet:')}`);
      lines.push(`• ${t('مانده از قبل:', 'Prior Balance:', 'Önceki Bakiye:')} ${fmtMoney(st.priorBalance)}`);
      lines.push(`• ${t('دستمزد دوره:', 'Period Wages:', 'Dönem Ücreti:')} + ${fmtMoney(st.periodEarned)}`);
      if (st.periodManual !== 0) lines.push(`• ${t('پاداش / کسورات / دستی:', 'Manual / Bonus:', 'Manuel / Prim:')} ${st.periodManual > 0 ? '+' : '−'} ${fmtMoney(Math.abs(st.periodManual))}`);
      lines.push(`• ${t('پرداختی دوره:', 'Period Payments:', 'Dönem Ödemeleri:')} − ${fmtMoney(st.totalPeriodPaid)}`);
      lines.push(`✅ ${t('مانده طلب نهایی:', 'Final Balance:', 'Nihai Bakiye:')} ${finalStatus}`);
      if (wBanks.length) {
        const b0 = wBanks[0];
        if (b0.cardNo) lines.push(`💳 ${b0.bankName || ''}: ${ltrSafeText(formatCardGrouped(b0.cardNo))}`);
        if (b0.iban) lines.push(`🏦 IBAN: ${ltrSafeText(normalizeIbanClean(b0.iban))}`);
      }
      document.getElementById('wkr-text').value = lines.join('\n');

      // ۵. تولید کارت تصویری رسمی PNG 3x
      await renderWorkerReportCanvas(wName, wObj, whName, periodLbl, st, sf, sfLabel, seq);
    }

    async function renderWorkerReportCanvas(wName, wObj, whName, periodLbl, st, sf, sfLabel, seq) {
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
        outC: cs.getPropertyValue('--out').trim() || '#fb7185',
        wasteC: cs.getPropertyValue('--waste').trim() || '#fbbf24',
        moveC: cs.getPropertyValue('--move').trim() || '#a78bfa'
      };
      const ltr = isLtr();
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2;
      const sigBlockH = 170;
      const hasManual = st.periodManual !== 0;
      const ledgerRowsCount = hasManual ? 5 : 4;
      const ledgerH = 54 + ledgerRowsCount * 52 + 28;
      const dailyList = st.dailyRows.slice(0, 7);
      const dailyBlockH = dailyList.length ? (56 + dailyList.length * 46 + 16) : 0;
      const opStripH = 74;
      const H = 36 + 150 + 18 + opStripH + 18 + 224 + 20 + (dailyBlockH ? dailyBlockH + 20 : 0) + ledgerH + 20 + sigBlockH + 60;

      const [kSigImg, wSigImg] = await Promise.all([
        loadCanvasImage(state.workerRep.keeperSig),
        loadCanvasImage(state.workerRep.workerSig)
      ]);
      if (seq !== state.workerRep.renderSeq) return;

      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = sf === 'unpaid' ? C.outC : C.inC; ctx.fillRect(0, 0, W, 8);

      const alignPrimary = ltr ? 'left' : 'right';
      const alignOpp = ltr ? 'right' : 'left';
      const xHeadTxt = ltr ? pad + 138 : W - pad - 138;

      // هدر کارت
      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 150, 24);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.stroke();

      const logoX = ltr ? pad + 22 : W - pad - 116;
      drawRoundRect(ctx, logoX, y + 25, 94, 100, 20);
      ctx.fillStyle = C.surface2; ctx.fill();
      drawRoosterLogoCanvas(ctx, logoX + 10, y + 32, 0.72, C.accent);

      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.accent; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(t('صورت‌حساب کارکرد و تسویه کارگران', 'Crew Work & Settlement Statement', 'Ekip Hakediş ve Hesap Ekstresi'), xHeadTxt, y + 50);
      ctx.fillStyle = C.text; ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(`${wName}  •  ${whName}`, xHeadTxt, y + 90);
      ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
      ctx.fillText(`${periodLbl}${sf !== 'all' ? '  |  ' + sfLabel : ''}`, xHeadTxt, y + 124);

      // نوار تفکیک عملیات و حجم کارتن
      y += 168;
      drawRoundRect(ctx, pad, y, innerW, opStripH, 16);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
      const ob = st.opBreakdown;
      ctx.textAlign = 'center';
      ctx.fillStyle = C.text; ctx.font = `800 19px ${fontBase}`;
      const opSummary = `${t('ورود', 'In', 'Giriş')}: ${fmtNum(ob.in.count)}   •   ${t('خروج', 'Out', 'Çıkış')}: ${fmtNum(ob.out.count)}   •   ${t('جابجایی', 'Move', 'Taşıma')}: ${fmtNum(ob.move.count)}   |   ${fmtQty(st.totalCartons)} ${t('کارتن', 'cartons', 'koli')}   |   ${t('باز', 'Unpaid', 'Açık')}: ${fmtNum(st.unpaidJobsCount)} / ${t('تسویه', 'Paid', 'Ödendi')}: ${fmtNum(st.paidJobsCount)}`;
      ctx.fillText(opSummary, W / 2, y + opStripH / 2 + 6);

      // بخش ۱: گرید ۲×۲ تفکیک ماشین‌ها
      y += opStripH + 18;
      const bd = st.breakdown;
      const tiles = [
        { title: t('وانت', 'Pickup', 'Kamyonet'), cnt: `${fmtNum(bd.van.count)} ${t('سرویس', 'jobs', 'sefer')}`, amt: fmtMoney(bd.van.amount, true), clr: C.accent },
        { title: t('خاور', 'Box Truck', 'Kamyon'), cnt: `${fmtNum(bd.khavar.count)} ${t('سرویس', 'jobs', 'sefer')}`, amt: fmtMoney(bd.khavar.amount, true), clr: C.accent },
        { title: t('کامیون', 'Semi Truck', 'Tır'), cnt: `${fmtNum(bd.truck.count)} ${t('سرویس', 'jobs', 'sefer')}`, amt: fmtMoney(bd.truck.amount, true), clr: C.accent },
        { title: t('جابجایی', 'Internal Move', 'İç Taşıma'), cnt: `${fmtNum(bd.move.count)} ${t('مورد', 'jobs', 'iş')}`, amt: fmtMoney(bd.move.amount, true), clr: C.moveC }
      ];
      const tw = (innerW - 16) / 2, th = 104;
      tiles.forEach((tl, idx) => {
        const col = idx % 2, row = Math.floor(idx / 2);
        const tx = ltr ? (pad + col * (tw + 16)) : (col === 0 ? (W - pad - tw) : pad);
        const ty = y + row * (th + 16);
        drawRoundRect(ctx, tx, ty, tw, th, 18);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();

        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.muted; ctx.font = `700 19px ${fontBase}`;
        ctx.fillText(tl.title, ltr ? tx + 22 : tx + tw - 22, ty + 32);
        ctx.fillStyle = C.text; ctx.font = `800 25px ${fontBase}`;
        ctx.fillText(tl.cnt, ltr ? tx + 22 : tx + tw - 22, ty + 70);

        ctx.textAlign = alignOpp;
        ctx.fillStyle = tl.clr; ctx.font = `800 21px ${fontBase}`;
        ctx.fillText(tl.amt, ltr ? tx + tw - 22 : tx + 22, ty + 70);
      });
      y += 224 + 20;

      // بخش ۱.۵: کارنامه روزانه (تا ۷ روز اخیر دوره)
      if (dailyBlockH) {
        drawRoundRect(ctx, pad, y, innerW, dailyBlockH, 20);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.accent; ctx.font = `800 21px ${fontBase}`;
        ctx.fillText(`${t('کارنامه روزانه دوره', 'Daily Activity Summary', 'Günlük İş Özeti')} (${fmtNum(st.dailyRows.length)} ${t('روز', 'days', 'gün')})`, ltr ? pad + 22 : W - pad - 22, y + 34);
        let dy = y + 72;
        dailyList.forEach(dr => {
          ctx.textAlign = alignPrimary;
          ctx.fillStyle = C.text; ctx.font = `700 18.5px ${fontBase}`;
          ctx.fillText(`${formatDateForUI(dr.date)}  •  ${fmtNum(dr.count)} ${t('سرویس', 'jobs', 'iş')}  •  ${fmtQty(dr.qty)} ${t('کارتن', 'cartons', 'koli')}`, ltr ? pad + 22 : W - pad - 22, dy);
          ctx.textAlign = alignOpp;
          ctx.fillStyle = dr.unpaidCount > 0 ? C.outC : C.inC; ctx.font = `800 19px ${fontBase}`;
          ctx.fillText(fmtMoney(dr.amount, true), ltr ? W - pad - 22 : pad + 22, dy);
          dy += 46;
        });
        y += dailyBlockH + 20;
      }

      // بخش ۲: ترازنامه مالی
      drawRoundRect(ctx, pad, y, innerW, ledgerH, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 1.8; ctx.stroke();

      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.accent; ctx.font = `800 22px ${fontBase}`;
      ctx.fillText(t('خلاصه تراز مالی دوره', 'Period Financial Summary', 'Dönem Finansal Özeti'), ltr ? pad + 24 : W - pad - 24, y + 34);

      const fRows = [
        [t('مانده طلب از قبل', 'Prior Balance', 'Önceki Bakiye'), fmtMoney(st.priorBalance), C.text],
        [`${t('دستمزد کارکرد این دوره', 'Period Wages', 'Dönem Ücreti')} (${fmtNum(st.totalJobsCount)})`, `+ ${fmtMoney(st.periodEarned)}`, C.accent]
      ];
      if (hasManual) {
        fRows.push([t('مانده دستی / پاداش / کسورات', 'Manual / Bonus / Deductions', 'Manuel / Prim / Kesinti'), `${st.periodManual > 0 ? '+ ' : '− '}${fmtMoney(Math.abs(st.periodManual))}`, st.periodManual > 0 ? C.outC : C.inC]);
      }
      fRows.push([t('جمع پرداختی‌ها و علی‌الحساب‌ها', 'Total Period Payments', 'Toplam Dönem Ödemeleri'), `− ${fmtMoney(st.totalPeriodPaid)}`, C.inC]);

      let ry = y + 80;
      fRows.forEach(([lbl, val, clr]) => {
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(lbl, ltr ? pad + 24 : W - pad - 24, ry);
        ctx.textAlign = alignOpp;
        ctx.fillStyle = clr; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(val, ltr ? W - pad - 24 : pad + 24, ry);
        ctx.strokeStyle = C.border; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pad + 20, ry + 24); ctx.lineTo(W - pad - 20, ry + 24); ctx.stroke();
        ry += 52;
      });

      const finalTxt = st.finalBalance > 0
        ? `${fmtMoney(st.finalBalance)} (${t('طلب کارگران', 'Payable', 'Alacak')})`
        : st.finalBalance < 0
        ? `${fmtMoney(Math.abs(st.finalBalance))} (${t('بستانکاری انبار', 'Credit', 'Alacağımız')})`
        : `${fmtMoney(0)} (${t('تسویه کامل', 'Settled', 'Ödendi')})`;
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.text; ctx.font = `800 24px ${fontBase}`;
      ctx.fillText(t('مانده طلب نهایی:', 'Final Balance:', 'Nihai Bakiye:'), ltr ? pad + 24 : W - pad - 24, ry + 8);
      ctx.textAlign = alignOpp;
      ctx.fillStyle = st.finalBalance > 0 ? C.outC : C.inC; ctx.font = `800 26px ${fontBase}`;
      ctx.fillText(finalTxt, ltr ? W - pad - 24 : pad + 24, ry + 8);

      // بخش ۳: کادر امضای لمسی دوطرفه
      y += ledgerH + 20;
      const sw = (innerW - 16) / 2;
      const drawSigBox = (bx, title, img) => {
        drawRoundRect(ctx, bx, y, sw, sigBlockH, 18);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
        ctx.fillText(title, bx + sw / 2, y + 28);
        if (img) {
          const sc = Math.min((sw - 40) / (img.width || 1), (sigBlockH - 56) / (img.height || 1));
          const dw = img.width * sc, dh = img.height * sc;
          ctx.drawImage(img, bx + (sw - dw) / 2, y + 46 + (sigBlockH - 56 - dh) / 2, dw, dh);
        } else {
          ctx.fillStyle = C.border; ctx.font = `600 16px ${fontBase}`;
          ctx.fillText(t('محل امضا', 'Signature', 'İmza'), bx + sw / 2, y + sigBlockH / 2 + 12);
        }
      };
      drawSigBox(ltr ? pad : (W - pad - sw), t('امضای انباردار', 'Keeper Signature', 'Depo Sorumlusu'), kSigImg);
      drawSigBox(ltr ? (W - pad - sw) : pad, `${t('امضای', 'Signed:', 'İmza:')} ${wName}`, wSigImg);

      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted; ctx.font = `700 16px ${fontBase}`;
      if (typeof drawCoopStockViralQrFooter === 'function') drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('صورت‌حساب کارکرد کارگران', 'Crew Statement', 'Ekip Hesap Ekstresi'), periodLbl); else ctx.fillText(`CoopStock v8.10.10 • ${periodLbl}`, W / 2, H - 26);

      state.workerRep.dataUrl = canvas.toDataURL('image/png');
      state.workerRep.filename = buildExportFileName('Worker-Statement', 'png');
      const imgEl = document.getElementById('wkr-preview-img');
      if (imgEl) imgEl.src = state.workerRep.dataUrl;
      canvas.toBlob(b => { state.workerRep.blob = b; }, 'image/png');
    }

    function downloadWorkerReportPng() {
      if (!state.workerRep.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.workerRep.dataUrl;
      a.download = buildExportFileName('Worker-Statement', 'png');
      a.click();
      showToast('صورت‌حساب تصویری ذخیره شد');
    }

    function copyWorkerReportText(silent = false) {
      const txt = document.getElementById('wkr-text')?.value || '';
      if (!txt) return;
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); if (!silent) showToast('متن صورت‌حساب کپی شد'); } catch (e) {}
      document.body.removeChild(ta);
    }

    async function shareWorkerReport() {
      const txt = document.getElementById('wkr-text')?.value || '';
      try {
        if (navigator.share) {
          let blob = state.workerRep.blob;
          if (!blob && state.workerRep.dataUrl) blob = await (await fetch(state.workerRep.dataUrl)).blob();
          if (blob) {
            const file = new File([blob], state.workerRep.filename || 'worker-report.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title: 'صورت‌حساب کارگران CoopStock', text: txt });
              return;
            }
          }
          await navigator.share({ title: 'صورت‌حساب کارگران CoopStock', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyWorkerReportText(true);
      downloadWorkerReportPng();
      showToast('متن کپی و تصویر صورت‌حساب ذخیره شد');
    }

    function printWorkerReportPDF() {
      const root = document.getElementById('print-report-root');
      if (!root) return triggerCleanPdfPrint('Worker-Statement', 0);
      const wid = state.workerRep.workerId || 'all';
      const sf = state.workerRep.statusFilter || 'all';
      const wObj = getWorkerById(wid);
      const wName = wid === 'all' && state.workers.length > 1 ? 'کل کارگران' : (wObj ? wObj.name : 'کارگران (تیم انبار)');
      const fromEn = normOptionalDateEn(document.getElementById('wkr-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wkr-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const filteredJobs = st.periodJobs.filter(r => sf === 'unpaid' ? !r.workerPaid : (sf === 'settled' ? !!r.workerPaid : true));
      const bd = st.breakdown;
      const whName = state.activeWarehouseId === 'all' ? (state.businessProfile.name || 'کل انبارها') : getWhById(state.activeWarehouseId).name;

      root.innerHTML = `
        <div class="pr-header">
          <div class="pr-brand">
            <div>
              <div style="font-size:16px;font-weight:800;">صورت‌حساب رسمی کارکرد و تسویه کارگران</div>
              <div style="font-size:11.5px;color:#4b5563;">${escapeHtml(whName)} • پیمانکار: ${escapeHtml(wName)} ${wObj && wObj.phone ? '• ' + toFaDigits(wObj.phone) : ''}</div>
            </div>
          </div>
          <div style="text-align:left;font-size:11px;color:#374151;">
            <div>${escapeHtml(getWorkerPeriodLabel())}</div>
            <div>تاریخ چاپ: ${formatDateForUI(getShamsiDateEn(0))}</div>
          </div>
        </div>
        <div class="pr-kpi-grid">
          <div class="pr-kpi"><span class="pr-kpi-lbl">مانده از قبل</span><span class="pr-kpi-val">${fmtMoney(st.priorBalance, true)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">دستمزد دوره (${fmtNum(st.totalJobsCount)} سرویس)</span><span class="pr-kpi-val">${fmtMoney(st.periodEarned, true)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">پرداختی دوره</span><span class="pr-kpi-val">${fmtMoney(st.totalPeriodPaid, true)}</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">مانده نهایی</span><span class="pr-kpi-val">${fmtMoney(st.finalBalance, true)}</span></div>
        </div>
        <div class="pr-section">
          <h4 class="pr-sec-title">تفکیک ماشین‌ها و عملیات دوره (حجم کل: ${fmtQty(st.totalCartons)} کارتن)</h4>
          <table class="pr-table">
            <thead><tr><th>نوع ماشین / عملیات</th><th>تعداد</th><th>جمع دستمزد</th></tr></thead>
            <tbody>
              <tr><td>وانت</td><td>${fmtNum(bd.van.count)}</td><td>${fmtMoney(bd.van.amount, true)}</td></tr>
              <tr><td>خاور</td><td>${fmtNum(bd.khavar.count)}</td><td>${fmtMoney(bd.khavar.amount, true)}</td></tr>
              <tr><td>کامیون</td><td>${fmtNum(bd.truck.count)}</td><td>${fmtMoney(bd.truck.amount, true)}</td></tr>
              <tr><td>جابجایی</td><td>${fmtNum(bd.move.count)}</td><td>${fmtMoney(bd.move.amount, true)}</td></tr>
              <tr style="font-weight:800;background:#f3f4f6;"><td>جمع کل</td><td>${fmtNum(st.totalJobsCount)}</td><td>${fmtMoney(st.periodEarned, true)}</td></tr>
            </tbody>
          </table>
        </div>
        ${st.dailyRows.length ? `<div class="pr-section">
          <h4 class="pr-sec-title">کارنامه روزانه (${fmtNum(st.dailyRows.length)} روز)</h4>
          <table class="pr-table">
            <thead><tr><th>تاریخ</th><th>تعداد سرویس</th><th>ورود / خروج / جابجایی</th><th>حجم کارتن</th><th>دستمزد روز</th></tr></thead>
            <tbody>${st.dailyRows.map(dr => `<tr><td>${formatDateForUI(dr.date)}</td><td>${fmtNum(dr.count)}</td><td>${fmtNum(dr.inCnt)} / ${fmtNum(dr.outCnt)} / ${fmtNum(dr.moveCnt)}</td><td>${fmtQty(dr.qty)}</td><td>${fmtMoney(dr.amount, true)}</td></tr>`).join('')}</tbody>
          </table>
        </div>` : ''}
        <div class="pr-section">
          <h4 class="pr-sec-title">ریز سرویس‌های دوره (${fmtNum(filteredJobs.length)} مورد)</h4>
          <table class="pr-table">
            <thead><tr><th>تاریخ</th><th>عملیات</th><th>ماشین</th><th>کارتن</th><th>دستمزد</th><th>وضعیت</th></tr></thead>
            <tbody>
              ${filteredJobs.map(r => `<tr>
                <td>${formatDateForUI(r.date)}</td>
                <td>${r.op==='in'?'ورود':r.op==='out'?'خروج':r.op==='transfer'?'انتقال':'جابه‌جایی'}</td>
                <td>${escapeHtml(formatVehicleDisplay(r))}</td>
                <td>${fmtQty(r.qty || 0)}</td>
                <td>${fmtMoney(r.workerCost || 0, true)}</td>
                <td>${r.workerPaid ? 'تسویه' : 'بدهکار'}</td>
              </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;">موردی ثبت نشده است</td></tr>'}
            </tbody>
          </table>
        </div>
        ${st.periodPayList.length ? `<div class="pr-section">
          <h4 class="pr-sec-title">ریز واریزی‌های دوره</h4>
          <table class="pr-table">
            <thead><tr><th>تاریخ</th><th>روش پرداخت</th><th>مبلغ</th><th>توضیحات</th></tr></thead>
            <tbody>${st.periodPayList.map(p => `<tr><td>${formatDateForUI(p.date)}</td><td>${escapeHtml(p.method || 'نقدی')}</td><td>${fmtMoney(p.amount, true)}</td><td>${escapeHtml(p.notes || '-')}</td></tr>`).join('')}</tbody>
          </table>
        </div>` : ''}
      `;
      triggerCleanPdfPrint('Worker-Statement', 120);
    }

    
    /* =========================================================================
       ۱۵.۵. گزارش اختصاصی کارفرمای کارگران (لیست تمیز، بدون عکس بار، PNG + متن + PDF — نسخه ۸.۱۰.۱۰)
       ========================================================================= */
    function syncWorkerEmployerPeriodBtns(mode) {
      state.workerEmpRep.period = mode;
      ['today', 'week', 'month', 'year', 'all'].forEach(k => {
        const b = document.getElementById('wemp-' + k);
        if (b) b.className = 'btn btn-xs ' + (mode === k ? 'btn-primary' : 'btn-secondary');
      });
    }

    function setWorkerEmployerPeriod(mode) {
      const fEl = document.getElementById('wem-from');
      const tEl = document.getElementById('wem-to');
      if (mode === 'today') {
        const td = formatDateForUI(getShamsiDateEn(0));
        if (fEl) fEl.value = td; if (tEl) tEl.value = td;
      } else if (mode === 'week') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-6));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (mode === 'month') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-29));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else if (mode === 'year') {
        if (fEl) fEl.value = formatDateForUI(getShamsiDateEn(-364));
        if (tEl) tEl.value = formatDateForUI(getShamsiDateEn(0));
      } else {
        if (fEl) fEl.value = ''; if (tEl) tEl.value = '';
      }
      syncWorkerEmployerPeriodBtns(mode);
      renderWorkerEmployerModal();
    }

    function openWorkerEmployerModal(workerId = 'all', period = 'today') {
      state.workerEmpRep.workerId = workerId || 'all';
      document.getElementById('worker-employer-modal').classList.remove('hidden');
      setWorkerEmployerPeriod(period);
    }

    function selectWorkerEmployerTarget(wid) {
      state.workerEmpRep.workerId = wid || 'all';
      renderWorkerEmployerModal();
    }

    function getWorkerEmployerPeriodLabel() {
      const m = state.workerEmpRep.period;
      const rawF = (document.getElementById('wem-from')?.value || '').trim();
      const rawT = (document.getElementById('wem-to')?.value || '').trim();
      const f = rawF ? normDateEn(rawF) : '';
      const tEnd = rawT ? normDateEn(rawT) : '';
      const allWRecs = getScopedRecords(state.records).filter(r => r && r.op !== 'waste' && !r.isStocktake && matchesWorkerScope(r, state.workerEmpRep.workerId || 'all'));
      const span = getActivityMinMaxDates(allWRecs);
      const fUi = f ? formatDateForUI(f) : (span.minDate ? formatDateForUI(span.minDate) : 'ابتدا');
      const tUi = tEnd ? formatDateForUI(tEnd) : (span.maxDate ? formatDateForUI(span.maxDate) : formatDateForUI(getShamsiDateEn(0)));
      if (m === 'today') return `گزارش روزانه (${tUi})`;
      if (m === 'week') return `گزارش هفتگی (${fUi} تا ${tUi})`;
      if (m === 'month') return `گزارش ماهانه (${fUi} تا ${tUi})`;
      if (m === 'year') return `گزارش سالانه (${fUi} تا ${tUi})`;
      if (m === 'all') {
        return span.minDate
          ? `گزارش کل دوره (${formatDateForUI(span.minDate)}${span.maxDate && span.maxDate !== span.minDate ? ' تا ' + formatDateForUI(span.maxDate) : ''})`
          : 'گزارش کل دوره';
      }
      return `${fUi} تا ${tUi}`;
    }

    function getWorkerOpFa(op) {
      if (op === 'in') return 'ورود';
      if (op === 'out') return 'خروج';
      if (op === 'transfer') return 'انتقال';
      if (op === 'move') return 'جابجایی';
      return op || 'عملیات';
    }

    async function renderWorkerEmployerModal() {
      const wid = state.workerEmpRep.workerId || 'all';
      const fromEn = normOptionalDateEn(document.getElementById('wem-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wem-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const fifoAlloc = computeWorkerFifoAllocation(wid);
      const activeWk = wid !== 'all' ? state.workers.find(w => w.id === wid) : getDefaultWorker();
      const wkTitle = wid === 'all' ? (activeWk ? activeWk.name : 'تیم کارگران انبار') : (activeWk ? activeWk.name : 'کارگران');
      const whName = state.activeWarehouseId === 'all' ? `${getBusinessFullTitle()} — کل انبارها` : getBusinessAndWarehousePhrase(state.activeWarehouseId);
      const periodLbl = getWorkerEmployerPeriodLabel();

      // چیپ انتخاب پیمانکار در صورت تعدد
      const chipsEl = document.getElementById('wem-worker-chips');
      if (chipsEl) {
        if ((state.workers || []).length > 1) {
          chipsEl.classList.remove('hidden');
          chipsEl.innerHTML = [
            `<button type="button" class="btn btn-xs ${wid === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="selectWorkerEmployerTarget('all')">همه کارگران</button>`,
            ...state.workers.map(w => `<button type="button" class="btn btn-xs ${wid === w.id ? 'btn-primary' : 'btn-secondary'}" onclick="selectWorkerEmployerTarget('${w.id}')">${escapeHtml(w.name)}</button>`)
          ].join('');
        } else {
          chipsEl.classList.add('hidden');
        }
      }

      const jobs = (st.periodJobs || []).slice().sort((a, b) => ((a.date || '') + ' ' + (a.time || '')).localeCompare((b.date || '') + ' ' + (b.time || '')));
      const balColor = st.finalBalance > 0 ? 'var(--out)' : 'var(--in)';
      const balTxt = st.finalBalance > 0 ? `${fmtNum(st.finalBalance)} تومان طلب` : (st.finalBalance < 0 ? `${fmtNum(Math.abs(st.finalBalance))} بستانکار` : 'تسویه کامل');

      // KPI ها
      const kpiEl = document.getElementById('wem-kpi-grid');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="kpi-card"><span class="kpi-label">تعداد بار / سرویس</span><span class="kpi-val mono" style="color:var(--accent);">${fmtNum(jobs.length)}</span></div>
          <div class="kpi-card"><span class="kpi-label">کارکرد این بازه</span><span class="kpi-val mono" style="font-size:0.92rem;">${fmtNum(st.periodEarned)}</span></div>
          <div class="kpi-card"><span class="kpi-label">جمع واریزی‌ها</span><span class="kpi-val mono" style="font-size:0.92rem;color:var(--in);">${fmtNum(st.periodPays + st.periodPaidOnRec)}</span></div>
          <div class="kpi-card"><span class="kpi-label">مانده / طلب کل</span><span class="kpi-val mono" style="font-size:0.88rem;color:${balColor};">${balTxt}</span></div>
        `;
      }

      // تفکیک ماشین‌ها و عملیات
      const pillsEl = document.getElementById('wem-veh-pills');
      if (pillsEl) {
        const vehParts = ['van', 'khavar', 'truck', 'move'].filter(k => st.breakdown[k].count > 0)
          .map(k => `<span class="badge">${st.breakdown[k].label}: <strong class="mono">${fmtNum(st.breakdown[k].count)}</strong> (${fmtNum(st.breakdown[k].amount)})</span>`);
        if (st.priorBalance !== 0) vehParts.push(`<span class="badge badge-waste">مانده قبلی: <strong class="mono">${fmtNum(st.priorBalance)}</strong></span>`);
        if (st.periodManual !== 0) vehParts.push(`<span class="badge">بدهی دستی/پاداش: <strong class="mono">${fmtNum(st.periodManual)}</strong></span>`);
        pillsEl.innerHTML = vehParts.join('');
      }

      const listLbl = document.getElementById('wem-list-label');
      if (listLbl) listLbl.textContent = `لیست کارکرد کارگران (${fmtNum(jobs.length)} سرویس — ${fmtQty(st.totalCartons)} کارتن)`;

      // جدول تمیز بدون عکس بار
      const tblBox = document.getElementById('wem-table-box');
      if (tblBox) {
        if (!jobs.length) {
          tblBox.innerHTML = `<div style="padding:14px;text-align:center;font-size:0.75rem;color:var(--text-muted);">در این بازه زمانی سرویسی برای کارگران ثبت نشده است.</div>`;
        } else {
          tblBox.innerHTML = `<table>
            <thead><tr><th>#</th><th>تاریخ / ساعت</th><th>عملیات</th><th>ماشین</th><th>تعداد</th><th>دستمزد</th><th>وضعیت</th></tr></thead>
            <tbody>${jobs.map((r, i) => {
              const fSt = getWorkerJobFifoStatus(r, fifoAlloc.map);
              const isPaid = fSt.status === 'paid';
              return `<tr>
                <td class="mono">${fmtNum(i + 1)}</td>
                <td class="mono ltr">${toFaDigits(r.date || '')} ${toFaDigits(r.time || '')}</td>
                <td><strong>${getWorkerOpFa(r.op)}</strong></td>
                <td>${escapeHtml(formatVehicleDisplay(r) || '—')}</td>
                <td class="mono">${fmtQty(r.qty || 0)}</td>
                <td class="mono"><strong>${fmtNum(r.workerCost || 0)}</strong></td>
                <td><span class="badge ${isPaid ? 'badge-ok' : 'badge-debt'}" style="font-size:0.6rem;padding:1.5px 6px;">${isPaid ? 'تسویه' : 'بدهکار'}</span></td>
              </tr>`;
            }).join('')}</tbody>
          </table>`;
        }
      }

      // متن رسمی آماده ارسال برای کارفرمای کارگران (فقط اطلاعات مرتبط با کارگران)
      const lines = [
        `📋 گزارش کارکرد و طلب کارگران — ${wkTitle}`,
        `🏢 ${whName} | 🗓 ${periodLbl}`,
        `────────────────────`
      ];
      if (!jobs.length) {
        lines.push('• در این بازه زمانی سرویسی ثبت نشده است.');
      } else {
        jobs.forEach((r, i) => {
          const fSt = getWorkerJobFifoStatus(r, fifoAlloc.map);
          const stTxt = fSt.status === 'paid' ? 'تسویه' : 'بدهکار';
          const qtyStr = (Number(r.qty) || 0) > 0 ? `${fmtQty(r.qty)} کارتن` : '—';
          lines.push(`${toFaDigits(i + 1)}) ${toFaDigits(r.date)} ساعت ${toFaDigits(r.time || '--')} | ${getWorkerOpFa(r.op)} | ${formatVehicleDisplay(r) || '—'} | ${qtyStr} | ${fmtNum(r.workerCost || 0)} ت (${stTxt})`);
        });
      }
      lines.push(`────────────────────`);
      lines.push(`🚛 جمع سرویس‌ها: ${fmtNum(jobs.length)} بار (${fmtQty(st.totalCartons)} کارتن)`);
      const vSum = ['van', 'khavar', 'truck', 'move'].filter(k => st.breakdown[k].count > 0)
        .map(k => `${st.breakdown[k].label}: ${fmtNum(st.breakdown[k].count)}`).join(' | ');
      if (vSum) lines.push(`🔹 تفکیک ماشین: ${vSum}`);
      if (st.priorBalance !== 0) lines.push(`↩️ مانده قبلی: ${fmtNum(st.priorBalance)} تومان`);
      lines.push(`💵 کارکرد این بازه: ${fmtNum(st.periodEarned)} تومان`);
      if (st.periodManual !== 0) lines.push(`➕ بدهی دستی / پاداش: ${fmtNum(st.periodManual)} تومان`);
      lines.push(`✅ جمع واریزی‌ها: ${fmtNum(st.periodPays + st.periodPaidOnRec)} تومان`);
      lines.push(`🔴 مانده / طلب نهایی: ${balTxt}`);

      const txtEl = document.getElementById('wem-text');
      if (txtEl) txtEl.value = lines.join('\n');

      await renderWorkerEmployerCanvas({ wkTitle, whName, periodLbl, st, jobs, fifoAlloc, balTxt });
    }

    async function renderWorkerEmployerCanvas({ wkTitle, whName, periodLbl, st, jobs, fifoAlloc, balTxt }) {
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border').trim() || '#293548',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399',
        outCol: cs.getPropertyValue('--out').trim() || '#fb7185',
        wasteCol: cs.getPropertyValue('--waste').trim() || '#fbbf24'
      };
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1080, pad = 42, innerW = W - pad * 2;
      const maxRows = Math.min(jobs.length, 45);
      const hasOverflow = jobs.length > maxRows;
      const rowH = 50;
      const tableH = 52 + Math.max(1, maxRows) * rowH + (hasOverflow ? 42 : 0);
      const H = 36 + 132 + 18 + 110 + 18 + tableH + 18 + 166 + 52;

      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.direction = 'rtl';
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.wasteCol; ctx.fillRect(0, 0, W, 9);

      let y = 36;
      // هدر گزارش
      drawRoundRect(ctx, pad, y, innerW, 132, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.wasteCol; ctx.lineWidth = 2.4; ctx.stroke();
      drawRoosterLogoCanvas(ctx, W - pad - 102, y + 22, 0.68, C.wasteCol);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.wasteCol; ctx.font = `800 32px ${fontBase}`;
      ctx.fillText(`گزارش کارفرمای کارگران — ${wkTitle}`, W - pad - 130, y + 52);
      ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
      ctx.fillText(`${whName}  •  ${periodLbl}`, W - pad - 130, y + 96);
      y += 150;

      // ۴ کارت KPI خلاصه
      const kpiW = (innerW - 36) / 4;
      const kpis = [
        { lbl: 'تعداد بارها', val: `${fmtNum(jobs.length)} سرویس`, col: C.accent },
        { lbl: 'تعداد کل کارتن', val: `${fmtQty(st.totalCartons)} کارتن`, col: C.text },
        { lbl: 'کارکرد این بازه', val: `${fmtNum(st.periodEarned)} ت`, col: C.wasteCol },
        { lbl: 'طلب / مانده کل', val: balTxt, col: st.finalBalance > 0 ? C.outCol : C.inCol }
      ];
      kpis.forEach((k, i) => {
        const kx = W - pad - (i + 1) * kpiW - i * 12;
        drawRoundRect(ctx, kx, y, kpiW, 110, 16);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
        ctx.fillText(k.lbl, kx + kpiW / 2, y + 36);
        ctx.fillStyle = k.col; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(k.val, kx + kpiW / 2, y + 78);
      });
      y += 128;

      // جدول لیست سرویس‌ها (بدون عکس بار)
      drawRoundRect(ctx, pad, y, innerW, tableH, 18);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();

      // هدر جدول
      drawRoundRect(ctx, pad, y, innerW, 50, 14);
      ctx.fillStyle = C.surface2; ctx.fill();
      const cols = [
        { lbl: '#', x: W - pad - 24 },
        { lbl: 'تاریخ و ساعت', x: W - pad - 125 },
        { lbl: 'عملیات', x: W - pad - 340 },
        { lbl: 'ماشین', x: W - pad - 480 },
        { lbl: 'تعداد', x: W - pad - 675 },
        { lbl: 'دستمزد (تومان)', x: W - pad - 815 },
        { lbl: 'وضعیت', x: pad + 75 }
      ];
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted; ctx.font = `800 17px ${fontBase}`;
      cols.forEach(c => ctx.fillText(c.lbl, c.x, y + 32));

      let ry = y + 52;
      if (!jobs.length) {
        ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText('در این بازه زمانی سرویسی ثبت نشده است.', W / 2, ry + 30);
      } else {
        for (let i = 0; i < maxRows; i++) {
          const r = jobs[i];
          const fSt = getWorkerJobFifoStatus(r, fifoAlloc.map);
          const isPaid = fSt.status === 'paid';
          if (i % 2 === 1) {
            ctx.fillStyle = 'rgba(148,163,184,0.06)';
            ctx.fillRect(pad + 2, ry, innerW - 4, rowH);
          }
          ctx.strokeStyle = C.border; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(pad, ry); ctx.lineTo(W - pad, ry); ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
          ctx.fillText(toFaDigits(i + 1), cols[0].x, ry + 32);
          ctx.fillStyle = C.text; ctx.font = `700 17px ${fontBase}`;
          ctx.fillText(`${toFaDigits(r.date || '')}  ${toFaDigits(r.time || '')}`, cols[1].x, ry + 32);
          ctx.fillStyle = r.op === 'in' ? C.inCol : r.op === 'out' ? C.outCol : C.accent;
          ctx.font = `800 18px ${fontBase}`;
          ctx.fillText(getWorkerOpFa(r.op), cols[2].x, ry + 32);
          ctx.fillStyle = C.text; ctx.font = `700 17px ${fontBase}`;
          ctx.fillText((formatVehicleDisplay(r) || '—').slice(0, 18), cols[3].x, ry + 32);
          ctx.fillText((Number(r.qty) || 0) > 0 ? `${fmtQty(r.qty)}` : '—', cols[4].x, ry + 32);
          ctx.font = `800 18px ${fontBase}`;
          ctx.fillText(fmtNum(r.workerCost || 0), cols[5].x, ry + 32);
          ctx.fillStyle = isPaid ? C.inCol : C.outCol; ctx.font = `800 16px ${fontBase}`;
          ctx.fillText(isPaid ? 'تسویه' : 'بدهکار', cols[6].x, ry + 32);
          ry += rowH;
        }
        if (hasOverflow) {
          ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
          ctx.fillText(`+ ${fmtNum(jobs.length - maxRows)} سرویس دیگر (برای مشاهده کامل خروجی PDF بگیرید)`, W / 2, ry + 26);
        }
      }
      y += tableH + 18;

      // کادر جمع‌بندی مالی و طلب نهایی
      drawRoundRect(ctx, pad, y, innerW, 166, 18);
      ctx.fillStyle = C.surface2; ctx.fill();
      ctx.strokeStyle = st.finalBalance > 0 ? C.outCol : C.inCol; ctx.lineWidth = 2.2; ctx.stroke();

      const vBreakdownTxt = ['van', 'khavar', 'truck', 'move'].filter(k => st.breakdown[k].count > 0)
        .map(k => `${st.breakdown[k].label}: ${fmtNum(st.breakdown[k].count)} (${fmtNum(st.breakdown[k].amount)} ت)`).join('   •   ') || '—';
      ctx.textAlign = 'right';
      ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
      ctx.fillText(`تفکیک ماشین‌ها: ${vBreakdownTxt}`, W - pad - 24, y + 38);
      ctx.fillStyle = C.text; ctx.font = `700 19px ${fontBase}`;
      ctx.fillText(`مانده قبلی: ${fmtNum(st.priorBalance)} ت   |   کارکرد دوره: ${fmtNum(st.periodEarned)} ت   |   واریزی‌ها: ${fmtNum(st.periodPays + st.periodPaidOnRec)} ت`, W - pad - 24, y + 82);
      ctx.fillStyle = st.finalBalance > 0 ? C.outCol : C.inCol; ctx.font = `800 28px ${fontBase}`;
      ctx.fillText(`مانده / طلب قابل پرداخت: ${balTxt}`, W - pad - 24, y + 136);

      ctx.textAlign = 'right';
      ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
      if (typeof drawCoopStockViralQrFooter === 'function') drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'گزارش اختصاصی کارفرمای کارگران', ''); else ctx.fillText('CoopStock • گزارش اختصاصی کارفرمای کارگران (نسخه ۸.۱۰.۱۰)', W - pad, H - 18);

      const fname = buildExportFileName('Crew-Employer', 'png');
      state.workerEmpRep.filename = fname;
      const dataUrl = canvas.toDataURL('image/png');
      state.workerEmpRep.dataUrl = dataUrl;
      const img = document.getElementById('wem-preview-img');
      if (img) img.src = dataUrl;
      try { canvas.toBlob(b => { state.workerEmpRep.blob = b; }, 'image/png'); } catch (e) { state.workerEmpRep.blob = null; }
    }

    function downloadWorkerEmployerPng() {
      if (!state.workerEmpRep.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.workerEmpRep.dataUrl;
      a.download = buildExportFileName('Crew-Employer', 'png');
      a.click();
      showToast('عکس گزارش کارفرمای کارگران ذخیره شد');
    }

    function copyWorkerEmployerText(silent = false) {
      const txt = document.getElementById('wem-text')?.value || '';
      if (!txt) return;
      navigator.clipboard?.writeText(txt).then(() => { if (!silent) showToast('متن گزارش کپی شد'); }).catch(() => {});
    }

    async function shareWorkerEmployerReport() {
      const txt = document.getElementById('wem-text')?.value || '';
      const fname = state.workerEmpRep.filename || 'worker-employer-report.png';
      try {
        const blob = state.workerEmpRep.blob || (state.workerEmpRep.dataUrl ? dataUrlToBlob(state.workerEmpRep.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'گزارش کارفرمای کارگران', text: txt });
            return;
          }
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      downloadWorkerEmployerPng(); copyWorkerEmployerText(true);
      showToast('عکس گزارش ذخیره و متن کپی شد؛ در پیام‌رسان ارسال کنید');
    }

    function printWorkerEmployerPDF() {
      const wid = state.workerEmpRep.workerId || 'all';
      const fromEn = normOptionalDateEn(document.getElementById('wem-from')?.value || '');
      const toEn = normOptionalDateEn(document.getElementById('wem-to')?.value || '');
      const st = calcWorkerStatement(wid, fromEn, toEn);
      const fifoAlloc = computeWorkerFifoAllocation(wid);
      const activeWk = wid !== 'all' ? state.workers.find(w => w.id === wid) : getDefaultWorker();
      const wkTitle = wid === 'all' ? (activeWk ? activeWk.name : 'تیم کارگران انبار') : (activeWk ? activeWk.name : 'کارگران');
      const whName = state.activeWarehouseId === 'all' ? `${getBusinessFullTitle()} — کل انبارها` : getBusinessAndWarehousePhrase(state.activeWarehouseId);
      const periodLbl = getWorkerEmployerPeriodLabel();
      const jobs = (st.periodJobs || []).slice().sort((a, b) => ((a.date || '') + ' ' + (a.time || '')).localeCompare((b.date || '') + ' ' + (b.time || '')));
      const balTxt = st.finalBalance > 0 ? `${fmtNum(st.finalBalance)} تومان طلب` : (st.finalBalance < 0 ? `${fmtNum(Math.abs(st.finalBalance))} تومان بستانکار` : 'تسویه کامل');

      const root = document.getElementById('print-report-root');
      if (!root) return;
      const vehSummary = ['van', 'khavar', 'truck', 'move'].filter(k => st.breakdown[k].count > 0)
        .map(k => `${st.breakdown[k].label}: ${fmtNum(st.breakdown[k].count)} سرویس (${fmtNum(st.breakdown[k].amount)} تومان)`).join('  |  ') || '—';

      root.innerHTML = `
        <div class="pr-header">
          <div class="pr-brand">
            <div class="pr-logo-box"><svg width="30" height="34"><use href="#coopstock-logo"/></svg></div>
            <div>
              <h2 style="margin:0;font-size:16px;">گزارش کارکرد و طلب کارگران — ${escapeHtml(wkTitle)}</h2>
              <div style="font-size:11px;color:#4b5563;margin-top:3px;">${escapeHtml(whName)} • ${escapeHtml(periodLbl)}</div>
            </div>
          </div>
          <div style="text-align:left;font-size:10.5px;color:#4b5563;">
            <div>تاریخ چاپ: ${toFaDigits(getShamsiDateEn(0))}</div>
            <div>CoopStock v8.10.10</div>
          </div>
        </div>
        <div class="pr-kpi-grid">
          <div class="pr-kpi"><span class="pr-kpi-lbl">تعداد کل بارها</span><span class="pr-kpi-val">${fmtNum(jobs.length)} سرویس</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">کارکرد این بازه</span><span class="pr-kpi-val">${fmtNum(st.periodEarned)} تومان</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">جمع واریزی‌ها</span><span class="pr-kpi-val">${fmtNum(st.periodPays + st.periodPaidOnRec)} تومان</span></div>
          <div class="pr-kpi"><span class="pr-kpi-lbl">طلب / مانده نهایی</span><span class="pr-kpi-val" style="color:${st.finalBalance > 0 ? '#b91c1c' : '#15803d'};">${balTxt}</span></div>
        </div>
        <div class="pr-section" style="font-size:11px;padding:8px 12px;border:1px solid #e5e7eb;border-radius:10px;background:#f9fafb;">
          <strong>تفکیک ماشین‌ها:</strong> ${escapeHtml(vehSummary)}
          ${st.priorBalance !== 0 ? `<br/><strong>مانده قبلی:</strong> ${fmtNum(st.priorBalance)} تومان` : ''}
          ${st.periodManual !== 0 ? ` &nbsp;|&nbsp; <strong>بدهی دستی / پاداش:</strong> ${fmtNum(st.periodManual)} تومان` : ''}
        </div>
        <div class="pr-section">
          <h3 class="pr-sec-title">لیست کامل سرویس‌های انجام‌شده (${fmtNum(jobs.length)} بار — ${fmtQty(st.totalCartons)} کارتن)</h3>
          <table class="pr-table">
            <thead><tr><th>ردیف</th><th>تاریخ</th><th>ساعت</th><th>نوع عملیات</th><th>نوع ماشین</th><th>تعداد کارتن</th><th>دستمزد (تومان)</th><th>وضعیت</th></tr></thead>
            <tbody>
              ${jobs.length ? jobs.map((r, i) => {
                const fSt = getWorkerJobFifoStatus(r, fifoAlloc.map);
                const isPaid = fSt.status === 'paid';
                return `<tr>
                  <td>${toFaDigits(i + 1)}</td>
                  <td>${toFaDigits(r.date || '')}</td>
                  <td>${toFaDigits(r.time || '')}</td>
                  <td><span class="pr-pill pr-pill-${r.op}">${getWorkerOpFa(r.op)}</span></td>
                  <td>${escapeHtml(formatVehicleDisplay(r) || '—')}</td>
                  <td>${(Number(r.qty) || 0) > 0 ? fmtQty(r.qty) : '—'}</td>
                  <td><strong>${fmtNum(r.workerCost || 0)}</strong></td>
                  <td>${isPaid ? 'تسویه شده' : 'بدهکار'}</td>
                </tr>`;
              }).join('') : '<tr><td colspan="8" style="text-align:center;">سرویسی در این بازه ثبت نشده است.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
      triggerCleanPdfPrint('Crew-Employer', 120);
    }

/* =========================================================================
       ماژول ارسال گزارش اختصاصی تک‌بار (PNG + عکس‌های اصلی + تفکیک مالی) — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    function getRecordAttachedPhotos(r) {
      if (!r) return [];
      const pk = r.photoKeys || {};
      const slots = [
        ['cargo', 'عکس بار'],
        ['bill', r.op === 'waste' ? 'عکس ضایعات' : r.op === 'transfer' ? 'حواله انتقالی' : 'بارنامه'],
        ['weighbridge', 'باسکول'],
        ['exit', 'برگه خروج']
      ];
      return slots
        .filter(([slot]) => pk[slot] && state.photos[pk[slot]])
        .map(([slot, cap]) => ({ slot, cap, key: pk[slot], src: state.photos[pk[slot]] }));
    }

    function openRecordShareModal(id) {
      const r = state.records.find(x => x.id === id);
      if (!r) return showToast('ثبت مورد نظر یافت نشد');
      state.recordShare.recordId = id;
      const finChk = document.getElementById('rsh-include-fin');
      const phChk = document.getElementById('rsh-include-photos');
      if (finChk) finChk.checked = true;
      if (phChk) phChk.checked = true;
      document.getElementById('record-share-modal').classList.remove('hidden');
      renderRecordShareModal();
    }

    function buildRecordShareData(r, includeFin) {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getWhById(r.warehouseId);
      const isWaste = r.op === 'waste';
      const isMove = r.op === 'move';
      const opTitle = r.op === 'in' ? 'گزارش ورود بار به انبار'
        : r.op === 'out' ? 'گزارش خروج بار از انبار'
        : r.op === 'transfer' ? 'گزارش انتقال بار بین انبارها'
        : isMove ? 'گزارش جابجایی انبار'
        : 'گزارش شکستگی و ضایعات';
      const totalKg = calcRecordTotalKg(r);
      const eggs = isWaste ? getRecordWasteEggs(r) : 0;

      const rows = [];
      rows.push(['تاریخ و ساعت', `${toFaDigits(r.date)} — ساعت ${toFaDigits(r.time || '--')}`]);

      if (isWaste) {
        const wC = Math.floor(eggs / 180), wT = Math.floor((eggs % 180) / 30), wE = eggs % 30;
        rows.push(['مقدار ضایعات', `${fmtQty(eggs / 180)} کارتن (${fmtNum(wC)} کارتن، ${fmtNum(wT)} شانه، ${fmtNum(wE)} عدد)`]);
        rows.push(['نوع بار', r.cargo || 'ساده']);
        rows.push(['علت و مسئولیت', `${r.wasteReason || 'سایر'} • مسئولیت: ${r.wasteResp || 'نامشخص'}`]);
        if (r.refOp) rows.push(['بار مرتبط', `${r.refOp === 'in' ? 'ورود' : 'خروج'} ${fmtQty(r.refQty || 0)} کارتن (${toFaDigits(r.refDate || '')})`]);
      } else {
        const qtyStr = Number(r.qty) > 0 ? `${fmtQty(r.qty)} کارتن • ${r.cargo || 'ساده'}` : (r.cargo || 'ساده');
        rows.push(['مقدار و نوع بار', qtyStr]);
        if (totalKg > 0 || r.weight) {
          const wTxt = totalKg > 0
            ? `${fmtQty(totalKg)} کیلوگرم (${fmtNum(totalKg / 1000, 2)} تن)${r.weight ? ' • ' + fmtQty(r.weight) + ' ک/کارتن' : ''}`
            : `${fmtQty(r.weight)} کیلوگرم / کارتن`;
          rows.push(['وزن بار', wTxt]);
        }
        rows.push([isMove ? 'مقیاس کارگری' : 'خودرو', formatVehicleDisplay(r)]);
      }

      if (r.op === 'transfer') {
        rows.push(['مسیر انتقال', `از ${getWhById(r.fromWarehouseId).name} ← به ${getWhById(r.toWarehouseId).name}`]);
      }
      if (r.buyer) {
        rows.push(['خریدار', r.buyer + (r.exitSlipNo ? ` (شماره حواله: ${toFaDigits(r.exitSlipNo)})` : '')]);
      }
      if (Array.isArray(r.refLots) && r.refLots.length > 1) {
        const lotsTxt = r.refLots.map((l, i) => `${toFaDigits(String(i + 1))}) ${l.farm || l.seller || 'ورودی'} (${fmtQty(l.qty)} کارتن)`).join(' • ');
        rows.push([`تفکیک ${toFaDigits(String(r.refLots.length))} پارت`, lotsTxt]);
      } else if ((r.op === 'out' || r.op === 'transfer' || r.op === 'move') && r.refRecordId) {
        rows.push(['بار ورودی مرجع', `ورودی ${toFaDigits(r.refDate || '')}${r.refFarm ? ' • ' + r.refFarm : ''}`]);
      }
      if (r.farm || r.seller) {
        const party = [r.farm ? `مرغداری ${r.farm}` : '', r.seller ? `واسطه: ${r.seller}` : ''].filter(Boolean).join(' • ');
        rows.push(['مرغداری / مبدأ', party]);
      }
      if (r.driver || r.plate || r.driverPhone) {
        const drvPhone = r.driver ? getDriverPhone(r.driver, r.driverPhone || '') : (r.driverPhone || '');
        const drvStr = [r.driver || '', drvPhone ? `تماس: ${toFaDigits(drvPhone)}` : '', r.plate ? `پلاک: ${formatPlateDisplay(r.plate)}` : ''].filter(Boolean).join(' | ');
        rows.push(['راننده و تماس', drvStr]);
      }

      if (includeFin) {
        if (isWaste) {
          if ((r.wasteLoss || 0) > 0) rows.push(['برآورد خسارت مالی', `${fmtNum(r.wasteLoss)} تومان`]);
        } else {
          rows.push(['هزینه کارگر', `${fmtNum(r.workerCost || 0)} تومان (${r.workerPaid ? 'تسویه شده' : 'بدهکار'})`]);
          if ((r.freightCost || 0) > 0) {
            rows.push(['کرایه بار', `${fmtNum(r.freightCost)} تومان (${r.freightPaid ? 'تسویه شده' : 'بدهکار'})`]);
          }
          if ((r.unitPrice || 0) > 0) {
            const tp = Number(r.totalPrice) || Math.round((Number(r.qty) || 0) * Number(r.unitPrice));
            rows.push(['قیمت فی / جمع کل', `فی ${fmtNum(r.unitPrice)} ت • جمع ${fmtNum(tp)} تومان`]);
          }
        }
      }

      if (r.notes) rows.push(['توضیحات', toFaDigits(r.notes)]);

      const headerSub = `${getBusinessFullTitle()} • ${getWarehouseFullTitle(wh)}`;
      const textLines = [
        `📦 ${opTitle}`,
        `🏢 ${headerSub}`,
        '────────────────────',
        ...rows.map(([k, v]) => `• ${k}: ${v}`)
      ];
      return { opTitle, headerSub, rows, text: textLines.join('\n') };
    }

    async function renderRecordShareModal() {
      const r = state.records.find(x => x.id === state.recordShare.recordId);
      if (!r) return;
      const seq = ++state.recordShare.renderSeq;
      const includeFin = !!document.getElementById('rsh-include-fin')?.checked;
      const attached = getRecordAttachedPhotos(r);
      const phWrap = document.getElementById('rsh-photos-toggle-wrap');
      const phLbl = document.getElementById('rsh-photos-toggle-lbl');
      const origBtn = document.getElementById('rsh-orig-photos-btn');
      const origLbl = document.getElementById('rsh-orig-photos-lbl');

      const dlOrigBtn = document.getElementById('rsh-dl-orig-btn');
      const dlOrigLbl = document.getElementById('rsh-dl-orig-lbl');
      if (phWrap) phWrap.classList.toggle('hidden', attached.length === 0);
      if (phLbl) phLbl.textContent = `نمایش عکس‌ها در کارت (${fmtNum(attached.length)} عکس)`;
      if (origBtn) origBtn.classList.toggle('hidden', attached.length === 0);
      if (origLbl) origLbl.textContent = `ارسال متن + فایل اصلی عکس‌ها (${fmtNum(attached.length)} عکس با کیفیت کامل)`;
      if (dlOrigBtn) dlOrigBtn.classList.toggle('hidden', attached.length === 0);
      if (dlOrigLbl) dlOrigLbl.textContent = `دانلود یکجای فایل اصلی عکس‌ها (${fmtNum(attached.length)} عکس JPG)`;

      const includePhotos = attached.length > 0 && !!document.getElementById('rsh-include-photos')?.checked;
      const data = buildRecordShareData(r, includeFin);
      document.getElementById('rsh-title').innerHTML = `<svg class="ic" style="color:var(--in);"><use href="#ic-share"/></svg> ${escapeHtml(data.opTitle)}`;
      document.getElementById('rsh-text').value = data.text;

      await renderRecordShareCanvas(r, data, includePhotos ? attached : [], seq);
    }

    async function renderRecordShareCanvas(r, data, attachedPhotos, seq) {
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
        outC: cs.getPropertyValue('--out').trim() || '#fb7185',
        wasteC: cs.getPropertyValue('--waste').trim() || '#fbbf24',
        moveC: cs.getPropertyValue('--move').trim() || '#a78bfa'
      };
      const opAccent = r.op === 'in' ? C.inC : r.op === 'out' ? C.outC : r.op === 'waste' ? C.wasteC : r.op === 'move' ? C.moveC : C.accent;
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2;

      const [logoImg, loadedImgs] = await Promise.all([
        loadCanvasImage(bp.logo || ''),
        Promise.all(attachedPhotos.map(async p => ({ cap: p.cap, img: await loadCanvasImage(p.src) })))
      ]);
      if (seq !== state.recordShare.renderSeq) return;
      const validImgs = loadedImgs.filter(x => x && x.img);

      // محاسبه ارتفاع داینامیک سطرها با شکستن خطوط بلند
      const tmpCtx = document.createElement('canvas').getContext('2d');
      tmpCtx.font = `700 22px ${fontBase}`;
      const wrappedRows = data.rows.map(([k, v]) => {
        const lines = wrapCanvasLines(tmpCtx, v, innerW - 255);
        return { k, lines, h: Math.max(58, lines.length * 32 + 26) };
      });
      const rowsTotalH = wrappedRows.reduce((a, b) => a + b.h + 10, 0);

      let photosBlockH = 0;
      const pCols = validImgs.length === 1 ? 1 : 2;
      const pTileH = pCols === 1 ? 380 : 250;
      if (validImgs.length) {
        const pRows = Math.ceil(validImgs.length / pCols);
        photosBlockH = 44 + pRows * pTileH + (pRows - 1) * 14 + 12;
      }

      const H = 36 + 148 + 20 + rowsTotalH + (photosBlockH ? 14 + photosBlockH : 0) + 64;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = opAccent; ctx.fillRect(0, 0, W, 8);

      // سربرگ کارت
      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 148, 24);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = opAccent; ctx.lineWidth = 2.2; ctx.stroke();

      if (logoImg) {
        drawCoverImage(ctx, logoImg, W - pad - 118, y + 24, 98, 98, 20);
      } else {
        drawRoundRect(ctx, W - pad - 118, y + 24, 98, 98, 20);
        ctx.fillStyle = C.surface2; ctx.fill();
        drawRoosterLogoCanvas(ctx, W - pad - 106, y + 30, 0.72, opAccent);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = opAccent; ctx.font = `800 32px ${fontBase}`;
      ctx.fillText(data.opTitle, W - pad - 138, y + 55);
      ctx.fillStyle = C.text; ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(data.headerSub, W - pad - 138, y + 100);

      // ردیف‌های مشخصات
      y += 168;
      wrappedRows.forEach(row => {
        drawRoundRect(ctx, pad, y, innerW, row.h, 15);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillStyle = C.muted; ctx.font = `700 20px ${fontBase}`;
        ctx.fillText(row.k + ':', W - pad - 20, y + 29);

        ctx.fillStyle = C.text; ctx.font = `800 22px ${fontBase}`;
        row.lines.forEach((ln, idx) => {
          ctx.fillText(ln, W - pad - 225, y + 29 + idx * 32);
        });
        y += row.h + 10;
      });

      // گالری مستندات تصویری همین بار
      if (validImgs.length) {
        y += 14;
        ctx.textAlign = 'right';
        ctx.fillStyle = opAccent; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(`مستندات تصویری این ثبت (${fmtNum(validImgs.length)} تصویر)`, W - pad, y + 16);
        y += 42;

        const gap = 14;
        const tileW = (innerW - (pCols - 1) * gap) / pCols;
        validImgs.forEach((ph, idx) => {
          const row = Math.floor(idx / pCols);
          const col = idx % pCols;
          const tx = W - pad - tileW - col * (tileW + gap);
          const ty = y + row * (pTileH + gap);
          drawCoverImage(ctx, ph.img, tx, ty, tileW, pTileH, 16);
          drawRoundRect(ctx, tx, ty, tileW, pTileH, 16);
          ctx.strokeStyle = C.border; ctx.lineWidth = 1.6; ctx.stroke();

          drawRoundRect(ctx, tx + 12, ty + pTileH - 42, tileW - 24, 30, 10);
          ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff'; ctx.font = `700 17px ${fontBase}`;
          ctx.fillText(ph.cap, tx + tileW / 2, ty + pTileH - 26);
        });
      }

      // فوتر
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted; ctx.font = `700 17px ${fontBase}`;
      if (typeof drawCoopStockViralQrFooter === 'function') drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'گزارش اختصاصی ثبت انبار', ''); else ctx.fillText(`CoopStock نسخه ۸.۱۰.۱۰ • گزارش اختصاصی ثبت انبار`, W / 2, H - 28);

      state.recordShare.dataUrl = canvas.toDataURL('image/png');
      state.recordShare.filename = buildExportFileName('Load-Card', 'png');
      const imgEl = document.getElementById('rsh-preview-img');
      if (imgEl) imgEl.src = state.recordShare.dataUrl;
      canvas.toBlob(b => { state.recordShare.blob = b; }, 'image/png');
    }

    function downloadRecordSharePng() {
      if (!state.recordShare.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.recordShare.dataUrl;
      a.download = buildExportFileName('Load-Card', 'png');
      a.click();
      showToast('تصویر گزارش بار ذخیره شد');
    }

    function copyRecordShareText(silent = false) {
      const txt = document.getElementById('rsh-text')?.value || '';
      if (!txt) return;
      if (silent) {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      } else {
        copyTextToClipboard(txt, 'متن گزارش بار کپی شد');
      }
    }

    async function shareRecordCardPNG() {
      const txt = document.getElementById('rsh-text')?.value || '';
      const fname = state.recordShare.filename || 'record-report.png';
      try {
        const blob = state.recordShare.blob || (state.recordShare.dataUrl ? dataUrlToBlob(state.recordShare.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'گزارش بار CoopStock', text: txt });
            return;
          }
          await navigator.share({ title: 'گزارش بار CoopStock', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      copyRecordShareText(true);
      downloadRecordSharePng();
      showToast('متن کپی و تصویر گزارش ذخیره شد؛ در پیام‌رسان ارسال کنید');
    }

    async function shareRecordOriginalPhotos() {
      const r = state.records.find(x => x.id === state.recordShare.recordId);
      if (!r) return;
      const attached = getRecordAttachedPhotos(r);
      const txt = document.getElementById('rsh-text')?.value || '';
      if (!attached.length) return shareRecordCardPNG();
      const items = attached.map((p, idx) => ({
        src: p.src,
        filename: buildRecordPhotoFileName(r, `${idx + 1}-${p.cap}`)
      }));
      const ok = await sharePhotoBatchNow(items, 'مستندات بار CoopStock', txt);
      if (!ok) copyRecordShareText(true);
    }


