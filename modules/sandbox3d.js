(() => {
  'use strict';
  const C = window.__PH_CORE;
  if (!C || window.__PH_S3D) return;
  const { $, qsa, saveState, toast, showUndo, playClick, unlock, MAX_3D, PALETTE } = C;
  const state = C.getState();
const s3d = (() => {
  const cv = $('s3dCanvas');
  const ctx = cv.getContext('2d', { alpha: false });
  const HALF = 7; // 14x14 terrain
  let active = false, raf = 0, w = 1, h = 1, dpr = 1;
  let yaw = 0.65, pitch = 0.62, dist = 23;
  let tool = 'select', shape = 'box', paintColor = PALETTE[4];
  let light = 'day', ground = 'grass', weather = 'auto';
  let objs = [], selectedId = -1, nextId = 1;
  let undoStack = [], redoStack = [];
  let parts = [];
  let drag = null;
  const pointers = new Map();
  let pinchDist = 0;

  const LIGHTS = {
    day:    { bgDark: '#1a2029', bgLight: '#dde6f0', sun: [0.55, 0.82, 0.35], amb: 0.52, diff: 0.52 },
    sunset: { bgDark: '#231b1f', bgLight: '#ebd8cc', sun: [0.85, 0.38, 0.35], amb: 0.44, diff: 0.62 },
    night:  { bgDark: '#0c0f15', bgLight: '#1c2230', sun: [0.40, 0.72, -0.55], amb: 0.34, diff: 0.44 }
  };
  const GROUNDS = {
    grass: { top: '#5a8f4d', side1: '#6e523a', side2: '#4d3a2a', grid: 'rgba(255,255,255,.10)' },
    dirt:  { top: '#8c694a', side1: '#6b4e37', side2: '#4d3827', grid: 'rgba(255,255,255,.09)' },
    snow:  { top: '#d6dde6', side1: '#7e8a98', side2: '#5a6470', grid: 'rgba(0,0,0,.09)' }
  };

  function snapHistory() {
    undoStack.push(JSON.stringify(objs));
    if (undoStack.length > 35) undoStack.shift();
    redoStack = [];
  }
  function updateCount() {
    $('s3dCount').textContent = `${objs.length}/${MAX_3D}`;
    if (objs.length >= 15) unlock('s3d_build');
  }
  function makeObj(type, x, y, z, color, scale = 1, rot = 0) {
    return { id: nextId++, type, x, y, z, color, scale, rot };
  }
  function loadPreset(name) {
    snapHistory();
    objs = []; selectedId = -1;
    if (name === 'island') {
      objs.push(makeObj('house', 0, 0, 0, '#c8c4bc', 1.1, 0));
      objs.push(makeObj('tree', -3.5, 0, -2.5, '#4c8444', 1.0, 0));
      objs.push(makeObj('tree', -4.5, 0, 1.5, '#3e7039', 0.9, 0));
      objs.push(makeObj('tree', 3.5, 0, -3.2, '#4c8444', 1.15, 0));
      objs.push(makeObj('rock', 3.2, 0, 2.5, '#7c858e', 0.9, 0.4));
      objs.push(makeObj('lamp', -1.8, 0, 2.0, '#d8b740', 1.0, 0));
    } else if (name === 'city') {
      const cols = ['#5f6f82','#7a8694','#546070','#a89b8e','#667a8a'];
      for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
          if (i === 0 || j === 0) continue;
          const sc = 0.8 + ((Math.abs(i * 3 + j * 5) % 4) * 0.25);
          objs.push(makeObj(Math.abs(i + j) % 2 === 0 ? 'tall' : 'house', i * 2.2, 0, j * 2.2, cols[(Math.abs(i + j * 2)) % cols.length], sc, 0));
        }
      }
      objs.push(makeObj('lamp', 0, 0, -3.2, '#d8b740', 1, 0));
      objs.push(makeObj('lamp', 0, 0, 3.2, '#d8b740', 1, 0));
    } else if (name === 'base') {
      objs.push(makeObj('house', -2.5, 0, -2.5, '#6e7782', 1.2, 0));
      objs.push(makeObj('tall', 3.5, 0, -3.5, '#59636e', 1.3, 0));
      objs.push(makeObj('slab', 0, 0, 2.5, '#7c858e', 1.4, 0));
      objs.push(makeObj('box', 2.8, 0, 1.5, '#d9534f', 0.9, 0));
      objs.push(makeObj('box', 4.0, 0, 1.5, '#d9534f', 0.9, 0));
      objs.push(makeObj('lamp', -4.2, 0, 3.2, '#d8b740', 1, 0));
      objs.push(makeObj('lamp', 4.2, 0, 3.2, '#d8b740', 1, 0));
    } else if (name === 'many') {
      for (let i = 0; i < 110; i++) {
        const x = ((i % 11) - 5) * 1.15;
        const z = (Math.floor(i / 11) - 4.5) * 1.2;
        const t = i % 5 === 0 ? 'tree' : (i % 7 === 0 ? 'rock' : 'box');
        objs.push(makeObj(t, x, 0, z, PALETTE[i % PALETTE.length], 0.65 + (i % 3) * 0.14, (i % 4) * 0.78));
      }
    }
    updateCount(); syncEditor();
  }

  function resize() {
    const rect = cv.parentElement.getBoundingClientRect();
    const rw = Number.isFinite(rect.width) ? rect.width : 300;
    const rh = Number.isFinite(rect.height) ? rect.height : 300;
    w = Math.max(100, Math.floor(rw));
    h = Math.max(100, Math.floor(rh));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Exact right-handed math: +Y UP, +z2 into screen away from camera
  function makeCam() {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fov = Math.min(w, h) * 0.95;
    const cx = w * 0.5, cyS = h * 0.54;
    return {
      cy, sy, cp, sp, fov, cx, cyS,
      proj(wx, wy, wz) {
        const x1 = wx * cy - wz * sy;
        const z1 = wx * sy + wz * cy;
        const y2 = wy * cp + z1 * sp;
        const z2 = z1 * cp - wy * sp + dist;
        if (z2 < 0.3) return null;
        const s = fov / z2;
        return { x: cx + x1 * s, y: cyS - y2 * s, z: z2 };
      },
      pickGround(sx, syScreen) {
        const rx = (sx - cx) / fov;
        const ry = (cyS - syScreen) / fov;
        const wy0 = dist * sp;
        const z10 = -dist * cp;
        const dwy = ry * cp - sp;
        const dz1 = ry * sp + cp;
        if (Math.abs(dwy) < 1e-4) return null;
        const t = -wy0 / dwy;
        if (t <= 0) return null;
        const hx1 = rx * t;
        const hz1 = z10 + dz1 * t;
        return {
          x: hx1 * cy + hz1 * sy,
          z: -hx1 * sy + hz1 * cy
        };
      }
    };
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, nx, ny, nz, lCfg) {
    const [r, g, b] = hexToRgb(hex);
    const sx = lCfg.sun[0], sy = lCfg.sun[1], sz = lCfg.sun[2];
    const dot = Math.max(0, nx * sx + ny * sy + nz * sz);
    const k = Math.min(1.18, lCfg.amb + dot * lCfg.diff);
    return `rgb(${(r * k) | 0},${(g * k) | 0},${(b * k) | 0})`;
  }

  function pushBox(faces, cam, lCfg, ox, oy, oz, sx, sy, sz, rot, color, isSel) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const hx = sx * 0.5, hz = sz * 0.5;
    const raw = [
      [-hx, 0, -hz], [hx, 0, -hz], [hx, 0, hz], [-hx, 0, hz],
      [-hx, sy, -hz], [hx, sy, -hz], [hx, sy, hz], [-hx, sy, hz]
    ];
    const pts = new Array(8);
    for (let i = 0; i < 8; i++) {
      const lx = raw[i][0], ly = raw[i][1], lz = raw[i][2];
      const wx = ox + lx * cr - lz * sr;
      const wz = oz + lx * sr + lz * cr;
      const p = cam.proj(wx, oy + ly, wz);
      if (!p) return;
      pts[i] = p;
    }
    const quads = [
      [4, 5, 6, 7, 0, 1, 0],
      [0, 1, 5, 4, -sr, 0, -cr],
      [2, 3, 7, 6, sr, 0, cr],
      [1, 2, 6, 5, cr, 0, -sr],
      [3, 0, 4, 7, -cr, 0, sr]
    ];
    for (const q of quads) {
      const p0 = pts[q[0]], p1 = pts[q[1]], p2 = pts[q[2]], p3 = pts[q[3]];
      const z = (p0.z + p1.z + p2.z + p3.z) * 0.25;
      faces.push({
        z, pts: [p0, p1, p2, p3],
        fill: shade(color, q[4], q[5], q[6], lCfg),
        stroke: isSel ? '#ffffff' : 'rgba(0,0,0,0.22)',
        lw: isSel ? 1.6 : 0.7
      });
    }
  }

  function pushPyramid(faces, cam, lCfg, ox, oy, oz, r, py, rot, color, isSel) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const base = [[-r, 0, -r], [r, 0, -r], [r, 0, r], [-r, 0, r]];
    const pts = base.map(([lx, ly, lz]) => cam.proj(ox + lx * cr - lz * sr, oy + ly, oz + lx * sr + lz * cr));
    const apex = cam.proj(ox, oy + py, oz);
    if (!apex || pts.some(p => !p)) return;
    const tris = [
      [0, 1, 0, 0.5, -1], [1, 2, 1, 0.5, 0], [2, 3, 0, 0.5, 1], [3, 0, -1, 0.5, 0]
    ];
    for (const t of tris) {
      const p0 = pts[t[0]], p1 = pts[t[1]];
      const nx = (t[2] * cr - t[4] * sr) * 0.7, nz = (t[2] * sr + t[4] * cr) * 0.7;
      faces.push({
        z: (p0.z + p1.z + apex.z) / 3,
        pts: [p0, p1, apex],
        fill: shade(color, nx, 0.7, nz, lCfg),
        stroke: isSel ? '#ffffff' : 'rgba(0,0,0,0.20)',
        lw: isSel ? 1.5 : 0.6
      });
    }
  }

  function pushObject(faces, cam, lCfg, o) {
    const s = o.scale;
    const sel = o.id === selectedId;
    if (o.type === 'box') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s, s, s, o.rot, o.color, sel);
    } else if (o.type === 'tall') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 0.9, s * 2.4, s * 0.9, o.rot, o.color, sel);
    } else if (o.type === 'slab') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 1.4, s * 0.35, s * 1.4, o.rot, o.color, sel);
    } else if (o.type === 'house') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 1.35, s * 1.0, s * 1.15, o.rot, o.color, sel);
      pushPyramid(faces, cam, lCfg, o.x, o.y + s * 1.0, o.z, s * 0.78, s * 0.78, o.rot, '#a44a3f', sel);
    } else if (o.type === 'tree') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 0.28, s * 0.85, s * 0.28, o.rot, '#6b4c35', sel);
      pushPyramid(faces, cam, lCfg, o.x, o.y + s * 0.75, o.z, s * 0.68, s * 1.25, o.rot, o.color, sel);
    } else if (o.type === 'rock') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 0.95, s * 0.55, s * 0.8, o.rot, o.color, sel);
    } else if (o.type === 'lamp') {
      pushBox(faces, cam, lCfg, o.x, o.y, o.z, s * 0.14, s * 1.5, s * 0.14, o.rot, '#4d5560', sel);
      pushBox(faces, cam, lCfg, o.x, o.y + s * 1.5, o.z, s * 0.32, s * 0.28, s * 0.32, o.rot, o.color, sel);
    }
  }

  function activeWeatherKind() {
    if (weather !== 'auto') return weather;
    const wc = state.weatherCache[state.weatherCity];
    if (!wc) return 'clear';
    if (wc.code >= 71 && wc.code <= 86) return 'snow';
    if (wc.code >= 51 && wc.code <= 67) return 'rain';
    return 'clear';
  }
  function updateParticles() {
    const kind = activeWeatherKind();
    if (kind === 'clear') { parts = []; return; }
    if (parts.length !== 35) {
      parts = Array.from({ length: 35 }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        sp: kind === 'rain' ? 7 + Math.random() * 4 : 1.1 + Math.random() * 1.3
      }));
    }
    ctx.strokeStyle = 'rgba(180,210,255,0.45)';
    ctx.fillStyle = 'rgba(240,245,255,0.72)';
    ctx.lineWidth = 1;
    for (const p of parts) {
      p.y += p.sp;
      if (kind === 'snow') p.x += Math.sin(p.y * 0.04) * 0.5;
      if (p.y > h) { p.y = -6; p.x = Math.random() * w; }
      if (kind === 'rain') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 10); ctx.stroke();
      } else {
        ctx.fillRect(p.x, p.y, 2.5, 2.5);
      }
    }
  }

  function draw() {
    if (!w || !h) return;
    const lCfg = LIGHTS[light];
    const gCfg = GROUNDS[ground];
    const isDark = state.theme === 'dark';
    ctx.fillStyle = isDark ? lCfg.bgDark : lCfg.bgLight;
    ctx.fillRect(0, 0, w, h);

    const cam = makeCam();
    // Diorama slab (layered edge)
    const pTop = [
      cam.proj(-HALF, 0, -HALF), cam.proj(HALF, 0, -HALF),
      cam.proj(HALF, 0, HALF), cam.proj(-HALF, 0, HALF)
    ];
    const pBot = [
      cam.proj(-HALF, -0.9, -HALF), cam.proj(HALF, -0.9, -HALF),
      cam.proj(HALF, -0.9, HALF), cam.proj(-HALF, -0.9, HALF)
    ];
    const sides = [
      [0, 1, gCfg.side1], [1, 2, gCfg.side2], [2, 3, gCfg.side1], [3, 0, gCfg.side2]
    ];
    for (const [a, b, col] of sides) {
      if (pTop[a] && pTop[b] && pBot[b] && pBot[a]) {
        ctx.beginPath();
        ctx.moveTo(pTop[a].x, pTop[a].y); ctx.lineTo(pTop[b].x, pTop[b].y);
        ctx.lineTo(pBot[b].x, pBot[b].y); ctx.lineTo(pBot[a].x, pBot[a].y);
        ctx.closePath();
        ctx.fillStyle = shade(col, 0.2, 0.1, 0.2, lCfg);
        ctx.fill();
      }
    }
    if (pTop.every(Boolean)) {
      ctx.beginPath();
      ctx.moveTo(pTop[0].x, pTop[0].y); ctx.lineTo(pTop[1].x, pTop[1].y);
      ctx.lineTo(pTop[2].x, pTop[2].y); ctx.lineTo(pTop[3].x, pTop[3].y);
      ctx.closePath();
      ctx.fillStyle = shade(gCfg.top, 0, 1, 0, lCfg);
      ctx.fill();
      ctx.strokeStyle = gCfg.grid; ctx.lineWidth = 1;
      for (let i = -HALF + 1; i < HALF; i++) {
        const a = cam.proj(i, 0, -HALF), b = cam.proj(i, 0, HALF);
        if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        const c = cam.proj(-HALF, 0, i), d = cam.proj(HALF, 0, i);
        if (c && d) { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke(); }
      }
    }

    const faces = [];
    for (let i = 0; i < objs.length; i++) pushObject(faces, cam, lCfg, objs[i]);
    faces.sort((a, b) => b.z - a.z);
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let j = 1; j < f.pts.length; j++) ctx.lineTo(f.pts[j].x, f.pts[j].y);
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
      ctx.strokeStyle = f.stroke;
      ctx.lineWidth = f.lw;
      ctx.stroke();
    }

    updateParticles();
  }

  function loop() {
    if (!active || document.hidden) { raf = 0; return; }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function showPaused() {
    stop();
    $('s3dPaused').classList.remove('hidden');
  }
  function start() {
    $('s3dPaused').classList.add('hidden');
    if (!objs.length && state.s3dScene && Array.isArray(state.s3dScene)) {
      objs = state.s3dScene.map(o => Object.assign({}, o));
      nextId = objs.reduce((m, o) => Math.max(m, o.id), 0) + 1;
      updateCount();
    } else if (!objs.length) {
      loadPreset('island');
    }
    active = true;
    resize();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function stop() {
    active = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function hitObject(sx, sy) {
    const cam = makeCam();
    let best = null, bestD = 26;
    for (const o of objs) {
      const p = cam.proj(o.x, o.y + o.scale * 0.5, o.z);
      if (!p) continue;
      const d = Math.hypot(p.x - sx, p.y - sy);
      if (d < bestD * o.scale) { bestD = d; best = o; }
    }
    return best;
  }

  function handleAction(sx, sy, isBrush = false) {
    const cam = makeCam();
    if (tool === 'place' || tool === 'brush') {
      if (objs.length >= MAX_3D) { if (!isBrush) toast('Лимит 250 объектов'); return; }
      const hit = cam.pickGround(sx, sy);
      if (!hit) return;
      const x = Math.round(hit.x * 2) / 2, z = Math.round(hit.z * 2) / 2;
      if (Math.abs(x) > HALF - 0.5 || Math.abs(z) > HALF - 0.5) return;
      if (isBrush && objs.some(o => Math.hypot(o.x - x, o.z - z) < 0.7)) return;
      if (!isBrush) snapHistory();
      const o = makeObj(shape, x, 0, z, paintColor, 1, 0);
      objs.push(o);
      selectedId = o.id;
      updateCount(); syncEditor();
    } else if (tool === 'select') {
      const o = hitObject(sx, sy);
      selectedId = o ? o.id : -1;
      syncEditor();
    } else if (tool === 'paint') {
      const o = hitObject(sx, sy);
      if (o) { snapHistory(); o.color = paintColor; selectedId = o.id; syncEditor(); }
    } else if (tool === 'delete') {
      const o = hitObject(sx, sy);
      if (o) {
        const prev = JSON.stringify(objs);
        snapHistory(); objs = objs.filter(x => x.id !== o.id); if (selectedId === o.id) selectedId = -1; updateCount(); syncEditor();
        showUndo('Объект удалён', () => { objs = JSON.parse(prev); selectedId = -1; updateCount(); syncEditor(); });
      }
    }
  }

  function syncEditor() {
    const ed = $('s3dEditor');
    const o = objs.find(x => x.id === selectedId);
    if (!o) { ed.classList.add('hidden'); return; }
    ed.classList.remove('hidden');
    $('edLabel').textContent = `#${o.id}`;
    $('edX').value = o.x; $('edY').value = o.y; $('edZ').value = o.z;
    $('edScale').value = o.scale;
    $('edColor').value = o.color;
  }

  cv.addEventListener('pointerdown', e => {
    const rect = cv.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    pointers.set(e.pointerId, { x: sx, y: sy });
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      drag = null;
      return;
    }
    drag = { id: e.pointerId, x: sx, y: sy, ox: sx, oy: sy, moved: false, br: tool === 'brush' };
    if (tool === 'brush') { snapHistory(); handleAction(sx, sy, true); }
  });
  cv.addEventListener('pointermove', e => {
    const rect = cv.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: sx, y: sy });
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      const cur = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && Number.isFinite(cur)) {
        dist = Math.max(9, Math.min(44, dist - (cur - pinchDist) * 0.06));
      }
      pinchDist = cur;
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = sx - drag.x, dy = sy - drag.y;
    if (Math.hypot(sx - drag.ox, sy - drag.oy) > 5) drag.moved = true;
    drag.x = sx; drag.y = sy;
    if (drag.br) { handleAction(sx, sy, true); return; }
    yaw -= dx * 0.008;
    pitch = Math.max(0.22, Math.min(1.35, pitch + dy * 0.008));
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved && !drag.br && pointers.size === 0) {
      const rect = cv.getBoundingClientRect();
      handleAction(e.clientX - rect.left, e.clientY - rect.top, false);
    }
    drag = null;
  }
  cv.addEventListener('pointerup', endPointer);
  cv.addEventListener('pointercancel', endPointer);
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    dist = Math.max(9, Math.min(44, dist + e.deltaY * 0.015));
  }, { passive: false });

  // Controls (legacy s3d UI skipped in v24)
  if ($('s3dMenuBtn')) {
  $('s3dMenuBtn').addEventListener('click', e => { e.stopPropagation(); $('s3dMenu').classList.toggle('hidden'); });
  document.addEventListener('click', e => {
    if (!$('s3dMenu').contains(e.target) && e.target !== $('s3dMenuBtn')) $('s3dMenu').classList.add('hidden');
  });
  $('s3dWideBtn').addEventListener('click', () => {
    const sh = $('s3dShell');
    const isW = sh.classList.toggle('wide');
    $('s3dWideBtn').textContent = isW ? 'Обычно' : 'Шире';
    setTimeout(resize, 30);
  });
  qsa('#s3dTools button').forEach(b => b.addEventListener('click', () => {
    tool = b.dataset.s3dtool;
    qsa('#s3dTools button').forEach(x => x.classList.toggle('active', x === b));
    playClick();
  }));
  $('s3dShape').addEventListener('change', e => shape = e.target.value);
  $('s3dPalette').innerHTML = PALETTE.map((c, i) => `<button class="swatch ${c === paintColor ? 'active' : ''}" data-sw="${c}" style="background:${c}" title="Цвет ${i + 1}"></button>`).join('');
  qsa('#s3dPalette button').forEach(b => b.addEventListener('click', () => {
    paintColor = b.dataset.sw;
    qsa('#s3dPalette button').forEach(x => x.classList.toggle('active', x === b));
  }));
  qsa('[data-preset]').forEach(b => b.addEventListener('click', () => { loadPreset(b.dataset.preset); $('s3dMenu').classList.add('hidden'); }));
  qsa('[data-light]').forEach(b => b.addEventListener('click', () => {
    light = b.dataset.light; qsa('[data-light]').forEach(x => x.classList.toggle('active', x === b));
  }));
  qsa('[data-ground]').forEach(b => b.addEventListener('click', () => {
    ground = b.dataset.ground; qsa('[data-ground]').forEach(x => x.classList.toggle('active', x === b));
  }));
  qsa('[data-weather]').forEach(b => b.addEventListener('click', () => {
    weather = b.dataset.weather; parts = []; qsa('[data-weather]').forEach(x => x.classList.toggle('active', x === b));
  }));

  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(objs));
    objs = JSON.parse(undoStack.pop());
    updateCount(); syncEditor();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(objs));
    objs = JSON.parse(redoStack.pop());
    updateCount(); syncEditor();
  }
  $('s3dUndo').addEventListener('click', undo);
  $('s3dRedo').addEventListener('click', redo);

  $('s3dResetView').addEventListener('click', () => {
    yaw = 0.65; pitch = 0.62; dist = 23;
    $('s3dMenu').classList.add('hidden');
    toast('Вид сброшен');
  });
  $('s3dSave').addEventListener('click', () => { state.s3dScene = objs; saveState(); toast('Сцена сохранена'); $('s3dMenu').classList.add('hidden'); });
  $('s3dLoad').addEventListener('click', () => {
    if (!state.s3dScene) { toast('Нет сохранённой сцены'); return; }
    snapHistory(); objs = state.s3dScene.map(o => Object.assign({}, o));
    nextId = objs.reduce((m, o) => Math.max(m, o.id), 0) + 1;
    selectedId = -1; updateCount(); syncEditor(); toast('Сцена загружена'); $('s3dMenu').classList.add('hidden');
  });
  $('s3dClear').addEventListener('click', () => {
    if (!objs.length) { $('s3dMenu').classList.add('hidden'); return; }
    const prev = JSON.stringify(objs);
    snapHistory(); objs = []; selectedId = -1; updateCount(); syncEditor(); $('s3dMenu').classList.add('hidden');
    showUndo('Сцена 3D очищена', () => { objs = JSON.parse(prev); selectedId = -1; updateCount(); syncEditor(); });
  });
  $('s3dExportObj').addEventListener('click', () => {
    let vOff = 1, out = '# Personal Hub 3D Export\n';
    for (const o of objs) {
      const h = o.scale * 0.5;
      const vs = [[-h,0,-h],[h,0,-h],[h,0,h],[-h,0,h],[-h,o.scale,-h],[h,o.scale,-h],[h,o.scale,h],[-h,o.scale,h]];
      for (const [vx, vy, vz] of vs) out += `v ${(o.x+vx).toFixed(3)} ${(o.y+vy).toFixed(3)} ${(o.z+vz).toFixed(3)}\n`;
      const f = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      for (const q of f) out += `f ${q.map(i => vOff + i).join(' ')}\n`;
      vOff += 8;
    }
    dlFile('scene.obj', out, 'text/plain');
    unlock('s3d_export');
    toast('Экспорт scene.obj готов');
  });

  // Editor events
  ['edX','edY','edZ'].forEach((id, idx) => $(id).addEventListener('input', e => {
    const o = objs.find(x => x.id === selectedId); if (!o) return;
    const val = parseFloat(e.target.value); if (isNaN(val)) return;
    o[['x','y','z'][idx]] = val;
  }));
  $('edScale').addEventListener('input', e => {
    const o = objs.find(x => x.id === selectedId); if (o) o.scale = Number(e.target.value);
  });
  $('edColor').addEventListener('input', e => {
    const o = objs.find(x => x.id === selectedId); if (o) o.color = e.target.value;
  });
  $('edRot').addEventListener('click', () => {
    const o = objs.find(x => x.id === selectedId); if (o) o.rot += Math.PI / 4;
  });
  $('edDup').addEventListener('click', () => {
    const o = objs.find(x => x.id === selectedId);
    if (!o || objs.length >= MAX_3D) return;
    snapHistory();
    const n = makeObj(o.type, o.x + 1, o.y, o.z + 1, o.color, o.scale, o.rot);
    objs.push(n); selectedId = n.id; updateCount(); syncEditor();
  });
  $('edDel').addEventListener('click', () => {
    if (selectedId < 0) return;
    const prev = JSON.stringify(objs);
    snapHistory(); objs = objs.filter(x => x.id !== selectedId); selectedId = -1; updateCount(); syncEditor();
    showUndo('Объект удалён', () => { objs = JSON.parse(prev); selectedId = -1; updateCount(); syncEditor(); });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (C.getCurrentView() !== '3d') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    else if (e.key === 'Delete' && selectedId >= 0) { $('edDel').click(); }
    else if (e.key.toLowerCase() === 'r' && selectedId >= 0) { $('edRot').click(); }
  });
  window.addEventListener('resize', () => { if (active) resize(); });
  window.addEventListener('orientationchange', () => { setTimeout(() => { if (active) resize(); }, 80); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (C.getCurrentView() === '3d') start();
  });

  $('s3dResumeBtn').addEventListener('click', () => { start(); playClick(); });
  }
  return { start, stop, showPaused, draw, get active() { return active; } };
})();

  window.__PH_S3D = s3d;
})();
