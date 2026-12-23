'use strict';

(() => {
  const PRESETS = {
    photo: [
      { id: 'ssc', label: 'SSC (CGL / CHSL / MTS) — 20–50 KB', w: 3.5, h: 4.5, unit: 'cm', dpi: 200, minKb: 20, maxKb: 50, format: 'image/jpeg' },
      { id: 'upsc', label: 'UPSC (CSE / NDA / CDS) — 350×350 px', w: 350, h: 350, unit: 'px', dpi: 200, minKb: 20, maxKb: 300, format: 'image/jpeg' },
      { id: 'ibps', label: 'IBPS / SBI / Banking — 200×230 px', w: 200, h: 230, unit: 'px', dpi: 200, minKb: 20, maxKb: 50, format: 'image/jpeg' },
      { id: 'neet', label: 'NEET UG / JEE Main — 3.5×4.5 cm', w: 3.5, h: 4.5, unit: 'cm', dpi: 300, minKb: 10, maxKb: 200, format: 'image/jpeg' },
      { id: 'rrb', label: 'RRB Railway — 35×45 mm', w: 35, h: 45, unit: 'mm', dpi: 300, minKb: 30, maxKb: 70, format: 'image/jpeg' },
      { id: 'passport', label: 'Passport (2×2 in) — 600×600 px', w: 2, h: 2, unit: 'in', dpi: 300, minKb: 20, maxKb: 1000, format: 'image/jpeg' },
      { id: 'pan', label: 'PAN Card — 2.5×3.5 cm (≤50 KB)', w: 2.5, h: 3.5, unit: 'cm', dpi: 200, minKb: 5, maxKb: 50, format: 'image/jpeg' },
      { id: 'custom', label: 'Custom size', w: 413, h: 531, unit: 'px', dpi: 300, minKb: 10, maxKb: 100, format: 'image/jpeg' },
    ],
    signature: [
      { id: 'ssc', label: 'SSC Signature — 4×2 cm (10–20 KB)', w: 4, h: 2, unit: 'cm', dpi: 200, minKb: 10, maxKb: 20, format: 'image/jpeg' },
      { id: 'ibps', label: 'IBPS / SBI / Banking — 140×60 px', w: 140, h: 60, unit: 'px', dpi: 200, minKb: 10, maxKb: 20, format: 'image/jpeg' },
      { id: 'upsc', label: 'UPSC Signature — 350×150 px', w: 350, h: 150, unit: 'px', dpi: 200, minKb: 20, maxKb: 300, format: 'image/jpeg' },
      { id: 'neet', label: 'NEET UG / JEE Main — 3.5×1.5 cm', w: 3.5, h: 1.5, unit: 'cm', dpi: 200, minKb: 4, maxKb: 30, format: 'image/jpeg' },
      { id: 'rrb', label: 'RRB Railway — 140×60 px (30–70 KB)', w: 140, h: 60, unit: 'px', dpi: 200, minKb: 30, maxKb: 70, format: 'image/jpeg' },
      { id: 'pan', label: 'PAN Card — 4.5×2 cm (≤50 KB)', w: 4.5, h: 2, unit: 'cm', dpi: 200, minKb: 4, maxKb: 50, format: 'image/jpeg' },
      { id: 'custom', label: 'Custom size', w: 300, h: 120, unit: 'px', dpi: 200, minKb: 5, maxKb: 50, format: 'image/jpeg' },
    ],
  };

  function createDefaultSlot(type) {
    const p = PRESETS[type][0];
    return {
      img: null,
      fileName: type === 'photo' ? 'photo' : 'signature',
      origW: 0,
      origH: 0,
      origBytes: 0,
      presetId: p.id,
      w: p.w,
      h: p.h,
      unit: p.unit,
      dpi: p.dpi,
      minKb: p.minKb,
      maxKb: p.maxKb,
      format: p.format,
      bg: '#FFFFFF',
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
      flipX: false,
      brightness: 100,
      contrast: 100,
      cleanPaper: type === 'signature',
      ink: 'original',
      stampOn: false,
      stampName: '',
      stampDate: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      outBlob: null,
      outUrl: null,
      outQuality: 0,
      outDpi: p.dpi,
    };
  }

  const slots = {
    photo: createDefaultSlot('photo'),
    signature: createDefaultSlot('signature'),
  };
  let activeTab = 'photo';
  let renderTimer = null;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);
  const el = {
    tabPhoto: $('tabPhoto'),
    tabSignature: $('tabSignature'),
    photoReadyDot: $('photoReadyDot'),
    sigReadyDot: $('sigReadyDot'),
    pageTitle: $('pageTitle'),
    pageSubtitle: $('pageSubtitle'),
    fileInput: $('fileInput'),
    dropZone: $('dropZone'),
    dropTitle: $('dropTitle'),
    uploadBtn: $('uploadBtn'),
    sampleBtn: $('sampleBtn'),
    editorStage: $('editorStage'),
    sourceMeta: $('sourceMeta'),
    replaceBtn: $('replaceBtn'),
    removeBtn: $('removeBtn'),
    cropCanvas: $('cropCanvas'),
    photoGuide: $('photoGuide'),
    sigGuide: $('sigGuide'),
    zoomRange: $('zoomRange'),
    zoomVal: $('zoomVal'),
    fitBtn: $('fitBtn'),
    fillBtn: $('fillBtn'),
    rotLeftBtn: $('rotLeftBtn'),
    rotRightBtn: $('rotRightBtn'),
    flipBtn: $('flipBtn'),
    brightRange: $('brightRange'),
    brightVal: $('brightVal'),
    contrastRange: $('contrastRange'),
    contrastVal: $('contrastVal'),
    sigTools: $('sigTools'),
    cleanPaperCheck: $('cleanPaperCheck'),
    stampTools: $('stampTools'),
    stampCheck: $('stampCheck'),
    stampInputs: $('stampInputs'),
    stampName: $('stampName'),
    stampDate: $('stampDate'),
    presetSelect: $('presetSelect'),
    widthInput: $('widthInput'),
    heightInput: $('heightInput'),
    unitSelect: $('unitSelect'),
    dpiInput: $('dpiInput'),
    minKbInput: $('minKbInput'),
    maxKbInput: $('maxKbInput'),
    formatSelect: $('formatSelect'),
    bgSelect: $('bgSelect'),
    bgColorInput: $('bgColorInput'),
    targetPxSummary: $('targetPxSummary'),
    statusBadge: $('statusBadge'),
    outputImg: $('outputImg'),
    outputPlaceholder: $('outputPlaceholder'),
    outputStats: $('outputStats'),
    outDims: $('outDims'),
    outSize: $('outSize'),
    outQuality: $('outQuality'),
    outDpi: $('outDpi'),
    downloadBtn: $('downloadBtn'),
    downloadBtnLabel: $('downloadBtnLabel'),
    downloadOtherBtn: $('downloadOtherBtn'),
    toast: $('toast'),
  };

  const cur = () => slots[activeTab];

  function toast(msg) {
    clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2200);
  }

  function toPx(val, unit, dpi) {
    const n = Math.max(1, Number(val) || 1);
    const d = Math.max(72, Math.min(600, Number(dpi) || 200));
    if (unit === 'px') return Math.round(n);
    if (unit === 'in') return Math.round(n * d);
    if (unit === 'cm') return Math.round((n / 2.54) * d);
    if (unit === 'mm') return Math.round((n / 25.4) * d);
    return Math.round(n);
  }

  function targetSizePx(slot) {
    return {
      w: Math.max(16, Math.min(4000, toPx(slot.w, slot.unit, slot.dpi))),
      h: Math.max(16, Math.min(4000, toPx(slot.h, slot.unit, slot.dpi))),
    };
  }

  function rotatedDims(img, deg) {
    return deg === 90 || deg === 270
      ? { w: img.naturalHeight, h: img.naturalWidth }
      : { w: img.naturalWidth, h: img.naturalHeight };
  }

  function formatKb(bytes) {
    return `${(bytes / 1024).toFixed(bytes < 10240 ? 2 : 1)} KB`;
  }

  // Write DPI into JPEG JFIF header and optionally pad with a valid COM segment if below minKb
  async function finalizeJpeg(blob, dpi, minBytes) {
    const buf = new Uint8Array(await blob.arrayBuffer());
    if (buf[0] !== 0xff || buf[1] !== 0xd8) return blob;

    // Update existing APP0 JFIF header if present
    let out = buf;
    if (out[2] === 0xff && out[3] === 0xe0 && out[6] === 0x4a && out[7] === 0x46 && out[8] === 0x49 && out[9] === 0x46) {
      out = out.slice();
      out[13] = 1; // pixels per inch
      out[14] = (dpi >> 8) & 0xff;
      out[15] = dpi & 0xff;
      out[16] = (dpi >> 8) & 0xff;
      out[17] = dpi & 0xff;
    }

    // Pad with valid JPEG COM (0xFF 0xFE) blocks only if image is under Min KB
    if (minBytes > 0 && out.length < minBytes) {
      const insertAt = 2; // right after SOI
      const needed = minBytes - out.length;
      const chunks = [];
      let rem = needed;
      while (rem > 4) {
        const segPayload = Math.min(60000, rem - 4);
        const segLen = segPayload + 2;
        const seg = new Uint8Array(4 + segPayload);
        seg[0] = 0xff;
        seg[1] = 0xfe;
        seg[2] = (segLen >> 8) & 0xff;
        seg[3] = segLen & 0xff;
        seg.fill(0x20, 4);
        chunks.push(seg);
        rem -= seg.length;
      }
      const total = out.length + chunks.reduce((s, c) => s + c.length, 0);
      const merged = new Uint8Array(total);
      merged.set(out.subarray(0, insertAt), 0);
      let offset = insertAt;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      merged.set(out.subarray(insertAt), offset);
      out = merged;
    }

    return new Blob([out], { type: 'image/jpeg' });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, quality));
  }

  // Draw the transformed image into a canvas of exact target size
  function paintSlot(canvas, slot, targetW, targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');

    if (slot.bg === 'transparent' && slot.format === 'image/png') {
      ctx.clearRect(0, 0, targetW, targetH);
    } else {
      ctx.fillStyle = slot.bg === 'transparent' ? '#FFFFFF' : slot.bg;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    if (!slot.img) return;

    const stampH = slot.stampOn && slot === slots.photo ? Math.max(24, Math.round(targetH * 0.14)) : 0;
    const drawAreaH = targetH - stampH;

    const rDims = rotatedDims(slot.img, slot.rotation);
    const coverScale = Math.max(targetW / rDims.w, drawAreaH / rDims.h);
    const scale = coverScale * slot.zoom;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, targetW, drawAreaH);
    ctx.clip();

    ctx.translate(targetW / 2 + slot.panX * targetW, drawAreaH / 2 + slot.panY * drawAreaH);
    ctx.scale(slot.flipX ? -scale : scale, scale);
    ctx.rotate((slot.rotation * Math.PI) / 180);
    ctx.filter = `brightness(${slot.brightness}%) contrast(${slot.contrast}%)`;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(slot.img, -slot.img.naturalWidth / 2, -slot.img.naturalHeight / 2);
    ctx.restore();

    // Signature paper cleanup & ink recolor
    if (slot.cleanPaper || slot.ink !== 'original') {
      const id = ctx.getImageData(0, 0, targetW, drawAreaH);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (slot.cleanPaper && lum > 178) {
          if (slot.bg === 'transparent' && slot.format === 'image/png') {
            d[i + 3] = 0;
          } else {
            d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
          }
          continue;
        }
        if (slot.cleanPaper) {
          // Darken strokes slightly for crispness
          const k = Math.max(0, Math.min(1, lum / 178));
          const sharp = k * k;
          d[i] = Math.round(d[i] * sharp);
          d[i + 1] = Math.round(d[i + 1] * sharp);
          d[i + 2] = Math.round(d[i + 2] * sharp);
        }
        if (slot.ink === 'black') {
          const g = Math.round(Math.max(0, Math.min(255, 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])));
          d[i] = g; d[i + 1] = g; d[i + 2] = g;
        } else if (slot.ink === 'blue') {
          const darkness = 1 - Math.min(1, (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255);
          d[i] = Math.round(255 * (1 - darkness * 0.92));
          d[i + 1] = Math.round(255 * (1 - darkness * 0.78));
          d[i + 2] = Math.round(255 * (1 - darkness * 0.28));
        }
      }
      ctx.putImageData(id, 0, 0);
    }

    // Optional Name & Date strip
    if (stampH > 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, drawAreaH, targetW, stampH);
      ctx.fillStyle = '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const hasName = slot.stampName.trim().length > 0;
      const hasDate = slot.stampDate.trim().length > 0;
      const fontSize = Math.max(10, Math.round(stampH * (hasName && hasDate ? 0.34 : 0.44)));
      ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
      if (hasName && hasDate) {
        ctx.fillText(slot.stampName.trim().toUpperCase(), targetW / 2, drawAreaH + stampH * 0.32, targetW - 8);
        ctx.fillText(slot.stampDate.trim(), targetW / 2, drawAreaH + stampH * 0.72, targetW - 8);
      } else {
        const line = hasName ? slot.stampName.trim().toUpperCase() : slot.stampDate.trim() || 'NAME & DATE';
        ctx.fillText(line, targetW / 2, drawAreaH + stampH / 2, targetW - 8);
      }
    }
  }

  function renderPreview() {
    const slot = cur();
    const { w, h } = targetSizePx(slot);
    el.targetPxSummary.innerHTML = `Target output: <strong>${w} × ${h} px</strong> · ${slot.dpi} DPI · ${slot.minKb}–${slot.maxKb} KB`;

    if (!slot.img) {
      el.dropZone.hidden = false;
      el.editorStage.hidden = true;
      el.outputImg.hidden = true;
      el.outputPlaceholder.hidden = false;
      el.outputStats.hidden = true;
      el.statusBadge.textContent = 'Waiting for image';
      el.statusBadge.className = 'status-badge';
      el.downloadBtn.disabled = true;
      return;
    }

    el.dropZone.hidden = true;
    el.editorStage.hidden = false;
    el.sourceMeta.textContent = `Original: ${slot.origW}×${slot.origH} px · ${formatKb(slot.origBytes)}`;

    // Keep live editor preview fast & crisp
    const previewMax = 640;
    const scale = Math.min(1, previewMax / Math.max(w, h));
    const pw = Math.max(60, Math.round(w * scale));
    const ph = Math.max(60, Math.round(h * scale));
    paintSlot(el.cropCanvas, slot, pw, ph);

    clearTimeout(renderTimer);
    renderTimer = setTimeout(() => buildFinalOutput(slot), 90);
  }

  async function buildFinalOutput(slot) {
    if (!slot.img) return;
    const { w, h } = targetSizePx(slot);
    const outCanvas = document.createElement('canvas');
    paintSlot(outCanvas, slot, w, h);

    const maxBytes = Math.max(1024, (Number(slot.maxKb) || 50) * 1024);
    const minBytes = Math.max(0, (Number(slot.minKb) || 0) * 1024);
    const dpi = Math.max(72, Math.min(600, Number(slot.dpi) || 200));
    let blob = null;
    let usedQuality = 1;

    if (slot.format === 'image/png') {
      blob = await canvasToBlob(outCanvas, 'image/png', 1);
    } else {
      let lo = 0.05;
      let hi = 0.98;
      let best = null;
      let bestQ = 0.05;

      // Binary search for highest quality <= maxBytes
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const b = await canvasToBlob(outCanvas, slot.format, mid);
        if (b && b.size <= maxBytes) {
          best = b;
          bestQ = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      blob = best || (await canvasToBlob(outCanvas, slot.format, 0.05));
      usedQuality = best ? bestQ : 0.05;

      if (slot.format === 'image/jpeg' && blob) {
        const padTarget = minBytes > 0 && blob.size < minBytes && minBytes <= maxBytes ? Math.round((minBytes + Math.min(maxBytes, minBytes + 3072)) / 2) : 0;
        blob = await finalizeJpeg(blob, dpi, padTarget);
      }
    }

    if (!blob) return;
    if (slot.outUrl) URL.revokeObjectURL(slot.outUrl);
    slot.outBlob = blob;
    slot.outUrl = URL.createObjectURL(blob);
    slot.outQuality = Math.round(usedQuality * 100);
    slot.outDpi = dpi;

    updateReadyDots();
    if (slot !== cur()) return;

    el.outputImg.src = slot.outUrl;
    el.outputImg.hidden = false;
    el.outputPlaceholder.hidden = true;
    el.outputStats.hidden = false;
    el.outDims.textContent = `${w}×${h} px`;
    el.outSize.textContent = formatKb(blob.size);
    el.outQuality.textContent = slot.format === 'image/png' ? 'Lossless' : `${slot.outQuality}%`;
    el.outDpi.textContent = `${dpi} DPI`;
    el.downloadBtn.disabled = false;

    const kb = blob.size / 1024;
    if (kb <= slot.maxKb && kb >= slot.minKb) {
      el.statusBadge.textContent = `Ready · ${formatKb(blob.size)}`;
      el.statusBadge.className = 'status-badge is-ok';
    } else if (kb > slot.maxKb) {
      el.statusBadge.textContent = slot.format === 'image/png' ? 'Over Max KB — switch to JPG' : `Over limit (${formatKb(blob.size)})`;
      el.statusBadge.className = 'status-badge is-error';
    } else {
      el.statusBadge.textContent = `Under Min KB (${formatKb(blob.size)})`;
      el.statusBadge.className = 'status-badge is-warn';
    }
  }

  function updateReadyDots() {
    el.photoReadyDot.hidden = !slots.photo.outBlob;
    el.sigReadyDot.hidden = !slots.signature.outBlob;
    const other = activeTab === 'photo' ? 'signature' : 'photo';
    if (slots[other].outBlob) {
      el.downloadOtherBtn.hidden = false;
      el.downloadOtherBtn.textContent = `Also download ${other === 'photo' ? 'Photo' : 'Signature'}`;
    } else {
      el.downloadOtherBtn.hidden = true;
    }
  }

  function syncUI() {
    const slot = cur();
    const isPhoto = activeTab === 'photo';

    el.tabPhoto.classList.toggle('is-active', isPhoto);
    el.tabPhoto.setAttribute('aria-selected', String(isPhoto));
    el.tabSignature.classList.toggle('is-active', !isPhoto);
    el.tabSignature.setAttribute('aria-selected', String(!isPhoto));

    el.pageTitle.textContent = isPhoto
      ? 'Resize your Photo to exact exam specs.'
      : 'Clean & resize your Signature to exact KB.';
    el.pageSubtitle.textContent = isPhoto
      ? 'Pick a preset or enter custom width, height, DPI, and KB limits. Everything runs privately inside your browser.'
      : 'Remove grey paper shadows, darken ink to black or blue, and hit strict 10–20 KB or custom limits instantly.';
    el.dropTitle.textContent = isPhoto ? 'Drop your photo here or click to upload' : 'Drop your signature photo here';
    el.downloadBtnLabel.textContent = isPhoto ? 'Download Photo' : 'Download Signature';

    el.photoGuide.hidden = !isPhoto;
    el.sigGuide.hidden = isPhoto;
    el.sigTools.hidden = isPhoto;
    el.stampTools.hidden = !isPhoto;

    el.presetSelect.innerHTML = '';
    PRESETS[activeTab].forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      opt.selected = p.id === slot.presetId;
      el.presetSelect.appendChild(opt);
    });

    el.widthInput.value = slot.w;
    el.heightInput.value = slot.h;
    el.unitSelect.value = slot.unit;
    el.dpiInput.value = slot.dpi;
    el.minKbInput.value = slot.minKb;
    el.maxKbInput.value = slot.maxKb;
    el.formatSelect.value = slot.format;
    el.zoomRange.value = slot.zoom;
    el.zoomVal.textContent = `${Math.round(slot.zoom * 100)}%`;
    el.brightRange.value = slot.brightness;
    el.brightVal.textContent = `${slot.brightness}%`;
    el.contrastRange.value = slot.contrast;
    el.contrastVal.textContent = `${slot.contrast}%`;
    el.cleanPaperCheck.checked = slot.cleanPaper;
    el.stampCheck.checked = slot.stampOn;
    el.stampInputs.hidden = !slot.stampOn;
    el.stampName.value = slot.stampName;
    el.stampDate.value = slot.stampDate;

    document.querySelectorAll('[data-ink]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.ink === slot.ink);
    });

    const knownBgs = ['#FFFFFF', '#E6F2FF', '#ECEFF3', 'transparent'];
    if (knownBgs.includes(slot.bg)) el.bgSelect.value = slot.bg;
    if (slot.bg !== 'transparent') el.bgColorInput.value = slot.bg;

    updateReadyDots();
    renderPreview();
  }

  function loadImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      toast('Please upload a valid image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const slot = cur();
        slot.img = img;
        slot.origW = img.naturalWidth;
        slot.origH = img.naturalHeight;
        slot.origBytes = file.size || 0;
        slot.fileName = (file.name || activeTab).replace(/\.[^.]+$/, '');
        slot.zoom = 1;
        slot.panX = 0;
        slot.panY = 0;
        slot.rotation = 0;
        slot.flipX = false;
        syncUI();
        toast(`${activeTab === 'photo' ? 'Photo' : 'Signature'} loaded`);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function loadSampleImage() {
    const c = document.createElement('canvas');
    if (activeTab === 'photo') {
      c.width = 600; c.height = 750;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#E8EEF5'; ctx.fillRect(0, 0, 600, 750);
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath(); ctx.ellipse(300, 740, 220, 210, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(250, 535); ctx.lineTo(300, 630); ctx.lineTo(350, 535); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#D9A78B';
      ctx.fillRect(262, 460, 76, 90);
      ctx.fillStyle = '#E8B89B';
      ctx.beginPath(); ctx.ellipse(300, 325, 118, 150, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1F242D';
      ctx.beginPath(); ctx.ellipse(300, 235, 122, 85, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(190, 275, 22, 65, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(410, 275, 22, 65, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1F242D';
      ctx.beginPath(); ctx.arc(255, 320, 9, 0, Math.PI * 2); ctx.arc(345, 320, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9C5C48'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(300, 385, 32, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      c.width = 700; c.height = 280;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#DCDAD3'; ctx.fillRect(0, 0, 700, 280);
      ctx.strokeStyle = '#1F3A8A'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(75, 195);
      ctx.bezierCurveTo(105, 55, 155, 65, 145, 180);
      ctx.bezierCurveTo(140, 220, 215, 85, 235, 155);
      ctx.bezierCurveTo(250, 200, 290, 110, 330, 150);
      ctx.bezierCurveTo(360, 185, 420, 90, 455, 148);
      ctx.bezierCurveTo(485, 195, 540, 115, 615, 132);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(95, 218); ctx.quadraticCurveTo(340, 195, 595, 208); ctx.stroke();
    }
    c.toBlob((blob) => {
      if (blob) loadImageFile(new File([blob], `sample-${activeTab}.jpg`, { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.92);
  }

  function downloadSlot(type) {
    const slot = slots[type];
    if (!slot.outBlob || !slot.outUrl) return;
    const ext = slot.format === 'image/png' ? 'png' : slot.format === 'image/webp' ? 'webp' : 'jpg';
    const { w, h } = targetSizePx(slot);
    const a = document.createElement('a');
    a.href = slot.outUrl;
    a.download = `${slot.fileName}-${w}x${h}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(`Downloaded ${a.download}`);
  }

  // Events
  el.tabPhoto.addEventListener('click', () => { activeTab = 'photo'; syncUI(); });
  el.tabSignature.addEventListener('click', () => { activeTab = 'signature'; syncUI(); });
  el.uploadBtn.addEventListener('click', (e) => { e.stopPropagation(); el.fileInput.click(); });
  el.sampleBtn.addEventListener('click', (e) => { e.stopPropagation(); loadSampleImage(); });
  el.dropZone.addEventListener('click', () => el.fileInput.click());
  el.replaceBtn.addEventListener('click', () => el.fileInput.click());
  el.removeBtn.addEventListener('click', () => {
    const slot = cur();
    if (slot.outUrl) URL.revokeObjectURL(slot.outUrl);
    slot.img = null; slot.outBlob = null; slot.outUrl = null;
    updateReadyDots();
    renderPreview();
  });

  el.fileInput.addEventListener('change', () => {
    if (el.fileInput.files[0]) loadImageFile(el.fileInput.files[0]);
    el.fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => el.dropZone.addEventListener(evt, (e) => {
    e.preventDefault(); el.dropZone.classList.add('is-dragover');
  }));
  ['dragleave', 'drop'].forEach((evt) => el.dropZone.addEventListener(evt, (e) => {
    e.preventDefault(); el.dropZone.classList.remove('is-dragover');
  }));
  el.dropZone.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files[0]) loadImageFile(e.dataTransfer.files[0]);
  });

  window.addEventListener('paste', (e) => {
    for (const item of e.clipboardData?.items || []) {
      if (item.type?.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) { e.preventDefault(); loadImageFile(f); break; }
      }
    }
  });

  // Drag to pan & wheel to zoom
  let dragging = null;
  el.cropCanvas.addEventListener('pointerdown', (e) => {
    if (!cur().img) return;
    el.cropCanvas.setPointerCapture(e.pointerId);
    dragging = { x: e.clientX, y: e.clientY, px: cur().panX, py: cur().panY };
  });
  el.cropCanvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = el.cropCanvas.getBoundingClientRect();
    cur().panX = dragging.px + (e.clientX - dragging.x) / rect.width;
    cur().panY = dragging.py + (e.clientY - dragging.y) / rect.height;
    renderPreview();
  });
  el.cropCanvas.addEventListener('pointerup', () => { dragging = null; });
  el.cropCanvas.addEventListener('wheel', (e) => {
    if (!cur().img) return;
    e.preventDefault();
    const next = Math.max(0.5, Math.min(4, cur().zoom - e.deltaY * 0.0012));
    cur().zoom = Number(next.toFixed(2));
    el.zoomRange.value = cur().zoom;
    el.zoomVal.textContent = `${Math.round(cur().zoom * 100)}%`;
    renderPreview();
  }, { passive: false });

  el.zoomRange.addEventListener('input', () => {
    cur().zoom = Number(el.zoomRange.value);
    el.zoomVal.textContent = `${Math.round(cur().zoom * 100)}%`;
    renderPreview();
  });
  el.fitBtn.addEventListener('click', () => {
    const s = cur(); if (!s.img) return;
    const { w, h } = targetSizePx(s);
    const rd = rotatedDims(s.img, s.rotation);
    s.zoom = Number((Math.min(w / rd.w, h / rd.h) / Math.max(w / rd.w, h / rd.h)).toFixed(2));
    s.panX = 0; s.panY = 0;
    syncUI();
  });
  el.fillBtn.addEventListener('click', () => { cur().zoom = 1; cur().panX = 0; cur().panY = 0; syncUI(); });
  el.rotLeftBtn.addEventListener('click', () => { cur().rotation = (cur().rotation + 270) % 360; renderPreview(); });
  el.rotRightBtn.addEventListener('click', () => { cur().rotation = (cur().rotation + 90) % 360; renderPreview(); });
  el.flipBtn.addEventListener('click', () => { cur().flipX = !cur().flipX; renderPreview(); });

  el.brightRange.addEventListener('input', () => {
    cur().brightness = Number(el.brightRange.value);
    el.brightVal.textContent = `${cur().brightness}%`;
    renderPreview();
  });
  el.contrastRange.addEventListener('input', () => {
    cur().contrast = Number(el.contrastRange.value);
    el.contrastVal.textContent = `${cur().contrast}%`;
    renderPreview();
  });

  el.cleanPaperCheck.addEventListener('change', () => { cur().cleanPaper = el.cleanPaperCheck.checked; renderPreview(); });
  document.querySelectorAll('[data-ink]').forEach((btn) => btn.addEventListener('click', () => {
    cur().ink = btn.dataset.ink;
    document.querySelectorAll('[data-ink]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderPreview();
  }));

  el.stampCheck.addEventListener('change', () => {
    cur().stampOn = el.stampCheck.checked;
    el.stampInputs.hidden = !cur().stampOn;
    renderPreview();
  });
  el.stampName.addEventListener('input', () => { cur().stampName = el.stampName.value; renderPreview(); });
  el.stampDate.addEventListener('input', () => { cur().stampDate = el.stampDate.value; renderPreview(); });

  // Settings events
  el.presetSelect.addEventListener('change', () => {
    const p = PRESETS[activeTab].find((x) => x.id === el.presetSelect.value);
    if (!p) return;
    const s = cur();
    s.presetId = p.id;
    s.w = p.w; s.h = p.h; s.unit = p.unit; s.dpi = p.dpi;
    s.minKb = p.minKb; s.maxKb = p.maxKb; s.format = p.format;
    syncUI();
  });

  const bindNum = (input, key) => input.addEventListener('input', () => {
    cur()[key] = Number(input.value) || 0;
    cur().presetId = 'custom';
    el.presetSelect.value = 'custom';
    renderPreview();
  });
  bindNum(el.widthInput, 'w');
  bindNum(el.heightInput, 'h');
  bindNum(el.dpiInput, 'dpi');
  bindNum(el.minKbInput, 'minKb');
  bindNum(el.maxKbInput, 'maxKb');

  el.unitSelect.addEventListener('change', () => { cur().unit = el.unitSelect.value; cur().presetId = 'custom'; el.presetSelect.value = 'custom'; renderPreview(); });
  el.formatSelect.addEventListener('change', () => { cur().format = el.formatSelect.value; renderPreview(); });
  el.bgSelect.addEventListener('change', () => {
    cur().bg = el.bgSelect.value;
    if (cur().bg !== 'transparent') el.bgColorInput.value = cur().bg;
    renderPreview();
  });
  el.bgColorInput.addEventListener('input', () => { cur().bg = el.bgColorInput.value; renderPreview(); });

  el.downloadBtn.addEventListener('click', () => downloadSlot(activeTab));
  el.downloadOtherBtn.addEventListener('click', () => downloadSlot(activeTab === 'photo' ? 'signature' : 'photo'));

  syncUI();
})();
