(() => {
  'use strict';
  const C = window.__PH_CORE;
  if (!C || window.__PH_MOD_GAMES) return;
  window.__PH_MOD_GAMES = true;
  const { $, qsa, toast, playClick } = C;
  /* === personal-hub-v4.5: 4-Game Hub Switcher + Create + Survival + Air Hockey === */
  (function initV31Games() {
    let activeGame = 'create';

    // v4.4.1: 3-Game Hub (Create, Выживание, Хоккей)

    // -----------------------------------------------------------------------
    // 1. CREATE 2D FACTORY (9x6 Retina Canvas)
    // -----------------------------------------------------------------------
    const createGame = (() => {
      const cv = $('crCanvas');
      if (!cv) return { start() {}, stop() {}, getState: () => ({}) };
      const ctx = cv.getContext('2d');
      const COLS = 9, ROWS = 6;
      const DIRS = [[1,0],[0,1],[-1,0],[0,-1]];
      const DIR_ARROWS = ['→','↓','←','↑'];

      const SU_GEN = { wheel: 256, motor: 512 };
      const SU_USE = { crusher: 64, press: 64, feeder: 16, belt: 4, shaft: 0, gear_s: 0, gear_l: 0, output: 0 };
      const ORDERS = [
        { name: 'Железный лист', type: 'sheet', need: 4, reward: 25 },
        { name: 'Дробилка-руда', type: 'crushed', need: 5, reward: 30 },
        { name: 'Двойная пластина', type: 'sheet', need: 8, reward: 55 },
        { name: 'Механизм', type: 'sheet', need: 12, reward: 90 }
      ];

      let grid = [];
      let items = [];
      let sparks = [];
      let stuckTimer = 0;
      let tool = 'belt';
      let dir = 0;
      let paused = false;
      let raf = 0, lastTs = 0, fpsAcc = 0, fpsFrames = 0, fpsShown = 60;
      let angle = 0;
      let parts = 0;
      let orderIdx = 0, orderDone = 0;
      let feedTimer = 0;
      let suCap = 0, suLoad = 0, rpm = 0, overloaded = false;
      let cssW = 540, cssH = 360, cellW = 60, cellH = 60, dpr = 1;

      function isDark() { return document.documentElement.getAttribute('data-theme') !== 'light'; }
      function emptyGrid() { return Array.from({ length: ROWS }, () => Array(COLS).fill(null)); }

      function loadPreset() {
        grid = emptyGrid();
        items = [];
        sparks = [];
        // Mechanical drive chain at top
        grid[1][0] = { type: 'wheel', dir: 0, spinSign: 1, rpm: 32 };
        grid[1][1] = { type: 'gear_s', dir: 0, spinSign: -1, rpm: 32 };
        grid[1][2] = { type: 'gear_l', dir: 0, spinSign: 1, rpm: 16 };
        grid[1][3] = { type: 'shaft', dir: 0, spinSign: 1, rpm: 16 };
        grid[1][4] = { type: 'gear_s', dir: 0, spinSign: -1, rpm: 32 };
        grid[1][5] = { type: 'gear_s', dir: 0, spinSign: 1, rpm: 32 };
        // Production belt line below
        grid[3][0] = { type: 'feeder', dir: 0 };
        grid[3][1] = { type: 'belt', dir: 0 };
        grid[3][2] = { type: 'crusher', dir: 0, work: 0 };
        grid[3][3] = { type: 'belt', dir: 0 };
        grid[3][4] = { type: 'belt', dir: 0 };
        grid[3][5] = { type: 'press', dir: 0, work: 0 };
        grid[3][6] = { type: 'belt', dir: 0 };
        grid[3][7] = { type: 'belt', dir: 0 };
        grid[3][8] = { type: 'output', dir: 0 };
        // Decorative vertical gear links connecting top drive to machines
        grid[2][2] = { type: 'shaft', dir: 1, spinSign: 1, rpm: 16 };
        grid[2][5] = { type: 'shaft', dir: 1, spinSign: 1, rpm: 32 };
        // Extra decorative brass gears bottom
        grid[4][2] = { type: 'gear_s', dir: 0, spinSign: -1, rpm: 16 };
        grid[4][3] = { type: 'gear_l', dir: 0, spinSign: 1, rpm: 8 };
        // Seed 2 starter items so factory is alive immediately
        items.push({ x: 1.1, y: 3, kind: 'ore', prog: 0 });
        items.push({ x: 4.1, y: 3, kind: 'crushed', prog: 0 });
        recalcNetwork();
        updateHud();
      }

      function recalcNetwork() {
        suCap = 0; suLoad = 0;
        let hasLarge = false, baseRpm = 0;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const cell = grid[r][c];
            if (!cell) continue;
            if (SU_GEN[cell.type]) {
              suCap += SU_GEN[cell.type];
              baseRpm = Math.max(baseRpm, cell.type === 'motor' ? 64 : 32);
            }
            if (SU_USE[cell.type]) suLoad += SU_USE[cell.type];
            if (cell.type === 'gear_l') hasLarge = true;
          }
        }
        overloaded = suLoad > suCap || suCap === 0;
        rpm = overloaded ? 0 : Math.round(hasLarge ? baseRpm * 0.75 : baseRpm);
        // Propagate alternating spin signs
        let s = 1;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const cell = grid[r][c];
            if (cell && (cell.type === 'gear_s' || cell.type === 'gear_l')) {
              cell.spinSign = ((r + c) % 2 === 0) ? s : -s;
            }
          }
        }
      }

      function resize() {
        const rect = cv.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        cssW = rect.width; cssH = rect.height;
        dpr = Math.min(3, window.devicePixelRatio || 1);
        cv.width = Math.round(cssW * dpr);
        cv.height = Math.round(cssH * dpr);
        cellW = cssW / COLS; cellH = cssH / ROWS;
      }

      function updateHud() {
        const suEl = $('crSuVal');
        if (suEl) {
          suEl.textContent = `${suLoad}/${suCap}`;
          suEl.classList.toggle('cr-overload', overloaded);
        }
        if ($('crRpmVal')) $('crRpmVal').textContent = overloaded ? (suCap === 0 ? 'Нет привода' : 'ПЕРЕГРУЗ') : `${rpm} RPM`;
        if ($('crPartsVal')) $('crPartsVal').textContent = parts;
        if ($('crFpsVal')) $('crFpsVal').textContent = fpsShown;
        const ord = ORDERS[orderIdx % ORDERS.length];
        if ($('crOrderText')) $('crOrderText').textContent = `Заказ: ${ord.name} (${orderDone}/${ord.need})`;
        if ($('crOrderProg')) $('crOrderProg').textContent = `Награда: +${ord.reward}`;
        if ($('crRotateBtn')) $('crRotateBtn').textContent = `Повернуть (${DIR_ARROWS[dir]})`;
        if ($('crPauseBtn')) $('crPauseBtn').textContent = paused ? 'Пуск' : 'Пауза';
      }

      function drawGear(cx, cy, outerR, teeth, rot, fill, stroke) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const innerR = outerR * 0.78;
        const step = (Math.PI * 2) / teeth;
        for (let i = 0; i < teeth; i++) {
          const a0 = i * step;
          ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
          ctx.lineTo(Math.cos(a0 + step * 0.18) * outerR, Math.sin(a0 + step * 0.18) * outerR);
          ctx.lineTo(Math.cos(a0 + step * 0.5) * outerR, Math.sin(a0 + step * 0.5) * outerR);
          ctx.lineTo(Math.cos(a0 + step * 0.68) * innerR, Math.sin(a0 + step * 0.68) * innerR);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Spokes / axle hole
        ctx.fillStyle = isDark() ? '#1b1713' : '#d6cab6';
        ctx.beginPath(); ctx.arc(0, 0, outerR * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      function step(dtRaw) {
        if (paused) return;
        const dt = Math.min(0.05, dtRaw);
        if (!overloaded && rpm > 0) {
          const spd = rpm / 32;
          angle += dt * 1.9 * spd;

          // Feed new ore from every feeder
          feedTimer += dt * spd;
          if (feedTimer >= 2.2) {
            feedTimer = 0;
            for (let r = 0; r < ROWS; r++) {
              for (let c = 0; c < COLS; c++) {
                const cell = grid[r][c];
                if (cell && cell.type === 'feeder' && items.length < 36) {
                  items.push({ x: c, y: r, kind: 'ore', prog: 0 });
                }
              }
            }
          }

          // Machine work animation
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const cell = grid[r][c];
              if (cell && (cell.type === 'press' || cell.type === 'crusher')) {
                cell.work = ((cell.work || 0) + dt * spd * 1.4) % 1;
              }
            }
          }

          // Move items along belts / machines
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            const c = Math.max(0, Math.min(COLS - 1, Math.round(it.x)));
            const r = Math.max(0, Math.min(ROWS - 1, Math.round(it.y)));
            const cell = grid[r][c];
            if (!cell) { items.splice(i, 1); continue; }
            if (cell.type === 'output') {
              parts += (it.kind === 'sheet' ? 2 : 1);
              const ord = ORDERS[orderIdx % ORDERS.length];
              if (it.kind === ord.type || ord.type === 'sheet' && it.kind === 'crushed') {
                orderDone++;
                if (orderDone >= ord.need) {
                  parts += ord.reward;
                  orderDone = 0;
                  orderIdx++;
                }
              }
              sparks.push({ x: (c + 0.5) * cellW, y: (r + 0.5) * cellH, vx: 0, vy: -35, life: 0.45, color: '#4ade80' });
              items.splice(i, 1);
              continue;
            }
            if (cell.type === 'crusher' && it.kind === 'ore') {
              it.kind = 'crushed';
              sparks.push({ x: (c + 0.5) * cellW, y: (r + 0.5) * cellH, vx: (Math.random()-0.5)*40, vy: -28, life: 0.3, color: '#d6d3d1' });
            } else if (cell.type === 'press' && (it.kind === 'ore' || it.kind === 'crushed')) {
              it.kind = 'sheet';
              for (let k = 0; k < 4; k++) {
                sparks.push({ x: (c + 0.5) * cellW, y: (r + 0.5) * cellH, vx: (Math.random()-0.5)*65, vy: -20 - Math.random()*30, life: 0.32, color: '#facc15' });
              }
            }
            const [dx, dy] = DIRS[cell.dir || 0];
            it.x += dx * dt * 0.95 * spd;
            it.y += dy * dt * 0.95 * spd;
            if (it.x < -0.5 || it.x >= COLS - 0.3 || it.y < -0.5 || it.y >= ROWS - 0.3) {
              items.splice(i, 1);
            }
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life -= dt;
          s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.life <= 0) sparks.splice(i, 1);
        }
      }

      function render() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const dark = isDark();
        // Warm wooden-brass backdrop
        ctx.fillStyle = dark ? '#201b16' : '#ede4d3';
        ctx.fillRect(0, 0, cssW, cssH);

        // Subtle industrial grid
        ctx.strokeStyle = dark ? 'rgba(217,179,115,0.12)' : 'rgba(100,72,40,0.14)';
        ctx.lineWidth = 1;
        for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(c*cellW, 0); ctx.lineTo(c*cellW, cssH); ctx.stroke(); }
        for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r*cellH); ctx.lineTo(cssW, r*cellH); ctx.stroke(); }

        // Draw cells
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const cell = grid[r][c];
            if (!cell) continue;
            const cx = (c + 0.5) * cellW;
            const cy = (r + 0.5) * cellH;
            const s = Math.min(cellW, cellH);

            if (cell.type === 'wheel') {
              // Animated water stream
              ctx.fillStyle = 'rgba(14,165,233,0.42)';
              ctx.fillRect(c * cellW + 2, r * cellH + s * 0.62, cellW - 4, s * 0.34);
              drawGear(cx, cy, s * 0.42, 10, angle, '#92400e', '#f59e0b');
            } else if (cell.type === 'motor') {
              ctx.fillStyle = '#334155';
              ctx.fillRect(c*cellW+6, r*cellH+6, cellW-12, cellH-12);
              drawGear(cx, cy, s * 0.34, 8, angle * 1.4, '#b45309', '#facc15');
            } else if (cell.type === 'gear_s') {
              drawGear(cx, cy, s * 0.34, 8, angle * (cell.spinSign || 1), '#b45309', '#fde047');
            } else if (cell.type === 'gear_l') {
              drawGear(cx, cy, s * 0.46, 14, angle * 0.5 * (cell.spinSign || 1), '#a16207', '#fef08a');
            } else if (cell.type === 'shaft') {
              ctx.save(); ctx.translate(cx, cy);
              ctx.rotate((cell.dir === 1 || cell.dir === 3) ? Math.PI/2 : 0);
              ctx.fillStyle = '#78716c';
              ctx.fillRect(-cellW*0.46, -5, cellW*0.92, 10);
              ctx.fillStyle = '#d6d3d1';
              const off = (angle * 8) % 10;
              ctx.fillRect(-cellW*0.4 + off, -3, 4, 6);
              ctx.restore();
            } else if (cell.type === 'belt') {
              ctx.save(); ctx.translate(cx, cy); ctx.rotate((cell.dir || 0) * Math.PI/2);
              ctx.fillStyle = '#292524';
              ctx.fillRect(-cellW*0.5, -s*0.26, cellW, s*0.52);
              ctx.strokeStyle = '#a8a29e';
              ctx.lineWidth = 2;
              const off = (angle * 18) % 12;
              for (let x = -cellW*0.42 + off; x < cellW*0.42; x += 12) {
                ctx.beginPath(); ctx.moveTo(x-4, -s*0.14); ctx.lineTo(x+3, 0); ctx.lineTo(x-4, s*0.14); ctx.stroke();
              }
              ctx.restore();
            } else if (cell.type === 'feeder') {
              ctx.fillStyle = '#44403c';
              ctx.fillRect(c*cellW+5, r*cellH+5, cellW-10, cellH-10);
              ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.6;
              ctx.strokeRect(c*cellW+5, r*cellH+5, cellW-10, cellH-10);
              ctx.fillStyle = '#d6d3d1';
              ctx.beginPath(); ctx.arc(cx, cy, s*0.16, 0, Math.PI*2); ctx.fill();
            } else if (cell.type === 'crusher') {
              ctx.fillStyle = '#27272a';
              ctx.fillRect(c*cellW+4, r*cellH+4, cellW-8, cellH-8);
              drawGear(cx - s*0.18, cy, s*0.2, 6, angle * 1.5, '#71717a', '#e4e4e7');
              drawGear(cx + s*0.18, cy, s*0.2, 6, -angle * 1.5, '#71717a', '#e4e4e7');
            } else if (cell.type === 'press') {
              ctx.fillStyle = '#3f3f46';
              ctx.fillRect(c*cellW+4, r*cellH+4, cellW-8, cellH-8);
              const slam = Math.abs(Math.sin((cell.work || 0) * Math.PI));
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(cx - s*0.26, r*cellH + 6 + slam * s*0.28, s*0.52, s*0.22);
              ctx.fillStyle = '#78716c';
              ctx.fillRect(cx - s*0.32, cy + s*0.18, s*0.64, s*0.14);
            } else if (cell.type === 'output') {
              ctx.fillStyle = '#065f46';
              ctx.fillRect(c*cellW+5, r*cellH+5, cellW-10, cellH-10);
              ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
              ctx.strokeRect(c*cellW+5, r*cellH+5, cellW-10, cellH-10);
            }
          }
        }

        // Draw moving items
        for (const it of items) {
          const ix = (it.x + 0.5) * cellW;
          const iy = (it.y + 0.5) * cellH;
          if (it.kind === 'ore') {
            ctx.fillStyle = '#94a3b8';
            ctx.beginPath(); ctx.arc(ix, iy, 6, 0, Math.PI*2); ctx.fill();
          } else if (it.kind === 'crushed') {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(ix-6, iy-4, 12, 8);
          } else {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(ix-7, iy-3, 14, 6);
            ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1;
            ctx.strokeRect(ix-7, iy-3, 14, 6);
          }
        }

        // Sparks
        for (const s of sparks) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.life / 0.45);
          ctx.fillStyle = s.color;
          ctx.fillRect(s.x-2, s.y-2, 4, 4);
          ctx.restore();
        }

        if (overloaded && suCap > 0) {
          ctx.fillStyle = 'rgba(220,38,38,0.82)';
          ctx.fillRect(cssW/2 - 68, 8, 136, 22);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('ПЕРЕГРУЗ СЕТИ!', cssW/2, 23);
        }
      }

      function loop(ts) {
        if (C.getCurrentView() !== '3d' || activeGame !== 'create' || document.hidden) { raf = 0; return; }
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000; lastTs = ts;
        fpsAcc += dt; fpsFrames++;
        if (fpsAcc >= 0.45) { fpsShown = Math.round(fpsFrames / fpsAcc); fpsAcc = 0; fpsFrames = 0; updateHud(); }
        step(dt); render();
        raf = requestAnimationFrame(loop);
      }

      cv.addEventListener('pointerdown', e => {
        const rect = cv.getBoundingClientRect();
        const c = Math.floor((e.clientX - rect.left) / (rect.width / COLS));
        const r = Math.floor((e.clientY - rect.top) / (rect.height / ROWS));
        if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
        if (tool === 'erase') grid[r][c] = null;
        else grid[r][c] = { type: tool, dir, work: 0, spinSign: 1 };
        recalcNetwork(); updateHud(); render(); playClick();
      });

      qsa('#crPalette .cr-tool').forEach(btn => btn.addEventListener('click', () => {
        tool = btn.dataset.crTool;
        qsa('#crPalette .cr-tool').forEach(b => b.classList.toggle('active', b === btn));
        playClick();
      }));
      if ($('crRotateBtn')) $('crRotateBtn').addEventListener('click', () => { dir = (dir + 1) % 4; updateHud(); playClick(); });
      if ($('crPauseBtn')) $('crPauseBtn').addEventListener('click', () => { paused = !paused; updateHud(); playClick(); });
      if ($('crPresetBtn')) $('crPresetBtn').addEventListener('click', () => { loadPreset(); render(); playClick(); });
      if ($('crClearBtn')) $('crClearBtn').addEventListener('click', () => { grid = emptyGrid(); items = []; recalcNetwork(); updateHud(); render(); playClick(); });

      loadPreset();
      return {
        start() { resize(); if (!raf) { lastTs = 0; raf = requestAnimationFrame(loop); } updateHud(); },
        stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } },
        resize,
        getState: () => ({ suCap, suLoad, rpm, parts, items: items.length, overloaded })
      };
    })();

    // -----------------------------------------------------------------------
    // 2. SURVIVAL (Vampire Survivors-lite)
    // -----------------------------------------------------------------------
    const survGame = (() => {
      const cv = $('svCanvas');
      if (!cv) return { start() {}, stop() {} };
      const ctx = cv.getContext('2d');
      const BEST_KEY = 'ph_surv_best_v31';
      let raf = 0, lastTs = 0, cssW = 480, cssH = 360, dpr = 1;
      let paused = false, over = false, lvlPick = false;
      let elapsed = 0, kills = 0, spawnTimer = 0;
      let px = 0, py = 0, hp = 100, maxHp = 100, xp = 0, xpNeed = 20, lvl = 1;
      let dmg = 18, fireRate = 2.4, moveSpd = 145, magnet = 70, saws = 2, boltsCd = 0, boltLv = 1, waveCd = 0;
      let svWpn = 'pistol', svShotCd = 0, svAmmo = 6, svReloadT = 0;
      const svWpnBar = $('svWpnBar');
      if (svWpnBar) {
        svWpnBar.addEventListener('click', e => {
          const b = e.target.closest('[data-sv-wpn]');
          if (!b) return;
          svWpn = b.dataset.svWpn;
          svReloadT = 0;
          svAmmo = svWpn === 'shotgun' ? 4 : svWpn === 'rifle' ? 24 : 10;
          svWpnBar.querySelectorAll('.v36-wpn-chip').forEach(c => c.classList.toggle('active', c === b));
          const stEl = $('svWpnStatus');
          if (stEl) stEl.textContent = svWpn === 'shotgun' ? 'Дробовик: 4/4' : svWpn === 'rifle' ? 'Автомат: 24/24' : 'Готово';
        });
      }
      let sawAngle = 0;
      let enemies = [], bullets = [], gems = [], beams = [];
      let joy = { active: false, ox: 0, oy: 0, dx: 0, dy: 0 };
      const keys = {};

      const UPG_POOL = [
        { title: '+25% урон', desc: 'Усиливает снаряды и пилы', apply: () => { dmg *= 1.25; } },
        { title: '+25% темп', desc: 'Чаще авто-выстрелы', apply: () => { fireRate *= 1.25; } },
        { title: '+1 орбит. пила', desc: 'Больше защиты вокруг', apply: () => { saws = Math.min(6, saws + 1); } },
        { title: '+1 молния', desc: 'Дополнительная цель удара', apply: () => { boltLv++; } },
        { title: '+20% скорость', desc: 'Быстрее уходить от толпы', apply: () => { moveSpd *= 1.2; } },
        { title: '+35% магнит', desc: 'Дальше притягивает XP', apply: () => { magnet *= 1.35; } },
        { title: 'Лечение +35 HP', desc: 'Мгновенное восстановление', apply: () => { hp = Math.min(maxHp, hp + 35); } },
        { title: '+25 макс. HP', desc: 'Увеличивает запас жизни', apply: () => { maxHp += 25; hp += 25; } }
      ];

      function fmtTime(s) {
        const m = Math.floor(s / 60), sec = Math.floor(s % 60);
        return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
      }
      function loadBest() { try { return Number(localStorage.getItem(BEST_KEY) || '0') || 0; } catch (_) { return 0; } }
      function saveBest(v) { try { localStorage.setItem(BEST_KEY, String(Math.floor(v))); } catch (_) {} }

      function resize() {
        const r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        cssW = r.width; cssH = r.height;
        dpr = Math.min(3, window.devicePixelRatio || 1);
        cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
      }

      function reset() {
        elapsed = 0; kills = 0; spawnTimer = 0.2;
        px = cssW / 2; py = cssH / 2;
        hp = 100; maxHp = 100; xp = 0; xpNeed = 20; lvl = 1;
        dmg = 18; fireRate = 2.4; moveSpd = 145; magnet = 70; saws = 2; boltsCd = 0; boltLv = 1; waveCd = 0;
        enemies = []; bullets = []; gems = []; beams = [];
        paused = false; over = false; lvlPick = false;
        $('svLevelOverlay').classList.add('hidden');
        $('svGameOverOverlay').classList.add('hidden');
        updateHud();
      }

      function updateHud() {
        if ($('svTime')) $('svTime').textContent = fmtTime(elapsed);
        if ($('svLvl')) $('svLvl').textContent = lvl;
        if ($('svKills')) $('svKills').textContent = kills;
        if ($('svHp')) $('svHp').textContent = Math.max(0, Math.ceil(hp));
        if ($('svBest')) $('svBest').textContent = fmtTime(loadBest());
        if ($('svXpFill')) $('svXpFill').style.width = `${Math.min(100, (xp / xpNeed) * 100)}%`;
        if ($('svPauseBtn')) $('svPauseBtn').textContent = paused ? 'Пуск' : 'Пауза';
      }

      function openLevelUp() {
        lvlPick = true;
        const picks = [...UPG_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
        const box = $('svUpList');
        box.innerHTML = picks.map((p, i) => `<button type="button" class="sv-up-btn" data-up-idx="${i}"><b>${p.title}</b><span>${p.desc}</span></button>`).join('');
        qsa('#svUpList .sv-up-btn').forEach(btn => btn.addEventListener('click', () => {
          picks[Number(btn.dataset.upIdx)].apply();
          lvlPick = false;
          $('svLevelOverlay').classList.add('hidden');
          updateHud(); playClick();
        }));
        $('svLevelOverlay').classList.remove('hidden');
      }

      function step(dtRaw) {
        if (paused || over || lvlPick) return;
        const dt = Math.min(0.05, dtRaw);
        elapsed += dt;
        sawAngle += dt * 3.1;

        // Movement (joystick + WASD)
        let mx = joy.active ? joy.dx : 0;
        let my = joy.active ? joy.dy : 0;
        if (keys.ArrowLeft || keys.KeyA) mx -= 1;
        if (keys.ArrowRight || keys.KeyD) mx += 1;
        if (keys.ArrowUp || keys.KeyW) my -= 1;
        if (keys.ArrowDown || keys.KeyS) my += 1;
        const ml = Math.hypot(mx, my);
        if (ml > 1) { mx /= ml; my /= ml; }
        px = Math.max(14, Math.min(cssW - 14, px + mx * moveSpd * dt));
        py = Math.max(14, Math.min(cssH - 14, py + my * moveSpd * dt));

        // Spawn enemies
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = Math.max(0.32, 1.05 - elapsed * 0.008);
          const side = Math.floor(Math.random() * 4);
          let ex = side === 0 ? -12 : side === 1 ? cssW + 12 : Math.random() * cssW;
          let ey = side === 2 ? -12 : side === 3 ? cssH + 12 : Math.random() * cssH;
          const boss = elapsed > 20 && Math.random() < 0.06;
          enemies.push({
            x: ex, y: ey, r: boss ? 16 : 9,
            hp: (boss ? 120 : 24) + elapsed * (boss ? 4.2 : 0.85),
            maxHp: (boss ? 120 : 24) + elapsed * (boss ? 4.2 : 0.85),
            spd: boss ? 34 : 52 + Math.min(40, elapsed * 0.35),
            boss, color: boss ? '#dc2626' : (Math.random() < 0.35 ? '#f59e0b' : '#ef4444')
          });
        }

        // Auto-fire plasma bolt at nearest enemy
        boltsCd -= dt;
        if (boltsCd <= 0 && enemies.length > 0) {
          let best = null, bestD = 9999;
          for (const e of enemies) {
            const d = Math.hypot(e.x - px, e.y - py);
            if (d < bestD) { bestD = d; best = e; }
          }
          if (best) {
            const a = Math.atan2(best.y - py, best.x - px);
            const stEl = $('svWpnStatus');
            if (svReloadT > 0) {
              svReloadT -= Math.max(0.016, dt);
              if (stEl) stEl.textContent = `Перезарядка ${svReloadT.toFixed(1)}с`;
              boltsCd = 0.05;
            } else if (svWpn === 'shotgun') {
              boltsCd = 1 / Math.max(0.85, fireRate * 0.48);
              const pellets = 6, spread = 0.48;
              for (let p = 0; p < pellets; p++) {
                const pa = a + (p - (pellets - 1) / 2) * (spread / (pellets - 1));
                bullets.push({ x: px, y: py, vx: Math.cos(pa) * 340, vy: Math.sin(pa) * 340, life: 0.55, dmg: dmg * 0.92 });
              }
              svAmmo--;
              if (svAmmo <= 0) { svReloadT = 1.25; svAmmo = 4; if (stEl) stEl.textContent = 'Перезарядка 1.3с'; }
              else if (stEl) stEl.textContent = `Дробовик: ${svAmmo}/4`;
            } else if (svWpn === 'rifle') {
              boltsCd = 1 / (fireRate * 2.1);
              const ja = a + (Math.random() - 0.5) * 0.08;
              bullets.push({ x: px, y: py, vx: Math.cos(ja) * 390, vy: Math.sin(ja) * 390, life: 1.3, dmg: dmg * 0.62 });
              svAmmo--;
              if (svAmmo <= 0) { svReloadT = 1.05; svAmmo = 24; if (stEl) stEl.textContent = 'Перезарядка 1.1с'; }
              else if (stEl) stEl.textContent = `Автомат: ${svAmmo}/24`;
            } else {
              boltsCd = 1 / fireRate;
              bullets.push({ x: px, y: py, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, life: 1.5, dmg });
              if (stEl) stEl.textContent = 'Пистолет: готов';
            }
          }
        }

        // Periodic chain lightning
        waveCd -= dt;
        if (waveCd <= 0 && enemies.length > 0) {
          waveCd = 3.2;
          const targets = [...enemies].sort((a, b) => Math.hypot(a.x-px,a.y-py) - Math.hypot(b.x-px,b.y-py)).slice(0, boltLv);
          targets.forEach(t => {
            t.hp -= dmg * 1.4;
            beams.push({ x1: px, y1: py, x2: t.x, y2: t.y, life: 0.16 });
          });
        }

        // Orbiting saws damage
        for (let s = 0; s < saws; s++) {
          const sa = sawAngle + (s * Math.PI * 2) / saws;
          const sx = px + Math.cos(sa) * 44;
          const sy = py + Math.sin(sa) * 44;
          for (const e of enemies) {
            if (Math.hypot(e.x - sx, e.y - sy) < e.r + 10) e.hp -= dmg * dt * 3.8;
          }
        }

        // Bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
          if (b.life <= 0) { bullets.splice(i, 1); continue; }
          for (const e of enemies) {
            if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 4) {
              e.hp -= b.dmg; bullets.splice(i, 1); break;
            }
          }
        }

        // Enemies move & check kills / player hit
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          if (e.hp <= 0) {
            kills++;
            gems.push({ x: e.x, y: e.y, val: e.boss ? 16 : 6 });
            enemies.splice(i, 1);
            continue;
          }
          const dx = px - e.x, dy = py - e.y, d = Math.hypot(dx, dy) || 1;
          e.x += (dx / d) * e.spd * dt; e.y += (dy / d) * e.spd * dt;
          if (d < e.r + 11) {
            hp -= (e.boss ? 28 : 16) * dt;
            if (hp <= 0) {
              over = true;
              if (elapsed > loadBest()) saveBest(elapsed);
              $('svGoStats').textContent = `Время: ${fmtTime(elapsed)} · Уровень: ${lvl} · Убийств: ${kills}`;
              $('svGameOverOverlay').classList.remove('hidden');
              updateHud(); return;
            }
          }
        }

        // XP Gems
        for (let i = gems.length - 1; i >= 0; i--) {
          const g = gems[i];
          const dx = px - g.x, dy = py - g.y, d = Math.hypot(dx, dy) || 1;
          if (d < magnet) { g.x += (dx / d) * 260 * dt; g.y += (dy / d) * 260 * dt; }
          if (d < 16) {
            xp += g.val;
            gems.splice(i, 1);
            if (xp >= xpNeed) {
              xp -= xpNeed; lvl++; xpNeed = Math.round(xpNeed * 1.35);
              openLevelUp();
            }
          }
        }

        for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
        updateHud();
      }

      function render() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#0e1420'; ctx.fillRect(0, 0, cssW, cssH);
        ctx.strokeStyle = 'rgba(148,163,184,0.08)'; ctx.lineWidth = 1;
        for (let x = 0; x < cssW; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cssH); ctx.stroke(); }
        for (let y = 0; y < cssH; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cssW, y); ctx.stroke(); }

        for (const g of gems) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.moveTo(g.x, g.y-5); ctx.lineTo(g.x+4, g.y); ctx.lineTo(g.x, g.y+5); ctx.lineTo(g.x-4, g.y); ctx.closePath(); ctx.fill();
        }
        for (const e of enemies) {
          ctx.fillStyle = e.color;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI*2); ctx.fill();
          if (e.boss) {
            ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x-16, e.y-e.r-7, 32, 4);
            ctx.fillStyle = '#22c55e'; ctx.fillRect(e.x-16, e.y-e.r-7, 32 * Math.max(0, e.hp/e.maxHp), 4);
          }
        }
        for (const b of bullets) { ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI*2); ctx.fill(); }
        for (const bm of beams) {
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        }
        for (let s = 0; s < saws; s++) {
          const sa = sawAngle + (s * Math.PI * 2) / saws;
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(px + Math.cos(sa)*44, py + Math.sin(sa)*44, 7, 0, Math.PI*2); ctx.fill();
        }
        // Player
        ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

        // Virtual joystick indicator
        if (joy.active) {
          ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 28, 0, Math.PI*2); ctx.stroke();
          ctx.fillStyle = 'rgba(96,165,250,0.45)';
          ctx.beginPath(); ctx.arc(joy.ox + joy.dx*20, joy.oy + joy.dy*20, 12, 0, Math.PI*2); ctx.fill();
        }
      }

      function loop(ts) {
        if (C.getCurrentView() !== '3d' || activeGame !== 'surv' || document.hidden) { raf = 0; return; }
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000; lastTs = ts;
        step(dt); render();
        raf = requestAnimationFrame(loop);
      }

      // Lock svCanvas against iOS Safari scroll/jitter
      cv.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
      cv.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
      cv.addEventListener('touchend', e => { e.stopPropagation(); }, { passive: false });

      // Separate circular virtual joystick (#svJoyBase / #svJoyKnob)
      const joyBase = document.getElementById('svJoyBase');
      const joyKnob = document.getElementById('svJoyKnob');
      const setKnob = (nx, ny) => {
        if (joyKnob) joyKnob.style.transform = `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`;
      };
      const updateJoyAt = (clientX, clientY) => {
        if (!joyBase) return;
        const r = joyBase.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const maxR = Math.max(20, r.width / 2 - 22);
        const dx = clientX - cx, dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const cl = dist > maxR ? maxR / dist : 1;
        const kx = dx * cl, ky = dy * cl;
        joy.active = true;
        joy.dx = kx / maxR;
        joy.dy = ky / maxR;
        setKnob(kx, ky);
      };
      const endJoy = () => { joy.active = false; joy.dx = 0; joy.dy = 0; setKnob(0, 0); };
      if (joyBase) {
        joyBase.addEventListener('pointerdown', e => {
          if (e.pointerType === 'touch') return;
          e.preventDefault(); e.stopPropagation();
          try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
          updateJoyAt(e.clientX, e.clientY);
        });
        joyBase.addEventListener('pointermove', e => {
          if (!joy.active || e.pointerType === 'touch') return;
          e.preventDefault(); e.stopPropagation();
          updateJoyAt(e.clientX, e.clientY);
        });
        joyBase.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') { e.stopPropagation(); endJoy(); } });
        joyBase.addEventListener('pointercancel', endJoy);
        joyBase.addEventListener('touchstart', e => {
          e.preventDefault(); e.stopPropagation();
          if (e.touches.length) updateJoyAt(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: false });
        joyBase.addEventListener('touchmove', e => {
          e.preventDefault(); e.stopPropagation();
          if (e.touches.length) updateJoyAt(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: false });
        joyBase.addEventListener('touchend', e => { e.preventDefault(); e.stopPropagation(); endJoy(); }, { passive: false });
        joyBase.addEventListener('touchcancel', e => { e.stopPropagation(); endJoy(); }, { passive: false });
      }
      window.addEventListener('keydown', e => { keys[e.code] = true; });
      window.addEventListener('keyup', e => { keys[e.code] = false; });

      if ($('svStartBtn')) $('svStartBtn').addEventListener('click', () => { resize(); reset(); playClick(); });
      if ($('svGoRestartBtn')) $('svGoRestartBtn').addEventListener('click', () => { resize(); reset(); playClick(); });
      if ($('svPauseBtn')) $('svPauseBtn').addEventListener('click', () => { paused = !paused; updateHud(); playClick(); });

      return {
        start() { resize(); if (!px) reset(); if (!raf) { lastTs = 0; raf = requestAnimationFrame(loop); } updateHud(); },
        stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } },
        resize
      };
    })();

    // -----------------------------------------------------------------------
    // 3. AIR HOCKEY VS BOT (First to 7)
    // -----------------------------------------------------------------------
    const hockeyGame = (() => {
      const cv = $('hkCanvas');
      if (!cv) return { start() {}, stop() {} };
      const ctx = cv.getContext('2d');
      const WINS_KEY = 'ph_hockey_wins_v31';
      let raf = 0, lastTs = 0, fpsAcc = 0, fpsFrames = 0, fpsShown = 60;
      let cssW = 330, cssH = 440, dpr = 1;
      let diff = 'medium', paused = false, over = false;
      let pScore = 0, bScore = 0;
      const puck = { x: 165, y: 220, vx: 0, vy: 0, r: 12, trail: [] };
      const player = { x: 165, y: 375, r: 22, vx: 0, vy: 0, drag: false };
      const bot = { x: 165, y: 65, r: 22 };
      let sparks = [];

      function loadWins() { try { return Number(localStorage.getItem(WINS_KEY) || '0') || 0; } catch (_) { return 0; } }
      function saveWins(v) { try { localStorage.setItem(WINS_KEY, String(v)); } catch (_) {} }

      function resize() {
        const r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        cssW = r.width; cssH = r.height;
        dpr = Math.min(3, window.devicePixelRatio || 1);
        cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
        resetPositions();
      }

      function resetPositions(dirY = 1) {
        puck.x = cssW / 2; puck.y = cssH / 2; puck.vx = (Math.random() - 0.5) * 90; puck.vy = dirY * 140; puck.trail = [];
        stuckTimer = 0;
        player.x = cssW / 2; player.y = cssH * 0.84; player.vx = 0; player.vy = 0;
        bot.x = cssW / 2; bot.y = cssH * 0.16;
      }

      function newMatch() {
        pScore = 0; bScore = 0; over = false; paused = false;
        $('hkOverOverlay').classList.add('hidden');
        resetPositions(1); updateHud();
      }

      function updateHud() {
        if ($('hkPlayerScore')) $('hkPlayerScore').textContent = pScore;
        if ($('hkBotScore')) $('hkBotScore').textContent = bScore;
        if ($('hkWins')) $('hkWins').textContent = loadWins();
        if ($('hkFps')) $('hkFps').textContent = fpsShown;
        if ($('hkPauseBtn')) $('hkPauseBtn').textContent = paused ? 'Пуск' : 'Пауза';
      }

      function bouncePad(pad, vx, vy) {
        const dx = puck.x - pad.x, dy = puck.y - pad.y;
        const d = Math.hypot(dx, dy) || 1;
        const minD = puck.r + pad.r;
        if (d < minD) {
          const nx = dx / d, ny = dy / d;
          puck.x = pad.x + nx * minD; puck.y = pad.y + ny * minD;
          const rel = Math.max(240, Math.hypot(puck.vx, puck.vy) * 1.05 + Math.hypot(vx, vy) * 0.55);
          puck.vx = Math.max(-520, Math.min(520, nx * rel + vx * 0.35));
          puck.vy = Math.max(-520, Math.min(520, ny * rel + vy * 0.35));
          for (let k = 0; k < 5; k++) sparks.push({ x: puck.x, y: puck.y, vx: (Math.random()-0.5)*140, vy: (Math.random()-0.5)*140, life: 0.25 });
        }
      }

      function step(dtRaw) {
        if (paused || over) return;
        const dt = Math.min(0.03, dtRaw);

        // Bot AI with smart corner/wall retreat
        const botSpd = diff === 'easy' ? 140 : (diff === 'hard' ? 320 : 225);
        const puckNearSideWall = (puck.x < 46 || puck.x > cssW - 46);
        const puckNearTopWall = (puck.y < 42);
        const puckInCornerZone = (puck.y < cssH * 0.48) && (puckNearSideWall || puckNearTopWall);
        const botDistToPuck = Math.hypot(puck.x - bot.x, puck.y - bot.y);
        let tx = puck.y < cssH * 0.55 ? puck.x : cssW / 2;
        let ty = puck.y < cssH * 0.42 ? Math.max(bot.r + 8, Math.min(cssH * 0.42, puck.y - 12)) : cssH * 0.14;
        if (puckInCornerZone && botDistToPuck < 76) {
          // Step half a stride back toward center/goal so bot doesn't pin puck to the wall
          tx = puck.x * 0.45 + (cssW / 2) * 0.55;
          ty = Math.min(cssH * 0.25, Math.max(bot.r + 22, puck.y + 30));
        }
        const bdx = tx - bot.x, bdy = ty - bot.y;
        const bd = Math.hypot(bdx, bdy) || 1;
        const bvx = (bdx / bd) * Math.min(bd / dt, botSpd);
        const bvy = (bdy / bd) * Math.min(bd / dt, botSpd);
        bot.x = Math.max(bot.r + 6, Math.min(cssW - bot.r - 6, bot.x + bvx * dt));
        bot.y = Math.max(bot.r + 6, Math.min(cssH * 0.46, bot.y + bvy * dt));

        // Puck move & friction + anti-corner/wall stuck escape
        puck.x += puck.vx * dt; puck.y += puck.vy * dt;
        puck.vx *= 0.996; puck.vy *= 0.996;
        const pSpd = Math.hypot(puck.vx, puck.vy);
        const nearWall = (puck.x < 34 || puck.x > cssW - 34 || puck.y < 38 || puck.y > cssH - 38);
        if (nearWall && pSpd < 95) {
          stuckTimer += dt;
          if (stuckTimer >= 0.42) {
            const toCx = (cssW / 2) - puck.x;
            const toCy = (cssH / 2) - puck.y;
            const dC = Math.hypot(toCx, toCy) || 1;
            const kick = 215;
            puck.vx = (toCx / dC) * kick + (Math.random() - 0.5) * 40;
            puck.vy = (toCy / dC) * kick + (Math.random() - 0.5) * 40;
            stuckTimer = 0;
          }
        } else {
          stuckTimer = Math.max(0, stuckTimer - dt * 2);
        }
        puck.trail.push({ x: puck.x, y: puck.y });
        if (puck.trail.length > 8) puck.trail.shift();

        // Walls & goals
        const goalW = cssW * 0.36;
        const gx0 = (cssW - goalW) / 2, gx1 = (cssW + goalW) / 2;
        if (puck.x - puck.r < 6) { puck.x = 6 + puck.r; puck.vx = Math.abs(puck.vx); }
        if (puck.x + puck.r > cssW - 6) { puck.x = cssW - 6 - puck.r; puck.vx = -Math.abs(puck.vx); }

        if (puck.y - puck.r < 6) {
          if (puck.x > gx0 && puck.x < gx1) {
            pScore++; updateHud();
            if (pScore >= 7) {
              over = true; saveWins(loadWins() + 1); updateHud();
              $('hkOvTitle').textContent = 'Победа';
              $('hkOvSub').textContent = `Счёт ${pScore} : ${bScore}`;
              $('hkOverOverlay').classList.remove('hidden'); return;
            }
            resetPositions(1);
          } else { puck.y = 6 + puck.r; puck.vy = Math.abs(puck.vy); }
        }
        if (puck.y + puck.r > cssH - 6) {
          if (puck.x > gx0 && puck.x < gx1) {
            bScore++; updateHud();
            if (bScore >= 7) {
              over = true;
              $('hkOvTitle').textContent = 'Поражение';
              $('hkOvSub').textContent = `Счёт ${pScore} : ${bScore}`;
              $('hkOverOverlay').classList.remove('hidden'); return;
            }
            resetPositions(-1);
          } else { puck.y = cssH - 6 - puck.r; puck.vy = -Math.abs(puck.vy); }
        }

        bouncePad(player, player.vx, player.vy);
        bouncePad(bot, bvx, bvy);
        player.vx *= 0.8; player.vy *= 0.8;
        for (let i = sparks.length - 1; i >= 0; i--) {
          sparks[i].life -= dt; sparks[i].x += sparks[i].vx * dt; sparks[i].y += sparks[i].vy * dt;
          if (sparks[i].life <= 0) sparks.splice(i, 1);
        }
      }

      function render() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#0d1624'; ctx.fillRect(0, 0, cssW, cssH);
        // Table markings
        ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, cssW - 8, cssH - 8);
        ctx.beginPath(); ctx.moveTo(4, cssH/2); ctx.lineTo(cssW-4, cssH/2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cssW/2, cssH/2, Math.min(cssW, cssH)*0.14, 0, Math.PI*2); ctx.stroke();
        // Goals
        const goalW = cssW * 0.36;
        ctx.fillStyle = 'rgba(239,68,68,0.35)'; ctx.fillRect((cssW-goalW)/2, 2, goalW, 8);
        ctx.fillStyle = 'rgba(59,130,246,0.35)'; ctx.fillRect((cssW-goalW)/2, cssH-10, goalW, 8);
        // Puck trail
        puck.trail.forEach((pt, idx) => {
          ctx.fillStyle = `rgba(250,204,21,${(idx/puck.trail.length)*0.25})`;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, puck.r * 0.85, 0, Math.PI*2); ctx.fill();
        });
        // Puck
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
        // Paddles
        ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(bot.x, bot.y, bot.r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 3; ctx.stroke();
        // Sparks
        for (const s of sparks) { ctx.fillStyle = '#fde047'; ctx.fillRect(s.x-2, s.y-2, 4, 4); }
      }

      function loop(ts) {
        if (C.getCurrentView() !== '3d' || activeGame !== 'hockey' || document.hidden) { raf = 0; return; }
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000; lastTs = ts;
        fpsAcc += dt; fpsFrames++;
        if (fpsAcc >= 0.45) { fpsShown = Math.round(fpsFrames / fpsAcc); fpsAcc = 0; fpsFrames = 0; updateHud(); }
        step(dt); render();
        raf = requestAnimationFrame(loop);
      }

      const movePlayer = e => {
        const r = cv.getBoundingClientRect();
        const nx = Math.max(player.r + 6, Math.min(cssW - player.r - 6, e.clientX - r.left));
        const ny = Math.max(cssH * 0.52, Math.min(cssH - player.r - 6, e.clientY - r.top));
        player.vx = (nx - player.x) * 35; player.vy = (ny - player.y) * 35;
        player.x = nx; player.y = ny;
      };
      cv.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch') return;
        e.preventDefault(); e.stopPropagation();
        player.drag = true; movePlayer(e);
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cv.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || !player.drag) return;
        e.preventDefault(); e.stopPropagation();
        movePlayer(e);
      });
      cv.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') { e.stopPropagation(); player.drag = false; } });
      cv.addEventListener('pointercancel', () => { player.drag = false; });
      cv.addEventListener('touchstart', e => {
        e.preventDefault(); e.stopPropagation();
        if (e.touches.length) { player.drag = true; movePlayer({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY }); }
      }, { passive: false });
      cv.addEventListener('touchmove', e => {
        e.preventDefault(); e.stopPropagation();
        if (player.drag && e.touches.length) movePlayer({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
      }, { passive: false });
      cv.addEventListener('touchend', e => { e.stopPropagation(); player.drag = false; }, { passive: false });
      cv.addEventListener('touchcancel', e => { e.stopPropagation(); player.drag = false; }, { passive: false });

      qsa('#hkDiffTabs .td-mode-btn').forEach(btn => btn.addEventListener('click', () => {
        diff = btn.dataset.hkDiff;
        qsa('#hkDiffTabs .td-mode-btn').forEach(b => b.classList.toggle('active', b === btn));
        newMatch(); playClick();
      }));
      if ($('hkNewBtn')) $('hkNewBtn').addEventListener('click', () => { newMatch(); playClick(); });
      if ($('hkOvRestartBtn')) $('hkOvRestartBtn').addEventListener('click', () => { newMatch(); playClick(); });
      if ($('hkPauseBtn')) $('hkPauseBtn').addEventListener('click', () => { paused = !paused; updateHud(); playClick(); });

      return {
        start() { resize(); if (!raf) { lastTs = 0; raf = requestAnimationFrame(loop); } updateHud(); },
        stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } },
        resize
      };
    })();

    // -----------------------------------------------------------------------
    // UNIFIED 4-GAME SWITCHER (guarantees only ONE rAF runs at a time!)
    // -----------------------------------------------------------------------
    function stopAll() {
      createGame.stop();
      survGame.stop();
      hockeyGame.stop();
    }

    function setActiveGame(name) {
      activeGame = name;
      stopAll();
      qsa('#ghTabs .gh-tab').forEach(b => b.classList.toggle('active', b.dataset.ghGame === name));
      if ($('ghPaneCreate')) $('ghPaneCreate').classList.toggle('hidden', name !== 'create');
      if ($('ghPaneSurv')) $('ghPaneSurv').classList.toggle('hidden', name !== 'surv');
      if ($('ghPaneHockey')) $('ghPaneHockey').classList.toggle('hidden', name !== 'hockey');
      if (C.getCurrentView() === '3d') {
        requestAnimationFrame(() => {
          if (name === 'create') createGame.start();
          else if (name === 'surv') survGame.start();
          else if (name === 'hockey') hockeyGame.start();
        });
      }
    }

    qsa('#ghTabs .gh-tab').forEach(btn => btn.addEventListener('click', () => {
      setActiveGame(btn.dataset.ghGame);
      playClick();
    }));

    window._v24On3dEnter = () => {
      if (activeGame === 'create') createGame.start();
      else if (activeGame === 'surv') survGame.start();
      else if (activeGame === 'hockey') hockeyGame.start();
    };
    window._v24On3dLeave = stopAll;
    window._v31SetGame = setActiveGame;

    window.addEventListener('resize', () => {
      if (C.getCurrentView() !== '3d') return;
      if (activeGame === 'create') createGame.resize();
      else if (activeGame === 'surv') survGame.resize();
      else if (activeGame === 'hockey') hockeyGame.resize();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAll();
      else if (C.getCurrentView() === '3d') window._v24On3dEnter();
    });
  })();



