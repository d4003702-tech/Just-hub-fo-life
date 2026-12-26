(() => {
  'use strict';

  const api = window.__PH_V49;
  if (!api) return;

  const $ = (id) => document.getElementById(id);
  const esc = api.esc || ((s) => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])));

  /* =========================================================================
     1. NATIVE iOS LEFT-EDGE SWIPE-BACK GESTURE ON SUBPAGES
     ========================================================================= */
  const SUBPAGES = new Set(['spb', 'ofp', 'ref', 'leisure', '3d', 'worldmap', 'translate', 'pwgen', 'qr', 'pcb3d']);
  const viewStack = [];

  document.addEventListener('ph:view-changed', (e) => {
    const d = e && e.detail;
    if (!d || !d.name) return;
    if (d.prev && d.prev !== d.name) {
      if (viewStack[viewStack.length - 1] !== d.prev) viewStack.push(d.prev);
      if (viewStack.length > 15) viewStack.shift();
    }
    if (!SUBPAGES.has(d.name)) {
      viewStack.length = 0;
    }
  });

  function initEdgeSwipeBack() {
    let ind = $('v50SwipeInd');
    if (!ind) {
      ind = document.createElement('div');
      ind.id = 'v50SwipeInd';
      ind.className = 'v50-swipe-ind';
      ind.setAttribute('aria-hidden', 'true');
      ind.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
      document.body.appendChild(ind);
    }

    let active = false, startX = 0, startY = 0, lastDx = 0;

    document.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { active = false; return; }
      const cur = api.getCurrentView();
      if (!SUBPAGES.has(cur)) { active = false; return; }
      // Don't hijack when modal is open
      if (document.querySelector('.modal-bg:not(.hidden)')) { active = false; return; }
      const t = e.touches[0];
      if (t.clientX > 28) { active = false; return; }
      active = true;
      startX = t.clientX;
      startY = t.clientY;
      lastDx = 0;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!active || !e.touches.length) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dy > 55 && dx < 40) {
        active = false;
        ind.classList.remove('show', 'ready');
        ind.style.transform = '';
        return;
      }
      if (dx > 12) {
        lastDx = dx;
        const p = Math.min(1, dx / 85);
        ind.classList.add('show');
        ind.classList.toggle('ready', dx >= 72);
        ind.style.transform = `translate3d(${Math.round(p * 44 - 44)}px, -50%, 0) scale(${(0.85 + p * 0.2).toFixed(2)})`;
      }
    }, { passive: true });

    const finishSwipe = () => {
      if (!active) return;
      const trigger = lastDx >= 72;
      active = false;
      lastDx = 0;
      ind.classList.remove('show', 'ready');
      ind.style.transform = '';
      if (trigger) {
        const prev = viewStack.pop();
        const target = (prev && prev !== api.getCurrentView()) ? prev : 'more';
        api.setView(target);
        if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
      }
    };

    document.addEventListener('touchend', finishSwipe, { passive: true });
    document.addEventListener('touchcancel', () => {
      active = false; lastDx = 0;
      ind.classList.remove('show', 'ready');
      ind.style.transform = '';
    }, { passive: true });
  }

  /* =========================================================================
     2. PRIVATE GITHUB GIST CLOUD SYNC + GENTLE BACKUP REMINDER
     ========================================================================= */
  const GIST_CFG_KEY = 'personal_hub_gist_cfg';
  const GIST_FILE = 'personal-hub-backup.json';
  const REMIND_SNOOZE_KEY = 'personal_hub_backup_snooze';

  function loadGistCfg() {
    try {
      const r = JSON.parse(localStorage.getItem(GIST_CFG_KEY) || '{}');
      return (r && typeof r === 'object') ? r : {};
    } catch (_) { return {}; }
  }
  function saveGistCfg(cfg) {
    try { localStorage.setItem(GIST_CFG_KEY, JSON.stringify(cfg || {})); } catch (_) {}
  }

  function fmtDateTime(ts) {
    if (!ts) return 'ещё не выполнялась';
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  async function gistRequest(path, token, opts = {}) {
    const resp = await fetch(`https://api.github.com${path}`, {
      ...opts,
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
        ...(opts.headers || {})
      }
    });
    if (!resp.ok) {
      let msg = `HTTP ${resp.status}`;
      try { const j = await resp.json(); if (j && j.message) msg += `: ${j.message}`; } catch (_) {}
      throw new Error(msg);
    }
    return resp.json();
  }

  async function findExistingHubGist(token) {
    const list = await gistRequest('/gists?per_page=30', token);
    if (!Array.isArray(list)) return null;
    const hit = list.find(g => g && g.files && g.files[GIST_FILE]);
    return hit ? hit.id : null;
  }

  async function pushToGist() {
    if (!navigator.onLine) { api.toast('Нет интернета', 'Облачная синхронизация требует сеть'); return; }
    const cfg = loadGistCfg();
    const token = (cfg.token || '').trim();
    if (!token) { api.toast('Введи GitHub Token', 'Нужен токен только с правом gist'); return; }

    const statusEl = $('v50GistStatus');
    if (statusEl) statusEl.textContent = 'Отправка бэкапа в приватный GitHub Gist…';

    try {
      let gistId = (cfg.gistId || '').trim();
      if (!gistId) {
        gistId = await findExistingHubGist(token) || '';
      }
      const payloadObj = api.exportBackupData();
      const content = JSON.stringify(payloadObj, null, 2);
      const body = {
        description: 'Личный хаб — приватный облачный бэкап (Personal Hub PWA)',
        public: false,
        files: { [GIST_FILE]: { content } }
      };

      let res;
      if (gistId) {
        res = await gistRequest(`/gists/${encodeURIComponent(gistId)}`, token, { method: 'PATCH', body: JSON.stringify(body) });
      } else {
        res = await gistRequest('/gists', token, { method: 'POST', body: JSON.stringify(body) });
      }

      const now = Date.now();
      cfg.gistId = res.id || gistId;
      cfg.lastSync = now;
      saveGistCfg(cfg);
      const st = api.getState();
      st.lastBackupAt = now;
      api.saveState();
      if ($('v50GistId')) $('v50GistId').value = cfg.gistId;
      updateGistStatusUI();
      renderBackupReminder();
      api.toast('Сохранено в облако', `Приватный Gist ${cfg.gistId.slice(0, 8)}…`);
    } catch (err) {
      if (statusEl) statusEl.textContent = `Ошибка выгрузки: ${err.message}`;
      api.toast('Ошибка Gist', err.message);
    }
  }

  async function pullFromGist() {
    if (!navigator.onLine) { api.toast('Нет интернета', 'Подключи сеть для загрузки из облака'); return; }
    const cfg = loadGistCfg();
    const token = (cfg.token || '').trim();
    if (!token) { api.toast('Введи GitHub Token', 'Нужен токен только с правом gist'); return; }

    const statusEl = $('v50GistStatus');
    if (statusEl) statusEl.textContent = 'Поиск и загрузка облачного бэкапа…';

    try {
      let gistId = (cfg.gistId || '').trim();
      if (!gistId) {
        gistId = await findExistingHubGist(token) || '';
        if (!gistId) throw new Error('Приватный бэкап (personal-hub-backup.json) не найден');
      }
      const g = await gistRequest(`/gists/${encodeURIComponent(gistId)}`, token);
      const fileObj = g && g.files && g.files[GIST_FILE];
      if (!fileObj) throw new Error(`Файл ${GIST_FILE} отсутствует в этом Gist`);

      let rawText = fileObj.content || '';
      if (fileObj.truncated && fileObj.raw_url) {
        const r = await fetch(fileObj.raw_url);
        rawText = await r.text();
      }
      const parsed = JSON.parse(rawText);
      const ok = api.applyBackupData(parsed);
      if (!ok) throw new Error('Некорректный формат бэкапа');

      cfg.gistId = gistId;
      cfg.lastSync = Date.now();
      saveGistCfg(cfg);
      if (statusEl) statusEl.textContent = 'Данные загружены! Перезагрузка интерфейса…';
      api.toast('Облачный бэкап применён', 'Обновляем страницу…');
      setTimeout(() => location.reload(), 450);
    } catch (err) {
      if (statusEl) statusEl.textContent = `Ошибка загрузки: ${err.message}`;
      api.toast('Ошибка Gist', err.message);
    }
  }

  function updateGistStatusUI() {
    const el = $('v50GistStatus');
    if (!el) return;
    const cfg = loadGistCfg();
    if (!cfg.token) {
      el.textContent = 'Токен не задан · хранится только локально и не попадает в JSON-бэкапы.';
      return;
    }
    const idPart = cfg.gistId ? `Gist: ${cfg.gistId.slice(0, 10)}… · ` : 'Gist создастся автоматически · ';
    el.textContent = `${idPart}Последняя синхронизация: ${fmtDateTime(cfg.lastSync)}`;
  }

  function mountGistCard() {
    const refView = $('view-ref');
    if (!refView || $('v50GistCard')) return;
    const backupCard = $('btnShareJson') && $('btnShareJson').closest('.card');
    const card = document.createElement('div');
    card.id = 'v50GistCard';
    card.className = 'card mt-12';
    const cfg = loadGistCfg();
    card.innerHTML = `
      <div class="card-head">
        <span class="card-title">Облачная синхронизация (GitHub Gist)</span>
        <span class="small muted">ПК ↔ iPhone</span>
      </div>
      <div class="small muted">Приватный Gist в твоём аккаунте GitHub (бесплатно, без сервера). Токен хранится отдельно и никогда не попадает в экспортируемые файлы.</div>
      <div class="grid-2 mt-8">
        <div class="field">
          <label for="v50GistToken">GitHub Token (право <code>gist</code>)</label>
          <input type="password" id="v50GistToken" autocomplete="off" placeholder="ghp_... или github_pat_..." value="${esc(cfg.token || '')}">
        </div>
        <div class="field">
          <label for="v50GistId">ID Gist (необязательно — найдётся сам)</label>
          <input type="text" id="v50GistId" autocomplete="off" placeholder="Автопоиск / автосоздание" value="${esc(cfg.gistId || '')}">
        </div>
      </div>
      <div class="row-wrap mt-8">
        <button type="button" class="btn btn-sm btn-accent" id="v50BtnGistPush">Сохранить в облако</button>
        <button type="button" class="btn btn-sm" id="v50BtnGistPull">Загрузить из облака</button>
        <button type="button" class="btn btn-sm" id="v50BtnGistSaveCfg">Сохранить токен</button>
        <button type="button" class="btn btn-sm btn-danger" id="v50BtnGistClear">Очистить</button>
      </div>
      <div class="small muted mt-8" id="v50GistStatus"></div>
    `;

    if (backupCard) backupCard.insertAdjacentElement('afterend', card);
    else refView.appendChild(card);

    const saveInputs = () => {
      const c = loadGistCfg();
      c.token = ($('v50GistToken').value || '').trim();
      c.gistId = ($('v50GistId').value || '').trim();
      saveGistCfg(c);
      updateGistStatusUI();
      renderBackupReminder();
    };

    $('v50BtnGistSaveCfg').addEventListener('click', () => { saveInputs(); api.toast('Настройки Gist сохранены'); api.playClick(); });
    $('v50BtnGistPush').addEventListener('click', () => { saveInputs(); pushToGist(); api.playClick(); });
    $('v50BtnGistPull').addEventListener('click', () => { saveInputs(); pullFromGist(); api.playClick(); });
    $('v50BtnGistClear').addEventListener('click', () => {
      saveGistCfg({});
      $('v50GistToken').value = '';
      $('v50GistId').value = '';
      updateGistStatusUI();
      renderBackupReminder();
      api.toast('Токен Gist удалён с устройства');
      api.playClick();
    });
    updateGistStatusUI();
  }

  function renderBackupReminder() {
    const home = $('view-home');
    if (!home) return;
    let bar = $('v50BackupRemind');
    const st = api.getState();
    const cfg = loadGistCfg();
    const lastB = Math.max(Number(st.lastBackupAt) || 0, Number(cfg.lastSync) || 0);
    const snoozeUntil = Number(localStorage.getItem(REMIND_SNOOZE_KEY) || 0);
    const now = Date.now();
    const actDays = Object.keys(st.weekActivity || {}).length;
    const daysSince = lastB ? Math.floor((now - lastB) / 86400000) : 999;
    const shouldShow = (now > snoozeUntil) && ((lastB && daysSince >= 7) || (!lastB && (actDays >= 3 || (st.xp || 0) >= 50)));

    if (!shouldShow) {
      if (bar) bar.classList.add('hidden');
      return;
    }

    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v50BackupRemind';
      bar.className = 'card mt-12 v50-brem';
      const xpCard = $('homeLevelBadge') && $('homeLevelBadge').closest('.card');
      if (xpCard) xpCard.insertAdjacentElement('afterend', bar);
      else home.appendChild(bar);
    }
    bar.classList.remove('hidden');
    const msg = lastB ? `Последний бэкап был ${daysSince} дн. назад` : 'Ещё не было резервной копии данных';
    bar.innerHTML = `
      <div class="between" style="flex-wrap:wrap;gap:8px">
        <div class="small"><strong>Страховка данных:</strong> <span class="muted">${esc(msg)}</span></div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm btn-accent" id="v50RemShare">В iCloud / Файлы</button>
          ${cfg.token ? '<button type="button" class="btn btn-sm" id="v50RemGist">В Gist</button>' : ''}
          <button type="button" class="btn btn-sm" id="v50RemLater">Позже</button>
        </div>
      </div>
    `;
    $('v50RemShare').addEventListener('click', () => {
      const b = $('btnShareJson') || $('btnExportJson');
      if (b) b.click();
      localStorage.setItem(REMIND_SNOOZE_KEY, String(Date.now() + 7 * 86400000));
      bar.classList.add('hidden');
    });
    if ($('v50RemGist')) {
      $('v50RemGist').addEventListener('click', () => pushToGist());
    }
    $('v50RemLater').addEventListener('click', () => {
      localStorage.setItem(REMIND_SNOOZE_KEY, String(Date.now() + 3 * 86400000));
      bar.classList.add('hidden');
      api.playClick();
    });
  }

  /* =========================================================================
     3. SMART SPACED REPETITION FLASHCARDS (SRS / MINI-ANKI · 5 MIN/DAY)
     ========================================================================= */
  const SRS_KEY = 'personal_hub_srs_v1';
  const DAY_MS = 86400000;

  function loadSrsStore() {
    try {
      const r = JSON.parse(localStorage.getItem(SRS_KEY) || '{}');
      if (r && typeof r === 'object') {
        r.cards = r.cards && typeof r.cards === 'object' ? r.cards : {};
        r.today = r.today && typeof r.today === 'object' ? r.today : { day: '', count: 0 };
        return r;
      }
    } catch (_) {}
    return { cards: {}, today: { day: '', count: 0 } };
  }
  function saveSrsStore(store) {
    try { localStorage.setItem(SRS_KEY, JSON.stringify(store)); } catch (_) {}
  }
  function srsTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let srsDeck = 'dict_en'; // dict_en | dict_fr | wiki
  let srsFilter = 'all';
  let srsQueue = [];
  let srsCurrent = null;
  let srsFlipped = false;
  let srsSessionDone = 0;

  function buildDeckPool(deck, filter) {
    const pool = [];
    if (deck === 'dict_en' || deck === 'dict_fr') {
      const dict = api.getDict() || [];
      for (let i = 0; i < dict.length; i++) {
        const r = dict[i];
        if (!r || r.length < 4) continue;
        const cat = r[0] || 'Словарь';
        const ru = r[1] || '', en = r[2] || '', fr = r[3] || '';
        if (filter !== 'all' && cat !== filter) continue;
        const ans = deck === 'dict_en' ? en : fr;
        if (!ru || !ans) continue;
        pool.push({
          id: `${deck}:${ru.toLowerCase()}`,
          front: ru,
          back: ans,
          extra: deck === 'dict_en' ? (fr ? `FR: ${fr}` : '') : (en ? `EN: ${en}` : ''),
          tag: cat
        });
      }
    } else if (deck === 'wiki') {
      const wiki = api.getWiki() || [];
      for (const a of wiki) {
        if (!a || !a.id || !a.t) continue;
        const subj = a.s || 'other';
        if (filter !== 'all' && subj !== filter) continue;
        const summary = (a.sum || a.b || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (!summary) continue;
        pool.push({
          id: `wiki:${a.id}`,
          front: a.t,
          back: summary.slice(0, 260) + (summary.length > 260 ? '…' : ''),
          extra: a.k ? `Теги: ${String(a.k).slice(0, 64)}` : '',
          tag: subj
        });
      }
    }
    return pool;
  }

  function populateSrsFilter() {
    const sel = $('v50SrsFilter');
    if (!sel) return;
    const opts = [['all', 'Все темы']];
    if (srsDeck === 'dict_en' || srsDeck === 'dict_fr') {
      const cats = Array.from(new Set((api.getDict() || []).map(r => r && r[0]).filter(Boolean))).sort();
      cats.forEach(c => opts.push([c, c]));
    } else {
      const labels = { alg:'Алгебра', geom:'Геометрия', phys:'Физика', chem:'Химия', rus:'Русский', lit:'Литература', inf:'Информатика', eng:'Английский', bio:'Биология', hist:'История', geo:'География', print3d:'3D-печать', mc:'Minecraft', cyber:'Кибербезопасность' };
      const subjs = Array.from(new Set((api.getWiki() || []).map(a => a && a.s).filter(Boolean)));
      subjs.forEach(s => opts.push([s, labels[s] || s]));
    }
    sel.innerHTML = opts.map(([v, l]) => `<option value="${esc(v)}"${v === srsFilter ? ' selected' : ''}>${esc(l)}</option>`).join('');
  }

  function buildSrsQueue() {
    const store = loadSrsStore();
    const now = Date.now();
    const pool = buildDeckPool(srsDeck, srsFilter);
    const due = [];
    const fresh = [];
    for (const c of pool) {
      const rec = store.cards[c.id];
      if (!rec) fresh.push(c);
      else if ((rec.due || 0) <= now) due.push({ card: c, due: rec.due || 0 });
    }
    due.sort((a, b) => a.due - b.due);
    // Shuffle fresh cards lightly for variety
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    const dueCards = due.map(x => x.card);
    srsQueue = dueCards.slice(0, 15).concat(fresh.slice(0, Math.max(0, 15 - dueCards.length)));
    srsCurrent = srsQueue.shift() || null;
    srsFlipped = false;
    renderSrsCard(dueCards.length, pool.length);
  }

  function calcNextSrs(rec, quality) {
    // quality: 0=again (10m), 1=hard (1d), 2=good (3->7->14...), 3=easy (5->...)
    const prev = rec || { reps: 0, interval: 0, ease: 2.3 };
    let { reps, interval, ease } = prev;
    if (quality === 0) {
      return { reps: 0, interval: 0, ease: Math.max(1.5, ease - 0.2), due: Date.now() + 10 * 60000, label: '10 мин' };
    }
    if (quality === 1) {
      interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
      ease = Math.max(1.5, ease - 0.12);
      reps += 1;
    } else if (quality === 2) {
      interval = reps === 0 ? 3 : (reps === 1 ? 7 : Math.round(interval * ease));
      reps += 1;
    } else {
      interval = reps === 0 ? 5 : Math.max(4, Math.round(interval * ease * 1.3));
      ease = Math.min(2.8, ease + 0.12);
      reps += 1;
    }
    return { reps, interval, ease, due: Date.now() + interval * DAY_MS, label: `${interval} дн` };
  }

  function renderSrsCard(dueHint, totalHint) {
    const store = loadSrsStore();
    const td = srsTodayStr();
    const todayCnt = store.today.day === td ? (store.today.count || 0) : 0;
    const statsEl = $('v50SrsStats');
    if (statsEl) {
      statsEl.textContent = `Сегодня: ${todayCnt}/15 · в очереди: ${srsQueue.length + (srsCurrent ? 1 : 0)}${typeof dueHint === 'number' ? ` · к повтору: ${dueHint}` : ''}`;
    }
    const bar = $('v50SrsProg');
    if (bar) bar.style.width = `${Math.min(100, Math.round((todayCnt / 15) * 100))}%`;

    const stage = $('v50SrsStage');
    if (!stage) return;

    if (!srsCurrent) {
      stage.innerHTML = `
        <div class="v50-srs-done">
          <strong>Спринт завершён!</strong>
          <div class="small muted mt-8">Отличная работа${totalHint === 0 ? ' (база ещё подгружается — нажми «Ещё 15» через секунду)' : ' — карточки запланированы по интервалам SRS'}.</div>
          <button type="button" class="btn btn-accent mt-12" id="v50SrsMore">Ещё 15 карточек</button>
        </div>
      `;
      $('v50SrsMore').addEventListener('click', () => { buildSrsQueue(); api.playClick(); });
      return;
    }

    const rec = store.cards[srsCurrent.id];
    const p1 = calcNextSrs(rec, 1).label;
    const p2 = calcNextSrs(rec, 2).label;
    const p3 = calcNextSrs(rec, 3).label;

    stage.innerHTML = `
      <div class="v50-srs-card ${srsFlipped ? 'flipped' : ''}" id="v50SrsCardBox" role="button" tabindex="0">
        <span class="v50-srs-badge">${esc(srsCurrent.tag)}</span>
        <div class="v50-srs-front">${esc(srsCurrent.front)}</div>
        ${srsFlipped ? `
          <div class="v50-srs-divider"></div>
          <div class="v50-srs-back">${esc(srsCurrent.back)}</div>
          ${srsCurrent.extra ? `<div class="small muted mt-8">${esc(srsCurrent.extra)}</div>` : ''}
        ` : `<div class="small muted mt-12">Нажми на карточку, чтобы увидеть ответ</div>`}
      </div>
      ${srsFlipped ? `
        <div class="v50-srs-rates mt-12">
          <button type="button" class="btn btn-sm btn-danger" data-srate="0"><span>Не помню</span><small>10 мин</small></button>
          <button type="button" class="btn btn-sm" data-srate="1"><span>Трудно</span><small>${esc(p1)}</small></button>
          <button type="button" class="btn btn-sm btn-accent" data-srate="2"><span>Хорошо</span><small>${esc(p2)}</small></button>
          <button type="button" class="btn btn-sm v50-btn-ok" data-srate="3"><span>Легко</span><small>${esc(p3)}</small></button>
        </div>
      ` : `
        <div class="row mt-12" style="justify-content:center">
          <button type="button" class="btn btn-accent" id="v50SrsReveal" style="min-width:180px">Показать ответ</button>
        </div>
      `}
    `;

    const flipNow = () => {
      if (srsFlipped) return;
      srsFlipped = true;
      renderSrsCard();
      api.playClick();
    };
    const box = $('v50SrsCardBox');
    if (box) box.addEventListener('click', flipNow);
    const rev = $('v50SrsReveal');
    if (rev) rev.addEventListener('click', flipNow);

    stage.querySelectorAll('[data-srate]').forEach(btn => btn.addEventListener('click', () => {
      const q = Number(btn.dataset.srate);
      const st2 = loadSrsStore();
      const nextRec = calcNextSrs(st2.cards[srsCurrent.id], q);
      st2.cards[srsCurrent.id] = { reps: nextRec.reps, interval: nextRec.interval, ease: nextRec.ease, due: nextRec.due };
      const todayKey = srsTodayStr();
      if (st2.today.day !== todayKey) st2.today = { day: todayKey, count: 0 };
      st2.today.count += 1;
      saveSrsStore(st2);

      if (q === 0) {
        // Re-insert into current session 2 cards later
        srsQueue.splice(Math.min(2, srsQueue.length), 0, srsCurrent);
      }
      srsSessionDone++;
      if (srsSessionDone % 5 === 0) {
        if (api.gainXp) api.gainXp(15);
        if (api.markStreakActivity) api.markStreakActivity();
      }
      srsCurrent = srsQueue.shift() || null;
      srsFlipped = false;
      renderSrsCard();
      api.playClick();
    }));
  }

  async function openSrsModal(defaultDeck) {
    if (defaultDeck) srsDeck = defaultDeck;
    let bg = $('v50SrsModal');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'v50SrsModal';
      bg.className = 'modal-bg hidden';
      bg.innerHTML = `
        <div class="modal v50-srs-modal">
          <div class="modal-head">
            <span>Умные карточки SRS (5 мин)</span>
            <button type="button" class="btn btn-sm" id="v50SrsClose">Закрыть</button>
          </div>
          <div class="modal-body">
            <div class="seg" id="v50SrsDeckSeg" style="width:100%">
              <button type="button" data-sdeck="dict_en" class="active">RU → EN</button>
              <button type="button" data-sdeck="dict_fr">RU → FR</button>
              <button type="button" data-sdeck="wiki">Вики</button>
            </div>
            <div class="row mt-8" style="gap:8px">
              <select id="v50SrsFilter" class="grow"></select>
              <button type="button" class="btn btn-sm" id="v50SrsShuffle">Новая</button>
            </div>
            <div class="progress mt-8"><i id="v50SrsProg" style="width:0%"></i></div>
            <div class="small muted mono mt-8" id="v50SrsStats">Подготовка карточек…</div>
            <div id="v50SrsStage" class="mt-12"></div>
          </div>
        </div>
      `;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.add('hidden'); });
      $('v50SrsClose').addEventListener('click', () => bg.classList.add('hidden'));
      $('v50SrsDeckSeg').querySelectorAll('[data-sdeck]').forEach(b => b.addEventListener('click', async () => {
        srsDeck = b.dataset.sdeck;
        srsFilter = 'all';
        $('v50SrsDeckSeg').querySelectorAll('[data-sdeck]').forEach(x => x.classList.toggle('active', x === b));
        await ensureSrsData();
        populateSrsFilter();
        buildSrsQueue();
        api.playClick();
      }));
      $('v50SrsFilter').addEventListener('change', (e) => {
        srsFilter = e.target.value || 'all';
        buildSrsQueue();
      });
      $('v50SrsShuffle').addEventListener('click', () => { buildSrsQueue(); api.playClick(); });
    }
    $('v50SrsDeckSeg').querySelectorAll('[data-sdeck]').forEach(x => x.classList.toggle('active', x.dataset.sdeck === srsDeck));
    bg.classList.remove('hidden');
    await ensureSrsData();
    populateSrsFilter();
    buildSrsQueue();
  }

  async function ensureSrsData() {
    if (srsDeck === 'wiki' && api.loadWikiDb) await api.loadWikiDb();
    if ((srsDeck === 'dict_en' || srsDeck === 'dict_fr') && api.loadDictCore) await api.loadDictCore();
  }

  window.__PH_OPEN_SRS = openSrsModal;

  function mountSrsTriggers() {
    // 1. Button in Home order bar / quick bar
    const homeBar = $('homeOrderBar');
    if (homeBar && !$('v50BtnHomeSrs')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'v50BtnHomeSrs';
      b.className = 'btn btn-sm';
      b.textContent = 'Карточки SRS';
      b.addEventListener('click', () => { openSrsModal('dict_en'); api.playClick(); });
      const travelBtn = $('btnTravelMode');
      if (travelBtn) travelBtn.insertAdjacentElement('afterend', b);
      else homeBar.insertBefore(b, homeBar.firstChild);
    }
    // 2. Button in Wiki header
    const wikiHead = document.querySelector('#view-wiki .card-head');
    if (wikiHead && !$('v50BtnWikiSrs')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'v50BtnWikiSrs';
      b.className = 'btn btn-sm btn-accent';
      b.textContent = 'Карточки (5 мин)';
      b.addEventListener('click', () => { openSrsModal('wiki'); api.playClick(); });
      wikiHead.appendChild(b);
    }
    // 3. Button in Translator view
    const trHead = document.querySelector('#view-translate .v33-head');
    if (trHead && !$('v50BtnDictSrs')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'v50BtnDictSrs';
      b.className = 'btn btn-sm btn-accent';
      b.textContent = 'Учить слова (SRS)';
      b.addEventListener('click', () => { openSrsModal('dict_en'); api.playClick(); });
      trHead.appendChild(b);
    }
  }

  /* =========================================================================
     4. PWA MANIFEST SHORTCUTS HASH ROUTER (#spb, #ofp, #worldmap, #sound, #srs)
     ========================================================================= */
  function handleShortcutHash() {
    const h = (location.hash || '').replace(/^#/, '').toLowerCase();
    if (!h) return;
    if (h === 'spb' || h === 'ofp' || h === 'worldmap' || h === 'wiki' || h === 'translate') {
      api.setView(h);
    } else if (h === 'sound') {
      api.setView('tools');
      api.setTool('sound');
    } else if (h === 'srs') {
      openSrsModal('dict_en');
    }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
  }

  function initV50() {
    initEdgeSwipeBack();
    mountGistCard();
    renderBackupReminder();
    mountSrsTriggers();
    handleShortcutHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initV50);
  } else {
    initV50();
  }
})();
