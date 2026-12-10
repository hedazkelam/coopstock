    /* =========================================================================
       ۵. شماره پلاک و محاسبه زنده وزن کل
       ========================================================================= */
    function syncIranPlateInput(prefix, el, nextId) {
      if (el) {
        const clean = toEnDigits(el.value).replace(/\D/g, '');
        el.value = toFaDigits(clean);
        if (nextId && clean.length >= el.maxLength) {
          const nxt = document.getElementById(nextId);
          if (nxt) nxt.focus();
        }
      }
      const hid = document.getElementById(prefix + '-plate');
      if (hid) hid.value = getIranPlate(prefix);
    }
    function getActivePlateMode() {
      const m = state?.settings?.plateMode || 'auto';
      if (m === 'iran' || m === 'turkey' || m === 'intl') return m;
      const l = getAppLang();
      return l === 'tr' ? 'turkey' : (l === 'en' ? 'intl' : 'iran');
    }
    function syncTrPlateInput(prefix, el, nextId) {
      if (el) {
        if (el.id.endsWith('-tr-2')) {
          el.value = el.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
        } else {
          const clean = toEnDigits(el.value).replace(/\D/g, '');
          el.value = clean;
          if (nextId && clean.length >= el.maxLength) {
            document.getElementById(nextId)?.focus();
          }
        }
      }
      const hid = document.getElementById(prefix + '-plate');
      if (hid) hid.value = getIranPlate(prefix);
    }
    function parseTrPlate(str) {
      const clean = toEnDigits(String(str || '')).toUpperCase().trim();
      const m = clean.match(/^(\d{1,2})\s*([A-Z]{1,3})\s*(\d{1,4})$/);
      if (m) return { c1: m[1], c2: m[2], c3: m[3] };
      const nums = clean.match(/\d+/g) || [];
      const lets = (clean.match(/[A-Z]+/g) || []).join('').slice(0, 3);
      return { c1: (nums[0] || '').slice(0, 2), c2: lets, c3: (nums[1] || '').slice(0, 4) };
    }
    function getIranPlate(prefix) {
      const mode = getActivePlateMode();
      if (mode === 'intl') {
        return (document.getElementById(prefix + '-plate-intl')?.value || '').trim();
      }
      if (mode === 'turkey') {
        const c1 = toEnDigits(document.getElementById(prefix + '-tr-1')?.value || '').replace(/\D/g, '').slice(0, 2);
        const c2 = (document.getElementById(prefix + '-tr-2')?.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
        const c3 = toEnDigits(document.getElementById(prefix + '-tr-3')?.value || '').replace(/\D/g, '').slice(0, 4);
        if (!c1 && !c2 && !c3) return '';
        return [c1, c2, c3].filter(Boolean).join(' ');
      }
      const p2 = toFaDigits(toEnDigits(document.getElementById(prefix + '-pl-2')?.value || '').replace(/\D/g, ''));
      const plBtn = document.getElementById(prefix + '-pl-l');
      const pl = (plBtn?.dataset?.letter || plBtn?.textContent || 'ع').trim();
      const p3 = toFaDigits(toEnDigits(document.getElementById(prefix + '-pl-3')?.value || '').replace(/\D/g, ''));
      const pir = toFaDigits(toEnDigits(document.getElementById(prefix + '-pl-ir')?.value || '').replace(/\D/g, ''));
      if (!p2 && !p3 && !pir) return '';
      return [p2, pl, p3, pir ? 'ایران ' + pir : ''].filter(Boolean).join(' ').trim();
    }
    function stripBidiMarks(s) {
      return String(s || '').replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
    }
    function parseIranPlate(str) {
      const res = { p2: '', letter: 'ع', p3: '', pir: '' };
      if (!str) return res;
      const norm = toEnDigits(stripBidiMarks(str)).trim();
      const noIran = norm.replace(/ایران|IR/gi, ' ');
      const sortedLetters = [...IRAN_PLATE_LETTERS].sort((a, b) => b.length - a.length);
      const lm = sortedLetters.find(l => noIran.includes(l));
      if (lm) res.letter = lm;
      const nums = norm.match(/\d+/g) || [];
      if (nums.length >= 3) { res.p2 = toFaDigits(nums[0].slice(0,2)); res.p3 = toFaDigits(nums[1].slice(0,3)); res.pir = toFaDigits(nums[2].slice(0,2)); }
      else if (nums.length === 2) { res.p2 = toFaDigits(nums[0].slice(0,2)); res.p3 = toFaDigits(nums[1].slice(0,3)); }
      else if (nums.length === 1) { res.p2 = toFaDigits(nums[0].slice(0,2)); res.p3 = toFaDigits(nums[0].slice(2,5)); res.pir = toFaDigits(nums[0].slice(5,7)); }
      return res;
    }
    function formatPlateDisplay(raw, forceEn = false) {
      const clean = stripBidiMarks(raw).trim();
      if (!clean) return '';
      if (clean === 'ثبت نشده' || clean === 'Not set') return clean;
      const noIran = clean.replace(/ایران/g, ' ');
      const hasIrLetter = IRAN_PLATE_LETTERS.some(l => noIran.includes(l));
      const isIran = clean.includes('ایران') || hasIrLetter;
      if (isIran) {
        const p = parseIranPlate(clean);
        const dFn = (forceEn || isLtr()) ? toEnDigits : toFaDigits;
        const p2 = dFn(p.p2);
        const p3 = dFn(p.p3);
        const pir = dFn(p.pir);
        const mainParts = [];
        if (p2) mainParts.push(p2);
        if (p.letter && (p2 || p3)) mainParts.push(p.letter);
        if (p3) mainParts.push(p3);
        const mainStr = mainParts.join(' \u200E');
        const irStr = pir ? ('ایران \u200E' + pir) : '';
        const full = [mainStr, irStr].filter(Boolean).join(' \u200E-\u200E ');
        if (full) return '\u202A\u200E' + full + '\u200E\u202C';
      }
      return '\u202A\u200E' + ((forceEn || isLtr()) ? toEnDigits(clean) : toFaDigits(clean)) + '\u200E\u202C';
    }
    function setIranPlate(prefix, plateStr) {
      const raw = String(plateStr || '').trim();
      const p = parseIranPlate(raw);
      const e2 = document.getElementById(prefix + '-pl-2');
      const el = document.getElementById(prefix + '-pl-l');
      const e3 = document.getElementById(prefix + '-pl-3');
      const eir = document.getElementById(prefix + '-pl-ir');
      if (e2) e2.value = p.p2;
      if (el) { el.textContent = p.letter || 'ع'; el.dataset.letter = p.letter || 'ع'; }
      if (e3) e3.value = p.p3;
      if (eir) eir.value = p.pir;

      const tp = parseTrPlate(raw);
      const t1 = document.getElementById(prefix + '-tr-1');
      const t2 = document.getElementById(prefix + '-tr-2');
      const t3 = document.getElementById(prefix + '-tr-3');
      if (t1) t1.value = tp.c1;
      if (t2) t2.value = tp.c2;
      if (t3) t3.value = tp.c3;

      const intlEl = document.getElementById(prefix + '-plate-intl');
      if (intlEl) intlEl.value = raw;

      const hid = document.getElementById(prefix + '-plate');
      if (hid) hid.value = raw || getIranPlate(prefix);
    }
    function clearIranPlate(prefix) { setIranPlate(prefix, ''); }
    function openPlateLetterModal(prefix) {
      state.platePickerTarget = prefix;
      const btn = document.getElementById(prefix + '-pl-l');
      const cur = (btn?.dataset?.letter || btn?.textContent || 'ع').trim();
      document.getElementById('plate-letter-grid').innerHTML = IRAN_PLATE_LETTERS.map(l => {
        const cls = l === cur ? 'active' : (l === 'ع' ? 'special' : '');
        return `<button type="button" class="plate-letter-opt ${cls}" onclick="pickPlateLetter('${l}')">${l}</button>`;
      }).join('');
      const modal = document.getElementById('plate-letter-modal');
      if (modal) {
        modal.style.zIndex = '9550';
        modal.classList.remove('hidden');
      }
    }
    function pickPlateLetter(letter) {
      const p = state.platePickerTarget || 'f';
      const btn = document.getElementById(p + '-pl-l');
      if (btn) {
        btn.textContent = letter;
        btn.dataset.letter = letter;
      }
      const hid = document.getElementById(p + '-plate');
      if (hid) hid.value = getIranPlate(p);
      closeModal('plate-letter-modal');
      const p3 = document.getElementById(p + '-pl-3');
      if (p3) p3.focus();
    }

    function calcEggUnits(c, t, e) {
      const epc = getEggsPerCarton();
      const totalEggs = Math.max(0, Math.round(parseNum(c) * epc + parseNum(t) * 30 + parseNum(e)));
      return { totalEggs, equivCartons: totalEggs / epc, equivTrays: totalEggs / 30 };
    }
    function getRecordWasteEggs(r) {
      if (!r || r.op !== 'waste') return 0;
      const epc = getEggsPerCarton();
      return Number(r.totalEggs) || Math.round((Number(r.qty) || 0) * epc);
    }
    function calcRecordTotalKg(r) {
      if (!r) return 0;
      const w = parseNum(r.weight);
      if (w <= 0) return 0;
      const epc = getEggsPerCarton();
      const q = r.op === 'waste' ? (getRecordWasteEggs(r) / epc) : (Number(r.qty) || 0);
      return Math.max(0, q * w);
    }
    function updateLiveWeightBar(target) {
      const p = target === 'edit' ? 'e' : 'f';
      const bar = document.getElementById(p + '-weight-live-bar');
      if (!bar) return;
      let qty = 0, w = 0;
      if (target === 'form' && state.form.op === 'waste') {
        const u = calcEggUnits(document.getElementById('f-w-cartons').value, document.getElementById('f-w-trays').value, document.getElementById('f-w-eggs').value);
        qty = u.equivCartons;
        w = parseNum(document.getElementById('f-weight-waste').value);
      } else if (target === 'edit' && state.editOp === 'waste') {
        const u = calcEggUnits(document.getElementById('e-w-cartons').value, document.getElementById('e-w-trays').value, document.getElementById('e-w-eggs').value);
        qty = u.equivCartons;
        w = parseNum(document.getElementById('e-weight-waste').value);
      } else {
        qty = parseNum(document.getElementById(p + '-qty').value);
        w = parseNum(document.getElementById(p + '-weight').value);
      }
      const kg = qty * w;
      if (qty > 0 && w > 0 && kg > 0) {
        bar.innerHTML = `<span>وزن کل بار:</span><span class="mono">${fmtQty(kg)} کیلوگرم &nbsp;|&nbsp; ${fmtNum(kg / 1000, 2)} تن</span>`;
        bar.classList.remove('hidden');
      } else {
        bar.classList.add('hidden');
      }
      if (target === 'form') {
        const warnEl = document.getElementById('f-stock-warn');
        if (warnEl) {
          if (state.form.op === 'out' && qty > 0) {
            const curStock = calcStats().stock;
            if (qty > curStock) {
              warnEl.innerHTML = `<svg class="ic ic-sm"><use href="#ic-waste"/></svg> <span>توجه: مقدار خروج (${fmtQty(qty)}) از موجودی فعلی (${fmtQty(curStock)} کارتن) بیشتر است!</span>`;
              warnEl.classList.remove('hidden');
            } else {
              warnEl.classList.add('hidden');
            }
          } else {
            warnEl.classList.add('hidden');
          }
        }
      }
    }

    /* =========================================================================
       ۶. فشرده‌سازی، مدیریت تصاویر و ویرایشگر آفلاین کراپ و چرخش عکس (نسخه ۵.۹.۰)
       ========================================================================= */
    async function readFileAsDataURL(file) {
      if (!file) throw new Error('no-file');
      // استفاده از ObjectURL + فشرده‌سازی اولیه برای جلوگیری از خطا و پر شدن رم هنگام عکاسی با دوربین اندروید
      const MAX_PRE_DIM = 1800;
      let objectUrl = null;
      try {
        objectUrl = URL.createObjectURL(file);
        const img = await new Promise((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = () => reject(new Error('img-decode'));
          i.src = objectUrl;
        });
        let sw = img.naturalWidth || img.width;
        let sh = img.naturalHeight || img.height;
        if (!sw || !sh) throw new Error('empty-dim');
        if (sw > MAX_PRE_DIM || sh > MAX_PRE_DIM) {
          const ratio = Math.min(MAX_PRE_DIM / sw, MAX_PRE_DIM / sh);
          sw = Math.max(1, Math.round(sw * ratio));
          sh = Math.max(1, Math.round(sh * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sw, sh);
        ctx.drawImage(img, 0, 0, sw, sh);
        return canvas.toDataURL('image/jpeg', 0.88);
      } catch (e) {
        // فال‌بک امن به FileReader در صورت عدم پشتیبانی
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('read'));
          reader.onload = (ev) => resolve(ev.target.result);
          reader.readAsDataURL(file);
        });
      } finally {
        if (objectUrl) {
          try { URL.revokeObjectURL(objectUrl); } catch (_) {}
        }
      }
    }

    function openImageCropper(srcDataUrl, opts = {}) {
      // بستن کیبورد و بازنشانی ارتفاع صفحه پس از بازگشت از دوربین/گالری اندروید
      try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (_) {}
      try {
        const root = document.documentElement;
        const h = window.innerHeight || (window.visualViewport && window.visualViewport.height) || 0;
        if (h > 240) {
          root.style.setProperty('--vvh', Math.round(h) + 'px');
          root.style.setProperty('--vvt', '0px');
        }
      } catch (_) {}

      const img = new Image();
      img.onerror = () => showToast('خطا در خواندن تصویر');
      img.onload = () => {
        const c = state.cropper;
        c.open = true;
        c.origImg = img;
        c.rotation = 0;
        c.defaultAspect = opts.defaultAspect || 'free';
        c.aspect = c.defaultAspect;
        c.maxDim = opts.maxDim || 1400;
        c.quality = opts.quality || 0.84;
        c.onConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
        c.drag = null;

        const modalEl = document.getElementById('crop-modal');
        document.getElementById('crop-modal-title').innerHTML =
          `<svg class="ic"><use href="#ic-crop"/></svg> ${escapeHtml(opts.title || 'ویرایش و برش تصویر')}`;
        modalEl.classList.remove('hidden');
        modalEl.scrollTop = 0;

        buildRotatedSourceCanvas();
        applyCropperAspectBox(c.aspect);
        syncCropperAspectBtns();
        bindCropperEvents();
        requestAnimationFrame(() => drawCropper());
        setTimeout(() => { if (state.cropper.open) drawCropper(); }, 280);
      };
      img.src = srcDataUrl;
    }

    function buildRotatedSourceCanvas() {
      const c = state.cropper;
      const img = c.origImg;
      if (!img) return;
      // مقیاس‌دهی اولیه برای جلوگیری از مصرف بیش‌ازحد رم روی گوشی‌های اندروید
      const MAX_WORK = 1800;
      let sw = img.naturalWidth || img.width;
      let sh = img.naturalHeight || img.height;
      if (sw > MAX_WORK || sh > MAX_WORK) {
        if (sw >= sh) { sh = Math.round(sh * MAX_WORK / sw); sw = MAX_WORK; }
        else { sw = Math.round(sw * MAX_WORK / sh); sh = MAX_WORK; }
      }
      const rot = ((c.rotation % 360) + 360) % 360;
      const swap = (rot === 90 || rot === 270);
      const off = document.createElement('canvas');
      off.width = swap ? sh : sw;
      off.height = swap ? sw : sh;
      const ctx = off.getContext('2d');
      ctx.translate(off.width / 2, off.height / 2);
      ctx.rotate(rot * Math.PI / 180);
      ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
      c.rotatedCanvas = off;
    }

    function getAspectRatioValue(key) {
      if (key === '4:3') return 4 / 3;
      if (key === '3:4') return 3 / 4;
      if (key === '1:1') return 1;
      return 0;
    }

    function applyCropperAspectBox(aspectKey) {
      const c = state.cropper;
      const off = c.rotatedCanvas;
      if (!off) return;
      const ratio = getAspectRatioValue(aspectKey);
      if (!ratio) {
        c.crop = { x: 0, y: 0, w: 1, h: 1 };
        return;
      }
      const imgRatio = off.width / off.height;
      let w = 1, h = 1;
      if (imgRatio > ratio) {
        h = 1;
        w = ratio / imgRatio;
      } else {
        w = 1;
        h = imgRatio / ratio;
      }
      c.crop = { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
    }

    function syncCropperAspectBtns() {
      const map = { 'free': 'crop-ar-free', '4:3': 'crop-ar-43', '3:4': 'crop-ar-34', '1:1': 'crop-ar-11' };
      Object.entries(map).forEach(([k, id]) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active', state.cropper.aspect === k);
      });
    }

    function setCropperAspect(aspectKey) {
      state.cropper.aspect = aspectKey;
      applyCropperAspectBox(aspectKey);
      syncCropperAspectBtns();
      drawCropper();
    }

    function rotateCropper(delta) {
      const c = state.cropper;
      c.rotation = ((c.rotation + delta) % 360 + 360) % 360;
      buildRotatedSourceCanvas();
      applyCropperAspectBox(c.aspect);
      drawCropper();
    }

    function resetCropper() {
      const c = state.cropper;
      c.rotation = 0;
      c.aspect = c.defaultAspect || 'free';
      buildRotatedSourceCanvas();
      applyCropperAspectBox(c.aspect);
      syncCropperAspectBtns();
      drawCropper();
    }

    function cancelCropper() {
      state.cropper.open = false;
      state.cropper.drag = null;
      state.cropper.onConfirm = null;
      state.cropper.origImg = null;
      if (state.cropper.rotatedCanvas) {
        try { state.cropper.rotatedCanvas.width = 1; state.cropper.rotatedCanvas.height = 1; } catch (_) {}
        state.cropper.rotatedCanvas = null;
      }
      document.getElementById('crop-modal').classList.add('hidden');
    }

    function confirmCropper() {
      const c = state.cropper;
      const off = c.rotatedCanvas;
      if (!off) return cancelCropper();
      try {
        const sx = Math.max(0, Math.round(c.crop.x * off.width));
        const sy = Math.max(0, Math.round(c.crop.y * off.height));
        const sw = Math.max(10, Math.min(off.width - sx, Math.round(c.crop.w * off.width)));
        const sh = Math.max(10, Math.min(off.height - sy, Math.round(c.crop.h * off.height)));

        let outW = sw, outH = sh;
        const maxD = c.maxDim || 1200;
        if (outW > maxD || outH > maxD) {
          if (outW >= outH) { outH = Math.round(outH * maxD / outW); outW = maxD; }
          else { outW = Math.round(outW * maxD / outH); outH = maxD; }
        }
        const outCanvas = document.createElement('canvas');
        outCanvas.width = outW;
        outCanvas.height = outH;
        const octx = outCanvas.getContext('2d');
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, outW, outH);
        octx.drawImage(off, sx, sy, sw, sh, 0, 0, outW, outH);

        let resultUrl = '';
        try {
          const wp = outCanvas.toDataURL('image/webp', Math.min(0.88, c.quality || 0.84));
          if (wp && wp.startsWith('data:image/webp')) resultUrl = wp;
        } catch (err) {}
        if (!resultUrl) resultUrl = outCanvas.toDataURL('image/jpeg', c.quality || 0.82);
        const cb = c.onConfirm;
        cancelCropper();
        if (cb) cb(resultUrl);
      } catch (e) {
        showToast('خطا در برش تصویر');
        cancelCropper();
      }
    }

    function drawCropper() {
      const c = state.cropper;
      const off = c.rotatedCanvas;
      const stage = document.getElementById('crop-stage');
      const canvas = document.getElementById('crop-canvas');
      if (!c.open || !off || !stage || !canvas) return;

      const rect = stage.getBoundingClientRect();
      const cw = Math.max(200, Math.floor(rect.width));
      const ch = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 3);

      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // محاسبه کادر نمایش تصویر با حاشیه امن ۱۶ پیکسل برای راحتی گرفتن گوشه‌ها با انگشت
      const pad = 16;
      const availW = Math.max(40, cw - pad * 2);
      const availH = Math.max(40, ch - pad * 2);
      const scale = Math.min(availW / off.width, availH / off.height);
      const dw = off.width * scale;
      const dh = off.height * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      c.dispRect = { x: dx, y: dy, w: dw, h: dh };

      // رسم تصویر اصلی
      ctx.drawImage(off, dx, dy, dw, dh);

      // مختصات کادر برش روی بوم نمایشی
      const bx = dx + c.crop.x * dw;
      const by = dy + c.crop.y * dh;
      const bw = c.crop.w * dw;
      const bh = c.crop.h * dh;

      // لایه تاریک بیرون کادر برش
      ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.fillRect(dx, dy, dw, Math.max(0, by - dy));
      ctx.fillRect(dx, by + bh, dw, Math.max(0, (dy + dh) - (by + bh)));
      ctx.fillRect(dx, by, Math.max(0, bx - dx), bh);
      ctx.fillRect(bx + bw, by, Math.max(0, (dx + dw) - (bx + bw)), bh);

      // خطوط راهنمای یک‌سوم (Rule of Thirds)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx + bw / 3, by); ctx.lineTo(bx + bw / 3, by + bh);
      ctx.moveTo(bx + (bw * 2) / 3, by); ctx.lineTo(bx + (bw * 2) / 3, by + bh);
      ctx.moveTo(bx, by + bh / 3); ctx.lineTo(bx + bw, by + bh / 3);
      ctx.moveTo(bx, by + (bh * 2) / 3); ctx.lineTo(bx + bw, by + (bh * 2) / 3);
      ctx.stroke();

      // کادر اصلی برش هم‌رنگ تم فعلی
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e5b887';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, bw, bh);

      // ۴ دستگیره گوشه لمسی و واضح
      const hLen = Math.min(20, bw / 3, bh / 3);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const corners = [
        [bx, by, 1, 1],
        [bx + bw, by, -1, 1],
        [bx, by + bh, 1, -1],
        [bx + bw, by + bh, -1, -1]
      ];
      corners.forEach(([px, py, sxDir, syDir]) => {
        ctx.beginPath();
        ctx.moveTo(px, py + syDir * hLen);
        ctx.lineTo(px, py);
        ctx.lineTo(px + sxDir * hLen, py);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function bindCropperEvents() {
      const c = state.cropper;
      if (c.bound) return;
      c.bound = true;
      const canvas = document.getElementById('crop-canvas');
      if (!canvas) return;

      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };

      canvas.addEventListener('pointerdown', (e) => {
        if (!c.open) return;
        e.preventDefault();
        const pt = getPos(e);
        const d = c.dispRect;
        const bx = d.x + c.crop.x * d.w;
        const by = d.y + c.crop.y * d.h;
        const bw = c.crop.w * d.w;
        const bh = c.crop.h * d.h;

        const hitR = 28;
        const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
        let mode = null;
        if (dist(pt.x, pt.y, bx, by) <= hitR) mode = 'nw';
        else if (dist(pt.x, pt.y, bx + bw, by) <= hitR) mode = 'ne';
        else if (dist(pt.x, pt.y, bx, by + bh) <= hitR) mode = 'sw';
        else if (dist(pt.x, pt.y, bx + bw, by + bh) <= hitR) mode = 'se';
        else if (pt.x >= bx && pt.x <= bx + bw && pt.y >= by && pt.y <= by + bh) mode = 'move';

        if (!mode) return;
        c.drag = { mode, startX: pt.x, startY: pt.y, startCrop: { ...c.crop } };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!c.open || !c.drag) return;
        e.preventDefault();
        const pt = getPos(e);
        const d = c.dispRect;
        if (d.w <= 0 || d.h <= 0) return;

        const dxN = (pt.x - c.drag.startX) / d.w;
        const dyN = (pt.y - c.drag.startY) / d.h;
        const sc = c.drag.startCrop;
        const minW = Math.min(0.45, 44 / d.w);
        const minH = Math.min(0.45, 44 / d.h);

        if (c.drag.mode === 'move') {
          c.crop.x = Math.max(0, Math.min(1 - sc.w, sc.x + dxN));
          c.crop.y = Math.max(0, Math.min(1 - sc.h, sc.y + dyN));
          drawCropper();
          return;
        }

        let left = sc.x, top = sc.y, right = sc.x + sc.w, bottom = sc.y + sc.h;
        const m = c.drag.mode;
        if (m.includes('w')) left = Math.max(0, Math.min(right - minW, sc.x + dxN));
        if (m.includes('e')) right = Math.min(1, Math.max(left + minW, sc.x + sc.w + dxN));
        if (m.includes('n')) top = Math.max(0, Math.min(bottom - minH, sc.y + dyN));
        if (m.includes('s')) bottom = Math.min(1, Math.max(top + minH, sc.y + sc.h + dyN));

        const targetRatio = getAspectRatioValue(c.aspect);
        if (targetRatio > 0 && c.rotatedCanvas) {
          const imgRatio = c.rotatedCanvas.width / c.rotatedCanvas.height;
          // در فضای نرمال‌شده: w / h = targetRatio / imgRatio
          const normRatio = targetRatio / imgRatio;
          let nw = right - left;
          let nh = nw / normRatio;
          if (nh < minH) { nh = minH; nw = nh * normRatio; }
          if (nw < minW) { nw = minW; nh = nw / normRatio; }

          if (m === 'se') {
            if (left + nw > 1) { nw = 1 - left; nh = nw / normRatio; }
            if (top + nh > 1) { nh = 1 - top; nw = nh * normRatio; }
            right = left + nw; bottom = top + nh;
          } else if (m === 'sw') {
            if (right - nw < 0) { nw = right; nh = nw / normRatio; }
            if (top + nh > 1) { nh = 1 - top; nw = nh * normRatio; }
            left = right - nw; bottom = top + nh;
          } else if (m === 'ne') {
            if (left + nw > 1) { nw = 1 - left; nh = nw / normRatio; }
            if (bottom - nh < 0) { nh = bottom; nw = nh * normRatio; }
            right = left + nw; top = bottom - nh;
          } else if (m === 'nw') {
            if (right - nw < 0) { nw = right; nh = nw / normRatio; }
            if (bottom - nh < 0) { nh = bottom; nw = nh * normRatio; }
            left = right - nw; top = bottom - nh;
          }
        }

        c.crop = { x: left, y: top, w: Math.max(minW, right - left), h: Math.max(minH, bottom - top) };
        drawCropper();
      });

      const endDrag = () => { c.drag = null; };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      window.addEventListener('resize', () => { if (state.cropper.open) drawCropper(); });
    }

    function getPhotoSlotTitle(slot, op) {
      if (slot === 'cargo') return 'عکس بار';
      if (slot === 'bill') return op === 'waste' ? 'عکس ضایعات' : 'بارنامه';
      if (slot === 'weighbridge') return 'باسکول';
      if (slot === 'exit') return 'برگه خروج';
      return 'تصویر';
    }

    async function handlePhotoUpload(scope, slot, input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      try {
        const rawUrl = await readFileAsDataURL(file);
        const op = scope === 'edit' ? (state.records.find(x => x.id === state.editId)?.op || 'in') : state.form.op;
        openImageCropper(rawUrl, {
          title: 'برش و چرخش — ' + getPhotoSlotTitle(slot, op),
          defaultAspect: 'free',
          maxDim: 1800,
          quality: 0.90,
          onConfirm: (croppedUrl) => {
            if (scope === 'edit') {
              state.editPhotos[slot] = croppedUrl;
              syncPhotoSlotUI('edit', slot);
            } else {
              state.form.photos[slot] = croppedUrl;
              if (state.form.outSourcePhotoKeys) delete state.form.outSourcePhotoKeys[slot];
              syncPhotoSlotUI('form', slot);
            }
            showToast('تصویر با موفقیت برش و ذخیره شد');
          }
        });
      } catch (e) { showToast('خطا در بارگذاری تصویر'); }
      try { input.value = ''; } catch (e) {}
    }

    function recropSlotPhoto(scope, slot) {
      const src = scope === 'edit' ? state.editPhotos[slot] : state.form.photos[slot];
      if (!src) return;
      const op = scope === 'edit' ? (state.records.find(x => x.id === state.editId)?.op || 'in') : state.form.op;
      openImageCropper(src, {
        title: 'برش و چرخش — ' + getPhotoSlotTitle(slot, op),
        defaultAspect: 'free',
        maxDim: 1800,
        quality: 0.90,
        onConfirm: (croppedUrl) => {
          if (scope === 'edit') {
            state.editPhotos[slot] = croppedUrl;
            syncPhotoSlotUI('edit', slot);
          } else {
            state.form.photos[slot] = croppedUrl;
            if (state.form.outSourcePhotoKeys) delete state.form.outSourcePhotoKeys[slot];
            syncPhotoSlotUI('form', slot);
          }
          showToast('ویرایش تصویر ذخیره شد');
        }
      });
    }

    function sanitizePhotoFileName(str) {
      const cleaned = toEnDigits(String(str || 'coopstock-photo'))
        .replace(/[\/:*?"<>|]+/g, '-')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      return (cleaned || 'coopstock-photo').slice(0, 72);
    }

    function convertDataUrlToJpg(dataUrl, quality = 0.92) {
      return new Promise((resolve) => {
        try {
          if (!dataUrl || typeof dataUrl !== 'string') return resolve(null);
          if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
            return resolve({ dataUrl, blob: dataUrlToBlob(dataUrl, 'image/jpeg') });
          }
          const img = new Image();
          img.onload = () => {
            try {
              const c = document.createElement('canvas');
              c.width = img.naturalWidth || img.width || 1000;
              c.height = img.naturalHeight || img.height || 1000;
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, c.width, c.height);
              ctx.drawImage(img, 0, 0, c.width, c.height);
              const jpgUrl = c.toDataURL('image/jpeg', quality);
              resolve({ dataUrl: jpgUrl, blob: dataUrlToBlob(jpgUrl, 'image/jpeg') });
            } catch (e) {
              resolve({ dataUrl, blob: dataUrlToBlob(dataUrl, 'image/jpeg') });
            }
          };
          img.onerror = () => resolve({ dataUrl, blob: dataUrlToBlob(dataUrl, 'image/jpeg') });
          img.src = dataUrl;
        } catch (e) {
          resolve(null);
        }
      });
    }

    async function downloadPhotoAsJpg(src, baseName, silent = false) {
      if (!src) { if (!silent) showToast('تصویر یافت نشد'); return false; }
      const conv = await convertDataUrlToJpg(src, 0.92);
      if (!conv || !conv.blob) { if (!silent) showToast('خطا در آماده‌سازی تصویر'); return false; }
      const fname = buildExportFileName(baseName || 'Photo', 'jpg');
      const url = URL.createObjectURL(conv.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (!silent) showToast('تصویر با فرمت JPG دانلود شد');
      return true;
    }

    async function fastImageDataUrlToJpgFile(src, filenameBase) {
      const fname = buildExportFileName(filenameBase || 'Photo', 'jpg');
      if (typeof src === 'string' && /^data:image\/jpe?g;base64,/i.test(src)) {
        const blob = dataUrlToBlob(src);
        if (blob) return new File([blob], fname, { type: 'image/jpeg' });
      }
      const conv = await convertDataUrlToJpg(src, 0.92);
      if (conv && conv.blob) return new File([conv.blob], fname, { type: 'image/jpeg' });
      return null;
    }

    async function shareSinglePhotoAsJpg(src, title, baseName) {
      if (!src) return showToast('تصویر یافت نشد');
      const file = await fastImageDataUrlToJpgFile(src, baseName || title || 'coopstock-photo');
      if (!file) return showToast('خطا در آماده‌سازی تصویر');
      try {
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title || 'CoopStock', text: title || '' });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      showToast('مرورگر از ارسال مستقیم پشتیبانی نکرد؛ از دکمه دانلود استفاده کنید');
    }

    async function downloadPhotoListAsJpg(items) {
      const valid = (items || []).filter(it => it && it.src);
      if (!valid.length) return showToast('تصویری برای دانلود وجود ندارد');
      showToast(`در حال دانلود ${fmtNum(valid.length)} تصویر (JPG)...`);
      for (let i = 0; i < valid.length; i++) {
        const it = valid[i];
        await downloadPhotoAsJpg(it.src, `Photo-${i + 1}`, true);
        if (i < valid.length - 1) await new Promise(res => setTimeout(res, 260));
      }
      showToast(`${fmtNum(valid.length)} تصویر با فرمت JPG ذخیره شد`);
    }

    let _activeGalleryShare = { title: '', text: '', items: [] };

    async function sharePhotoBatchNow(items, title, text) {
      const valid = (items || []).filter(it => it && it.src);
      if (!valid.length) return showToast('تصویری برای ارسال وجود ندارد');
      try {
        const files = [];
        for (let i = 0; i < valid.length; i++) {
          const it = valid[i];
          const f = await fastImageDataUrlToJpgFile(it.src, it.filename || `coopstock-${i + 1}`);
          if (f) files.push(f);
        }
        if (files.length && navigator.share && navigator.canShare && navigator.canShare({ files })) {
          await navigator.share({ files, title: title || 'مستندات CoopStock', text: text || title || '' });
          return true;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
      }
      showToast('ارسال مستقیم توسط مرورگر پشتیبانی نشد؛ از خروجی PDF یا دانلود استفاده کنید');
      return false;
    }

    function openSmartGalleryShareModal(items, title, text) {
      const valid = (items || []).filter(it => it && it.src);
      if (!valid.length) return showToast('تصویری برای ارسال وجود ندارد');
      _activeGalleryShare = { title: title || 'گالری مستندات CoopStock', text: text || title || '', items: valid };
      const batchSize = 8;
      const totalBatches = Math.ceil(valid.length / batchSize);
      const infoEl = document.getElementById('gsh-info');
      const batchEl = document.getElementById('gsh-batches');
      if (infoEl) {
        infoEl.innerHTML = `تعداد <strong class="mono" style="color:var(--text);">${fmtNum(valid.length)} عکس</strong> آماده ارسال است. به دلیل محدودیت سیستم‌عامل اندروید در ارسال هم‌زمان تعداد زیاد فایل، می‌توانید کل عکس‌ها را به‌صورت <strong>یک فایل PDF یکپارچه</strong> یا در <strong>دسته‌های ۸تایی</strong> بدون دانلود اضافه ارسال کنید.`;
      }
      if (batchEl) {
        const btns = [];
        for (let b = 0; b < totalBatches; b++) {
          const start = b * batchSize;
          const end = Math.min(valid.length, start + batchSize);
          btns.push(`<button type="button" class="btn btn-xs btn-in" onclick="shareActiveGalleryBatch(${b})"><svg class="ic ic-sm"><use href="#ic-share"/></svg> دسته ${fmtNum(b + 1)} (${fmtNum(start + 1)} تا ${fmtNum(end)})</button>`);
        }
        batchEl.innerHTML = btns.join('');
      }
      openModal('gallery-share-modal');
    }

    async function shareActiveGalleryBatch(batchIdx) {
      const batchSize = 8;
      const start = batchIdx * batchSize;
      const slice = (_activeGalleryShare.items || []).slice(start, start + batchSize);
      if (!slice.length) return;
      await sharePhotoBatchNow(slice, `${_activeGalleryShare.title} (${fmtNum(batchIdx + 1)})`, `${_activeGalleryShare.text} — بخش ${fmtNum(batchIdx + 1)}`);
    }

    function printActiveGalleryPDF() {
      const root = document.getElementById('print-report-root');
      const items = _activeGalleryShare.items || [];
      if (!root || !items.length) return showToast('تصویری برای چاپ وجود ندارد');
      const whName = state.activeWarehouseId === 'all' ? (state.businessProfile.name || 'کل انبارها') : getWhById(state.activeWarehouseId).name;
      root.innerHTML = `
        <div class="pr-header">
          <div class="pr-brand">
            <div>
              <div style="font-size:16px;font-weight:800;">${escapeHtml(_activeGalleryShare.title)}</div>
              <div style="font-size:11.5px;color:#4b5563;">${escapeHtml(whName)} • تعداد مستندات: ${fmtNum(items.length)} تصویر</div>
            </div>
          </div>
          <div style="text-align:left;font-size:11px;color:#4b5563;">تاریخ چاپ: ${formatDateForUI(getShamsiDateEn(0))}</div>
        </div>
        <div class="pr-photo-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
          ${items.map((ph, idx) => `
            <div class="pr-photo-item" style="break-inside:avoid;page-break-inside:avoid;">
              <img src="${ph.src}" alt="${escapeHtml(ph.cap || '')}" style="height:210px;object-fit:contain;background:#fff;" />
              <div class="pr-photo-cap">${fmtNum(idx + 1)}. ${escapeHtml(ph.cap || 'تصویر')}${ph.subCap ? ' • ' + escapeHtml(ph.subCap) : ''}</div>
            </div>`).join('')}
        </div>`;
      closeModal('gallery-share-modal');
      triggerCleanPdfPrint('Photos', 150);
    }

    function downloadActiveGalleryFromModal() {
      if (!_activeGalleryShare.items?.length) return;
      closeModal('gallery-share-modal');
      downloadPhotoListAsJpg(_activeGalleryShare.items);
    }

    async function sharePhotoListAsJpg(items, title, text) {
      const valid = (items || []).filter(it => it && it.src);
      if (!valid.length) return showToast('تصویری برای ارسال وجود ندارد');
      if (valid.length > 8) {
        openSmartGalleryShareModal(valid, title, text);
        return;
      }
      await sharePhotoBatchNow(valid, title, text);
    }

    const _pvZoom = { scale: 1, x: 0, y: 0, bound: false, pointers: new Map(), startDist: 0, startScale: 1, dragging: false, lastX: 0, lastY: 0, lastTapAt: 0 };

    function renderPhotoViewTransform() {
      const img = document.getElementById('photo-view-img');
      const stage = document.getElementById('photo-view-stage');
      const lbl = document.getElementById('pv-zoom-pct');
      if (_pvZoom.scale <= 1.01) { _pvZoom.scale = 1; _pvZoom.x = 0; _pvZoom.y = 0; }
      else if (stage) {
        const maxX = (stage.clientWidth * (_pvZoom.scale - 1)) / 2 + 40;
        const maxY = (stage.clientHeight * (_pvZoom.scale - 1)) / 2 + 40;
        _pvZoom.x = Math.max(-maxX, Math.min(maxX, _pvZoom.x));
        _pvZoom.y = Math.max(-maxY, Math.min(maxY, _pvZoom.y));
      }
      if (img) img.style.transform = `translate3d(${_pvZoom.x.toFixed(1)}px, ${_pvZoom.y.toFixed(1)}px, 0) scale(${_pvZoom.scale.toFixed(3)})`;
      if (stage) stage.classList.toggle('is-zoomed', _pvZoom.scale > 1.01);
      if (lbl) lbl.textContent = fmtNum(Math.round(_pvZoom.scale * 100)) + '٪';
    }

    function setPhotoViewZoom(nextScale) {
      _pvZoom.scale = Math.max(1, Math.min(4, Number(nextScale) || 1));
      renderPhotoViewTransform();
    }

    function stepPhotoViewZoom(delta) {
      setPhotoViewZoom(_pvZoom.scale + delta);
    }

    function resetPhotoViewZoom() {
      _pvZoom.scale = 1; _pvZoom.x = 0; _pvZoom.y = 0;
      renderPhotoViewTransform();
    }

    function bindPhotoViewZoomEvents() {
      if (_pvZoom.bound) return;
      const stage = document.getElementById('photo-view-stage');
      if (!stage) return;
      _pvZoom.bound = true;

      const getDist = () => {
        const pts = Array.from(_pvZoom.pointers.values());
        if (pts.length < 2) return 0;
        return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      };

      stage.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        stage.setPointerCapture(e.pointerId);
        _pvZoom.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (_pvZoom.pointers.size === 2) {
          _pvZoom.startDist = getDist();
          _pvZoom.startScale = _pvZoom.scale;
          _pvZoom.dragging = false;
          stage.classList.add('dragging');
        } else if (_pvZoom.pointers.size === 1) {
          const now = Date.now();
          if (now - _pvZoom.lastTapAt < 290) {
            _pvZoom.lastTapAt = 0;
            if (_pvZoom.scale > 1.2) resetPhotoViewZoom();
            else setPhotoViewZoom(2.25);
            return;
          }
          _pvZoom.lastTapAt = now;
          _pvZoom.dragging = true;
          _pvZoom.lastX = e.clientX;
          _pvZoom.lastY = e.clientY;
          stage.classList.add('dragging');
        }
      });

      stage.addEventListener('pointermove', (e) => {
        if (!_pvZoom.pointers.has(e.pointerId)) return;
        _pvZoom.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (_pvZoom.pointers.size === 2 && _pvZoom.startDist > 10) {
          const dist = getDist();
          setPhotoViewZoom(_pvZoom.startScale * (dist / _pvZoom.startDist));
        } else if (_pvZoom.dragging && _pvZoom.scale > 1.01) {
          _pvZoom.x += (e.clientX - _pvZoom.lastX);
          _pvZoom.y += (e.clientY - _pvZoom.lastY);
          _pvZoom.lastX = e.clientX;
          _pvZoom.lastY = e.clientY;
          renderPhotoViewTransform();
        }
      });

      const endPtr = (e) => {
        _pvZoom.pointers.delete(e.pointerId);
        if (_pvZoom.pointers.size < 2) _pvZoom.startDist = 0;
        if (_pvZoom.pointers.size === 0) {
          _pvZoom.dragging = false;
          stage.classList.remove('dragging');
        }
      };
      stage.addEventListener('pointerup', endPtr);
      stage.addEventListener('pointercancel', endPtr);

      stage.addEventListener('wheel', (e) => {
        e.preventDefault();
        stepPhotoViewZoom(e.deltaY < 0 ? 0.25 : -0.25);
      }, { passive: false });
    }

    // لمس روی پیش‌نمایش هر کارت گزارش PNG، آن را در نمایشگر زوم‌دار باز می‌کند
    document.addEventListener('click', (ev) => {
      const img = ev.target && ev.target.closest ? ev.target.closest('.eod-preview-wrap img') : null;
      if (img && img.src && img.src.startsWith('data:image')) {
        openPhotoViewerDirect(img.src, img.alt || 'پیش‌نمایش گزارش', 'coopstock-report');
      }
    });

    function openPhotoViewerDirect(src, title, filename) {
      if (!src) return showToast('تصویر یافت نشد');
      state.photoView = {
        src,
        title: title || 'مشاهده تصویر',
        filename: filename || title || `coopstock-${Date.now()}`
      };
      document.getElementById('photo-view-title').innerHTML = `<svg class="ic ic-sm"><use href="#ic-image"/></svg> ${escapeHtml(state.photoView.title)}`;
      document.getElementById('photo-view-img').src = src;
      resetPhotoViewZoom();
      bindPhotoViewZoomEvents();
      document.getElementById('photo-view-modal').classList.remove('hidden');
    }

    function downloadActiveViewedPhoto() {
      if (!state.photoView?.src) return showToast('تصویری انتخاب نشده است');
      downloadPhotoAsJpg(state.photoView.src, state.photoView.filename || state.photoView.title);
    }

    function shareActiveViewedPhoto() {
      if (!state.photoView?.src) return showToast('تصویری انتخاب نشده است');
      shareSinglePhotoAsJpg(state.photoView.src, state.photoView.title, state.photoView.filename);
    }

    function downloadPhotoByKey(key, filename) {
      const src = state.photos[key];
      if (!src) return showToast('تصویر یافت نشد');
      downloadPhotoAsJpg(src, filename || 'coopstock-photo');
    }

    function sharePhotoByKey(key, title, filename) {
      const src = state.photos[key];
      if (!src) return showToast('تصویر یافت نشد');
      shareSinglePhotoAsJpg(src, title || 'مستندات CoopStock', filename || title);
    }

    function buildRecordPhotoFileName(r, cap) {
      const opSlug = r?.op === 'in' ? 'In' : r?.op === 'out' ? 'Out' : r?.op === 'transfer' ? 'Transfer' : r?.op === 'move' ? 'Move' : 'Waste';
      const idxMatch = String(cap || '').match(/^(\d+)/);
      return idxMatch ? `Photo-${opSlug}-${idxMatch[1]}` : `Photo-${opSlug}`;
    }

    function downloadRecordAllPhotos(recordId) {
      const r = state.records.find(x => x.id === recordId);
      if (!r) return;
      const attached = getRecordAttachedPhotos(r).filter(p => !opts.cargoOnly || p.slot === 'cargo');
      if (!attached.length) return showToast('تصویری برای این ثبت وجود ندارد');
      const items = attached.map((p, idx) => ({
        src: p.src,
        filename: buildRecordPhotoFileName(r, `${idx + 1}-${p.cap}`)
      }));
      downloadPhotoListAsJpg(items);
    }

    function shareRecordAllPhotosDirect(recordId) {
      const r = state.records.find(x => x.id === recordId);
      if (!r) return;
      const attached = getRecordAttachedPhotos(r);
      if (!attached.length) return showToast('تصویری برای این ثبت وجود ندارد');
      const items = attached.map((p, idx) => ({
        src: p.src,
        filename: buildRecordPhotoFileName(r, `${idx + 1}-${p.cap}`)
      }));
      const opLbl = r.op === 'in' ? 'ورود بار' : r.op === 'out' ? 'خروج بار' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابه‌جایی' : 'ضایعات';
      const party = [r.driver, r.buyer, r.farm].filter(Boolean).join(' • ');
      const caption = `📸 مستندات ${opLbl} — ${formatDateForUI(r.date)}${party ? ' (' + party + ')' : ''}`;
      sharePhotoListAsJpg(items, caption, caption);
    }

    function collectEntityPhotos(recs = [], pays = [], entityLabel = '', opts = {}) {
      const items = [];
      for (const r of (recs || [])) {
        const attached = getRecordAttachedPhotos(r);
        attached.forEach((p, idx) => {
          const opLbl = r.op === 'in' ? 'ورود' : r.op === 'out' ? 'خروج' : r.op === 'transfer' ? 'انتقال' : r.op === 'move' ? 'جابه‌جایی' : 'ضایعات';
          const dateUi = formatDateForUI(r.date);
          items.push({
            key: p.key,
            src: p.src,
            cap: p.cap,
            subCap: `${opLbl} • ${dateUi}`,
            title: `${p.cap} (${opLbl} ${dateUi}${entityLabel ? ' — ' + entityLabel : ''})`,
            filename: buildRecordPhotoFileName(r, `${p.cap}-${idx + 1}`)
          });
        });
      }
      for (const p of (pays || [])) {
        if (p && p.photoKey && state.photos[p.photoKey]) {
          const dateUi = formatDateForUI(p.date);
          const dStr = normDateEn(p.date).replace(/\//g, '-');
          const who = p.target === 'driver' ? (p.driver || entityLabel) : (entityLabel || 'کارگران');
          items.push({
            key: p.photoKey,
            src: state.photos[p.photoKey],
            cap: 'فیش واریزی',
            subCap: `${fmtNum(p.amount)} ت • ${dateUi}`,
            title: `فیش واریزی ${who} (${dateUi})`,
            filename: `${dStr}-فیش-واریزی-${who}`
          });
        }
      }
      return items;
    }

    function buildEntityPhotoGalleryHTML(galleryId, photos, headingTitle) {
      state.entityGalleries[galleryId] = { title: headingTitle, items: photos };
      if (!photos.length) {
        return `<div style="font-size:0.7188rem;color:var(--text-muted);text-align:center;padding:10px;background:var(--input-bg);border-radius:11px;border:1px dashed var(--border);">${t('هنوز تصویری برای این پرونده ثبت نشده است.', 'No photos attached yet.', 'Henüz fotoğraf eklenmemiş.')}</div>`;
      }
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="font-size:0.75rem;font-weight:800;display:inline-flex;align-items:center;gap:5px;"><svg class="ic ic-sm" style="color:var(--accent);"><use href="#ic-image"/></svg> ${escapeHtml(headingTitle)} (${fmtNum(photos.length)})</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-primary" onclick="downloadEntityGallery('${galleryId}')"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود همه (JPG)</button>
            <button type="button" class="btn btn-xs btn-in" onclick="shareEntityGallery('${galleryId}')"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال همه</button>
          </div>
        </div>
        <div class="preview-gallery">
          ${photos.map((ph, idx) => `
            <div class="preview-photo-card">
              <img src="${ph.src}" alt="${escapeHtml(ph.cap)}" onclick="openEntityGalleryPhoto('${galleryId}', ${idx})" />
              <div class="preview-photo-cap" onclick="openEntityGalleryPhoto('${galleryId}', ${idx})">${escapeHtml(ph.cap)} • <span class="mono" style="color:var(--text-muted);font-size:0.625rem;">${escapeHtml(ph.subCap)}</span></div>
              <div class="preview-photo-actions-bar">
                <button type="button" class="btn btn-xs btn-secondary" onclick="event.stopPropagation(); downloadEntityGalleryPhoto('${galleryId}', ${idx})"><svg class="ic ic-sm"><use href="#ic-download"/></svg> دانلود</button>
                <button type="button" class="btn btn-xs btn-in" onclick="event.stopPropagation(); shareEntityGalleryPhoto('${galleryId}', ${idx})"><svg class="ic ic-sm"><use href="#ic-share"/></svg> ارسال</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    function openEntityGalleryPhoto(galleryId, idx) {
      const ph = state.entityGalleries[galleryId]?.items?.[idx];
      if (!ph) return;
      openPhotoViewerDirect(ph.src, ph.title, ph.filename);
    }
    function downloadEntityGalleryPhoto(galleryId, idx) {
      const ph = state.entityGalleries[galleryId]?.items?.[idx];
      if (!ph) return;
      downloadPhotoAsJpg(ph.src, ph.filename);
    }
    function shareEntityGalleryPhoto(galleryId, idx) {
      const ph = state.entityGalleries[galleryId]?.items?.[idx];
      if (!ph) return;
      shareSinglePhotoAsJpg(ph.src, ph.title, ph.filename);
    }
    function downloadEntityGallery(galleryId) {
      const g = state.entityGalleries[galleryId];
      if (!g || !g.items?.length) return showToast('تصویری برای دانلود وجود ندارد');
      downloadPhotoListAsJpg(g.items);
    }
    function shareEntityGallery(galleryId) {
      const g = state.entityGalleries[galleryId];
      if (!g || !g.items?.length) return showToast('تصویری برای ارسال وجود ندارد');
      sharePhotoListAsJpg(g.items, g.title, `📸 ${g.title} (${fmtNum(g.items.length)} عکس)`);
    }

    function viewInlinePhoto(scope, slot) {
      const src = scope === 'edit' ? state.editPhotos[slot] : scope === 'pay' ? state.payModal.photo : state.form.photos[slot];
      if (!src) return;
      const title = scope === 'pay' ? 'عکس فیش' : getPhotoSlotTitle(slot, scope === 'edit' ? state.editOp : state.form.op);
      openPhotoViewerDirect(src, title, `${getShamsiDateEn(0).replace(/\//g, '-')}-${title}`);
    }

    function syncPhotoSlotUI(scope, slot) {
      // پشتیبانی از فراخوانی قدیمی تک‌آرگومانی (slot)
      if (!slot) { slot = scope; scope = 'form'; }
      const prev = document.getElementById(`prev-${scope}-${slot}`);
      if (!prev) return;
      const src = scope === 'edit' ? state.editPhotos[slot] : state.form.photos[slot];
      if (src) {
        prev.innerHTML = `
          <img src="${src}" alt="تصویر"/>
          <div class="photo-preview-actions">
            <div>
              <button type="button" class="btn btn-xs btn-secondary" onclick="viewInlinePhoto('${scope}','${slot}')"><svg class="ic ic-sm"><use href="#ic-zoom"/></svg></button>
              <button type="button" class="btn btn-xs btn-primary" onclick="recropSlotPhoto('${scope}','${slot}')"><svg class="ic ic-sm"><use href="#ic-crop"/></svg> برش و چرخش</button>
            </div>
            <div>
              <button type="button" class="btn btn-xs btn-out" onclick="removeScopedPhoto('${scope}','${slot}')">حذف</button>
            </div>
          </div>`;
        prev.classList.remove('hidden');
      } else {
        prev.innerHTML = '';
        prev.classList.add('hidden');
      }
    }
    function removeScopedPhoto(scope, slot) {
      if (scope === 'edit') { state.editPhotos[slot] = ''; syncPhotoSlotUI('edit', slot); }
      else {
        state.form.photos[slot] = '';
        if (state.form.outSourcePhotoKeys) delete state.form.outSourcePhotoKeys[slot];
        syncPhotoSlotUI('form', slot);
      }
    }
    function viewPhotoByKey(key, title, filename) {
      const src = state.photos[key];
      if (!src) return showToast('تصویر یافت نشد');
      openPhotoViewerDirect(src, title || 'مشاهده تصویر', filename || title || `coopstock-${Date.now()}`);
    }

    /* =========================================================================
       ۷. فرم ثبت (ورود / خروج / ضایعات)
       ========================================================================= */
    function setOpType(op) {
      state.form.op = op;
      document.getElementById('op-btn-in').className = 'seg-btn ' + (op === 'in' ? 'active-in' : '');
      document.getElementById('op-btn-out').className = 'seg-btn ' + (op === 'out' ? 'active-out' : '');
      document.getElementById('op-btn-transfer').className = 'seg-btn ' + (op === 'transfer' ? 'active-transfer' : '');
      document.getElementById('op-btn-move').className = 'seg-btn ' + (op === 'move' ? 'active-move' : '');
      document.getElementById('op-btn-waste').className = 'seg-btn ' + (op === 'waste' ? 'active-waste' : '');
      const activeOpBtn = document.getElementById('op-btn-' + op);
      const opTabsWrap = document.getElementById('entry-op-tabs');
      if (activeOpBtn && opTabsWrap && opTabsWrap.scrollWidth > opTabsWrap.clientWidth) {
        const targetScroll = activeOpBtn.offsetLeft - (opTabsWrap.clientWidth - activeOpBtn.offsetWidth) / 2;
        try {
          opTabsWrap.scrollTo({ left: targetScroll, behavior: getEffectiveMotionLevel() === 'off' ? 'auto' : 'smooth' });
        } catch (e) {
          opTabsWrap.scrollLeft = targetScroll;
        }
      }

      const isWaste = op === 'waste';
      const isOut = op === 'out';
      const isTransfer = op === 'transfer';
      const isMove = op === 'move';
      document.getElementById('f-move-info')?.classList.toggle('hidden', !isMove);
      document.getElementById('f-submit-receipt-btn')?.classList.toggle('hidden', isWaste);
      const qtyLbl = document.getElementById('f-qty-lbl');
      if (qtyLbl) qtyLbl.textContent = isMove ? 'تعداد کارتن (اختیاری)' : 'تعداد کارتن';
      document.getElementById('f-normal-qty-row').classList.toggle('hidden', isWaste);
      document.getElementById('f-price-row')?.classList.toggle('hidden', isWaste || isTransfer || isMove);
      document.getElementById('f-exp-row')?.classList.toggle('hidden', op !== 'in');
      document.getElementById('f-waste-box').classList.toggle('hidden', !isWaste);
      document.getElementById('f-transfer-box')?.classList.toggle('hidden', !isTransfer);
      const showSourceLink = isOut || isTransfer || isMove;
      document.getElementById('f-out-source-box')?.classList.toggle('hidden', !showSourceLink);
      if (typeof toggleOutSourceHelp === 'function') toggleOutSourceHelp(null, false);
      if (showSourceLink && typeof syncOutSourceUI === 'function') syncOutSourceUI();
      document.getElementById('f-wh-select-wrap')?.classList.toggle('hidden', isTransfer || state.warehouses.length <= 1);
      document.getElementById('f-vehicle-section').classList.toggle('hidden', isWaste);
      document.getElementById('f-vbrand-box')?.classList.toggle('hidden', isMove);
      document.getElementById('f-finance-section').classList.toggle('hidden', isWaste);
      document.getElementById('f-driver-field')?.classList.toggle('hidden', isWaste || isMove);
      document.getElementById('f-plate-field')?.classList.toggle('hidden', isWaste || isMove);
      document.getElementById('f-in-party-row')?.classList.toggle('hidden', isOut || isWaste || isTransfer || isMove);
      document.getElementById('f-buyer-wrap')?.classList.toggle('hidden', !isOut);
      document.getElementById('f-freight-field')?.classList.toggle('hidden', isOut || isMove);
      document.getElementById('f-finance-section')?.classList.toggle('grid-2', !(isOut || isMove));
      if (isWaste) {
        syncWasteModeUI();
      } else {
        document.getElementById('f-card-vehicle-cargo')?.classList.remove('hidden');
      }
      if (isTransfer) renderTransferWhPickers();

      // ساختار دقیق تصاویر: ورود (خود بار + بارنامه + باسکول) | خروج (خود بار + برگه خروج) | انتقال (خود بار + حواله انتقالی) | جابه‌جایی (خود بار) | ضایعات (خود بار + عکس ضایعات)
      document.getElementById('slot-form-bill').classList.toggle('hidden', isOut || isMove);
      document.getElementById('lbl-form-bill').textContent = op === 'waste' ? 'عکس ضایعات' : op === 'transfer' ? 'بارنامه' : 'بارنامه';
      document.getElementById('slot-form-weighbridge').classList.toggle('hidden', op !== 'in' && op !== 'out' && op !== 'transfer' && !(op === 'move' && !!state.form.photos.weighbridge));
      document.getElementById('slot-form-exit').classList.toggle('hidden', op !== 'out');

      const btn = document.getElementById('f-submit-btn');
      if (op === 'in') { btn.className = 'btn btn-in btn-full'; btn.innerHTML = '<svg class="ic"><use href="#ic-in"/></svg> ثبت ورود'; }
      else if (op === 'out') { btn.className = 'btn btn-out btn-full'; btn.innerHTML = '<svg class="ic"><use href="#ic-out"/></svg> ثبت خروج'; }
      else if (op === 'transfer') { btn.className = 'btn btn-primary btn-full'; btn.innerHTML = '<svg class="ic"><use href="#ic-transfer"/></svg> ثبت انتقال'; }
      else if (op === 'move') { btn.className = 'btn btn-move btn-full'; btn.innerHTML = '<svg class="ic"><use href="#ic-move"/></svg> ثبت جابجایی'; }
      else { btn.className = 'btn btn-waste btn-full'; btn.innerHTML = '<svg class="ic"><use href="#ic-waste"/></svg> ثبت ضایعات'; }
      updateLiveWeightBar('form');
    }

    function renderTransferWhPickers() {
      const needEl = document.getElementById('f-transfer-need-wh');
      const pickEl = document.getElementById('f-transfer-pickers');
      if (!needEl || !pickEl) return;
      if (state.warehouses.length < 2) {
        needEl.classList.remove('hidden');
        pickEl.classList.add('hidden');
        return;
      }
      needEl.classList.add('hidden');
      pickEl.classList.remove('hidden');
      if (!state.form.transferFromWhId || !state.warehouses.some(w => w.id === state.form.transferFromWhId)) {
        state.form.transferFromWhId = state.activeWarehouseId === 'all' ? state.warehouses[0].id : state.activeWarehouseId;
      }
      if (!state.form.transferToWhId || state.form.transferToWhId === state.form.transferFromWhId || !state.warehouses.some(w => w.id === state.form.transferToWhId)) {
        const other = state.warehouses.find(w => w.id !== state.form.transferFromWhId);
        state.form.transferToWhId = other ? other.id : state.warehouses[0].id;
      }
      document.getElementById('f-tr-from-grid').innerHTML = state.warehouses.map(w => `
        <button type="button" class="choice-btn ${state.form.transferFromWhId === w.id ? 'active' : ''}" onclick="setTransferWh('from','${w.id}')">${escapeHtml(w.name)}</button>`).join('');
      document.getElementById('f-tr-to-grid').innerHTML = state.warehouses.map(w => `
        <button type="button" class="choice-btn ${state.form.transferToWhId === w.id ? 'active' : ''}" onclick="setTransferWh('to','${w.id}')">${escapeHtml(w.name)}</button>`).join('');
      if (state.form.op === 'transfer' && typeof syncOutSourceUI === 'function') syncOutSourceUI();
    }
    function setTransferWh(side, whId) {
      if (side === 'from') {
        state.form.transferFromWhId = whId;
        if (state.form.transferToWhId === whId) {
          const other = state.warehouses.find(w => w.id !== whId);
          if (other) state.form.transferToWhId = other.id;
        }
        if (typeof pruneMismatchedOutSourceLots === 'function') {
          pruneMismatchedOutSourceLots(whId);
        }
      } else {
        state.form.transferToWhId = whId;
        if (state.form.transferFromWhId === whId) {
          const other = state.warehouses.find(w => w.id !== whId);
          if (other) state.form.transferFromWhId = other.id;
        }
      }
      renderTransferWhPickers();
    }

    function renderFormChoiceGrids() {
      document.getElementById('f-vcat-grid').innerHTML = VEHICLE_CATS.map(v => `
        <button type="button" class="choice-btn ${state.form.vehicleCat === v.id ? 'active' : ''}" onclick="selectFormVehicleCat('${v.id}')">
          <svg class="ic ic-sm"><use href="#ic-truck"/></svg> ${v.label}
        </button>`).join('');
      const catObj = VEHICLE_CATS.find(x => x.id === state.form.vehicleCat) || VEHICLE_CATS[0];
      document.getElementById('f-vbrand-label').textContent = `انتخاب مدل ${catObj.label}:`;
      document.getElementById('f-vbrand-grid').innerHTML = (VEHICLE_BRANDS[state.form.vehicleCat] || []).map(b => `
        <button type="button" class="choice-btn ltr ${state.form.vehicleBrand === b ? 'active' : ''}" onclick="selectFormVehicleBrand('${b}')">${b}</button>`).join('');
      document.getElementById('f-cargo-grid').innerHTML = CARGO_TYPES.map(c => `
        <button type="button" class="choice-btn ${state.form.cargo === c ? 'active' : ''}" onclick="selectFormCargo('${c}')">${c}</button>`).join('');
    }
    function selectFormVehicleCat(cat, keepBrand = false) {
      state.form.vehicleCat = cat;
      if (!keepBrand || !(VEHICLE_BRANDS[cat] || []).includes(state.form.vehicleBrand)) {
        state.form.vehicleBrand = VEHICLE_BRANDS[cat][0];
      }
      const rate = (state.settings.rates && state.settings.rates[cat]) || 1500000;
      document.getElementById('f-worker-cost').value = fmtNum(rate);
      renderFormChoiceGrids();
    }
    function selectFormVehicleBrand(brand) { state.form.vehicleBrand = brand; renderFormChoiceGrids(); }
    function selectFormCargo(c) { state.form.cargo = c; renderFormChoiceGrids(); }
    function toggleFormPaid(which) {
      if (which === 'worker') state.form.workerPaid = !state.form.workerPaid;
      else state.form.freightPaid = !state.form.freightPaid;
      syncFormPaidBtns();
    }
    function syncFormPaidBtns() {
      const wb = document.getElementById('f-worker-paid-btn');
      const fb = document.getElementById('f-freight-paid-btn');
      wb.className = 'btn btn-xs ' + (state.form.workerPaid ? 'btn-in' : 'btn-waste');
      wb.textContent = state.form.workerPaid ? 'وضعیت: تسویه شده' : 'وضعیت: بدهکار';
      fb.className = 'btn btn-xs ' + (state.form.freightPaid ? 'btn-in' : 'btn-waste');
      fb.textContent = state.form.freightPaid ? 'وضعیت: تسویه شده' : 'وضعیت: بدهکار';
    }

    function setWasteMode(mode) {
      state.form.wasteMode = mode;
      syncWasteModeUI();
      updateLiveWeightBar('form');
    }
    function syncWasteModeUI() {
      const isLinked = state.form.wasteMode === 'linked';
      document.getElementById('fw-mode-linked')?.classList.toggle('active', isLinked);
      document.getElementById('fw-mode-general')?.classList.toggle('active', !isLinked);
      document.getElementById('fw-linked-area')?.classList.toggle('hidden', !isLinked);
      if (state.form.op === 'waste') {
        document.getElementById('f-card-vehicle-cargo')?.classList.toggle('hidden', isLinked);
      }
      const ref = isLinked && state.form.wasteRefId ? state.records.find(x => x.id === state.form.wasteRefId) : null;
      const sumEl = document.getElementById('fw-ref-summary');
      const wField = document.getElementById('f-weight-waste-field');
      const wlRow = document.getElementById('f-waste-weight-loss-row');
      if (isLinked && ref) {
        const refOpTxt = ref.op === 'in' ? 'ورود' : 'خروج';
        const refParty = ref.op === 'out'
          ? (ref.buyer ? 'خریدار: ' + escapeHtml(ref.buyer) : '')
          : [ref.farm ? 'مرغداری: ' + escapeHtml(ref.farm) : '', ref.seller ? 'واسطه: ' + escapeHtml(ref.seller) : ''].filter(Boolean).join(' | ');
        if (sumEl) {
          sumEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <span class="badge ${ref.op==='in'?'badge-in':'badge-out'}">${refOpTxt} ${fmtQty(ref.qty)} کارتن</span>
                <span class="badge">${escapeHtml(ref.cargo || 'ساده')}</span>
                ${ref.weight ? `<span class="badge mono">${fmtQty(ref.weight)} کیلو</span>` : ''}
              </div>
              <button type="button" class="btn btn-xs btn-out" onclick="clearWasteRef()">حذف اتصال</button>
            </div>
            <div style="color:var(--text-muted);">
              ${toFaDigits(ref.date)}${ref.driver ? ' | راننده: <strong>' + escapeHtml(ref.driver) + '</strong>' : ''}${ref.plate ? ' | <span class="ltr">' + escapeHtml(toFaDigits(ref.plate)) + '</span>' : ''}
            </div>
            ${refParty ? `<div style="color:var(--text-muted);">${refParty}</div>` : ''}`;
          sumEl.classList.remove('hidden');
        }
        if (ref.weight) {
          document.getElementById('f-weight-waste').value = toFaDigits(ref.weight);
          wField?.classList.add('hidden');
          wlRow?.classList.remove('grid-2');
        } else {
          wField?.classList.remove('hidden');
          wlRow?.classList.add('grid-2');
        }
      } else {
        if (sumEl) { sumEl.innerHTML = ''; sumEl.classList.add('hidden'); }
        wField?.classList.remove('hidden');
        wlRow?.classList.add('grid-2');
      }
    }
    function openWasteRefModal() {
      const sEl = document.getElementById('wref-search');
      if (sEl) sEl.value = '';
      setWasteRefFilter('all');
      document.getElementById('waste-ref-modal').classList.remove('hidden');
    }
    function setWasteRefFilter(f) {
      state.form.wasteRefFilter = f;
      ['all', 'in', 'out'].forEach(k => {
        const b = document.getElementById('wref-f-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderWasteRefList();
    }
    function renderWasteRefList() {
      const box = document.getElementById('wref-list');
      if (!box) return;
      const q = normalizeFaText(document.getElementById('wref-search')?.value || '');
      const f = state.form.wasteRefFilter || 'all';
      const list = state.records.filter(r => {
        if (!r || (r.op !== 'in' && r.op !== 'out')) return false;
        if (f !== 'all' && r.op !== f) return false;
        if (q) {
          const hay = normalizeFaText(`${r.driver||''} ${r.plate||''} ${r.farm||''} ${r.buyer||''} ${r.cargo||''} ${r.date||''} ${r.exitSlipNo||''}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      }).slice(0, 30);
      if (!list.length) {
        box.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:16px;">بار ورودی یا خروجی یافت نشد.</div>';
        return;
      }
      box.innerHTML = list.map(r => `
        <button type="button" class="tx-card ${r.op==='in'?'tx-in':'tx-out'}" style="text-align:right;width:100%;" onclick="selectWasteRef('${r.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;width:100%;">
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="badge ${r.op==='in'?'badge-in':'badge-out'}">${r.op==='in'?'ورود':'خروج'} ${fmtQty(r.qty)} کارتن</span>
              <span class="badge">${escapeHtml(r.cargo || 'ساده')}</span>
              ${r.weight ? `<span class="badge mono">${fmtQty(r.weight)} ک</span>` : ''}
            </div>
            <span class="ltr mono" style="font-size:0.6875rem;color:var(--text-muted);">${toFaDigits(r.date)} • ${toFaDigits(r.time || '')}</span>
          </div>
          <div style="font-size:0.7188rem;color:var(--text-muted);width:100%;">
            ${[r.driver ? 'راننده: ' + escapeHtml(r.driver) : '', r.plate ? escapeHtml(formatPlateDisplay(r.plate)) : '', r.buyer ? 'خریدار: ' + escapeHtml(r.buyer) : '', r.farm ? 'مرغداری: ' + escapeHtml(r.farm) : ''].filter(Boolean).join(' | ') || 'بدون مشخصات تکمیلی'}
          </div>
        </button>`).join('');
    }
    function selectWasteRef(id) {
      state.form.wasteRefId = id;
      closeModal('waste-ref-modal');
      syncWasteModeUI();
      updateLiveWeightBar('form');
      showToast('بار مرتبط با ضایعات انتخاب شد');
    }
    function clearWasteRef() {
      state.form.wasteRefId = '';
      document.getElementById('f-weight-waste').value = '';
      syncWasteModeUI();
      updateLiveWeightBar('form');
    }

    /* =========================================================================
       اتصال بار خروجی به بار ورودی مرجع (تکمیل خودکار بار و عکس‌های بار/باسکول)
       ========================================================================= */
    function getInboundRemainingQty(inRec) {
      if (!inRec || inRec.op !== 'in') return 0;
      const orig = Number(inRec.qty) || 0;
      let used = 0;
      (state.records || []).forEach(r => {
        if (!r) return;
        if (Array.isArray(r.refLots) && r.refLots.length) {
          const hit = r.refLots.find(l => l && l.id === inRec.id);
          if (hit) {
            if (r.op === 'out' || r.op === 'transfer' || r.op === 'move') used += Number(hit.qty) || 0;
            else if (r.op === 'waste' && r.deductStock !== false) used += Number(hit.qty) || 0;
          }
          return;
        }
        if (r.refRecordId !== inRec.id) return;
        if (r.op === 'out' || r.op === 'transfer') used += Number(r.qty) || 0;
        else if (r.op === 'waste' && r.deductStock !== false) used += (getRecordWasteEggs(r) / 180);
      });
      return Math.max(0, Math.round((orig - used) * 100) / 100);
    }

    function getScopedInboundLots() {
      const op = state.form.op;
      const targetWh = (op === 'transfer' && state.form.transferFromWhId)
        ? state.form.transferFromWhId
        : (state.form.entryWhId || (state.activeWarehouseId === 'all' ? '' : state.activeWarehouseId));
      return (state.records || [])
        .filter(r => r && r.op === 'in' && (!targetWh || r.warehouseId === targetWh))
        .map(r => ({ rec: r, remQty: getInboundRemainingQty(r) }));
    }

    function getSelectedOutSourceLots() {
      if (!Array.isArray(state.form.outSourceLots)) state.form.outSourceLots = [];
      return state.form.outSourceLots;
    }

    function pruneMismatchedOutSourceLots(targetWhId) {
      if (!targetWhId) return;
      const lots = getSelectedOutSourceLots();
      if (!lots.length) return;
      const kept = lots.filter(item => {
        const src = (state.records || []).find(x => x && x.id === item.id && x.op === 'in');
        return src && (!src.warehouseId || src.warehouseId === targetWhId);
      });
      if (kept.length !== lots.length) {
        if (!kept.length) {
          clearOutSourceRef(true);
        } else {
          state.form.outSourceLots = kept;
          applyAggregatedOutSourceFields(true);
          syncOutSourceUI();
        }
      }
    }

    function applyAggregatedOutSourceFields(syncMedia = true) {
      const lots = getSelectedOutSourceLots();
      state.form.outSourceId = lots.length ? lots[0].id : '';
      if (!lots.length) return;

      let totalCartons = 0;
      let weightedKgSum = 0;
      let weightedCartons = 0;
      const resolvedRefs = [];

      lots.forEach(item => {
        const ref = (state.records || []).find(x => x && x.id === item.id && x.op === 'in');
        if (!ref) return;
        const q = Math.max(0, Number(item.qty) || 0);
        totalCartons += q;
        const w = parseNum(ref.weight);
        if (w > 0 && q > 0) {
          weightedKgSum += w * q;
          weightedCartons += q;
        }
        resolvedRefs.push(ref);
      });

      totalCartons = Math.round(totalCartons * 100) / 100;
      const qtyEl = document.getElementById('f-qty');
      if (qtyEl) qtyEl.value = totalCartons > 0 ? fmtQty(totalCartons) : '۰';

      const wEl = document.getElementById('f-weight');
      if (wEl && weightedCartons > 0) {
        const avgW = Math.round((weightedKgSum / weightedCartons) * 100) / 100;
        wEl.value = toFaDigits(String(avgW));
      }

      if (resolvedRefs.length && resolvedRefs[0].cargo) {
        const distinctCargos = [...new Set(resolvedRefs.map(r => r.cargo).filter(Boolean))];
        if (distinctCargos.length === 1) {
          state.form.cargo = distinctCargos[0];
          if (typeof renderFormChoiceGrids === 'function') renderFormChoiceGrids();
        }
      }

      if (syncMedia) {
        if (!state.form.outSourcePhotoKeys) state.form.outSourcePhotoKeys = {};
        ['cargo', 'weighbridge'].forEach(slot => {
          if (state.form.photos[slot] && !state.form.outSourcePhotoKeys[slot]) return;
          const donor = resolvedRefs.find(r => r.photoKeys && r.photoKeys[slot] && state.photos[r.photoKeys[slot]]);
          if (donor) {
            const pk = donor.photoKeys[slot];
            state.form.photos[slot] = state.photos[pk];
            state.form.outSourcePhotoKeys[slot] = pk;
            if (slot === 'weighbridge') {
              document.getElementById('slot-form-weighbridge')?.classList.remove('hidden');
            }
            syncPhotoSlotUI('form', slot);
          } else if (state.form.outSourcePhotoKeys[slot]) {
            const oldPk = state.form.outSourcePhotoKeys[slot];
            if (state.form.photos[slot] === state.photos[oldPk]) {
              state.form.photos[slot] = '';
              syncPhotoSlotUI('form', slot);
            }
            delete state.form.outSourcePhotoKeys[slot];
          }
        });
      }
      updateLiveWeightBar('form');
    }

    function toggleOutSourceHelp(ev, forceState) {
      if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
      const pop = document.getElementById('f-out-help-popover');
      const btn = document.getElementById('f-out-help-btn');
      if (!pop) return;
      const shouldShow = typeof forceState === 'boolean' ? forceState : pop.classList.contains('hidden');
      pop.classList.toggle('hidden', !shouldShow);
      if (btn) btn.classList.toggle('active', shouldShow);
    }
    if (!window._outSourceHelpOutsideBound) {
      window._outSourceHelpOutsideBound = true;
      document.addEventListener('click', (ev) => {
        const pop = document.getElementById('f-out-help-popover');
        if (!pop || pop.classList.contains('hidden')) return;
        const btn = document.getElementById('f-out-help-btn');
        if (pop.contains(ev.target) || (btn && btn.contains(ev.target))) return;
        toggleOutSourceHelp(null, false);
      });
    }

    function toggleOutSourceFold() {
      state.form.outSourceCollapsed = !state.form.outSourceCollapsed;
      syncOutSourceUI();
    }

    function updateOutSourceLotQty(id, rawVal) {
      const lots = getSelectedOutSourceLots();
      const entry = lots.find(x => x.id === id);
      if (!entry) return;
      const val = Math.max(0, parseNum(rawVal));
      entry.qty = val;
      applyAggregatedOutSourceFields(false);
      const sumBadge = document.getElementById('f-out-multi-total-badge');
      if (sumBadge) {
        const tot = Math.round(lots.reduce((acc, x) => acc + (Number(x.qty) || 0), 0) * 100) / 100;
        const cartonUnit = t('کارتن', 'cartons', 'koli');
        sumBadge.textContent = lots.length > 1
          ? `${fmtNum(lots.length)} ${t('پارت متصل', 'lots linked', 'parti')} • ${fmtQty(tot)} ${cartonUnit}`
          : `${t('۱ پارت متصل', '1 lot linked', '1 parti')} • ${fmtQty(tot)} ${cartonUnit}`;
      }
    }

    function removeOutSourceLot(id) {
      const lots = getSelectedOutSourceLots();
      const idx = lots.findIndex(x => x.id === id);
      if (idx === -1) return;
      lots.splice(idx, 1);
      if (!lots.length) {
        clearOutSourceRef();
        return;
      }
      applyAggregatedOutSourceFields(true);
      syncOutSourceUI();
      showToast(t('پارت حذف شد', 'Lot removed', 'Parti kaldırıldı'));
    }

    function syncOutSourceUI() {
      const box = document.getElementById('f-out-source-box');
      if (!box) return;
      const lblEl = document.getElementById('f-out-source-lbl');
      const browseLblEl = document.getElementById('f-out-browse-lbl');
      const clearAllBtn = document.getElementById('f-out-clear-all-btn');
      const lotsSel = getSelectedOutSourceLots();
      const hasSel = lotsSel.length > 0;

      if (lblEl) {
        lblEl.textContent = t('اتصال به بار', 'Link Inbound Lot', 'Yüke Bağla');
      }
      if (browseLblEl) {
        browseLblEl.textContent = hasSel
          ? t('افزودن', 'Add', 'Ekle')
          : t('انتخاب پارت', 'Select Lot', 'Parti Seç');
      }
      if (clearAllBtn) {
        clearAllBtn.classList.toggle('hidden', !hasSel);
      }
      box.classList.toggle('connected', hasSel);

      const chipsEl = document.getElementById('f-out-quick-chips');
      const sumEl = document.getElementById('f-out-source-summary');
      const lots = getScopedInboundLots();
      const availLots = lots.filter(x => x.remQty > 0).slice(0, 2);
      const cartonUnit = t('کارتن', 'cartons', 'koli');
      const kgUnit = t('ک', 'kg', 'kg');

      if (chipsEl) {
        if (availLots.length && !hasSel) {
          chipsEl.innerHTML = availLots.map(({ rec, remQty }) => {
            const hasPic = Boolean((rec.photoKeys?.cargo && state.photos[rec.photoKeys.cargo]) || (rec.photoKeys?.weighbridge && state.photos[rec.photoKeys.weighbridge]));
            const cargoLabel = rec.cargo
              ? (typeof CoopI18n !== 'undefined' && isLtr() ? CoopI18n.translateText(rec.cargo) : rec.cargo)
              : '';
            const farmTitle = rec.farm
              ? t(`مرغداری ${rec.farm}`, `${rec.farm} Farm`, `${rec.farm} Çiftliği`)
              : (rec.seller
                ? t(`فروشنده ${rec.seller}`, `Seller: ${rec.seller}`, `Satıcı: ${rec.seller}`)
                : (cargoLabel || t('پارت ورودی', 'Inbound Lot', 'Giriş Partisi')));
            const metaLine = [
              formatDateForUI(rec.date || ''),
              cargoLabel,
              rec.weight ? `${fmtQty(rec.weight)} ${kgUnit}` : ''
            ].filter(Boolean).join(' • ');
            return `
              <button type="button" class="outsrc-lot-row" onclick="selectOutSource('${rec.id}', true)">
                <span class="outsrc-qty-pill mono">${fmtQty(remQty)} ${cartonUnit}</span>
                <span class="outsrc-lot-main">
                  <span class="outsrc-lot-title">${escapeHtml(farmTitle)}</span>
                  <span class="outsrc-lot-meta">${escapeHtml(metaLine)}</span>
                </span>
                <span class="outsrc-lot-end">
                  ${hasPic ? `<span class="outsrc-media-tag"><svg class="ic ic-xs"><use href="#ic-camera"/></svg></span>` : ''}
                  <svg class="ic ic-xs ic-chev-flip"><use href="#ic-chev-left"/></svg>
                </span>
              </button>`;
          }).join('');
          chipsEl.classList.remove('hidden');
        } else {
          chipsEl.innerHTML = '';
          chipsEl.classList.add('hidden');
        }
      }

      if (!sumEl) return;
      if (!hasSel) {
        sumEl.innerHTML = '';
        sumEl.classList.add('hidden');
        return;
      }

      const totalAggCartons = Math.round(lotsSel.reduce((acc, x) => acc + (Number(x.qty) || 0), 0) * 100) / 100;
      const isCollapsed = Boolean(state.form.outSourceCollapsed) && lotsSel.length > 1;
      const sumText = lotsSel.length > 1
        ? `${fmtNum(lotsSel.length)} ${t('پارت متصل', 'lots linked', 'parti')} • ${fmtQty(totalAggCartons)} ${cartonUnit}`
        : `${t('۱ پارت متصل', '1 lot linked', '1 parti')} • ${fmtQty(totalAggCartons)} ${cartonUnit}`;

      const rowsHtml = lotsSel.map((item, idx) => {
        const ref = (state.records || []).find(x => x && x.id === item.id);
        if (!ref) return '';
        const rem = getInboundRemainingQty(ref);
        const originLabel = ref.farm
          ? t(`مرغداری ${ref.farm}`, `${ref.farm} Farm`, `${ref.farm} Çiftliği`)
          : (ref.seller
            ? t(`فروشنده ${ref.seller}`, `Seller: ${ref.seller}`, `Satıcı: ${ref.seller}`)
            : t('ورودی انبار', 'Inbound Lot', 'Depo Girişi'));
        const rawCargo = ref.cargo || 'ساده';
        const translatedCargo = typeof CoopI18n !== 'undefined' && isLtr() ? CoopI18n.translateText(rawCargo) : rawCargo;
        const subLine = [
          formatDateForUI(ref.date || ''),
          translatedCargo,
          `${t('مانده:', 'Rem:', 'Kalan:')} ${fmtQty(rem)}`
        ].filter(Boolean).join(' • ');

        return `
          <div class="outsrc-slim-row">
            <div class="outsrc-slim-info">
              <span class="outsrc-slim-idx mono">#${fmtNum(idx + 1)}</span>
              <div class="outsrc-slim-text">
                <span class="outsrc-slim-name">${escapeHtml(originLabel)}</span>
                <span class="outsrc-slim-sub">${escapeHtml(subLine)}</span>
              </div>
            </div>
            <div class="outsrc-slim-ctrl">
              <input type="text" inputmode="decimal" class="input mono outsrc-slim-inp" value="${toFaDigits(String(item.qty))}" oninput="updateOutSourceLotQty('${ref.id}', this.value)" aria-label="تعداد کارتن پارت" />
              <span class="outsrc-slim-unit">${cartonUnit}</span>
              <button type="button" class="outsrc-slim-del" onclick="removeOutSourceLot('${ref.id}')" title="${t('حذف پارت', 'Remove', 'Kaldır')}" aria-label="${t('حذف پارت', 'Remove', 'Kaldır')}">
                <svg class="ic ic-xs"><use href="#ic-x"/></svg>
              </button>
            </div>
          </div>`;
      }).join('');

      sumEl.innerHTML = `
        <div class="outsrc-sum-bar">
          <span id="f-out-multi-total-badge" class="outsrc-sum-pill mono">✓ ${sumText}</span>
          ${lotsSel.length > 1 ? `<button type="button" class="outsrc-fold-btn" onclick="toggleOutSourceFold()">${isCollapsed ? t('جزئیات ▾', 'Details ▾', 'Detay ▾') : t('جمع کردن ▴', 'Collapse ▴', 'Daralt ▴')}</button>` : ''}
        </div>
        ${isCollapsed ? '' : `<div class="outsrc-slim-list">${rowsHtml}</div>`}`;
      sumEl.classList.remove('hidden');
    }

    function openOutSourceModal() {
      const sEl = document.getElementById('outsrc-search');
      if (sEl) sEl.value = '';
      setOutSourceFilter('avail');
      document.getElementById('out-source-modal')?.classList.remove('hidden');
    }

    function setOutSourceFilter(f) {
      state.form.outSourceFilter = f;
      ['avail', 'all'].forEach(k => {
        const b = document.getElementById('outsrc-f-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === f ? 'btn-primary' : 'btn-secondary');
      });
      renderOutSourceList();
    }

    function renderOutSourceList() {
      const box = document.getElementById('outsrc-list');
      if (!box) return;
      const q = normalizeFaText(document.getElementById('outsrc-search')?.value || '');
      const f = state.form.outSourceFilter || 'avail';
      const selectedLots = getSelectedOutSourceLots();
      const selSummaryEl = document.getElementById('outsrc-sel-summary');
      if (selSummaryEl) {
        const totSelQty = Math.round(selectedLots.reduce((a, x) => a + (Number(x.qty) || 0), 0) * 100) / 100;
        selSummaryEl.textContent = selectedLots.length
          ? `${fmtNum(selectedLots.length)} پارت انتخاب شده • جمع: ${fmtQty(totSelQty)} کارتن`
          : '۰ پارت انتخاب شده (چند پارت را هم‌زمان تیک بزنید)';
      }

      const list = getScopedInboundLots().filter(({ rec, remQty }) => {
        if (f === 'avail' && remQty <= 0 && !selectedLots.some(s => s.id === rec.id)) return false;
        if (q) {
          const hay = normalizeFaText(`${rec.farm||''} ${rec.seller||''} ${rec.cargo||''} ${rec.date||''} ${rec.driver||''} ${rec.plate||''} ${rec.qty||''}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      }).slice(0, 50);

      if (!list.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:18px;">${
          f === 'avail'
            ? t('بار ورودی با موجودی باقی‌مانده یافت نشد. تب «همه بارهای ورودی» را بررسی کنید.', 'No inbound lots with remaining stock found. Check the "All Inbound Lots" tab.', 'Kalan stoku olan giriş partisi bulunamadı. "Tüm Giriş Partileri" sekmesini kontrol edin.')
            : t('بار ورودی ثبت‌شده‌ای یافت نشد.', 'No recorded inbound lots found.', 'Kayıtlı giriş partisi bulunamadı.')
        }</div>`;
        return;
      }

      const cartonUnit = t('کارتن', 'cartons', 'koli');
      const kgUnit = t('ک', 'kg', 'kg');

      box.innerHTML = list.map(({ rec, remQty }) => {
        const selObj = selectedLots.find(s => s.id === rec.id);
        const isSel = Boolean(selObj);
        const hasCargoImg = !!(rec.photoKeys?.cargo && state.photos[rec.photoKeys.cargo]);
        const hasWeighImg = !!(rec.photoKeys?.weighbridge && state.photos[rec.photoKeys.weighbridge]);
        const totalKg = calcRecordTotalKg(rec);
        const rawCargo = rec.cargo || 'ساده';
        const cargoLabel = typeof CoopI18n !== 'undefined' && isLtr() ? CoopI18n.translateText(rawCargo) : rawCargo;
        const mediaTags = [
          hasCargoImg ? t('عکس بار', 'Cargo Photo', 'Yük Fotoğrafı') : '',
          hasWeighImg ? t('باسکول', 'Scale Slip', 'Kantar Fişi') : ''
        ].filter(Boolean).join(' + ');

        const infoParts = [
          rec.farm ? `${t('مرغداری:', 'Farm:', 'Çiftlik:')} ${escapeHtml(rec.farm)}` : '',
          rec.seller ? `${t('فروشنده:', 'Seller:', 'Satıcı:')} ${escapeHtml(rec.seller)}` : '',
          rec.weight ? `${t('وزن کارتن:', 'Box Wt:', 'Koli Ağ.:')} ${fmtQty(rec.weight)} ${kgUnit}` : '',
          totalKg > 0 ? `${t('وزن کل:', 'Total Wt:', 'Toplam Ağ.:')} ${fmtQty(totalKg)} ${kgUnit}` : ''
        ].filter(Boolean).join(' • ') || t('بدون نام مرغداری', 'No farm specified', 'Çiftlik belirtilmedi');

        const driverParts = [
          rec.driver ? `${t('راننده ورود:', 'Inbound Driver:', 'Giriş Şoförü:')} ${escapeHtml(rec.driver)}` : '',
          rec.plate ? escapeHtml(formatPlateDisplay(rec.plate)) : ''
        ].filter(Boolean).join(' • ');

        return `
          <button type="button" class="tx-card tx-in outsrc-lot-row ${isSel ? 'selected' : ''}" style="display:flex;flex-direction:column;align-items:stretch;text-align:start;width:100%;" onclick="selectOutSource('${rec.id}')">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;width:100%;">
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                <span class="badge ${isSel ? 'badge-ok' : 'badge-in'}">${isSel ? '✓ انتخاب شد (' + fmtQty(selObj.qty) + ')' : (t('ورود', 'In', 'Giriş') + ' ' + fmtQty(rec.qty) + ' ' + cartonUnit)}</span>
                <span class="badge">${escapeHtml(cargoLabel)}</span>
                <span class="badge mono" style="color:var(--in);">${t('باقی‌مانده:', 'Rem:', 'Kalan:')} ${fmtQty(remQty)}</span>
              </div>
              <span class="ltr mono" style="font-size:0.6875rem;color:var(--text-muted);">${formatDateForUI(rec.date || '')}</span>
            </div>
            <div style="font-size:0.7188rem;color:var(--text);font-weight:700;width:100%;">${infoParts}</div>
            ${(driverParts || mediaTags) ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;width:100%;font-size:0.6562rem;color:var(--text-muted);">
              <span>${driverParts}</span>
              ${mediaTags ? `<span style="color:var(--in);font-weight:700;">📷 ${escapeHtml(mediaTags)}</span>` : ''}
            </div>` : ''}
          </button>`;
      }).join('');
    }

    function selectOutSource(id, isQuickChip = false) {
      const ref = (state.records || []).find(x => x && x.id === id && x.op === 'in');
      if (!ref) return;
      const lots = getSelectedOutSourceLots();
      const existingIdx = lots.findIndex(x => x.id === ref.id);

      if (existingIdx !== -1 && !isQuickChip) {
        lots.splice(existingIdx, 1);
      } else if (existingIdx === -1) {
        const rem = getInboundRemainingQty(ref);
        const fillQty = rem > 0 ? rem : (Number(ref.qty) || 0);
        lots.push({ id: ref.id, qty: fillQty });
      }

      if (!lots.length) {
        clearOutSourceRef(true);
        renderOutSourceList();
        return;
      }

      applyAggregatedOutSourceFields(true);
      syncOutSourceUI();
      renderOutSourceList();
      haptic(15);
      if (isQuickChip) {
        showToast(t('پارت ورودی متصل شد (می‌توانید پارت‌های دیگر هم اضافه کنید)', 'Inbound lot linked (you can add more lots too)', 'Giriş partisi bağlandı (başka partiler de ekleyebilirsiniz)'));
      }
    }

    function clearOutSourceRef(silent = false) {
      const prevKeys = state.form.outSourcePhotoKeys || {};
      ['cargo', 'weighbridge'].forEach(slot => {
        if (prevKeys[slot] && state.form.photos[slot] === state.photos[prevKeys[slot]]) {
          state.form.photos[slot] = '';
          syncPhotoSlotUI('form', slot);
        }
      });
      state.form.outSourceId = '';
      state.form.outSourceLots = [];
      state.form.outSourceCollapsed = false;
      state.form.outSourcePhotoKeys = {};
      if (state.form.op === 'move' && !state.form.photos.weighbridge) {
        document.getElementById('slot-form-weighbridge')?.classList.add('hidden');
      }
      syncOutSourceUI();
      if (!silent) showToast('اتصال به بارهای ورودی حذف شد');
    }

    function updateWastePreview(scope = 'form') {
      const p = scope === 'edit' ? 'e' : 'f';
      const u = calcEggUnits(document.getElementById(p + '-w-cartons').value, document.getElementById(p + '-w-trays').value, document.getElementById(p + '-w-eggs').value);
      const prevEl = document.getElementById(p + '-waste-preview');
      if (prevEl) prevEl.textContent = `معادل کل: ${fmtQty(u.equivCartons)} کارتن = ${fmtQty(u.equivTrays)} شانه = ${fmtNum(u.totalEggs)} عدد تخم‌مرغ`;
      updateLiveWeightBar(scope === 'edit' ? 'edit' : 'form');
    }
    function openWastePicker(kind, scope = 'form') {
      const p = scope === 'edit' ? 'e' : 'f';
      const isReason = kind === 'reason';
      const list = isReason ? WASTE_REASONS : WASTE_RESPONSIBILITIES;
      const inputId = isReason ? (p + '-w-reason') : (p + '-w-resp');
      const curVal = document.getElementById(inputId)?.value || list[0];
      const titleEl = document.getElementById('wsp-modal-title');
      if (titleEl) {
        titleEl.innerHTML = `<svg class="ic"><use href="#ic-waste"/></svg> ${isReason ? 'انتخاب علت ضایعات' : 'انتخاب مسئولیت خسارت'}`;
      }
      const box = document.getElementById('wsp-options-list');
      if (box) {
        box.innerHTML = list.map(opt => `
          <button type="button" class="custom-select-opt ${opt === curVal ? 'active' : ''}" onclick="selectWasteOption('${kind}','${escapeJsStr(opt)}','${scope}')">
            <span>${escapeHtml(opt)}</span>
            <span class="custom-select-radio"></span>
          </button>`).join('');
      }
      document.getElementById('waste-select-modal').classList.remove('hidden');
    }
    function selectWasteOption(kind, val, scope = 'form') {
      const p = scope === 'edit' ? 'e' : 'f';
      const isReason = kind === 'reason';
      const inp = document.getElementById(isReason ? (p + '-w-reason') : (p + '-w-resp'));
      const txt = document.getElementById(isReason ? (p + '-w-reason-txt') : (p + '-w-resp-txt'));
      if (inp) inp.value = val;
      if (txt) txt.textContent = val;
      closeModal('waste-select-modal');
    }
    function formatVehicleDisplay(r) {
      const catObj = VEHICLE_CATS.find(v => v.id === r.vehicleCat);
      const brand = r && r.vehicleBrand ? normalizeVehicleBrand(r.vehicleBrand, r.vehicleCat || 'van') : '';
      return `${catObj ? catObj.label : 'وانت'} ${brand}`.trim();
    }

    function confirmNegativeStockSubmit() {
      closeModal('neg-stock-modal');
      state.allowNegStockOnce = true;
      const form = document.getElementById('entry-form');
      if (form) form.requestSubmit();
    }

    async function submitEntry(ev) {
      ev.preventDefault();
      if (Date.now() - (state.acLastPickAt || 0) < 450) return;
      const op = state.form.op;
      if (op === 'out') {
        const qtyCheck = parseNum(document.getElementById('f-qty').value);
        const curStock = calcStats().stock;
        if (qtyCheck > 0 && qtyCheck > curStock && !state.allowNegStockOnce) {
          const msgEl = document.getElementById('neg-stock-msg');
          if (msgEl) {
            msgEl.innerHTML = `تعداد خروج واردشده (<strong class="mono">${fmtQty(qtyCheck)} کارتن</strong>) از موجودی فعلی انبار (<strong class="mono">${fmtQty(curStock)} کارتن</strong>) بیشتر است و باعث منفی شدن موجودی (<strong class="mono">${fmtQty(curStock - qtyCheck)} کارتن</strong>) می‌شود. آیا مطمئن هستید؟`;
          }
          document.getElementById('neg-stock-modal').classList.remove('hidden');
          return;
        }
        state.allowNegStockOnce = false;
      }
      const id = 'rec_' + Date.now();
      const rec = {
        id, op, warehouseId: state.form.entryWhId || (state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId),
        workerId: state.form.workerId || (getDefaultWorker()?.id || ''),
        date: normDateEn(document.getElementById('f-date').value || getShamsiDateEn(0)),
        time: toEnDigits(document.getElementById('f-time').value.trim() || getNowTimeEn()),
        cargo: state.form.cargo,
        driver: document.getElementById('f-driver').value.trim(),
        driverPhone: toEnDigits(document.getElementById('f-driver-phone')?.value.trim() || ''),
        plate: getIranPlate('f'),
        farm: op === 'out' ? '' : document.getElementById('f-farm').value.trim(),
        seller: op === 'out' ? '' : document.getElementById('f-seller').value.trim(),
        buyer: op === 'out' ? (document.getElementById('f-buyer')?.value.trim() || '') : '',
        exitSlipNo: op === 'out' ? toEnDigits(document.getElementById('f-exit-slip-no')?.value.trim() || '') : '',
        notes: document.getElementById('f-notes').value.trim(),
        photoKeys: {}
      };

      if (op === 'waste') {
        const u = calcEggUnits(document.getElementById('f-w-cartons').value, document.getElementById('f-w-trays').value, document.getElementById('f-w-eggs').value);
        if (u.totalEggs <= 0) return showToast('تعداد ضایعات را وارد کنید');
        if (state.form.wasteMode === 'linked') {
          const ref = state.records.find(x => x.id === state.form.wasteRefId);
          if (!ref) {
            showToast('لطفاً بار ورودی یا خروجی مرتبط را انتخاب کنید');
            openWasteRefModal();
            return;
          }
          rec.refRecordId = ref.id;
          rec.refOp = ref.op;
          rec.refDate = ref.date;
          rec.refQty = ref.qty;
          rec.cargo = ref.cargo || 'ساده';
          rec.weight = parseNum(ref.weight) || parseNum(document.getElementById('f-weight-waste').value) || '';
          rec.driver = ref.driver || '';
          rec.driverPhone = ref.driverPhone || '';
          rec.plate = ref.plate || '';
          rec.farm = ref.farm || '';
          rec.seller = ref.seller || '';
          rec.buyer = ref.buyer || '';
          rec.exitSlipNo = ref.exitSlipNo || '';
          rec.vehicleCat = ref.vehicleCat || '';
          rec.vehicleBrand = ref.vehicleBrand || '';
        } else {
          rec.refRecordId = '';
          rec.driver = '';
          rec.plate = '';
          rec.farm = '';
          rec.seller = '';
          rec.buyer = '';
          rec.weight = parseNum(document.getElementById('f-weight-waste').value) || '';
        }
        rec.qty = u.equivCartons;
        rec.totalEggs = u.totalEggs;
        rec.wasteReason = document.getElementById('f-w-reason').value;
        rec.wasteResp = document.getElementById('f-w-resp').value;
        rec.wasteLoss = parseNum(document.getElementById('f-w-loss').value);
        rec.deductStock = document.getElementById('f-w-deduct').checked;
        rec.workerCost = 0; rec.workerPaid = true; rec.freightCost = 0; rec.freightPaid = true;
      } else if (op === 'transfer') {
        if (state.warehouses.length < 2) return showToast('ابتدا حداقل ۲ انبار تعریف کنید');
        const fromId = state.form.transferFromWhId;
        const toId = state.form.transferToWhId;
        if (!fromId || !toId || fromId === toId) return showToast('انبار مبدأ و مقصد باید متفاوت باشند');
        const qty = parseNum(document.getElementById('f-qty').value);
        if (qty <= 0) return showToast('تعداد کارتن انتقالی را معتبر وارد کنید');
        rec.warehouseId = fromId;
        rec.fromWarehouseId = fromId;
        rec.toWarehouseId = toId;
        rec.farm = ''; rec.seller = ''; rec.buyer = '';
        rec.qty = qty;
        rec.weight = parseNum(document.getElementById('f-weight').value) || '';
        rec.unitPrice = parseNum(document.getElementById('f-unit-price')?.value) || 0;
        rec.expDate = (op === 'in' && document.getElementById('f-exp-date')?.value) ? normDateEn(document.getElementById('f-exp-date').value) : '';
        rec.totalPrice = rec.unitPrice > 0 ? Math.round(qty * rec.unitPrice) : 0;
        if (Array.isArray(state.form.outSourceLots) && state.form.outSourceLots.length) {
          const builtLots = [];
          state.form.outSourceLots.forEach(item => {
            const srcIn = (state.records || []).find(x => x && x.id === item.id && x.op === 'in');
            if (!srcIn) return;
            const takeQ = Math.max(0, Number(item.qty) || 0);
            if (takeQ <= 0) return;
            builtLots.push({
              id: srcIn.id,
              qty: takeQ,
              origQty: Number(srcIn.qty) || 0,
              date: srcIn.date || '',
              time: srcIn.time || '',
              farm: srcIn.farm || '',
              seller: srcIn.seller || '',
              cargo: srcIn.cargo || 'ساده',
              weight: srcIn.weight || '',
              driver: srcIn.driver || '',
              plate: srcIn.plate || ''
            });
          });
          if (builtLots.length) {
            rec.refLots = builtLots;
            rec.refRecordId = builtLots[0].id;
            rec.refOp = 'in';
            rec.refDate = builtLots[0].date;
            rec.refQty = builtLots[0].origQty;
            rec.refFarm = builtLots[0].farm;
            rec.refSeller = builtLots[0].seller;
          }
        } else if (state.form.outSourceId) {
          const srcIn = (state.records || []).find(x => x && x.id === state.form.outSourceId);
          if (srcIn) {
            rec.refRecordId = srcIn.id;
            rec.refOp = 'in';
            rec.refDate = srcIn.date || '';
            rec.refQty = srcIn.qty || 0;
            rec.refFarm = srcIn.farm || '';
            rec.refSeller = srcIn.seller || '';
          }
        }
        rec.vehicleCat = state.form.vehicleCat;
        rec.vehicleBrand = state.form.vehicleBrand;
        rec.workerCost = parseNum(document.getElementById('f-worker-cost').value);
        rec.workerPaid = state.form.workerPaid;
        rec.freightCost = parseNum(document.getElementById('f-freight-cost').value);
        rec.freightPaid = state.form.freightPaid;
      } else if (op === 'move') {
        const qty = parseNum(document.getElementById('f-qty').value) || 0;
        const wCost = parseNum(document.getElementById('f-worker-cost').value);
        if (wCost <= 0 && qty <= 0) return showToast('هزینه کارگر یا تعداد کارتن را وارد کنید');
        rec.qty = qty;
        rec.weight = parseNum(document.getElementById('f-weight').value) || '';
        if (Array.isArray(state.form.outSourceLots) && state.form.outSourceLots.length) {
          const builtLots = [];
          state.form.outSourceLots.forEach(item => {
            const srcIn = (state.records || []).find(x => x && x.id === item.id && x.op === 'in');
            if (!srcIn) return;
            const takeQ = Math.max(0, Number(item.qty) || 0);
            if (takeQ <= 0) return;
            builtLots.push({
              id: srcIn.id,
              qty: takeQ,
              origQty: Number(srcIn.qty) || 0,
              date: srcIn.date || '',
              time: srcIn.time || '',
              farm: srcIn.farm || '',
              seller: srcIn.seller || '',
              cargo: srcIn.cargo || 'ساده',
              weight: srcIn.weight || '',
              driver: srcIn.driver || '',
              plate: srcIn.plate || ''
            });
          });
          if (builtLots.length) {
            rec.refLots = builtLots;
            rec.refRecordId = builtLots[0].id;
            rec.refOp = 'in';
            rec.refDate = builtLots[0].date;
            rec.refQty = builtLots[0].origQty;
            rec.refFarm = builtLots[0].farm;
            rec.refSeller = builtLots[0].seller;
          }
        } else if (state.form.outSourceId) {
          const srcIn = (state.records || []).find(x => x && x.id === state.form.outSourceId);
          if (srcIn) {
            rec.refRecordId = srcIn.id;
            rec.refOp = 'in';
            rec.refDate = srcIn.date || '';
            rec.refQty = srcIn.qty || 0;
            rec.refFarm = srcIn.farm || '';
            rec.refSeller = srcIn.seller || '';
          }
        }
        rec.vehicleCat = state.form.vehicleCat;
        rec.vehicleBrand = '';
        rec.driver = ''; rec.driverPhone = ''; rec.plate = '';
        rec.farm = ''; rec.seller = ''; rec.buyer = ''; rec.exitSlipNo = '';
        rec.workerCost = wCost;
        rec.workerPaid = state.form.workerPaid;
        rec.freightCost = 0;
        rec.freightPaid = true;
      } else {
        const qty = parseNum(document.getElementById('f-qty').value);
        if (qty <= 0) return showToast('تعداد کارتن را معتبر وارد کنید');
        rec.qty = qty;
        rec.weight = parseNum(document.getElementById('f-weight').value) || '';
        rec.unitPrice = parseNum(document.getElementById('f-unit-price')?.value) || 0;
        rec.expDate = (op === 'in' && document.getElementById('f-exp-date')?.value) ? normDateEn(document.getElementById('f-exp-date').value) : '';
        rec.totalPrice = rec.unitPrice > 0 ? Math.round(qty * rec.unitPrice) : 0;
        if (op === 'out' && Array.isArray(state.form.outSourceLots) && state.form.outSourceLots.length) {
          const builtLots = [];
          state.form.outSourceLots.forEach(item => {
            const srcIn = (state.records || []).find(x => x && x.id === item.id && x.op === 'in');
            if (!srcIn) return;
            const takeQ = Math.max(0, Number(item.qty) || 0);
            if (takeQ <= 0) return;
            builtLots.push({
              id: srcIn.id,
              qty: takeQ,
              origQty: Number(srcIn.qty) || 0,
              date: srcIn.date || '',
              time: srcIn.time || '',
              farm: srcIn.farm || '',
              seller: srcIn.seller || '',
              cargo: srcIn.cargo || 'ساده',
              weight: srcIn.weight || '',
              driver: srcIn.driver || '',
              plate: srcIn.plate || ''
            });
          });
          if (builtLots.length) {
            rec.refLots = builtLots;
            rec.refRecordId = builtLots[0].id;
            rec.refOp = 'in';
            rec.refDate = builtLots[0].date;
            rec.refQty = builtLots[0].origQty;
            rec.refFarm = builtLots[0].farm;
            rec.refSeller = builtLots[0].seller;
          }
        } else if (state.form.outSourceId) {
          const srcIn = (state.records || []).find(x => x && x.id === state.form.outSourceId);
          if (srcIn) {
            rec.refRecordId = srcIn.id;
            rec.refOp = 'in';
            rec.refDate = srcIn.date || '';
            rec.refQty = srcIn.qty || 0;
            rec.refFarm = srcIn.farm || '';
            rec.refSeller = srcIn.seller || '';
          }
        }
        rec.vehicleCat = state.form.vehicleCat;
        rec.vehicleBrand = state.form.vehicleBrand;
        rec.workerCost = parseNum(document.getElementById('f-worker-cost').value);
        rec.workerPaid = state.form.workerPaid;
        rec.freightCost = op === 'out' ? 0 : parseNum(document.getElementById('f-freight-cost').value);
        rec.freightPaid = op === 'out' ? true : state.form.freightPaid;
      }

      // ذخیره تصاویر (در صورت یکی بودن عکس بار/باسکول با بار ورودی مرجع، از همان کلید بدون اشغال فضای اضافه استفاده می‌شود)
      const sharedRefKeys = ((op === 'out' || op === 'transfer' || op === 'move') && state.form.outSourcePhotoKeys) ? state.form.outSourcePhotoKeys : {};
      for (const slot of ['cargo','bill','weighbridge','exit']) {
        if (state.form.photos[slot]) {
          const refPk = sharedRefKeys[slot];
          if (refPk && state.photos[refPk] && state.form.photos[slot] === state.photos[refPk]) {
            rec.photoKeys[slot] = refPk;
          } else {
            const pk = `${id}_${slot}`;
            state.photos[pk] = state.form.photos[slot];
            rec.photoKeys[slot] = pk;
          }
        }
      }

      state.records.unshift(rec);
      triggerNewItemPulse(rec.id);
      // ذخیره/تکمیل خودکار اطلاعات راننده در دیتابیس برای پر شدن خودکار در ثبت‌های بعدی
      if (rec.driver && (rec.op === 'in' || rec.op === 'out' || rec.op === 'transfer')) {
        const existingDrv = findRegisteredDriver(rec.driver);
        if (existingDrv) {
          let drvChanged = false;
          if (!existingDrv.phone && rec.driverPhone) { existingDrv.phone = rec.driverPhone; drvChanged = true; }
          if (!existingDrv.plate && rec.plate) { existingDrv.plate = rec.plate; drvChanged = true; }
          if (!existingDrv.vehicleCat && rec.vehicleCat) { existingDrv.vehicleCat = rec.vehicleCat; drvChanged = true; }
          if (!existingDrv.vehicleBrand && rec.vehicleBrand) { existingDrv.vehicleBrand = rec.vehicleBrand; drvChanged = true; }
          if (drvChanged) SafeDB.setKV('drivers', state.drivers);
        } else {
          state.drivers.unshift({
            id: 'drv_' + Date.now(),
            name: rec.driver,
            phone: rec.driverPhone || '',
            plate: rec.plate || '',
            vehicleCat: rec.vehicleCat || 'van',
            vehicleBrand: rec.vehicleBrand || 'NISSAN',
            bankName: '', bankHolder: '', bankCard: '', bankAccount: '', bankIban: '', notes: ''
          });
          SafeDB.setKV('drivers', state.drivers);
        }
      }
      state.lastSubmittedRecordId = rec.id;
      bumpChangeCounter();
      await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('photos', state.photos)]);
      buildAutocompleteIndex();

      // ریست فرم
      document.getElementById('f-qty').value = '';
      document.getElementById('f-weight').value = '';
      if (document.getElementById('f-unit-price')) document.getElementById('f-unit-price').value = '';
      document.getElementById('f-w-cartons').value = '۰';
      document.getElementById('f-w-trays').value = '۰';
      document.getElementById('f-w-eggs').value = '۰';
      document.getElementById('f-w-loss').value = '۰';
      document.getElementById('f-weight-waste').value = '';
      state.form.wasteRefId = '';
      state.form.outSourceId = '';
      state.form.outSourceLots = [];
      state.form.outSourceCollapsed = false;
      state.form.outSourcePhotoKeys = {};
      syncWasteModeUI();
      if (typeof syncOutSourceUI === 'function') syncOutSourceUI();
      document.getElementById('f-driver').value = '';
      if (document.getElementById('f-driver-phone')) document.getElementById('f-driver-phone').value = '';
      clearIranPlate('f');
      document.getElementById('f-farm').value = '';
      document.getElementById('f-seller').value = '';
      if (document.getElementById('f-buyer')) { document.getElementById('f-buyer').value = ''; syncAcClearBtn('f-buyer'); }
      if (document.getElementById('f-exit-slip-no')) document.getElementById('f-exit-slip-no').value = '';
      document.getElementById('f-freight-cost').value = '۰';
      document.getElementById('f-notes').value = '';
      if (document.getElementById('f-exp-date')) document.getElementById('f-exp-date').value = '';
      document.getElementById('f-time').value = toFaDigits(getNowTimeEn());
      logAudit('record', 'create', `${rec.op.toUpperCase()} • ${fmtQty(rec.qty || 0)} (${rec.driver || rec.farm || rec.buyer || '—'})`);
      state.form.photos = { cargo: '', bill: '', weighbridge: '', exit: '' };
      ['cargo','bill','weighbridge','exit'].forEach(slot => syncPhotoSlotUI('form', slot));
      updateLiveWeightBar('form');
      showToast('رکورد با موفقیت ثبت شد');
      const shouldOpenReceipt = !!state.form.openReceiptAfter;
      state.form.openReceiptAfter = false;
      if (shouldOpenReceipt) { switchTab('dash'); openRecordReceiptModal(rec.id); }
      else if (state.form.stayAfterSubmit) { state.form.stayAfterSubmit = false; renderDashboard(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else { switchTab('dash'); }
    }