/* === v35 Create & TD Upgrades === */
/* === v35: НАДСТРОЙКИ «CREATE» (СТАНКИ + СОХРАНЕНИЕ) И «TD» (КАРТЫ, ВОЛНЫ, HIDDEN/LEAD/BOSS, CALL TO ARMS) === */
(function initV35GamesUpgrade() {
  // === 1. CREATE: Печь, Миксер, Паровой двигатель + localStorage ===
  const CR_SAVE_KEY = 'ph_cr_v35_save';
  const crHost = document.getElementById('v31-pane-create');
  if (crHost && !document.getElementById('crV35Strip')) {
    let crState = { furnace: 0, mixer: 0, steam: 0, ingots: 0, alloy: 0 };
    try {
      const s = JSON.parse(localStorage.getItem(CR_SAVE_KEY) || 'null');
      if (s && typeof s === 'object') crState = { ...crState, ...s };
    } catch (_) {}
    function saveCr() { try { localStorage.setItem(CR_SAVE_KEY, JSON.stringify(crState)); } catch (_) {} }

    const strip = document.createElement('div');
    strip.id = 'crV35Strip';
    strip.className = 'v35-strip';
    strip.innerHTML = `
      <div class="v35-strip-title">
        <span>Цех v35: станки и сохранение</span>
        <span class="small muted" id="crV35SuLbl">Бонус SU: +0</span>
      </div>
      <div class="ls-row">
        <button type="button" class="ls-btn ls-btn-sm" id="crAddFurnace">Печь (<span id="crCntFurnace">0</span>)</button>
        <button type="button" class="ls-btn ls-btn-sm" id="crAddMixer">Миксер (<span id="crCntMixer">0</span>)</button>
        <button type="button" class="ls-btn ls-btn-sm" id="crAddSteam">Паровой (<span id="crCntSteam">0</span>)</button>
        <button type="button" class="ls-btn ls-btn-sm" id="crRunBatchBtn">Плавка/Смесь</button>
        <button type="button" class="ls-btn ls-btn-sm ls-btn-danger" id="crResetSaveBtn">Сброс</button>
      </div>
      <div class="small muted" id="crV35Stock">Слитки: 0 · Латунный сплав: 0 · Автосохранение вкл.</div>
    `;
    crHost.appendChild(strip);

    function renderCr() {
      const bonusSu = crState.steam * 128;
      $('crCntFurnace').textContent = String(crState.furnace);
      $('crCntMixer').textContent = String(crState.mixer);
      $('crCntSteam').textContent = String(crState.steam);
      $('crV35SuLbl').textContent = `Бонус SU: +${bonusSu}`;
      $('crV35Stock').textContent = `Слитки: ${crState.ingots} · Латунный сплав: ${crState.alloy} · Автосохранение вкл.`;
    }
    $('crAddFurnace').addEventListener('click', () => { crState.furnace++; saveCr(); renderCr(); toast('Установлена Печь (плавит руду в слитки)'); });
    $('crAddMixer').addEventListener('click', () => { crState.mixer++; saveCr(); renderCr(); toast('Установлен Миксер (смешивает латунный сплав)'); });
    $('crAddSteam').addEventListener('click', () => { crState.steam++; saveCr(); renderCr(); toast('Запущен Паровой двигатель (+128 SU)'); });
    $('crRunBatchBtn').addEventListener('click', () => {
      if (crState.furnace > 0) crState.ingots += crState.furnace * 2;
      if (crState.mixer > 0 && crState.ingots > 0) { const take = Math.min(crState.ingots, crState.mixer); crState.alloy += take; }
      saveCr(); renderCr();
      toast('Цикл цеха выполнен и сохранён!');
    });
    $('crResetSaveBtn').addEventListener('click', () => {
      crState = { furnace: 0, mixer: 0, steam: 0, ingots: 0, alloy: 0 };
      saveCr(); renderCr();
      toast('Цех сброшен');
    });
    renderCr();
  }


})();



})();
