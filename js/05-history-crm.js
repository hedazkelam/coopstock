    /* =========================================================================
       ۱۰. تاریخچه و ویرایش ثبت
       ========================================================================= */
    function buildRecordCardHTML(r) {
      const totalKg = calcRecordTotalKg(r);
      const drvPhone = r.driverPhone || (r.driver ? (findRegisteredDriver(r.driver)?.phone || '') : '');
      const pk = r.photoKeys || {};
      const pBtns = [];
      let pCount = 0;
      const mkPhotoBtn = (key, title, lbl) => {
        if (!key || !state.photos[key]) return;
        pCount++;
        const fn = escapeHtml(buildRecordPhotoFileName(r, title));
        pBtns.push(`<button type="button" class="btn btn-xs btn-secondary" onclick="viewPhotoByKey('${key}','${title}','${fn}')">${lbl}</button>`);
      };
      mkPhotoBtn(pk.cargo, 'عکس بار', 'خود بار');
      mkPhotoBtn(pk.bill, r.op === 'waste' ? 'عکس ضایعات' : 'بارنامه', r.op === 'waste' ? 'مستندات' : 'بارنامه');
      mkPhotoBtn(pk.weighbridge, 'باسکول', 'باسکول');
      mkPhotoBtn(pk.exit, 'برگه خروج', 'برگه خروج');
      if (pCount > 0) {
        pBtns.push(`<button type="button" class="btn btn-xs btn-primary" onclick="downloadRecordAllPhotos('${r.id}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود عکس (${fmtNum(pCount)})</button>`);
      }

      const cls = r.op === 'in' ? 'tx-in' : r.op === 'out' ? 'tx-out' : r.op === 'transfer' ? 'tx-transfer' : r.op === 'move' ? 'tx-move' : 'tx-waste';
      const opIc = r.op === 'in' ? '#ic-in' : r.op === 'out' ? '#ic-out' : r.op === 'transfer' ? '#ic-transfer' : r.op === 'move' ? '#ic-move' : '#ic-waste';
      const opShort = r.op === 'in' ? `ورود ${fmtQty(r.qty)}`
        : r.op === 'out' ? `خروج ${fmtQty(r.qty)}`
        : r.op === 'transfer' ? `انتقال ${fmtQty(r.qty)}`
        : r.op === 'move' ? `جابه‌جایی ${escapeHtml(formatVehicleDisplay(r))}`
        : `ضایعات ${fmtQty(getRecordWasteEggs(r)/180)}`;
      const bdgCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : r.op === 'transfer' ? 'badge-transfer' : r.op === 'move' ? 'badge-move' : 'badge-waste';

      // ساخت سلول‌های منظم و بدون تکرار برای بدنه کارت
      const cells = [];
      const qtyVal = r.op === 'waste'
        ? `${fmtQty(getRecordWasteEggs(r)/180)} کارتن (${fmtNum(getRecordWasteEggs(r))} عدد)`
        : (Number(r.qty) > 0 ? `${fmtQty(r.qty)} کارتن • ${escapeHtml(r.cargo || 'ساده')}` : escapeHtml(r.cargo || 'ساده'));
      cells.push({ lbl: 'مقدار و نوع بار', val: qtyVal, mono: true });
      cells.push({ lbl: 'زمان ثبت', val: `${toFaDigits(r.date)} — ${toFaDigits(r.time || '--')}`, mono: true, ltr: true });

      if (totalKg > 0 || r.weight) {
        const wTxt = totalKg > 0
          ? `${fmtQty(totalKg)} کیلو${r.weight ? ` (${fmtQty(r.weight)} ک/کارتن)` : ''}`
          : `${fmtQty(r.weight)} کیلو / کارتن`;
        cells.push({ lbl: 'وزن بار', val: wTxt, mono: true });
      }
      if (r.op !== 'waste') {
        cells.push({
          lbl: r.op === 'move' ? 'مقیاس جابه‌جایی' : 'خودرو',
          val: r.op === 'move' ? `${escapeHtml(formatVehicleDisplay(r))} (داخلی)` : escapeHtml(formatVehicleDisplay(r))
        });
      }
      if (r.op === 'transfer') {
        const fromW = getWhById(r.fromWarehouseId);
        const toW = getWhById(r.toWarehouseId);
        cells.push({ lbl: 'مسیر انتقال', val: `از ${escapeHtml(fromW.name)} ← به ${escapeHtml(toW.name)}`, full: true });
      }
      if (r.op === 'waste') {
        cells.push({ lbl: 'علت و مسئولیت', val: `${escapeHtml(r.wasteReason || 'سایر')} • ${escapeHtml(r.wasteResp || 'نامشخص')}` });
        if (r.refOp) {
          cells.push({ lbl: 'بار مرجع', val: `${r.refOp === 'in' ? 'ورود' : 'خروج'} ${toFaDigits(r.refDate || '')}` });
        }
      }
      if (r.driver) {
        const phoneSub = drvPhone ? ` • <a href="tel:${drvPhone}" class="ltr mono" style="color:var(--in);text-decoration:none;">${toFaDigits(drvPhone)}</a>` : '';
        cells.push({ lbl: 'راننده', val: `${escapeHtml(r.driver)}${phoneSub}`, raw: true });
      }
      if (r.plate) {
        cells.push({ lbl: 'شماره پلاک', val: escapeHtml(formatPlateDisplay(r.plate)), ltr: true, mono: true });
      }
      if (r.buyer) {
        const slip = r.exitSlipNo ? ` (حواله ${escapeHtml(toFaDigits(r.exitSlipNo))})` : '';
        cells.push({ lbl: 'خریدار', val: `${escapeHtml(r.buyer)}${slip}` });
      }
      if ((r.op === 'out' || r.op === 'transfer' || r.op === 'move') && (Array.isArray(r.refLots) && r.refLots.length || r.refRecordId)) {
        if (Array.isArray(r.refLots) && r.refLots.length > 1) {
          const lotsLines = r.refLots.map((l, i) => {
            const origin = l.farm ? escapeHtml(l.farm) : (l.seller ? escapeHtml(l.seller) : 'ورودی انبار');
            return `<span style="display:inline-block;margin-inline-end:6px;">${toFaDigits(String(i + 1))}) ${origin} (<strong class="mono">${fmtQty(l.qty)}</strong> کارتن • ${toFaDigits(l.date || '')})</span>`;
          }).join(' ');
          cells.push({ lbl: `تجمیع ${toFaDigits(String(r.refLots.length))} پارت ورودی`, val: lotsLines, wide: true });
        } else {
          const single = (Array.isArray(r.refLots) && r.refLots[0]) || r;
          const srcTxt = [`ورودی ${toFaDigits(single.date || r.refDate || '')}`, (single.farm || r.refFarm) ? escapeHtml(single.farm || r.refFarm) : '', single.qty ? `${fmtQty(single.qty)} کارتن` : ''].filter(Boolean).join(' • ');
          cells.push({ lbl: 'بار ورودی مرجع', val: srcTxt });
        }
      }
      if (r.farm || r.seller) {
        const party = [r.farm ? escapeHtml(r.farm) : '', r.seller ? `واسطه: ${escapeHtml(r.seller)}` : ''].filter(Boolean).join(' • ');
        cells.push({ lbl: 'مرغداری / مبدأ', val: party });
      }

      const infoGridHtml = `<div class="tx-info-grid">${cells.map(c => `
        <div class="tx-info-cell${c.full ? ' full' : ''}">
          <span class="tx-info-lbl">${c.lbl}</span>
          <span class="tx-info-val${c.mono ? ' mono' : ''}${c.ltr ? ' ltr' : ''}">${c.raw ? c.val : c.val}</span>
        </div>`).join('')}</div>`;

      // نوار مالی منظم با تغییر وضعیت تسویه یک‌لمسی
      let finHtml = '';
      if (r.op !== 'waste') {
        finHtml = `<div class="tx-fin-bar">
          <div class="tx-fin-row">
            <span style="color:var(--text-muted);font-weight:700;">هزینه کارگر</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <strong class="mono">${fmtNum(r.workerCost || 0)} تومان</strong>
              <button type="button" class="badge ${r.workerPaid ? 'badge-ok' : 'badge-debt'}" style="font-size:0.625rem;padding:3px 8px;cursor:pointer;" onclick="event.stopPropagation(); toggleRecordPayStatus('${r.id}', 'workerPaid')" title="تغییر وضعیت تسویه کارگر">${r.workerPaid ? '✓ تسویه' : 'بدهکار ↻'}</button>
            </div>
          </div>
          ${(r.freightCost || 0) > 0 ? `<div class="tx-fin-row">
            <span style="color:var(--text-muted);font-weight:700;">کرایه بار</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <strong class="mono">${fmtNum(r.freightCost)} تومان</strong>
              <button type="button" class="badge ${r.freightPaid ? 'badge-ok' : 'badge-debt'}" style="font-size:0.625rem;padding:3px 8px;cursor:pointer;" onclick="event.stopPropagation(); toggleRecordPayStatus('${r.id}', 'freightPaid')" title="تغییر وضعیت تسویه کرایه">${r.freightPaid ? '✓ تسویه' : 'بدهکار ↻'}</button>
            </div>
          </div>` : ''}
        </div>`;
      } else if ((r.wasteLoss || 0) > 0) {
        finHtml = `<div class="tx-fin-bar">
          <div class="tx-fin-row">
            <span style="color:var(--text-muted);font-weight:700;">برآورد خسارت</span>
            <strong class="mono" style="color:var(--out);">${fmtNum(r.wasteLoss)} تومان</strong>
          </div>
        </div>`;
      }

      return `
        <div class="tx-card tx-acc ${cls}${(state._lastNewId && state._lastNewId === r.id) ? ' record-pulse-new' : ''}">
          <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
            <div class="tx-acc-main">
              <span class="badge ${bdgCls}" style="padding:3px 7px;flex-shrink:0;"><svg class="ic ic-sm" style="width:13px;height:13px;"><use href="${opIc}"/></svg> ${opShort}</span>
              <span class="badge" style="padding:2px 6px;font-size:0.6562rem;flex-shrink:0;">${escapeHtml(r.cargo || 'ساده')}</span>
              <span class="tx-acc-sub ltr mono truncate">${toFaDigits(r.date)}</span>
            </div>
            <div class="tx-acc-actions">
              <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openRecordShareModal('${r.id}')" title="ارسال گزارش این ثبت" aria-label="ارسال">
                <svg class="ic ic-sm"><use href="#ic-share"/></svg>
              </button>
              <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openRecordPreviewModal('${r.id}')" title="مشاهده جزئیات کامل" aria-label="مشاهده">
                <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
              </button>
              <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
            </div>
          </div>
          <div class="tx-acc-body">
            ${infoGridHtml}
            ${finHtml}
            ${r.notes ? `<div class="tx-note-box">${escapeHtml(toFaDigits(r.notes))}</div>` : ''}
            ${pBtns.length ? `<div class="tx-photos-bar">${pBtns.join('')}</div>` : ''}
            <div class="tx-actions-bar">
              <button type="button" class="btn btn-xs btn-in" onclick="openRecordShareModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
              ${r.op !== 'waste' ? `<button type="button" class="btn btn-xs btn-primary" onclick="openRecordReceiptModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> رسید امضادار</button>` : ''}
              <button type="button" class="btn btn-xs btn-secondary" onclick="openRecordPreviewModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-eye"/></svg> مشاهده</button>
              <button type="button" class="btn btn-xs btn-secondary" onclick="openEditModal('${r.id}')"><svg class="ic ic-sm"><use href="#ic-edit"/></svg> ویرایش</button>
              ${drvPhone ? `<a href="tel:${drvPhone}" class="btn btn-xs btn-in"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس</a>` : ''}
              <button type="button" class="btn btn-xs btn-secondary" onclick="duplicateRecordToEntry('${r.id}')"><svg class="ic ic-sm"><use href="#ic-copy"/></svg> تکرار ثبت</button>
              <button type="button" class="btn btn-xs btn-out" onclick="deleteRecord('${r.id}')"><svg class="ic ic-sm"><use href="#ic-trash"/></svg> حذف</button>
            </div>
          </div>
        </div>`;
    }

    /* --- مودال مشاهده جزئیات ثبت (نسخه ۵.۹.۶) --- */
    function openRecordPreviewModal(id) {
      const r = state.records.find(x => x.id === id);
      if (!r) return;
      const isWaste = r.op === 'waste';
      const isMove = r.op === 'move';
      const opLabel = r.op === 'in' ? 'ورود بار به انبار' : r.op === 'out' ? 'خروج بار از انبار' : r.op === 'transfer' ? `انتقال: ${getWhById(r.fromWarehouseId).name} ← ${getWhById(r.toWarehouseId).name}` : isMove ? `جابجایی انبار (${formatVehicleDisplay(r)})` : 'ثبت ضایعات';
      const opBadgeCls = r.op === 'in' ? 'badge-in' : r.op === 'out' ? 'badge-out' : r.op === 'transfer' ? 'badge-transfer' : isMove ? 'badge-move' : 'badge-waste';
      const totalKg = calcRecordTotalKg(r);
      const eggs = isWaste ? getRecordWasteEggs(r) : 0;
      const wCartons = Math.floor(eggs / 180);
      const wTrays = Math.floor((eggs % 180) / 30);
      const wEggs = eggs % 30;

      document.getElementById('rp-modal-title').innerHTML = `<svg class="ic"><use href="#ic-eye"/></svg> جزئیات ثبت`;
      const editBtn = document.getElementById('rp-edit-btn');
      if (editBtn) editBtn.onclick = () => { closeModal('record-preview-modal'); openEditModal(r.id); };
      const qrBtn = document.getElementById('rp-qr-btn');
      if (qrBtn) qrBtn.onclick = () => { closeModal('record-preview-modal'); openQrLabelModal(r.id); };

      const shBtn = document.getElementById('rp-share-btn');
      if (shBtn) shBtn.onclick = () => { closeModal('record-preview-modal'); openRecordShareModal(r.id); };
      const rcpBtn = document.getElementById('rp-receipt-btn');
      if (rcpBtn) rcpBtn.onclick = () => { closeModal('record-preview-modal'); openRecordReceiptModal(r.id); };

      // جمع‌آوری تمام عکس‌های پیوست‌شده برای گالری
      const pk = r.photoKeys || {};
      const galleryItems = [
        ['cargo', 'عکس بار'],
        ['bill', isWaste ? 'عکس ضایعات' : 'بارنامه'],
        ['weighbridge', 'باسکول'],
        ['exit', 'برگه خروج']
      ].filter(([slot]) => pk[slot] && state.photos[pk[slot]]);

      let html = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;background:var(--surface-2);padding:9px 11px;border-radius:12px;border:1px solid var(--border);">
          <span class="badge ${opBadgeCls}" style="font-size:0.75rem;padding:4px 10px;">${opLabel}</span>
          <span class="ltr mono" style="font-size:0.75rem;font-weight:700;color:var(--text-muted);">${toFaDigits(r.date)} • ${toFaDigits(r.time)}</span>
        </div>
        ${((r.op === 'out' || r.op === 'transfer' || r.op === 'move') && (Array.isArray(r.refLots) && r.refLots.length || r.refRecordId)) ? (
          Array.isArray(r.refLots) && r.refLots.length > 1
            ? `<div style="background:var(--in-bg);border:1px solid color-mix(in srgb, var(--in) 40%, transparent);border-radius:12px;padding:9px 11px;font-size:0.75rem;color:var(--in);font-weight:700;display:flex;flex-direction:column;gap:5px;">
                <div>تجمیع و تفکیک ${fmtNum(r.refLots.length)} پارت ورودی مرجع:</div>
                ${r.refLots.map((l, idx) => `<div style="font-size:0.7188rem;color:var(--text);background:var(--surface);padding:5px 8px;border-radius:8px;border:1px solid var(--border);display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <span><strong>#${fmtNum(idx + 1)}</strong> ${escapeHtml(l.farm ? 'مرغداری ' + l.farm : (l.seller ? 'فروشنده ' + l.seller : 'ورودی انبار'))} • ${toFaDigits(l.date || '')}${l.driver ? ' • راننده: ' + escapeHtml(l.driver) : ''}</span>
                  <span class="mono" style="color:var(--in);font-weight:800;">${fmtQty(l.qty)} کارتن</span>
                </div>`).join('')}
              </div>`
            : `<div style="background:var(--in-bg);border:1px solid color-mix(in srgb, var(--in) 40%, transparent);border-radius:11px;padding:8px 11px;font-size:0.75rem;color:var(--in);font-weight:700;">بار ورودی مرجع: ورود ${fmtQty(r.refQty || 0)} کارتن • تاریخ ${toFaDigits(r.refDate || '')}${r.refFarm ? ' • مرغداری ' + escapeHtml(r.refFarm) : ''}</div>`
        ) : ''}

        <div class="grid-3">
          <div class="kpi-card">
            <span class="kpi-label">${isWaste ? 'معادل کارتن' : 'تعداد کارتن'}</span>
            <span class="kpi-val mono" style="font-size:0.9375rem;color:var(--accent);">${fmtQty(isWaste ? (eggs / 180) : r.qty)}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">نوع بار</span>
            <span class="kpi-val" style="font-size:0.875rem;">${escapeHtml(r.cargo || 'ساده')}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">وزن کل</span>
            <span class="kpi-val mono" style="font-size:0.8438rem;">${totalKg > 0 ? fmtQty(totalKg) + ' ک' : 'ثبت نشده'}</span>
            ${totalKg > 0 ? `<span style="font-size:0.625rem;color:var(--text-muted);">${fmtNum(totalKg / 1000, 2)} تن${r.weight ? ' (' + fmtQty(r.weight) + ' ک/کارتن)' : ''}</span>` : ''}
          </div>
        </div>`;

      if (isWaste) {
        html += `
          <div style="background:var(--waste-bg);border:1px solid var(--waste);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:5px;font-size:0.75rem;">
            ${r.refOp ? `<div>بار مرجع: <strong>${r.refOp === 'in' ? 'ورود' : 'خروج'} ${fmtQty(r.refQty || 0)} کارتن — تاریخ ${toFaDigits(r.refDate || '')}</strong></div>` : ''}
            <div>تفکیک ضایعات: <strong class="mono">${fmtNum(wCartons)} کارتن، ${fmtNum(wTrays)} شانه، ${fmtNum(wEggs)} عدد</strong> (جمع ${fmtNum(eggs)} عدد)</div>
            <div>علت: <strong>${escapeHtml(r.wasteReason || 'سایر')}</strong> | مسئولیت: <strong>${escapeHtml(r.wasteResp || 'نامشخص')}</strong></div>
            <div>برآورد خسارت: <strong class="mono">${fmtNum(r.wasteLoss || 0)} تومان</strong> | وضعیت انبار: <strong>${r.deductStock !== false ? 'کسر از موجودی' : 'بدون کسر از موجودی'}</strong></div>
          </div>`;
      }

      // کارت لجستیک و مشخصات بار
      if (isMove) {
        html += `
          <div style="background:var(--move-bg);border:1px solid color-mix(in srgb, var(--move) 40%, transparent);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:5px;font-size:0.75rem;">
            <div>مقیاس کارگری: <strong>${escapeHtml(formatVehicleDisplay(r))}</strong></div>
            <div>تأثیر روی موجودی انبار: <strong>بدون تغییر (جابجایی)</strong></div>
          </div>`;
      } else {
        html += `
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;font-size:0.75rem;">
            <div style="font-weight:800;color:var(--accent);font-size:0.7188rem;">مشخصات حمل‌ونقل و مبدأ</div>
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <span>راننده: <strong>${escapeHtml(r.driver || 'ثبت نشده')}</strong></span>
              <span>پلاک: <strong class="ltr badge" dir="ltr">${escapeHtml(r.plate ? formatPlateDisplay(r.plate) : 'ثبت نشده')}</strong></span>
            </div>
            ${(r.driverPhone || (r.driver && findRegisteredDriver(r.driver)?.phone)) ? (() => { const ph = r.driverPhone || findRegisteredDriver(r.driver)?.phone; return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><span>شماره راننده: <strong class="ltr mono">${toFaDigits(ph)}</strong></span><a href="tel:${ph}" class="btn btn-xs btn-in"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس مستقیم</a></div>`; })() : ''}
            ${!isWaste ? `<div>نوع و مدل ماشین: <strong>${escapeHtml(formatVehicleDisplay(r))}</strong></div>` : ''}
            ${r.op === 'out'
              ? `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span>خریدار: <strong>${escapeHtml(r.buyer || 'ثبت نشده')}</strong></span>${r.exitSlipNo ? `<span>شماره حواله: <strong class="ltr mono">${escapeHtml(toFaDigits(r.exitSlipNo))}</strong></span>` : ''}</div>`
              : `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                  <span>مرغداری: <strong>${escapeHtml(r.farm || 'ثبت نشده')}</strong></span>
                  <span>فروشنده: <strong>${escapeHtml(r.seller || 'ثبت نشده')}</strong></span>
                </div>`}
          </div>`;
      }

      // کارت مالی (برای ورود، خروج، انتقال و جابه‌جایی)
      if (!isWaste) {
        html += (r.op === 'out' || isMove) ? `
          <div style="background:var(--input-bg);border:1px solid var(--border);border-radius:12px;padding:9px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;flex-direction:column;gap:2px;">
              <span style="font-size:0.6875rem;color:var(--text-muted);">هزینه کارگر</span>
              <strong class="mono" style="font-size:0.8438rem;">${fmtNum(r.workerCost || 0)} تومان</strong>
            </div>
            <span class="badge ${r.workerPaid ? 'badge-ok' : 'badge-debt'}">${r.workerPaid ? 'تسویه شده' : 'بدهکار'}</span>
          </div>` : `
          <div class="grid-2">
            <div style="background:var(--input-bg);border:1px solid var(--border);border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:0.6875rem;color:var(--text-muted);">هزینه کارگر</span>
              <strong class="mono" style="font-size:0.8438rem;">${fmtNum(r.workerCost || 0)} تومان</strong>
              <span class="badge ${r.workerPaid ? 'badge-ok' : 'badge-debt'}" style="align-self:flex-start;">${r.workerPaid ? 'تسویه شده' : 'بدهکار'}</span>
            </div>
            <div style="background:var(--input-bg);border:1px solid var(--border);border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:0.6875rem;color:var(--text-muted);">کرایه ماشین</span>
              <strong class="mono" style="font-size:0.8438rem;">${fmtNum(r.freightCost || 0)} تومان</strong>
              <span class="badge ${r.freightPaid ? 'badge-ok' : 'badge-debt'}" style="align-self:flex-start;">${r.freightPaid ? 'تسویه شده' : 'بدهکار'}</span>
            </div>
          </div>`;
      }

      if (r.notes) {
        html += `
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:9px;font-size:0.75rem;">
            <div style="font-size:0.6875rem;color:var(--text-muted);font-weight:700;margin-bottom:3px;">توضیحات</div>
            <div>${escapeHtml(toFaDigits(r.notes))}</div>
          </div>`;
      }

      // گالری کامل مستندات تصویری با دانلود تکی، یکجا (JPG) و ارسال مستقیم
      html += `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <span style="font-size:0.75rem;font-weight:800;display:inline-flex;align-items:center;gap:6px;"><svg class="ic ic-sm" style="color:var(--accent);"><use href="#ic-image"/></svg> مستندات تصویری (${fmtNum(galleryItems.length)})</span>
        ${galleryItems.length ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" class="btn btn-xs btn-primary" onclick="downloadRecordAllPhotos('${r.id}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود همه (JPG)</button>
          <button type="button" class="btn btn-xs btn-in" onclick="shareRecordAllPhotosDirect('${r.id}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال عکس‌ها</button>
        </div>` : ''}
      </div>`;
      if (galleryItems.length) {
        html += `<div class="preview-gallery">${galleryItems.map(([slot, cap]) => {
          const fn = escapeHtml(buildRecordPhotoFileName(r, cap));
          const key = pk[slot];
          return `
          <div class="preview-photo-card">
            <img src="${state.photos[key]}" alt="${cap}" onclick="viewPhotoByKey('${key}','${cap}','${fn}')" />
            <div class="preview-photo-cap" onclick="viewPhotoByKey('${key}','${cap}','${fn}')">${cap}</div>
            <div class="preview-photo-actions-bar">
              <button type="button" class="btn btn-xs btn-secondary" onclick="event.stopPropagation(); downloadPhotoByKey('${key}','${fn}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود</button>
              <button type="button" class="btn btn-xs btn-in" onclick="event.stopPropagation(); sharePhotoByKey('${key}','${cap}','${fn}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
            </div>
          </div>`;
        }).join('')}</div>`;
      } else {
        html += `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:10px;background:var(--input-bg);border-radius:10px;border:1px dashed var(--border);">تصویری برای این ثبت بارگذاری نشده است.</div>`;
      }
      if (r.expDate) {
        const expDays = dateStrToJdn(r.expDate) - dateStrToJdn(getShamsiDateEn(0));
        const expCls = expDays <= 3 ? 'badge-out' : (expDays <= 7 ? 'badge-waste' : 'badge-ok');
        html += `<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);padding:8px 10px;border-radius:11px;border:1px solid var(--border);font-size:0.75rem;">
          <span style="color:var(--text-muted);font-weight:700;">${t('تاریخ انقضای پارت:', 'Batch Expiry:', 'Parti SKT:')}</span>
          <span class="badge ${expCls} mono">${formatDateForUI(r.expDate)} (${expDays >= 0 ? fmtNum(expDays) + ' ' + t('روز مانده', 'd left', 'gün kaldı') : t('منقضی', 'Expired', 'Süresi Doldu')})</span>
        </div>`;
      }
      if (r.driver && !isWaste) {
        html += `<button type="button" class="btn btn-sm btn-in btn-full" onclick="closeModal('record-preview-modal'); openDriverPayoutModal('${escapeJsStr(r.driver)}','${r.id}')"><svg class="ic ic-sm"><use href="#ic-wallet"/></svg> ${t('ارسال حواله پرداخت کرایه برای حسابدار', 'Send Driver Freight Payout to Accountant', 'Şoför Nakliye Ödemesini Muhasebeye Gönder')}</button>`;
      }

      document.getElementById('rp-modal-body').innerHTML = html;
      document.getElementById('record-preview-modal').classList.remove('hidden');
    }

    function setHistoryFilter(f) {
      state.historyFilter = f; syncHistoryFilterDot();
      ['all','in','out','transfer','move','waste'].forEach(k => {
        const el = document.getElementById('hf-' + k);
        if (el) el.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderHistory();
    }
    function setHistoryPayFilter(f) {
      state.historyPayFilter = f; syncHistoryFilterDot();
      ['all','debt','paid'].forEach(k => {
        const el = document.getElementById('hpf-' + k);
        if (el) el.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderHistory();
    }
    function renderHistory() {
      try {
        const q = normalizeFaText(document.getElementById('h-search').value);
        const list = getScopedRecords().filter(r => {
          if (state.historyFilter !== 'all' && r.op !== state.historyFilter) return false;
          if (state.historyPayFilter !== 'all') {
            if (r.op === 'waste') return false;
            const hasDebt = (!r.workerPaid && (Number(r.workerCost) || 0) > 0) || (!r.freightPaid && (Number(r.freightCost) || 0) > 0);
            if (state.historyPayFilter === 'debt' && !hasDebt) return false;
            if (state.historyPayFilter === 'paid' && hasDebt) return false;
          }
          if (q) {
            const moveKw = r.op === 'move' ? 'جابه‌جایی جابجایی بارچینی کارگر ' + formatVehicleDisplay(r) : '';
            const hay = normalizeFaText(`${moveKw} ${r.driver||''} ${r.driverPhone||''} ${r.plate||''} ${r.buyer||''} ${r.exitSlipNo||''} ${r.farm||''} ${r.seller||''} ${r.cargo||''} ${r.date||''} ${r.freightCost||''} ${r.workerCost||''} ${r.qty||''} ${r.notes||''}`);
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        const sumEl = document.getElementById('history-smart-summary');
        if (sumEl) {
          if (list.length > 0) {
            let sumQty = 0, sumKg = 0, sumUnpaid = 0;
            list.forEach(r => {
              sumQty += r.op === 'waste' ? (getRecordWasteEggs(r) / 180) : (Number(r.qty) || 0);
              sumKg += calcRecordTotalKg(r);
              if (r.op !== 'waste') {
                if (!r.workerPaid) sumUnpaid += Number(r.workerCost) || 0;
                if (!r.freightPaid) sumUnpaid += Number(r.freightCost) || 0;
              }
            });
            sumEl.innerHTML = `
              <span>نتیجه: <strong class="mono">${fmtNum(list.length)}</strong> مورد</span>
              <span class="mono">جمع: <strong>${fmtQty(sumQty)}</strong> کارتن${sumKg > 0 ? ' • ' + fmtQty(sumKg) + ' ک' : ''}</span>
              ${sumUnpaid > 0 ? `<span class="mono" style="color:var(--out);">بدهی: <strong>${fmtNum(sumUnpaid)}</strong> ت</span>` : '<span style="color:var(--in);">بدون بدهی باز</span>'}`;
            sumEl.classList.remove('hidden');
          } else {
            sumEl.classList.add('hidden');
          }
        }
        const lim = state.historyLimit || 60;
        const visibleList = list.slice(0, lim);
        const remCount = Math.max(0, list.length - visibleList.length);
        const moreBtn = remCount > 0
          ? `<button type="button" class="btn btn-sm btn-secondary btn-full" style="margin-top:8px;" onclick="loadMoreHistory()">نمایش ۶۰ مورد قدیمی‌تر (باقی‌مانده: ${fmtNum(remCount)})</button>`
          : '';
        document.getElementById('history-list').innerHTML = list.length
          ? visibleList.map(buildRecordCardHTML).join('') + moreBtn
          : `<div class="card" style="text-align:center;color:var(--text-muted);">موردی یافت نشد.</div>`;
      } catch (err) { console.error('renderHistory error:', err); }
    }
    function loadMoreHistory() {
      state.historyLimit = (state.historyLimit || 60) + 60;
      renderHistory();
    }
    async function toggleRecordPayStatus(id, field) {
      const r = state.records.find(x => x.id === id);
      if (!r || r.op === 'waste') return;
      if (field !== 'workerPaid' && field !== 'freightPaid') return;
      r[field] = !r[field];
      bumpChangeCounter();
      await SafeDB.setKV('records', state.records);
      logAudit('finance', 'edit', `${field === 'workerPaid' ? 'کارگر' : 'کرایه'} بار (${toFaDigits(r.date || '')}): ${r[field] ? 'تسویه شد' : 'بدهکار شد'}`);
      haptic(15);
      renderDashboard();
      if (state.tab === 'history') renderHistory();
      if (state.tab === 'reports') renderReports();
      showToast(r[field] ? 'وضعیت به «تسویه‌شده» تغییر کرد' : 'وضعیت به «بدهکار» تغییر کرد');
    }
    async function deleteRecord(id) {
      const target = state.records.find(r => r.id === id);
      if (target) {
        await moveToTrash('record', target, `${target.op === 'in' ? 'ورود' : target.op === 'out' ? 'خروج' : target.op} ${fmtQty(target.qty || 0)} (${toFaDigits(target.date || '')})`);
        logAudit('record', 'delete', `${target.op.toUpperCase()} • ${fmtQty(target.qty || 0)} (${target.date || ''})`);
      }
      state.records = state.records.filter(r => r.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('records', state.records);
      buildAutocompleteIndex();
      renderDashboard(); renderHistory(); renderReports();
      haptic(16);
      const trashedId = (state.trash && state.trash[0]) ? state.trash[0].id : '';
      if (trashedId) {
        showUndoToast('رکورد حذف شد', () => restoreTrashItem(trashedId));
      } else {
        showToast('رکورد به سطل زباله منتقل شد (قابل بازیابی تا ۷ روز)');
      }
    }

    function toggleHistoryFiltersDrawer() {
      const dr = document.getElementById('h-filters-drawer');
      if (!dr) return;
      dr.classList.toggle('hidden');
      haptic(10);
    }
    function syncHistoryFilterDot() {
      const dot = document.getElementById('h-filter-dot');
      if (!dot) return;
      const active = (state.historyFilter && state.historyFilter !== 'all') || (state.historyPayFilter && state.historyPayFilter !== 'all');
      dot.classList.toggle('hidden', !active);
    }

    function duplicateRecordToEntry(id) {
      const r = (state.records || []).find(x => x && x.id === id);
      if (!r) return;
      haptic(15);
      switchTab('entry');
      setOpType(r.op || 'in');
      if (r.warehouseId && state.warehouses.some(w => w.id === r.warehouseId)) {
        state.form.entryWhId = r.warehouseId;
        if (typeof renderEntryWarehouseGrid === 'function') renderEntryWarehouseGrid();
      }
      if (r.op === 'transfer') {
        if (r.fromWarehouseId && state.warehouses.some(w => w.id === r.fromWarehouseId)) state.form.transferFromWhId = r.fromWarehouseId;
        if (r.toWarehouseId && state.warehouses.some(w => w.id === r.toWarehouseId) && r.toWarehouseId !== state.form.transferFromWhId) state.form.transferToWhId = r.toWarehouseId;
        if (typeof renderTransferWhPickers === 'function') renderTransferWhPickers();
      }
      if (r.cargo) state.form.cargo = r.cargo;
      if (r.vehicleCat && VEHICLE_BRANDS[r.vehicleCat]) {
        state.form.vehicleBrand = normalizeVehicleBrand(r.vehicleBrand || VEHICLE_BRANDS[r.vehicleCat][0], r.vehicleCat);
        selectFormVehicleCat(r.vehicleCat, true);
      } else {
        renderFormChoiceGrids();
      }
      document.getElementById('f-date').value = toFaDigits(getTodayJalaliEn());
      document.getElementById('f-time').value = toFaDigits(getNowTimeEn());
      const setV = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val || ''; };
      setV('f-qty', r.qty ? fmtQty(r.qty) : '');
      setV('f-weight', r.weight ? toFaDigits(String(r.weight)) : '');
      setV('f-unit-price', r.unitPrice ? fmtNum(r.unitPrice) : '');
      setV('f-driver', r.driver || '');
      setV('f-driver-phone', r.driverPhone ? toFaDigits(r.driverPhone) : '');
      if (r.plate) setIranPlate('f', r.plate); else clearIranPlate('f');
      setV('f-farm', r.farm || '');
      setV('f-seller', r.seller || '');
      setV('f-buyer', r.buyer || '');
      if (r.workerCost) setV('f-worker-cost', fmtNum(r.workerCost));
      if (r.freightCost) setV('f-freight-cost', fmtNum(r.freightCost));
      setV('f-notes', r.notes || '');
      ['f-driver', 'f-farm', 'f-seller', 'f-buyer'].forEach(syncAcClearBtn);
      syncEntryDriverCrmBtn();
      updateLiveWeightBar('form');
      showToast('اطلاعات بار تکرار شد — تاریخ روی امروز تنظیم شد');
      document.getElementById('f-qty')?.focus();
    }

    async function quickSettleWorker(workerId) {
      const w = (state.workers || []).find(x => x.id === workerId);
      if (!w) return;
      const st = calcWorkerStatement(w.id, '', '');
      if (!st || st.finalBalance <= 0) return showToast('این کارگر / پیمانکار مانده بدهی ندارد');
      const ok = await showAppConfirm(t(
        `تسویه کامل حساب «${w.name}» به مبلغ ${fmtMoney(st.finalBalance)} ثبت شود؟`,
        `Record full settlement of ${fmtMoney(st.finalBalance)} for "${w.name}"?`,
        `"${w.name}" için ${fmtMoney(st.finalBalance)} tam ödeme kaydedilsin mi?`
      ));
      if (!ok) return;
      const pay = {
        id: 'pay_' + Date.now(),
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        target: 'worker',
        workerId: w.id,
        amount: Math.round(st.finalBalance),
        date: getTodayJalaliEn(),
        time: getNowTimeEn(),
        method: 'کارت‌به‌کارت',
        notes: 'تسویه کامل یک‌لمسی'
      };
      state.payments.unshift(pay);
      bumpChangeCounter();
      await SafeDB.setKV('payments', state.payments);
      logAudit('finance', 'create', `Quick Settle Worker ${w.name}: ${fmtNum(pay.amount)}`);
      haptic(20);
      renderDashboard(); renderReports(); renderWorkersTab();
      showToast(`حساب ${w.name} به‌طور کامل تسویه شد`);
    }

    async function quickSettleDriver(driverName) {
      const st = calcDriverStats(driverName);
      if (!st || st.balance <= 0) return showToast('این راننده مانده بدهی ندارد');
      const ok = await showAppConfirm(t(
        `تسویه کامل حساب «${driverName}» به مبلغ ${fmtMoney(st.balance)} ثبت شود؟`,
        `Record full settlement of ${fmtMoney(st.balance)} for "${driverName}"?`,
        `"${driverName}" için ${fmtMoney(st.balance)} tam ödeme kaydedilsin mi?`
      ));
      if (!ok) return;
      const pay = {
        id: 'pay_' + Date.now(),
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        target: 'driver',
        driver: driverName,
        amount: Math.round(st.balance),
        date: getTodayJalaliEn(),
        time: getNowTimeEn(),
        method: 'کارت‌به‌کارت',
        notes: 'تسویه کامل یک‌لمسی'
      };
      state.payments.unshift(pay);
      bumpChangeCounter();
      await SafeDB.setKV('payments', state.payments);
      logAudit('payment', 'create', `Quick Settle Driver ${driverName}: ${fmtNum(pay.amount)}`);
      haptic(20);
      renderDashboard(); renderReports(); renderDriversTab();
      showToast(`حساب ${driverName} به‌طور کامل تسویه شد`);
    }

    async function quickSettleBuyer(buyerName) {
      const st = calcBuyerStats(buyerName);
      if (!st || st.balance <= 0) return showToast('این خریدار مانده بدهی ندارد');
      const ok = await showAppConfirm(t(
        `تسویه کامل طلب از «${buyerName}» به مبلغ ${fmtMoney(st.balance)} ثبت شود؟`,
        `Record full receipt of ${fmtMoney(st.balance)} from "${buyerName}"?`,
        `"${buyerName}" için ${fmtMoney(st.balance)} tam tahsilat kaydedilsin mi?`
      ));
      if (!ok) return;
      const item = {
        id: 'brec_' + Date.now(),
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        buyer: buyerName,
        amount: Math.round(st.balance),
        date: getTodayJalaliEn(),
        time: getNowTimeEn(),
        method: 'کارت‌به‌کارت',
        notes: 'تسویه کامل یک‌لمسی'
      };
      if (!Array.isArray(state.buyerReceipts)) state.buyerReceipts = [];
      state.buyerReceipts.unshift(item);
      bumpChangeCounter();
      await SafeDB.setKV('buyerReceipts', state.buyerReceipts);
      logAudit('buyerReceipt', 'create', `Quick Settle Buyer ${buyerName}: ${fmtNum(item.amount)}`);
      haptic(20);
      renderDashboard(); renderReports(); renderBuyersTab();
      showToast(`حساب ${buyerName} به‌طور کامل تسویه شد`);
    }

    function renderEditChoiceGrids() {
      const vcEl = document.getElementById('e-vcat-grid');
      if (vcEl) {
        vcEl.innerHTML = VEHICLE_CATS.map(v => `
          <button type="button" class="choice-btn ${state.editVehicleCat === v.id ? 'active' : ''}" onclick="selectEditVehicleCat('${v.id}')">
            <svg class="ic ic-sm"><use href="#ic-truck"/></svg> ${v.label}
          </button>`).join('');
      }
      const catObj = VEHICLE_CATS.find(x => x.id === state.editVehicleCat) || VEHICLE_CATS[0];
      const lbl = document.getElementById('e-vbrand-label');
      if (lbl) lbl.textContent = `انتخاب مدل ${catObj.label}:`;
      const vbEl = document.getElementById('e-vbrand-grid');
      if (vbEl) {
        vbEl.innerHTML = (VEHICLE_BRANDS[state.editVehicleCat] || []).map(b => `
          <button type="button" class="choice-btn ltr ${state.editVehicleBrand === b ? 'active' : ''}" onclick="selectEditVehicleBrand('${b}')">${b}</button>`).join('');
      }
      const cgEl = document.getElementById('e-cargo-grid');
      if (cgEl) {
        cgEl.innerHTML = CARGO_TYPES.map(c => `
          <button type="button" class="choice-btn ${state.editCargo === c ? 'active' : ''}" onclick="selectEditCargo('${c}')">${c}</button>`).join('');
      }
    }
    function selectEditVehicleCat(cat) {
      state.editVehicleCat = cat;
      if (!(VEHICLE_BRANDS[cat] || []).includes(state.editVehicleBrand)) {
        state.editVehicleBrand = VEHICLE_BRANDS[cat][0];
      }
      const rate = (state.settings.rates && state.settings.rates[cat]) || 1500000;
      const wcEl = document.getElementById('e-worker-cost');
      if (wcEl) wcEl.value = fmtNum(rate);
      renderEditChoiceGrids();
    }
    function selectEditVehicleBrand(b) { state.editVehicleBrand = b; renderEditChoiceGrids(); }
    function selectEditCargo(c) { state.editCargo = c; renderEditChoiceGrids(); }

    function renderEditWhPickers() {
      const isTr = state.editOp === 'transfer';
      const trBox = document.getElementById('e-transfer-box');
      const whWrap = document.getElementById('e-wh-wrap');
      if (trBox) trBox.classList.toggle('hidden', !isTr || state.warehouses.length < 2);
      if (whWrap) whWrap.classList.toggle('hidden', isTr || state.warehouses.length <= 1);
      if (isTr && state.warehouses.length >= 2) {
        document.getElementById('e-tr-from-grid').innerHTML = state.warehouses.map(w => `
          <button type="button" class="choice-btn ${state.editTrFromWhId === w.id ? 'active' : ''}" onclick="setEditTransferWh('from','${w.id}')">${escapeHtml(w.name)}</button>`).join('');
        document.getElementById('e-tr-to-grid').innerHTML = state.warehouses.map(w => `
          <button type="button" class="choice-btn ${state.editTrToWhId === w.id ? 'active' : ''}" onclick="setEditTransferWh('to','${w.id}')">${escapeHtml(w.name)}</button>`).join('');
      } else if (!isTr && state.warehouses.length > 1) {
        document.getElementById('e-wh-grid').innerHTML = state.warehouses.map(w => `
          <button type="button" class="choice-btn ${state.editWhId === w.id ? 'active' : ''}" onclick="state.editWhId='${w.id}';renderEditWhPickers()">${escapeHtml(w.name)}</button>`).join('');
      }
    }
    function setEditTransferWh(side, whId) {
      if (side === 'from') {
        state.editTrFromWhId = whId;
        if (state.editTrToWhId === whId) {
          const other = state.warehouses.find(w => w.id !== whId);
          if (other) state.editTrToWhId = other.id;
        }
      } else {
        state.editTrToWhId = whId;
        if (state.editTrFromWhId === whId) {
          const other = state.warehouses.find(w => w.id !== whId);
          if (other) state.editTrFromWhId = other.id;
        }
      }
      renderEditWhPickers();
    }
    function renderEditWorkerPicker() {
      const wrap = document.getElementById('e-worker-picker-wrap');
      const grid = document.getElementById('e-worker-picker-grid');
      if (!wrap || !grid) return;
      if (state.editOp === 'waste' || !state.workers || state.workers.length <= 1) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      grid.innerHTML = state.workers.map(w => `
        <button type="button" class="choice-btn ${state.editWorkerId === w.id ? 'active' : ''}" onclick="state.editWorkerId='${w.id}';renderEditWorkerPicker()">${escapeHtml(w.name)}</button>`).join('');
    }

    function openEditModal(id) {
      const r = state.records.find(x => x.id === id);
      if (!r) return;
      const isOut = r.op === 'out';
      const isMove = r.op === 'move';
      const isWaste = r.op === 'waste';
      const isTransfer = r.op === 'transfer';

      state.editId = id;
      state.editOp = r.op || 'in';
      state.editCargo = CARGO_TYPES.includes(r.cargo) ? r.cargo : 'ساده';
      state.editVehicleCat = (r.vehicleCat && VEHICLE_BRANDS[r.vehicleCat]) ? r.vehicleCat : 'van';
      state.editVehicleBrand = normalizeVehicleBrand(r.vehicleBrand, state.editVehicleCat);
      state.editWhId = r.warehouseId || getDefaultWhId();
      state.editTrFromWhId = r.fromWarehouseId || r.warehouseId || getDefaultWhId();
      state.editTrToWhId = r.toWarehouseId || (state.warehouses.find(w => w.id !== state.editTrFromWhId)?.id || getDefaultWhId());
      state.editWorkerId = r.workerId || (getDefaultWorker()?.id || '');
      state.editPaid = { worker: !!r.workerPaid, freight: !!r.freightPaid };

      const opBadge = document.getElementById('e-op-badge');
      if (opBadge) {
        opBadge.textContent = r.op === 'in' ? 'ورود' : isOut ? 'خروج' : isTransfer ? 'انتقال' : isMove ? 'جابه‌جایی' : 'ضایعات';
        opBadge.className = 'badge ' + (r.op === 'in' ? 'badge-in' : isOut ? 'badge-out' : isTransfer ? 'badge-transfer' : isMove ? 'badge-move' : 'badge-waste');
      }

      document.getElementById('e-date').value = toFaDigits(r.date);
      document.getElementById('e-time').value = toFaDigits(r.time);

      const qtyLbl = document.getElementById('e-qty-lbl');
      if (qtyLbl) qtyLbl.textContent = isMove ? 'تعداد کارتن (اختیاری)' : 'تعداد کارتن';
      document.getElementById('e-qty-row')?.classList.toggle('hidden', isWaste);
      document.getElementById('e-waste-box')?.classList.toggle('hidden', !isWaste);
      document.getElementById('e-price-row')?.classList.toggle('hidden', isWaste || isTransfer || isMove);

      if (isWaste) {
        const eggs = getRecordWasteEggs(r);
        const wC = Math.floor(eggs / 180);
        const wT = Math.floor((eggs % 180) / 30);
        const wE = eggs % 30;
        document.getElementById('e-w-cartons').value = fmtNum(wC);
        document.getElementById('e-w-trays').value = fmtNum(wT);
        document.getElementById('e-w-eggs').value = fmtNum(wE);
        document.getElementById('e-weight-waste').value = r.weight ? toFaDigits(r.weight) : '';
        document.getElementById('e-w-loss').value = fmtNum(r.wasteLoss || 0);
        selectWasteOption('reason', r.wasteReason || WASTE_REASONS[0], 'edit');
        selectWasteOption('resp', r.wasteResp || WASTE_RESPONSIBILITIES[0], 'edit');
        document.getElementById('e-w-deduct').checked = r.deductStock !== false;
        updateWastePreview('edit');
      } else {
        document.getElementById('e-qty').value = fmtQty(r.qty);
        document.getElementById('e-weight').value = r.weight ? toFaDigits(r.weight) : '';
        if (document.getElementById('e-unit-price')) document.getElementById('e-unit-price').value = r.unitPrice ? fmtNum(r.unitPrice) : '';
        if (document.getElementById('e-exp-row')) document.getElementById('e-exp-row').classList.toggle('hidden', r.op !== 'in');
        if (document.getElementById('e-exp-date')) document.getElementById('e-exp-date').value = r.expDate ? formatDateForUI(r.expDate) : '';
      }

      document.getElementById('e-vehicle-section')?.classList.toggle('hidden', isWaste);
      document.getElementById('e-vbrand-box')?.classList.toggle('hidden', isMove);
      renderEditChoiceGrids();
      renderEditWhPickers();
      renderEditWorkerPicker();

      document.getElementById('e-driver-row')?.classList.toggle('hidden', isMove);
      document.getElementById('e-plate-field')?.classList.toggle('hidden', isMove);
      document.getElementById('e-driver').value = r.driver || '';
      if (document.getElementById('e-driver-phone')) document.getElementById('e-driver-phone').value = toFaDigits(r.driverPhone || '');
      setIranPlate('e', r.plate || '');

      document.getElementById('e-farm').value = r.farm || '';
      document.getElementById('e-seller').value = r.seller || '';
      if (document.getElementById('e-buyer')) document.getElementById('e-buyer').value = r.buyer || '';
      if (document.getElementById('e-exit-slip-no')) document.getElementById('e-exit-slip-no').value = toFaDigits(r.exitSlipNo || '');
      document.getElementById('e-in-party-row')?.classList.toggle('hidden', isOut || isMove || isTransfer);
      document.getElementById('e-buyer-wrap')?.classList.toggle('hidden', !isOut);

      document.getElementById('e-worker-cost').value = fmtNum(r.workerCost || 0);
      document.getElementById('e-freight-cost').value = fmtNum(r.freightCost || 0);
      document.getElementById('e-notes').value = r.notes || '';
      document.getElementById('e-fin-row').classList.toggle('hidden', isWaste);
      document.getElementById('e-freight-field')?.classList.toggle('hidden', isOut || isMove);
      document.getElementById('e-fin-row')?.classList.toggle('grid-2', !(isOut || isMove));

      // تنظیم کارت‌های عکس مودال ویرایش دقیقاً مطابق نوع عملیات
      document.getElementById('slot-edit-bill').classList.toggle('hidden', isOut || isMove);
      document.getElementById('lbl-edit-bill').textContent = isWaste ? 'عکس ضایعات' : isTransfer ? 'بارنامه' : 'بارنامه';
      document.getElementById('slot-edit-weighbridge').classList.toggle('hidden', r.op !== 'in' && r.op !== 'out');
      document.getElementById('slot-edit-exit').classList.toggle('hidden', r.op !== 'out');
      const pk = r.photoKeys || {};
      state.editPhotos = {
        cargo: pk.cargo ? (state.photos[pk.cargo] || '') : '',
        bill: pk.bill ? (state.photos[pk.bill] || '') : '',
        weighbridge: pk.weighbridge ? (state.photos[pk.weighbridge] || '') : '',
        exit: pk.exit ? (state.photos[pk.exit] || '') : ''
      };
      ['cargo', 'bill', 'weighbridge', 'exit'].forEach(slot => syncPhotoSlotUI('edit', slot));

      syncEditPaidBtns();
      updateLiveWeightBar('edit');
      document.getElementById('edit-modal').classList.remove('hidden');
    }
    function toggleEditPaid(w) { state.editPaid[w] = !state.editPaid[w]; syncEditPaidBtns(); }
    function syncEditPaidBtns() {
      const wb = document.getElementById('e-worker-paid-btn');
      const fb = document.getElementById('e-freight-paid-btn');
      wb.className = 'btn btn-xs ' + (state.editPaid.worker ? 'btn-in' : 'btn-waste');
      wb.textContent = state.editPaid.worker ? 'تسویه شده' : 'بدهکار';
      fb.className = 'btn btn-xs ' + (state.editPaid.freight ? 'btn-in' : 'btn-waste');
      fb.textContent = state.editPaid.freight ? 'تسویه شده' : 'بدهکار';
    }
    async function saveEditRecord(ev) {
      ev.preventDefault();
      const r = state.records.find(x => x.id === state.editId);
      if (!r) return;
      r.date = normDateEn(document.getElementById('e-date').value);
      r.time = toEnDigits(document.getElementById('e-time').value);
      r.cargo = state.editCargo || 'ساده';

      if (r.op === 'transfer' && state.warehouses.length >= 2) {
        if (!state.editTrFromWhId || !state.editTrToWhId || state.editTrFromWhId === state.editTrToWhId) {
          return showToast('انبار مبدأ و مقصد باید متفاوت باشند');
        }
        r.warehouseId = state.editTrFromWhId;
        r.fromWarehouseId = state.editTrFromWhId;
        r.toWarehouseId = state.editTrToWhId;
      } else if (state.warehouses.length > 1 && state.editWhId) {
        r.warehouseId = state.editWhId;
      }

      if (r.op === 'waste') {
        const u = calcEggUnits(document.getElementById('e-w-cartons').value, document.getElementById('e-w-trays').value, document.getElementById('e-w-eggs').value);
        if (u.totalEggs <= 0) return showToast('تعداد ضایعات را معتبر وارد کنید');
        r.qty = u.equivCartons;
        r.totalEggs = u.totalEggs;
        r.weight = parseNum(document.getElementById('e-weight-waste').value) || '';
        r.wasteLoss = parseNum(document.getElementById('e-w-loss').value);
        r.wasteReason = document.getElementById('e-w-reason').value || 'سایر';
        r.wasteResp = document.getElementById('e-w-resp').value || 'نامشخص';
        r.deductStock = document.getElementById('e-w-deduct').checked;
      } else {
        const _oldQty = Number(r.qty) || 0;
        const _oldWk = Number(r.workerCost) || 0;
        r.qty = r.op === 'move' ? (parseNum(document.getElementById('e-qty').value) || 0) : (parseNum(document.getElementById('e-qty').value) || r.qty);
        r.weight = parseNum(document.getElementById('e-weight').value) || '';
        if (Array.isArray(r.refLots) && r.refLots.length && r.qty !== _oldQty) {
          if (r.refLots.length === 1) {
            r.refLots[0].qty = Math.max(0, Number(r.qty) || 0);
          } else if (_oldQty > 0) {
            const ratio = (Number(r.qty) || 0) / _oldQty;
            let allocated = 0;
            r.refLots.forEach((lot, idx) => {
              if (idx === r.refLots.length - 1) {
                lot.qty = Math.max(0, Math.round(((Number(r.qty) || 0) - allocated) * 100) / 100);
              } else {
                const scaled = Math.max(0, Math.round(((Number(lot.qty) || 0) * ratio) * 100) / 100);
                lot.qty = scaled;
                allocated += scaled;
              }
            });
          }
        }
        r.unitPrice = (r.op === 'in' || r.op === 'out') ? (parseNum(document.getElementById('e-unit-price')?.value) || 0) : 0;
        r.expDate = (r.op === 'in' && document.getElementById('e-exp-date')?.value) ? normDateEn(document.getElementById('e-exp-date').value) : '';
        logAudit('record', 'edit', `${r.op.toUpperCase()} (${r.id.slice(-5)}): qty ${fmtQty(_oldQty)} → ${fmtQty(r.qty)} | labor ${fmtNum(_oldWk)} → ${fmtNum(parseNum(document.getElementById('e-worker-cost')?.value))}`);
        r.totalPrice = r.unitPrice > 0 ? Math.round((Number(r.qty) || 0) * r.unitPrice) : 0;
        r.vehicleCat = state.editVehicleCat || 'van';
        r.vehicleBrand = r.op === 'move' ? '' : (state.editVehicleBrand || VEHICLE_BRANDS[r.vehicleCat][0]);
        if (state.editWorkerId) r.workerId = state.editWorkerId;
      }

      if (r.op !== 'move') {
        r.driver = document.getElementById('e-driver').value.trim();
        r.driverPhone = toEnDigits(document.getElementById('e-driver-phone')?.value.trim() || '');
        r.plate = getIranPlate('e');
      }
      if (r.op === 'out') {
        r.buyer = document.getElementById('e-buyer')?.value.trim() || '';
        r.exitSlipNo = toEnDigits(document.getElementById('e-exit-slip-no')?.value.trim() || '');
        r.farm = '';
        r.seller = '';
      } else if (r.op === 'in' || r.op === 'waste') {
        r.farm = document.getElementById('e-farm').value.trim();
        r.seller = document.getElementById('e-seller').value.trim();
        r.buyer = '';
        r.exitSlipNo = '';
      }
      if (r.op !== 'waste') {
        r.workerCost = parseNum(document.getElementById('e-worker-cost').value);
        r.workerPaid = state.editPaid.worker;
        r.freightCost = (r.op === 'out' || r.op === 'move') ? 0 : parseNum(document.getElementById('e-freight-cost').value);
        r.freightPaid = (r.op === 'out' || r.op === 'move') ? true : state.editPaid.freight;
      }
      r.notes = document.getElementById('e-notes').value.trim();

      // ذخیره یا حذف تصاویر ویرایش‌شده (با محافظت از کلیدهای اشتراکی بین بار ورودی و خروجی)
      const isPhotoShared = (pk) => {
        if (!pk) return false;
        const inRecs = (state.records || []).some(x => x && x.id !== r.id && x.photoKeys && Object.values(x.photoKeys).includes(pk));
        if (inRecs) return true;
        return (state.trash || []).some(t => t && t.data && t.data.id !== r.id && t.data.photoKeys && Object.values(t.data.photoKeys).includes(pk));
      };
      if (!r.photoKeys) r.photoKeys = {};
      for (const slot of ['cargo', 'bill', 'weighbridge', 'exit']) {
        const oldPk = r.photoKeys[slot];
        if (state.editPhotos[slot]) {
          if (oldPk && state.photos[oldPk] === state.editPhotos[slot]) {
            // تصویر بدون تغییر باقی مانده است
          } else {
            const pk = `${r.id}_${slot}`;
            if (oldPk && oldPk !== pk && !isPhotoShared(oldPk)) {
              delete state.photos[oldPk];
            }
            state.photos[pk] = state.editPhotos[slot];
            r.photoKeys[slot] = pk;
          }
        } else if (oldPk) {
          if (!isPhotoShared(oldPk)) {
            delete state.photos[oldPk];
          }
          delete r.photoKeys[slot];
        }
      }

      bumpChangeCounter();
      await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('photos', state.photos)]);
      buildAutocompleteIndex();
      closeModal('edit-modal');
      renderDashboard(); renderHistory(); renderReports();
      showToast('تمام تغییرات رکورد ذخیره شد');
    }

    /* =========================================================================
       ۱۱. سیستم واریزی‌ها (Payments) و بدهی‌های دستی (Manual Debts — ۵.۷.۰)
       ========================================================================= */
    function openPaymentModal(editId = '', preDriver = '') {
      state.payModal = { id: editId || '', target: preDriver ? 'driver' : 'worker', method: 'کارت‌به‌کارت', photo: '' };
      document.getElementById('pay-modal-title').innerHTML = `<svg class="ic"><use href="#ic-wallet"/></svg> ${editId ? 'ویرایش واریزی' : 'ثبت واریزی'}`;
      if (editId) {
        const p = state.payments.find(x => x.id === editId);
        if (p) {
          state.payModal.target = p.target || 'worker';
          state.payModal.method = p.method || 'کارت‌به‌کارت';
          state.payModal.photo = p.photoKey ? (state.photos[p.photoKey] || '') : '';
          document.getElementById('p-driver-name').value = p.driver || '';
          document.getElementById('p-amount').value = fmtNum(p.amount || 0);
          document.getElementById('p-date').value = toFaDigits(p.date);
          document.getElementById('p-time').value = toFaDigits(p.time);
          document.getElementById('p-notes').value = p.notes || '';
        }
      } else {
        document.getElementById('p-driver-name').value = preDriver || '';
        document.getElementById('p-amount').value = '';
        document.getElementById('p-date').value = toFaDigits(getShamsiDateEn(0));
        document.getElementById('p-time').value = toFaDigits(getNowTimeEn());
        document.getElementById('p-notes').value = '';
      }
      setPayTarget(state.payModal.target);
      renderPayMethodGrid();
      syncPayPhotoUI();
      document.getElementById('payment-modal').classList.remove('hidden');
    }
    function setPayTarget(t) {
      state.payModal.target = t;
      document.getElementById('pt-worker').classList.toggle('active', t === 'worker');
      document.getElementById('pt-driver').classList.toggle('active', t === 'driver');
      document.getElementById('p-driver-wrap').classList.toggle('hidden', t !== 'driver');
      if (t === 'driver') renderDriverQuickChips('p-driver-chips', 'p-driver-name');
    }
    function renderPayMethodGrid() {
      document.getElementById('p-method-grid').innerHTML = PAYMENT_METHODS.map(m => `
        <button type="button" class="choice-btn ${state.payModal.method === m ? 'active' : ''}" onclick="state.payModal.method='${m}';renderPayMethodGrid()">${m}</button>`).join('');
    }
    function fillCurrentDebtInPay() {
      const s = calcStats();
      if (state.payModal.target === 'worker') {
        document.getElementById('p-amount').value = fmtNum(Math.max(0, s.debtWorker));
      } else {
        const drv = document.getElementById('p-driver-name').value.trim();
        const bal = drv ? calcDriverStats(drv).balance : s.debtFreight;
        document.getElementById('p-amount').value = fmtNum(Math.max(0, bal));
      }
    }
    async function handlePayPhoto(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        openImageCropper(rawUrl, {
          title: 'برش و چرخش — عکس فیش',
          defaultAspect: 'free',
          maxDim: 1800,
          quality: 0.90,
          onConfirm: (croppedUrl) => {
            state.payModal.photo = croppedUrl;
            syncPayPhotoUI();
            showToast('فیش واریزی برش و بارگذاری شد');
          }
        });
      } catch (e) { showToast('خطا در بارگذاری فیش'); }
      try { input.value = ''; } catch (e) {}
    }
    function recropPayPhoto() {
      if (!state.payModal.photo) return;
      openImageCropper(state.payModal.photo, {
        title: 'برش و چرخش — عکس فیش',
        defaultAspect: 'free',
        maxDim: 1800,
        quality: 0.90,
        onConfirm: (croppedUrl) => {
          state.payModal.photo = croppedUrl;
          syncPayPhotoUI();
          showToast('فیش واریزی ویرایش شد');
        }
      });
    }
    function syncPayPhotoUI() {
      const box = document.getElementById('prev-pay-photo');
      if (state.payModal.photo) {
        box.innerHTML = `
          <img src="${state.payModal.photo}" alt="فیش"/>
          <div class="photo-preview-actions">
            <div>
              <button type="button" class="btn btn-xs btn-secondary" onclick="viewInlinePhoto('pay','slip')"><svg class="ic ic-sm"><use href="#ic-zoom"/></svg></button>
              <button type="button" class="btn btn-xs btn-primary" onclick="recropPayPhoto()"><svg class="ic ic-sm"><use href="#ic-crop"/></svg> برش و چرخش</button>
            </div>
            <div>
              <button type="button" class="btn btn-xs btn-out" onclick="state.payModal.photo='';syncPayPhotoUI()">حذف</button>
            </div>
          </div>`;
        box.classList.remove('hidden');
      } else { box.innerHTML = ''; box.classList.add('hidden'); }
    }
    async function savePayment(ev) {
      ev.preventDefault();
      const amount = parseNum(document.getElementById('p-amount').value);
      if (amount <= 0) return showToast('مبلغ معتبر وارد کنید');
      const driver = state.payModal.target === 'driver' ? document.getElementById('p-driver-name').value.trim() : '';
      if (state.payModal.target === 'driver' && !driver) return showToast('نام راننده را وارد کنید');

      const id = state.payModal.id || ('pay_' + Date.now());
      let photoKey = '';
      if (state.payModal.photo) {
        photoKey = id + '_slip';
        state.photos[photoKey] = state.payModal.photo;
      }
      const obj = {
        id, target: state.payModal.target, driver,
        workerId: state.payModal.target === 'worker' ? (state.payModal.workerId || getDefaultWorker()?.id || '') : '',
        amount, warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        date: normDateEn(document.getElementById('p-date').value),
        time: toEnDigits(document.getElementById('p-time').value),
        method: state.payModal.method,
        notes: document.getElementById('p-notes').value.trim(),
        photoKey
      };
      const idx = state.payments.findIndex(x => x.id === id);
      if (idx >= 0) state.payments[idx] = obj; else state.payments.unshift(obj);
      bumpChangeCounter();
      await Promise.all([SafeDB.setKV('payments', state.payments), SafeDB.setKV('photos', state.photos)]);
      closeModal('payment-modal');
      renderDashboard(); renderReports();
      if (!document.getElementById('driver-profile-modal').classList.contains('hidden') && driver) openDriverProfileModal(driver);
      if (!document.getElementById('worker-report-modal').classList.contains('hidden')) renderWorkerReportModal();
      showToast('واریزی ذخیره شد');
    }
    // موتور تسویه خودکار علی‌الحساب کارگران به ترتیب قدیمی‌ترین‌ها (FIFO — نسخه ۸.۱۰.۱۰)
    function computeWorkerFifoAllocation(workerId = 'all', whId = state.activeWarehouseId) {
      const activePayIds = new Set((state.payments || []).map(p => p && p.id).filter(Boolean));
      const recs = getScopedRecords(state.records, whId).filter(r =>
        r && r.op !== 'waste' && !r.isStocktake &&
        !(r.op === 'transfer' && whId !== 'all' && r.fromWarehouseId !== whId) &&
        matchesWorkerScope(r, workerId)
      );
      const pays = getScopedPayments(state.payments, whId).filter(p => p && p.target !== 'driver' && matchesWorkerScope(p, workerId));
      const mds = getScopedManualDebts(state.manualDebts, whId).filter(d => d && d.target !== 'driver' && matchesWorkerScope(d, workerId));

      // استخر پرداختی‌ها: کل واریزی‌های ثبت‌شده + هرگونه کسر خسارت (مبلغ منفی)
      let creditPool = pays.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const positiveManuals = [];
      for (const d of mds) {
        const amt = Number(d.amount) || 0;
        if (amt < 0) creditPool += Math.abs(amt);
        else if (amt > 0) positiveManuals.push(d);
      }

      // ساخت صف بدهی‌ها از قدیمی‌ترین به جدیدترین (بدهی دستی + سرویس‌های کارگری)
      const queue = [];
      for (const d of positiveManuals) {
        queue.push({ kind: 'manual', id: d.id, date: normDateEn(d.date), time: d.time || '00:00', amount: Number(d.amount) || 0 });
      }
      const map = {};
      for (const r of recs) {
        const cost = Number(r.workerCost) || 0;
        const settledViaPay = Boolean(r.workerPaid && r.settledByPaymentId && activePayIds.has(r.settledByPaymentId));
        if (r.workerPaid && !settledViaPay) {
          // پرداخت نقدی/مستقیم هنگام ثبت سرویس (خارج از استخر واریزی‌ها)
          map[r.id] = { cost, paid: cost, remaining: 0, status: 'paid', via: 'spot' };
        } else {
          queue.push({ kind: 'job', id: r.id, date: normDateEn(r.date), time: r.time || '00:00', amount: cost });
        }
      }

      queue.sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return String(a.time).localeCompare(String(b.time));
      });

      for (const item of queue) {
        const amt = item.amount;
        if (amt <= 0) {
          if (item.kind === 'job') map[item.id] = { cost: 0, paid: 0, remaining: 0, status: 'paid', via: 'zero' };
          continue;
        }
        const applied = Math.min(amt, Math.max(0, creditPool));
        creditPool = Math.max(0, creditPool - applied);
        const rem = Math.max(0, amt - applied);
        if (item.kind === 'job') {
          map[item.id] = {
            cost: amt,
            paid: applied,
            remaining: rem,
            status: rem <= 0 ? 'paid' : (applied > 0 ? 'partial' : 'unpaid'),
            via: applied > 0 ? 'fifo' : 'none'
          };
        }
      }
      return { map, leftoverCredit: creditPool };
    }

    function getWorkerJobFifoStatus(r, allocMap) {
      if (allocMap && allocMap[r.id]) return allocMap[r.id];
      const wid = r.workerId || getDefaultWorker()?.id || 'all';
      const alloc = computeWorkerFifoAllocation(wid, state.activeWarehouseId);
      return alloc.map[r.id] || { cost: Number(r.workerCost) || 0, paid: r.workerPaid ? (Number(r.workerCost) || 0) : 0, remaining: r.workerPaid ? 0 : (Number(r.workerCost) || 0), status: r.workerPaid ? 'paid' : 'unpaid', via: 'fallback' };
    }

    function isWorkerCostOpenForLedger(r) {
      if (!r || r.op === 'waste') return false;
      if (!r.workerPaid) return true;
      if (r.settledByPaymentId && (state.payments || []).some(p => p && p.id === r.settledByPaymentId)) return true;
      return false;
    }

    async function deletePayment(id) {
      const target = state.payments.find(x => x.id === id);
      if (target) await moveToTrash('payment', target, `واریزی ${fmtNum(target.amount)} (${target.target === 'driver' ? target.driver : 'کارگران'})`);
      state.payments = state.payments.filter(x => x.id !== id);
      let recsChanged = false;
      (state.records || []).forEach(r => {
        if (r && r.settledByPaymentId === id) {
          r.workerPaid = false;
          delete r.settledByPaymentId;
          recsChanged = true;
        }
      });
      bumpChangeCounter();
      await SafeDB.setKV('payments', state.payments);
      if (recsChanged) await SafeDB.setKV('records', state.records);
      renderDashboard(); renderHistory(); renderReports();
      showToast('واریزی به سطل زباله منتقل شد');
    }

    /* --- بدهی دستی / مانده قبلی (نسخه ۵.۷.۰) --- */
    function openManualDebtModal(editId = '', preDriver = '') {
      state.mdModal = { id: editId || '', target: preDriver ? 'driver' : 'worker', category: 'مانده قبلی' };
      document.getElementById('md-modal-title').innerHTML = `<svg class="ic"><use href="#ic-plus"/></svg> ${editId ? 'ویرایش بدهی دستی' : 'بدهی دستی'}`;
      if (editId) {
        const d = state.manualDebts.find(x => x.id === editId);
        if (d) {
          state.mdModal.target = d.target || 'worker';
          state.mdModal.category = d.category || 'مانده قبلی';
          document.getElementById('md-driver-name').value = d.driver || '';
          document.getElementById('md-amount').value = fmtNum(d.amount || 0);
          document.getElementById('md-date').value = toFaDigits(d.date);
          document.getElementById('md-time').value = toFaDigits(d.time);
          document.getElementById('md-notes').value = d.notes || '';
        }
      } else {
        document.getElementById('md-driver-name').value = preDriver || '';
        document.getElementById('md-amount').value = '';
        document.getElementById('md-date').value = toFaDigits(getShamsiDateEn(0));
        document.getElementById('md-time').value = toFaDigits(getNowTimeEn());
        document.getElementById('md-notes').value = '';
      }
      setManualDebtTarget(state.mdModal.target);
      renderManualDebtCatGrid();
      document.getElementById('manual-debt-modal').classList.remove('hidden');
    }
    function setManualDebtTarget(t) {
      state.mdModal.target = t;
      document.getElementById('mdt-worker').classList.toggle('active', t === 'worker');
      document.getElementById('mdt-driver').classList.toggle('active', t === 'driver');
      document.getElementById('md-driver-wrap').classList.toggle('hidden', t !== 'driver');
      if (t === 'driver') renderDriverQuickChips('md-driver-chips', 'md-driver-name');
    }
    function renderManualDebtCatGrid() {
      document.getElementById('md-cat-grid').innerHTML = MANUAL_DEBT_CATS.map(c => `
        <button type="button" class="choice-btn ${state.mdModal.category === c ? 'active' : ''}" onclick="state.mdModal.category='${c}';renderManualDebtCatGrid()">${c}</button>`).join('');
    }
    async function saveManualDebt(ev) {
      ev.preventDefault();
      const amount = parseNum(document.getElementById('md-amount').value);
      if (amount <= 0) return showToast('مبلغ بدهی را معتبر وارد کنید');
      const driver = state.mdModal.target === 'driver' ? document.getElementById('md-driver-name').value.trim() : '';
      if (state.mdModal.target === 'driver' && !driver) return showToast('نام راننده را وارد کنید');

      const id = state.mdModal.id || ('md_' + Date.now());
      const obj = {
        id, target: state.mdModal.target, driver,
        workerId: state.mdModal.target === 'worker' ? (state.mdModal.workerId || getDefaultWorker()?.id || '') : '',
        amount, warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        date: normDateEn(document.getElementById('md-date').value),
        time: toEnDigits(document.getElementById('md-time').value),
        category: state.mdModal.category,
        notes: document.getElementById('md-notes').value.trim()
      };
      const idx = state.manualDebts.findIndex(x => x.id === id);
      if (idx >= 0) state.manualDebts[idx] = obj; else state.manualDebts.unshift(obj);
      bumpChangeCounter();
      await SafeDB.setKV('manualDebts', state.manualDebts);
      closeModal('manual-debt-modal');
      renderDashboard(); renderReports();
      if (!document.getElementById('driver-profile-modal').classList.contains('hidden') && driver) openDriverProfileModal(driver);
      if (!document.getElementById('worker-report-modal').classList.contains('hidden')) renderWorkerReportModal();
      showToast('مورد مالی ذخیره شد');
    }
    async function deleteManualDebt(id) {
      const target = state.manualDebts.find(x => x.id === id);
      if (target) await moveToTrash('manualDebt', target, `بدهی دستی ${fmtNum(target.amount)} (${target.target === 'driver' ? target.driver : 'کارگران'})`);
      state.manualDebts = state.manualDebts.filter(x => x.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('manualDebts', state.manualDebts);
      renderDashboard(); renderReports();
      showToast('بدهی دستی به سطل زباله منتقل شد');
    }

    function renderDriverQuickChips(containerId, inputId) {
      const box = document.getElementById(containerId);
      if (!box) return;
      const names = getAllUniqueDriverNames().slice(0, 8);
      box.innerHTML = names.map(n => `<button type="button" class="btn btn-xs btn-secondary" onclick="document.getElementById('${inputId}').value='${escapeJsStr(n)}'">${escapeHtml(n)}</button>`).join('');
    }

    /* =========================================================================
       ۱۲. دیتابیس و پرونده اختصاصی رانندگان (Driver CRM — نسخه ۵.۷.۰)
       ========================================================================= */
    function getAllUniqueDriverNames() {
      const map = new Map();
      for (const d of state.drivers) {
        if (d && d.name) map.set(normalizeFaText(d.name), d.name.trim());
      }
      for (const r of state.records) {
        if (r && r.driver) {
          const k = normalizeFaText(r.driver);
          if (!map.has(k)) map.set(k, r.driver.trim());
        }
      }
      for (const d of state.manualDebts) {
        if (d && d.driver) {
          const k = normalizeFaText(d.driver);
          if (!map.has(k)) map.set(k, d.driver.trim());
        }
      }
      return Array.from(map.values());
    }

    function findRegisteredDriver(name) {
      const k = normalizeFaText(name);
      return state.drivers.find(d => normalizeFaText(d.name) === k) || null;
    }

    function translateCargoName(c, en) {
      if (isTr()) {
        const mapTr = { 'ساده': 'Standart', 'پرینت': 'Baskılı', 'رسمی': 'Markalı', 'دوزرده': 'Çift Sarılı', 'زرده طلایی': 'Altın Sarılı', 'بسته‌بندی': 'Paketli', 'بسته بندی': 'Paketli' };
        return mapTr[c] || c || 'Standart';
      }
      if (!en) return c || 'ساده';
      const map = { 'ساده': 'Standard', 'پرینت': 'Printed', 'رسمی': 'Branded', 'دوزرده': 'Double-Yolk', 'زرده طلایی': 'Golden Yolk', 'بسته‌بندی': 'Packaged', 'بسته بندی': 'Packaged' };
      return map[c] || c || 'Standard';
    }
    function formatCargoBreakdown(cargoMap, totalCartons = 0, en = isEn()) {
      const entries = Object.entries(cargoMap || {}).filter(([, v]) => (Number(v) || 0) > 0);
      const sum = totalCartons || entries.reduce((a, [, v]) => a + (Number(v) || 0), 0);
      if (!entries.length) {
        return sum > 0 ? (en ? `${fmtQty(sum)} cartons` : `${fmtQty(sum)} کارتن`) : '';
      }
      if (entries.length === 1) {
        const [k, v] = entries[0];
        const nm = translateCargoName(k, en);
        return en ? `${fmtQty(v)} cartons (${nm})` : `${fmtQty(v)} کارتن (${nm})`;
      }
      const parts = entries.map(([k, v]) => `${fmtQty(v)} ${translateCargoName(k, en)}`).join(en ? ', ' : '، ');
      return en ? `${fmtQty(sum)} cartons (${parts})` : `${fmtQty(sum)} کارتن (${parts})`;
    }
    function formatCargoTypesOnly(cargoMap, en = isEn()) {
      const entries = Object.entries(cargoMap || {}).filter(([, v]) => (Number(v) || 0) > 0);
      if (!entries.length) return '';
      if (entries.length === 1) return translateCargoName(entries[0][0], en);
      return entries.map(([k, v]) => `${translateCargoName(k, en)}: ${fmtQty(v)}`).join(en ? ' • ' : ' • ');
    }

    function calcDriverStats(driverName) {
      const k = normalizeFaText(driverName);
      const recs = state.records.filter(r => r && normalizeFaText(r.driver) === k);
      const pays = state.payments.filter(p => p && p.target === 'driver' && normalizeFaText(p.driver) === k);
      const mds = state.manualDebts.filter(d => d && d.target === 'driver' && normalizeFaText(d.driver) === k);

      let tripsIn = 0, tripsOut = 0, inCartons = 0, outCartons = 0, totalCartons = 0, totalKg = 0, freightUnpaid = 0, freightTotal = 0;
      let wasteCount = 0, wasteCartons = 0, wasteLoss = 0;
      let lastPlate = '';
      let lastPhone = '';
      const cargoMap = {};
      const sortedRecsByDate = recs.slice().sort((a, b) => normDateEn(b.date).localeCompare(normDateEn(a.date)) || String(b.time || '').localeCompare(String(a.time || '')));
      for (const sr of sortedRecsByDate) {
        if (!lastPlate && sr.plate) lastPlate = sr.plate;
        if (!lastPhone && sr.driverPhone) lastPhone = String(sr.driverPhone).trim();
        if (lastPlate && lastPhone) break;
      }
      for (const r of recs) {
        if (!lastPlate && r.plate) lastPlate = r.plate;
        if (!lastPhone && r.driverPhone) lastPhone = String(r.driverPhone).trim();
        const q = Number(r.qty) || 0;
        const cType = (r.cargo || 'ساده').trim() || 'ساده';
        if (r.op === 'in') {
          tripsIn++; inCartons += q; totalCartons += q; totalKg += calcRecordTotalKg(r);
          if (q > 0) cargoMap[cType] = (cargoMap[cType] || 0) + q;
        } else if (r.op === 'out') {
          tripsOut++; outCartons += q; totalCartons += q; totalKg += calcRecordTotalKg(r);
          if (q > 0) cargoMap[cType] = (cargoMap[cType] || 0) + q;
        } else if (r.op === 'transfer') {
          totalCartons += q; totalKg += calcRecordTotalKg(r);
          if (q > 0) cargoMap[cType] = (cargoMap[cType] || 0) + q;
        } else if (r.op === 'waste') {
          wasteCount++; wasteCartons += getRecordWasteEggs(r) / 180; wasteLoss += Number(r.wasteLoss) || 0;
        }
        if (r.op !== 'waste') {
          freightTotal += Number(r.freightCost) || 0;
          if (!r.freightPaid) freightUnpaid += Number(r.freightCost) || 0;
        }
      }
      const manualTotal = mds.reduce((a, b) => a + (Number(b.amount) || 0), 0);
      const paidTotal = pays.reduce((a, b) => a + (Number(b.amount) || 0), 0);
      const freightPaidDirect = Math.max(0, freightTotal - freightUnpaid);
      const totalPaidOverall = paidTotal + freightPaidDirect;
      const balance = (freightUnpaid + manualTotal) - paidTotal;
      const hasFinance = (freightTotal > 0 || manualTotal > 0 || paidTotal > 0);
      const settlementStatus = balance > 0 ? 'unpaid' : (hasFinance ? 'settled' : 'none');
      let lastPayDate = '';
      let lastPayJdn = 0;
      for (const p of pays) {
        const j = dateStrToJdn(p.date);
        if (j >= lastPayJdn) { lastPayJdn = j; lastPayDate = p.date || ''; }
      }
      for (const r of recs) {
        if (r.op !== 'waste' && r.freightPaid && (Number(r.freightCost) || 0) > 0) {
          const j = dateStrToJdn(r.date);
          if (j >= lastPayJdn) { lastPayJdn = j; lastPayDate = r.date || ''; }
        }
      }
      return { recs, pays, mds, tripsIn, tripsOut, totalTrips: tripsIn + tripsOut, inCartons, outCartons, totalCartons, totalKg, cargoMap, freightUnpaid, freightTotal, freightPaidDirect, manualTotal, paidTotal, totalPaidOverall, balance, hasFinance, settlementStatus, lastPayDate, lastPlate, lastPhone, wasteCount, wasteCartons, wasteLoss };
    }

    function getDriverPhone(driverName, explicitPhone = '') {
      const direct = String(explicitPhone || '').trim();
      if (direct) return direct;
      const nm = String(driverName || '').trim();
      if (!nm) return '';
      const reg = findRegisteredDriver(nm);
      if (reg && reg.phone && String(reg.phone).trim()) return String(reg.phone).trim();
      const k = normalizeFaText(nm);
      let found = '';
      let bestDate = '';
      for (const r of (state.records || [])) {
        if (!r || !r.driver || !r.driverPhone) continue;
        if (normalizeFaText(r.driver) === k) {
          const ph = String(r.driverPhone).trim();
          const d = normDateEn(r.date);
          if (ph && (!found || d >= bestDate)) {
            found = ph;
            bestDate = d;
          }
        }
      }
      return found;
    }

    function applyDriverObjToEntryForm(d) {
      if (!d) return;
      const nameEl = document.getElementById('f-driver');
      if (nameEl && d.name) { nameEl.value = d.name; syncAcClearBtn('f-driver'); }
      const phEl = document.getElementById('f-driver-phone');
      if (phEl && d.phone) phEl.value = toFaDigits(d.phone);
      if (d.plate) setIranPlate('f', d.plate);
      if (d.vehicleCat && VEHICLE_BRANDS[d.vehicleCat]) {
        state.form.vehicleBrand = normalizeVehicleBrand(d.vehicleBrand || state.form.vehicleBrand, d.vehicleCat);
        selectFormVehicleCat(d.vehicleCat, true);
      }
      if (d.name && Array.isArray(state.records)) {
        const dKey = normalizeFaText(d.name);
        const pastRecs = state.records.filter(r => r && normalizeFaText(r.driver || '') === dKey);
        const wEl = document.getElementById('f-weight');
        if (wEl && !parseNum(wEl.value)) {
          const lastW = pastRecs.find(r => parseNum(r.weight) > 0);
          if (lastW) {
            wEl.value = toFaDigits(String(lastW.weight));
            if (typeof updateLiveWeightBar === 'function') updateLiveWeightBar('form');
          }
        }
        const fEl = document.getElementById('f-freight-cost');
        if (state.form.op === 'in' && fEl && !parseNum(fEl.value)) {
          const lastF = pastRecs.find(r => r.op === 'in' && parseNum(r.freightCost) > 0);
          if (lastF) {
            fEl.value = fmtNum(lastF.freightCost);
          }
        }
      }
      syncEntryDriverCrmBtn();
    }

    function findLastFarmInboundRecord(farmVal) {
      if (!Array.isArray(state.records)) return null;
      const trimmed = (farmVal || '').trim();
      if (trimmed) {
        const fKey = normalizeFaText(trimmed);
        return state.records.find(r => r && r.op === 'in' && normalizeFaText(r.farm || '') === fKey) || null;
      }
      return state.records.find(r => r && r.op === 'in' && (r.farm || '').trim()) || null;
    }

    function refreshFarmRepeatHint() {
      const wrap = document.getElementById('f-farm-repeat-wrap');
      const btn = document.getElementById('f-farm-repeat-btn');
      if (!wrap || !btn) return;
      if (state.form?.op !== 'in') {
        wrap.classList.add('hidden');
        return;
      }
      const farmVal = (document.getElementById('f-farm')?.value || '').trim();
      const rec = findLastFarmInboundRecord(farmVal);
      if (!rec) {
        wrap.classList.add('hidden');
        return;
      }
      const meta = [rec.qty ? `${fmtQty(rec.qty)} ${t('کارتن', 'ctn', 'koli')}` : '', rec.cargo || ''].filter(Boolean).join(' • ');
      if (farmVal) {
        btn.textContent = `⚡ ${t('تکرار آخرین بار این مرغداری', 'Repeat Last Load from This Farm', 'Bu Çiftliğin Son Yükünü Tekrarla')}${meta ? ' (' + meta + ')' : ''}`;
      } else {
        btn.textContent = `⚡ ${t('تکرار آخرین بار:', 'Repeat Last Farm:', 'Son Çiftlik:')} ${rec.farm}${meta ? ' (' + meta + ')' : ''}`;
      }
      wrap.classList.remove('hidden');
    }

    function repeatLastFarmLoad() {
      const farmEl = document.getElementById('f-farm');
      const farmVal = (farmEl?.value || '').trim();
      const rec = findLastFarmInboundRecord(farmVal);
      if (!rec) {
        return showToast(t('سابقه باری برای این مرغداری یافت نشد', 'No previous load found for this farm', 'Bu çiftlik için önceki kayıt bulunamadı'));
      }
      if (farmEl && !farmVal && rec.farm) {
        farmEl.value = rec.farm;
      }
      const qtyEl = document.getElementById('f-qty');
      if (qtyEl && Number(rec.qty) > 0) {
        qtyEl.value = toFaDigits(String(rec.qty));
        qtyEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const wEl = document.getElementById('f-weight');
      if (wEl && parseNum(rec.weight) > 0) {
        wEl.value = toFaDigits(String(rec.weight));
        wEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const cargoEl = document.getElementById('f-cargo');
      if (cargoEl && rec.cargo) {
        cargoEl.value = rec.cargo;
        cargoEl.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof syncCustomSelectTrigger === 'function') syncCustomSelectTrigger(cargoEl);
      }
      const sellerEl = document.getElementById('f-seller');
      if (sellerEl && rec.seller) {
        sellerEl.value = rec.seller;
      }
      const priceEl = document.getElementById('f-unit-price');
      if (priceEl && Number(rec.unitPrice) > 0) {
        priceEl.value = fmtNum(rec.unitPrice);
        priceEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (typeof updateLiveWeightBar === 'function') updateLiveWeightBar('form');
      refreshFarmRepeatHint();
      showToast(t(
        `⚡ اطلاعات آخرین بار «${rec.farm || farmVal}» جایگذاری شد`,
        `⚡ Loaded last delivery template from "${rec.farm || farmVal}"`,
        `⚡ "${rec.farm || farmVal}" son yük şablonu dolduruldu`
      ));
    }

    function autoFillFarmDefaults() {
      refreshFarmRepeatHint();
      const farmVal = (document.getElementById('f-farm')?.value || '').trim();
      if (!farmVal || !Array.isArray(state.records)) return;
      const fKey = normalizeFaText(farmVal);
      const wEl = document.getElementById('f-weight');
      if (wEl && !parseNum(wEl.value)) {
        const lastFarmRec = state.records.find(r => r && normalizeFaText(r.farm || '') === fKey && parseNum(r.weight) > 0);
        if (lastFarmRec) {
          wEl.value = toFaDigits(String(lastFarmRec.weight));
          if (typeof updateLiveWeightBar === 'function') updateLiveWeightBar('form');
        }
      }
    }

    function syncEntryDriverCrmBtn() {
      const btn = document.getElementById('f-driver-crm-btn');
      const nameVal = (document.getElementById('f-driver')?.value || '').trim();
      if (!btn) return;
      const existing = nameVal ? findRegisteredDriver(nameVal) : null;
      if (existing) {
        btn.textContent = isEn() ? 'Edit Info' : (isTr() ? 'Düzenle' : 'ویرایش راننده');
        btn.className = 'btn btn-xs btn-primary field-head-btn';
      } else {
        btn.textContent = isEn() ? '+ Save' : (isTr() ? '+ Kaydet' : '+ ثابت');
        btn.className = 'btn btn-xs btn-secondary field-head-btn';
      }
    }

    function autoFillDriverOnExactMatch() {
      const nameVal = (document.getElementById('f-driver')?.value || '').trim();
      syncEntryDriverCrmBtn();
      if (!nameVal) return;
      const key = normalizeFaText(nameVal);
      const found = (state.acIndex?.drivers || []).find(x => normalizeFaText(x.value) === key);
      if (found) {
        applyDriverObjToEntryForm({
          name: found.value,
          phone: found.phone,
          plate: found.plate,
          vehicleCat: found.vehicleCat,
          vehicleBrand: found.vehicleBrand
        });
      }
    }

    function openDriverFormFromEntry() {
      const nameVal = (document.getElementById('f-driver')?.value || '').trim();
      const existing = nameVal ? findRegisteredDriver(nameVal) : null;
      if (existing) {
        openDriverFormModal(existing.id);
        return;
      }
      openDriverFormModal('', nameVal, {
        phone: document.getElementById('f-driver-phone')?.value || '',
        plate: getIranPlate('f'),
        vehicleCat: state.form.vehicleCat || 'van',
        vehicleBrand: state.form.vehicleBrand || 'NISSAN'
      });
    }

    function openDriverFormModal(editId = '', preName = '', prefill = null) {
      state.drvForm = {
        id: editId || '',
        vehicleCat: (prefill && prefill.vehicleCat) || 'van',
        vehicleBrand: normalizeVehicleBrand((prefill && prefill.vehicleBrand) || 'NISSAN', (prefill && prefill.vehicleCat) || 'van')
      };
      document.getElementById('drv-form-title').innerHTML = `<svg class="ic"><use href="#ic-user"/></svg> ${editId ? 'ویرایش راننده' : 'راننده جدید'}`;
      if (editId) {
        const d = state.drivers.find(x => x.id === editId);
        if (d) {
          state.drvForm.vehicleCat = d.vehicleCat || 'van';
          state.drvForm.vehicleBrand = normalizeVehicleBrand(d.vehicleBrand, state.drvForm.vehicleCat);
          document.getElementById('df-name').value = d.name || '';
          document.getElementById('df-phone').value = toFaDigits(d.phone || '');
          setIranPlate('df', d.plate || '');
          document.getElementById('df-bank-name').value = d.bankName || '';
          document.getElementById('df-bank-holder').value = d.bankHolder || '';
          document.getElementById('df-bank-card').value = d.bankCard ? formatCardGrouped(d.bankCard) : '';
          document.getElementById('df-bank-acc').value = d.bankAccount || '';
          document.getElementById('df-bank-iban').value = d.bankIban || '';
          document.getElementById('df-notes').value = d.notes || '';
        }
      } else {
        document.getElementById('df-name').value = preName || '';
        document.getElementById('df-phone').value = (prefill && prefill.phone) ? toFaDigits(prefill.phone) : '';
        if (prefill && prefill.plate) setIranPlate('df', prefill.plate);
        else clearIranPlate('df');
        document.getElementById('df-bank-name').value = '';
        document.getElementById('df-bank-holder').value = '';
        document.getElementById('df-bank-card').value = '';
        document.getElementById('df-bank-acc').value = '';
        document.getElementById('df-bank-iban').value = '';
        document.getElementById('df-notes').value = '';
      }
      applyRegionalFieldLabels();
      syncPlateModeUI();
      renderDriverFormVehicleGrids();
      document.getElementById('driver-form-modal').classList.remove('hidden');
    }
    function renderDriverFormVehicleGrids() {
      document.getElementById('df-vcat-grid').innerHTML = VEHICLE_CATS.map(v => `
        <button type="button" class="choice-btn ${state.drvForm.vehicleCat === v.id ? 'active' : ''}" onclick="state.drvForm.vehicleCat='${v.id}';state.drvForm.vehicleBrand=VEHICLE_BRANDS['${v.id}'][0];renderDriverFormVehicleGrids()">${v.label}</button>`).join('');
      document.getElementById('df-vbrand-grid').innerHTML = (VEHICLE_BRANDS[state.drvForm.vehicleCat] || []).map(b => `
        <button type="button" class="choice-btn ltr ${state.drvForm.vehicleBrand === b ? 'active' : ''}" onclick="state.drvForm.vehicleBrand='${b}';renderDriverFormVehicleGrids()">${b}</button>`).join('');
    }
    async function saveDriverCRM(ev) {
      ev.preventDefault();
      const name = document.getElementById('df-name').value.trim();
      if (!name) return showToast('نام راننده الزامی است');
      const id = state.drvForm.id || ('drv_' + Date.now());
      const rawIban = getAppLang() === 'fa' ? normalizeIbanClean(document.getElementById('df-bank-iban')?.value || '') : toEnDigits(document.getElementById('df-bank-iban')?.value.trim() || '').replace(/\s+/g, '').toUpperCase();
      const obj = {
        id, name,
        phone: toEnDigits(document.getElementById('df-phone').value.trim()),
        plate: getIranPlate('df'),
        vehicleCat: state.drvForm.vehicleCat,
        vehicleBrand: state.drvForm.vehicleBrand,
        bankName: (document.getElementById('df-bank-name')?.value || '').trim(),
        bankHolder: (document.getElementById('df-bank-holder')?.value || '').trim(),
        bankCard: (document.getElementById('df-bank-card')?.value || '').trim(),
        bankAccount: toEnDigits(document.getElementById('df-bank-acc')?.value || '').trim(),
        bankIban: rawIban,
        notes: document.getElementById('df-notes').value.trim()
      };
      const idx = state.drivers.findIndex(x => x.id === id);
      if (idx >= 0) state.drivers[idx] = obj; else state.drivers.unshift(obj);
      bumpChangeCounter();
      await SafeDB.setKV('drivers', state.drivers);
      buildAutocompleteIndex();
      closeModal('driver-form-modal');
      renderDriversTab();
      const entryPane = document.getElementById('tab-entry');
      const curEntryDrv = (document.getElementById('f-driver')?.value || '').trim();
      if ((entryPane && entryPane.classList.contains('active')) || (curEntryDrv && normalizeFaText(curEntryDrv) === normalizeFaText(obj.name))) {
        applyDriverObjToEntryForm(obj);
      }
      const dpModal = document.getElementById('driver-profile-modal');
      if (dpModal && !dpModal.classList.contains('hidden')) {
        openDriverProfileModal(obj.name);
      }
      showToast('اطلاعات راننده ذخیره شد');
    }
    async function deleteDriverCRM(id) {
      state.drivers = state.drivers.filter(x => x.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('drivers', state.drivers);
      buildAutocompleteIndex();
      closeModal('driver-profile-modal');
      renderDriversTab();
      showToast('راننده از دیتابیس حذف شد');
    }

    function setDriverPayFilter(mode) {
      state.driverPayFilter = mode || 'all';
      renderDriversTab();
    }

    function getFilteredDriversList() {
      const q = normalizeFaText(document.getElementById('drv-search')?.value || '');
      const names = getAllUniqueDriverNames();
      const allItems = names.map(name => {
        const reg = findRegisteredDriver(name);
        const st = calcDriverStats(name);
        return { name, reg, st };
      }).filter(item => {
        if (!q) return true;
        const recHay = (item.st.recs || []).map(r => `${r.farm||''} ${r.buyer||''} ${r.freightCost||''} ${r.date||''}`).join(' '); const hay = normalizeFaText(`${item.name} ${item.reg?.phone || ''} ${item.reg?.plate || item.st.lastPlate || ''} ${item.st.balance||''} ${recHay}`);
        return hay.includes(q);
      });

      const unpaidList = allItems.filter(x => x.st.settlementStatus === 'unpaid')
        .sort((a, b) => (b.st.balance - a.st.balance) || (b.st.totalTrips - a.st.totalTrips));
      const settledList = allItems.filter(x => x.st.settlementStatus === 'settled')
        .sort((a, b) => (dateStrToJdn(b.st.lastPayDate) - dateStrToJdn(a.st.lastPayDate)) || (b.st.totalPaidOverall - a.st.totalPaidOverall));
      const allSorted = [...allItems].sort((a, b) => (b.st.balance - a.st.balance) || (b.st.totalTrips - a.st.totalTrips));
      return { allSorted, unpaidList, settledList };
    }

    async function shareQuickEntityCard(kind, idOrName) {
      const en = isEn();
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      let title = 'CoopStock';
      let lines = [];
      let photoKey = '';

      if (kind === 'payment') {
        const p = (state.payments || []).find(x => x && x.id === idOrName);
        if (!p) return showToast('واریزی یافت نشد');
        photoKey = p.photoKey || '';
        const drvPhP = p.target === 'driver' ? getDriverPhone(p.driver) : '';
        const who = p.target === 'driver' ? ((en ? 'Driver: ' : 'راننده: ') + (p.driver || '') + (drvPhP ? ` (${en ? 'Tel: ' + drvPhP : 'تماس: ' + toFaDigits(drvPhP)})` : '')) : getWorkerDisplayNameById(p.workerId);
        title = en ? 'Payment Receipt' : 'رسید واریزی';
        lines = [
          `💳 ${title} — ${bp.name || 'CoopStock'}`,
          `${en ? 'Warehouse' : 'انبار'}: ${wh.name}`,
          `${en ? 'Recipient' : 'بابت'}: ${who}`,
          `${en ? 'Amount' : 'مبلغ'}: ${en ? '$' + fmtNum(p.amount) : fmtNum(p.amount) + ' تومان'}`,
          `${en ? 'Method' : 'روش'}: ${p.method || ''}`,
          `${en ? 'Date' : 'تاریخ'}: ${formatDateForUI(p.date)}${p.time ? ' • ' + toFaDigits(p.time) : ''}`
        ];
        if (p.notes) lines.push(`${en ? 'Notes' : 'توضیحات'}: ${toFaDigits(p.notes)}`);
      } else if (kind === 'manualDebt') {
        const d = (state.manualDebts || []).find(x => x && x.id === idOrName);
        if (!d) return showToast('بدهی دستی یافت نشد');
        const isDed = isDeductionCategory(d.category);
        const drvPhD = d.target === 'driver' ? getDriverPhone(d.driver) : '';
        const who = d.target === 'driver' ? ((en ? 'Driver: ' : 'راننده: ') + (d.driver || '') + (drvPhD ? ` (${en ? 'Tel: ' + drvPhD : 'تماس: ' + toFaDigits(drvPhD)})` : '')) : getWorkerDisplayNameById(d.workerId);
        title = en ? 'Manual Ledger Entry' : 'سند بدهی دستی / مانده';
        lines = [
          `🧾 ${title} — ${bp.name || 'CoopStock'}`,
          `${en ? 'Warehouse' : 'انبار'}: ${wh.name}`,
          `${en ? 'Account' : 'طرف حساب'}: ${who}`,
          `${en ? 'Category' : 'بابت'}: ${d.category || ''}`,
          `${en ? 'Amount' : 'مبلغ'}: ${isDed ? '− ' : '+ '}${en ? '$' + fmtNum(d.amount) : fmtNum(d.amount) + ' تومان'}`,
          `${en ? 'Date' : 'تاریخ'}: ${formatDateForUI(d.date)}${d.time ? ' • ' + toFaDigits(d.time) : ''}`
        ];
        if (d.notes) lines.push(`${en ? 'Notes' : 'توضیحات'}: ${toFaDigits(d.notes)}`);
      } else if (kind === 'cheque') {
        const c = (state.cheques || []).find(x => x && x.id === idOrName);
        if (!c) return showToast('چک یافت نشد');
        title = en ? 'Check / Due Date' : 'مشخصات چک / سررسید';
        lines = [
          `🗓️ ${title} — ${bp.name || 'CoopStock'}`,
          `${en ? 'Type' : 'نوع'}: ${c.type === 'in' ? (en ? 'Receivable' : 'دریافتی') : (en ? 'Payable' : 'پرداختی')}`,
          `${en ? 'Party' : 'طرف حساب'}: ${c.party || ''}`,
          `${en ? 'Amount' : 'مبلغ'}: ${en ? '$' + fmtNum(c.amount) : fmtNum(c.amount) + ' تومان'}`,
          `${en ? 'Due Date' : 'سررسید'}: ${formatDateForUI(c.dueDate)}`,
          `${en ? 'Status' : 'وضعیت'}: ${c.cleared ? (en ? 'Cleared' : 'پاس شده') : (en ? 'Pending' : 'در جریان')}`
        ];
        if (c.sayyad) lines.push(`${en ? 'Ref #' : 'شناسه صیادی'}: ${toFaDigits(c.sayyad)}`);
        if (c.notes) lines.push(`${en ? 'Notes' : 'توضیحات'}: ${toFaDigits(c.notes)}`);
      } else if (kind === 'farm') {
        const targetK = normalizeFaText(idOrName);
        let inQty = 0, inKg = 0, trips = 0, wasteQty = 0, wasteLoss = 0, fName = idOrName;
        for (const r of getScopedRecords()) {
          if (!r || !r.farm || normalizeFaText(r.farm) !== targetK) continue;
          fName = r.farm.trim();
          if (r.op === 'in') { trips++; inQty += Number(r.qty) || 0; inKg += calcRecordTotalKg(r); }
          else if (r.op === 'waste') { wasteQty += getRecordWasteEggs(r) / 180; wasteLoss += Number(r.wasteLoss) || 0; }
        }
        const rate = inQty > 0 ? (wasteQty / inQty) * 100 : 0;
        title = en ? `Farm Report: ${fName}` : `گزارش کیفیت مرغداری: ${fName}`;
        lines = [
          `🐔 ${title}`,
          `${en ? 'Warehouse' : 'انبار'}: ${wh.name}`,
          `${en ? 'Inbound' : 'ورود کل'}: ${fmtQty(inQty)} ${en ? 'cartons' : 'کارتن'} (${fmtNum(trips)} ${en ? 'trips' : 'سرویس'})`,
          ...(inKg > 0 ? [`${en ? 'Total Weight' : 'وزن کل'}: ${fmtQty(inKg)} ${en ? 'kg' : 'کیلوگرم'}`] : []),
          `${en ? 'Waste' : 'ضایعات'}: ${fmtQty(wasteQty)} ${en ? 'cartons' : 'کارتن'} (${fmtNum(rate, 2)}٪)`,
          ...(wasteLoss > 0 ? [`${en ? 'Waste Loss' : 'خسارت مالی'}: ${en ? '$' + fmtNum(wasteLoss) : fmtNum(wasteLoss) + ' تومان'}`] : [])
        ];
      }

      const txt = lines.join('\n');
      try {
        if (photoKey && state.photos[photoKey] && navigator.share) {
          const blob = dataUrlToBlob(state.photos[photoKey]);
          if (blob) {
            const file = new File([blob], buildExportFileName('Receipt-Photo', 'jpg'), { type: blob.type || 'image/jpeg' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title, text: txt });
              return;
            }
          }
        }
        if (navigator.share) {
          await navigator.share({ title, text: txt });
          return;
        }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      copyTextToClipboard(txt, en ? 'Copied to clipboard' : 'متن کپی شد؛ در پیام‌رسان ارسال کنید');
    }

    function renderDriversTab() {
      try {
        const { allSorted, unpaidList, settledList } = getFilteredDriversList();
        const mode = state.driverPayFilter || 'all';

        const bAll = document.getElementById('drvf-all');
        const bUnp = document.getElementById('drvf-unpaid');
        const bSet = document.getElementById('drvf-settled');
        if (bAll) {
          bAll.className = 'btn btn-xs ' + (mode === 'all' ? 'btn-primary' : 'btn-secondary');
          bAll.textContent = isEn() ? `All (${allSorted.length})` : `همه (${fmtNum(allSorted.length)})`;
        }
        if (bUnp) {
          bUnp.className = 'btn btn-xs ' + (mode === 'unpaid' ? 'btn-out' : 'btn-secondary');
          bUnp.textContent = isEn() ? `Unpaid (${unpaidList.length})` : `تسویه‌نشده (${fmtNum(unpaidList.length)})`;
        }
        if (bSet) {
          bSet.className = 'btn btn-xs ' + (mode === 'settled' ? 'btn-in' : 'btn-secondary');
          bSet.textContent = isEn() ? `Settled (${settledList.length})` : `تسویه‌شده (${fmtNum(settledList.length)})`;
        }

        const items = mode === 'unpaid' ? unpaidList : (mode === 'settled' ? settledList : allSorted);

        const sumEl = document.getElementById('drivers-smart-summary');
        if (sumEl) {
          const totalUnpaidSum = unpaidList.reduce((a, x) => a + x.st.balance, 0);
          const totalSettledSum = settledList.reduce((a, x) => a + x.st.totalPaidOverall, 0);
          if (allSorted.length > 0) {
            if (mode === 'unpaid') {
              sumEl.innerHTML = isEn()
                ? `<span>Unpaid Drivers: <strong class="mono">${unpaidList.length}</strong></span><span class="mono" style="color:var(--out);">Total Due: <strong>$${fmtNum(totalUnpaidSum)}</strong></span>`
                : `<span>رانندگان تسویه‌نشده: <strong class="mono">${fmtNum(unpaidList.length)}</strong> نفر</span><span class="mono" style="color:var(--out);">جمع کل مانده: <strong>${fmtNum(totalUnpaidSum)} تومان</strong></span>`;
            } else if (mode === 'settled') {
              sumEl.innerHTML = isEn()
                ? `<span>Settled Drivers: <strong class="mono">${settledList.length}</strong></span><span class="mono" style="color:var(--in);">Total Paid: <strong>$${fmtNum(totalSettledSum)}</strong></span>`
                : `<span>رانندگان تسویه‌شده: <strong class="mono">${fmtNum(settledList.length)}</strong> نفر</span><span class="mono" style="color:var(--in);">جمع تسویه‌شده: <strong>${fmtNum(totalSettledSum)} تومان</strong></span>`;
            } else {
              sumEl.innerHTML = isEn()
                ? `<span>Unpaid: <strong class="mono" style="color:var(--out);">${unpaidList.length}</strong> ($${fmtNum(totalUnpaidSum)})</span><span>Settled: <strong class="mono" style="color:var(--in);">${settledList.length}</strong></span>`
                : `<span>تسویه‌نشده: <strong class="mono" style="color:var(--out);">${fmtNum(unpaidList.length)} نفر</strong> (${fmtNum(totalUnpaidSum)} ت)</span><span>تسویه‌شده: <strong class="mono" style="color:var(--in);">${fmtNum(settledList.length)} نفر</strong></span>`;
            }
            sumEl.classList.remove('hidden');
          } else {
            sumEl.classList.add('hidden');
          }
        }

        const box = document.getElementById('drivers-crm-list');
        if (!items.length) {
          const emptyMsg = mode === 'unpaid'
            ? (isEn() ? 'No unpaid drivers found.' : 'هیچ راننده تسویه‌نشده‌ای وجود ندارد.')
            : mode === 'settled'
              ? (isEn() ? 'No settled drivers with freight activity yet.' : 'هنوز راننده تسویه‌شده‌ای با گردش مالی ثبت نشده است.')
              : (isEn() ? 'No drivers yet. Tap "Add Saved Driver".' : 'هنوز راننده‌ای ثبت نشده است. از دکمه «راننده جدید» استفاده کنید.');
          box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:16px;">${emptyMsg}</div>`;
          return;
        }
        box.innerHTML = items.map(({ name, reg, st }) => {
          const plate = reg?.plate || st.lastPlate || 'ثبت نشده';
          const vLabel = reg ? formatVehicleDisplay(reg) : '';
          const cardCls = st.balance > 0 ? 'tx-out' : 'tx-in';
          const headBadge = st.balance > 0
            ? `<span class="badge badge-out mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${isEn() ? '$' + fmtNum(st.balance) : fmtNum(st.balance) + ' ت'}</span>`
            : `<span class="badge badge-ok" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${isEn() ? 'Settled' : 'تسویه'}</span>`;
          return `
          <div class="tx-card tx-acc ${cardCls}">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <strong class="truncate" style="font-size:0.8125rem;">${escapeHtml(name)}</strong>
                ${headBadge}
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openPartyStatementPNG('driver','${escapeJsStr(name)}')" title="ارسال صورت‌حساب راننده" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openDriverProfileModal('${escapeJsStr(name)}')" title="مشاهده پرونده کامل" aria-label="مشاهده">
                  <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('تعداد سرویس', 'Trips', 'Sefer Sayısı')}</span>
                  <span class="tx-info-val mono">${fmtNum(st.totalTrips)} (${t('ورود', 'In', 'Giriş')} ${fmtNum(st.tripsIn)} / ${t('خروج', 'Out', 'Çıkış')} ${fmtNum(st.tripsOut)})</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('شماره پلاک', 'License Plate', 'Plaka')}</span>
                  <span class="tx-info-val ltr mono" dir="ltr">${escapeHtml(plate === 'ثبت نشده' ? plate : formatPlateDisplay(plate))}</span>
                </div>
                ${st.totalCartons > 0 ? `<div class="tx-info-cell ${st.totalKg > 0 ? '' : 'full'}">
                  <span class="tx-info-lbl">${t('بار حمل‌شده (نوع تخم‌مرغ)', 'Cargo & Egg Type', 'Taşınan Yük')}</span>
                  <span class="tx-info-val mono" style="color:var(--accent);">${escapeHtml(formatCargoBreakdown(st.cargoMap, st.totalCartons))}</span>
                </div>` : ''}
                ${st.totalKg > 0 ? `<div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('وزن کل بار', 'Total Weight', 'Toplam Ağırlık')}</span>
                  <span class="tx-info-val mono">${fmtQty(st.totalKg)} ${t('کیلو', 'kg', 'kg')} (${fmtNum(st.totalKg/1000, 2)} ${t('تن', 't', 't')})</span>
                </div>` : ''}
                ${vLabel ? `<div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('خودرو', 'Vehicle', 'Araç')}</span>
                  <span class="tx-info-val">${escapeHtml(vLabel)}</span>
                </div>` : ''}
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('وضعیت ثبت', 'Profile', 'Kayıt')}</span>
                  <span class="tx-info-val">${reg ? t('راننده ثابت', 'Saved Driver', 'Sabit Şoför') : t('از سوابق', 'From History', 'Geçmişten')}${reg?.bankName ? ' • ' + escapeHtml(reg.bankName) : ''}</span>
                </div>
                ${st.settlementStatus === 'settled' && st.lastPayDate ? `<div class="tx-info-cell full">
                  <span class="tx-info-lbl">${t('آخرین تسویه', 'Last Settled', 'Son Ödeme')}</span>
                  <span class="tx-info-val ltr mono">${formatDateForUI(st.lastPayDate)}</span>
                </div>` : ''}
              </div>
              <div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مانده طلب واقعی', 'Balance Due', 'Kalan Bakiye')}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="mono">${fmtBalanceText(st.balance)}</strong>
                    <span class="badge ${st.balance > 0 ? 'badge-debt' : 'badge-ok'}" style="font-size:0.625rem;">${st.balance > 0 ? t('تسویه‌نشده', 'Unpaid', 'Ödenmedi') : t('تسویه', 'Settled', 'Ödendi')}</span>
                  </div>
                </div>
              </div>
              <div class="tx-actions-bar">
                <button type="button" class="btn btn-xs btn-primary" onclick="openDriverPayoutModal('${escapeJsStr(name)}')"><svg class="ic ic-sm"><use href="#ic-wallet"/></svg> ${t('حواله حسابدار', 'Send to Accountant', 'Muhasebeye Gönder')}</button>
                ${st.balance > 0 ? `<button type="button" class="btn btn-xs btn-in" onclick="quickSettleDriver('${escapeJsStr(name)}')">✓ ${t('تسویه کامل', 'Full Settle', 'Tam Öde')}</button>` : ''}
                <button type="button" class="btn btn-xs btn-secondary" onclick="openDriverProfileModal('${escapeJsStr(name)}')">پرونده کامل</button>
                <button type="button" class="btn btn-xs btn-in" onclick="openPartyStatementPNG('driver','${escapeJsStr(name)}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openPaymentModal('','${escapeJsStr(name)}')">ثبت واریزی</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openManualDebtModal('','${escapeJsStr(name)}')">بدهی دستی</button>
                ${reg?.phone ? `<a class="btn btn-xs btn-secondary" href="tel:${escapeHtml(toEnDigits(reg.phone))}"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس</a>` : ''}
              </div>
            </div>
          </div>`;
        }).join('');
      } catch (e) { console.error(e); }
    }

    /* =========================================================================
       گزارش تفکیک‌شده رانندگان تسویه‌شده و تسویه‌نشده (PNG Ultra-HD + متن — نسخه ۸.۱۰.۱۰)
       ========================================================================= */
    function openDriversSettlementReportModal(modeOverride) {
      const cur = modeOverride || (state.driverPayFilter === 'settled' ? 'settled' : (state.driverPayFilter === 'unpaid' ? 'unpaid' : 'unpaid'));
      state.driversRep.mode = cur;
      document.getElementById('drivers-report-modal').classList.remove('hidden');
      renderDriversSettlementReport();
    }

    function setDriversReportMode(mode) {
      state.driversRep.mode = mode || 'unpaid';
      renderDriversSettlementReport();
    }

    async function renderDriversSettlementReport() {
      const seq = ++state.driversRep.renderSeq;
      const mode = state.driversRep.mode || 'unpaid';
      const en = isEn();

      ['unpaid', 'settled', 'all'].forEach(m => {
        const b = document.getElementById('drvr-m-' + m);
        if (!b) return;
        const activeCls = m === 'unpaid' ? 'btn-out' : (m === 'settled' ? 'btn-in' : 'btn-primary');
        b.className = 'btn btn-xs ' + (mode === m ? activeCls : 'btn-secondary');
      });

      const { unpaidList, settledList } = getFilteredDriversList();
      const totalUnpaidSum = unpaidList.reduce((a, x) => a + x.st.balance, 0);
      const totalSettledSum = settledList.reduce((a, x) => a + x.st.totalPaidOverall, 0);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const activeDrvItems = [
        ...(mode === 'unpaid' || mode === 'all' ? unpaidList : []),
        ...(mode === 'settled' || mode === 'all' ? settledList : [])
      ];
      const allDrvRecs = activeDrvItems.flatMap(x => x.st.recs || []);
      const spanTxt = allDrvRecs.length
        ? `${en ? 'Activity Period:' : 'بازه بارها:'} ${formatActivityDateSpan(allDrvRecs)}`
        : (en ? 'No loads recorded' : 'بدون بار ثبت‌شده');

      // نوار خلاصه KPI بالای مودال
      const kpiEl = document.getElementById('drvr-kpi-bar');
      if (kpiEl) {
        if (mode === 'unpaid') {
          kpiEl.innerHTML = `
            <div class="kpi-card"><span class="kpi-label">${en ? 'Unpaid Drivers' : 'تعداد رانندگان تسویه‌نشده'}</span><span class="kpi-val mono" style="color:var(--out);">${fmtNum(unpaidList.length)}</span></div>
            <div class="kpi-card"><span class="kpi-label">${en ? 'Total Balance Due' : 'جمع کل مانده طلب'}</span><span class="kpi-val mono" style="font-size:0.9062rem;color:var(--out);">${en ? '$' + fmtNum(totalUnpaidSum) : fmtNum(totalUnpaidSum) + ' ت'}</span></div>`;
        } else if (mode === 'settled') {
          kpiEl.innerHTML = `
            <div class="kpi-card"><span class="kpi-label">${en ? 'Settled Drivers' : 'تعداد رانندگان تسویه‌شده'}</span><span class="kpi-val mono" style="color:var(--in);">${fmtNum(settledList.length)}</span></div>
            <div class="kpi-card"><span class="kpi-label">${en ? 'Total Settled Amount' : 'جمع کل مبالغ تسویه‌شده'}</span><span class="kpi-val mono" style="font-size:0.9062rem;color:var(--in);">${en ? '$' + fmtNum(totalSettledSum) : fmtNum(totalSettledSum) + ' ت'}</span></div>`;
        } else {
          kpiEl.innerHTML = `
            <div class="kpi-card"><span class="kpi-label">${en ? 'Unpaid' : 'تسویه‌نشده'} (${fmtNum(unpaidList.length)})</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--out);">${en ? '$' + fmtNum(totalUnpaidSum) : fmtNum(totalUnpaidSum) + ' ت'}</span></div>
            <div class="kpi-card"><span class="kpi-label">${en ? 'Settled' : 'تسویه‌شده'} (${fmtNum(settledList.length)})</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--in);">${en ? '$' + fmtNum(totalSettledSum) : fmtNum(totalSettledSum) + ' ت'}</span></div>`;
        }
      }

      // ساخت متن رسمی گزارش قابل ارسال
      const titleFa = mode === 'unpaid' ? 'گزارش رانندگان تسویه‌نشده (طلبکار)' : mode === 'settled' ? 'گزارش رانندگان تسویه‌شده' : 'گزارش کامل وضعیت تسویه رانندگان (تفکیک‌شده)';
      const titleEn = mode === 'unpaid' ? 'Unpaid Drivers Balance Report' : mode === 'settled' ? 'Settled Drivers Report' : 'Drivers Settlement Summary (Split)';
      const lines = [
        `📋 ${en ? titleEn : titleFa}`,
        `🏢 ${bp.name || 'CoopStock'}${wh ? ' — ' + wh.name : ''}`,
        `📅 ${spanTxt}`,
        '────────────────────'
      ];
      if (mode === 'unpaid' || mode === 'all') {
        lines.push(en ? `🔴 UNPAID DRIVERS (${unpaidList.length}) — Total: $${fmtNum(totalUnpaidSum)}` : `🔴 رانندگان تسویه‌نشده (${fmtNum(unpaidList.length)} نفر) — جمع مانده: ${fmtNum(totalUnpaidSum)} تومان`);
        if (unpaidList.length) {
          unpaidList.forEach((it, idx) => {
            const ph = getDriverPhone(it.name);
            const pl = it.reg?.plate || it.st.lastPlate || '';
            const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, en);
            const dSpan = it.st.recs?.length ? formatActivityDateSpan(it.st.recs) : '';
            lines.push(en
              ? `${idx + 1}. ${it.name}${dSpan ? ' | Date: ' + dSpan : ''}${ph ? ' | Tel: ' + ph : ''}${pl ? ' [' + formatPlateDisplay(pl, true) + ']' : ''}${cInfo ? ' | ' + cInfo : ''} | Trips: ${it.st.totalTrips} | Due: $${fmtNum(it.st.balance)}`
              : `${fmtNum(idx + 1)}. ${it.name}${dSpan ? ' | تاریخ بار: ' + dSpan : ''}${ph ? ' | تماس: ' + toFaDigits(ph) : ''}${pl ? ' (' + formatPlateDisplay(pl) + ')' : ''}${cInfo ? ' | ' + cInfo : ''} | ${fmtNum(it.st.totalTrips)} سرویس | مانده: ${fmtNum(it.st.balance)} تومان`);
          });
        } else {
          lines.push(en ? '• No unpaid drivers.' : '• هیچ راننده تسویه‌نشده‌ای وجود ندارد.');
        }
      }
      if (mode === 'all') lines.push('────────────────────');
      if (mode === 'settled' || mode === 'all') {
        lines.push(en ? `🟢 SETTLED DRIVERS (${settledList.length}) — Total Paid: $${fmtNum(totalSettledSum)}` : `🟢 رانندگان تسویه‌شده (${fmtNum(settledList.length)} نفر) — جمع پرداختی: ${fmtNum(totalSettledSum)} تومان`);
        if (settledList.length) {
          settledList.forEach((it, idx) => {
            const ph = getDriverPhone(it.name);
            const dt = it.st.lastPayDate ? formatDateForUI(it.st.lastPayDate) : '';
            const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, en);
            lines.push(en
              ? `${idx + 1}. ${it.name}${ph ? ' | Tel: ' + ph : ''}${cInfo ? ' | ' + cInfo : ''} | Trips: ${it.st.totalTrips} | Paid: $${fmtNum(it.st.totalPaidOverall)}${dt ? ' (' + dt + ')' : ''}`
              : `${fmtNum(idx + 1)}. ${it.name}${ph ? ' | تماس: ' + toFaDigits(ph) : ''}${cInfo ? ' | ' + cInfo : ''} | ${fmtNum(it.st.totalTrips)} سرویس | تسویه: ${fmtNum(it.st.totalPaidOverall)} تومان${dt ? ' (' + dt + ')' : ''}`);
          });
        } else {
          lines.push(en ? '• No settled drivers recorded.' : '• راننده تسویه‌شده‌ای ثبت نشده است.');
        }
      }
      const txtEl = document.getElementById('drvr-text');
      if (txtEl) txtEl.value = lines.join('\n');
      state.driversRep.filename = buildExportFileName('Drivers-Report', 'png');

      // تولید تصویر Ultra-HD 3x HiDPI PNG
      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        surface2: cs.getPropertyValue('--surface-2').trim() || '#17233a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399',
        outCol: cs.getPropertyValue('--out').trim() || '#fb7185'
      };
      const fontBase = en ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2;
      const showUnpaid = (mode === 'unpaid' || mode === 'all');
      const showSettled = (mode === 'settled' || mode === 'all');
      const uCount = showUnpaid ? Math.max(1, unpaidList.length) : 0;
      const sCount = showSettled ? Math.max(1, settledList.length) : 0;
      const rowH = 88;
      let H = 36 + 136 + 22 + 96 + 24;
      if (showUnpaid) H += 48 + uCount * (rowH + 8) + 20;
      if (showSettled) H += 48 + sCount * (rowH + 8) + 20;
      H += 112;

      const avImg = await loadCanvasImage(bp.logo || '');
      if (seq !== state.driversRep.renderSeq) return;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = mode === 'unpaid' ? C.outCol : (mode === 'settled' ? C.inCol : C.accent);
      ctx.fillRect(0, 0, W, 9);

      const xPrimary = en ? pad + 126 : W - pad - 126;
      const alignPrimary = en ? 'left' : 'right';
      const alignOpposite = en ? 'right' : 'left';
      let y = 34;

      // هدر کارت
      drawRoundRect(ctx, pad, y, innerW, 136, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
      const logoX = en ? pad + 20 : W - pad - 110;
      if (avImg) drawCoverImage(ctx, avImg, logoX, y + 23, 90, 90, 18);
      else drawRoosterLogoCanvas(ctx, logoX + 5, y + 24, 0.72, C.accent);
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.text; ctx.font = `800 30px ${fontBase}`;
      ctx.fillText(en ? titleEn : titleFa, xPrimary, y + 52);
      ctx.fillStyle = C.muted; ctx.font = `700 19px ${fontBase}`;
      ctx.fillText(`${bp.name || 'CoopStock'}${wh ? ' • ' + wh.name : ''}  |  ${spanTxt}`, xPrimary, y + 95);
      y += 158;

      // دو کارت KPI خلاصه
      const boxW = (innerW - 18) / 2;
      const drawKpi = (x, title, val, col) => {
        drawRoundRect(ctx, x, y, boxW, 92, 18);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
        ctx.fillText(title, x + boxW / 2, y + 32);
        ctx.fillStyle = col; ctx.font = `800 28px ${fontBase}`;
        ctx.fillText(val, x + boxW / 2, y + 66);
      };
      if (mode === 'unpaid') {
        drawKpi(pad, en ? 'Unpaid Drivers' : 'رانندگان تسویه‌نشده', en ? `${unpaidList.length} Drivers` : `${fmtNum(unpaidList.length)} نفر`, C.outCol);
        drawKpi(pad + boxW + 18, en ? 'Total Balance Due' : 'جمع کل مانده طلب', en ? `$${fmtNum(totalUnpaidSum)}` : `${fmtNum(totalUnpaidSum)} تومان`, C.outCol);
      } else if (mode === 'settled') {
        drawKpi(pad, en ? 'Settled Drivers' : 'رانندگان تسویه‌شده', en ? `${settledList.length} Drivers` : `${fmtNum(settledList.length)} نفر`, C.inCol);
        drawKpi(pad + boxW + 18, en ? 'Total Paid' : 'جمع کل تسویه‌شده', en ? `$${fmtNum(totalSettledSum)}` : `${fmtNum(totalSettledSum)} تومان`, C.inCol);
      } else {
        drawKpi(pad, en ? `Unpaid (${unpaidList.length})` : `تسویه‌نشده (${fmtNum(unpaidList.length)} نفر)`, en ? `$${fmtNum(totalUnpaidSum)}` : `${fmtNum(totalUnpaidSum)} ت`, C.outCol);
        drawKpi(pad + boxW + 18, en ? `Settled (${settledList.length})` : `تسویه‌شده (${fmtNum(settledList.length)} نفر)`, en ? `$${fmtNum(totalSettledSum)}` : `${fmtNum(totalSettledSum)} ت`, C.inCol);
      }
      y += 116;

      const drawSection = (secTitle, list, isUnpaidSec) => {
        const col = isUnpaidSec ? C.outCol : C.inCol;
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = col; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(secTitle, en ? pad + 6 : W - pad - 6, y + 20);
        y += 42;
        if (!list.length) {
          drawRoundRect(ctx, pad, y, innerW, rowH, 14);
          ctx.fillStyle = C.surface; ctx.fill();
          ctx.strokeStyle = C.border; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
          ctx.fillText(isUnpaidSec ? (en ? 'No unpaid drivers' : 'هیچ راننده تسویه‌نشده‌ای وجود ندارد') : (en ? 'No settled drivers yet' : 'هنوز راننده تسویه‌شده‌ای ثبت نشده است'), W / 2, y + rowH / 2);
          y += rowH + 22;
          return;
        }
        list.forEach((it, idx) => {
          drawRoundRect(ctx, pad, y, innerW, rowH, 14);
          ctx.fillStyle = C.surface; ctx.fill();
          ctx.strokeStyle = C.border; ctx.lineWidth = 1.4; ctx.stroke();
          // نوار رنگی کنار کارت
          ctx.fillStyle = col;
          ctx.fillRect(en ? pad : W - pad - 7, y + 10, 7, rowH - 20);

          const nameX = en ? pad + 22 : W - pad - 22;
          const amtX = en ? W - pad - 20 : pad + 20;
          const ph = getDriverPhone(it.name);
          const pl = it.reg?.plate || it.st.lastPlate || '';
          const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, en) || (en ? 'No cargo qty' : 'بدون کارتن');
          const dSpan = it.st.recs?.length ? formatActivityDateSpan(it.st.recs) : '';
          const sub = isUnpaidSec
            ? (en ? `${dSpan ? dSpan + ' • ' : ''}Trips: ${it.st.totalTrips}${ph ? ' • Tel: ' + ph : ''}${pl ? ' • ' + formatPlateDisplay(pl, true) : ''}` : `${dSpan ? 'بار: ' + dSpan + ' • ' : ''}${fmtNum(it.st.totalTrips)} سرویس${ph ? ' • تماس: ' + toFaDigits(ph) : ''}${pl ? ' • پلاک: ' + formatPlateDisplay(pl) : ''}`)
            : (en ? `${dSpan ? dSpan + ' • ' : ''}Trips: ${it.st.totalTrips}${ph ? ' • Tel: ' + ph : ''}${it.st.lastPayDate ? ' • Paid: ' + formatDateForUI(it.st.lastPayDate) : ''}` : `${dSpan ? 'بار: ' + dSpan + ' • ' : ''}${fmtNum(it.st.totalTrips)} سرویس${ph ? ' • تماس: ' + toFaDigits(ph) : ''}${it.st.lastPayDate ? ' • آخرین تسویه: ' + formatDateForUI(it.st.lastPayDate) : ''}`);

          ctx.textAlign = alignPrimary;
          ctx.fillStyle = C.text; ctx.font = `800 20px ${fontBase}`;
          ctx.fillText(`${fmtNum(idx + 1)}. ${it.name}`, nameX, y + 24);
          ctx.fillStyle = C.accent; ctx.font = `700 16.5px ${fontBase}`;
          ctx.fillText(cInfo, nameX, y + 50);
          ctx.fillStyle = C.muted; ctx.font = `600 14.5px ${fontBase}`;
          ctx.fillText(sub, nameX, y + 73);

          ctx.textAlign = alignOpposite;
          ctx.fillStyle = col; ctx.font = `800 21px ${fontBase}`;
          const amtVal = isUnpaidSec
            ? (en ? `$${fmtNum(it.st.balance)}` : `${fmtNum(it.st.balance)} تومان`)
            : (en ? `Settled ($${fmtNum(it.st.totalPaidOverall)})` : `تسویه (${fmtNum(it.st.totalPaidOverall)} ت)`);
          ctx.fillText(amtVal, amtX, y + rowH / 2);
          y += rowH + 8;
        });
        y += 14;
      };

      if (showUnpaid) {
        drawSection(en ? `Unpaid Drivers (${unpaidList.length})` : `رانندگان تسویه‌نشده / طلبکار (${fmtNum(unpaidList.length)} نفر)`, unpaidList, true);
      }
      if (showSettled) {
        drawSection(en ? `Settled Drivers (${settledList.length})` : `رانندگان تسویه‌شده (${fmtNum(settledList.length)} نفر)`, settledList, false);
      }

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('گزارش وضعیت رانندگان', 'Drivers Status Report', 'Sürücü Durum Raporu'), bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 — ${bp.name || 'Smart Egg Warehouse'}`, W / 2, H - 24);
      }

      const dataUrl = canvas.toDataURL('image/png');
      state.driversRep.dataUrl = dataUrl;
      const imgEl = document.getElementById('drvr-preview-img');
      if (imgEl) imgEl.src = dataUrl;
      canvas.toBlob(b => { if (seq === state.driversRep.renderSeq) state.driversRep.blob = b; }, 'image/png');
    }

    async function shareDriversReport() {
      const text = document.getElementById('drvr-text')?.value || '';
      const blob = state.driversRep.blob || (state.driversRep.dataUrl ? dataUrlToBlob(state.driversRep.dataUrl) : null);
      try {
        if (blob && navigator.share) {
          const file = new File([blob], state.driversRep.filename, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: isEn() ? 'CoopStock Drivers Report' : 'گزارش تسویه رانندگان CoopStock', text, files: [file] });
            return;
          }
        }
        if (navigator.share) { await navigator.share({ title: isEn() ? 'CoopStock Drivers Report' : 'گزارش تسویه رانندگان CoopStock', text }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      downloadDriversReportPng();
      copyDriversReportText();
    }
    function downloadDriversReportPng() {
      if (!state.driversRep.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.driversRep.dataUrl;
      a.download = buildExportFileName('Drivers-Report', 'png');
      a.click();
      showToast('عکس گزارش رانندگان ذخیره شد');
    }
    function copyDriversReportText() {
      const text = document.getElementById('drvr-text')?.value || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('متن گزارش کپی شد')).catch(() => showToast('کپی انجام نشد'));
      } else {
        const ta = document.getElementById('drvr-text');
        if (ta) { ta.select(); document.execCommand('copy'); showToast('متن گزارش کپی شد'); }
      }
    }

    function openDriverProfileModal(driverName) {
      const reg = findRegisteredDriver(driverName);
      const st = calcDriverStats(driverName);
      document.getElementById('dp-title').innerHTML = `<svg class="ic"><use href="#ic-user"/></svg> پرونده ${escapeHtml(driverName)}`;
      const plate = reg?.plate || st.lastPlate || 'ثبت نشده';
      const vLabel = reg ? formatVehicleDisplay(reg) : 'نامشخص';

      document.getElementById('dp-content').innerHTML = `
        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;font-size:0.75rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span>پلاک: <strong class="ltr" dir="ltr">${escapeHtml(plate === 'ثبت نشده' ? plate : formatPlateDisplay(plate))}</strong></span>
            <span>ماشین: <strong>${vLabel}</strong></span>
          </div>
          ${(() => { const dpPh = getDriverPhone(driverName); return dpPh ? `<div style="display:flex;justify-content:space-between;align-items:center;">
            <span>موبایل: <strong class="ltr mono">${toFaDigits(dpPh)}</strong></span>
            <a href="tel:${escapeHtml(toEnDigits(dpPh))}" class="btn btn-xs btn-in"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس مستقیم</a>
          </div>` : ''; })()}
          ${(reg && (reg.bankName || reg.bankCard || reg.bankAccount || reg.bankIban)) ? `<div style="background:var(--input-bg);border:1px solid var(--border);border-radius:10px;padding:7px 9px;display:flex;flex-direction:column;gap:3px;font-size:0.6875rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:var(--accent);font-weight:800;">${escapeHtml(reg.bankName || t('اطلاعات حساب بانکی', 'Bank Account', 'Banka Hesabı'))}</span>${reg.bankHolder ? `<span style="color:var(--text-muted);">${escapeHtml(reg.bankHolder)}</span>` : ''}</div>
            ${reg.bankCard ? `<div>${t('کارت:', 'Card/Pay:', 'Kart:')} <strong class="ltr mono" dir="ltr">${escapeHtml(ltrSafeText(formatCardGrouped(reg.bankCard)))}</strong></div>` : ''}
            ${reg.bankAccount ? `<div>${t('حساب:', 'Account:', 'Hesap No:')} <strong class="ltr mono" dir="ltr">${escapeHtml(ltrSafeText(toEnDigits(reg.bankAccount).trim()))}</strong></div>` : ''}
            ${reg.bankIban ? `<div>${t('شبا:', 'Routing/IBAN:', 'TR IBAN:')} <strong class="ltr mono" dir="ltr">${escapeHtml(ltrSafeText(normalizeIbanClean(reg.bankIban)))}</strong></div>` : ''}
          </div>` : ''}
          ${reg?.notes ? `<div style="color:var(--text-muted);font-size:0.7188rem;">${escapeHtml(toFaDigits(reg.notes))}</div>` : ''}
          <div class="tx-actions-bar" style="border-top:none;padding-top:4px;">
            <button type="button" class="btn btn-xs btn-in" onclick="closeModal('driver-profile-modal');openDriverPayoutModal('${escapeJsStr(driverName)}')"><svg class="ic ic-sm"><use href="#ic-wallet"/></svg> ${t('حواله حسابدار', 'Accountant Payout', 'Muhasebe')}</button>
            <button type="button" class="btn btn-xs btn-secondary" onclick="closeModal('driver-profile-modal');openDriverFormModal('${reg ? reg.id : ''}','${escapeJsStr(driverName)}')">${reg ? 'ویرایش مشخصات' : 'ثبت در رانندگان ثابت'}</button>
            ${reg ? `<button type="button" class="btn btn-xs btn-out" onclick="deleteDriverCRM('${reg.id}')">حذف از دیتابیس</button>` : ''}
          </div>
        </div>

        <div class="grid-3">
          <div class="kpi-card"><span class="kpi-label">کل سرویس‌ها</span><span class="kpi-val mono" style="font-size:0.875rem;">${fmtNum(st.totalTrips)}</span><span style="font-size:0.625rem;color:var(--text-muted);">ورود ${fmtNum(st.tripsIn)} | خروج ${fmtNum(st.tripsOut)}</span></div>
          <div class="kpi-card"><span class="kpi-label">مجموع بار</span><span class="kpi-val mono" style="font-size:0.875rem;">${fmtQty(st.totalCartons)}</span><span style="font-size:0.625rem;color:var(--text-muted);">${st.totalKg > 0 ? fmtQty(st.totalKg) + ' ک' : 'کارتن'}</span></div>
          <div class="kpi-card"><span class="kpi-label">مانده طلب واقعی</span><span class="kpi-val mono" style="font-size:0.8125rem;">${fmtBalanceText(st.balance)}</span></div>
        </div>
        ${st.totalCartons > 0 ? `<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.7188rem;">
          <span style="color:var(--text-muted);font-weight:700;">تفکیک نوع تخم‌مرغ:</span>
          <strong class="mono" style="color:var(--accent);">${escapeHtml(formatCargoBreakdown(st.cargoMap, st.totalCartons))}</strong>
        </div>` : ''}

        <div style="display:flex;justify-content:space-between;font-size:0.6875rem;color:var(--text-muted);background:var(--input-bg);padding:8px 10px;border-radius:10px;border:1px solid var(--border);flex-wrap:wrap;gap:6px;">
          <span>کرایه بدهکار: <strong class="mono">${fmtNum(st.freightUnpaid)}</strong></span>
          <span>بدهی دستی: <strong class="mono">${fmtNum(st.manualTotal)}</strong></span>
          <span>واریزی‌ها: <strong class="mono" style="color:var(--in);">${fmtNum(st.paidTotal)}</strong></span>
        </div>
        ${st.wasteCount > 0 ? `<div style="background:var(--waste-bg);border:1px solid var(--waste);border-radius:10px;padding:7px 10px;font-size:0.7188rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span>ضایعات ثبت‌شده روی بارها: <strong class="mono">${fmtNum(st.wasteCount)} مورد (${fmtQty(st.wasteCartons)} کارتن)</strong></span>${st.wasteLoss > 0 ? `<span class="mono">خسارت: <strong>${fmtNum(st.wasteLoss)} تومان</strong></span>` : ''}</div>` : ''}

        <div class="grid-2">
          <button type="button" class="btn btn-sm btn-primary" onclick="openPaymentModal('','${escapeJsStr(driverName)}')">ثبت واریزی به راننده</button>
          <button type="button" class="btn btn-sm btn-secondary" onclick="openManualDebtModal('','${escapeJsStr(driverName)}')">ثبت بدهی دستی</button>
        </div>
        <button type="button" class="btn btn-sm btn-secondary btn-full" onclick="openPartyStatementPNG('driver','${escapeJsStr(driverName)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> صدور صورت‌حساب راننده (PNG)</button>

        <div style="font-size:0.75rem;font-weight:800;">سوابق بارها (${fmtNum(st.recs.length)}) <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:600;">(برای مشاهده جزئیات و عکس‌ها لمس کنید)</span></div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${st.recs.length ? st.recs.slice(0, 20).map(r => {
            const pc = getRecordAttachedPhotos(r).length;
            const opTxt = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابه‌جایی' : 'ضایعات';
            return `
            <div class="profile-rec-row" onclick="openRecordPreviewModal('${r.id}')">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>${opTxt} <strong>${fmtQty(r.qty)}</strong> کارتن (${escapeHtml(r.cargo||'ساده')})</span>
                ${pc > 0 ? `<span class="photo-cnt-chip"><svg class="ic ic-sm" style="width:11px;height:11px;"><use href="#ic-image"/></svg> ${fmtNum(pc)} عکس</span>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="mono" style="color:var(--text-muted);">${toFaDigits(r.date)} | کرایه: ${fmtNum(r.freightCost||0)}</span>
                ${r.op !== 'waste' ? `<button type="button" class="btn btn-xs btn-in" style="min-height:22px;padding:0 7px;font-size:0.625rem;" onclick="event.stopPropagation();closeModal('driver-profile-modal');openDriverPayoutModal('${escapeJsStr(driverName)}','${r.id}')">حواله</button>` : ''}
              </div>
            </div>`;
          }).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);">باری ثبت نشده است.</div>'}
        </div>

        <div style="font-size:0.75rem;font-weight:800;">بدهی‌های دستی (${fmtNum(st.mds.length)}) و واریزی‌ها (${fmtNum(st.pays.length)})</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${st.mds.map(d => `<div style="background:var(--out-bg);padding:7px 9px;border-radius:9px;font-size:0.7188rem;display:flex;justify-content:space-between;gap:6px;"><span>بدهی دستی (${escapeHtml(d.category)})</span><strong class="mono">${fmtNum(d.amount)} — ${toFaDigits(d.date)}</strong></div>`).join('')}
          ${st.pays.map(p => {
            const hasPh = p.photoKey && state.photos[p.photoKey];
            const fn = escapeHtml(`${normDateEn(p.date).replace(/\//g, '-')}-فیش-واریزی-${driverName}`);
            return `<div style="background:var(--in-bg);padding:7px 9px;border-radius:9px;font-size:0.7188rem;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>واریزی (${escapeHtml(p.method || '—')}) • <strong class="mono">${fmtNum(p.amount)}</strong> <span class="mono" style="color:var(--text-muted);">(${toFaDigits(p.date)})</span></span>
              ${hasPh ? `<div style="display:flex;gap:4px;">
                <button type="button" class="btn btn-xs btn-secondary" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="viewPhotoByKey('${p.photoKey}','فیش واریزی ${escapeJsStr(driverName)}','${fn}')">فیش</button>
                <button type="button" class="btn btn-xs btn-primary" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="downloadPhotoByKey('${p.photoKey}','${fn}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg></button>
              </div>` : ''}
            </div>`;
          }).join('')}
          ${(!st.mds.length && !st.pays.length) ? '<div style="font-size:0.7188rem;color:var(--text-muted);">موردی ثبت نشده است.</div>' : ''}
        </div>

        ${buildEntityPhotoGalleryHTML('drv_' + normalizeFaText(driverName), collectEntityPhotos(st.recs, st.pays, driverName), 'گالری کل عکس‌های ثبت‌شده این راننده')}`;
      document.getElementById('driver-profile-modal').classList.remove('hidden');
    }

    /* =========================================================================
       ۱۲.۵. دیتابیس و پرونده اختصاصی خریداران (Buyer CRM — نسخه ۵.۹.۹)
       ========================================================================= */
    function getAllUniqueBuyerNames() {
      const map = new Map();
      for (const b of state.buyers) {
        if (b && b.name) map.set(normalizeFaText(b.name), b.name.trim());
      }
      for (const r of state.records) {
        if (r && r.op === 'out' && r.buyer) {
          const k = normalizeFaText(r.buyer);
          if (!map.has(k)) map.set(k, r.buyer.trim());
        }
      }
      return Array.from(map.values());
    }
    function findRegisteredBuyer(name) {
      const k = normalizeFaText(name);
      return state.buyers.find(b => normalizeFaText(b.name) === k) || null;
    }
    function calcBuyerStats(buyerName) {
      const k = normalizeFaText(buyerName);
      const recs = state.records.filter(r => r && r.op === 'out' && normalizeFaText(r.buyer) === k);
      const receipts = (state.buyerReceipts || []).filter(p => p && normalizeFaText(p.buyer) === k);
      let totalCartons = 0, totalKg = 0, totalBilled = 0;
      const cargoMap = {};
      for (const r of recs) {
        const q = Number(r.qty) || 0;
        totalCartons += q;
        totalKg += calcRecordTotalKg(r);
        const tp = Number(r.totalPrice) || Math.round((Number(r.unitPrice) || 0) * q);
        totalBilled += tp;
        if (q > 0) {
          const cType = (r.cargo || 'ساده').trim() || 'ساده';
          cargoMap[cType] = (cargoMap[cType] || 0) + q;
        }
      }
      const totalReceived = receipts.reduce((a, b) => a + (Number(b.amount) || 0), 0);
      const balance = totalBilled - totalReceived;
      const hasFinance = (totalBilled > 0 || totalReceived > 0);
      const receivableStatus = balance > 0 ? 'owing' : (hasFinance ? 'settled' : 'none');
      let lastReceiptDate = '', lastJdn = 0;
      for (const p of receipts) {
        const j = dateStrToJdn(p.date);
        if (j >= lastJdn) { lastJdn = j; lastReceiptDate = p.date || ''; }
      }
      return { recs, receipts, totalOrders: recs.length, totalCartons, totalKg, cargoMap, totalBilled, totalReceived, balance, hasFinance, receivableStatus, lastReceiptDate };
    }
    function getFilteredBuyersList() {
      const q = normalizeFaText(document.getElementById('buy-search')?.value || '');
      const names = getAllUniqueBuyerNames();
      const all = names.map(name => ({ name, reg: findRegisteredBuyer(name), st: calcBuyerStats(name) }))
        .filter(item => {
          if (!q) return true;
          return normalizeFaText(`${item.name} ${item.reg?.phone || ''} ${item.reg?.notes || ''}`).includes(q);
        });
      const owingList = all.filter(x => x.st.receivableStatus === 'owing').sort((a, b) => b.st.balance - a.st.balance);
      const settledList = all.filter(x => x.st.receivableStatus === 'settled').sort((a, b) => b.st.totalReceived - a.st.totalReceived);
      const allSorted = [...all].sort((a, b) => (b.st.balance - a.st.balance) || (b.st.totalCartons - a.st.totalCartons));
      return { allSorted, owingList, settledList };
    }
    function setBuyerPayFilter(mode) {
      state.buyerPayFilter = mode || 'all';
      renderBuyersTab();
    }
    function openBuyerFormModal(editId = '', preName = '') {
      state.buyForm = { id: editId || '' };
      document.getElementById('buy-form-title').innerHTML = `<svg class="ic"><use href="#ic-user"/></svg> ${editId ? 'ویرایش خریدار' : 'خریدار جدید'}`;
      if (editId) {
        const b = state.buyers.find(x => x.id === editId);
        if (b) {
          document.getElementById('bf-name').value = b.name || '';
          document.getElementById('bf-phone').value = toFaDigits(b.phone || '');
          document.getElementById('bf-notes').value = b.notes || '';
        }
      } else {
        document.getElementById('bf-name').value = preName || '';
        document.getElementById('bf-phone').value = '';
        document.getElementById('bf-notes').value = '';
      }
      document.getElementById('buyer-form-modal').classList.remove('hidden');
    }
    async function saveBuyerCRM(ev) {
      ev.preventDefault();
      const name = document.getElementById('bf-name').value.trim();
      if (!name) return showToast('نام خریدار الزامی است');
      const id = state.buyForm.id || ('buy_' + Date.now());
      const obj = {
        id, name,
        phone: toEnDigits(document.getElementById('bf-phone').value.trim()),
        notes: document.getElementById('bf-notes').value.trim()
      };
      const idx = state.buyers.findIndex(x => x.id === id);
      if (idx >= 0) state.buyers[idx] = obj; else state.buyers.unshift(obj);
      bumpChangeCounter();
      await SafeDB.setKV('buyers', state.buyers);
      buildAutocompleteIndex();
      closeModal('buyer-form-modal');
      if (state.reportSubTab === 'buyers') renderBuyersTab();
      showToast('اطلاعات خریدار ذخیره شد');
    }
    async function deleteBuyerCRM(id) {
      state.buyers = state.buyers.filter(x => x.id !== id);
      bumpChangeCounter();
      await SafeDB.setKV('buyers', state.buyers);
      buildAutocompleteIndex();
      closeModal('buyer-profile-modal');
      renderBuyersTab();
      showToast('خریدار از دیتابیس حذف شد');
    }
    function renderBuyersTab() {
      try {
        const { allSorted, owingList, settledList } = getFilteredBuyersList();
        const mode = state.buyerPayFilter || 'all';
        const bAll = document.getElementById('buyf-all');
        const bOw = document.getElementById('buyf-owing');
        const bSet = document.getElementById('buyf-settled');
        if (bAll) { bAll.className = 'btn btn-xs ' + (mode === 'all' ? 'btn-primary' : 'btn-secondary'); bAll.textContent = t(`همه (${fmtNum(allSorted.length)})`, `All (${allSorted.length})`, `Tümü (${allSorted.length})`); }
        if (bOw) { bOw.className = 'btn btn-xs ' + (mode === 'owing' ? 'btn-out' : 'btn-secondary'); bOw.textContent = t(`بدهکار (${fmtNum(owingList.length)})`, `Owing (${owingList.length})`, `Borçlu (${owingList.length})`); }
        if (bSet) { bSet.className = 'btn btn-xs ' + (mode === 'settled' ? 'btn-in' : 'btn-secondary'); bSet.textContent = t(`تسویه‌شده (${fmtNum(settledList.length)})`, `Settled (${settledList.length})`, `Ödendi (${settledList.length})`); }

        const sumEl = document.getElementById('buyers-smart-summary');
        if (sumEl) {
          const totalOwing = owingList.reduce((a, x) => a + x.st.balance, 0);
          const totalRec = settledList.reduce((a, x) => a + x.st.totalReceived, 0);
          if (allSorted.length > 0 && (totalOwing > 0 || totalRec > 0)) {
            sumEl.innerHTML = `<span>${t('طلب از خریداران:', 'Receivables:', 'Alacaklar:')} <strong class="mono" style="color:var(--out);">${fmtMoney(totalOwing, true)}</strong> (${fmtNum(owingList.length)})</span><span>${t('وصول‌شده:', 'Collected:', 'Tahsil Edilen:')} <strong class="mono" style="color:var(--in);">${fmtMoney(totalRec, true)}</strong></span>`;
            sumEl.classList.remove('hidden');
          } else { sumEl.classList.add('hidden'); }
        }

        const items = mode === 'owing' ? owingList : (mode === 'settled' ? settledList : allSorted);
        const box = document.getElementById('buyers-crm-list');
        if (!box) return;
        if (!items.length) {
          box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:16px;">${t('خریدار مطابقی یافت نشد.', 'No matching buyers found.', 'Eşleşen alıcı bulunamadı.')}</div>`;
          return;
        }
        box.innerHTML = items.map(({ name, reg, st }) => {
          const cardCls = st.balance > 0 ? 'tx-out' : 'tx-in';
          const headBadge = st.balance > 0
            ? `<span class="badge badge-out mono" style="padding:2px 7px;font-size:0.6562rem;flex-shrink:0;">${fmtMoney(st.balance, true)}</span>`
            : `<span class="badge mono" style="padding:2px 7px;font-size:0.6562rem;color:var(--accent);flex-shrink:0;">${fmtQty(st.totalCartons)} کارتن</span>`;
          return `
          <div class="tx-card tx-acc ${cardCls}">
            <div class="tx-acc-head" onclick="this.parentElement.classList.toggle('open')">
              <div class="tx-acc-main">
                <strong class="truncate" style="font-size:0.8125rem;">${escapeHtml(name)}</strong>
                ${headBadge}
              </div>
              <div class="tx-acc-actions">
                <button type="button" class="tx-acc-eye" style="color:var(--in);" onclick="event.stopPropagation(); openPartyStatementPNG('buyer','${escapeJsStr(name)}')" title="ارسال صورت‌حساب خریدار" aria-label="ارسال">
                  <svg class="ic ic-sm"><use href="#ic-share"/></svg>
                </button>
                <button type="button" class="tx-acc-eye" onclick="event.stopPropagation(); openBuyerProfileModal('${escapeJsStr(name)}')" title="مشاهده پرونده کامل" aria-label="مشاهده">
                  <svg class="ic ic-sm"><use href="#ic-eye"/></svg>
                </button>
                <svg class="ic ic-sm tx-acc-chev"><use href="#ic-chev-down"/></svg>
              </div>
            </div>
            <div class="tx-acc-body">
              <div class="tx-info-grid">
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('تعداد خروج / سفارش', 'Orders', 'Siparişler')}</span>
                  <span class="tx-info-val mono">${fmtNum(st.totalOrders)} ${t('بار', 'loads', 'sefer')}</span>
                </div>
                <div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('وضعیت ثبت', 'Profile', 'Kayıt')}</span>
                  <span class="tx-info-val">${reg ? t('خریدار ثابت', 'Saved Buyer', 'Sabit Alıcı') : t('از سوابق', 'From History', 'Geçmişten')}</span>
                </div>
                ${st.totalCartons > 0 ? `<div class="tx-info-cell ${st.totalKg > 0 ? '' : 'full'}">
                  <span class="tx-info-lbl">${t('تفکیک بار و نوع تخم‌مرغ', 'Cargo & Egg Type', 'Yük & Yumurta Türü')}</span>
                  <span class="tx-info-val mono" style="color:var(--accent);">${escapeHtml(formatCargoBreakdown(st.cargoMap, st.totalCartons))}</span>
                </div>` : ''}
                ${st.totalKg > 0 ? `<div class="tx-info-cell">
                  <span class="tx-info-lbl">${t('وزن کل بار', 'Total Weight', 'Toplam Ağırlık')}</span>
                  <span class="tx-info-val mono">${fmtQty(st.totalKg)} ${t('کیلو', 'kg', 'kg')} (${fmtNum(st.totalKg/1000, 2)} ${t('تن', 't', 't')})</span>
                </div>` : ''}
                ${reg?.phone ? `<div class="tx-info-cell full">
                  <span class="tx-info-lbl">${t('شماره تماس', 'Phone', 'Telefon')}</span>
                  <span class="tx-info-val ltr mono">${toFaDigits(reg.phone)}</span>
                </div>` : ''}
              </div>
              ${st.hasFinance ? `<div class="tx-fin-bar">
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('جمع فاکتورها', 'Total Billed', 'Toplam Fatura')}</span>
                  <strong class="mono">${fmtMoney(st.totalBilled)}</strong>
                </div>
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مجموع دریافتی', 'Collected', 'Tahsil Edilen')}</span>
                  <strong class="mono" style="color:var(--in);">${fmtMoney(st.totalReceived)}</strong>
                </div>
                <div class="tx-fin-row">
                  <span style="color:var(--text-muted);font-weight:700;">${t('مانده طلب', 'Balance Due', 'Kalan Alacak')}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="mono" style="color:${st.balance > 0 ? 'var(--out)' : 'var(--in)'};">${fmtMoney(Math.max(0, st.balance))}</strong>
                    <span class="badge ${st.balance > 0 ? 'badge-debt' : 'badge-ok'}" style="font-size:0.625rem;">${st.balance > 0 ? t('بدهکار', 'Owing', 'Borçlu') : t('تسویه', 'Settled', 'Ödendi')}</span>
                  </div>
                </div>
              </div>` : ''}
              <div class="tx-actions-bar">
                <button type="button" class="btn btn-xs btn-primary" onclick="openBuyerProfileModal('${escapeJsStr(name)}')">پرونده کامل</button>
                <button type="button" class="btn btn-xs btn-in" onclick="openEntityPeriodReportModal('buyer','${escapeJsStr(name)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش دوره‌ای</button>
                ${st.balance > 0 ? `<button type="button" class="btn btn-xs btn-in" onclick="quickSettleBuyer('${escapeJsStr(name)}')">✓ ${t('تسویه کامل', 'Full Settle', 'Tam Tahsil')}</button>` : ''}
                <button type="button" class="btn btn-xs btn-secondary" onclick="openBuyerReceiptModal('${escapeJsStr(name)}')">ثبت دریافتی</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openPartyStatementPNG('buyer','${escapeJsStr(name)}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
                <button type="button" class="btn btn-xs btn-secondary" onclick="openBuyerFormModal('${reg ? reg.id : ''}','${escapeJsStr(name)}')">${reg ? 'ویرایش' : 'ثبت ثابت'}</button>
                ${reg?.phone ? `<a href="tel:${reg.phone}" class="btn btn-xs btn-in" style="margin-right:auto;"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس</a>` : ''}
              </div>
            </div>
          </div>`;
        }).join('');
      } catch (err) { console.error('renderBuyersTab error:', err); }
    }
    function openBuyerProfileModal(buyerName) {
      const reg = findRegisteredBuyer(buyerName);
      const st = calcBuyerStats(buyerName);
      document.getElementById('bp-title').innerHTML = `<svg class="ic"><use href="#ic-user"/></svg> پرونده ${escapeHtml(buyerName)}`;
      document.getElementById('bp-content').innerHTML = `
        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;font-size:0.75rem;">
          ${reg?.phone ? `<div style="display:flex;justify-content:space-between;align-items:center;">
            <span>شماره تماس: <strong class="ltr mono">${toFaDigits(reg.phone)}</strong></span>
            <a href="tel:${reg.phone}" class="btn btn-xs btn-in"><svg class="ic ic-sm"><use href="#ic-phone"/></svg> تماس مستقیم</a>
          </div>` : '<div style="color:var(--text-muted);font-size:0.7188rem;">شماره تماس ثبت نشده است.</div>'}
          ${reg?.notes ? `<div style="color:var(--text-muted);font-size:0.7188rem;">${escapeHtml(toFaDigits(reg.notes))}</div>` : ''}
          <div class="tx-actions-bar" style="border-top:none;padding-top:4px;">
            <button type="button" class="btn btn-xs btn-in" onclick="openEntityPeriodReportModal('buyer','${escapeJsStr(buyerName)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> گزارش دوره‌ای</button>
            <button type="button" class="btn btn-xs btn-secondary" onclick="closeModal('buyer-profile-modal');openBuyerFormModal('${reg ? reg.id : ''}','${escapeJsStr(buyerName)}')">${reg ? 'ویرایش مشخصات' : 'ثبت در خریداران ثابت'}</button>
            ${reg ? `<button type="button" class="btn btn-xs btn-out" onclick="deleteBuyerCRM('${reg.id}')">حذف از دیتابیس</button>` : ''}
          </div>
        </div>
        <div class="grid-3">
          <div class="kpi-card"><span class="kpi-label">تعداد خرید</span><span class="kpi-val mono" style="font-size:0.875rem;">${fmtNum(st.totalOrders)}</span><span style="font-size:0.625rem;color:var(--text-muted);">سرویس خروج</span></div>
          <div class="kpi-card"><span class="kpi-label">جمع کارتن</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--accent);">${fmtQty(st.totalCartons)}</span><span style="font-size:0.625rem;color:var(--text-muted);">کارتن</span></div>
          <div class="kpi-card"><span class="kpi-label">وزن کل</span><span class="kpi-val mono" style="font-size:0.8438rem;">${st.totalKg > 0 ? fmtQty(st.totalKg) + ' ک' : '—'}</span><span style="font-size:0.625rem;color:var(--text-muted);">${st.totalKg > 0 ? fmtNum(st.totalKg/1000, 2) + ' تن' : ''}</span></div>
        </div>
        <button type="button" class="btn btn-sm btn-primary btn-full" onclick="openPartyStatementPNG('buyer','${escapeJsStr(buyerName)}')"><svg class="ic ic-sm"><use href="#ic-report-share"/></svg> صدور فاکتور / صورت‌حساب خریدار (PNG)</button>
        <div style="font-size:0.75rem;font-weight:800;">سوابق بارهای خروجی (${fmtNum(st.recs.length)}) <span style="font-size:0.6562rem;color:var(--text-muted);font-weight:600;">(برای مشاهده جزئیات و عکس‌ها لمس کنید)</span></div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${st.recs.length ? st.recs.slice(0, 25).map(r => {
            const pc = getRecordAttachedPhotos(r).length;
            return `
            <div class="profile-rec-row" onclick="openRecordPreviewModal('${r.id}')">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span><strong>${fmtQty(r.qty)}</strong> کارتن (${escapeHtml(r.cargo||'ساده')})${r.exitSlipNo ? ' • حواله ' + escapeHtml(toFaDigits(r.exitSlipNo)) : ''}</span>
                ${pc > 0 ? `<span class="photo-cnt-chip"><svg class="ic ic-sm" style="width:11px;height:11px;"><use href="#ic-image"/></svg> ${fmtNum(pc)} عکس</span>` : ''}
              </div>
              <span class="mono" style="color:var(--text-muted);">${toFaDigits(r.date)}${calcRecordTotalKg(r) > 0 ? ' | ' + fmtQty(calcRecordTotalKg(r)) + ' ک' : ''}</span>
            </div>`;
          }).join('') : '<div style="font-size:0.7188rem;color:var(--text-muted);">باری ثبت نشده است.</div>'}
        </div>

        ${buildEntityPhotoGalleryHTML('buy_' + normalizeFaText(buyerName), collectEntityPhotos(st.recs, [], buyerName), 'گالری کل عکس‌های ثبت‌شده این خریدار')}`;
      document.getElementById('buyer-profile-modal').classList.remove('hidden');
    }


    /* =========================================================================
       ۱۵. سیستم هوشمند Autocomplete (متصل به دیتابیس رانندگان)
       ========================================================================= */
    const AC_FIELDS = [
      { id: 'f-driver', type: 'driver', platePrefix: 'f', fillVehicle: true },
      { id: 'f-farm', type: 'farm' },
      { id: 'f-seller', type: 'seller' },
      { id: 'f-buyer', type: 'buyer' },
      { id: 'p-driver-name', type: 'driver' },
      { id: 'md-driver-name', type: 'driver' }
    ];

    function buildAutocompleteIndex() {
      const dMap = {}, fMap = {}, sMap = {}, bMap = {};
      // اولویت اول: رانندگان ثبت‌شده در Driver CRM
      for (const d of state.drivers) {
        if (!d || !d.name) continue;
        const k = normalizeFaText(d.name);
        dMap[k] = { value: d.name.trim(), count: 100, phone: d.phone || '', plate: d.plate || '', vehicleCat: d.vehicleCat || '', vehicleBrand: d.vehicleBrand || '', isCRM: true };
      }
      for (const b of state.buyers) {
        if (!b || !b.name) continue;
        const k = normalizeFaText(b.name);
        bMap[k] = { value: b.name.trim(), count: 100, isCRM: true };
      }
      for (const r of state.records) {
        if (!r) continue;
        if (r.driver) {
          const k = normalizeFaText(r.driver);
          if (!dMap[k]) dMap[k] = { value: r.driver.trim(), count: 0, phone: r.driverPhone || '', plate: r.plate || '', vehicleCat: r.vehicleCat || '', vehicleBrand: r.vehicleBrand || '', isCRM: false };
          dMap[k].count++;
          if (!dMap[k].plate && r.plate) dMap[k].plate = r.plate;
          if (!dMap[k].phone && r.driverPhone) dMap[k].phone = r.driverPhone;
        }
        if (r.farm) {
          const k = normalizeFaText(r.farm);
          if (!fMap[k]) fMap[k] = { value: r.farm.trim(), count: 0 };
          fMap[k].count++;
        }
        if (r.seller) {
          const k = normalizeFaText(r.seller);
          if (!sMap[k]) sMap[k] = { value: r.seller.trim(), count: 0 };
          sMap[k].count++;
        }
        if (r.buyer) {
          const k = normalizeFaText(r.buyer);
          if (!bMap[k]) bMap[k] = { value: r.buyer.trim(), count: 0 };
          bMap[k].count++;
        }
      }
      state.acIndex = {
        drivers: Object.values(dMap).sort((a,b) => (b.isCRM?1:0)-(a.isCRM?1:0) || b.count-a.count),
        farms: Object.values(fMap).sort((a,b) => b.count-a.count),
        sellers: Object.values(sMap).sort((a,b) => b.count-a.count),
        buyers: Object.values(bMap).sort((a,b) => (b.isCRM?1:0)-(a.isCRM?1:0) || b.count-a.count)
      };
    }

    function clearAcField(id) {
      const el = document.getElementById(id);
      if (el) { el.value = ''; syncAcClearBtn(id); el.focus(); }
    }
    function syncAcClearBtn(id) {
      const el = document.getElementById(id), clr = document.getElementById(id + '-clr');
      if (el && clr) clr.classList.toggle('hidden', !el.value.trim());
    }
    function closeAcPortal() {
      const p = document.getElementById('ac-portal');
      if (p) { p.classList.add('hidden'); p.innerHTML = ''; }
      state.acActive = null;
    }
    function showAcFor(cfg) {
      const el = document.getElementById(cfg.id);
      const portal = document.getElementById('ac-portal');
      if (!el || !portal) return;
      const q = normalizeFaText(el.value);
      const src = cfg.type === 'driver' ? state.acIndex.drivers : cfg.type === 'buyer' ? state.acIndex.buyers : cfg.type === 'seller' ? state.acIndex.sellers : state.acIndex.farms;
      const matches = src.filter(i => !q || normalizeFaText(i.value).includes(q) || (i.plate && normalizeFaText(i.plate).includes(q))).slice(0, 7);
      if (!matches.length) return closeAcPortal();
      state.acActive = { cfg, matches };
      state.acOpenedAt = Date.now();
      const rect = el.getBoundingClientRect();
      const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const spaceBelow = vh - rect.bottom;
      portal.style.left = rect.left + 'px';
      portal.style.width = rect.width + 'px';
      portal.innerHTML = matches.map((m, idx) => `
        <button type="button" class="ac-item" data-idx="${idx}">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <strong style="font-size:0.7812rem;">${escapeHtml(m.value)}</strong>
            ${m.plate ? `<span class="ltr" style="font-size:0.6562rem;color:var(--text-muted);">${escapeHtml(toFaDigits(m.plate))}</span>` : ''}
          </div>
          <span class="badge">${m.isCRM ? (cfg.type === 'buyer' ? 'خریدار ثابت' : 'راننده ثابت') : fmtNum(m.count) + ' بار'}</span>
        </button>`).join('');
      portal.classList.remove('hidden');
      const ph = Math.min(220, portal.scrollHeight || 160);
      if (spaceBelow < ph + 16 && rect.top > ph + 16) {
        portal.style.top = Math.max(8, rect.top - ph - 4) + 'px';
      } else {
        portal.style.top = Math.min(vh - 60, rect.bottom + 4) + 'px';
      }
    }
    function pickAcItem(idx) {
      if (!state.acActive) return;
      const { cfg, matches } = state.acActive;
      const item = matches[idx];
      if (!item) return;
      state.acLastPickAt = Date.now();
      const el = document.getElementById(cfg.id);
      if (el) { el.value = item.value; syncAcClearBtn(cfg.id); }
      if (cfg.type === 'driver' && cfg.platePrefix) {
        if (item.phone && document.getElementById(cfg.platePrefix + '-driver-phone')) document.getElementById(cfg.platePrefix + '-driver-phone').value = toFaDigits(item.phone);
        if (item.plate) setIranPlate(cfg.platePrefix, item.plate);
        if (cfg.fillVehicle && item.vehicleCat) {
          state.form.vehicleBrand = normalizeVehicleBrand(item.vehicleBrand, item.vehicleCat);
          selectFormVehicleCat(item.vehicleCat, true);
        }
        if (item.plate || item.vehicleCat) showToast('پلاک و مشخصات ماشین راننده خودکار تکمیل شد');
      }
      closeAcPortal();
    }

    function initAutocomplete() {
      AC_FIELDS.forEach(cfg => {
        const el = document.getElementById(cfg.id);
        if (!el) return;
        el.addEventListener('focus', () => showAcFor(cfg));
        el.addEventListener('input', () => { syncAcClearBtn(cfg.id); showAcFor(cfg); });
      });
      // جلوگیری از ثبت ناخواسته و پرش به داشبورد با زدن دکمه Enter کیبورد موبایل در فیلدهای فرم ثبت
      const entryForm = document.getElementById('entry-form');
      if (entryForm) {
        entryForm.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
            e.preventDefault();
            closeAcPortal();
            try { e.target.blur(); } catch (err) {}
          }
        });
      }
      const portal = document.getElementById('ac-portal');
      if (portal) {
        // جلوگیری از blur روی pointerdown بدون بستن فوری پرتال (رفع قطعی ghost-click به دکمه ثبت زیرین)
        portal.addEventListener('pointerdown', (e) => {
          const btn = e.target.closest('.ac-item');
          if (!btn) return;
          e.preventDefault();
          e.stopPropagation();
        });
        portal.addEventListener('click', (e) => {
          const btn = e.target.closest('.ac-item');
          if (!btn) return;
          e.preventDefault();
          e.stopPropagation();
          pickAcItem(Number(btn.getAttribute('data-idx')));
        });
      }
      document.addEventListener('pointerdown', (e) => {
        if (!state.acActive) return;
        const p = document.getElementById('ac-portal');
        const activeEl = document.getElementById(state.acActive.cfg.id);
        if (p && p.contains(e.target)) return;
        if (activeEl && activeEl.contains(e.target)) return;
        closeAcPortal();
      });
      window.addEventListener('scroll', (e) => {
        if (!state.acActive) return;
        const p = document.getElementById('ac-portal');
        if (p && e.target && p.contains(e.target)) return;
        if (Date.now() - (state.acOpenedAt || 0) < 400) return;
        closeAcPortal();
      }, true);
    }

