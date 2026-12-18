/* ============================================================
   Lunch 表盘工坊 — editor shell (free canvas, alignment)
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'lunch-face-studio-v2';
  const BUILD = '50';

  const WIDGETS = {
    time: { label: '时间', preview: '12:00', kind: 'text', size: 86, prefix: 'tv_time', x: 45, y: 116 },
    battery: { label: '电量', preview: '86%', kind: 'text', size: 22, prefix: 'tv_battery', x: 26, y: 24 },
    steps: { label: '步数', preview: '6432', kind: 'text', size: 22, prefix: 'tv_steps', x: 196, y: 24 },
    date: { label: '日期', preview: '12-05', kind: 'text', size: 22, prefix: 'tv_date', x: 26, y: 278 },
    week: { label: '星期', preview: 'SAT', kind: 'text', size: 19, prefix: 'tv_week', x: 236, y: 280 },
    text: { label: '文本', preview: 'Aa', kind: 'text', size: 26, prefix: 'tv_text', x: 120, y: 148, text: 'LUNCH' },
    arc: {
      label: '弧形文字', preview: '⌒', kind: 'text', size: 22, prefix: 'tv_arc', x: 80, y: 40, text: 'LUNCH',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M3.5 16a8.5 8.5 0 0 1 17 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7.5 16a4.5 4.5 0 0 1 9 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".45"/></svg>'
    },
    batteryIcon: {
      label: '电量图标', preview: '◫', kind: 'icon', size: 22, prefix: 'iv_battery', x: 8, y: 20,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2" y="7" width="16.5" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4.5" y="9.5" width="9" height="5" rx="1" fill="currentColor"/><rect x="20" y="10" width="2.4" height="4" rx="1" fill="currentColor"/></svg>'
    },
    stepsIcon: {
      label: '步数图标', preview: '⚡', kind: 'icon', size: 22, prefix: 'iv_steps', x: 176, y: 20,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="14" cy="4.4" r="2.2" fill="currentColor"/><path d="M13.4 7.6l-1.6 5.4M13.4 8.6l4 1.4M13.2 9.2l-4.4 1.2M11.8 13l3.4 2.2 1 4M11.8 13l-3.8 1.8-1.4 3.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    ornament: { label: '装饰', preview: '✦', kind: 'ornament', size: 58, prefix: 'iv_ornament', x: 236, y: 74, variant: 'astro' },
    image: {
      label: '图片', preview: '▣', kind: 'image', size: 48, prefix: 'iv_image', x: 40, y: 200,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.4" cy="9.8" r="1.8" fill="currentColor"/><path d="M4.5 17.2l5-5 3.4 3 2.6-2.2 4 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    handHour: {
      label: '时针', preview: '↟', kind: 'hand', variant: 'hour', size: 28, length: 62, thick: 8, prefix: 'v_hour', x: 146, y: 146,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 12V6.8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>'
    },
    handMinute: {
      label: '分针', preview: '↑', kind: 'hand', variant: 'minute', size: 28, length: 92, thick: 5, prefix: 'v_minute', x: 146, y: 146,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 12V3.6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>'
    },
    handSecond: {
      label: '秒针', preview: '↥', kind: 'hand', variant: 'second', size: 28, length: 104, thick: 2, prefix: 'v_second', x: 146, y: 146,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 14.4V3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>'
    },
    line: { label: '分割线', preview: '▬', kind: 'line', size: 2, length: 268, prefix: 'v_line', x: 26, y: 64 }
  };

  const CANVAS_PRESETS = [320, 360, 390, 454, 466];

  const DEFAULTS = {
    name: '未命名表盘',
    pkg: 'com.dudu.watchface.mine',
    fg: '#FFFFFF',
    bg: { type: 'solid', color: '#000000', color2: '#141414', angle: 135, image: null },
    canvas: { w: 320, h: 320 },
    fonts: {},
    widgets: [],
    ropes: [],
    hour24: true,
    showSeconds: false,
    battery: 86,
    charging: false,
    steps: 6432
  };

  const canvas = document.getElementById('face');
  const ctx = canvas.getContext('2d');
  const inspector = document.getElementById('inspector-body');
  const modal = document.getElementById('modal');
  const emptyHint = document.getElementById('empty-hint');
  const watchEl = document.querySelector('.watch');

  let state = loadState();
  Object.keys(state.fonts || {}).forEach(function (id) {
    const f = state.fonts[id];
    if (f && f.data) LunchFace.registerFont(id, f.data);
  });
  let selectedId = null;
  let dpr = 1;
  let drag = null;
  let guides = { v: false, h: false };
  let modalOpen = false;
  let tipsDismissed = false;
  let modalTab = 'config';
  let codeFiles = [];
  let toastTimer = null;
  let saveTimer = null;
  let commitTimer = null;

  const history = [];
  let historyIndex = -1;

  /* ---------- storage ---------- */

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function dims() { return LunchFace.dims(state); }

  function normalize(raw) {
    const s = Object.assign({}, DEFAULTS, raw || {});
    s.bg = Object.assign({}, DEFAULTS.bg, s.bg || {});
    s.canvas = Object.assign({}, DEFAULTS.canvas, s.canvas || {});
    s.canvas.w = Math.max(80, Number(s.canvas.w) || 320);
    s.canvas.h = Math.max(80, Number(s.canvas.h) || 320);
    s.fonts = (s.fonts && typeof s.fonts === 'object') ? s.fonts : {};
    if (typeof s.pkg !== 'string' || !s.pkg.trim()) s.pkg = DEFAULTS.pkg;
    else s.pkg = s.pkg.trim();
    s.widgets = Array.isArray(s.widgets) ? s.widgets.filter(function (w) {
      return w && w.type !== 'imageButton';
    }) : [];
    // 绳子：从控件某条边垂直拉到画布边，显示边距；老版本的 guides 迁移过来
    const SIDES = ['left', 'right', 'top', 'bottom'];
    const ropeList = [];
    if (Array.isArray(s.ropes)) {
      s.ropes.forEach(function (r) {
        if (r && typeof r.id === 'string' && SIDES.indexOf(r.side) >= 0) ropeList.push({ id: r.id, side: r.side });
      });
    }
    if (Array.isArray(s.guides)) {
      s.guides.forEach(function (g) {
        if (g && g.bind && typeof g.bind.id === 'string' && SIDES.indexOf(g.bind.side) >= 0) {
          ropeList.push({ id: g.bind.id, side: g.bind.side });
        }
      });
    }
    s.ropes = [];
    ropeList.forEach(function (r) {
      const dup = s.ropes.some(function (x) { return x.id === r.id && x.side === r.side; });
      if (!dup) s.ropes.push(r);
    });
    delete s.guides;
    s.widgets.forEach(function (w) {
      w.x = Number(w.x) || 0;
      w.y = Number(w.y) || 0;
      w.size = Number(w.size) || 20;
      if (w.color === undefined) w.color = '';
      if (w.tracking === undefined) w.tracking = 0;
      if (w.fontId === undefined) w.fontId = '';
      if (w.align === undefined) w.align = '';
      if (w.image === undefined) w.image = null;
      if (w.imageName === undefined) w.imageName = '';
      if (w.isTime === undefined) w.isTime = false;
      if (w.radius === undefined) w.radius = 120;
      if (w.dir === undefined) w.dir = 'up';
      if (w.type === 'hand') {
        if (w.variant !== 'hour' && w.variant !== 'minute' && w.variant !== 'second') w.variant = 'minute';
        if (w.length === undefined) w.length = w.variant === 'hour' ? 62 : (w.variant === 'second' ? 104 : 92);
        if (w.thick === undefined) w.thick = w.variant === 'hour' ? 8 : (w.variant === 'second' ? 2 : 5);
      }
    });
    return s;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (err) { /* ignore */ }
    return normalize({});
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        toast('保存失败：本地存储空间不足');
      }
    }, 200);
  }

  /* ---------- history ---------- */

  function commit() {
    const snap = JSON.stringify(state);
    if (history[historyIndex] === snap) return;
    history.splice(historyIndex + 1);
    history.push(snap);
    historyIndex = history.length - 1;
    if (history.length > 80) { history.shift(); historyIndex--; }
    save();
  }

  function scheduleCommit() {
    clearTimeout(commitTimer);
    commitTimer = setTimeout(commit, 350);
  }

  function applySnapshot(snap) {
    state = normalize(JSON.parse(snap));
    if (selectedId && !state.widgets.some(function (w) { return w.id === selectedId; })) {
      selectedId = null;
    }
    setupCanvas();
    syncUI();
  }

  function undo() {
    clearTimeout(commitTimer);
    if (historyIndex > 0) {
      historyIndex--;
      applySnapshot(history[historyIndex]);
    }
  }

  function redo() {
    clearTimeout(commitTimer);
    if (historyIndex < history.length - 1) {
      historyIndex++;
      applySnapshot(history[historyIndex]);
    }
  }

  /* ---------- helpers ---------- */

  function selected() {
    return state.widgets.find(function (w) { return w.id === selectedId; }) || null;
  }

  function boxOf(w) {
    return LunchFace.widgetXY(ctx, w, state, new Date());
  }

  function toDesign(ev) {
    const r = canvas.getBoundingClientRect();
    const d = dims();
    return {
      x: (ev.clientX - r.left) / r.width * d.w,
      y: (ev.clientY - r.top) / r.height * d.h
    };
  }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function nextId(prefix) {
    let n = 1;
    const used = state.widgets.map(function (w) { return w.id; });
    while (used.indexOf(prefix + '_' + n) >= 0) n++;
    return prefix + '_' + n;
  }

  function hasAlign(w, axis) {
    return (w.align || '').indexOf(axis) >= 0;
  }

  function toggleAlign(axis) {
    const w = selected();
    if (!w) return;
    let a = w.align || '';
    if (a.indexOf(axis) >= 0) a = a.replace(axis, '');
    else a += axis;
    w.align = a;
    const p = boxOf(w);
    if (axis === 'h') w.x = Math.round(p.x);
    if (axis === 'v') w.y = Math.round(p.y);
    syncInspector();
    commit();
  }

  /* ---------- fonts ---------- */

  let fontInput = null;
  let imgInput = null;

  function safeFontName(filename) {
    const dot = String(filename).lastIndexOf('.');
    const base = (dot > 0 ? filename.slice(0, dot) : filename)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'font';
    let ext = dot > 0 ? filename.slice(dot + 1).toLowerCase() : 'ttf';
    if (['ttf', 'otf', 'woff', 'woff2'].indexOf(ext) < 0) ext = 'ttf';
    return base + '.' + ext;
  }

  function getFontInput() {
    if (!fontInput) {
      fontInput = document.createElement('input');
      fontInput.type = 'file';
      fontInput.accept = '.ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2';
      fontInput.style.display = 'none';
      document.body.appendChild(fontInput);
    }
    return fontInput;
  }

  function pickFont(w) {
    const input = getFontInput();
    input.value = '';
    input.onchange = function () {
      const file = input.files && input.files[0];
      if (!file) return;
      if (file.size > 3 * 1024 * 1024) {
        toast('字体超过 3MB，可能存不进浏览器本地缓存');
      }
      const reader = new FileReader();
      reader.onload = function () {
        const data = String(reader.result);
        const id = 'f' + Date.now().toString(36) + Math.floor(Math.random() * 10000).toString(36);
        state.fonts[id] = { name: safeFontName(file.name), data: data };
        w.fontId = id;
        LunchFace.registerFont(id, data);
        syncInspector();
        commit();
        toast('已应用字体 ' + state.fonts[id].name);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function removeFont(w) {
    const id = w.fontId;
    w.fontId = '';
    if (id) {
      const used = state.widgets.some(function (x) { return x.fontId === id; });
      if (!used) delete state.fonts[id];
    }
    syncInspector();
    commit();
  }

  /* ---------- widget images ---------- */

  function getImageInput() {
    if (!imgInput) {
      imgInput = document.createElement('input');
      imgInput.type = 'file';
      imgInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
      imgInput.style.display = 'none';
      document.body.appendChild(imgInput);
    }
    return imgInput;
  }

  function pickWidgetImage(w) {
    const input = getImageInput();
    input.value = '';
    input.onchange = function () {
      const file = input.files && input.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) {
        toast('请选择图片文件');
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const max = 512;
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * k));
          c.height = Math.max(1, Math.round(img.height * k));
          const g = c.getContext('2d');
          g.drawImage(img, 0, 0, c.width, c.height);
          w.image = c.toDataURL('image/png');
          w.imageName = w.id + '.png';
          syncInspector();
          commit();
          toast('图片已添加 · ' + c.width + ' × ' + c.height);
        };
        img.onerror = function () { toast('图片读取失败'); };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function removeWidgetImage(w) {
    w.image = null;
    w.imageName = '';
    syncInspector();
    commit();
  }

  /* ---------- widgets ---------- */

  function addWidget(type, x, y, centered) {
    const def = WIDGETS[type];
    if (!def) return;
    const d = dims();
    const isHand = def.kind === 'hand';
    const w = {
      id: nextId(def.prefix),
      type: isHand ? 'hand' : type,
      x: 0,
      y: 0,
      size: def.size,
      tracking: 0,
      color: '',
      fontId: '',
      align: ''
    };
    if (type === 'text') w.text = def.text;
    if (type === 'arc') { w.text = def.text; w.isTime = false; w.radius = 120; w.dir = 'up'; }
    if (type === 'line') w.length = def.length;
    if (type === 'ornament') w.variant = 'astro';
    if (type === 'image') { w.image = null; w.imageName = ''; }
    if (isHand) { w.variant = def.variant; w.length = def.length; w.thick = def.thick; }

    const m = LunchFace.measure(ctx, w, state, new Date());
    if (typeof x === 'number' && typeof y === 'number') {
      w.x = Math.round(centered ? x - m.w / 2 : x);
      w.y = Math.round(centered ? y - m.h / 2 : y);
    } else {
      w.x = Math.round(d.w / 2 - m.w / 2);
      w.y = Math.round(d.h / 2 - m.h / 2);
    }
    w.x = clamp(w.x, -m.w + 12, d.w - 12);
    w.y = clamp(w.y, -m.h + 12, d.h - 12);

    state.widgets.push(w);
    selectedId = w.id;
    syncUI();
    commit();
  }

  function deleteSelected() {
    const w = selected();
    if (!w) return;
    state.widgets = state.widgets.filter(function (x) { return x.id !== w.id; });
    state.ropes = state.ropes.filter(function (r) { return r.id !== w.id; });
    selectedId = null;
    syncUI();
    commit();
  }

  // 统一的控件元信息（指针三个变体共用 type='hand'）
  function metaOf(w) {
    if (w.type === 'hand') {
      const names = { hour: '时针', minute: '分针', second: '秒针' };
      return {
        label: names[w.variant] || '指针',
        kind: 'hand',
        prefix: 'v_' + (w.variant || 'minute')
      };
    }
    return WIDGETS[w.type] || { label: w.type };
  }

  function duplicateSelected() {
    const w = selected();
    if (!w) return;
    const copy = clone(w);
    copy.id = nextId(metaOf(w).prefix || 'w');
    copy.align = '';
    copy.x += 8;
    copy.y += 8;
    state.widgets.push(copy);
    selectedId = copy.id;
    syncUI();
    commit();
  }

  function layer(dir) {
    const w = selected();
    if (!w) return;
    const i = state.widgets.indexOf(w);
    const last = state.widgets.length - 1;
    let target = i;
    if (dir === 'up') target = Math.min(last, i + 1);
    if (dir === 'down') target = Math.max(0, i - 1);
    if (dir === 'front') target = last;
    if (dir === 'back') target = 0;
    if (target === i) return;
    state.widgets.splice(i, 1);
    state.widgets.splice(target, 0, w);
    syncUI();
    commit();
  }

  /* ---------- hit test ---------- */

  function hitTest(pt) {
    const now = new Date();
    for (let i = state.widgets.length - 1; i >= 0; i--) {
      const w = state.widgets[i];
      const m = LunchFace.measure(ctx, w, state, now);
      const p = LunchFace.widgetXY(ctx, w, state, now);
      if (w.type === 'hand') {
        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;
        const len = Math.max(8, Number(w.length) || 80);
        const rad = (LunchFace.handAngle(w, now) - 90) * Math.PI / 180;
        const tx = cx + Math.cos(rad) * len;
        const ty = cy + Math.sin(rad) * len;
        if (distToSegment(pt.x, pt.y, cx, cy, tx, ty) <= Math.max(6, (Number(w.thick) || 4) / 2 + 4)) return w;
        if (Math.hypot(pt.x - cx, pt.y - cy) <= 12) return w;
        continue;
      }
      if (pt.x >= p.x - 2 && pt.x <= p.x + m.w + 2 && pt.y >= p.y - 2 && pt.y <= p.y + m.h + 2) {
        return w;
      }
    }
    return null;
  }

  /* ---------- canvas ---------- */

  function setupCanvas() {
    const d = dims();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(d.w * dpr);
    canvas.height = Math.round(d.h * dpr);
    watchEl.style.aspectRatio = d.w + ' / ' + d.h;
  }

  const OVERLAY = '#2F7CF6';
  const OVERLAY_SOFT = 'rgba(47,124,246,0.62)';

  function drawMeasure(g, x1, y1, x2, y2) {
    g.save();
    g.strokeStyle = OVERLAY;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    const a = 4;
    if (y1 === y2) {
      g.beginPath(); g.moveTo(x1 + a, y1 - a); g.lineTo(x1, y1); g.lineTo(x1 + a, y1 + a); g.stroke();
      g.beginPath(); g.moveTo(x2 - a, y2 - a); g.lineTo(x2, y2); g.lineTo(x2 - a, y2 + a); g.stroke();
    } else {
      g.beginPath(); g.moveTo(x1 - a, y1 + a); g.lineTo(x1, y1); g.lineTo(x1 + a, y1 + a); g.stroke();
      g.beginPath(); g.moveTo(x2 - a, y2 - a); g.lineTo(x2, y2); g.lineTo(x2 + a, y2 - a); g.stroke();
    }
    g.restore();
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // 选中框四边的圆点：点一下就从这条边拉一条参考线出来
  function handlePoints(p) {
    return [
      { side: 'left', axis: 'x', pos: p.x, x: p.x, y: p.y + p.h / 2 },
      { side: 'right', axis: 'x', pos: p.x + p.w, x: p.x + p.w, y: p.y + p.h / 2 },
      { side: 'top', axis: 'y', pos: p.y, x: p.x + p.w / 2, y: p.y },
      { side: 'bottom', axis: 'y', pos: p.y + p.h, x: p.x + p.w / 2, y: p.y + p.h }
    ];
  }

  // 绳子：从控件某条边垂直拉到画布边缘，显示这条边的边距
  function hasRope(w, side) {
    return state.ropes.some(function (r) { return r.id === w.id && r.side === side; });
  }

  function toggleRope(w, side) {
    const i = state.ropes.findIndex(function (r) { return r.id === w.id && r.side === side; });
    if (i >= 0) {
      state.ropes.splice(i, 1);
      return false;
    }
    state.ropes.push({ id: w.id, side: side });
    return true;
  }

  function ropeGeometry(r, now) {
    const w = state.widgets.find(function (x) { return x.id === r.id; });
    if (!w) return null;
    const d = dims();
    const p = LunchFace.widgetXY(ctx, w, state, now || new Date());
    const cy = p.y + p.h / 2;
    const cx = p.x + p.w / 2;
    if (r.side === 'left') {
      return { side: r.side, axis: 'h', x1: p.x, y1: cy, x2: 0, y2: cy, dist: Math.round(p.x), knot: { x: p.x, y: cy } };
    }
    if (r.side === 'right') {
      return { side: r.side, axis: 'h', x1: p.x + p.w, y1: cy, x2: d.w, y2: cy, dist: Math.round(d.w - (p.x + p.w)), knot: { x: p.x + p.w, y: cy } };
    }
    if (r.side === 'top') {
      return { side: r.side, axis: 'v', x1: cx, y1: p.y, x2: cx, y2: 0, dist: Math.round(p.y), knot: { x: cx, y: p.y } };
    }
    return { side: r.side, axis: 'v', x1: cx, y1: p.y + p.h, x2: cx, y2: d.h, dist: Math.round(d.h - (p.y + p.h)), knot: { x: cx, y: p.y + p.h } };
  }

  function drawRope(r, now) {
    const g = ropeGeometry(r, now);
    if (!g) return;
    const len = Math.abs(g.axis === 'h' ? g.x2 - g.x1 : g.y2 - g.y1);
    if (len < 0.5) return;

    ctx.save();
    ctx.strokeStyle = OVERLAY;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(g.x1, g.y1);
    ctx.lineTo(g.x2, g.y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const a = 4;
    ctx.beginPath();
    if (g.axis === 'h') {
      const dir = g.x2 < g.x1 ? -1 : 1;
      ctx.moveTo(g.x2 - dir * a, g.y2 - a);
      ctx.lineTo(g.x2, g.y2);
      ctx.lineTo(g.x2 - dir * a, g.y2 + a);
    } else {
      const dir = g.y2 < g.y1 ? -1 : 1;
      ctx.moveTo(g.x2 - a, g.y2 - dir * a);
      ctx.lineTo(g.x2, g.y2);
      ctx.lineTo(g.x2 + a, g.y2 - dir * a);
    }
    ctx.stroke();

    // 结
    ctx.beginPath();
    ctx.arc(g.knot.x, g.knot.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = OVERLAY;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 距离数字
    if (len >= 18) {
      const label = String(g.dist);
      ctx.font = '600 8px "Segoe UI", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(label).width;
      let bx, by;
      if (g.axis === 'h') {
        bx = (g.x1 + g.x2) / 2 - tw / 2 - 4;
        by = g.y1 - 17;
      } else {
        bx = g.x1 + 7;
        by = (g.y1 + g.y2) / 2 - 6;
      }
      ctx.fillStyle = 'rgba(47,124,246,0.9)';
      roundRect(ctx, bx, by, tw + 8, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, bx + 4, by + 6.5);
    }
    ctx.restore();
  }

  function frame(ts) {
    const d = dims();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const now = new Date();
    LunchFace.draw(ctx, state, now, ts / 1000);

    // 画布中心参考线（拖动时临时出现）
    if (guides.v) {
      ctx.save();
      ctx.strokeStyle = OVERLAY_SOFT;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(d.w / 2, 0);
      ctx.lineTo(d.w / 2, d.h);
      ctx.stroke();
      ctx.restore();
    }
    if (guides.h) {
      ctx.save();
      ctx.strokeStyle = OVERLAY_SOFT;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, d.h / 2);
      ctx.lineTo(d.w, d.h / 2);
      ctx.stroke();
      ctx.restore();
    }

    // 绳子：从控件边垂直拉到画布边
    state.ropes.forEach(function (r) {
      drawRope(r, now);
    });

    const w = selected();
    if (w) {
      const p = LunchFace.widgetXY(ctx, w, state, now);

      const centeredH = hasAlign(w, 'h');
      const centeredV = hasAlign(w, 'v');
      if (centeredH && p.x > 6 && d.w - (p.x + p.w) > 6) {
        const cy = p.y + p.h / 2;
        drawMeasure(ctx, 0, cy, p.x, cy);
        drawMeasure(ctx, p.x + p.w, cy, d.w, cy);
      }
      if (centeredV && p.y > 6 && d.h - (p.y + p.h) > 6) {
        const cx = p.x + p.w / 2;
        drawMeasure(ctx, cx, 0, cx, p.y);
        drawMeasure(ctx, cx, p.y + p.h, cx, d.h);
      }

      // 选中框
      ctx.save();
      ctx.strokeStyle = OVERLAY;
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x + 0.5, p.y + 0.5, Math.max(1, p.w - 1), Math.max(1, p.h - 1));
      ctx.restore();

      // 四角方块
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = OVERLAY;
      ctx.fillStyle = '#FFFFFF';
      [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]].forEach(function (c) {
        ctx.beginPath();
        ctx.rect(c[0] - 3.5, c[1] - 3.5, 7, 7);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      // 四边圆点：点一下加/删这条边的绳子
      ctx.save();
      handlePoints(p).forEach(function (hpt) {
        const on = hasRope(w, hpt.side);
        ctx.beginPath();
        ctx.arc(hpt.x, hpt.y, on ? 5.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = on ? '#FFFFFF' : OVERLAY;
        ctx.fill();
        ctx.strokeStyle = on ? OVERLAY : '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (on) {
          ctx.beginPath();
          ctx.arc(hpt.x, hpt.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = OVERLAY;
          ctx.fill();
        }
      });
      ctx.restore();
    }

    requestAnimationFrame(frame);
  }

  function snap(w, x, y) {
    const d = dims();
    const m = LunchFace.measure(ctx, w, state, new Date());
    let sx = x;
    let sy = y;

    const vGuide = Math.abs(x + m.w / 2 - d.w / 2) <= 4;
    const hGuide = Math.abs(y + m.h / 2 - d.h / 2) <= 4;
    if (vGuide) sx = d.w / 2 - m.w / 2;
    if (hGuide) sy = d.h / 2 - m.h / 2;
    guides.v = vGuide;
    guides.h = hGuide;

    return { x: Math.round(sx), y: Math.round(sy) };
  }

  function hitHandle(pt) {
    const w = selected();
    if (!w) return null;
    const pts = handlePoints(boxOf(w));
    for (let i = 0; i < pts.length; i++) {
      const dx = pt.x - pts[i].x;
      const dy = pt.y - pts[i].y;
      if (dx * dx + dy * dy <= 100) return pts[i];
    }
    return null;
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    let t = len2 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return Math.hypot(px - cx, py - cy);
  }

  function hitRope(pt) {
    const now = new Date();
    for (let i = state.ropes.length - 1; i >= 0; i--) {
      const g = ropeGeometry(state.ropes[i], now);
      if (!g) continue;
      if (distToSegment(pt.x, pt.y, g.x1, g.y1, g.x2, g.y2) <= 5) return state.ropes[i];
    }
    return null;
  }

  function syncGuideUI() {
    const btn = document.getElementById('btn-guides-clear');
    if (!btn) return;
    btn.hidden = state.ropes.length === 0;
    btn.textContent = '清除绳子（' + state.ropes.length + '）';
  }

  function bindCanvas() {
    canvas.addEventListener('pointerdown', function (e) {
      const pt = toDesign(e);

      // 1. 点在选中框的圆点上：加/删这条边的绳子
      const handle = hitHandle(pt);
      if (handle) {
        const owner = selected();
        if (owner) {
          const on = toggleRope(owner, handle.side);
          syncGuideUI();
          commit();
          toast(on ? '已加绳子：' + handle.side + ' 边到画布的距离' : '绳子已移除');
        }
        e.preventDefault();
        return;
      }

      const hit = hitTest(pt);
      if (!hit) {
        selectedId = null;
        syncInspector();
        return;
      }
      selectedId = hit.id;
      syncInspector();

      const p = boxOf(hit);
      drag = { id: hit.id, ox: pt.x - p.x, oy: pt.y - p.y, start: pt, moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      canvas.style.cursor = 'grabbing';
      e.preventDefault();
    });

    canvas.addEventListener('pointermove', function (e) {
      const pt = toDesign(e);

      if (!drag) {
        canvas.style.cursor = hitHandle(pt) ? 'pointer' : (hitTest(pt) ? 'move' : 'default');
        return;
      }
      const w = state.widgets.find(function (x) { return x.id === drag.id; });
      if (!w) return;

      if (!drag.moved) {
        if (Math.abs(pt.x - drag.start.x) + Math.abs(pt.y - drag.start.y) > 3) drag.moved = true;
        else return;
      }

      const d = dims();
      const m = LunchFace.measure(ctx, w, state, new Date());

      // 拖动即解除该轴的中心约束
      if (hasAlign(w, 'h') && Math.abs(pt.x - drag.start.x) > 4) w.align = w.align.replace('h', '');
      if (hasAlign(w, 'v') && Math.abs(pt.y - drag.start.y) > 4) w.align = w.align.replace('v', '');

      const pos = snap(w, pt.x - drag.ox, pt.y - drag.oy);
      if (!hasAlign(w, 'h')) w.x = clamp(pos.x, -m.w + 12, d.w - 12);
      if (!hasAlign(w, 'v')) w.y = clamp(pos.y, -m.h + 12, d.h - 12);
      syncPositionFields();
    });

    canvas.addEventListener('pointerup', function (e) {
      if (!drag) return;
      if (drag.moved) commit();
      drag = null;
      guides.v = false;
      guides.h = false;
      canvas.style.cursor = 'move';
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });

    canvas.addEventListener('pointercancel', function () {
      drag = null;
      guides.v = false;
      guides.h = false;
    });

    // 双击绳子删除
    canvas.addEventListener('dblclick', function (e) {
      const r = hitRope(toDesign(e));
      if (r) {
        const i = state.ropes.indexOf(r);
        if (i >= 0) state.ropes.splice(i, 1);
        syncGuideUI();
        commit();
        toast('绳子已删除');
      }
    });

    canvas.addEventListener('pointerleave', function () {
      if (!drag) canvas.style.cursor = 'default';
    });
  }

  /* ---------- palette ---------- */

  function renderPalette() {
    const wrap = document.getElementById('palette');
    wrap.innerHTML = '';
    Object.keys(WIDGETS).forEach(function (type) {
      const def = WIDGETS[type];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item';
      btn.dataset.type = type;

      const glyph = document.createElement('span');
      glyph.className = 'palette-glyph palette-glyph-' + type;
      if (def.svg) glyph.innerHTML = def.svg;
      else glyph.textContent = def.preview;

      const label = document.createElement('span');
      label.className = 'palette-label';
      label.textContent = def.label;

      btn.appendChild(glyph);
      btn.appendChild(label);
      bindPaletteDrag(btn, type);
      wrap.appendChild(btn);
    });
  }

  function bindPaletteDrag(btn, type) {
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;

      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.textContent = WIDGETS[type].label;
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
      document.body.appendChild(ghost);

      function onMove(ev) {
        if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 3) moved = true;
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
      }

      function onUp(ev) {
        window.removeEventListener('pointermove', onMove);
        ghost.remove();
        const r = canvas.getBoundingClientRect();
        const inside = ev.clientX >= r.left && ev.clientX <= r.right &&
          ev.clientY >= r.top && ev.clientY <= r.bottom;
        if (!moved) {
          addWidget(type);
        } else if (inside) {
          const p = toDesign(ev);
          addWidget(type, p.x, p.y, true);
        }
      }

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp, { once: true });
    });
  }

  /* ---------- inspector ---------- */

  function segControl(prop, options, value) {
    return '<div class="seg seg-sm" data-seg="' + prop + '">' +
      options.map(function (o) {
        return '<button type="button" data-value="' + o.value + '"' +
          (o.value === value ? ' class="is-active"' : '') + '>' + o.label + '</button>';
      }).join('') + '</div>';
  }

  function numberField(prop, label, value, min, max, disabled) {
    return '<label class="num-field' + (disabled ? ' is-disabled' : '') + '"><span>' + label + '</span>' +
      '<input type="number" data-prop="' + prop + '" value="' + Math.round(value) + '" min="' + min + '" max="' + max + '"' +
      (disabled ? ' disabled' : '') + '></label>';
  }

  function renderEmptyInspector() {
    const d = dims();
    return '' +
      '<div class="insp-head">' +
        '<div><div class="insp-type">画布</div><div class="insp-name">' + d.w + ' × ' + d.h + ' dp</div></div>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">表盘名称</div>' +
        '<input class="text-input" type="text" maxlength="18" id="insp-name" value="' + escapeAttr(state.name) + '">' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">应用包名</div>' +
        '<input class="text-input" type="text" id="insp-pkg" spellcheck="false" placeholder="com.example.watchface" value="' + escapeAttr(state.pkg) + '">' +
        '<p class="font-hint" id="pkg-hint">Java 的 package、watchface_config.xml 和 ArcTextView 都会用这个包名。</p>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">表盘尺寸</div>' +
        '<div class="preset-row">' +
          CANVAS_PRESETS.map(function (s) {
            const active = (d.w === s && d.h === s) ? ' is-active' : '';
            return '<button type="button" class="btn btn-mini' + active + '" data-canvas="' + s + '">' + s + '</button>';
          }).join('') +
        '</div>' +
        '<div class="insp-row">' +
          '<label class="num-field"><span>W</span><input type="number" id="canvas-w" value="' + d.w + '" min="80" max="640"></label>' +
          '<label class="num-field"><span>H</span><input type="number" id="canvas-h" value="' + d.h + '" min="80" max="640"></label>' +
        '</div>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-row insp-row-stat">' +
          '<div><span class="stat-num">' + state.widgets.length + '</span><span class="stat-label">控件</span></div>' +
          '<div><span class="stat-num">' + d.w + '</span><span class="stat-label">画布宽</span></div>' +
          '<div><span class="stat-num">' + d.h + '</span><span class="stat-label">画布高</span></div>' +
        '</div>' +
      '</div>' +
      '<p class="insp-empty">在画布上选中控件，这里会显示位置、字体、颜色等属性。<br>也可以直接把左侧组件拖到画布上。</p>';
  }

  function renderWidgetInspector(w) {
    const def = metaOf(w);
    const kind = def.kind;
    const p = boxOf(w);

    let html = '' +
      '<div class="insp-head">' +
        '<div><div class="insp-type">' + def.label + '</div><div class="insp-name">' + w.id + '</div></div>' +
        '<div class="insp-actions">' +
          '<button class="icon-btn" type="button" data-act="duplicate" title="复制 (Ctrl+D)">⧉</button>' +
          '<button class="icon-btn" type="button" data-act="delete" title="删除 (Delete)">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">位置</div>' +
        '<div class="insp-row">' +
          numberField('x', 'X', p.x, -400, 800, hasAlign(w, 'h')) +
          numberField('y', 'Y', p.y, -400, 800, hasAlign(w, 'v')) +
        '</div>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">对齐画布</div>' +
        '<div class="align-row">' +
          '<button type="button" class="btn btn-mini' + (hasAlign(w, 'h') ? ' is-active' : '') + '" data-align="h">水平居中</button>' +
          '<button type="button" class="btn btn-mini' + (hasAlign(w, 'v') ? ' is-active' : '') + '" data-align="v">垂直居中</button>' +
        '</div>' +
      '</div>' +
      '<div class="insp-section">' +
        '<div class="insp-label">层级</div>' +
        '<div class="layer-row">' +
          '<button type="button" class="btn btn-mini" data-act="back">置底</button>' +
          '<button type="button" class="btn btn-mini" data-act="down">下移</button>' +
          '<button type="button" class="btn btn-mini" data-act="up">上移</button>' +
          '<button type="button" class="btn btn-mini" data-act="front">置顶</button>' +
        '</div>' +
      '</div>';

    if (kind === 'text') {
      const record = w.fontId && state.fonts[w.fontId];
      html += '<div class="insp-section"><div class="insp-label">字体</div>';
      if (record) {
        html += '<div class="font-file">' +
          '<span class="font-name">' + escapeAttr(record.name) + '</span>' +
          '<button type="button" class="btn btn-mini" data-font="replace">更换</button>' +
          '<button type="button" class="btn btn-mini" data-font="remove">移除</button>' +
          '</div>' +
          '<p class="font-hint">只用于网页预览，导出不会打包字体。<br>请把 <code>' + escapeAttr(record.name) + '</code> 放到 <code>app/src/main/assets/fonts/</code>。</p>';
      } else {
        html += '<button type="button" class="btn btn-block" data-font="upload">上传字体（.ttf / .otf / .woff）</button>' +
          '<p class="font-hint">上传后立即预览；字体不会打进导出工程，<br>需要自己放进 <code>assets/fonts/</code> 并在代码里引用。</p>';
      }
      html += '</div>';

      if (w.type === 'arc') {
        html += '<div class="insp-section">' +
          '<div class="insp-label">弧形</div>' +
          '<div class="switch-list">' +
            '<label class="switch-row"><span class="switch-label">显示时间</span>' +
              '<input type="checkbox" data-prop="isTime"' + (w.isTime ? ' checked' : '') + '>' +
              '<span class="switch-track"><span class="switch-knob"></span></span></label>' +
          '</div>' +
          '<div class="insp-label" style="margin-top:12px">方向</div>' +
          segControl('dir', [
            { value: 'up', label: '上弧' },
            { value: 'down', label: '下弧' }
          ], w.dir || 'up') +
          '<div class="field">' +
            '<div class="field-head"><span>弧度半径</span><span class="field-val" id="radius-val">' + Math.round(w.radius || 120) + 'px</span></div>' +
            '<input type="range" data-prop="radius" min="40" max="400" step="1" value="' + Math.round(w.radius || 120) + '">' +
          '</div>' +
        '</div>';
      }

      html += '<div class="insp-section">' +
        '<div class="field-head"><span>字号</span><span class="field-val" id="size-val">' + Math.round(w.size) + 'px</span></div>' +
        '<input type="range" data-prop="size" min="8" max="150" step="1" value="' + Math.round(w.size) + '">' +
        '</div>';

      html += '<div class="insp-section">' +
        '<div class="field-head"><span>字距</span><span class="field-val" id="tracking-val">' + (w.tracking || 0) + 'px</span></div>' +
        '<input type="range" data-prop="tracking" min="0" max="16" step="0.5" value="' + (w.tracking || 0) + '">' +
        '</div>';

      if (w.type === 'text' || (w.type === 'arc' && !w.isTime)) {
        html += '<div class="insp-section"><div class="insp-label">内容</div>' +
          '<input class="text-input" type="text" data-prop="text" value="' + escapeAttr(w.text || '') + '" maxlength="24">' +
          '</div>';
      }

      if (w.type === 'time') {
        html += '<div class="insp-section"><div class="insp-label">时间格式</div>' +
          '<div class="switch-list">' +
            '<label class="switch-row"><span class="switch-label">24 小时制</span>' +
              '<input type="checkbox" data-prop="hour24"' + (state.hour24 ? ' checked' : '') + '>' +
              '<span class="switch-track"><span class="switch-knob"></span></span></label>' +
            '<label class="switch-row"><span class="switch-label">显示秒</span>' +
              '<input type="checkbox" data-prop="showSeconds"' + (state.showSeconds ? ' checked' : '') + '>' +
              '<span class="switch-track"><span class="switch-knob"></span></span></label>' +
          '</div></div>';
      }
    }

    if (kind === 'hand') {
      html += '<div class="insp-section"><div class="insp-label">指针</div>' +
        '<div class="field"><div class="field-head"><span>长度</span><span class="field-val" id="len-val">' + Math.round(w.length) + 'px</span></div>' +
        '<input type="range" data-prop="length" min="10" max="260" step="1" value="' + Math.round(w.length) + '"></div>' +
        '<div class="field"><div class="field-head"><span>粗细</span><span class="field-val" id="thick-val">' + Math.round(w.thick) + 'px</span></div>' +
        '<input type="range" data-prop="thick" min="1" max="24" step="1" value="' + Math.round(w.thick) + '"></div>' +
        '<p class="font-hint">指针绕自己的中心旋转；把控件拖到表盘中心即可。</p>' +
        '</div>';
    }

    if (kind === 'icon' || kind === 'ornament') {
      html += '<div class="insp-section">' +
        '<div class="field-head"><span>尺寸</span><span class="field-val" id="size-val">' + Math.round(w.size) + 'px</span></div>' +
        '<input type="range" data-prop="size" min="10" max="160" step="1" value="' + Math.round(w.size) + '">' +
        '</div>';
    }

    if (kind === 'ornament') {
      html += '<div class="insp-section"><div class="insp-label">样式</div>' +
        segControl('variant', [
          { value: 'astro', label: '太空人' },
          { value: 'ring', label: '星环' }
        ], w.variant || 'astro') + '</div>';
    }

    if (kind === 'image') {
      const drawable = w.id;
      html += '<div class="insp-section"><div class="insp-label">图片</div>';
      if (w.image) {
        html += '<div class="font-file">' +
          '<span class="font-name">' + escapeAttr(drawable) + '.png</span>' +
          '<button type="button" class="btn btn-mini" data-img="replace">更换</button>' +
          '<button type="button" class="btn btn-mini" data-img="remove">移除</button>' +
          '</div>' +
          '<p class="font-hint">导出后把这张图保存为<br><code>app/src/main/res/drawable/' + escapeAttr(drawable) + '.png</code>。</p>';
      } else {
        html += '<button type="button" class="btn btn-block" data-img="upload">上传图片（PNG / JPG）</button>' +
          '<p class="font-hint">建议用带透明通道的 PNG。<br>图片不会打进导出工程，需要自己放进 <code>res/drawable/</code>。</p>';
      }
      html += '</div>';

      html += '<div class="insp-section">' +
        '<div class="field-head"><span>尺寸</span><span class="field-val" id="size-val">' + Math.round(w.size) + 'px</span></div>' +
        '<input type="range" data-prop="size" min="12" max="200" step="1" value="' + Math.round(w.size) + '">' +
        '</div>';
    }

    if (kind === 'line') {
      html += '<div class="insp-section">' +
        '<div class="field-head"><span>长度</span><span class="field-val" id="len-val">' + Math.round(w.length) + 'px</span></div>' +
        '<input type="range" data-prop="length" min="10" max="640" step="1" value="' + Math.round(w.length) + '">' +
        '</div>' +
        '<div class="insp-section">' +
        '<div class="field-head"><span>粗细</span><span class="field-val" id="thick-val">' + Math.round(w.size) + 'px</span></div>' +
        '<input type="range" data-prop="size" min="1" max="24" step="1" value="' + Math.round(w.size) + '">' +
        '</div>';
    }

    if (kind !== 'image') {
      html += '<div class="insp-section"><div class="insp-label">颜色</div>' +
        '<div class="color-line">' +
          '<input type="color" data-prop="colorInput" value="' + (w.color || state.fg) + '"' + (w.color ? '' : ' disabled') + '>' +
          '<label class="check-line"><input type="checkbox" data-prop="inheritColor"' + (w.color ? '' : ' checked') + '> 跟随前景色</label>' +
        '</div></div>';
    }

    return html;
  }

  function escapeAttr(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function syncInspector() {
    const w = selected();
    inspector.innerHTML = w ? renderWidgetInspector(w) : renderEmptyInspector();
    bindInspector(w);
    requestAnimationFrame(refreshSegIndicators);
  }

  function bindInspector(w) {
    const nameInput = document.getElementById('insp-name');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        state.name = nameInput.value;
        updateStageName();
        scheduleCommit();
      });
    }

    const pkgInput = document.getElementById('insp-pkg');
    if (pkgInput) {
      pkgInput.addEventListener('input', function () {
        state.pkg = pkgInput.value.trim();
        const ok = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(state.pkg);
        pkgInput.classList.toggle('is-invalid', !ok && state.pkg.length > 0);
        const hint = document.getElementById('pkg-hint');
        if (hint) {
          hint.textContent = ok
            ? 'Java 的 package、watchface_config.xml 和 ArcTextView 都会用这个包名。'
            : '格式不对：需要像 com.example.watchface 这样，至少两段，不能有中文或空格。';
        }
        scheduleCommit();
      });
    }

    const cw = document.getElementById('canvas-w');
    const ch = document.getElementById('canvas-h');
    if (cw && ch) {
      const apply = function () {
        const d = dims();
        const ww = clamp(Number(cw.value) || d.w, 80, 640);
        const hh = clamp(Number(ch.value) || d.h, 80, 640);
        setCanvasSize(ww, hh);
      };
      cw.addEventListener('change', apply);
      ch.addEventListener('change', apply);
    }
    inspector.querySelectorAll('[data-canvas]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const s = Number(btn.dataset.canvas);
        setCanvasSize(s, s);
      });
    });

    inspector.querySelectorAll('[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.dataset.act;
        if (act === 'delete') deleteSelected();
        else if (act === 'duplicate') duplicateSelected();
        else if (act) layer(act);
      });
    });

    inspector.querySelectorAll('[data-align]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleAlign(btn.dataset.align);
      });
    });

    inspector.querySelectorAll('[data-seg]').forEach(function (seg) {
      const prop = seg.dataset.seg;
      seg.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          w[prop] = btn.dataset.value;
          syncInspector();
          scheduleCommit();
        });
      });
    });

    inspector.querySelectorAll('[data-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.dataset.font;
        if (act === 'remove') removeFont(w);
        else pickFont(w);
      });
    });

    inspector.querySelectorAll('[data-img]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.dataset.img;
        if (act === 'remove') removeWidgetImage(w);
        else pickWidgetImage(w);
      });
    });

    inspector.querySelectorAll('input[data-prop]').forEach(function (el) {
      const prop = el.dataset.prop;
      if (prop === 'inheritColor') {
        el.addEventListener('change', function () {
          if (el.checked) w.color = '';
          else w.color = state.fg;
          syncInspector();
          scheduleCommit();
        });
        return;
      }
      if (prop === 'colorInput') {
        el.addEventListener('input', function () {
          w.color = el.value;
          scheduleCommit();
        });
        return;
      }
      if (prop === 'hour24' || prop === 'showSeconds') {
        el.addEventListener('change', function () {
          state[prop] = el.checked;
          scheduleCommit();
        });
        return;
      }
      el.addEventListener('input', function () {
        if (el.disabled) return;
        let value = el.type === 'checkbox' ? el.checked : el.value;
        if (el.type === 'range' || el.type === 'number') value = Number(value);
        if (prop === 'isTime') {
          w.isTime = !!value;
          syncInspector();
          scheduleCommit();
          return;
        }
        if (prop === 'text') w.text = String(value);
        else if (prop === 'x' || prop === 'y') w[prop] = Math.round(value);
        else if (prop === 'size' || prop === 'length' || prop === 'tracking' || prop === 'radius' || prop === 'thick') w[prop] = value;
        else state[prop] = value;

        if (prop === 'size') {
          const el2 = document.getElementById('size-val');
          if (el2) el2.textContent = Math.round(w.size) + 'px';
        }
        if (prop === 'tracking') {
          const el2 = document.getElementById('tracking-val');
          if (el2) el2.textContent = w.tracking + 'px';
        }
        if (prop === 'length') {
          const el2 = document.getElementById('len-val');
          if (el2) el2.textContent = Math.round(w.length) + 'px';
        }
        if (prop === 'radius') {
          const el2 = document.getElementById('radius-val');
          if (el2) el2.textContent = Math.round(w.radius) + 'px';
        }
        if (prop === 'thick') {
          const el2 = document.getElementById('thick-val');
          if (el2) el2.textContent = Math.round(w.thick) + 'px';
        }
        scheduleCommit();
      });
    });
  }

  function syncPositionFields() {
    const w = selected();
    if (!w) return;
    const p = boxOf(w);
    const x = inspector.querySelector('input[data-prop="x"]');
    const y = inspector.querySelector('input[data-prop="y"]');
    if (x && !x.disabled) x.value = Math.round(p.x);
    if (y && !y.disabled) y.value = Math.round(p.y);
  }

  /* ---------- canvas size ---------- */

  function setCanvasSize(w, h) {
    const d = dims();
    if (w === d.w && h === d.h) return;
    const kx = w / d.w;
    const ky = h / d.h;
    const ks = Math.min(kx, ky);
    state.widgets.forEach(function (item) {
      item.x = Math.round(item.x * kx);
      item.y = Math.round(item.y * ky);
      item.size = Math.max(4, Math.round(item.size * ks));
      if (item.length) item.length = Math.round(item.length * kx);
    });
    state.canvas = { w: w, h: h };
    setupCanvas();
    syncUI();
    commit();
  }

  /* ---------- background ---------- */

  function syncBackgroundUI() {
    const bg = state.bg;
    document.querySelectorAll('#bg-type-seg button').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.value === bg.type);
    });
    document.getElementById('bg-color').value = bg.color || '#000000';
    document.getElementById('bg-color2').value = bg.color2 || '#141414';
    document.getElementById('fg-color').value = state.fg;
    document.getElementById('bg-color-hex').textContent = String(bg.color || '#000000').toUpperCase();
    document.getElementById('bg-color2-hex').textContent = String(bg.color2 || '#141414').toUpperCase();
    document.getElementById('fg-color-hex').textContent = String(state.fg).toUpperCase();
    document.getElementById('bg-c2-wrap').style.display = bg.type === 'gradient' ? 'flex' : 'none';
    document.getElementById('bg-colors').classList.toggle('two', bg.type !== 'gradient');
    document.getElementById('bg-angle-field').style.display = bg.type === 'gradient' ? 'block' : 'none';
    document.getElementById('bg-image-field').style.display = bg.type === 'image' ? 'block' : 'none';
    document.getElementById('bg-angle').value = bg.angle || 135;
    document.getElementById('bg-angle-val').textContent = (bg.angle || 135) + '°';
    document.getElementById('bg-image-name').textContent = bg.image ? '已选择' : '未选择';
  }

  function bindBackground() {
    document.querySelectorAll('#bg-type-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.bg.type = btn.dataset.value;
        syncBackgroundUI();
        scheduleCommit();
      });
    });

    document.getElementById('bg-color').addEventListener('input', function (e) {
      state.bg.color = e.target.value;
      document.getElementById('bg-color-hex').textContent = e.target.value.toUpperCase();
      scheduleCommit();
    });
    document.getElementById('bg-color2').addEventListener('input', function (e) {
      state.bg.color2 = e.target.value;
      document.getElementById('bg-color2-hex').textContent = e.target.value.toUpperCase();
      scheduleCommit();
    });
    document.getElementById('fg-color').addEventListener('input', function (e) {
      state.fg = e.target.value;
      document.getElementById('fg-color-hex').textContent = e.target.value.toUpperCase();
      scheduleCommit();
    });
    document.getElementById('bg-angle').addEventListener('input', function (e) {
      state.bg.angle = Number(e.target.value);
      document.getElementById('bg-angle-val').textContent = state.bg.angle + '°';
      scheduleCommit();
    });

    document.getElementById('btn-bg-image').addEventListener('click', function () {
      document.getElementById('bg-file').click();
    });
    document.getElementById('bg-file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const c = document.createElement('canvas');
          const max = 1280;
          const k = Math.min(1, max / Math.max(img.width, img.height));
          c.width = Math.round(img.width * k);
          c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          state.bg.image = c.toDataURL('image/jpeg', 0.86);
          state.bg.type = 'image';
          syncBackgroundUI();
          scheduleCommit();
          toast('背景图已更新');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
    document.getElementById('btn-bg-clear').addEventListener('click', function () {
      state.bg.image = null;
      state.bg.type = 'solid';
      syncBackgroundUI();
      scheduleCommit();
    });
    const panelBgExport = document.getElementById('btn-bg-export-panel');
    if (panelBgExport) panelBgExport.addEventListener('click', exportBackground);
  }

  /* ---------- data ---------- */

  function bindData() {
    const battery = document.getElementById('demo-battery');
    const steps = document.getElementById('demo-steps');
    const charging = document.getElementById('demo-charging');

    battery.value = state.battery;
    steps.value = state.steps;
    charging.checked = state.charging;
    document.getElementById('battery-val').textContent = Math.round(state.battery) + '%';
    document.getElementById('steps-val').textContent = Math.round(state.steps).toLocaleString('en-US');

    battery.addEventListener('input', function () {
      state.battery = Number(battery.value);
      document.getElementById('battery-val').textContent = Math.round(state.battery) + '%';
      scheduleCommit();
    });
    steps.addEventListener('input', function () {
      state.steps = Number(steps.value);
      document.getElementById('steps-val').textContent = Math.round(state.steps).toLocaleString('en-US');
      scheduleCommit();
    });
    charging.addEventListener('change', function () {
      state.charging = charging.checked;
      scheduleCommit();
    });
  }

  /* ---------- stage ---------- */

  function updateStageName() {
    document.getElementById('stage-name').textContent = state.name || '未命名表盘';
  }

  function updateStageMeta() {
    const d = dims();
    document.getElementById('stage-meta').textContent = d.w + ' × ' + d.h + ' · 拖拽移动 · 方向键微调';
  }

  function syncEmptyHint() {
    emptyHint.style.display = state.widgets.length ? 'none' : 'flex';
  }

  function syncUI() {
    syncInspector();
    syncBackgroundUI();
    syncEmptyHint();
    syncGuideUI();
    updateStageName();
    updateStageMeta();
    document.getElementById('demo-battery').value = state.battery;
    document.getElementById('demo-steps').value = state.steps;
    document.getElementById('demo-charging').checked = state.charging;
    document.getElementById('battery-val').textContent = Math.round(state.battery) + '%';
    document.getElementById('steps-val').textContent = Math.round(state.steps).toLocaleString('en-US');
  }

  /* ---------- export png ---------- */

  function safeName(str) {
    return String(str || 'watchface').replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '-').slice(0, 24) || 'watchface';
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  }

  function exportPng() {
    const d = dims();
    const scale = 3;
    const out = document.createElement('canvas');
    out.width = d.w * scale;
    out.height = d.h * scale;
    const g = out.getContext('2d');
    g.scale(scale, scale);
    LunchFace.draw(g, state, new Date(), performance.now() / 1000);
    out.toBlob(function (blob) {
      downloadBlob(blob, 'lunch-' + safeName(state.name) + '.png');
      toast('PNG 已导出 · ' + (d.w * scale) + ' × ' + (d.h * scale));
    }, 'image/png');
  }

  // 背景图按画布比例 cover 裁切后导出，可直接当 res/drawable/face_bg.png 用
  function exportBackground() {
    const bg = state.bg || {};
    if (!bg.image) {
      toast('当前没有图片背景');
      return;
    }
    const d = dims();
    const scale = 3;
    const img = new Image();
    img.onload = function () {
      const c = document.createElement('canvas');
      c.width = Math.round(d.w * scale);
      c.height = Math.round(d.h * scale);
      const g = c.getContext('2d');
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const k = Math.max(c.width / iw, c.height / ih);
      const dw = iw * k;
      const dh = ih * k;
      g.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      c.toBlob(function (blob) {
        downloadBlob(blob, 'face_bg.png');
        toast('背景图已导出 · ' + c.width + ' × ' + c.height);
      }, 'image/png');
    };
    img.onerror = function () { toast('背景图加载失败'); };
    img.src = bg.image;
  }

  /* ---------- code modal ---------- */

  function refreshCode() {
    codeFiles = LunchCodeGen.files(state);
    const tabs = document.getElementById('export-tabs');
    tabs.innerHTML = '';
    codeFiles.forEach(function (f) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.label;
      b.classList.toggle('is-active', f.key === modalTab);
      b.addEventListener('click', function () {
        modalTab = f.key;
        refreshCode();
      });
      tabs.appendChild(b);
    });
    let file = codeFiles.find(function (f) { return f.key === modalTab; });
    if (!file) { file = codeFiles[0]; modalTab = file.key; }
    document.getElementById('code-file').textContent = file.path;
    document.getElementById('code-body').textContent = file.content;

    const pkgChip = document.getElementById('pkg-chip');
    if (pkgChip) {
      const pkg = state.pkg || DEFAULTS.pkg;
      const valid = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(pkg);
      pkgChip.textContent = valid ? '包名 ' + pkg : '包名待填';
      const note = document.getElementById('pkg-note');
      if (note) {
        note.textContent = (pkg === DEFAULTS.pkg
          ? '包名还是默认值，建议回左侧「应用包名」改成自己的。'
          : '包名已按左侧「应用包名」生成。') +
          '字体和图片不会自动带上，按「素材说明」放好文件再编译。XML 可能有几 dp 错位，建议在 AS 里微调。';
      }
    }
  }

  function openModal() {
    modalOpen = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const bgBar = document.getElementById('bg-export');
    if (bgBar) {
      bgBar.hidden = !(state.bg && state.bg.type === 'image' && state.bg.image);
    }
    refreshCode();
    showTips();
  }

  /* ---------- export tips ---------- */

  function renderTips() {
    const has = function (type) {
      return state.widgets.some(function (w) { return w.type === type; });
    };

    const fontNames = [];
    state.widgets.forEach(function (w) {
      if (w.fontId && state.fonts[w.fontId] && fontNames.indexOf(state.fonts[w.fontId].name) < 0) {
        fontNames.push(state.fonts[w.fontId].name);
      }
    });

    const images = ['preview.png'];
    if (has('batteryIcon')) { images.push('battery.png', 'charging.png'); }
    if (has('stepsIcon')) images.push('steps.png');
    if (has('ornament')) images.push('ornament.png');
    state.widgets.forEach(function (w) {
      if (w.type === 'image') {
        images.push((w.imageName || (w.id + '.png')));
      }
    });
    if (state.bg && state.bg.type === 'image') images.push('face_bg.png');

    const items = [];
    items.push('包名：<code>' + escapeAttr(state.pkg || DEFAULTS.pkg) + '</code>' +
      (state.pkg === DEFAULTS.pkg ? ' 还是默认值，建议在左侧「应用包名」改成你自己的' : '（已按你填的包名生成）'));
    if (fontNames.length) {
      items.push('字体：<code>' + fontNames.join(' / ') + '</code> 要自己放进 <code>app/src/main/assets/fonts/</code>（代码里已生成 applyFont）');
    }
    items.push('图片：<code>' + images.join(' / ') + '</code> 要自己放进 <code>res/drawable/</code>，文件名全小写');
    const missing = state.widgets.filter(function (w) {
      return w.type === 'image' && !w.image;
    });
    if (missing.length) {
      items.push('有 <code>' + missing.length + '</code> 个图片控件还没上传图片：<code>' +
        missing.map(function (w) { return w.id; }).join(', ') + '</code>');
    }
    items.push('导出的 XML 是浏览器里的估算值（字体、系统渲染有差异），<br>在 Android Studio 里可能会有几 dp 错位，请对照预览微调 <code>margin</code> 和 <code>textSize</code>。');

    const customViews = [];
    if (state.widgets.some(function (w) { return w.type === 'arc'; })) customViews.push('ArcTextView.java');
    if (state.widgets.some(function (w) { return w.type === 'hand'; })) customViews.push('HandView.java');
    if (customViews.length) {
      const path = String(state.pkg || DEFAULTS.pkg).replace(/\./g, '/');
      items.push('自定义控件：<code>' + customViews.join(' / ') + '</code> 必须一起复制到 <code>app/src/main/java/' + path + '/</code>，漏了会 inflate 失败、表盘黑屏。');
    }

    document.getElementById('export-tips-list').innerHTML = items.map(function (t) {
      return '<li>' + t + '</li>';
    }).join('');
    document.querySelector('.export-tips-head span').textContent = '导出前 ' + items.length + ' 件事';
  }

  function showTips() {
    const el = document.getElementById('export-tips');
    if (!el) return;
    if (tipsDismissed) { el.hidden = true; return; }
    renderTips();
    el.hidden = false;
    el.classList.remove('is-in');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add('is-in'); });
    });
  }

  function hideTips(remember) {
    const el = document.getElementById('export-tips');
    if (!el) return;
    el.classList.remove('is-in');
    setTimeout(function () { el.hidden = true; }, 180);
    if (remember) tipsDismissed = true;
  }

  function closeModal() {
    modalOpen = false;
    modal.hidden = true;
    document.body.style.overflow = '';
    const tips = document.getElementById('export-tips');
    if (tips) { tips.classList.remove('is-in'); tips.hidden = true; }
  }

  function currentCodeFile() {
    return codeFiles.find(function (f) { return f.key === modalTab; }) || codeFiles[0];
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyCurrent() {
    const file = currentCodeFile();
    if (!file) return;
    copyText(file.content).then(function (ok) {
      toast(ok ? '已复制 ' + file.label : '复制失败，请手动选择');
    });
  }

  function downloadCurrent() {
    const file = currentCodeFile();
    if (!file) return;
    downloadBlob(new Blob([file.content], { type: 'text/plain;charset=utf-8' }), file.file);
    toast('已下载 ' + file.file);
  }

  /* ---------- misc ---------- */

  function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 1900);
  }

  function enterFocus() {
    document.body.classList.add('focus');
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () { /* ignore */ });
    }
  }

  function exitFocus() {
    document.body.classList.remove('focus');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () { /* ignore */ });
    }
  }

  function hardReload() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('r', String(Date.now()));
      location.replace(url.toString());
    } catch (err) {
      location.reload();
    }
  }

  function checkBuild() {
    const tag = document.getElementById('build-tag');
    if (tag) tag.textContent = 'build ' + BUILD;
    const genVersion = (window.LunchCodeGen && window.LunchCodeGen.version) || '';
    if (genVersion !== BUILD) {
      const warn = document.getElementById('build-warn');
      if (warn) warn.hidden = false;
      const btn = document.getElementById('btn-reload');
      if (btn) btn.addEventListener('click', hardReload);
    }
  }

  /* ---------- keyboard ---------- */

  function bindKeyboard() {
    window.addEventListener('keydown', function (e) {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      const meta = e.ctrlKey || e.metaKey;

      if (meta && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
      }
      if (meta && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (meta && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (e.key === 'Escape') {
        const apk = document.getElementById('apk-modal');
        if (apk && !apk.hidden) { closeApkModal(); return; }
        const welcome = document.getElementById('welcome');
        if (welcome && !welcome.hidden) closeWelcome();
        else if (modalOpen) closeModal();
        else if (document.body.classList.contains('focus')) exitFocus();
        else { selectedId = null; syncUI(); }
        return;
      }
      if (!selectedId) return;

      const w = selected();
      if (!w) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
        return;
      }

      const step = e.shiftKey ? 10 : 1;
      let dx = 0, dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      if (dx || dy) {
        e.preventDefault();
        if (hasAlign(w, 'h')) { const p = boxOf(w); w.x = Math.round(p.x); w.align = w.align.replace('h', ''); }
        if (hasAlign(w, 'v')) { const p = boxOf(w); w.y = Math.round(p.y); w.align = w.align.replace('v', ''); }
        w.x += dx;
        w.y += dy;
        syncPositionFields();
        scheduleCommit();
      }
    });
  }

  /* ---------- APK 打包 ---------- */

  let apkKeystoreBytes = null;

  function pkgValid(p) {
    return /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(String(p || ''));
  }

  function openApkModal() {
    const el = document.getElementById('apk-modal');
    if (!el) return;
    el.hidden = false;
    syncApkSignFields();
    const st = document.getElementById('apk-status');
    if (st) { st.textContent = ''; st.classList.remove('is-err'); }
  }

  function closeApkModal() {
    const el = document.getElementById('apk-modal');
    if (el) el.hidden = true;
  }

  function apkError(msg) {
    const st = document.getElementById('apk-status');
    if (st) { st.textContent = msg; st.classList.add('is-err'); }
  }

  function apkSignMode() {
    const el = document.querySelector('input[name="apk-sign"]:checked');
    return el ? el.value : 'community';
  }

  function syncApkSignFields() {
    const box = document.getElementById('apk-custom-fields');
    if (box) box.hidden = apkSignMode() !== 'custom';
  }

  function buildApkPackage() {
    const status = document.getElementById('apk-status');
    const btn = document.getElementById('apk-build');
    const alias = document.getElementById('apk-alias').value.trim();
    const storePass = document.getElementById('apk-store-pass').value;
    const keyPass = document.getElementById('apk-key-pass').value;
    const versionName = document.getElementById('apk-version-name').value.trim() || '1.0';
    const versionCode = Number(document.getElementById('apk-version-code').value) || 1;
    const pkg = pkgValid(state.pkg) ? state.pkg : DEFAULTS.pkg;
    const signing = apkSignMode();

    if (signing === 'community') {
      if (!window.LUNCH_COMMUNITY) { apkError('社区签名数据没加载，请刷新页面重试'); return; }
    } else {
      if (!apkKeystoreBytes) { apkError('请先选择 keystore 文件（.jks / .keystore）'); return; }
      if (!alias) { apkError('请填写密钥别名 alias'); return; }
      if (!storePass || !keyPass) { apkError('请填写密钥库密码和密钥密码'); return; }
    }

    status.classList.remove('is-err');
    status.textContent = '正在生成工程包…';
    btn.disabled = true;
    setTimeout(function () {
      try {
        const bytes = LunchApk.build(state, {
          pkg: pkg,
          signing: signing,
          keystore: apkKeystoreBytes,
          alias: alias,
          storePassword: storePass,
          keyPassword: keyPass,
          versionName: versionName,
          versionCode: versionCode
        });
        const blob = new Blob([bytes], { type: 'application/zip' });
        downloadBlob(blob, 'lunch-face-project.zip');
        status.textContent = '已生成 lunch-face-project.zip（' + Math.round(bytes.length / 1024) + ' KB）' +
          (signing === 'community' ? '，已用 Lunch 社区签名配置。' : '，用的是你自己的 keystore。') +
          '解压后双击 build.bat，脚本会自动准备 JDK 21 和 Android SDK 并构建 APK。';
        toast('工程包已生成');
      } catch (err) {
        apkError('生成失败：' + (err && err.message ? err.message : err));
      }
      btn.disabled = false;
    }, 30);
  }
  /* ---------- welcome ---------- */

  const WELCOME_KEY = 'lunch-face-welcome-v1';

  function showWelcome() {
    const el = document.getElementById('welcome');
    if (el) el.hidden = false;
  }

  function closeWelcome() {
    const el = document.getElementById('welcome');
    if (!el) return;
    el.hidden = true;
    const hide = document.getElementById('welcome-hide');
    try {
      if (!hide || hide.checked) localStorage.setItem(WELCOME_KEY, '1');
    } catch (err) { /* ignore */ }
  }

  function maybeShowWelcome() {
    if (String(location.hash || '').indexOf('#export') === 0) return;
    let seen = false;
    try { seen = localStorage.getItem(WELCOME_KEY) === '1'; } catch (err) { /* ignore */ }
    if (!seen) showWelcome();
  }

  /* ---------- theme & day/night ---------- */

  const THEME_KEY = 'lunch-face-theme';
  const MODE_KEY = 'lunch-face-mode';
  const THEMES = ['material', 'miuix'];
  const META_COLORS = {
    material: { light: '#FEF7FF', dark: '#141218' },
    miuix: { light: '#FFFFFF', dark: '#161616' }
  };

  function currentTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    return t === 'miuix' ? 'miuix' : 'material';
  }

  function currentMode() {
    return document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeMeta() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const pair = META_COLORS[currentTheme()] || META_COLORS.material;
    meta.setAttribute('content', pair[currentMode()] || pair.light);
  }

  function applyTheme(id, persist) {
    const theme = id === 'miuix' ? 'miuix' : 'material';
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-option]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-theme-option') === theme);
    });
    syncThemeMeta();
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* ignore */ }
    }
  }

  function applyMode(mode, persist) {
    const m = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-mode', m);
    const btn = document.getElementById('btn-mode');
    if (btn) {
      btn.setAttribute('aria-checked', m === 'dark' ? 'true' : 'false');
      btn.classList.toggle('is-dark', m === 'dark');
    }
    syncThemeMeta();
    if (persist) {
      try { localStorage.setItem(MODE_KEY, m); } catch (err) { /* ignore */ }
    }
  }

  function toggleMode() {
    applyMode(currentMode() === 'dark' ? 'light' : 'dark', true);
  }

  /* ---------- 分段控件的滑动指示块 ---------- */

  function ensureSegIndicator(container) {
    let ind = container.querySelector(':scope > .seg-ind');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'seg-ind';
      ind.setAttribute('data-init', '');
      container.insertBefore(ind, container.firstChild);
      requestAnimationFrame(function () { ind.removeAttribute('data-init'); });
    }
    return ind;
  }

  function positionSegIndicator(container) {
    if (!container || !container.isConnected) return;
    const ind = ensureSegIndicator(container);
    const active = container.querySelector('button.is-active');
    if (!active) { ind.style.opacity = '0'; return; }
    const cr = container.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    if (!ar.width) { ind.style.opacity = '0'; return; }
    ind.style.width = ar.width + 'px';
    ind.style.height = ar.height + 'px';
    ind.style.transform = 'translate(' + (ar.left - cr.left) + 'px,' + (ar.top - cr.top) + 'px)';
    ind.style.opacity = '1';
  }

  function refreshSegIndicators() {
    document.querySelectorAll('.seg, .theme-seg').forEach(positionSegIndicator);
  }
  /* ---------- init ---------- */

  function init() {
    checkBuild();
    setupCanvas();
    renderPalette();
    bindCanvas();
    bindBackground();
    bindData();
    bindKeyboard();
    syncUI();
    commit();

    document.getElementById('btn-export').addEventListener('click', openModal);
    document.getElementById('btn-png').addEventListener('click', exportPng);
    document.getElementById('btn-copy').addEventListener('click', copyCurrent);
    document.getElementById('btn-dl').addEventListener('click', downloadCurrent);
    const modalBgExport = document.getElementById('btn-bg-export');
    if (modalBgExport) modalBgExport.addEventListener('click', exportBackground);

    const helpBtn = document.getElementById('btn-help');
    if (helpBtn) helpBtn.addEventListener('click', showWelcome);
    const welcomeStart = document.getElementById('welcome-start');
    if (welcomeStart) welcomeStart.addEventListener('click', closeWelcome);
    document.querySelectorAll('[data-welcome-close]').forEach(function (el) {
      el.addEventListener('click', closeWelcome);
    });
    maybeShowWelcome();

    document.querySelectorAll('[data-theme-option]').forEach(function (b) {
      b.addEventListener('click', function () {
        applyTheme(b.getAttribute('data-theme-option'), true);
      });
    });
    const modeBtn = document.getElementById('btn-mode');
    if (modeBtn) modeBtn.addEventListener('click', toggleMode);
    applyTheme(currentTheme(), false);
    applyMode(currentMode(), false);

    document.addEventListener('click', function (e) {
      if (e.target.closest('.seg button, .theme-seg button')) setTimeout(refreshSegIndicators, 0);
    });
    window.addEventListener('resize', function () { setTimeout(refreshSegIndicators, 60); });
    requestAnimationFrame(refreshSegIndicators);

    const apkBtn = document.getElementById('btn-apk');
    if (apkBtn) apkBtn.addEventListener('click', openApkModal);
    document.querySelectorAll('input[name="apk-sign"]').forEach(function (r) {
      r.addEventListener('change', syncApkSignFields);
    });
    syncApkSignFields();
    document.querySelectorAll('[data-apk-close]').forEach(function (el) {
      el.addEventListener('click', closeApkModal);
    });
    const apkBuild = document.getElementById('apk-build');
    if (apkBuild) apkBuild.addEventListener('click', buildApkPackage);
    const ksInput = document.getElementById('apk-keystore');
    if (ksInput) {
      ksInput.addEventListener('change', function () {
        apkKeystoreBytes = null;
        const file = ksInput.files && ksInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () { apkKeystoreBytes = new Uint8Array(reader.result); };
        reader.readAsArrayBuffer(file);
      });
    }

    document.getElementById('btn-focus').addEventListener('click', function () {
      if (document.body.classList.contains('focus')) exitFocus();
      else enterFocus();
    });

    const shapeBtn = document.getElementById('btn-shape');
    const ICON_CIRCLE = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    const ICON_SQUARE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

    shapeBtn.addEventListener('click', function () {
      const round = watchEl.classList.toggle('is-round');
      shapeBtn.innerHTML = (round ? ICON_SQUARE + '方形预览' : ICON_CIRCLE + '圆形预览');
      toast(round ? '圆形预览：靠近边缘的内容会被裁切' : '方形预览：完整显示表盘布局');
    });

    document.getElementById('btn-clear').addEventListener('click', function () {
      if (!state.widgets.length && !state.ropes.length) return;
      state.widgets = [];
      state.ropes = [];
      selectedId = null;
      syncUI();
      commit();
      toast('画布已清空');
    });

    const clearGuides = document.getElementById('btn-guides-clear');
    if (clearGuides) {
      clearGuides.addEventListener('click', function () {
        if (!state.ropes.length) return;
        state.ropes = [];
        syncGuideUI();
        commit();
        toast('绳子已清除');
      });
    }

    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    const tipsOk = document.getElementById('tips-ok');
    const tipsClose = document.getElementById('tips-close');
    const tipsAssets = document.getElementById('tips-assets');
    if (tipsOk) tipsOk.addEventListener('click', function () { hideTips(true); });
    if (tipsClose) tipsClose.addEventListener('click', function () { hideTips(true); });
    if (tipsAssets) {
      tipsAssets.addEventListener('click', function () {
        hideTips(true);
        modalTab = 'assets';
        refreshCode();
      });
    }

    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement) document.body.classList.remove('focus');
    });

    window.addEventListener('resize', setupCanvas);

    if (location.hash.indexOf('#export') === 0) {
      const tab = location.hash.split('-')[1];
      if (tab) modalTab = tab;
      openModal();
    }

    requestAnimationFrame(frame);
  }

  init();
})();
