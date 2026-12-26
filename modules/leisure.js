(() => {
  'use strict';
  const C = window.__PH_CORE;
  if (!C || window.__PH_MOD_LEISURE) return;
  window.__PH_MOD_LEISURE = true;
  const { $, qsa, saveState, toast, playClick, unlock } = C;
  const state = C.getState();
  const db = window.__PH_LEISURE_DB || { tags: [], ideas: [], movies: [] };
  const LS_EVE_TAGS = db.tags || [];
  const LS_EVE_IDEAS = db.ideas || [];
  const LS_MOVIES_RAW = db.movies || [];
/* === v32: ЛОГИКА «ДОСУГ И ЛАБА» (внутри основного IIFE) === */
(function initLeisureV32() {
  if (!$('view-leisure')) return;

  let lsActiveTab = 'wheel';
  let lsIsVisible = false;

  const WHEEL_KEY = 'ph_ls_wheel_v32';
  const WHEEL_PRESETS = {
    watch: ['Интерстеллар', 'Джентльмены', 'Достать ножи', 'Игра в имитацию', 'Прибытие', 'Остров проклятых', 'Бегущий по лезвию 2049', 'Начало'],
    todo: ['Спроектировать деталь в CAD', 'Погулять с музыкой', 'Решить 2 задачи Python', 'Размяться 15 минут', 'Посмотреть 1 серию', 'Разобрать рабочий стол'],
    games: ['Create 2D-фабрика', 'Выживание', 'Хоккей против бота', 'Шахматы блиц', 'Квесты / инди'],
    place: ['Длинная прогулка в парке', 'До кофейни и обратно', 'Вечерняя пробежка', 'К друзьям в гости', 'В магазин за мелочами', 'На набережную']
  };
  const WHEEL_COLORS = ['#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#ea580c'];

  let wheelStore = { preset: 'watch', lists: JSON.parse(JSON.stringify(WHEEL_PRESETS)) };
  try {
    const raw = localStorage.getItem(WHEEL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.lists && typeof parsed.lists === 'object') {
        wheelStore = parsed;
      }
    }
  } catch (_) {}
  function saveWheelStore() {
    try { localStorage.setItem(WHEEL_KEY, JSON.stringify(wheelStore)); } catch (_) {}
  }

  let wheelAngle = 0;
  let wheelVel = 0;
  let wheelRaf = 0;
  let wheelWinnerIdx = -1;

  function getWheelItems() {
    if (!wheelStore.lists[wheelStore.preset]) wheelStore.lists[wheelStore.preset] = [];
    return wheelStore.lists[wheelStore.preset];
  }

  function resizeCanvasHiDpi(canvas, cssW, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = Math.max(10, Math.round(cssW));
    const h = Math.max(10, Math.round(cssH));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }

  function drawWheel() {
    const canvas = $('lsWheelCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const size = Math.min(rect.width || 300, rect.height || 300) || 300;
    const { ctx, w, h } = resizeCanvasHiDpi(canvas, size, size);
    const cx = w / 2, cy = h / 2, r = Math.min(cx, cy) - 14;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const items = getWheelItems();

    ctx.clearRect(0, 0, w, h);

    if (!items.length) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? '#e5e7eb' : '#1f2633';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isLight ? '#cbd5e1' : '#334155';
      ctx.stroke();
      ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Добавь варианты ниже', cx, cy);
      return;
    }

    const step = (Math.PI * 2) / items.length;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);
    for (let i = 0; i < items.length; i++) {
      const a0 = i * step;
      const a1 = a0 + step;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.lineWidth = (i === wheelWinnerIdx && wheelVel === 0) ? 3.5 : 1.5;
      ctx.strokeStyle = (i === wheelWinnerIdx && wheelVel === 0) ? '#facc15' : (isLight ? '#ffffff' : '#111317');
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + step / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      const fs = items.length > 12 ? 9.5 : items.length > 8 ? 10.5 : 11.5;
      ctx.font = `600 ${fs}px system-ui, -apple-system, sans-serif`;
      let label = items[i];
      if (label.length > 14) label = label.slice(0, 13) + '…';
      ctx.fillText(label, r - 12, 0);
      ctx.restore();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = isLight ? '#1f2937' : '#e2e8f0';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? '#ffffff' : '#131926';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isLight ? '#1f2937' : '#e2e8f0';
    ctx.stroke();

    // Pointer triangle at top (-PI/2)
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - r - 12);
    ctx.lineTo(cx + 10, cy - r - 12);
    ctx.lineTo(cx, cy - r + 8);
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#111827';
    ctx.stroke();
  }

  function renderWheelItems() {
    const items = getWheelItems();
    const box = $('lsWheelItems');
    const cnt = $('lsWheelCount');
    if (cnt) cnt.textContent = `Вариантов: ${items.length}`;
    if (!box) return;
    box.innerHTML = '';
    items.forEach((txt, idx) => {
      const pill = document.createElement('span');
      pill.className = 'ls-item-pill';
      const label = document.createElement('span');
      label.textContent = txt;
      const del = document.createElement('button');
      del.type = 'button';
      del.setAttribute('aria-label', 'Удалить');
      del.textContent = '×';
      del.addEventListener('click', () => {
        items.splice(idx, 1);
        wheelWinnerIdx = -1;
        saveWheelStore();
        renderWheelItems();
        drawWheel();
      });
      pill.appendChild(label);
      pill.appendChild(del);
      box.appendChild(pill);
    });
    qsa('#lsWheelPresets .ls-chip').forEach(b => b.classList.toggle('active', b.dataset.wheelPreset === wheelStore.preset));
  }

  function stopWheelLoop() {
    if (wheelRaf) {
      cancelAnimationFrame(wheelRaf);
      wheelRaf = 0;
    }
  }

  function wheelStep() {
    if (!lsIsVisible || lsActiveTab !== 'wheel') {
      wheelRaf = 0;
      return;
    }
    const items = getWheelItems();
    if (!items.length || wheelVel <= 0.002) {
      wheelVel = 0;
      wheelRaf = 0;
      if (items.length) {
        const step = (Math.PI * 2) / items.length;
        const norm = ((-Math.PI / 2 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        wheelWinnerIdx = Math.floor(norm / step) % items.length;
        const res = $('lsWheelResult');
        if (res) {
          res.textContent = `Выпало: ${items[wheelWinnerIdx]}`;
          res.classList.add('winner');
        }
      }
      drawWheel();
      return;
    }
    wheelAngle += wheelVel;
    wheelVel *= 0.985;
    drawWheel();
    wheelRaf = requestAnimationFrame(wheelStep);
  }

  function spinWheel() {
    const items = getWheelItems();
    if (!items.length) {
      toast('Сначала добавь хотя бы один вариант');
      return;
    }
    if (items.length === 1) {
      wheelWinnerIdx = 0;
      $('lsWheelResult').textContent = `Выпало: ${items[0]}`;
      $('lsWheelResult').classList.add('winner');
      drawWheel();
      return;
    }
    wheelWinnerIdx = -1;
    $('lsWheelResult').textContent = 'Крутится...';
    $('lsWheelResult').classList.remove('winner');
    wheelVel = 0.34 + Math.random() * 0.24;
    stopWheelLoop();
    wheelRaf = requestAnimationFrame(wheelStep);
    playClick();
  }

  function addItemToWheel(text, switchToWheel = false) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const items = getWheelItems();
    if (!items.includes(clean)) {
      items.push(clean);
      saveWheelStore();
      renderWheelItems();
      drawWheel();
    }
    toast(`Добавлено в Колесо: ${clean}`);
    if (switchToWheel) switchLeisureTab('wheel');
  }

  qsa('#lsWheelPresets .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      stopWheelLoop();
      wheelVel = 0;
      wheelWinnerIdx = -1;
      wheelStore.preset = btn.dataset.wheelPreset;
      saveWheelStore();
      $('lsWheelResult').textContent = 'Нажми «Крутить», чтобы выбрать вариант';
      $('lsWheelResult').classList.remove('winner');
      renderWheelItems();
      drawWheel();
    });
  });
  $('lsWheelSpinBtn').addEventListener('click', spinWheel);
  $('lsWheelClearBtn').addEventListener('click', () => {
    stopWheelLoop();
    wheelVel = 0;
    wheelWinnerIdx = -1;
    wheelStore.lists[wheelStore.preset] = [];
    saveWheelStore();
    $('lsWheelResult').textContent = 'Список очищен';
    $('lsWheelResult').classList.remove('winner');
    renderWheelItems();
    drawWheel();
  });
  $('lsWheelFromShelfBtn').addEventListener('click', () => {
    ensureShelfState();
    const plans = [];
    for (const [id, entry] of Object.entries(state.shelf.entries || {})) {
      if (entry && entry.status === 'plan') {
        const m = getAllMovies().find(x => x.id === id);
        if (m) plans.push(m.title);
      }
    }
    if (!plans.length) {
      toast('На Полке пока нет фильмов со статусом «В планах»');
      return;
    }
    wheelStore.preset = 'watch';
    wheelStore.lists.watch = plans.slice(0, 18);
    wheelWinnerIdx = -1;
    saveWheelStore();
    renderWheelItems();
    drawWheel();
    toast(`Загружено из «В планах»: ${wheelStore.lists.watch.length}`);
  });
  $('lsWheelAddForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('lsWheelAddInput');
    const val = inp.value.trim();
    if (!val) return;
    addItemToWheel(val, false);
    inp.value = '';
  });

  // === 2. ГЕНЕРАТОР ВЕЧЕРА ===
  const eveSelected = new Set();
  const tagMap = new Map(LS_EVE_TAGS.map(t => [t.id, t.label]));
  let eveOffset = 0;

  function renderEveTags() {
    const wrap = $('lsEveTags');
    if (!wrap) return;
    wrap.innerHTML = '';
    LS_EVE_TAGS.forEach(tag => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ls-chip' + (eveSelected.has(tag.id) ? ' active' : '');
      btn.textContent = tag.label;
      btn.addEventListener('click', () => {
        if (eveSelected.has(tag.id)) eveSelected.delete(tag.id);
        else eveSelected.add(tag.id);
        eveOffset = 0;
        renderEveTags();
        renderEveResults();
      });
      wrap.appendChild(btn);
    });
    const info = $('lsEveSelectedInfo');
    if (info) info.textContent = `Выбрано критериев: ${eveSelected.size} из ${LS_EVE_TAGS.length}`;
  }

  function getRankedEveIdeas() {
    const sel = Array.from(eveSelected);
    if (!sel.length) {
      return LS_EVE_IDEAS.map(idea => ({ idea, hits: 0 }));
    }
    return LS_EVE_IDEAS.map(idea => {
      let hits = 0;
      for (const s of sel) if (idea.tags.includes(s)) hits++;
      return { idea, hits };
    }).sort((a, b) => b.hits - a.hits);
  }

  function renderEveResults() {
    const box = $('lsEveResults');
    const stats = $('lsEveStats');
    if (!box) return;
    const ranked = getRankedEveIdeas();
    const selCount = eveSelected.size;
    const pageSize = 5;
    if (eveOffset >= ranked.length) eveOffset = 0;
    const slice = ranked.slice(eveOffset, eveOffset + pageSize);
    if (stats) {
      stats.textContent = selCount
        ? `База: ${LS_EVE_IDEAS.length} идей · лучшие совпадения (${eveOffset + 1}–${Math.min(eveOffset + pageSize, ranked.length)})`
        : `База: ${LS_EVE_IDEAS.length} идей · выбери критерии или жми «Ещё вариант»`;
    }
    box.innerHTML = '';
    slice.forEach(({ idea, hits }) => {
      const card = document.createElement('div');
      card.className = 'ls-eve-card';
      const head = document.createElement('div');
      head.className = 'ls-eve-card-head';
      const title = document.createElement('div');
      title.className = 'ls-eve-title';
      title.textContent = idea.title;
      head.appendChild(title);
      if (selCount > 0) {
        const badge = document.createElement('span');
        badge.className = 'ls-eve-match';
        badge.textContent = `${hits}/${selCount}`;
        head.appendChild(badge);
      }
      const desc = document.createElement('div');
      desc.className = 'ls-eve-desc';
      desc.textContent = idea.desc;
      const meta = document.createElement('div');
      meta.className = 'ls-eve-meta';
      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'ls-row';
      idea.tags.slice(0, 4).forEach(tid => {
        const t = document.createElement('span');
        t.className = 'ls-eve-tag-lbl';
        t.textContent = tagMap.get(tid) || tid;
        tagsWrap.appendChild(t);
      });
      const toWheel = document.createElement('button');
      toWheel.type = 'button';
      toWheel.className = 'ls-btn ls-btn-sm';
      toWheel.textContent = 'В Колесо';
      toWheel.addEventListener('click', () => {
        wheelStore.preset = 'todo';
        addItemToWheel(idea.title, false);
      });
      meta.appendChild(tagsWrap);
      meta.appendChild(toWheel);
      card.appendChild(head);
      card.appendChild(desc);
      card.appendChild(meta);
      box.appendChild(card);
    });
  }

  $('lsEveResetBtn').addEventListener('click', () => {
    eveSelected.clear();
    eveOffset = 0;
    renderEveTags();
    renderEveResults();
  });
  $('lsEveRandom3Btn').addEventListener('click', () => {
    eveSelected.clear();
    const pool = LS_EVE_TAGS.map(t => t.id);
    for (let i = 0; i < 3 && pool.length; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      eveSelected.add(pool.splice(idx, 1)[0]);
    }
    eveOffset = 0;
    renderEveTags();
    renderEveResults();
  });
  $('lsEveMoreBtn').addEventListener('click', () => {
    eveOffset = (eveOffset + 5) % LS_EVE_IDEAS.length;
    renderEveResults();
  });

  // === 3. ЛИЧНАЯ ПОЛКА ===
  const BASE_MOVIES = LS_MOVIES_RAW.map((arr, idx) => ({
    id: `m_${idx}`,
    title: arr[0],
    year: arr[1],
    genre: arr[2],
    vibe: arr[3],
    note: arr[4],
    custom: false
  }));

  function ensureShelfState() {
    if (!state.shelf || typeof state.shelf !== 'object') {
      state.shelf = { entries: {}, custom: [] };
    }
    if (!state.shelf.entries || typeof state.shelf.entries !== 'object') state.shelf.entries = {};
    if (!Array.isArray(state.shelf.custom)) state.shelf.custom = [];
  }

  function getAllMovies() {
    ensureShelfState();
    return [...state.shelf.custom, ...BASE_MOVIES];
  }

  let shelfMode = 'catalog';
  let shelfVibe = '';
  let shelfLimit = 30;
  let editingMovieId = null;
  let editingStatus = '';
  let editingRating = 0;

  const STATUS_LABEL = { plan: 'В планах', watching: 'Смотрю', done: 'Просмотрено' };

  function updateShelfStats() {
    ensureShelfState();
    const all = getAllMovies();
    let plan = 0, watching = 0, done = 0;
    for (const e of Object.values(state.shelf.entries)) {
      if (!e) continue;
      if (e.status === 'plan') plan++;
      else if (e.status === 'watching') watching++;
      else if (e.status === 'done') done++;
    }
    $('lsStatTotal').textContent = String(all.length);
    $('lsStatPlan').textContent = String(plan);
    $('lsStatWatch').textContent = String(watching);
    $('lsStatDone').textContent = String(done);
  }

  function getFilteredMovies() {
    ensureShelfState();
    const q = ($('lsShelfSearch').value || '').trim().toLowerCase();
    const genre = $('lsShelfGenre').value || '';
    const entries = state.shelf.entries;
    return getAllMovies().filter(m => {
      const e = entries[m.id];
      if (shelfMode !== 'catalog' && (!e || e.status !== shelfMode)) return false;
      if (genre && m.genre !== genre) return false;
      if (shelfVibe && m.vibe !== shelfVibe) return false;
      if (q) {
        const hay = `${m.title} ${m.year} ${m.genre} ${m.vibe} ${m.note} ${e && e.note ? e.note : ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const sEl = $('lsShelfSort');
      const mode = sEl ? sEl.value : 'default';
      if (mode === 'rating') {
        const ra = (entries[a.id] && Number(entries[a.id].rating)) || 0;
        const rb = (entries[b.id] && Number(entries[b.id].rating)) || 0;
        if (rb !== ra) return rb - ra;
      } else if (mode === 'year') {
        const ya = parseInt(a.year, 10) || 0;
        const yb = parseInt(b.year, 10) || 0;
        if (yb !== ya) return yb - ya;
      }
      return 0;
    });
  }

  if ($('lsShelfSort')) {
    $('lsShelfSort').addEventListener('change', () => { shelfLimit = 30; renderShelf(); });
  }

  function renderShelf() {
    updateShelfStats();
    const list = $('lsShelfList');
    const found = $('lsShelfFound');
    const moreBtn = $('lsShelfLoadMore');
    if (!list) return;
    const filtered = getFilteredMovies();
    found.textContent = `Найдено: ${filtered.length} (показано ${Math.min(filtered.length, shelfLimit)})`;
    list.innerHTML = '';

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'small muted';
      empty.style.padding = '12px 0';
      empty.textContent = shelfMode === 'catalog'
        ? 'Ничего не нашлось — попробуй сбросить фильтр или поиск.'
        : 'В этом списке пока пусто. Открой «Каталог» и отметь фильмы.';
      list.appendChild(empty);
      moreBtn.classList.add('hidden');
      return;
    }

    const entries = state.shelf.entries;
    filtered.slice(0, shelfLimit).forEach(m => {
      const e = entries[m.id] || {};
      const card = document.createElement('div');
      card.className = 'ls-movie-card';

      const top = document.createElement('div');
      top.className = 'ls-movie-top';
      const title = document.createElement('div');
      title.className = 'ls-movie-title';
      title.textContent = m.title;
      const year = document.createElement('span');
      year.className = 'ls-movie-year';
      year.textContent = String(m.year || '');
      top.appendChild(title);
      top.appendChild(year);

      const badges = document.createElement('div');
      badges.className = 'ls-movie-badges';
      const bGenre = document.createElement('span');
      bGenre.className = 'ls-badge';
      bGenre.textContent = m.genre;
      badges.appendChild(bGenre);
      const bVibe = document.createElement('span');
      bVibe.className = 'ls-badge' + (m.vibe === 'Для души' ? ' soul' : '');
      bVibe.textContent = m.vibe === 'Для души' ? 'Для души (под тебя)' : m.vibe;
      badges.appendChild(bVibe);
      if (e.status && STATUS_LABEL[e.status]) {
        const bSt = document.createElement('span');
        bSt.className = `ls-badge status-${e.status}`;
        bSt.textContent = STATUS_LABEL[e.status];
        badges.appendChild(bSt);
      }
      if (e.rating) {
        const bRt = document.createElement('span');
        bRt.className = 'ls-badge';
        bRt.textContent = `Оценка: ${e.rating}/10`;
        badges.appendChild(bRt);
      }

      const note = document.createElement('div');
      note.className = 'ls-movie-note';
      note.textContent = m.note;

      card.appendChild(top);
      card.appendChild(badges);
      card.appendChild(note);

      if (e.note) {
        const uNote = document.createElement('div');
        uNote.className = 'ls-movie-user-note';
        uNote.textContent = e.note;
        card.appendChild(uNote);
      }

      const actions = document.createElement('div');
      actions.className = 'ls-movie-actions';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'ls-btn ls-btn-sm' + (e.status ? '' : ' ls-btn-primary');
      editBtn.textContent = e.status ? 'Изменить' : 'На полку';
      editBtn.addEventListener('click', () => openShelfModal(m));

      const wheelBtn = document.createElement('button');
      wheelBtn.type = 'button';
      wheelBtn.className = 'ls-btn ls-btn-sm';
      wheelBtn.textContent = 'В Колесо';
      wheelBtn.addEventListener('click', () => {
        wheelStore.preset = 'watch';
        addItemToWheel(m.title, false);
      });

      actions.appendChild(editBtn);
      actions.appendChild(wheelBtn);
      card.appendChild(actions);
      list.appendChild(card);
    });

    if (filtered.length > shelfLimit) {
      moreBtn.classList.remove('hidden');
      moreBtn.textContent = `Показать ещё ${Math.min(30, filtered.length - shelfLimit)}`;
    } else {
      moreBtn.classList.add('hidden');
    }
  }

  function renderModalRatings() {
    const wrap = $('lsModalRatings');
    wrap.innerHTML = '';
    for (let r = 1; r <= 10; r++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ls-rate-btn' + (editingRating === r ? ' active' : '');
      b.textContent = String(r);
      b.addEventListener('click', () => {
        editingRating = editingRating === r ? 0 : r;
        renderModalRatings();
      });
      wrap.appendChild(b);
    }
  }

  function renderModalStatuses() {
    qsa('#lsModalStatuses .ls-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.st === editingStatus);
    });
  }

  function openShelfModal(movie) {
    ensureShelfState();
    const e = state.shelf.entries[movie.id] || {};
    editingMovieId = movie.id;
    editingStatus = e.status || 'plan';
    editingRating = Number(e.rating) || 0;
    $('lsModalTitle').textContent = movie.title;
    $('lsModalMeta').textContent = `${movie.year} · ${movie.genre} · ${movie.vibe}`;
    $('lsModalNote').value = e.note || '';
    $('lsModalDeleteCustom').classList.toggle('hidden', !movie.custom);
    renderModalStatuses();
    renderModalRatings();
    $('lsShelfModal').classList.remove('hidden');
  }

  qsa('#lsModalStatuses .ls-chip').forEach(b => {
    b.addEventListener('click', () => {
      editingStatus = b.dataset.st;
      renderModalStatuses();
    });
  });
  $('lsModalClose').addEventListener('click', () => $('lsShelfModal').classList.add('hidden'));
  $('lsShelfModal').addEventListener('click', e => { if (e.target.id === 'lsShelfModal') $('lsShelfModal').classList.add('hidden'); });
  $('lsModalSave').addEventListener('click', () => {
    if (!editingMovieId) return;
    ensureShelfState();
    const note = $('lsModalNote').value.trim();
    if (!editingStatus && !editingRating && !note) {
      delete state.shelf.entries[editingMovieId];
    } else {
      state.shelf.entries[editingMovieId] = {
        status: editingStatus || 'plan',
        rating: editingRating,
        note,
        updatedAt: Date.now()
      };
      if (editingRating > 0 && note.length >= 3) {
        if (typeof unlock === 'function') unlock('shelf_critic');
      }
    }
    saveState();
    $('lsShelfModal').classList.add('hidden');
    renderShelf();
    toast('Сохранено на полке');
  });
  $('lsModalDeleteCustom').addEventListener('click', () => {
    if (!editingMovieId) return;
    ensureShelfState();
    state.shelf.custom = state.shelf.custom.filter(m => m.id !== editingMovieId);
    delete state.shelf.entries[editingMovieId];
    saveState();
    $('lsShelfModal').classList.add('hidden');
    renderShelf();
    toast('Удалено с полки');
  });

  $('lsShelfAddBtn').addEventListener('click', () => {
    $('lsCustName').value = '';
    $('lsCustNote').value = '';
    $('lsCustomModal').classList.remove('hidden');
  });
  $('lsCustomClose').addEventListener('click', () => $('lsCustomModal').classList.add('hidden'));
  $('lsCustomModal').addEventListener('click', e => { if (e.target.id === 'lsCustomModal') $('lsCustomModal').classList.add('hidden'); });
  $('lsCustSave').addEventListener('click', () => {
    const title = $('lsCustName').value.trim();
    if (!title) { toast('Введи название'); return; }
    ensureShelfState();
    const id = 'cust_' + Date.now();
    const year = Number($('lsCustYear').value) || 2024;
    const genre = $('lsCustGenre').value;
    const vibe = $('lsCustVibe').value;
    const note = $('lsCustNote').value.trim() || 'Добавлено вручную';
    state.shelf.custom.unshift({ id, title, year, genre, vibe, note, custom: true });
    state.shelf.entries[id] = { status: 'plan', rating: 0, note: '', updatedAt: Date.now() };
    saveState();
    $('lsCustomModal').classList.add('hidden');
    renderShelf();
    toast('Фильм добавлен на полку');
  });

  qsa('#lsShelfModeTabs .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      shelfMode = btn.dataset.shelfMode;
      shelfLimit = 30;
      qsa('#lsShelfModeTabs .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
      renderShelf();
    });
  });
  const quickAnime = $('lsQuickAnimeBtn');
  if (quickAnime) {
    quickAnime.addEventListener('click', () => {
      const sel = $('lsShelfGenre');
      const isActive = sel.value === 'Аниме';
      sel.value = isActive ? '' : 'Аниме';
      quickAnime.classList.toggle('active', !isActive);
      shelfLimit = 30;
      renderShelf();
    });
  }
  qsa('#lsShelfVibes .ls-chip[data-vibe]').forEach(btn => {
    btn.addEventListener('click', () => {
      shelfVibe = btn.dataset.vibe;
      shelfLimit = 30;
      qsa('#lsShelfVibes .ls-chip[data-vibe]').forEach(b => b.classList.toggle('active', b === btn));
      renderShelf();
    });
  });
  $('lsShelfGenre').addEventListener('change', () => { if ($('lsQuickAnimeBtn')) $('lsQuickAnimeBtn').classList.toggle('active', $('lsShelfGenre').value === 'Аниме'); shelfLimit = 30; renderShelf(); });
  $('lsShelfSearch').addEventListener('input', () => { shelfLimit = 30; renderShelf(); });
  $('lsShelfLoadMore').addEventListener('click', () => { shelfLimit += 30; renderShelf(); });

  // === 4. ЛАБОРАТОРИЯ АЛГОРИТМОВ ===
  let algoMode = 'sort';
  let sortAlgo = 'quick';
  let pathAlgo = 'astar';
  let arrSize = 28;
  let algoRunning = false;
  let algoRaf = 0;
  let lastTick = 0;

  // Sorting state
  let sortArr = [];
  let sortOps = [];
  let sortOpIdx = 0;
  let sortHighlightA = -1, sortHighlightB = -1, sortSorted = new Set();
  let sortCompares = 0, sortSwaps = 0;

  // Pathfinding state
  const GRID_COLS = 18, GRID_ROWS = 12;
  let gridWalls = new Set();
  let pStart = [1, 5], pEnd = [16, 6];
  let pathBrush = 'wall';
  let isDrawingWall = false;
  let drawWallAdd = true;
  let pathSteps = [];
  let pathStepIdx = 0;
  let pathVisited = new Set();
  let pathRoute = [];

  function genSortArray() {
    sortArr = [];
    for (let i = 0; i < arrSize; i++) sortArr.push(8 + Math.floor(Math.random() * 90));
    sortOps = [];
    sortOpIdx = 0;
    sortHighlightA = -1;
    sortHighlightB = -1;
    sortSorted = new Set();
    sortCompares = 0;
    sortSwaps = 0;
    updateAlgoMetrics();
  }

  function recordSortOps() {
    const a = sortArr.slice();
    const ops = [];
    if (sortAlgo === 'bubble') {
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < a.length - 1 - i; j++) {
          ops.push({ t: 'c', i: j, j: j + 1 });
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            ops.push({ t: 's', i: j, j: j + 1, va: a[j], vb: a[j + 1] });
          }
        }
        ops.push({ t: 'd', i: a.length - 1 - i });
      }
    } else if (sortAlgo === 'insertion') {
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          ops.push({ t: 'c', i: j - 1, j });
          if (a[j - 1] > a[j]) {
            [a[j - 1], a[j]] = [a[j], a[j - 1]];
            ops.push({ t: 's', i: j - 1, j, va: a[j - 1], vb: a[j] });
            j--;
          } else break;
        }
      }
      for (let k = 0; k < a.length; k++) ops.push({ t: 'd', i: k });
    } else if (sortAlgo === 'merge') {
      function ms(l, r) {
        if (l >= r) return;
        const m = (l + r) >> 1;
        ms(l, m);
        ms(m + 1, r);
        const left = a.slice(l, m + 1);
        const right = a.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        while (i < left.length && j < right.length) {
          ops.push({ t: 'c', i: l + i, j: m + 1 + j });
          if (left[i] <= right[j]) { a[k] = left[i++]; }
          else { a[k] = right[j++]; }
          ops.push({ t: 'w', i: k, v: a[k] });
          k++;
        }
        while (i < left.length) { a[k] = left[i++]; ops.push({ t: 'w', i: k, v: a[k] }); k++; }
        while (j < right.length) { a[k] = right[j++]; ops.push({ t: 'w', i: k, v: a[k] }); k++; }
      }
      ms(0, a.length - 1);
      for (let k = 0; k < a.length; k++) ops.push({ t: 'd', i: k });
    } else {
      function qs(l, r) {
        if (l >= r) { if (l >= 0 && l < a.length) ops.push({ t: 'd', i: l }); return; }
        const pivot = a[r];
        let p = l;
        for (let i = l; i < r; i++) {
          ops.push({ t: 'c', i, j: r });
          if (a[i] < pivot) {
            [a[i], a[p]] = [a[p], a[i]];
            ops.push({ t: 's', i, j: p, va: a[i], vb: a[p] });
            p++;
          }
        }
        [a[p], a[r]] = [a[r], a[p]];
        ops.push({ t: 's', i: p, j: r, va: a[p], vb: a[r] });
        ops.push({ t: 'd', i: p });
        qs(l, p - 1);
        qs(p + 1, r);
      }
      qs(0, a.length - 1);
    }
    return ops;
  }

  function keyOf(x, y) { return `${x},${y}`; }

  function buildSampleMaze() {
    gridWalls.clear();
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if ((x === pStart[0] && y === pStart[1]) || (x === pEnd[0] && y === pEnd[1])) continue;
        if (Math.random() < 0.25) gridWalls.add(keyOf(x, y));
      }
    }
    resetPathViz();
  }

  function resetPathViz() {
    pathSteps = [];
    pathStepIdx = 0;
    pathVisited = new Set();
    pathRoute = [];
    updateAlgoMetrics();
  }

  function computePathSteps() {
    const startK = keyOf(pStart[0], pStart[1]);
    const endK = keyOf(pEnd[0], pEnd[1]);
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    const open = [{ x: pStart[0], y: pStart[1], g: 0, f: 0 }];
    const came = new Map();
    const gScore = new Map([[startK, 0]]);
    const closed = new Set();
    const visitOrder = [];

    function h(x, y) { return Math.abs(x - pEnd[0]) + Math.abs(y - pEnd[1]); }

    while (open.length) {
      let cur;
      if (pathAlgo === 'bfs') {
        cur = open.shift();
      } else {
        let bestIdx = 0;
        for (let i = 1; i < open.length; i++) if (open[i].f < open[bestIdx].f) bestIdx = i;
        cur = open.splice(bestIdx, 1)[0];
      }
      const ck = keyOf(cur.x, cur.y);
      if (closed.has(ck)) continue;
      closed.add(ck);
      visitOrder.push(ck);
      if (ck === endK) break;
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= GRID_COLS || ny >= GRID_ROWS) continue;
        const nk = keyOf(nx, ny);
        if (gridWalls.has(nk) || closed.has(nk)) continue;
        const ng = cur.g + 1;
        if (!gScore.has(nk) || ng < gScore.get(nk)) {
          gScore.set(nk, ng);
          came.set(nk, ck);
          const f = pathAlgo === 'astar' ? ng + h(nx, ny) : ng;
          open.push({ x: nx, y: ny, g: ng, f });
        }
      }
    }

    const route = [];
    if (came.has(endK) || startK === endK) {
      let cur = endK;
      while (cur) {
        route.push(cur);
        if (cur === startK) break;
        cur = came.get(cur);
      }
      route.reverse();
    }
    return { visitOrder, route };
  }

  function updateAlgoMetrics() {
    if (algoMode === 'sort') {
      $('lsMetricALbl').textContent = 'Сравнений';
      $('lsMetricBLbl').textContent = 'Перестановок';
      $('lsMetricA').textContent = String(sortCompares);
      $('lsMetricB').textContent = String(sortSwaps);
      $('lsMetricC').textContent = algoRunning ? 'Идёт' : (sortOpIdx && sortOpIdx >= sortOps.length ? 'Готово' : 'Пауза');
      $('lsAlgoStartBtn').textContent = algoRunning ? 'Пауза' : 'Старт';
    } else {
      $('lsMetricALbl').textContent = 'Посещено';
      $('lsMetricBLbl').textContent = 'Длина пути';
      $('lsMetricA').textContent = String(pathVisited.size);
      $('lsMetricB').textContent = String(pathRoute.length ? pathRoute.length - 1 : 0);
      const done = pathSteps.length && pathStepIdx >= pathSteps.length;
      $('lsMetricC').textContent = algoRunning ? 'Идёт' : (done ? (pathRoute.length ? 'Найден' : 'Нет пути') : 'Готово');
      $('lsAlgoStartBtn').textContent = algoRunning ? 'Пауза' : 'Найти путь';
    }
  }

  function drawAlgoCanvas() {
    const canvas = $('lsAlgoCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cw = rect.width || 340;
    const ch = rect.height || 270;
    const { ctx, w, h } = resizeCanvasHiDpi(canvas, cw, ch);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, w, h);

    if (algoMode === 'sort') {
      const pad = 12;
      const barW = (w - pad * 2) / sortArr.length;
      const maxH = h - pad * 2 - 6;
      for (let i = 0; i < sortArr.length; i++) {
        const bh = Math.max(4, (sortArr[i] / 100) * maxH);
        const x = pad + i * barW;
        const y = h - pad - bh;
        let color = isLight ? '#3b82f6' : '#60a5fa';
        if (sortSorted.has(i)) color = '#22c55e';
        if (i === sortHighlightA || i === sortHighlightB) color = '#f59e0b';
        ctx.fillStyle = color;
        ctx.fillRect(x + 1, y, Math.max(2, barW - 2), bh);
      }
      return;
    }

    // Pathfinding grid
    const cellW = w / GRID_COLS;
    const cellH = h / GRID_ROWS;
    const routeSet = new Set(pathRoute);
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const k = keyOf(x, y);
        let fill = isLight ? '#f8fafc' : '#151b26';
        if (gridWalls.has(k)) fill = isLight ? '#334155' : '#475569';
        else if (routeSet.has(k)) fill = '#facc15';
        else if (pathVisited.has(k)) fill = isLight ? '#93c5fd' : '#1d4ed8';
        if (x === pStart[0] && y === pStart[1]) fill = '#22c55e';
        if (x === pEnd[0] && y === pEnd[1]) fill = '#ef4444';
        ctx.fillStyle = fill;
        ctx.fillRect(x * cellW + 0.5, y * cellH + 0.5, cellW - 1, cellH - 1);
      }
    }
    ctx.strokeStyle = isLight ? '#cbd5e1' : '#263042';
    ctx.lineWidth = 0.7;
    for (let x = 0; x <= GRID_COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * cellW, 0); ctx.lineTo(x * cellW, h); ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * cellH); ctx.lineTo(w, y * cellH); ctx.stroke();
    }
  }

  function stopAlgoLoop() {
    algoRunning = false;
    if (algoRaf) { cancelAnimationFrame(algoRaf); algoRaf = 0; }
    updateAlgoMetrics();
  }

  function algoLoop(ts) {
    if (!algoRunning || !lsIsVisible || lsActiveTab !== 'algo') {
      algoRaf = 0;
      return;
    }
    const speed = Number($('lsAlgoSpeed').value) || 6;
    const delay = algoMode === 'sort' ? Math.max(8, 130 - speed * 12) : 18;
    if (ts - lastTick >= delay) {
      lastTick = ts;
      if (algoMode === 'sort') {
        const stepsPerTick = speed >= 8 ? 3 : speed >= 5 ? 2 : 1;
        for (let s = 0; s < stepsPerTick; s++) {
          if (sortOpIdx >= sortOps.length) {
            sortHighlightA = -1; sortHighlightB = -1;
            stopAlgoLoop();
            drawAlgoCanvas();
            return;
          }
          const op = sortOps[sortOpIdx++];
          if (op.t === 'c') {
            sortHighlightA = op.i; sortHighlightB = op.j;
            sortCompares++;
          } else if (op.t === 's') {
            sortArr[op.i] = op.va; sortArr[op.j] = op.vb;
            sortHighlightA = op.i; sortHighlightB = op.j;
            sortSwaps++;
          } else if (op.t === 'w') {
            sortArr[op.i] = op.v;
            sortHighlightA = op.i; sortHighlightB = -1;
            sortSwaps++;
          } else if (op.t === 'd') {
            sortSorted.add(op.i);
          }
        }
        updateAlgoMetrics();
        drawAlgoCanvas();
      } else {
        const batch = 3;
        for (let s = 0; s < batch; s++) {
          if (pathStepIdx >= pathSteps.length) {
            pathRoute = pathRouteResult;
            stopAlgoLoop();
            drawAlgoCanvas();
            return;
          }
          pathVisited.add(pathSteps[pathStepIdx++]);
        }
        updateAlgoMetrics();
        drawAlgoCanvas();
      }
    }
    algoRaf = requestAnimationFrame(algoLoop);
  }

  let pathRouteResult = [];

  $('lsAlgoStartBtn').addEventListener('click', () => {
    if (algoRunning) { stopAlgoLoop(); return; }
    if (algoMode === 'sort') {
      if (!sortOps.length || sortOpIdx >= sortOps.length) {
        if (sortOpIdx >= sortOps.length && sortOps.length) genSortArray();
        sortOps = recordSortOps();
        sortOpIdx = 0;
        sortCompares = 0;
        sortSwaps = 0;
        sortSorted = new Set();
      }
    } else {
      resetPathViz();
      const res = computePathSteps();
      pathSteps = res.visitOrder;
      pathRouteResult = res.route;
      pathStepIdx = 0;
    }
    algoRunning = true;
    lastTick = 0;
    updateAlgoMetrics();
    algoRaf = requestAnimationFrame(algoLoop);
  });
  $('lsAlgoResetBtn').addEventListener('click', () => {
    stopAlgoLoop();
    if (algoMode === 'sort') genSortArray();
    else resetPathViz();
    drawAlgoCanvas();
  });

  qsa('#lsAlgoModeTabs .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAlgoLoop();
      algoMode = btn.dataset.algoMode;
      qsa('#lsAlgoModeTabs .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
      $('lsAlgoSortControls').classList.toggle('hidden', algoMode !== 'sort');
      $('lsAlgoPathControls').classList.toggle('hidden', algoMode !== 'path');
      updateAlgoMetrics();
      drawAlgoCanvas();
    });
  });
  qsa('#lsSortPick .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAlgoLoop();
      sortAlgo = btn.dataset.sort;
      qsa('#lsSortPick .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
      genSortArray();
      drawAlgoCanvas();
    });
  });
  qsa('[data-arr-size]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAlgoLoop();
      arrSize = Number(btn.dataset.arrSize) || 28;
      qsa('[data-arr-size]').forEach(b => b.classList.toggle('active', b === btn));
      genSortArray();
      drawAlgoCanvas();
    });
  });
  qsa('#lsPathPick .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAlgoLoop();
      pathAlgo = btn.dataset.path;
      qsa('#lsPathPick .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
      resetPathViz();
      drawAlgoCanvas();
    });
  });
  qsa('#lsBrushPick .ls-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      pathBrush = btn.dataset.brush;
      qsa('#lsBrushPick .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
    });
  });
  $('lsPathMazeBtn').addEventListener('click', () => { stopAlgoLoop(); buildSampleMaze(); drawAlgoCanvas(); });
  $('lsPathClearBtn').addEventListener('click', () => { stopAlgoLoop(); gridWalls.clear(); resetPathViz(); drawAlgoCanvas(); });

  // Pointer drawing on pathfinding canvas
  function cellFromPointer(e) {
    const canvas = $('lsAlgoCanvas');
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * GRID_COLS);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * GRID_ROWS);
    if (x < 0 || y < 0 || x >= GRID_COLS || y >= GRID_ROWS) return null;
    return [x, y];
  }
  function applyBrush(cell, isFirst) {
    if (!cell || algoMode !== 'path') return;
    const [x, y] = cell;
    const k = keyOf(x, y);
    if (pathBrush === 'start') {
      if (!(x === pEnd[0] && y === pEnd[1])) { pStart = [x, y]; gridWalls.delete(k); }
    } else if (pathBrush === 'end') {
      if (!(x === pStart[0] && y === pStart[1])) { pEnd = [x, y]; gridWalls.delete(k); }
    } else {
      if ((x === pStart[0] && y === pStart[1]) || (x === pEnd[0] && y === pEnd[1])) return;
      if (isFirst) drawWallAdd = !gridWalls.has(k);
      if (drawWallAdd) gridWalls.add(k); else gridWalls.delete(k);
    }
    resetPathViz();
    drawAlgoCanvas();
  }
  const algoCanvasEl = $('lsAlgoCanvas');
  algoCanvasEl.addEventListener('pointerdown', e => {
    if (algoMode !== 'path') return;
    stopAlgoLoop();
    isDrawingWall = true;
    applyBrush(cellFromPointer(e), true);
  });
  algoCanvasEl.addEventListener('pointermove', e => {
    if (!isDrawingWall || algoMode !== 'path') return;
    applyBrush(cellFromPointer(e), false);
  });
  window.addEventListener('pointerup', () => { isDrawingWall = false; });

  // === ПЕРЕКЛЮЧЕНИЕ ПОДВКЛАДОК И ВИДИМОСТИ ===
  function switchLeisureTab(tab) {
    lsActiveTab = tab;
    qsa('#lsTabs .ls-tab').forEach(b => b.classList.toggle('active', b.dataset.lsTab === tab));
    qsa('#view-leisure .ls-pane').forEach(p => p.classList.toggle('active', p.id === `ls-pane-${tab}`));
    if (tab !== 'wheel') stopWheelLoop();
    if (tab !== 'algo') stopAlgoLoop();
    if (tab === 'wheel') requestAnimationFrame(() => { renderWheelItems(); drawWheel(); });
    if (tab === 'evening') { renderEveTags(); renderEveResults(); }
    if (tab === 'shelf') renderShelf();
    if (tab === 'algo') requestAnimationFrame(() => { updateAlgoMetrics(); drawAlgoCanvas(); });
  }
  qsa('#lsTabs .ls-tab').forEach(btn => {
    btn.addEventListener('click', () => switchLeisureTab(btn.dataset.lsTab));
  });

  window._v32OnLeisureEnter = function (tabHint) {
    lsIsVisible = true;
    if (tabHint) lsActiveTab = tabHint;
    switchLeisureTab(lsActiveTab);
  };
  window._v32OnLeisureLeave = function () {
    lsIsVisible = false;
    stopWheelLoop();
    stopAlgoLoop();
  };

  window.addEventListener('resize', () => {
    if (!lsIsVisible) return;
    if (lsActiveTab === 'wheel') drawWheel();
    if (lsActiveTab === 'algo') drawAlgoCanvas();
  });

  // Init defaults
  genSortArray();
  buildSampleMaze();
  renderWheelItems();
  renderEveTags();
  renderEveResults();
  renderShelf();
  if (typeof C.getCurrentView() !== 'undefined' && C.getCurrentView() === 'leisure') {
    window._v32OnLeisureEnter('wheel');
  }
})();


})();
