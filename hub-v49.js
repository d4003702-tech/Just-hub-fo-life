(() => {
  'use strict';

  const api = window.__PH_V49;
  if (!api) return;

  const $ = (id) => document.getElementById(id);
  const esc = api.esc || ((s) => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])));

  /* =========================================================================
     1. UNIVERSAL TRIPS & PACKING TEMPLATES (#view-spb)
     ========================================================================= */
  const TRIP_TEMPLATES = {
    trip: {
      name: 'Поездка / поезд',
      cats: () => [
        { id: 'docs', name: 'Документы и деньги', open: true, items: ['Паспорт / свидетельство', 'Билеты (скан офлайн)', 'Полис ОМС', 'Карта и немного наличных'] },
        { id: 'tech', name: 'Техника и питание', open: true, items: ['Телефон + кабель USB-C и адаптер', 'Повербанк (100%)', 'Наушники + кабель', 'Запасной короткий кабель'] },
        { id: 'clothes', name: 'Одежда', open: false, items: ['Верхняя одежда по погоде', 'Сменная футболка / бельё', 'Носки (3–4 пары)', 'Удобная обувь'] },
        { id: 'hygiene', name: 'Гигиена и аптечка', open: false, items: ['Зубная щётка и паста', 'Влажные и сухие салфетки', 'Дезодорант', 'Пластырь и базовые таблетки'] },
        { id: 'road', name: 'В дорогу (рюкзак)', open: false, items: ['Бутылка воды', 'Перекус', 'Зарядить телефон до 100%'] }
      ]
    },
    school: {
      name: 'Школа / учёба',
      cats: () => [
        { id: 'bag', name: 'Рюкзак и тетради', open: true, items: ['Учебники по расписанию', 'Тетради и дневник', 'Сменная обувь', 'Бутылка воды'] },
        { id: 'pencil', name: 'Пенал и мелочи', open: true, items: ['2 синие ручки', 'Простой карандаш и ластик', 'Линейка и циркуль', 'Карта прохода / проездной'] },
        { id: 'pe', name: 'Физкультура / доп.', open: false, items: ['Спортивная форма', 'Кроссовки', 'Флешка / домашка'] }
      ]
    },
    quick_exit: {
      name: 'Выход из дома (10 мин)',
      cats: () => [
        { id: 'pocket', name: 'Карманы и рюкзак', open: true, items: ['Ключи от дома', 'Телефон (проверить заряд)', 'Наушники', 'Карта / наличные'] },
        { id: 'home', name: 'Проверить дома', open: true, items: ['Закрыть окна', 'Выключить свет и технику', 'Проверить Bambu Lab A1 (обесточен)', 'Вынести мусор'] }
      ]
    },
    print3d: {
      name: '3D-печать (Bambu Lab A1)',
      cats: () => [
        { id: 'prep', name: 'Подготовка принтера', open: true, items: ['Протереть PEI-пластину спиртом', 'Проверить остаток катушки (г)', 'Убедиться в сухости пластика', 'Проверить профиль сопла 0.4 мм'] },
        { id: 'post', name: 'После печати', open: false, items: ['Списать вес в учёте катушек', 'Убрать пластик в пакет с силикагелем', 'Снять поддержки и проверить размеры'] }
      ]
    },
    blank: {
      name: 'Пустой список',
      cats: () => [
        { id: 'main', name: 'Основное', open: true, items: ['Первый пункт'] }
      ]
    }
  };

  function buildTripCats(tplKey) {
    const tpl = TRIP_TEMPLATES[tplKey] || TRIP_TEMPLATES.trip;
    return tpl.cats().map(c => ({
      id: c.id + '_' + Math.random().toString(36).slice(2, 5),
      name: c.name,
      open: !!c.open,
      items: c.items.map((t, idx) => ({ id: `${c.id}_${Date.now().toString(36)}_${idx}`, t, done: false }))
    }));
  }

  function ensureTripsState() {
    const st = api.getState();
    if (!Array.isArray(st.trips) || !st.trips.length) {
      st.trips = [{
        id: 'spb',
        title: 'Сборы в Питер (28.12)',
        shortTitle: 'Питер 28.12',
        template: 'trip',
        items: st.spbItems,
        notes: st.spbNotes || ''
      }];
      st.activeTripId = 'spb';
      api.saveState();
    }
    let active = st.trips.find(t => t.id === st.activeTripId) || st.trips[0];
    st.activeTripId = active.id;
    // Keep state.spbItems/spbNotes bound directly to active trip
    if (active.items !== st.spbItems) {
      if (Array.isArray(active.items) && active.items.length) st.spbItems = active.items;
      else active.items = st.spbItems;
    }
    active.notes = st.spbNotes || active.notes || '';
    return active;
  }

  function syncActiveTripToStorage() {
    const st = api.getState();
    if (!Array.isArray(st.trips)) return;
    const active = st.trips.find(t => t.id === st.activeTripId);
    if (active) {
      active.items = st.spbItems;
      active.notes = st.spbNotes || '';
    }
  }

  function selectTrip(tripId) {
    const st = api.getState();
    syncActiveTripToStorage();
    const target = (st.trips || []).find(t => t.id === tripId);
    if (!target) return;
    st.activeTripId = target.id;
    st.spbItems = target.items;
    st.spbNotes = target.notes || '';
    st.spbCatFilter = 'all';
    api.saveState();
    api.renderSpb();
    api.renderHomeStats();
    renderTripBar();
    renderTravelDeck();
  }

  function renderTripBar() {
    const st = api.getState();
    const active = ensureTripsState();
    const titleEl = $('spbTitle');
    if (titleEl) titleEl.textContent = active.title;
    const homeTitleEl = $('homeSpbTitle');
    if (homeTitleEl) homeTitleEl.textContent = active.shortTitle || active.title;

    let bar = $('v49TripBar');
    const spbCard = document.querySelector('#view-spb .card');
    if (!spbCard) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v49TripBar';
      bar.className = 'v49-trip-bar';
      spbCard.insertBefore(bar, spbCard.firstChild);
    }

    const chips = st.trips.map(t =>
      `<button type="button" class="v49-trip-chip ${t.id === active.id ? 'active' : ''}" data-v49-trip="${esc(t.id)}">${esc(t.shortTitle || t.title)}</button>`
    ).join('');

    bar.innerHTML = `
      <div class="v49-trip-chips">
        ${chips}
        <button type="button" class="v49-trip-chip add" id="v49BtnNewTrip">+ Новый список</button>
      </div>
      <div class="v49-trip-actions">
        <button type="button" class="btn btn-sm" id="v49BtnResetTripChecks">Сбросить галочки</button>
        ${st.trips.length > 1 ? '<button type="button" class="btn btn-sm btn-danger" id="v49BtnDelTrip">Удалить список</button>' : ''}
      </div>
    `;

    bar.querySelectorAll('[data-v49-trip]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectTrip(btn.dataset.v49Trip);
        api.playClick();
      });
    });

    const btnNew = $('v49BtnNewTrip');
    if (btnNew) btnNew.addEventListener('click', openTripModal);

    const btnReset = $('v49BtnResetTripChecks');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        const snapshot = st.spbItems.map(c => c.items.map(i => !!i.done));
        st.spbItems.forEach(c => c.items.forEach(i => { i.done = false; }));
        syncActiveTripToStorage();
        api.saveState();
        api.renderSpb();
        api.renderHomeStats();
        renderTravelDeck();
        api.playClick();
        api.showUndo('Галочки списка сброшены', () => {
          st.spbItems.forEach((c, ci) => c.items.forEach((i, ii) => {
            if (snapshot[ci] && typeof snapshot[ci][ii] === 'boolean') i.done = snapshot[ci][ii];
          }));
          syncActiveTripToStorage();
          api.saveState();
          api.renderSpb();
          api.renderHomeStats();
          renderTravelDeck();
        });
      });
    }

    const btnDel = $('v49BtnDelTrip');
    if (btnDel) {
      btnDel.addEventListener('click', () => {
        if (st.trips.length <= 1) return;
        const idx = st.trips.findIndex(t => t.id === active.id);
        const removed = st.trips[idx];
        st.trips.splice(idx, 1);
        const next = st.trips[0];
        st.activeTripId = next.id;
        st.spbItems = next.items;
        st.spbNotes = next.notes || '';
        st.spbCatFilter = 'all';
        api.saveState();
        api.renderSpb();
        api.renderHomeStats();
        renderTripBar();
        renderTravelDeck();
        api.playClick();
        api.showUndo(`Удалён «${removed.shortTitle || removed.title}»`, () => {
          st.trips.splice(Math.min(idx, st.trips.length), 0, removed);
          selectTrip(removed.id);
        });
      });
    }
  }

  function openTripModal() {
    let bg = $('v49TripModal');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'v49TripModal';
      bg.className = 'modal-bg hidden';
      bg.innerHTML = `
        <div class="modal" style="max-width:420px">
          <div class="modal-head">
            <span>Новая поездка или список сборов</span>
            <button type="button" class="btn btn-sm" id="v49TripClose">Закрыть</button>
          </div>
          <form class="modal-body" id="v49TripForm">
            <div class="field">
              <label for="v49TripTitle">Название</label>
              <input type="text" id="v49TripTitle" maxlength="48" placeholder="Например: Поездка в Москву / Школа" required>
            </div>
            <div class="field mt-8">
              <label for="v49TripTpl">Шаблон категорий</label>
              <select id="v49TripTpl">
                ${Object.entries(TRIP_TEMPLATES).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}
              </select>
            </div>
            <label class="row small text-2 mt-8" style="cursor:pointer">
              <input type="checkbox" id="v49TripAddCd"> Добавить отсчёт на Главную
            </label>
            <div class="field mt-8 hidden" id="v49TripDateWrap">
              <label for="v49TripDate">Дата события</label>
              <input type="date" id="v49TripDate">
            </div>
            <div class="row mt-12" style="justify-content:flex-end">
              <button type="submit" class="btn btn-accent">Создать список</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.add('hidden'); });
      $('v49TripClose').addEventListener('click', () => bg.classList.add('hidden'));
      $('v49TripAddCd').addEventListener('change', (e) => {
        $('v49TripDateWrap').classList.toggle('hidden', !e.target.checked);
      });
      $('v49TripForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = ($('v49TripTitle').value || '').trim();
        if (!title) return;
        const tpl = $('v49TripTpl').value || 'trip';
        const st = api.getState();
        syncActiveTripToStorage();
        const id = 'trip_' + Date.now().toString(36);
        const shortTitle = title.length > 18 ? title.slice(0, 17) + '…' : title;
        const newTrip = {
          id,
          title,
          shortTitle,
          template: tpl,
          items: buildTripCats(tpl),
          notes: ''
        };
        st.trips.push(newTrip);
        if ($('v49TripAddCd').checked && $('v49TripDate').value) {
          const dt = $('v49TripDate').value;
          st.countdowns = Array.isArray(st.countdowns) ? st.countdowns : [];
          st.countdowns.push({
            id: 'cd_' + Date.now().toString(36),
            title: shortTitle,
            label: 'До: ' + title,
            date: dt,
            annual: false
          });
          st.cdTarget = st.countdowns[st.countdowns.length - 1].id;
          api.renderCountdown();
        }
        selectTrip(id);
        bg.classList.add('hidden');
        api.toast('Список создан', title);
        api.playClick();
      });
    }
    $('v49TripTitle').value = '';
    $('v49TripAddCd').checked = false;
    $('v49TripDateWrap').classList.add('hidden');
    $('v49TripDate').value = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    bg.classList.remove('hidden');
    setTimeout(() => $('v49TripTitle').focus(), 40);
  }

  /* =========================================================================
     2. UNIVERSAL COUNTDOWNS MANAGER MODAL (Home)
     ========================================================================= */
  function openCountdownModal() {
    let bg = $('v49CdModal');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'v49CdModal';
      bg.className = 'modal-bg hidden';
      bg.innerHTML = `
        <div class="modal" style="max-width:440px">
          <div class="modal-head">
            <span>События и отсчёты</span>
            <button type="button" class="btn btn-sm" id="v49CdClose">Закрыть</button>
          </div>
          <div class="modal-body">
            <div id="v49CdList" class="v49-cd-list"></div>
            <form id="v49CdForm" class="card mt-12" style="background:var(--card-2)">
              <div class="small" style="font-weight:600;margin-bottom:8px">Добавить новое событие</div>
              <div class="grid-2">
                <div class="field">
                  <label for="v49CdTitle">Короткое название</label>
                  <input type="text" id="v49CdTitle" maxlength="24" placeholder="Например: Каникулы" required>
                </div>
                <div class="field">
                  <label for="v49CdDate">Дата</label>
                  <input type="date" id="v49CdDate" required>
                </div>
              </div>
              <div class="field mt-8">
                <label for="v49CdLabel">Заголовок на карточке (необязательно)</label>
                <input type="text" id="v49CdLabel" maxlength="48" placeholder="До летних каникул">
              </div>
              <div class="between mt-8" style="flex-wrap:wrap;gap:8px">
                <label class="row small text-2" style="cursor:pointer">
                  <input type="checkbox" id="v49CdAnnual"> Повторять каждый год
                </label>
                <button type="submit" class="btn btn-sm btn-accent">Добавить</button>
              </div>
            </form>
          </div>
        </div>
      `;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.add('hidden'); });
      $('v49CdClose').addEventListener('click', () => bg.classList.add('hidden'));
      $('v49CdForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = ($('v49CdTitle').value || '').trim();
        const date = $('v49CdDate').value;
        if (!title || !date) return;
        const label = ($('v49CdLabel').value || '').trim() || ('До: ' + title);
        const annual = $('v49CdAnnual').checked;
        const st = api.getState();
        st.countdowns = Array.isArray(st.countdowns) ? st.countdowns : [];
        const id = 'cd_' + Date.now().toString(36);
        st.countdowns.push({ id, title, label, date, annual });
        st.cdTarget = id;
        api.saveState();
        api.renderCountdown();
        renderCdModalList();
        $('v49CdTitle').value = '';
        $('v49CdLabel').value = '';
        $('v49CdAnnual').checked = false;
        api.toast('Событие добавлено', title);
        api.playClick();
      });
    }
    $('v49CdDate').value = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    renderCdModalList();
    bg.classList.remove('hidden');
  }

  function renderCdModalList() {
    const wrap = $('v49CdList');
    if (!wrap) return;
    const st = api.getState();
    const list = Array.isArray(st.countdowns) ? st.countdowns : [];
    wrap.innerHTML = list.map(ev => `
      <div class="v49-cd-row ${ev.id === st.cdTarget ? 'active' : ''}">
        <button type="button" class="v49-cd-pick" data-cdpick="${esc(ev.id)}">
          <strong>${esc(ev.title)}</strong>
          <span class="small muted mono">${esc(ev.date)}${ev.annual ? ' · ежегодно' : ''}</span>
        </button>
        ${list.length > 1 ? `<button type="button" class="btn-del-row" data-cddel="${esc(ev.id)}" aria-label="Удалить">×</button>` : ''}
      </div>
    `).join('');

    wrap.querySelectorAll('[data-cdpick]').forEach(b => b.addEventListener('click', () => {
      st.cdTarget = b.dataset.cdpick;
      api.saveState();
      api.renderCountdown();
      renderCdModalList();
      api.playClick();
    }));
    wrap.querySelectorAll('[data-cddel]').forEach(b => b.addEventListener('click', () => {
      const idx = st.countdowns.findIndex(x => x.id === b.dataset.cddel);
      if (idx < 0 || st.countdowns.length <= 1) return;
      const removed = st.countdowns.splice(idx, 1)[0];
      if (st.cdTarget === removed.id) st.cdTarget = st.countdowns[0].id;
      api.saveState();
      api.renderCountdown();
      renderCdModalList();
      api.playClick();
      api.showUndo(`Событие «${removed.title}» удалено`, () => {
        st.countdowns.splice(Math.min(idx, st.countdowns.length), 0, removed);
        st.cdTarget = removed.id;
        api.saveState();
        api.renderCountdown();
        renderCdModalList();
      });
    }));
  }

  function bindCountdownManageBtn() {
    const btn = $('cdManageBtn');
    if (btn && !btn.dataset.v49Bound) {
      btn.dataset.v49Bound = '1';
      btn.addEventListener('click', () => { openCountdownModal(); api.playClick(); });
    }
  }
  document.addEventListener('ph:countdown-rendered', bindCountdownManageBtn);

  /* =========================================================================
     3. TRAVEL MODE («В дороге») ON HOME
     ========================================================================= */
  function renderTravelDeck() {
    const st = api.getState();
    const on = Boolean(st.travelMode);
    document.body.classList.toggle('v49-travel-mode', on);

    const btn = $('btnTravelMode');
    if (btn) {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    let deck = $('v49TravelDeck');
    const home = $('view-home');
    if (!home) return;
    if (!deck) {
      deck = document.createElement('div');
      deck.id = 'v49TravelDeck';
      deck.className = 'card mt-12 v49-travel-deck hidden';
      const cdCard = $('cdVal') && $('cdVal').closest('.card');
      if (cdCard) cdCard.insertAdjacentElement('afterend', deck);
      else home.insertBefore(deck, home.firstChild);
    }

    deck.classList.toggle('hidden', !on);
    if (!on) return;

    const activeTrip = ensureTripsState();
    const all = (st.spbItems || []).flatMap(c => c.items || []);
    const done = all.filter(i => i.done).length;
    const live = api.getLiveStatus();
    const trainOn = live.sound.active && live.sound.type === 'train';

    deck.innerHTML = `
      <div class="card-head">
        <span class="card-title">Режим «В дороге»</span>
        <span class="small muted">Учёба скрыта · быстрый доступ</span>
      </div>
      <div class="v49-travel-grid">
        <button type="button" class="v49-tbtn" data-tact="spb">
          <strong>Сборы</strong>
          <span class="mono">${esc(activeTrip.shortTitle || 'Список')} · ${done}/${all.length}</span>
        </button>
        <button type="button" class="v49-tbtn" data-tact="metro">
          <strong>Карта и метро</strong>
          <span>Смоленск, СПб, 73 ст.</span>
        </button>
        <button type="button" class="v49-tbtn" data-tact="translate">
          <strong>Переводчик</strong>
          <span>RU / EN / FR офлайн</span>
        </button>
        <button type="button" class="v49-tbtn ${trainOn ? 'active' : ''}" data-tact="train">
          <strong>Шум «Поезд»</strong>
          <span>${trainOn ? 'Играет · тап стоп' : 'Включить в 1 тап'}</span>
        </button>
        <button type="button" class="v49-tbtn" data-tact="leave">
          <strong>Во сколько выйти</strong>
          <span>Расчёт запаса времени</span>
        </button>
        <button type="button" class="v49-tbtn" data-tact="weather">
          <strong>Погода</strong>
          <span>Смоленск / СПб</span>
        </button>
      </div>
    `;

    deck.querySelectorAll('[data-tact]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.tact;
      if (a === 'spb') api.setView('spb');
      else if (a === 'metro') {
        api.setView('worldmap');
        const mBtn = document.querySelector('#view-worldmap [data-wm-mode="metro"], #v36MapModeMetro');
        if (mBtn) mBtn.click();
      } else if (a === 'translate') api.setView('translate');
      else if (a === 'train') {
        api.playSound('train');
        renderTravelDeck();
      } else if (a === 'leave') {
        api.setView('tools');
        api.setTool('leave');
      } else if (a === 'weather') {
        const wc = $('weatherCard');
        if (wc) wc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      api.playClick();
    }));
  }

  function mountTravelToggle() {
    const bar = $('homeOrderBar');
    if (!bar || $('btnTravelMode')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnTravelMode';
    btn.className = 'btn btn-sm v49-travel-pill';
    btn.textContent = 'В дороге';
    btn.addEventListener('click', () => {
      const st = api.getState();
      st.travelMode = !st.travelMode;
      api.saveState();
      renderTravelDeck();
      api.playClick();
      api.toast(st.travelMode ? 'Режим «В дороге» включён' : 'Обычный режим Главной');
    });
    bar.insertBefore(btn, bar.firstChild);
    renderTravelDeck();
  }

  /* =========================================================================
     4. UNIFIED GLOBAL SEARCH MODAL (🔍 in topbar — works from ANY tab!)
     ========================================================================= */
  const SEARCH_TOOLS = [
    { id: 'srs', view: 'srs', t: 'Умные карточки SRS (Anki · 5 мин)', k: 'карточки anki srs повторение слова вики память экзамен' },
    { id: 'spb', view: 'spb', t: 'Поездки и сборы', k: 'питер сборы вещи рюкзак чеклист поезд' },
    { id: 'ofp', view: 'ofp', t: 'ОФП и таймер отдыха', k: 'тренировка отжимания приседания планка спорт' },
    { id: 'worldmap', view: 'worldmap', t: 'Карта мира, СПб и Метро', k: 'карта метро станции питер смоленск маршрут' },
    { id: 'translate', view: 'translate', t: 'Переводчик и словарь RU/EN/FR', k: 'перевод словарь английский французский слова' },
    { id: 'leisure', view: 'leisure', t: 'Досуг, фильмы и колесо', k: 'фильмы сериалы полка вечер колесо рандом' },
    { id: '3d', view: '3d', t: '3D-песочница и CAD', k: '3d сцена песочница obj cad' },
    { id: 'pcb3d', view: 'pcb3d', t: '3D-плата и 2D-лаба цепей', k: 'плата пк цепи физика резистор ток' },
    { id: 'pwgen', view: 'pwgen', t: 'Генератор паролей', k: 'пароль безопасность генератор' },
    { id: 'qr', view: 'qr', t: 'QR-коды (создать / скан)', k: 'qr код сканер ссылка' },
    { id: 'ref', view: 'ref', t: 'Настройки, каникулы и бэкап', k: 'бэкап json каникулы тема офлайн sw' },
    { id: 'sound', view: 'tools', tool: 'sound', t: 'Фоновый шум и таймер сна', k: 'звук дождь поезд коричневый розовый белый шум сон' },
    { id: 'calc3d', view: 'tools', tool: 'calc3d', t: 'Калькулятор 3D-печати и катушки Bambu A1', k: 'bambu a1 катушка пластик pla petg tpu печать вес цена' },
    { id: 'pomo', view: 'tools', tool: 'pomo', t: 'Таймер учёбы (Помодоро)', k: 'помодоро таймер фокус учёба' },
    { id: 'sw', view: 'tools', tool: 'sw', t: 'Секундомер', k: 'секундомер круги время' },
    { id: 'breath', view: 'tools', tool: 'breath', t: 'Дыхательные практики (4-4-4-4 / 4-7-8)', k: 'дыхание релакс спокойствие' },
    { id: 'leave', view: 'tools', tool: 'leave', t: 'Во сколько выйти', k: 'выход дорога запас поезд время' },
    { id: 'grades', view: 'tools', tool: 'grades', t: 'Калькулятор оценок', k: 'оценки средний балл школа' },
    { id: 'quad', view: 'tools', tool: 'quad', t: 'Квадратные уравнения', k: 'дискриминант корни алгебра' },
    { id: 'pct', view: 'tools', tool: 'pct', t: 'Калькулятор процентов', k: 'проценты скидка доли' },
    { id: 'base', view: 'tools', tool: 'base', t: 'Системы счисления (DEC/BIN/OCT/HEX)', k: 'двоичная шестнадцатеричная перевод' },
    { id: 'logic', view: 'tools', tool: 'logic', t: 'Тренажёр алгебры логики', k: 'логика and or not огэ' },
    { id: 'truth', view: 'tools', tool: 'truth', t: 'Таблицы истинности', k: 'истинность логика выражения' },
    { id: 'conv', view: 'tools', tool: 'conv', t: 'Конвертер величин и загрузки', k: 'единицы скорость мб мбит конвертер' },
    { id: 'circuit', view: 'tools', tool: 'circuit', t: 'Мини-игра «Схема»', k: 'игра головоломка контур' },
    { id: 'pad', view: 'tools', tool: 'pad', t: 'Тестер геймпада DualSense', k: 'геймпад dualsense кнопки стики' },
    { id: 'note', view: 'tools', tool: 'note', t: 'Черновик и заметки', k: 'черновик текст заметка' },
    { id: 'sleep', view: 'tools', tool: 'sleep', t: 'Трекер сна', k: 'сон график часы' },
    { id: 'walk', view: 'tools', tool: 'walk', t: 'Трекер прогулок', k: 'прогулка шаги км' },
    { id: 'projects', view: 'tools', tool: 'projects', t: 'Бэклог проектов', k: 'проекты задачи статус' },
    { id: 'rand', view: 'tools', tool: 'rand', t: 'Рандомайзер и монетка', k: 'случайное число выбор монетка' },
    { id: 'cal', view: 'tools', tool: 'cal', t: 'Календарь и дела дня', k: 'календарь задачи план' }
  ];

  let searchCat = 'all';

  function normQ(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е').trim();
  }

  function openSearchModal() {
    let bg = $('v49SearchModal');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'v49SearchModal';
      bg.className = 'modal-bg hidden v49-search-bg';
      bg.innerHTML = `
        <div class="modal v49-search-modal">
          <div class="v49-search-top">
            <svg class="ic" viewBox="0 0 24 24" style="width:18px;height:18px;color:var(--muted);flex-shrink:0"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/></svg>
            <input type="search" id="v49SearchInput" placeholder="Поиск по всему хабу..." autocomplete="off" enterkeyhint="search">
            <button type="button" class="btn btn-sm" id="v49SearchClose">Закрыть</button>
          </div>
          <div class="v49-search-cats" id="v49SearchCats">
            <button type="button" class="v49-scat active" data-scat="all">Всё</button>
            <button type="button" class="v49-scat" data-scat="tool">Утилиты</button>
            <button type="button" class="v49-scat" data-scat="wiki">Вики</button>
            <button type="button" class="v49-scat" data-scat="dict">Словарь</button>
            <button type="button" class="v49-scat" data-scat="cheat">Шпаргалки</button>
            <button type="button" class="v49-scat" data-scat="movie">Фильмы</button>
            <button type="button" class="v49-scat" data-scat="note">Заметки</button>
          </div>
          <div class="v49-search-res" id="v49SearchRes"></div>
        </div>
      `;
      document.body.appendChild(bg);
      bg.addEventListener('click', (e) => { if (e.target === bg) closeSearchModal(); });
      $('v49SearchClose').addEventListener('click', closeSearchModal);
      let sTimer = 0;
      $('v49SearchInput').addEventListener('input', () => {
        clearTimeout(sTimer);
        sTimer = setTimeout(runUnifiedSearch, 70);
      });
      $('v49SearchInput').addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSearchModal();
        else if (e.key === 'Enter') {
          const first = $('v49SearchRes').querySelector('[data-sidx]');
          if (first) first.click();
        }
      });
      $('v49SearchCats').querySelectorAll('[data-scat]').forEach(b => b.addEventListener('click', () => {
        searchCat = b.dataset.scat;
        $('v49SearchCats').querySelectorAll('[data-scat]').forEach(x => x.classList.toggle('active', x === b));
        runUnifiedSearch();
      }));
    }
    bg.classList.remove('hidden');
    if (api.loadLeisureData) api.loadLeisureData().then(() => { if (!bg.classList.contains('hidden')) runUnifiedSearch(); });
    if (api.loadCheatsData) api.loadCheatsData().then(() => { if (!bg.classList.contains('hidden')) runUnifiedSearch(); });
    runUnifiedSearch();
    setTimeout(() => $('v49SearchInput').focus(), 40);
  }

  function closeSearchModal() {
    const bg = $('v49SearchModal');
    if (bg) bg.classList.add('hidden');
  }

  function runUnifiedSearch() {
    const resEl = $('v49SearchRes');
    const inp = $('v49SearchInput');
    if (!resEl || !inp) return;
    const q = normQ(inp.value);
    const st = api.getState();

    if (!q) {
      const quick = SEARCH_TOOLS.slice(0, 8);
      resEl.innerHTML = `<div class="v49-s-hint">Быстрые переходы · ищет по утилитам, 1 200+ статьям Вики, 2 668 словам словаря, шпаргалкам, фильмам и заметкам</div>` +
        quick.map((tl, idx) => `<button type="button" class="v49-s-item" data-sq="${idx}"><span class="v49-s-main"><strong>${esc(tl.t)}</strong></span><span class="v49-s-tag">Быстро</span></button>`).join('');
      resEl.querySelectorAll('[data-sq]').forEach(btn => btn.addEventListener('click', () => {
        const tl = quick[Number(btn.dataset.sq)];
        closeSearchModal();
        if (tl.view === 'srs' && window.__PH_OPEN_SRS) window.__PH_OPEN_SRS();
        else if (tl.tool) { api.setTool(tl.tool); api.setView('tools'); }
        else api.setView(tl.view);
        api.playClick();
      }));
      return;
    }

    const hits = [];
    const want = (c) => searchCat === 'all' || searchCat === c;
    const lim = searchCat === 'all' ? 6 : 25;

    if (want('tool')) {
      let c = 0;
      for (const tl of SEARCH_TOOLS) {
        if (normQ(tl.t + ' ' + tl.k).includes(q)) {
          hits.push({
            tag: 'Утилита',
            title: tl.t,
            sub: '',
            act: () => {
              if (tl.view === 'srs' && window.__PH_OPEN_SRS) window.__PH_OPEN_SRS();
              else if (tl.tool) { api.setTool(tl.tool); api.setView('tools'); }
              else api.setView(tl.view);
            }
          });
          if (++c >= lim) break;
        }
      }
    }

    if (want('wiki')) {
      const allWiki = api.getWiki();
      let c = 0;
      for (const a of allWiki) {
        const hay = normQ(a._searchText || ((a.t || '') + ' ' + (a.k || '') + ' ' + (a.sum || '')));
        if (hay.includes(q)) {
          hits.push({
            tag: 'Вики',
            title: a.t,
            sub: (a.sum || '').slice(0, 72),
            act: () => {
              api.setView('wiki');
              setTimeout(() => api.openWikiModal(a.id), 40);
            }
          });
          if (++c >= lim) break;
        }
      }
    }

    if (want('dict')) {
      const dict = api.getDict();
      let c = 0;
      for (let i = 0; i < dict.length; i++) {
        const r = dict[i];
        if (!r || r.length < 4) continue;
        const ru = r[1] || '', en = r[2] || '', fr = r[3] || '';
        if (normQ(ru + ' ' + en + ' ' + fr).includes(q)) {
          hits.push({
            tag: 'Словарь',
            title: `${ru} — ${en}`,
            sub: `FR: ${fr} · ${r[0] || ''}`,
            act: () => {
              api.setView('translate');
              const trIn = $('trInput');
              if (trIn) { trIn.value = ru; trIn.dispatchEvent(new Event('input')); }
            }
          });
          if (++c >= lim) break;
        }
      }
    }

    if (want('cheat')) {
      const { labels, data } = api.getCheats();
      let c = 0;
      for (const key of Object.keys(data || {})) {
        const items = data[key] || [];
        for (const it of items) {
          if (normQ((it.title || '') + ' ' + (labels[key] || '')).includes(q)) {
            hits.push({
              tag: 'Шпаргалка',
              title: it.title,
              sub: labels[key] || key,
              act: () => api.openCheatSubject(key)
            });
            if (++c >= lim) break;
          }
        }
        if (c >= lim) break;
      }
    }

    if (want('movie')) {
      const movies = Array.isArray(window.__PH_V49_MOVIES) ? window.__PH_V49_MOVIES : [];
      let c = 0;
      for (const m of movies) {
        const hay = normQ(`${m[0]} ${m[1]} ${m[2]} ${m[3]} ${m[4]}`);
        if (hay.includes(q)) {
          hits.push({
            tag: 'Фильм',
            title: `${m[0]} (${m[1]})`,
            sub: `${m[2]} · ${m[3]}`,
            act: () => {
              api.setView('leisure');
              const tab = document.querySelector('[data-lstab="shelf"]');
              if (tab) tab.click();
              const inpM = $('lsShelfSearch');
              if (inpM) { inpM.value = m[0]; inpM.dispatchEvent(new Event('input')); }
            }
          });
          if (++c >= lim) break;
        }
      }
    }

    if (want('note')) {
      let c = 0;
      for (const qn of (st.quickNotes || [])) {
        if (normQ(qn.text).includes(q)) {
          hits.push({
            tag: 'Заметка',
            title: qn.text.slice(0, 68),
            sub: 'Быстрые заметки на Главной',
            act: () => {
              api.setView('home');
              const card = $('quickNoteCard');
              if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
          if (++c >= lim) break;
        }
      }
      if (st.noteText && normQ(st.noteText).includes(q)) {
        const line = st.noteText.split(/\n/).find(l => normQ(l).includes(q)) || st.noteText.slice(0, 60);
        hits.push({
          tag: 'Черновик',
          title: line.slice(0, 68),
          sub: 'Утилита «Черновик»',
          act: () => { api.setTool('note'); api.setView('tools'); }
        });
      }
      for (const cat of (st.spbItems || [])) {
        for (const it of (cat.items || [])) {
          if (normQ(it.t).includes(q)) {
            hits.push({
              tag: 'Сборы',
              title: it.t,
              sub: `${cat.name} · ${it.done ? 'отмечено' : 'не собрано'}`,
              act: () => api.setView('spb')
            });
            if (++c >= lim) break;
          }
        }
        if (c >= lim) break;
      }
    }

    if (!hits.length) {
      resEl.innerHTML = `<div class="v49-s-empty">Ничего не найдено по «${esc(inp.value.trim())}»</div>`;
      return;
    }

    resEl.innerHTML = hits.slice(0, 30).map((h, idx) => `
      <button type="button" class="v49-s-item" data-sidx="${idx}">
        <span class="v49-s-main">
          <strong>${esc(h.title)}</strong>
          ${h.sub ? `<small>${esc(h.sub)}</small>` : ''}
        </span>
        <span class="v49-s-tag">${esc(h.tag)}</span>
      </button>
    `).join('');

    resEl.querySelectorAll('[data-sidx]').forEach(btn => btn.addEventListener('click', () => {
      const h = hits[Number(btn.dataset.sidx)];
      closeSearchModal();
      if (h && h.act) h.act();
      api.playClick();
    }));
  }

  function mountTopSearch() {
    const btn = $('btnTopSearch');
    if (btn && !btn.dataset.v49Bound) {
      btn.dataset.v49Bound = '1';
      btn.addEventListener('click', () => { openSearchModal(); api.playClick(); });
    }
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      }
    });
  }

  /* =========================================================================
     5. FLOATING ACTIVE MINI-BAR (Timers + Sound above bottom nav)
     ========================================================================= */
  let miniBarEl = null;
  let lastMiniSig = '';

  function ensureMiniBar() {
    if (miniBarEl) return miniBarEl;
    miniBarEl = document.createElement('div');
    miniBarEl.id = 'v49MiniBar';
    miniBarEl.className = 'v49-minibar hidden';
    miniBarEl.setAttribute('role', 'status');
    miniBarEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(miniBarEl);
    return miniBarEl;
  }

  function renderMiniBar() {
    const bar = ensureMiniBar();
    const live = api.getLiveStatus();
    const items = [];

    if (live.pomo.active) {
      items.push({
        id: 'pomo',
        dot: 'accent',
        label: `${live.pomo.isWork ? 'Учёба' : 'Перерыв'}`,
        val: live.pomo.formatted,
        pauseLabel: 'Пауза',
        onOpen: () => { api.setView('tools'); api.setTool('pomo'); },
        onPause: () => api.togglePomo(),
        onStop: () => api.stopPomo()
      });
    }
    if (live.rest.active) {
      items.push({
        id: 'rest',
        dot: live.rest.paused ? 'warn' : 'ok',
        label: live.rest.paused ? 'Отдых (пауза)' : 'Отдых ОФП',
        val: live.rest.formatted,
        pauseLabel: live.rest.paused ? 'Пуск' : 'Пауза',
        onOpen: () => api.setView('ofp'),
        onPause: () => api.toggleRestPause(),
        onStop: () => api.stopRestTimer(true)
      });
    }
    if (live.breath.active) {
      items.push({
        id: 'breath',
        dot: 'accent',
        label: `Дыхание · ${live.breath.phase}`,
        val: `${live.breath.left}с`,
        pauseLabel: '',
        onOpen: () => { api.setView('tools'); api.setTool('breath'); },
        onPause: null,
        onStop: () => api.stopBreath()
      });
    }
    if (live.sw.active) {
      items.push({
        id: 'sw',
        dot: 'ok',
        label: 'Секундомер',
        val: live.sw.formatted,
        pauseLabel: 'Пауза',
        onOpen: () => { api.setView('tools'); api.setTool('sw'); },
        onPause: () => api.toggleSw(),
        onStop: () => { api.toggleSw(); api.resetSw(); }
      });
    }
    if (live.sound.active) {
      items.push({
        id: 'sound',
        dot: 'sound',
        label: live.sound.name,
        val: live.sound.sleepFmt ? `сон ${live.sound.sleepFmt}` : 'играет',
        pauseLabel: '',
        onOpen: () => { api.setView('tools'); api.setTool('sound'); },
        onPause: null,
        onStop: () => { api.stopSound(); api.clearSleepTimer(); renderTravelDeck(); }
      });
    }

    if (!items.length) {
      if (lastMiniSig !== '') {
        lastMiniSig = '';
        bar.classList.add('hidden');
        document.body.classList.remove('v49-has-minibar');
      }
      return;
    }

    const primary = items[0];
    const extraCount = items.length > 1 ? items.length - 1 : 0;
    const secondary = extraCount ? items[1] : null;
    const sig = `${primary.id}|${primary.label}|${primary.val}|${primary.pauseLabel}|${secondary ? secondary.id + secondary.val : ''}`;

    bar.classList.remove('hidden');
    document.body.classList.add('v49-has-minibar');
    if (sig === lastMiniSig) return;
    lastMiniSig = sig;

    bar.innerHTML = `
      <button type="button" class="v49-mb-main" id="v49MbOpen">
        <span class="v49-mb-dot ${primary.dot}"></span>
        <span class="v49-mb-text">
          <strong>${esc(primary.label)}</strong>
          <span class="mono">${esc(primary.val)}</span>
          ${secondary ? `<span class="v49-mb-extra">+ ${esc(secondary.label)}</span>` : ''}
        </span>
      </button>
      <div class="v49-mb-acts">
        ${primary.onPause ? `<button type="button" class="btn btn-sm" id="v49MbPause">${esc(primary.pauseLabel)}</button>` : ''}
        <button type="button" class="btn btn-sm btn-danger" id="v49MbStop" aria-label="Остановить">Стоп</button>
      </div>
    `;

    $('v49MbOpen').addEventListener('click', () => { primary.onOpen(); api.playClick(); });
    const pBtn = $('v49MbPause');
    if (pBtn && primary.onPause) pBtn.addEventListener('click', () => { primary.onPause(); api.playClick(); renderMiniBar(); });
    $('v49MbStop').addEventListener('click', () => { primary.onStop(); api.playClick(); renderMiniBar(); });
  }

  /* =========================================================================
     INIT
     ========================================================================= */
  function initV49() {
    ensureTripsState();
    api.renderCountdown();
    bindCountdownManageBtn();
    renderTripBar();
    mountTravelToggle();
    mountTopSearch();
    renderMiniBar();
    const notesEl = $('spbNotes');
    if (notesEl) notesEl.addEventListener('input', syncActiveTripToStorage);
    const spbWrap = $('spbCats');
    if (spbWrap) spbWrap.addEventListener('change', () => setTimeout(renderTravelDeck, 20));
    setInterval(renderMiniBar, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initV49);
  } else {
    initV49();
  }
})();
