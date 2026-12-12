    /* =========================================================================
       ۷.۵. مدیریت پروفایل کسب‌وکار، چند انبار و اشتراک‌گذاری کارت (نسخه ۶.۱.۰)
       ========================================================================= */
    function getDefaultWhId() {
      return (state.warehouses && state.warehouses[0] && state.warehouses[0].id) || 'wh_default';
    }
    function getWhById(id) {
      return (state.warehouses || []).find(w => w && w.id === id) || (state.warehouses && state.warehouses[0]) || DEFAULT_WAREHOUSE;
    }
    function getBusinessTypePrefix() {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      if (isEn()) {
        if (bp.type === 'farm') return 'Farm';
        if (bp.type === 'wholesale') return 'Wholesale';
        return 'Company';
      }
      if (isTr()) {
        if (bp.type === 'farm') return 'Çiftlik';
        if (bp.type === 'wholesale') return 'Toptancı';
        return 'Şirket';
      }
      if (bp.type === 'farm') return 'مرغداری';
      if (bp.type === 'wholesale') return 'بنکداری';
      return 'شرکت';
    }
    function getBusinessFullTitle(fallback = 'CoopStock') {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const name = String(bp.name || '').trim();
      if (!name) return fallback;
      if (isEn() || isTr()) return name;
      const pref = getBusinessTypePrefix();
      if (/^(شرکت|مرغداری|بنکداری|حجره|پخش|مجموعه|بازرگانی)\s/.test(name)) return name;
      return `${pref} ${name}`;
    }
    function getWarehouseFullTitle(whOrId) {
      const wh = (whOrId && typeof whOrId === 'object') ? whOrId : getWhById(whOrId || state.activeWarehouseId);
      const name = String(wh?.name || (isEn() ? 'Main Warehouse' : isTr() ? 'Merkez Depo' : 'انبار مرکزی')).trim();
      if (isEn() || isTr()) return name;
      if (/^(انبار|سردخانه|سالن|شعبه)\s/.test(name)) return name;
      return `انبار ${name}`;
    }
    function getBusinessAndWarehousePhrase(whOrId) {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const whFull = getWarehouseFullTitle(whOrId);
      if (bp && String(bp.name || '').trim()) {
        if (isEn()) return `${getBusinessFullTitle()} — ${whFull}`;
        if (isTr()) return `${getBusinessFullTitle()} — ${whFull}`;
        return `${getBusinessFullTitle()} در ${whFull}`;
      }
      return whFull;
    }

    function getActiveWhObj() {
      if (state.activeWarehouseId === 'all') {
        return { id: 'all', name: isEn() ? 'All Warehouses' : 'کل انبارها' };
      }
      return getWhById(state.activeWarehouseId);
    }
    function getRecordWhId(item) {
      return (item && item.warehouseId) || getDefaultWhId();
    }
    function getScopedRecords(list = state.records, whId = state.activeWarehouseId) {
      if (whId === 'all') return list;
      return list.filter(r => {
        if (!r) return false;
        if (r.op === 'transfer') return r.fromWarehouseId === whId || r.toWarehouseId === whId;
        return getRecordWhId(r) === whId;
      });
    }
    function getScopedPayments(list = state.payments, whId = state.activeWarehouseId) {
      if (whId === 'all') return list;
      return list.filter(p => p && (p.target === 'driver' || getRecordWhId(p) === whId));
    }
    function getScopedManualDebts(list = state.manualDebts, whId = state.activeWarehouseId) {
      if (whId === 'all') return list;
      return list.filter(d => d && (d.target === 'driver' || getRecordWhId(d) === whId));
    }

    function renderWarehouseSwitcherBar() {
      const nameEl = document.getElementById('wh-bar-name');
      const avEl = document.getElementById('wh-bar-avatar');
      const shareBtn = document.getElementById('wh-bar-share-btn');
      if (!nameEl || !avEl) return;
      const unitEl = document.getElementById('wh-bar-stock-unit');
      if (unitEl) unitEl.textContent = isEn() ? 'Ctn' : (isTr() ? 'Koli' : 'کارتن');
      if (state.activeWarehouseId === 'all') {
        nameEl.textContent = isEn() ? `All WH (${fmtNum(state.warehouses.length)})` : (isTr() ? `Tüm Depolar (${fmtNum(state.warehouses.length)})` : `همه انبارها (${fmtNum(state.warehouses.length)})`);
        avEl.innerHTML = '<svg class="ic ic-sm"><use href="#ic-building"/></svg>';
        const coLbl = isEn() ? 'Co. Card' : (isTr() ? 'Şirket Kartı' : 'کارت شرکت');
        if (shareBtn) shareBtn.innerHTML = `<svg class="ic ic-sm"><use href="#ic-share"/></svg> <span id="wh-bar-share-lbl">${coLbl}</span>`;
      } else {
        const wh = getWhById(state.activeWarehouseId);
        nameEl.textContent = wh.name || (isEn() ? 'Main WH' : (isTr() ? 'Ana Depo' : 'انبار مرکزی'));
        avEl.innerHTML = wh.photo ? `<img src="${wh.photo}" alt="انبار"/>` : '<svg class="ic ic-sm"><use href="#ic-map-pin"/></svg>';
        const profLbl = isEn() ? 'WH Profile' : (isTr() ? 'Depo Profili' : 'پروفایل انبار');
        if (shareBtn) shareBtn.innerHTML = `<svg class="ic ic-sm"><use href="#ic-map-pin"/></svg> <span id="wh-bar-share-lbl">${profLbl}</span>`;
      }
      const sbName = document.getElementById('sb-wh-name');
      const sbAv = document.getElementById('sb-wh-avatar');
      if (sbName) sbName.textContent = nameEl.textContent;
      if (sbAv) sbAv.innerHTML = avEl.innerHTML;
      renderEntryWarehouseGrid();
    }

    function selectEntryWarehouse(whId) {
      state.form.entryWhId = whId;
      if (typeof pruneMismatchedOutSourceLots === 'function') pruneMismatchedOutSourceLots(whId);
      renderEntryWarehouseGrid();
      if (typeof syncOutSourceUI === 'function') syncOutSourceUI();
    }
    function renderEntryWarehouseGrid() {
      const wrap = document.getElementById('f-wh-select-wrap');
      const grid = document.getElementById('f-wh-grid');
      if (!wrap || !grid) return;
      if (state.warehouses.length <= 1) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      const selId = state.form.entryWhId || (state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId);
      state.form.entryWhId = selId;
      grid.innerHTML = state.warehouses.map(w => `
        <button type="button" class="choice-btn ${selId === w.id ? 'active' : ''}" onclick="selectEntryWarehouse('${w.id}')">${escapeHtml(w.name)}</button>`).join('');
    }

    function selectActiveWarehouse(whId) {
      state.activeWarehouseId = whId;
      state.form.entryWhId = whId === 'all' ? getDefaultWhId() : whId;
      if (typeof pruneMismatchedOutSourceLots === 'function') pruneMismatchedOutSourceLots(state.form.entryWhId);
      if (typeof renderEntryWarehouseGrid === 'function') renderEntryWarehouseGrid();
      if (typeof syncOutSourceUI === 'function') syncOutSourceUI();
      SafeDB.setKV('activeWarehouseId', whId);
      closeModal('wh-switcher-modal');
      renderWarehouseSwitcherBar();
      renderDashboard();
      if (state.tab === 'history') renderHistory();
      if (state.tab === 'reports') renderReports();
      if (state.tab === 'settings') renderSettings();
      const lbl = whId === 'all' ? 'نمای کل شرکت (همه انبارها)' : getWhById(whId).name;
      showToast('انبار فعال: ' + lbl);
    }

    function openWhSwitcherModal() {
      const list = document.getElementById('wh-switcher-list');
      if (!list) return;
      const allActive = state.activeWarehouseId === 'all';
      let html = `
        <button type="button" class="custom-select-opt ${allActive ? 'active' : ''}" onclick="selectActiveWarehouse('all')">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="wh-avatar-sm"><svg class="ic ic-sm"><use href="#ic-building"/></svg></span>
            <span>همه انبارها</span>
          </div>
          <span class="custom-select-radio"></span>
        </button>`;
      html += state.warehouses.map(w => {
        const isAct = state.activeWarehouseId === w.id;
        return `
        <button type="button" class="custom-select-opt ${isAct ? 'active' : ''}" onclick="selectActiveWarehouse('${w.id}')">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="wh-avatar-sm">${w.photo ? `<img src="${w.photo}" alt=""/>` : '<svg class="ic ic-sm"><use href="#ic-map-pin"/></svg>'}</span>
            <div style="display:flex;flex-direction:column;text-align:right;min-width:0;">
              <span class="truncate">${escapeHtml(w.name)}</span>
              <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:600;">${escapeHtml(w.type || 'انبار')}${w.manager ? ' • ' + escapeHtml(w.manager) : ''}</span>
            </div>
          </div>
          <span class="custom-select-radio"></span>
        </button>`;
      }).join('');
      list.innerHTML = html;
      document.getElementById('wh-switcher-modal').classList.remove('hidden');
    }

    function shareActiveWarehouseProfile() {
      if (state.activeWarehouseId === 'all') openShareProfileModal('business');
      else openShareProfileModal('warehouse', state.activeWarehouseId);
    }

    /* --- پروفایل کسب‌وکار --- */
    function renderSettingsBusinessAndWarehouses() {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const typeObj = BIZ_TYPES.find(t => t.id === bp.type) || BIZ_TYPES[0];
      const badge = document.getElementById('set-biz-type-badge');
      if (badge) badge.textContent = typeObj.label;

      const sum = document.getElementById('set-biz-summary');
      if (sum) {
        const subMeta = bp.type === 'company'
          ? [bp.companySubtype, bp.manager ? 'مدیریت: ' + bp.manager : ''].filter(Boolean).join(' • ')
          : bp.type === 'farm'
          ? [bp.farmCapacity ? fmtNum(parseNum(bp.farmCapacity)) + ' قطعه' : '', bp.manager ? 'مدیریت: ' + bp.manager : ''].filter(Boolean).join(' • ')
          : [bp.wsHours ? 'ساعت کار: ' + bp.wsHours : '', bp.manager ? 'مدیریت: ' + bp.manager : ''].filter(Boolean).join(' • ');
        sum.innerHTML = `
          <div class="wh-avatar-md">${bp.logo ? `<img src="${bp.logo}" alt="لوگو"/>` : '<svg class="ic ic-lg"><use href="#ic-building"/></svg>'}</div>
          <div style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;">
            <strong style="font-size:0.8438rem;" class="truncate">${escapeHtml(bp.name || 'نام کسب‌وکار ثبت نشده است')}</strong>
            <span style="font-size:0.6875rem;color:var(--text-muted);" class="truncate">${escapeHtml(subMeta || 'برای تکمیل مشخصات، ویرایش پروفایل را لمس کنید')}</span>
          </div>`;
      }

      const wList = document.getElementById('set-warehouses-list');
      if (wList) {
        wList.innerHTML = state.warehouses.map(w => `
          <div class="tx-card" style="border-right-color:${state.activeWarehouseId === w.id ? 'var(--accent)' : 'var(--border-strong)'};">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="wh-avatar-md" style="width:42px;height:42px;">${w.photo ? `<img src="${w.photo}" alt=""/>` : '<svg class="ic"><use href="#ic-map-pin"/></svg>'}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;flex:1;">
                <strong style="font-size:0.8125rem;" class="truncate">${escapeHtml(w.name)}</strong>
                ${state.activeWarehouseId === w.id ? '<span class="badge badge-ok">فعال</span>' : ''}
              </div>
            </div>
            <div class="tx-info-grid">
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('نوع انبار', 'Type', 'Depo Türü')}</span>
                <span class="tx-info-val">${escapeHtml(w.type || '—')}</span>
              </div>
              <div class="tx-info-cell">
                <span class="tx-info-lbl">${t('مسئول انبار', 'Manager', 'Sorumlu')}</span>
                <span class="tx-info-val">${escapeHtml(w.manager || '—')}</span>
              </div>
              ${w.hours ? `<div class="tx-info-cell">
                <span class="tx-info-lbl">${t('ساعات کاری', 'Hours', 'Çalışma Saatleri')}</span>
                <span class="tx-info-val">${escapeHtml(w.hours)}</span>
              </div>` : ''}
              ${w.capacity ? `<div class="tx-info-cell">
                <span class="tx-info-lbl">${t('ظرفیت', 'Capacity', 'Kapasite')}</span>
                <span class="tx-info-val mono">${fmtNum(parseNum(w.capacity))} ${t('کارتن', 'cartons', 'koli')}</span>
              </div>` : ''}
            </div>
            <div class="tx-actions-bar">
              <button type="button" class="btn btn-xs btn-primary" onclick="openShareProfileModal('warehouse','${w.id}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال پروفایل</button>
              <button type="button" class="btn btn-xs btn-secondary" onclick="openWarehouseModal('${w.id}')"><svg class="ic ic-sm"><use href="#ic-edit"/></svg> ویرایش</button>
              ${state.warehouses.length > 1 ? `<button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="deleteWarehouse('${w.id}')"><svg class="ic ic-sm"><use href="#ic-trash"/></svg> حذف</button>` : ''}
            </div>
          </div>`).join('');
      }
    }

    function openBusinessModal() {
      const bp = { ...DEFAULT_BUSINESS_PROFILE, ...(state.businessProfile || {}) };
      state.bizForm = { type: bp.type || 'company', companySubtype: bp.companySubtype || 'مسئولیت محدود', logo: bp.logo || '' };
      document.getElementById('biz-name').value = bp.name || '';
      document.getElementById('biz-manager').value = bp.manager || '';
      document.getElementById('biz-national-id').value = toFaDigits(bp.nationalId || '');
      document.getElementById('biz-reg-no').value = toFaDigits(bp.regNo || '');
      document.getElementById('biz-econ-code').value = toFaDigits(bp.econCode || '');
      document.getElementById('biz-farm-code').value = toFaDigits(bp.farmCode || '');
      document.getElementById('biz-farm-capacity').value = bp.farmCapacity ? fmtNum(parseNum(bp.farmCapacity)) : '';
      document.getElementById('biz-farm-halls').value = toFaDigits(bp.farmHalls || '');
      document.getElementById('biz-farm-daily').value = toFaDigits(bp.farmDaily || '');
      document.getElementById('biz-farm-scale').checked = !!bp.farmScale;
      document.getElementById('biz-farm-cold').checked = !!bp.farmCold;
      document.getElementById('biz-ws-license').value = toFaDigits(bp.wsLicense || '');
      document.getElementById('biz-ws-hours').value = bp.wsHours || '';
      document.getElementById('biz-phone').value = toFaDigits(bp.phone || '');
      document.getElementById('biz-mobile').value = toFaDigits(bp.mobile || '');
      document.getElementById('biz-address').value = bp.address || '';
      document.getElementById('biz-location').value = bp.location || '';
      document.getElementById('biz-email').value = bp.email || '';
      document.getElementById('biz-website').value = bp.website || '';
      document.getElementById('biz-social').value = bp.social || '';
      document.getElementById('biz-iban').value = bp.iban || '';
      setBizFormType(state.bizForm.type);
      renderBizLogoPreview();
      document.getElementById('business-modal').classList.remove('hidden');
    }

    function setBizFormType(t) {
      state.bizForm.type = t;
      ['company', 'farm', 'wholesale'].forEach(k => {
        document.getElementById('biz-t-' + k)?.classList.toggle('active', k === t);
        document.getElementById('biz-sec-' + k)?.classList.toggle('hidden', k !== t);
      });
      const lblName = document.getElementById('biz-lbl-name');
      const lblMgr = document.getElementById('biz-lbl-manager');
      if (t === 'company') {
        if (lblName) lblName.textContent = 'نام رسمی شرکت';
        if (lblMgr) lblMgr.textContent = 'مدیرعامل / صاحبان امضای مجاز';
      } else if (t === 'farm') {
        if (lblName) lblName.textContent = 'نام واحد مرغداری';
        if (lblMgr) lblMgr.textContent = 'نام مالک / مدیر مرغداری';
      } else {
        if (lblName) lblName.textContent = 'نام حجره / بنکداری';
        if (lblMgr) lblMgr.textContent = 'نام حجره‌دار / مدیر';
      }
      renderBizCompanySubtypes();
    }
    function renderBizCompanySubtypes() {
      const box = document.getElementById('biz-comp-type-grid');
      if (!box) return;
      box.innerHTML = COMPANY_SUBTYPES.map(st => `
        <button type="button" class="choice-btn ${state.bizForm.companySubtype === st ? 'active' : ''}" style="font-size:0.6562rem;" onclick="state.bizForm.companySubtype='${st}';renderBizCompanySubtypes()">${st}</button>`).join('');
    }
    function renderBizLogoPreview() {
      const box = document.getElementById('biz-logo-preview');
      if (!box) return;
      box.innerHTML = state.bizForm.logo ? `<img src="${state.bizForm.logo}" alt="لوگو"/>` : '<svg class="ic ic-lg"><use href="#ic-building"/></svg>';
    }
    async function handleBizLogoUpload(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: 'برش لوگوی کسب‌وکار', defaultAspect: '1:1', maxDim: 500, quality: 0.85,
          onConfirm: (url) => { state.bizForm.logo = url; renderBizLogoPreview(); }
        });
      } catch (e) { showToast('خطا در بارگذاری لوگو'); }
      try { input.value = ''; } catch (e) {}
    }
    function clearBizLogo() { state.bizForm.logo = ''; renderBizLogoPreview(); }

    async function saveBusinessProfile(ev) {
      ev.preventDefault();
      state.businessProfile = {
        type: state.bizForm.type,
        companySubtype: state.bizForm.companySubtype,
        logo: state.bizForm.logo,
        name: document.getElementById('biz-name').value.trim(),
        manager: document.getElementById('biz-manager').value.trim(),
        nationalId: toEnDigits(document.getElementById('biz-national-id').value.trim()),
        regNo: toEnDigits(document.getElementById('biz-reg-no').value.trim()),
        econCode: toEnDigits(document.getElementById('biz-econ-code').value.trim()),
        farmCode: toEnDigits(document.getElementById('biz-farm-code').value.trim()),
        farmCapacity: String(parseNum(document.getElementById('biz-farm-capacity').value) || ''),
        farmHalls: toEnDigits(document.getElementById('biz-farm-halls').value.trim()),
        farmDaily: toEnDigits(document.getElementById('biz-farm-daily').value.trim()),
        farmScale: document.getElementById('biz-farm-scale').checked,
        farmCold: document.getElementById('biz-farm-cold').checked,
        wsLicense: toEnDigits(document.getElementById('biz-ws-license').value.trim()),
        wsHours: document.getElementById('biz-ws-hours').value.trim(),
        phone: toEnDigits(document.getElementById('biz-phone').value.trim()),
        mobile: toEnDigits(document.getElementById('biz-mobile').value.trim()),
        address: document.getElementById('biz-address').value.trim(),
        location: document.getElementById('biz-location').value.trim(),
        email: document.getElementById('biz-email').value.trim(),
        website: document.getElementById('biz-website').value.trim(),
        social: document.getElementById('biz-social').value.trim(),
        iban: document.getElementById('biz-iban').value.trim()
      };
      bumpChangeCounter();
      await SafeDB.setKV('businessProfile', state.businessProfile);
      closeModal('business-modal');
      renderSettings();
      showToast('پروفایل کسب‌وکار ذخیره شد');
    }

    /* --- مدیریت انبارها --- */
    function openWarehouseModal(editId = '') {
      const w = editId ? state.warehouses.find(x => x.id === editId) : null;
      state.whForm = {
        id: w ? w.id : '',
        type: w ? (w.type || 'انبار خنک') : 'انبار خنک',
        access: w ? (w.access || 'تردد آزاد') : 'تردد آزاد',
        photo: w ? (w.photo || '') : ''
      };
      document.getElementById('wh-modal-title').innerHTML = `<svg class="ic"><use href="#ic-map-pin"/></svg> ${w ? 'ویرایش پروفایل انبار' : 'افزودن انبار جدید'}`;
      document.getElementById('wh-name').value = w ? (w.name || '') : '';
      document.getElementById('wh-capacity').value = w && w.capacity ? fmtNum(parseNum(w.capacity)) : '';
      document.getElementById('wh-manager').value = w ? (w.manager || '') : '';
      document.getElementById('wh-manager-phone').value = w ? toFaDigits(w.managerPhone || '') : '';
      document.getElementById('wh-phone').value = w ? toFaDigits(w.phone || '') : '';
      document.getElementById('wh-postal').value = w ? toFaDigits(w.postal || '') : '';
      document.getElementById('wh-hours').value = w ? (w.hours || '') : '';
      document.getElementById('wh-scale').checked = !!(w && w.scale);
      document.getElementById('wh-address').value = w ? (w.address || '') : '';
      document.getElementById('wh-location').value = w ? (w.location || '') : '';
      const ls = (w && w.lease) || {};
      state.whForm.ownership = ls.ownership === 'leased' ? 'leased' : 'owned';
      state.whForm.contractPhoto = ls.contractPhoto || '';
      document.getElementById('wh-landlord').value = ls.landlord || '';
      document.getElementById('wh-landlord-phone').value = toFaDigits(ls.landlordPhone || '');
      document.getElementById('wh-rent-amt').value = ls.rent ? fmtNum(ls.rent) : '';
      document.getElementById('wh-rent-day').value = ls.dueDay ? toFaDigits(ls.dueDay) : '';
      document.getElementById('wh-deposit-amt').value = ls.deposit ? fmtNum(ls.deposit) : '';
      document.getElementById('wh-lease-start').value = ls.startDate ? formatDateForUI(ls.startDate) : '';
      document.getElementById('wh-lease-end').value = ls.endDate ? formatDateForUI(ls.endDate) : '';
      document.getElementById('wh-landlord-bank').value = ls.bank || '';
      document.getElementById('wh-landlord-card').value = ls.card || '';
      document.getElementById('wh-landlord-iban').value = ls.iban || '';
      setWhOwnership(state.whForm.ownership);
      syncWhContractPhotoUI();
      renderWhTypeAndAccessGrids();
      renderWhPhotoPreview();
      document.getElementById('warehouse-modal').classList.remove('hidden');
    }
    function renderWhTypeAndAccessGrids() {
      document.getElementById('wh-type-grid').innerHTML = WH_TYPES.map(t => `
        <button type="button" class="choice-btn ${state.whForm.type === t ? 'active' : ''}" style="font-size:0.6875rem;" onclick="state.whForm.type='${t}';renderWhTypeAndAccessGrids()">${t}</button>`).join('');
      document.getElementById('wh-access-grid').innerHTML = WH_ACCESS_TYPES.map(a => `
        <button type="button" class="choice-btn ${state.whForm.access === a ? 'active' : ''}" style="font-size:0.6875rem;" onclick="state.whForm.access='${a}';renderWhTypeAndAccessGrids()">${a}</button>`).join('');
    }
    function renderWhPhotoPreview() {
      const box = document.getElementById('wh-photo-preview');
      if (!box) return;
      box.innerHTML = state.whForm.photo ? `<img src="${state.whForm.photo}" alt="انبار"/>` : '<svg class="ic ic-lg"><use href="#ic-map-pin"/></svg>';
    }
    async function handleWhPhotoUpload(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: 'برش عکس پروفایل انبار', defaultAspect: '1:1', maxDim: 500, quality: 0.85,
          onConfirm: (url) => { state.whForm.photo = url; renderWhPhotoPreview(); }
        });
      } catch (e) { showToast('خطا در بارگذاری عکس'); }
      try { input.value = ''; } catch (e) {}
    }
    function clearWhPhoto() { state.whForm.photo = ''; renderWhPhotoPreview(); }

    async function saveWarehouse(ev) {
      ev.preventDefault();
      const name = document.getElementById('wh-name').value.trim();
      if (!name) return showToast('نام انبار الزامی است');
      const id = state.whForm.id || ('wh_' + Date.now());
      const obj = {
        id, name,
        photo: state.whForm.photo,
        type: state.whForm.type,
        capacity: String(parseNum(document.getElementById('wh-capacity').value) || ''),
        manager: document.getElementById('wh-manager').value.trim(),
        managerPhone: toEnDigits(document.getElementById('wh-manager-phone').value.trim()),
        phone: toEnDigits(document.getElementById('wh-phone').value.trim()),
        postal: toEnDigits(document.getElementById('wh-postal').value.trim()),
        hours: document.getElementById('wh-hours').value.trim(),
        access: state.whForm.access,
        scale: document.getElementById('wh-scale').checked,
        address: document.getElementById('wh-address').value.trim(),
        location: document.getElementById('wh-location').value.trim(),
        lease: state.whForm.ownership === 'leased' ? {
          ownership: 'leased',
          landlord: document.getElementById('wh-landlord').value.trim(),
          landlordPhone: toEnDigits(document.getElementById('wh-landlord-phone').value.trim()),
          rent: parseNum(document.getElementById('wh-rent-amt').value) || 0,
          dueDay: Math.max(1, Math.min(30, parseInt(toEnDigits(document.getElementById('wh-rent-day').value), 10) || 1)),
          deposit: parseNum(document.getElementById('wh-deposit-amt').value) || 0,
          startDate: normDateEn(document.getElementById('wh-lease-start').value),
          endDate: normDateEn(document.getElementById('wh-lease-end').value),
          bank: document.getElementById('wh-landlord-bank').value.trim(),
          card: toEnDigits(document.getElementById('wh-landlord-card').value.trim()),
          iban: toEnDigits(document.getElementById('wh-landlord-iban').value.trim()).toUpperCase(),
          contractPhoto: state.whForm.contractPhoto || ''
        } : { ownership: 'owned' }
      };
      const idx = state.warehouses.findIndex(x => x.id === id);
      if (idx >= 0) state.warehouses[idx] = obj; else state.warehouses.push(obj);
      bumpChangeCounter();
      await SafeDB.setKV('warehouses', state.warehouses);
      closeModal('warehouse-modal');
      renderWarehouseSwitcherBar();
      renderSettings();
      showToast('پروفایل انبار ذخیره شد');
    }

    async function deleteWarehouse(id) {
      if (state.warehouses.length <= 1) return showToast('حداقل یک انبار باید وجود داشته باشد');
      state.warehouses = state.warehouses.filter(w => w.id !== id);
      if (state.activeWarehouseId === id) state.activeWarehouseId = getDefaultWhId();
      bumpChangeCounter();
      await Promise.all([SafeDB.setKV('warehouses', state.warehouses), SafeDB.setKV('activeWarehouseId', state.activeWarehouseId)]);
      renderWarehouseSwitcherBar();
      renderDashboard(); renderSettings();
      showToast('انبار حذف شد');
    }

    /* --- کارت اشتراک‌گذاری پروفایل انبار و کسب‌وکار (PNG + متن با لینک لوکیشن) --- */
    async function openShareProfileModal(kind, whId = '') {
      const isWh = kind === 'warehouse';
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = isWh ? getWhById(whId || state.activeWarehouseId) : null;

      document.getElementById('psh-title').innerHTML = `<svg class="ic"><use href="#ic-share"/></svg> ${isWh ? 'اشتراک‌گذاری پروفایل انبار' : 'اشتراک‌گذاری پروفایل کسب‌وکار'}`;

      const rows = [];
      const textLines = [];
      let cardTitle = '', cardSub = '', avatarSrc = '', locUrl = '';

      if (isWh) {
        cardTitle = wh.name || 'انبار';
        cardSub = [bp.name || 'CoopStock', wh.type].filter(Boolean).join(' • ');
        avatarSrc = wh.photo || bp.logo || '';
        locUrl = wh.location || '';
        textLines.push(`مشخصات و آدرس ${wh.name}${bp.name ? ' (' + bp.name + ')' : ''}`);
        if (wh.type) { rows.push(['نوع انبار', wh.type + (wh.capacity ? ' • ظرفیت ' + fmtNum(parseNum(wh.capacity)) + ' کارتن' : '')]); textLines.push(`نوع انبار: ${wh.type}`); }
        if (wh.manager) { rows.push(['مسئول انبار', wh.manager]); textLines.push(`مسئول انبار: ${wh.manager}`); }
        if (wh.managerPhone) { rows.push(['شماره انباردار', toFaDigits(wh.managerPhone)]); textLines.push(`شماره انباردار: ${wh.managerPhone}`); }
        if (wh.phone) { rows.push(['شماره انبار', toFaDigits(wh.phone)]); textLines.push(`شماره انبار: ${wh.phone}`); }
        if (wh.hours) { rows.push(['ساعات پذیرش', toFaDigits(wh.hours)]); textLines.push(`ساعات پذیرش و تخلیه: ${wh.hours}`); }
        if (wh.access) { rows.push(['تردد و باسکول', `${wh.access} | باسکول: ${wh.scale ? 'دارد' : 'ندارد'}`]); textLines.push(`تردد: ${wh.access} | باسکول: ${wh.scale ? 'دارد' : 'ندارد'}`); }
        if (wh.postal) { rows.push(['کد پستی', toFaDigits(wh.postal)]); textLines.push(`کد پستی: ${wh.postal}`); }
        if (wh.address) { rows.push(['آدرس دقیق', toFaDigits(wh.address)]); textLines.push(`آدرس: ${wh.address}`); }
        if (locUrl) { textLines.push(''); textLines.push(`لینک لوکیشن دقیق (مسیریابی):`); textLines.push(locUrl); }
        state.shareCard.filename = buildExportFileName('Warehouse-Card', 'png');
      } else {
        const typeObj = BIZ_TYPES.find(t => t.id === bp.type) || BIZ_TYPES[0];
        cardTitle = bp.name || 'پروفایل کسب‌وکار';
        cardSub = bp.type === 'company' ? `${typeObj.label} (${bp.companySubtype || ''})` : typeObj.label;
        avatarSrc = bp.logo || '';
        locUrl = bp.location || '';
        textLines.push(`${cardTitle} — ${cardSub}`);
        if (bp.manager) { rows.push(['مدیریت', bp.manager]); textLines.push(`مدیریت: ${bp.manager}`); }
        if (bp.type === 'company') {
          if (bp.nationalId) { rows.push(['شناسه ملی', toFaDigits(bp.nationalId)]); textLines.push(`شناسه ملی: ${bp.nationalId}`); }
          if (bp.regNo) { rows.push(['شماره ثبت', toFaDigits(bp.regNo)]); textLines.push(`شماره ثبت: ${bp.regNo}`); }
        } else if (bp.type === 'farm') {
          if (bp.farmCode) { rows.push(['کد یکتا / پروانه', toFaDigits(bp.farmCode)]); textLines.push(`کد یکتا: ${bp.farmCode}`); }
          if (bp.farmCapacity) { rows.push(['ظرفیت گله', fmtNum(parseNum(bp.farmCapacity)) + ' قطعه']); textLines.push(`ظرفیت گله: ${fmtNum(parseNum(bp.farmCapacity))} قطعه`); }
          if (bp.farmDaily) { rows.push(['تولید روزانه', toFaDigits(bp.farmDaily) + ' کارتن']); textLines.push(`تولید روزانه: ${bp.farmDaily} کارتن`); }
          rows.push(['امکانات', `باسکول: ${bp.farmScale ? 'دارد' : 'ندارد'} | سردخانه: ${bp.farmCold ? 'دارد' : 'ندارد'}`]);
        } else {
          if (bp.wsLicense) { rows.push(['پروانه کسب', toFaDigits(bp.wsLicense)]); textLines.push(`پروانه کسب: ${bp.wsLicense}`); }
          if (bp.wsHours) { rows.push(['ساعات کاری', toFaDigits(bp.wsHours)]); textLines.push(`ساعات کاری: ${bp.wsHours}`); }
        }
        rows.push(['تعداد انبارها', fmtNum(state.warehouses.length) + ' انبار فعال']);
        if (bp.mobile || bp.phone) {
          const telStr = [bp.mobile, bp.phone].filter(Boolean).join(' | ');
          rows.push(['شماره تماس', toFaDigits(telStr)]);
          textLines.push(`تماس: ${telStr}`);
        }
        if (bp.address) { rows.push(['آدرس', toFaDigits(bp.address)]); textLines.push(`آدرس: ${bp.address}`); }
        if (bp.website || bp.social) {
          const webStr = [bp.website, bp.social].filter(Boolean).join(' | ');
          rows.push(['سایت / شبکه', webStr]);
          textLines.push(`سایت/شبکه: ${webStr}`);
        }
        if (bp.iban) { rows.push(['شماره شبا', bp.iban]); textLines.push(`شبا: ${ltrSafeText(normalizeIbanClean(bp.iban))}`); }
        if (locUrl) { textLines.push(''); textLines.push('لینک لوکیشن:'); textLines.push(locUrl); }
        state.shareCard.filename = buildExportFileName('Business-Card', 'png');
      }

      document.getElementById('psh-text').value = textLines.join('\n');
      document.getElementById('profile-share-modal').classList.remove('hidden');

      // رندر کارت PNG مدرن و هم‌تم
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#1a0709',
        surface: cs.getPropertyValue('--surface').trim() || '#280d11',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#341217',
        text: cs.getPropertyValue('--text').trim() || '#fdf2f3',
        muted: cs.getPropertyValue('--text-muted').trim() || '#c99ca2',
        border: cs.getPropertyValue('--border').trim() || '#4a1c23',
        accent: cs.getPropertyValue('--accent').trim() || '#e5b887',
        accentBg: cs.getPropertyValue('--accent-bg').trim() || 'rgba(229,184,135,0.14)'
      };
      const fontBase = 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 44, innerW = W - pad * 2;
      const avImg = await loadCanvasImage(avatarSrc);

      const tmpCtx = document.createElement('canvas').getContext('2d');
      tmpCtx.font = `700 24px ${fontBase}`;
      const wrappedRows = rows.map(([k, v]) => {
        const lines = wrapCanvasLines(tmpCtx, v, innerW - 250);
        return { k, lines, h: Math.max(58, lines.length * 34 + 26) };
      });
      const rowsTotalH = wrappedRows.reduce((a, b) => a + b.h + 12, 0);
      const H = 36 + 170 + 24 + Math.max(120, rowsTotalH) + (locUrl ? 72 : 0) + 118;

      const { canvas, ctx } = createHiDPICanvas(W, H, 3);

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, 8);

      let y = 36;
      drawRoundRect(ctx, pad, y, innerW, 170, 26);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.stroke();

      if (avImg) {
        drawCoverImage(ctx, avImg, W - pad - 134, y + 29, 112, 112, 24);
      } else {
        drawRoundRect(ctx, W - pad - 134, y + 29, 112, 112, 24);
        ctx.fillStyle = C.surface2; ctx.fill();
        drawRoosterLogoCanvas(ctx, W - pad - 122, y + 37, 0.82, C.accent);
      }
      ctx.textAlign = 'right';
      ctx.fillStyle = C.accent; ctx.font = `800 36px ${fontBase}`;
      ctx.fillText(cardTitle, W - pad - 156, y + 66);
      ctx.fillStyle = C.muted; ctx.font = `700 22px ${fontBase}`;
      ctx.fillText(cardSub, W - pad - 156, y + 112);

      y += 194;
      wrappedRows.forEach(row => {
        drawRoundRect(ctx, pad, y, innerW, row.h, 16);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = C.border; ctx.lineWidth = 1.8; ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillStyle = C.accent; ctx.font = `800 21px ${fontBase}`;
        ctx.fillText(row.k + ':', W - pad - 22, y + 30);

        ctx.fillStyle = C.text; ctx.font = `700 23px ${fontBase}`;
        row.lines.forEach((ln, idx) => {
          ctx.fillText(ln, W - pad - 210, y + 30 + idx * 34);
        });
        y += row.h + 12;
      });

      if (locUrl) {
        drawRoundRect(ctx, pad, y + 4, innerW, 56, 16);
        ctx.fillStyle = C.accentBg; ctx.fill();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.accent; ctx.font = `800 21px ${fontBase}`;
        ctx.fillText('لینک لوکیشن دقیق در متن همراه این تصویر قرار دارد', W / 2, y + 32);
      }

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, 'کارت مشخصات رسمی انبار', w.name || '');
      } else {
        ctx.textAlign = 'right';
        ctx.fillStyle = C.muted; ctx.font = `700 19px ${fontBase}`;
        ctx.fillText('CoopStock • کارت مشخصات رسمی (نسخه ۸.۱۰.۱۰)', W - pad, H - 30);
      }

      const dataUrl = canvas.toDataURL('image/png');
      state.shareCard.dataUrl = dataUrl;
      const img = document.getElementById('psh-preview-img');
      if (img) img.src = dataUrl;
      try { canvas.toBlob(b => { state.shareCard.blob = b; }, 'image/png'); } catch (e) { state.shareCard.blob = null; }
    }

    function downloadProfilePng() {
      if (!state.shareCard.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.shareCard.dataUrl; a.download = buildExportFileName('Profile-Card', 'png'); a.click();
      showToast('کارت تصویری ذخیره شد');
    }
    function copyProfileText(silent = false) {
      const txt = document.getElementById('psh-text')?.value || '';
      if (!txt) return;
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); if (!silent) showToast('متن پروفایل کپی شد'); } catch (e) {}
      document.body.removeChild(ta);
    }
    async function shareProfileCard() {
      const txt = document.getElementById('psh-text')?.value || '';
      const fname = state.shareCard.filename || 'profile.png';
      try {
        const blob = state.shareCard.blob || (state.shareCard.dataUrl ? dataUrlToBlob(state.shareCard.dataUrl) : null);
        if (blob && navigator.share) {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'پروفایل CoopStock', text: txt });
            return;
          }
          downloadProfilePng();
          await navigator.share({ title: 'پروفایل CoopStock', text: txt });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
      downloadProfilePng(); copyProfileText(true);
      showToast('عکس ذخیره و متن کپی شد؛ در پیام‌رسان ارسال کنید');
    }

    /* =========================================================================
       ۸. محاسبات مالی دقیق (شامل بدهی دستی + واریزی‌ها) و موتور FIFO
       ========================================================================= */
    function calcStats(whId = state.activeWarehouseId) {
      const today = getShamsiDateEn(0);
      const scopedRecs = getScopedRecords(state.records, whId);
      const scopedPays = getScopedPayments(state.payments, whId);
      const scopedMds = getScopedManualDebts(state.manualDebts, whId);
      let stock = (whId === 'all' || whId === getDefaultWhId()) ? (Number(state.settings.initialStock) || 0) : 0;
      let totalKg = 0, totalIn = 0, inToday = 0, outToday = 0, inTodayKg = 0, outTodayKg = 0;
      let recDebtWorker = 0, recDebtFreight = 0;
      let wasteTodayEggs = 0, wasteTotalEggs = 0, wasteTotalLoss = 0;

      for (const r of scopedRecs) {
        if (!r) continue;
        const q = Number(r.qty) || 0;
        const w = parseNum(r.weight);
        const isToday = normDateEn(r.date) === today;

        const isSt = !!(r.isStocktake || (r.notes && String(r.notes).startsWith('تطبیق انبارگردانی')));
        if (r.op === 'in') {
          stock += q;
          if (r.kgAdjust) totalKg += Number(r.kgAdjust) || 0;
          if (!isSt) {
            totalIn += q;
            if (w > 0) { totalKg += q * w; if (isToday) inTodayKg += q * w; }
            if (isToday) inToday += q;
          }
          if (isWorkerCostOpenForLedger(r)) recDebtWorker += Number(r.workerCost) || 0;
          if (!r.freightPaid) recDebtFreight += Number(r.freightCost) || 0;
        } else if (r.op === 'out') {
          stock -= q;
          if (r.kgAdjust) totalKg += Number(r.kgAdjust) || 0;
          if (!isSt) {
            if (w > 0) { totalKg -= q * w; if (isToday) outTodayKg += q * w; }
            if (isToday) outToday += q;
          }
          if (isWorkerCostOpenForLedger(r)) recDebtWorker += Number(r.workerCost) || 0;
          if (!r.freightPaid) recDebtFreight += Number(r.freightCost) || 0;
        } else if (r.op === 'transfer') {
          if (whId === 'all') {
            if (isWorkerCostOpenForLedger(r)) recDebtWorker += Number(r.workerCost) || 0;
            if (!r.freightPaid) recDebtFreight += Number(r.freightCost) || 0;
          } else if (r.fromWarehouseId === whId) {
            stock -= q;
            if (w > 0) { totalKg -= q * w; if (isToday) outTodayKg += q * w; }
            if (isToday) outToday += q;
            if (isWorkerCostOpenForLedger(r)) recDebtWorker += Number(r.workerCost) || 0;
            if (!r.freightPaid) recDebtFreight += Number(r.freightCost) || 0;
          } else if (r.toWarehouseId === whId) {
            stock += q;
            if (w > 0) { totalKg += q * w; if (isToday) inTodayKg += q * w; }
            if (isToday) inToday += q;
          }
        } else if (r.op === 'move') {
          if (isWorkerCostOpenForLedger(r)) recDebtWorker += Number(r.workerCost) || 0;
        } else if (r.op === 'waste') {
          const eggs = getRecordWasteEggs(r);
          wasteTotalEggs += eggs;
          if (isToday) wasteTodayEggs += eggs;
          wasteTotalLoss += Number(r.wasteLoss) || 0;
          if (r.deductStock !== false) {
            stock -= eggs / 180;
            if (w > 0) totalKg -= (eggs / 180) * w;
          }
        }
      }

      // بدهی‌های دستی، پاداش و کسر خسارت (نسخه ۸.۱۰.۱۰)
      let manualWorker = 0, manualDriver = 0;
      for (const d of scopedMds) {
        if (!d) continue;
        const signed = calcManualDebtSignedAmount(d);
        if (d.target === 'driver') manualDriver += signed;
        else manualWorker += signed;
      }

      // واریزی‌ها
      let paidWorker = 0, paidDriver = 0;
      for (const p of scopedPays) {
        if (!p) continue;
        if (p.target === 'driver') paidDriver += Number(p.amount) || 0;
        else paidWorker += Number(p.amount) || 0;
      }

      const debtWorker = (recDebtWorker + manualWorker) - paidWorker;
      const debtFreight = (recDebtFreight + manualDriver) - paidDriver;
      const debtTotal = debtWorker + debtFreight;
      const wasteTotalCartons = wasteTotalEggs / 180;
      const wasteRate = totalIn > 0 ? (wasteTotalCartons / totalIn) * 100 : 0;

      if (Math.abs(stock) < 0.0005) stock = 0;
      if (Math.abs(totalKg) < 0.01) totalKg = 0;
      return {
        stock, totalKg: Math.max(0, totalKg), rawTotalKg: totalKg, totalIn, inToday, outToday, inTodayKg, outTodayKg,
        recDebtWorker, recDebtFreight, manualWorker, manualDriver, paidWorker, paidDriver,
        debtWorker, debtFreight, debtTotal,
        wasteTodayCartons: wasteTodayEggs / 180, wasteTotalCartons, wasteTotalLoss, wasteRate
      };
    }

    function calcFIFO() {
      const todayJdn = dateStrToJdn(getShamsiDateEn(0));
      const whId = state.activeWarehouseId;
      const scopedFifoRecs = getScopedRecords(state.records, whId);
      // مرتب‌سازی زمانی صعودی و ریست کامل صف FIFO در آخرین نقطه انبارگردانی صفر
      const chrono = scopedFifoRecs
        .filter(Boolean)
        .map((r, idx) => ({ r, jdn: dateStrToJdn(r.date), t: String(r.time || '00:00'), ts: Number(String(r.id || '').replace(/\D/g, '')) || 0, idx }))
        .sort((a, b) => (a.jdn - b.jdn) || a.t.localeCompare(b.t) || (a.ts - b.ts) || (b.idx - a.idx));

      let startIdx = 0;
      for (let i = chrono.length - 1; i >= 0; i--) {
        const rec = chrono[i].r;
        const isZeroSt = !!(rec.isStocktake && Number(rec.stocktakeReal) === 0);
        if (isZeroSt) { startIdx = i + 1; break; }
      }
      const activeRecs = chrono.slice(startIdx).map(x => x.r);

      const ins = activeRecs.filter(r => {
        const isSt = !!(r.isStocktake || (r.notes && String(r.notes).startsWith('تطبیق انبارگردانی')));
        if (isSt) return false;
        return r.op === 'in' || (r.op === 'transfer' && whId !== 'all' && r.toWarehouseId === whId);
      }).map(r => ({
        ...r, rem: Number(r.qty) || 0, jdn: dateStrToJdn(r.date)
      }));

      let totalOut = 0;
      for (const r of activeRecs) {
        if (!r) continue;
        const isSt = !!(r.isStocktake || (r.notes && String(r.notes).startsWith('تطبیق انبارگردانی')));
        if (isSt) {
          if (r.op === 'out') totalOut += Number(r.qty) || 0;
          else if (r.op === 'in') totalOut = Math.max(0, totalOut - (Number(r.qty) || 0));
          continue;
        }
        if (r.op === 'out') totalOut += Number(r.qty) || 0;
        else if (r.op === 'transfer' && whId !== 'all' && r.fromWarehouseId === whId) totalOut += Number(r.qty) || 0;
        else if (r.op === 'waste' && r.deductStock !== false) totalOut += getRecordWasteEggs(r) / 180;
      }

      for (const lot of ins) {
        if (totalOut <= 0) break;
        const take = Math.min(lot.rem, totalOut);
        lot.rem -= take;
        totalOut -= take;
      }
      const activeLots = ins.filter(l => l.rem > 0.01).map(l => ({
        ...l, ageDays: Math.max(0, todayJdn - l.jdn)
      }));
      return { activeLots, oldest: activeLots[0] || null };
    }

    /* =========================================================================
       ۹. رندر داشبورد و یادآور بکاپ
       ========================================================================= */
    function bumpChangeCounter() {
      state.settings.changesSinceBackup = (Number(state.settings.changesSinceBackup) || 0) + 1;
      SafeDB.setKV('settings', state.settings);
      if (typeof scheduleAutoCloudSync === 'function') scheduleAutoCloudSync();
    }
    function renderBackupBanner() {
      const box = document.getElementById('backup-banner');
      if (!box) return;
      const s = state.settings;
      if (!s.backupReminderEnabled || state.records.length === 0 || Date.now() < (s.backupSnoozeUntil || 0)) {
        box.classList.add('hidden'); return;
      }
      const daysPassed = s.lastBackupAt ? Math.floor((Date.now() - s.lastBackupAt) / 86400000) : 999;
      const changes = Number(s.changesSinceBackup) || 0;
      const needByDays = s.lastBackupAt > 0 && daysPassed >= (s.backupDaysThreshold || 7);
      const needByChanges = changes >= (s.backupChangesThreshold || 15);
      const needFirst = !s.lastBackupAt && state.records.length >= 5;
      if (needByDays || needByChanges || needFirst) {
        document.getElementById('backup-banner-msg').textContent = needFirst
          ? `تاکنون بکاپ JSON نگرفته‌اید (${fmtNum(state.records.length)} ثبت).`
          : `پیشنهاد بکاپ: ${fmtNum(changes)} تغییر جدید از آخرین پشتیبان‌گیری.`;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }
    function snoozeBackupReminder() {
      state.settings.backupSnoozeUntil = Date.now() + 86400000;
      SafeDB.setKV('settings', state.settings);
      renderBackupBanner();
      showToast('یادآور بکاپ برای ۲۴ ساعت به تعویق افتاد');
    }

    function setBreakdownMode(m) {
      state.breakdownMode = m;
      document.getElementById('btn-bd-all').className = 'btn btn-xs ' + (m === 'all' ? 'btn-primary' : 'btn-secondary');
      document.getElementById('btn-bd-type').className = 'btn btn-xs ' + (m === 'type' ? 'btn-primary' : 'btn-secondary');
      renderDashboard();
    }

    function fmtBalanceText(val) {
      if (val < 0) return `<span style="color:var(--in);">${fmtNum(Math.abs(val))} بستانکار</span>`;
      if (val === 0) return `<span style="color:var(--in);">تسویه</span>`;
      return `<span style="color:var(--out);">${fmtNum(val)}</span>`;
    }

    function updateHeaderStock(stockVal) {
      const txt = fmtQty(stockVal);
      const el = document.getElementById('header-stock-val');
      if (el) el.textContent = txt;
      const elDesk = document.getElementById('header-stock-val-desk');
      if (elDesk) elDesk.textContent = txt;
    }

    function renderDashboard() {
      try {
        renderBackupBanner();
        const s = calcStats();
        if (typeof renderDashboardV730 === 'function') renderDashboardV730(s);
        renderSmartAlerts(s);
        updateHeaderStock(s.stock);
        const view = document.getElementById('dash-stock-view');
        if (state.breakdownMode === 'all') {
          const prevStock = Number(view.dataset.prevStock ?? s.stock);
          const prevIn = Number(view.dataset.prevIn ?? s.inToday);
          const prevOut = Number(view.dataset.prevOut ?? s.outToday);
          view.innerHTML = `
            <div class="hero-stock-grid">
              <div class="hero-stock-main">
                <span class="kpi-label" style="text-align:right;">موجودی فعلی انبار</span>
                <div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:4px;">
                  <span id="dash-anim-stock" class="hero-stock-num mono">${fmtQty(s.stock)}</span>
                  <span class="hero-stock-unit">کارتن</span>
                </div>
                ${s.totalKg > 0 ? `<span class="badge mono" style="align-self:flex-start;margin-top:2px;">${fmtQty(s.totalKg)} کیلو • ${fmtNum(s.totalKg/1000,2)} تن</span>` : '<span style="font-size:0.6875rem;color:var(--text-muted);">تراز لحظه‌ای کل موجودی</span>'}
              </div>
              <div class="hero-stock-side">
                <div class="hero-mini-tile hero-mini-in">
                  <div style="display:flex;flex-direction:column;">
                    <span class="kpi-label" style="text-align:right;">ورودی امروز</span>
                    ${s.inTodayKg > 0 ? `<span class="mono" style="font-size:0.625rem;color:var(--text-muted);">${fmtQty(s.inTodayKg)} کیلو</span>` : ''}
                  </div>
                  <strong id="dash-anim-in" class="mono" style="font-size:1.1875rem;color:var(--in);">+${fmtQty(s.inToday)}</strong>
                </div>
                <div class="hero-mini-tile hero-mini-out">
                  <div style="display:flex;flex-direction:column;">
                    <span class="kpi-label" style="text-align:right;">خروجی امروز</span>
                    ${s.outTodayKg > 0 ? `<span class="mono" style="font-size:0.625rem;color:var(--text-muted);">${fmtQty(s.outTodayKg)} کیلو</span>` : ''}
                  </div>
                  <strong id="dash-anim-out" class="mono" style="font-size:1.1875rem;color:var(--out);">-${fmtQty(s.outToday)}</strong>
                </div>
              </div>
            </div>`;
          const elSt = document.getElementById('dash-anim-stock');
          const elIn = document.getElementById('dash-anim-in');
          const elOut = document.getElementById('dash-anim-out');
          if (elSt) { elSt.dataset.animVal = String(prevStock); animateNumberElement(elSt, s.stock, v => fmtQty(v)); }
          if (elIn) { elIn.dataset.animVal = String(prevIn); animateNumberElement(elIn, s.inToday, v => '+' + fmtQty(v)); }
          if (elOut) { elOut.dataset.animVal = String(prevOut); animateNumberElement(elOut, s.outToday, v => '-' + fmtQty(v)); }
          view.dataset.prevStock = String(s.stock);
          view.dataset.prevIn = String(s.inToday);
          view.dataset.prevOut = String(s.outToday);
        } else {
          const map = calcCargoBreakdownMap(state.activeWarehouseId);
          view.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:7px;">${CARGO_TYPES.map(c => `
            <div class="kpi-card"><span class="kpi-label">${c}</span><span class="kpi-val mono" style="font-size:0.875rem;">${fmtQty(map[c] || 0)}</span></div>`).join('')}</div>`;
        }

        // FIFO bar
        const fifo = calcFIFO();
        const fbar = document.getElementById('dash-fifo-bar');
        if (fifo.oldest) {
          const age = fifo.oldest.ageDays;
          const gMax = Number(state.settings.fifoGreenDays) || 3;
          const rMax = Number(state.settings.fifoRedDays) || 7;
          const cls = age <= gMax ? 'fifo-green' : age < rMax ? 'fifo-amber' : 'fifo-red';
          const col = age <= gMax ? 'var(--in)' : age < rMax ? 'var(--waste)' : 'var(--out)';
          const pct = Math.min(100, Math.max(12, Math.round((age / Math.max(1, rMax)) * 100)));
          fbar.className = 'fifo-bar ' + cls;
          fbar.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7188rem;font-weight:800;">
              <span>قدیمی‌ترین بار (FIFO): ${fmtNum(age)} روزه</span>
              <span class="mono">${fmtQty(fifo.oldest.rem)} کارتن • ${toFaDigits(fifo.oldest.date)}</span>
            </div>
            <div class="fifo-track"><div class="fifo-fill" style="width:${pct}%;background:${col};"></div></div>`;
          fbar.classList.remove('hidden');
        } else {
          fbar.classList.add('hidden');
        }

        renderDashboardVisualGauges(s, fifo);

        document.getElementById('dash-debt-worker').innerHTML = fmtBalanceText(s.debtWorker);
        document.getElementById('dash-debt-freight').innerHTML = fmtBalanceText(s.debtFreight);
        document.getElementById('dash-debt-total').innerHTML = fmtBalanceText(s.debtTotal);

        document.getElementById('dash-waste-rate').textContent = `نرخ: ${fmtNum(s.wasteRate, 1)}٪`;
        document.getElementById('dash-waste-today').textContent = `${fmtQty(s.wasteTodayCartons)} کارتن`;
        document.getElementById('dash-waste-total').textContent = `${fmtQty(s.wasteTotalCartons)} کارتن`;
        document.getElementById('dash-waste-loss').textContent = `${fmtNum(s.wasteTotalLoss)}`;

        const multiWh = state.warehouses.length > 1;
        document.getElementById('dash-transfer-btn')?.classList.toggle('hidden', !multiWh);
        const cmpCard = document.getElementById('dash-wh-compare-card');
        const cmpList = document.getElementById('dash-wh-compare-list');
        if (cmpCard && cmpList) {
          cmpCard.classList.toggle('hidden', !multiWh);
          if (multiWh) {
            cmpList.innerHTML = state.warehouses.map(w => {
              const ws = calcStats(w.id);
              const cap = parseNum(w.capacity);
              const pct = cap > 0 ? Math.min(100, Math.max(0, Math.round((Math.max(0, ws.stock) / cap) * 100))) : 0;
              const isAct = state.activeWarehouseId === w.id;
              return `
                <div class="wh-cmp-card ${isAct ? 'active' : ''}" onclick="selectActiveWarehouse('${w.id}')">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <div style="display:flex;align-items:center;gap:7px;min-width:0;">
                      <span class="wh-avatar-sm">${w.photo ? `<img src="${w.photo}" alt=""/>` : '<svg class="ic ic-sm"><use href="#ic-map-pin"/></svg>'}</span>
                      <strong class="truncate" style="font-size:0.7812rem;">${escapeHtml(w.name)}</strong>
                      ${isAct ? '<span class="badge badge-ok" style="font-size:0.625rem;padding:1px 6px;">فعال</span>' : ''}
                    </div>
                    <strong class="mono" style="font-size:0.8125rem;color:var(--accent);">${fmtQty(ws.stock)} کارتن</strong>
                  </div>
                  ${cap > 0 ? `<div style="display:flex;flex-direction:column;gap:3px;">
                    <div class="wh-cap-track"><div class="wh-cap-fill" style="width:${pct}%;"></div></div>
                    <div style="display:flex;justify-content:space-between;font-size:0.625rem;color:var(--text-muted);">
                      <span>تکمیل ظرفیت: ${fmtNum(pct)}٪</span>
                      <span class="mono">ظرفیت: ${fmtNum(cap)} کارتن</span>
                    </div>
                  </div>` : ''}
                  <div style="display:flex;justify-content:space-between;font-size:0.6562rem;color:var(--text-muted);flex-wrap:wrap;gap:4px;">
                    <span>امروز: <strong style="color:var(--in);">+${fmtQty(ws.inToday)}</strong> / <strong style="color:var(--out);">-${fmtQty(ws.outToday)}</strong></span>
                    <span>کارگر: ${fmtBalanceText(ws.debtWorker)}</span>
                  </div>
                </div>`;
            }).join('');
          }
        }

        const recent = getScopedRecords().slice(0, 4);
        document.getElementById('dash-recent-list').innerHTML = recent.length
          ? recent.map(buildRecordCardHTML).join('')
          : `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">هنوز رکوردی ثبت نشده است.</div>`;
      } catch (err) { console.error('renderDashboard error:', err); }
    }

    function openFifoModal() {
      const fifo = calcFIFO();
      document.getElementById('fifo-modal-list').innerHTML = fifo.activeLots.length ? fifo.activeLots.map((l, i) => `
        <div class="tx-card tx-in">
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.75rem;">
            <span>اولویت ${fmtNum(i+1)} — ${l.cargo || 'ساده'}</span>
            <span class="badge">${fmtNum(l.ageDays)} روزه</span>
          </div>
          <div style="font-size:0.7188rem;color:var(--text-muted);">باقی‌مانده: <strong>${fmtQty(l.rem)} کارتن</strong> | تاریخ ورود: ${toFaDigits(l.date)} ${l.farm ? '| ' + escapeHtml(l.farm) : ''}</div>
        </div>`).join('') : '<div style="text-align:center;color:var(--text-muted);">بار فعالی در صف نیست.</div>';
      document.getElementById('fifo-modal').classList.remove('hidden');
    }


    /* =========================================================================
       نوار قیمت لحظه‌ای ۳ ارز (دلار، یورو، لیر ترکیه) با کش آفلاین — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    function isAppOnline() {
      if (window._coopNetVerifiedOnline === true) return true;
      return navigator.onLine !== false;
    }

    function markNetworkVerifiedOnline() {
      window._coopNetVerifiedOnline = true;
      if (typeof window._syncCoopNetDot === 'function') window._syncCoopNetDot(false);
    }

    function renderFxStrip() {
      const fx = state.fxRates || {};
      const cross = (state.settings && state.settings.fxCross) || { eurPerUsd: 0.92, tryPerUsd: 36.5, gbpPerUsd: 0.79 };
      const uEl = document.getElementById('fx-val-usd');
      const eEl = document.getElementById('fx-val-eur');
      const tEl = document.getElementById('fx-val-try');
      const mEl = document.getElementById('fx-updated-lbl');
      const titleSpan = document.querySelector('#fx-strip-card .fx-strip-title span');
      const lbls = document.querySelectorAll('#fx-strip-card .fx-lbl');
      const icons = document.querySelectorAll('#fx-strip-card .fx-icon');

      if (isTr()) {
        if (titleSpan) titleSpan.textContent = 'Döviz (₺) • Kripto ($)';
        if (lbls[0]) lbls[0].textContent = 'USD/TRY';
        if (lbls[1]) lbls[1].textContent = 'EUR/TRY';
        if (lbls[2]) lbls[2].textContent = 'GBP/TRY';
        if (icons[0]) icons[0].textContent = '$';
        if (icons[1]) icons[1].textContent = '€';
        if (icons[2]) icons[2].textContent = '£';
        const usdTry = Number(cross.tryPerUsd) || 36.5;
        const eurTry = usdTry / (Number(cross.eurPerUsd) || 0.92);
        const gbpTry = usdTry / (Number(cross.gbpPerUsd) || 0.79);
        if (uEl) uEl.textContent = usdTry.toFixed(2) + ' ₺';
        if (eEl) eEl.textContent = eurTry.toFixed(2) + ' ₺';
        if (tEl) tEl.textContent = gbpTry.toFixed(2) + ' ₺';
      } else if (isEn()) {
        if (titleSpan) titleSpan.textContent = 'FX & Crypto Live ($)';
        if (lbls[0]) lbls[0].textContent = 'EUR/USD';
        if (lbls[1]) lbls[1].textContent = 'USD/TRY';
        if (lbls[2]) lbls[2].textContent = 'GBP/USD';
        if (icons[0]) icons[0].textContent = '€';
        if (icons[1]) icons[1].textContent = '₺';
        if (icons[2]) icons[2].textContent = '£';
        const eurUsd = 1 / (Number(cross.eurPerUsd) || 0.92);
        const usdTry = Number(cross.tryPerUsd) || 36.5;
        const gbpUsd = 1 / (Number(cross.gbpPerUsd) || 0.79);
        if (uEl) uEl.textContent = '$' + eurUsd.toFixed(3);
        if (eEl) eEl.textContent = usdTry.toFixed(2) + ' ₺';
        if (tEl) tEl.textContent = '$' + gbpUsd.toFixed(3);
      } else {
        if (titleSpan) titleSpan.textContent = 'نرخ ارز (تومان) • کریپتو ($)';
        if (lbls[0]) lbls[0].textContent = 'دلار';
        if (lbls[1]) lbls[1].textContent = 'یورو';
        if (lbls[2]) lbls[2].textContent = 'لیر ترکیه';
        if (icons[0]) icons[0].textContent = '$';
        if (icons[1]) icons[1].textContent = '€';
        if (icons[2]) icons[2].textContent = '₺';
        if (uEl) uEl.textContent = fx.usd > 0 ? fmtNum(fx.usd) : '--';
        if (eEl) eEl.textContent = fx.eur > 0 ? fmtNum(fx.eur) : '--';
        if (tEl) tEl.textContent = fx.try > 0 ? fmtNum(fx.try) : '--';
      }

      const btcEl = document.getElementById('fx-val-btc');
      const ethEl = document.getElementById('fx-val-eth');
      const xrpEl = document.getElementById('fx-val-xrp');
      if (btcEl) btcEl.textContent = Number(fx.btc) > 0 ? '$' + fmtNum(fx.btc, 0) : '--';
      if (ethEl) ethEl.textContent = Number(fx.eth) > 0 ? '$' + fmtNum(fx.eth, 0) : '--';
      if (xrpEl) xrpEl.textContent = Number(fx.xrp) > 0 ? '$' + fmtNum(fx.xrp, 3) : '--';

      if (mEl) {
        if (fx.updatedAt) {
          const d = new Date(fx.updatedAt);
          const hh = String(d.getHours()).padStart(2, '0');
          const mm = String(d.getMinutes()).padStart(2, '0');
          const tag = fx.source === 'manual'
            ? t('دستی', 'Manual', 'Manuel')
            : (!isAppOnline() ? t('کش آفلاین', 'Offline Cache', 'Çevrimdışı') : t('بروزرسانی', 'Updated', 'Güncellendi'));
          mEl.textContent = `${tag} ${toFaDigits(hh + ':' + mm)}`;
        } else {
          mEl.textContent = !isAppOnline()
            ? t('آفلاین (لمس برای ثبت)', 'Offline (Tap to set)', 'Çevrimdışı (Elle girin)')
            : t('لمس برای ثبت / بروزرسانی', 'Tap to set / refresh', 'Güncelle / Elle gir');
        }
      }
    }

    async function fetchWithTimeout(url, ms = 6000) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), ms);
      try {
        const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    }

    function firstPositive(promises, minVal = 10000) {
      return new Promise((resolve) => {
        let pending = promises.length;
        let settled = false;
        if (!pending) return resolve(0);
        promises.forEach((p) => {
          Promise.resolve(p).then((val) => {
            if (!settled && Number(val) > minVal) {
              settled = true;
              resolve(Math.round(Number(val)));
            } else {
              pending--;
              if (!settled && pending === 0) resolve(0);
            }
          }).catch(() => {
            pending--;
            if (!settled && pending === 0) resolve(0);
          });
        });
      });
    }

    function firstValidObject(promises, isValidFn) {
      return new Promise((resolve) => {
        let pending = promises.length;
        let settled = false;
        if (!pending) return resolve(null);
        promises.forEach((p) => {
          Promise.resolve(p).then((val) => {
            if (!settled && val && isValidFn(val)) {
              settled = true;
              resolve(val);
            } else {
              pending--;
              if (!settled && pending === 0) resolve(null);
            }
          }).catch(() => {
            pending--;
            if (!settled && pending === 0) resolve(null);
          });
        });
      });
    }

    async function fetchUsdTomanLive() {
      const extractWallex = (d) => {
        const s = d && d.result && d.result.symbols && (d.result.symbols.USDTTMN || d.result.symbols.USDTIRT);
        const raw = Number(s && s.stats && (s.stats.lastPrice || s.stats.bidPrice || s.stats.askPrice));
        return raw > 10000 ? Math.round(raw) : 0;
      };
      const extractBitpin = (d) => {
        const arr = (d && (d.results || d)) || [];
        const item = Array.isArray(arr) ? arr.find(x => x && (x.code === 'USDT_IRT' || x.code === 'USDTTMN')) : null;
        const raw = Number(item && (item.price || (item.price_info && item.price_info.price)));
        return raw > 10000 ? Math.round(raw) : 0;
      };
      const extractTetherland = (d) => {
        const raw = Number(d && d.data && d.data.currencies && d.data.currencies.USDT && d.data.currencies.USDT.price);
        return raw > 10000 ? Math.round(raw) : 0;
      };
      const extractNobitexBook = (d) => {
        const raw = Number(d && (d.lastTradePrice || (d.asks && d.asks[0] && d.asks[0][0]) || (d.bids && d.bids[0] && d.bids[0][0])));
        return raw > 100000 ? Math.round(raw / 10) : 0;
      };
      const extractNobitexTrades = (d) => {
        const tr = d && Array.isArray(d.trades) && d.trades[0];
        const raw = Number(tr && tr.price);
        return raw > 100000 ? Math.round(raw / 10) : 0;
      };
      const extractRamzinex = (d) => {
        const raw = Number(d && d.data && (d.data.buy || d.data.sell || d.data.last));
        return raw > 100000 ? Math.round(raw / 10) : 0;
      };
      const extractTabdeal = (d) => {
        const arr = Array.isArray(d) ? d : (d && (d.results || d.data) || []);
        const item = Array.isArray(arr) ? arr.find(x => x && (x.symbol === 'USDT_IRT' || x.name_en === 'Tether')) : null;
        const raw = Number(item && (item.price || item.last_trade_price));
        return raw > 10000 ? Math.round(raw) : 0;
      };
      const extractOkex = (d) => {
        const raw = Number(d && d.ticker && (d.ticker.last || d.ticker.buy));
        return raw > 10000 ? Math.round(raw) : 0;
      };

      // مسابقه موازی بین ۸ منبع مستقیم ایرانی (بدون نیاز به فیلترشکن یا پروکسی واسط)
      return await firstPositive([
        fetchWithTimeout('https://api.wallex.ir/v1/markets', 6000).then(extractWallex),
        fetchWithTimeout('https://api.bitpin.ir/v1/mkt/markets/', 6000).then(extractBitpin),
        fetchWithTimeout('https://api.tetherland.com/currencies', 6000).then(extractTetherland),
        fetchWithTimeout('https://api.nobitex.ir/v2/trades/USDTIRT', 6000).then(extractNobitexTrades),
        fetchWithTimeout('https://apiv2.nobitex.ir/v3/orderbook/USDTIRT', 6000).then(extractNobitexBook),
        fetchWithTimeout('https://publicapi.ramzinex.com/exchange/api/v1.0/exchange/pairs/11', 6000).then(extractRamzinex),
        fetchWithTimeout('https://api.tabdeal.org/plots/market_information/', 6000).then(extractTabdeal),
        fetchWithTimeout('https://azapi.ok-ex.io/oapi/v1/market/ticker?symbol=USDT-IRT', 6000).then(extractOkex)
      ], 10000);
    }

    async function fetchCrossRatios() {
      const cached = (state.settings && state.settings.fxCross) || {};
      const fallback = {
        eurPerUsd: Number(cached.eurPerUsd) > 0 ? Number(cached.eurPerUsd) : 0.92,
        tryPerUsd: Number(cached.tryPerUsd) > 0 ? Number(cached.tryPerUsd) : 36.5,
        gbpPerUsd: Number(cached.gbpPerUsd) > 0 ? Number(cached.gbpPerUsd) : 0.79
      };
      const res = await firstValidObject([
        fetchWithTimeout('https://open.er-api.com/v6/latest/USD', 5500).then((er) => {
          if (er && er.rates && Number(er.rates.EUR) > 0 && Number(er.rates.TRY) > 0) {
            return { eurPerUsd: Number(er.rates.EUR), tryPerUsd: Number(er.rates.TRY), gbpPerUsd: Number(er.rates.GBP) || fallback.gbpPerUsd };
          }
          return null;
        }),
        fetchWithTimeout('https://api.frankfurter.app/latest?from=USD&to=EUR,TRY,GBP', 5500).then((fr) => {
          if (fr && fr.rates && Number(fr.rates.EUR) > 0 && Number(fr.rates.TRY) > 0) {
            return { eurPerUsd: Number(fr.rates.EUR), tryPerUsd: Number(fr.rates.TRY), gbpPerUsd: Number(fr.rates.GBP) || fallback.gbpPerUsd };
          }
          return null;
        }),
        fetchWithTimeout('https://latest.currency-api.pages.dev/v1/currencies/usd.json', 5500).then((jsd) => {
          if (jsd && jsd.usd && Number(jsd.usd.eur) > 0 && Number(jsd.usd.try) > 0) {
            return { eurPerUsd: Number(jsd.usd.eur), tryPerUsd: Number(jsd.usd.try), gbpPerUsd: Number(jsd.usd.gbp) || fallback.gbpPerUsd };
          }
          return null;
        })
      ], (v) => v && v.eurPerUsd > 0 && v.tryPerUsd > 0);
      return res || fallback;
    }

    async function fetchCryptoUsdLive() {
      const validCrypto = (c) => c && (Number(c.btc) > 1000 || Number(c.eth) > 50 || Number(c.xrp) > 0.01);
      const res = await firstValidObject([
        // ۱. CryptoCompare (سریع، بدون محدودیت CORS و سازگار با موبایل)
        fetchWithTimeout('https://min-api.cryptocompare.com/data/pricemulti?fsyms=BTC,ETH,XRP&tsyms=USD', 5500).then((cc) => {
          if (cc && (cc.BTC?.USD || cc.ETH?.USD || cc.XRP?.USD)) {
            return { btc: Number(cc.BTC?.USD) || 0, eth: Number(cc.ETH?.USD) || 0, xrp: Number(cc.XRP?.USD) || 0 };
          }
          return null;
        }),
        // ۲. CoinGecko
        fetchWithTimeout('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,ripple&vs_currencies=usd', 5500).then((cg) => {
          if (cg && (cg.bitcoin?.usd || cg.ethereum?.usd || cg.ripple?.usd)) {
            return { btc: Number(cg.bitcoin?.usd) || 0, eth: Number(cg.ethereum?.usd) || 0, xrp: Number(cg.ripple?.usd) || 0 };
          }
          return null;
        }),
        // ۳. Coinbase Spot
        Promise.all([
          fetchWithTimeout('https://api.coinbase.com/v2/prices/BTC-USD/spot', 5000).catch(() => null),
          fetchWithTimeout('https://api.coinbase.com/v2/prices/ETH-USD/spot', 5000).catch(() => null),
          fetchWithTimeout('https://api.coinbase.com/v2/prices/XRP-USD/spot', 5000).catch(() => null)
        ]).then(([cbB, cbE, cbX]) => ({
          btc: Number(cbB?.data?.amount) || 0,
          eth: Number(cbE?.data?.amount) || 0,
          xrp: Number(cbX?.data?.amount) || 0
        })),
        // ۴. Kraken
        fetchWithTimeout('https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD,XRPUSD', 5500).then((kr) => {
          if (kr && kr.result) {
            return {
              btc: Number(kr.result.XXBTZUSD?.c?.[0] || kr.result.XBTUSD?.c?.[0]) || 0,
              eth: Number(kr.result.XETHZUSD?.c?.[0] || kr.result.ETHUSD?.c?.[0]) || 0,
              xrp: Number(kr.result.XXRPZUSD?.c?.[0] || kr.result.XRPUSD?.c?.[0]) || 0
            };
          }
          return null;
        }),
        // ۵. Wallex جفت‌ارزهای تتر (کارکرد مستقیم در ایران بدون نیاز به فیلترشکن)
        fetchWithTimeout('https://api.wallex.ir/v1/markets', 6000).then((d) => {
          const syms = d && d.result && d.result.symbols;
          if (!syms) return null;
          return {
            btc: Number(syms.BTCUSDT?.stats?.lastPrice) || 0,
            eth: Number(syms.ETHUSDT?.stats?.lastPrice) || 0,
            xrp: Number(syms.XRPUSDT?.stats?.lastPrice) || 0
          };
        }),
        // ۶. Bitpin جفت‌ارزهای تتر (کارکرد مستقیم در ایران بدون نیاز به فیلترشکن)
        fetchWithTimeout('https://api.bitpin.ir/v1/mkt/markets/', 6000).then((d) => {
          const arr = (d && (d.results || d)) || [];
          if (!Array.isArray(arr)) return null;
          const findP = (code) => {
            const it = arr.find(x => x && x.code === code);
            return Number(it && (it.price || it.price_info?.price)) || 0;
          };
          return { btc: findP('BTC_USDT'), eth: findP('ETH_USDT'), xrp: findP('XRP_USDT') };
        })
      ], validCrypto);
      return res || { btc: 0, eth: 0, xrp: 0 };
    }

    async function fetchFxRates(manualTrigger = false) {
      const btn = document.getElementById('fx-refresh-btn');
      const mEl = document.getElementById('fx-updated-lbl');
      if (btn) btn.classList.add('spinning');
      if (mEl) mEl.textContent = t('در حال دریافت...', 'Updating...', 'Güncelleniyor...');
      try {
        const [usdToman, ratios, crypto] = await Promise.all([
          fetchUsdTomanLive(),
          fetchCrossRatios(),
          fetchCryptoUsdLive()
        ]);

        state.settings.fxCross = {
          eurPerUsd: ratios.eurPerUsd,
          tryPerUsd: ratios.tryPerUsd,
          gbpPerUsd: ratios.gbpPerUsd || 0.79
        };
        SafeDB.setKV('settings', state.settings);

        const prev = state.fxRates || {};
        const nextUsd = usdToman > 0 ? Math.round(usdToman) : (prev.usd || 0);
        const nextEur = usdToman > 0 ? Math.round(usdToman / ratios.eurPerUsd) : (prev.eur || 0);
        const nextTry = usdToman > 0 ? Math.round(usdToman / ratios.tryPerUsd) : (prev.try || 0);
        const nextBtc = (crypto && crypto.btc > 0) ? crypto.btc : (prev.btc || 0);
        const nextEth = (crypto && crypto.eth > 0) ? crypto.eth : (prev.eth || 0);
        const nextXrp = (crypto && crypto.xrp > 0) ? crypto.xrp : (prev.xrp || 0);

        const gotAnyLive = usdToman > 0 || (crypto && (crypto.btc > 0 || crypto.eth > 0 || crypto.xrp > 0));
        if (gotAnyLive) {
          markNetworkVerifiedOnline();
          state.fxRates = {
            usd: nextUsd,
            eur: nextEur,
            try: nextTry,
            btc: nextBtc,
            eth: nextEth,
            xrp: nextXrp,
            updatedAt: Date.now(),
            source: 'live'
          };
          await SafeDB.setKV('fxRates', state.fxRates);
          renderFxStrip();
          if (manualTrigger) showToast('نرخ لحظه‌ای ارز و کریپتو بروزرسانی شد');
        } else {
          if (navigator.onLine === false) {
            window._coopNetVerifiedOnline = false;
            if (typeof window._syncCoopNetDot === 'function') window._syncCoopNetDot(false);
          }
          if (manualTrigger) {
            showToast('دریافت آنلاین ناموفق بود — می‌توانید نرخ‌ها را دستی ثبت کنید');
          }
        }
      } catch (err) {
        if (manualTrigger) showToast('خطا در دریافت نرخ؛ امکان ثبت دستی فعال است');
      } finally {
        if (btn) btn.classList.remove('spinning');
        renderFxStrip();
      }
    }

    function openFxEditModal() {
      const fx = state.fxRates || {};
      const u = document.getElementById('fx-inp-usd');
      const e = document.getElementById('fx-inp-eur');
      const t = document.getElementById('fx-inp-try');
      const b = document.getElementById('fx-inp-btc');
      const et = document.getElementById('fx-inp-eth');
      const x = document.getElementById('fx-inp-xrp');
      if (u) u.value = fx.usd > 0 ? fmtNum(fx.usd) : '';
      if (e) e.value = fx.eur > 0 ? fmtNum(fx.eur) : '';
      if (t) t.value = fx.try > 0 ? fmtNum(fx.try) : '';
      if (b) b.value = fx.btc > 0 ? fmtNum(fx.btc, 0) : '';
      if (et) et.value = fx.eth > 0 ? fmtNum(fx.eth, 0) : '';
      if (x) x.value = fx.xrp > 0 ? fmtNum(fx.xrp, 3) : '';
      document.getElementById('fx-edit-modal').classList.remove('hidden');
    }

    async function saveManualFxRates(ev) {
      ev.preventDefault();
      const usd = Math.round(parseNum(document.getElementById('fx-inp-usd').value));
      const eur = Math.round(parseNum(document.getElementById('fx-inp-eur').value));
      const tr = Math.round(parseNum(document.getElementById('fx-inp-try').value));
      const btc = parseNum(document.getElementById('fx-inp-btc')?.value);
      const eth = parseNum(document.getElementById('fx-inp-eth')?.value);
      const xrp = parseNum(document.getElementById('fx-inp-xrp')?.value);
      state.fxRates = {
        usd: usd > 0 ? usd : (state.fxRates.usd || 0),
        eur: eur > 0 ? eur : (state.fxRates.eur || 0),
        try: tr > 0 ? tr : (state.fxRates.try || 0),
        btc: btc > 0 ? btc : (state.fxRates.btc || 0),
        eth: eth > 0 ? eth : (state.fxRates.eth || 0),
        xrp: xrp > 0 ? xrp : (state.fxRates.xrp || 0),
        updatedAt: Date.now(),
        source: 'manual'
      };
      await SafeDB.setKV('fxRates', state.fxRates);
      renderFxStrip();
      closeModal('fx-edit-modal');
      showToast('نرخ‌های ارز و کریپتو ذخیره شد');
    }

