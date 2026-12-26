(() => {
  'use strict';
  const C = window.__PH_CORE;
  if (!C || window.__PH_MOD_PCB3D) return;
  window.__PH_MOD_PCB3D = true;
  const { $, qsa, toast, unlock } = C;
/* === v34: ИНТЕРАКТИВНЫЙ СТЕНД «СБОРЩИК 3D-ПЛАТ ПК» (#pcb3d) === */

/* === v35 PCB 3D & 2D Circuit Lab === */
/* === v35: СТЕНД «3D-ПЛАТА ПК» (ОХЛАЖДЕНИЕ, БП, КЗ) + «2D-ЛАБА ЦЕПЕЙ» === */
(function initPcb3dV35() {
  if (!$('view-pcb3d')) return;

  const PARTS = [
    { id: 'atx',    name: '24-pin БП',   x: 0.78,  y: -0.05, w: 0.16, d: 0.56, h: 0.12, col: '#334155', watts: 0,   info: 'Главный вход питания от БП: линии +12 В, +5 В и +3.3 В.' },
    { id: 'vrm',    name: 'VRM',         x: -0.10, y: -0.46, w: 0.52, d: 0.16, h: 0.10, col: '#475569', watts: 15,  info: 'Преобразователь питания: понижает +12 В до VCore (~1.2 В) для CPU.' },
    { id: 'cap',    name: 'Конденсатор', x: 0.34,  y: -0.46, w: 0.16, d: 0.16, h: 0.12, col: '#0ea5e9', watts: 2,   info: 'Сглаживает пульсации и просадки тока в цепи VRM.' },
    { id: 'xtal',   name: 'Кварц',       x: 0.52,  y: -0.22, w: 0.11, d: 0.11, h: 0.08, col: '#cbd5e1', watts: 1,   info: 'Опорный тактовый генератор 100 МГц.' },
    { id: 'cpu',    name: 'CPU',         x: -0.10, y: -0.08, w: 0.36, d: 0.34, h: 0.10, col: '#3b82f6', watts: 95,  info: 'Процессор: ALU, кэш L1–L3, контроллер памяти и PCIe.' },
    { id: 'paste',  name: 'Термопаста',  x: -0.10, y: -0.08, w: 0.24, d: 0.22, h: 0.125, col: '#94a3b8', watts: 0, info: 'Заполняет микронеровности между крышкой CPU и основанием кулера.' },
    { id: 'cooler', name: 'Кулер',       x: -0.10, y: -0.08, w: 0.32, d: 0.30, h: 0.24, col: '#64748b', watts: 8,  info: 'Радиатор и вентилятор: отводит тепло CPU (без него перегрев!).' },
    { id: 'bios',   name: 'BIOS',        x: -0.60, y: -0.20, w: 0.18, d: 0.16, h: 0.06, col: '#a855f7', watts: 2,   info: 'Flash-микросхема UEFI/BIOS: POST и запуск ОС.' },
    { id: 'ram',    name: 'RAM',         x: 0.38,  y: 0.08,  w: 0.24, d: 0.38, h: 0.14, col: '#22c55e', watts: 12,  info: 'Оперативная память (DDR4/DDR5): рабочие данные и код.' },
    { id: 'pch',    name: 'Чипсет',      x: 0.48,  y: 0.40,  w: 0.26, d: 0.22, h: 0.08, col: '#f59e0b', watts: 18,  info: 'Хаб ввода-вывода: связывает NVMe, сеть и BIOS с CPU.' },
    { id: 'nvme',   name: 'NVMe SSD',    x: -0.58, y: 0.12,  w: 0.24, d: 0.12, h: 0.06, col: '#8b5cf6', watts: 8,   info: 'Твердотельный накопитель M.2 по шине PCIe.' },
    { id: 'gpu',    name: 'GPU',         x: -0.18, y: 0.38,  w: 0.62, d: 0.18, h: 0.15, col: '#06b6d4', watts: 180, info: 'Видеокарта на прямых линиях PCIe x16 от CPU.' },
    { id: 'lan',    name: 'Сеть',        x: -0.74, y: -0.44, w: 0.18, d: 0.16, h: 0.07, col: '#10b981', watts: 5,   info: 'Сетевой контроллер Ethernet 1/2.5 Гбит/с.' }
  ];
  const PART_MAP = Object.fromEntries(PARTS.map(p => [p.id, p]));

  // Опасные прямые соединения от 24-pin (короткое замыкание / несовместимый пин)
  const BAD_SHORT_TARGETS = new Set(['xtal', 'lan', 'bios', 'nvme', 'ram', 'cpu']);

  const PRESET_WIRES = [
    ['atx', 'vrm',  '#f59e0b'],
    ['vrm', 'cap',  '#f59e0b'],
    ['vrm', 'cpu',  '#f59e0b'],
    ['xtal','cpu',  '#e2e8f0'],
    ['bios','pch',  '#a855f7'],
    ['bios','cpu',  '#a855f7'],
    ['cpu', 'ram',  '#22c55e'],
    ['cpu', 'gpu',  '#06b6d4'],
    ['cpu', 'pch',  '#60a5fa'],
    ['pch', 'nvme', '#8b5cf6'],
    ['pch', 'lan',  '#10b981']
  ];

  const POST_STEPS = [
    { label: '1. Питание (24-pin → VRM → Конденсатор → CPU)', pairs: [['atx','vrm'],['vrm','cap'],['vrm','cpu']], desc: 'БП подаёт +12 В на VRM, конденсатор сглаживает пульсации, VRM выдаёт VCore ~1.2 В.' },
    { label: '2. Тактирование (Кварц → CPU)', pairs: [['xtal','cpu']], desc: 'Опорная частота 100 МГц задаёт ритм CPU и PCIe.' },
    { label: '3. Прошивка старта (BIOS → Чипсет / CPU)', pairs: [['bios','pch'],['bios','cpu']], desc: 'CPU читает первый код самопроверки POST из BIOS/UEFI.' },
    { label: '4. Оперативная память (CPU ↔ RAM)', pairs: [['cpu','ram']], desc: 'Инициализация DDR4/DDR5 для кода и данных.' },
    { label: '5. Видео и накопитель (CPU ↔ GPU, Чипсет ↔ NVMe/Сеть)', pairs: [['cpu','gpu'],['cpu','pch'],['pch','nvme'],['pch','lan']], desc: 'Вывод картинки по PCIe x16 и доступ к NVMe SSD и сети.' },
    { label: '6. Охлаждение (Термопаста + Кулер на CPU)', partsOnly: ['cpu','paste','cooler'], desc: 'Термопаста передаёт тепло на радиатор, кулер держит температуру CPU в норме.' }
  ];

  let placed = new Set();
  let wires = [];
  let mode = 'place';
  let wireFirst = null;
  let inspectPath = new Set();
  let sparks = [];
  let cpuTemp = 28;
  let overheated = false;
  let yaw = 0.52, pitch = 0.68, zoom = 1.0;
  let active = false, labTab = '3d', raf = 0, tAnim = 0;

  function hasWire(a, b) { return wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a)); }
  function findShortWires() {
    return wires.filter(w =>
      (w.a === 'atx' && BAD_SHORT_TARGETS.has(w.b)) ||
      (w.b === 'atx' && BAD_SHORT_TARGETS.has(w.a))
    );
  }
  function wireColor(a, b) {
    if ((a === 'atx' && BAD_SHORT_TARGETS.has(b)) || (b === 'atx' && BAD_SHORT_TARGETS.has(a))) return '#ef4444';
    const s = [a, b].sort().join('-');
    if (s.includes('atx') || s.includes('vrm') || s.includes('cap')) return '#f59e0b';
    if (s.includes('xtal')) return '#e2e8f0';
    if (s.includes('ram')) return '#22c55e';
    if (s.includes('gpu')) return '#06b6d4';
    if (s.includes('bios')) return '#a855f7';
    if (s.includes('lan')) return '#10b981';
    return '#60a5fa';
  }
  function totalWatts() {
    let w = 0;
    for (const id of placed) w += (PART_MAP[id] ? PART_MAP[id].watts : 0);
    return w;
  }
  function isPowerReady() { return !findShortWires().length && placed.has('atx') && placed.has('vrm') && hasWire('atx','vrm'); }
  function isCpuPowered() { return isPowerReady() && placed.has('cap') && placed.has('cpu') && hasWire('vrm','cap') && hasWire('vrm','cpu'); }
  function isCoolingOk() { return placed.has('paste') && placed.has('cooler'); }

  function measurePart(id) {
    const shorts = findShortWires();
    if (shorts.length) {
      const sw = shorts[0];
      return `0 В — защита БП (КЗ!). Сними опасную дорожку ${PART_MAP[sw.a].name} ↔ ${PART_MAP[sw.b].name}.`;
    }
    if (!placed.has(id)) return 'Не установлена (площадка пуста, 0 В).';
    if (id === 'atx') return `Напряжение: +12 В / +5 В / +3.3 В · нагрузка ~${totalWatts()} Вт.`;
    if (id === 'vrm') return isPowerReady() ? 'Вход: +12 В · Выход: VCore ~1.2 В.' : '0 В — не запитано (нужна дорожка 24-pin → VRM).';
    if (id === 'cap') return (isPowerReady() && hasWire('vrm','cap')) ? 'Напряжение: ~1.2 В DC (пульсации сглажены).' : '0 В — не подключён к VRM.';
    if (id === 'cpu') return isCpuPowered() ? `VCore ~1.2 В · температура ${Math.round(cpuTemp)} °C${overheated ? ' (ПЕРЕГРЕВ!)' : ''}.` : '0 В — не запитано.';
    if (id === 'paste') return 'Пассивный термоинтерфейс: снижает тепловое сопротивление CPU → Кулер.';
    if (id === 'cooler') return isCpuPowered() ? '+12 В (ШИМ вентилятор) · активный отвод тепла.' : '0 В — вентилятор ждёт питания платы.';
    if (id === 'xtal') return placed.has('cpu') && hasWire('xtal','cpu') ? 'Сигнал: 100 МГц опорная частота.' : 'Дорожка к CPU не спаяна.';
    if (id === 'bios') return isCpuPowered() && (hasWire('bios','cpu') || hasWire('bios','pch')) ? '+3.3 В · обмен SPI при старте POST.' : '0 В / нет связи.';
    if (id === 'ram') return isCpuPowered() && hasWire('cpu','ram') ? 'VDD ~1.2–1.35 В · шина памяти активна.' : '0 В — нет связи с CPU.';
    if (id === 'pch') return isCpuPowered() && hasWire('cpu','pch') ? '+3.3 В / +1.05 В · хаб I/O работает.' : '0 В — нет связи с CPU.';
    if (id === 'gpu') return isCpuPowered() && hasWire('cpu','gpu') ? '+12 В PCIe x16 · видеошина активна.' : '0 В — нет связи с CPU.';
    if (id === 'nvme') return isCpuPowered() && hasWire('cpu','pch') && hasWire('pch','nvme') ? '+3.3 В M.2 · шина PCIe готова.' : '0 В — нет связи с чипсетом.';
    if (id === 'lan') return isCpuPowered() && hasWire('cpu','pch') && hasWire('pch','lan') ? '+3.3 В · Ethernet готов.' : '0 В — нет связи с чипсетом.';
    return '0 В';
  }

  function evaluateBoard() {
    const shorts = findShortWires();
    const hasShort = shorts.length > 0;
    const results = POST_STEPS.map(s => {
      const ok = s.partsOnly
        ? s.partsOnly.every(id => placed.has(id))
        : s.pairs.every(([a, b]) => placed.has(a) && placed.has(b) && hasWire(a, b));
      return { ...s, ok: !hasShort && ok };
    });
    const post5 = results.slice(0, 5).every(r => r.ok);
    const coolOk = results[5].ok;
    const booted = !hasShort && post5 && !overheated;
    const pill = $('pcbStatusPill');
    pill.classList.remove('boot', 'short', 'warn');

    if (hasShort) {
      const sw = shorts[0];
      pill.textContent = `КЗ! Защита БП сработала (0 В) — убери дорожку ${PART_MAP[sw.a].name} ↔ ${PART_MAP[sw.b].name}`;
      pill.classList.add('short');
    } else if (overheated) {
      pill.textContent = 'Перегрев CPU (>95 °C) — защита выключила плату! Поставь Термопасту и Кулер';
      pill.classList.add('short');
    } else if (booted && coolOk) {
      pill.textContent = 'POST пройден — ПК запущен и охлаждён! Импульсы в норме';
      pill.classList.add('boot');
      unlock('pcb_boot');
      unlock('pcb_cool');
    } else if (booted && !coolOk) {
      pill.textContent = 'POST пройден, но нет охлаждения! CPU греется — ставь Термопасту и Кулер';
      pill.classList.add('warn');
      unlock('pcb_boot');
    } else {
      const okCnt = results.filter(r => r.ok).length;
      pill.textContent = `Этапов: ${okCnt} из 6 · деталей: ${placed.size}/${PARTS.length}`;
    }

    $('pcbWattVal').textContent = hasShort ? '0 Вт (КЗ)' : `${totalWatts()} Вт`;
    $('pcbTempVal').textContent = `${Math.round(cpuTemp)} °C`;
    $('pcbShortVal').textContent = hasShort ? 'КЗ! 0 В' : (overheated ? 'Перегрев' : 'Норма');

    $('pcbChecks').innerHTML = results.map(r =>
      `<div class="pcb-chk ${r.ok ? 'ok' : ''}"><span>${r.label}</span><strong>${r.ok ? 'OK' : 'Ждёт'}</strong></div>`
    ).join('');
    return { booted, hasShort };
  }

  function proj(x, y, z, w, h) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const rx = x * cy - y * sy;
    const ry = x * sy + y * cy;
    const py = ry * cp - z * sp;
    const pz = ry * sp + z * cp;
    const scale = Math.min(w, h) * 0.44 * zoom;
    const persp = 3.2 / (3.2 + py * 0.45);
    return { sx: w / 2 + rx * scale * persp, sy: h / 2 - pz * scale * persp + py * scale * 0.28 * persp, depth: py };
  }

  let screenCenters = {};

  function drawPcb() {
    const canvas = $('pcbCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cw = rect.width || 340, ch = rect.height || 310;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const hasShort = findShortWires().length > 0;
    ctx.fillStyle = hasShort && (Math.floor(tAnim * 8) % 2 === 0)
      ? 'rgba(127, 29, 29, 0.92)'
      : (isLight ? '#e8eef5' : '#0c121a');
    ctx.fillRect(0, 0, cw, ch);

    const bx = 0.96, by = 0.62, bh = 0.05;
    const topC = [proj(-bx,-by,0,cw,ch), proj(bx,-by,0,cw,ch), proj(bx,by,0,cw,ch), proj(-bx,by,0,cw,ch)];
    const botC = [proj(-bx,-by,-bh,cw,ch), proj(bx,-by,-bh,cw,ch), proj(bx,by,-bh,cw,ch), proj(-bx,by,-bh,cw,ch)];

    ctx.fillStyle = '#0d3b26';
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      ctx.beginPath();
      ctx.moveTo(topC[i].sx, topC[i].sy); ctx.lineTo(topC[j].sx, topC[j].sy);
      ctx.lineTo(botC[j].sx, botC[j].sy); ctx.lineTo(botC[i].sx, botC[i].sy);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath();
    topC.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy));
    ctx.closePath();
    ctx.fillStyle = '#14532d'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = hasShort ? '#ef4444' : '#22c55e'; ctx.stroke();

    const booted = $('pcbStatusPill').classList.contains('boot') || $('pcbStatusPill').classList.contains('warn');
    for (const w of wires) {
      const a = PART_MAP[w.a], b = PART_MAP[w.b];
      if (!a || !b) continue;
      const p0 = proj(a.x, a.y, 0.006, cw, ch);
      const pm = proj(b.x, a.y, 0.006, cw, ch);
      const p1 = proj(b.x, b.y, 0.006, cw, ch);
      const hl = inspectPath.has(w.a) && inspectPath.has(w.b);
      ctx.beginPath();
      ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(pm.sx, pm.sy); ctx.lineTo(p1.sx, p1.sy);
      ctx.strokeStyle = hl ? '#facc15' : (w.col || '#facc15');
      ctx.lineWidth = hl ? 4 : 2.6;
      ctx.stroke();

      if (!hasShort && (booted || (placed.has(w.a) && placed.has(w.b)))) {
        const u = (tAnim * (booted ? 0.95 : 0.45) + (w.a.charCodeAt(0) * 0.17)) % 1;
        let px, py;
        if (u < 0.5) {
          const k = u * 2; px = p0.sx + (pm.sx - p0.sx) * k; py = p0.sy + (pm.sy - p0.sy) * k;
        } else {
          const k = (u - 0.5) * 2; px = pm.sx + (p1.sx - pm.sx) * k; py = pm.sy + (p1.sy - pm.sy) * k;
        }
        ctx.beginPath(); ctx.arc(px, py, booted ? 4 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      const p = proj(sp.x, sp.y, 0.02, cw, ch);
      ctx.beginPath(); ctx.arc(p.sx, p.sy, 8 * (1 - sp.life) + 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(250,204,21,${sp.life.toFixed(2)})`; ctx.fill();
      sp.life -= 0.04;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    screenCenters = {};
    const sorted = PARTS.slice().sort((a, b) => {
      const za = a.id === 'cooler' ? 0.25 : (a.id === 'paste' ? 0.15 : 0);
      const zb = b.id === 'cooler' ? 0.25 : (b.id === 'paste' ? 0.15 : 0);
      return (proj(b.x, b.y, 0, cw, ch).depth - zb) - (proj(a.x, a.y, 0, cw, ch).depth - za);
    });
    for (const part of sorted) {
      if (part.id === 'paste' && placed.has('cooler')) continue; // скрыта под кулером
      const hw = part.w / 2, hd = part.d / 2;
      const isPlaced = placed.has(part.id);
      const isSel = wireFirst === part.id || inspectPath.has(part.id);
      const z0 = part.id === 'cooler' ? 0.12 : (part.id === 'paste' ? 0.10 : 0.005);
      const base = [
        proj(part.x - hw, part.y - hd, z0, cw, ch),
        proj(part.x + hw, part.y - hd, z0, cw, ch),
        proj(part.x + hw, part.y + hd, z0, cw, ch),
        proj(part.x - hw, part.y + hd, z0, cw, ch)
      ];
      const ctr = proj(part.x, part.y, isPlaced ? part.h : 0.01, cw, ch);
      screenCenters[part.id] = ctr;

      if (!isPlaced) {
        if (part.id === 'paste' || part.id === 'cooler') continue;
        ctx.beginPath();
        base.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy));
        ctx.closePath();
        ctx.fillStyle = isSel ? 'rgba(250,204,21,0.3)' : 'rgba(255,255,255,0.08)'; ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = isSel ? '#facc15' : '#86efac'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const top = [
          proj(part.x - hw, part.y - hd, part.h, cw, ch),
          proj(part.x + hw, part.y - hd, part.h, cw, ch),
          proj(part.x + hw, part.y + hd, part.h, cw, ch),
          proj(part.x - hw, part.y + hd, part.h, cw, ch)
        ];
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          ctx.beginPath();
          ctx.moveTo(base[i].sx, base[i].sy); ctx.lineTo(base[j].sx, base[j].sy);
          ctx.lineTo(top[j].sx, top[j].sy); ctx.lineTo(top[i].sx, top[i].sy);
          ctx.closePath(); ctx.fill();
        }
        ctx.beginPath();
        top.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy));
        ctx.closePath();
        ctx.fillStyle = (part.id === 'cpu' && cpuTemp > 75) ? '#ef4444' : part.col;
        ctx.fill();
        ctx.strokeStyle = isSel ? '#facc15' : '#e2e8f0';
        ctx.lineWidth = isSel ? 2.6 : 1.1; ctx.stroke();

        // Spinning fan mark on cooler
        if (part.id === 'cooler') {
          ctx.save();
          ctx.translate(ctr.sx, ctr.sy);
          ctx.rotate(tAnim * (isCpuPowered() && !hasShort ? 6 : 0));
          ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.font = '700 9.5px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(10,16,24,0.85)';
      const lbl = part.name.split(' ')[0];
      ctx.strokeText(lbl, ctr.sx, ctr.sy);
      ctx.fillStyle = isPlaced ? '#ffffff' : '#bbf7d0';
      ctx.fillText(lbl, ctr.sx, ctr.sy);
    }
  }

  function renderPalette() {
    const box = $('pcbPartsPalette');
    box.innerHTML = '';
    for (const p of PARTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ls-chip' + (placed.has(p.id) ? ' active' : '');
      btn.textContent = p.name;
      btn.addEventListener('click', () => handlePartTap(p.id));
      box.appendChild(btn);
    }
  }

  function handlePartTap(id) {
    const p = PART_MAP[id];
    if (!p) return;
    if (mode === 'place') {
      if (placed.has(id)) placed.delete(id); else { placed.add(id); if (id === 'cooler' || id === 'paste') overheated = false; }
      $('pcbInfoBox').innerHTML = `<strong>${p.name}</strong> (${p.watts} Вт): ${p.info}`;
    } else if (mode === 'wire') {
      if (!wireFirst) {
        wireFirst = id;
        $('pcbHintLbl').textContent = `Паяльник: выбрана точка ${p.name} — теперь нажми вторую деталь`;
      } else if (wireFirst === id) {
        wireFirst = null;
      } else {
        const a = PART_MAP[wireFirst];
        if (!hasWire(wireFirst, id)) wires.push({ a: wireFirst, b: id, col: wireColor(wireFirst, id) });
        sparks.push({ x: a.x, y: a.y, life: 1 }, { x: p.x, y: p.y, life: 1 });
        $('pcbInfoBox').innerHTML = `Спаяна дорожка: <strong>${a.name} ↔ ${p.name}</strong>`;
        wireFirst = null;
      }
    } else if (mode === 'meter') {
      inspectPath = new Set([id]);
      $('pcbInfoBox').innerHTML = `<strong>Мультиметр [${p.name}]:</strong> ${measurePart(id)}`;
    } else if (mode === 'inspect') {
      inspectPath = new Set([id]);
      const step = POST_STEPS.find(s => (s.pairs && s.pairs.some(([a, b]) => a === id || b === id)) || (s.partsOnly && s.partsOnly.includes(id)));
      if (step) {
        if (step.pairs) step.pairs.forEach(([a, b]) => { inspectPath.add(a); inspectPath.add(b); });
        if (step.partsOnly) step.partsOnly.forEach(x => inspectPath.add(x));
        $('pcbInfoBox').innerHTML = `<strong>Инспектор [${step.label}]:</strong> ${step.desc}`;
      }
    } else if (mode === 'delwire') {
      wires = wires.filter(w => w.a !== id && w.b !== id);
      $('pcbInfoBox').textContent = `Удалены дорожки от ${p.name}.`;
    }
    evaluateBoard();
    renderPalette();
    drawPcb();
  }

  function loadPreset() {
    placed = new Set(PARTS.map(p => p.id));
    wires = PRESET_WIRES.map(([a, b, col]) => ({ a, b, col }));
    wireFirst = null; inspectPath.clear(); cpuTemp = 48; overheated = false;
    evaluateBoard(); renderPalette(); drawPcb();
    toast('Пресет: Готовый ПК — POST и охлаждение OK!');
  }

  // === 2D-ЛАБА ЦЕПЕЙ (Закон Ома и Кирхгофа) ===
  function drawCircuitLab() {
    const canvas = $('clabCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cw = rect.width || 340, ch = rect.height || 230;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.fillStyle = isLight ? '#f1f5f9' : '#0d131d';
    ctx.fillRect(0, 0, cw, ch);

    const sw = $('clabSwitch').checked;
    const U = Number($('clabU').value) || 9;
    const R = Number($('clabR').value);
    const hasLed = $('clabLed').checked;
    const hasCap = $('clabCap').checked;
    const hasTrans = $('clabTrans').checked;

    $('clabULbl').textContent = `${U} В`;
    $('clabRLbl').textContent = `${R} Ом`;

    const Uled = hasLed ? 2.0 : 0;
    const closed = sw && hasTrans;
    let I = 0, Ur = 0, P = 0, burned = false;
    if (closed && U > Uled) {
      if (R === 0) { I = 9.999; Ur = 0; P = U * I; burned = hasLed; }
      else { I = (U - Uled) / R; Ur = U - Uled; P = U * I; burned = hasLed && I > 0.025; }
    }
    $('clabIVal').textContent = R === 0 && closed ? 'КЗ!' : `${(I * 1000).toFixed(1)} мА`;
    $('clabUVal').textContent = `${Ur.toFixed(1)} В`;
    $('clabPVal').textContent = R === 0 && closed ? 'МАКС' : `${P.toFixed(2)} Вт`;

    const al = $('clabAlert');
    al.classList.remove('ok', 'bad');
    if (!sw) { al.textContent = 'Цепь разомкнута выключателем (I = 0 мА)'; }
    else if (!hasTrans) { al.textContent = 'Транзистор закрыт — ток не идёт (I = 0 мА)'; }
    else if (R === 0 && !hasLed) { al.textContent = 'Короткое замыкание! Поставь резистор'; al.classList.add('bad'); }
    else if (burned) { al.textContent = `Светодиод перегорит! I = ${(I*1000).toFixed(0)} мА (>25 мА). Увеличь резистор!`; al.classList.add('bad'); }
    else { al.textContent = `Норма: ток ${(I*1000).toFixed(1)} мА · падение на резисторе ${Ur.toFixed(1)} В${hasLed ? ' · LED горит' : ''}`; al.classList.add('ok'); }

    // Loop rectangle
    const x0 = 42, y0 = 42, x1 = cw - 42, y1 = ch - 42;
    ctx.strokeStyle = isLight ? '#334155' : '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);

    // Animated current dots
    if (closed && I > 0 && !burned) {
      const perim = 2 * ((x1 - x0) + (y1 - y0));
      const spd = Math.min(220, 30 + I * 3200);
      for (let k = 0; k < 10; k++) {
        let d = (tAnim * spd + (k / 10) * perim) % perim;
        let px, py;
        const W = x1 - x0, H = y1 - y0;
        if (d < W) { px = x0 + d; py = y0; }
        else if (d < W + H) { px = x1; py = y0 + (d - W); }
        else if (d < 2 * W + H) { px = x1 - (d - W - H); py = y1; }
        else { px = x0; py = y1 - (d - 2 * W - H); }
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15'; ctx.fill();
      }
    }

    // Battery (left)
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x0 - 16, (y0 + y1) / 2 - 20, 32, 40);
    ctx.fillStyle = '#111827'; ctx.font = '700 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${U}В`, x0, (y0 + y1) / 2);

    // Resistor (top)
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect((x0 + x1) / 2 - 36, y0 - 12, 72, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${R} Ом`, (x0 + x1) / 2, y0);

    // LED (right)
    if (hasLed) {
      ctx.beginPath();
      ctx.arc(x1, (y0 + y1) / 2, 16, 0, Math.PI * 2);
      ctx.fillStyle = burned ? '#ef4444' : (closed ? '#22c55e' : '#334155');
      ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 9px system-ui,sans-serif';
      ctx.fillText(burned ? 'X' : 'LED', x1, (y0 + y1) / 2);
    }

    // Bottom: Switch & Capacitor label
    ctx.fillStyle = isLight ? '#0f172a' : '#e2e8f0';
    ctx.font = '600 10px system-ui,sans-serif';
    ctx.fillText(`Ключ: ${sw ? 'ВКЛ' : 'ВЫКЛ'} · C: ${hasCap ? 'ВКЛ' : 'НЕТ'} · VT: ${hasTrans ? 'ВКЛ' : 'НЕТ'}`, (x0 + x1) / 2, y1 + 20);
  }

  function loop() {
    if (!active) { raf = 0; return; }
    tAnim += 0.016;
    if (labTab === '3d') {
      if (isCpuPowered() && !findShortWires().length) {
        if (isCoolingOk()) {
          cpuTemp += (48 - cpuTemp) * 0.03;
          overheated = false;
        } else {
          cpuTemp += 0.42;
          if (cpuTemp >= 96) { cpuTemp = 96; overheated = true; }
        }
        evaluateBoard();
      } else {
        cpuTemp += (28 - cpuTemp) * 0.05;
      }
      drawPcb();
    } else {
      drawCircuitLab();
    }
    raf = requestAnimationFrame(loop);
  }

  // Events
  const canvas = $('pcbCanvas');
  let drag = false, moved = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => { drag = true; moved = false; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('pointermove', e => {
    if (!drag || !active || labTab !== '3d') return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    lx = e.clientX; ly = e.clientY;
    yaw += dx * 0.01;
    pitch = Math.max(0.2, Math.min(1.25, pitch + dy * 0.01));
    drawPcb();
  });
  window.addEventListener('pointerup', e => {
    if (!drag) return;
    drag = false;
    if (!moved && active && labTab === '3d') {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      let best = null, bestD = 32;
      for (const [id, c] of Object.entries(screenCenters)) {
        const d = Math.hypot(px - c.sx, py - c.sy);
        if (d < bestD) { bestD = d; best = id; }
      }
      if (best) handlePartTap(best);
    }
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    zoom = Math.max(0.7, Math.min(1.8, zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
    drawPcb();
  }, { passive: false });

  qsa('#pcbLabTabs .v33-subtab').forEach(btn => btn.addEventListener('click', () => {
    labTab = btn.dataset.pcblab;
    qsa('#pcbLabTabs .v33-subtab').forEach(b => b.classList.toggle('active', b === btn));
    $('pcbPane3d').classList.toggle('hidden', labTab !== '3d');
    $('pcbPane2d').classList.toggle('hidden', labTab !== '2d');
    if (labTab === '2d') drawCircuitLab(); else drawPcb();
  }));
  qsa('#pcbModeTabs .ls-chip').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.pcbMode; wireFirst = null; inspectPath.clear();
    qsa('#pcbModeTabs .ls-chip').forEach(x => x.classList.toggle('active', x === b));
    drawPcb();
  }));
  $('pcbPresetBtn').addEventListener('click', loadPreset);
  $('pcbShortDemoBtn').addEventListener('click', () => {
    placed.add('atx'); placed.add('lan');
    if (!hasWire('atx', 'lan')) wires.push({ a: 'atx', b: 'lan', col: '#ef4444' });
    evaluateBoard(); renderPalette(); drawPcb();
    toast('Сымитировано КЗ (24-pin → Сеть)!');
  });
  $('pcbClearBtn').addEventListener('click', () => {
    placed.clear(); wires = []; wireFirst = null; inspectPath.clear(); cpuTemp = 28; overheated = false;
    evaluateBoard(); renderPalette(); drawPcb();
  });
  $('pcbResetCamBtn').addEventListener('click', () => { yaw = 0.52; pitch = 0.68; zoom = 1.0; drawPcb(); });

  ['clabSwitch','clabU','clabR','clabLed','clabCap','clabTrans'].forEach(id => {
    $(id).addEventListener('input', drawCircuitLab);
    $(id).addEventListener('change', drawCircuitLab);
  });

  window._v34OnPcbEnter = function () {
    active = true; evaluateBoard(); renderPalette(); drawCircuitLab();
    if (!raf) raf = requestAnimationFrame(loop);
  };
  window._v34OnPcbLeave = function () {
    active = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  evaluateBoard(); renderPalette(); drawCircuitLab();
  if (typeof C.getCurrentView() !== 'undefined' && C.getCurrentView() === 'pcb3d') window._v34OnPcbEnter();
})();

})();
