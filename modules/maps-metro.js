(() => {
  'use strict';
  const C = window.__PH_CORE;
  if (!C || window.__PH_MOD_MAPS) return;
  window.__PH_MOD_MAPS = true;
  const { $, setView } = C;
  const state = C.getState();
/* === v37 OFFLINE CITY & METRO MAPS + SPB METRO ROUTER === */
(function initV37OfflineMaps() {
  const wmLayerTabs = document.getElementById('wmLayerTabs');
  const wmStage = document.querySelector('#view-worldmap .v33-map-stage');
  const wmStatus = document.getElementById('wmStatus');
  if (!wmLayerTabs || !wmStage) return;

  // Add mode chips inside wmLayerTabs
  [
    { id: 'smolensk', label: 'Смоленск' },
    { id: 'spb', label: 'Санкт-Петербург' },
    { id: 'metro', label: 'Метро СПб' }
  ].forEach(m => {
    if (!wmLayerTabs.querySelector(`[data-v36-omap="${m.id}"]`)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ls-chip';
      b.dataset.v36Omap = m.id;
      b.textContent = m.label;
      wmLayerTabs.appendChild(b);
    }
  });

  // Router bar (visible only in Метро СПб mode)
  const routerBox = document.createElement('div');
  routerBox.id = 'v37RouterBox';
  routerBox.className = 'v37-router hidden';
  routerBox.innerHTML = `
    <div class="v37-router-row">
      <input type="text" id="v37FromInput" list="v37StationsList" placeholder="Откуда (станция)..." autocomplete="off">
      <button type="button" class="v37-swap-btn" id="v37SwapBtn" aria-label="Поменять станции местами">&#8644;</button>
      <input type="text" id="v37ToInput" list="v37StationsList" placeholder="Куда (станция)..." autocomplete="off">
    </div>
    <div class="ls-row" style="gap:6px;">
      <button type="button" class="ls-btn ls-btn-primary ls-btn-sm" id="v37BuildRouteBtn">Построить маршрут</button>
      <button type="button" class="ls-btn ls-btn-sm" id="v37ClearRouteBtn">Сбросить путь</button>
    </div>
    <datalist id="v37StationsList"></datalist>
  `;
  wmStage.insertAdjacentElement('afterend', routerBox);

  // Offline SVG container
  const wrap = document.createElement('div');
  wrap.id = 'v36OmapWrap';
  wrap.className = 'v36-omap-wrap hidden';
  wrap.innerHTML = `
    <svg id="v36OmapSvg" class="v36-omap-svg" viewBox="0 0 640 460" role="img" aria-label="Офлайн-карта"></svg>
    <div class="v33-map-zoom">
      <button type="button" id="v36OmapZoomIn" aria-label="Приблизить">+</button>
      <button type="button" id="v36OmapZoomOut" aria-label="Отдалить">&minus;</button>
      <button type="button" id="v36OmapReset" aria-label="Сброс вида" style="font-size:11px;">1x</button>
    </div>
  `;
  routerBox.insertAdjacentElement('afterend', wrap);

  const routeCard = document.createElement('div');
  routeCard.id = 'v37RouteCard';
  routeCard.className = 'v37-route-card hidden';
  wrap.insertAdjacentElement('afterend', routeCard);

  const infoBox = document.createElement('div');
  infoBox.id = 'v36OmapInfo';
  infoBox.className = 'v36-omap-info hidden';
  infoBox.textContent = 'Нажми на точку или станцию на схеме, чтобы увидеть ориентир и справку.';
  routeCard.insertAdjacentElement('afterend', infoBox);

  // Per-mode compact instruction fold (<details>)
  const guideFold = document.createElement('details');
  guideFold.id = 'v37MapGuide';
  guideFold.className = 'v36-fold';
  guideFold.innerHTML = `<summary id="v37MapGuideTitle">Памятка: Карта мира</summary><div id="v37MapGuideBody" class="small muted" style="padding:4px 0 2px;line-height:1.45;"></div>`;
  infoBox.insertAdjacentElement('afterend', guideFold);

  const MAP_GUIDES = {
    world: {
      title: 'Памятка: Карта мира',
      body: 'Переключай режимы сверху: <strong>Спутник + подписи</strong>, <strong>Схема (OSM)</strong> и <strong>Офлайн-вектор</strong>. Используй поиск города и кнопки +/&minus; или жест перетаскивания для навигации.'
    },
    smolensk: {
      title: 'Памятка: Смоленск',
      body: 'Тяни схему пальцем для сдвига и используй +/&minus; для зума. Тап по точке (Кремль, Блонье, вокзалы, Киселёвка, набережная Днепра) откроет краткий ориентир. Схема работает 100% офлайн.'
    },
    spb: {
      title: 'Памятка: Санкт-Петербург',
      body: 'Схема показывает центр, Невский, вокзалы (Московский, Ладожский), Новую Голландию и Севкабель Порт. У Невы и залива часто сильнее ветер — одевайся с запасом. Для поездок между районами переключись в <strong>Метро СПб</strong>.'
    },
    metro: {
      title: 'Памятка: Метро СПб',
      body: 'Введи станции «Откуда» и «Куда» или нажми на любую станцию и выбери <strong>Отсюда / Сюда</strong>. На эскалаторах: <strong>стой справа, проходи слева</strong>. Оплата: <strong>Подорожник</strong>, банковская карта или ЕКП. Будь внимателен на станциях закрытого типа («горизонтальный лифт») и на тройном узле Сенная/Садовая/Спасская.'
    }
  };

  function updateGuide(key) {
    const g = MAP_GUIDES[key] || MAP_GUIDES.world;
    document.getElementById('v37MapGuideTitle').textContent = g.title;
    document.getElementById('v37MapGuideBody').innerHTML = g.body;
  }

  const svg = document.getElementById('v36OmapSvg');

  // --- DATA: SMOLENSK ---
  const SMOLENSK_POI = [
    { x: 320, y: 230, name: 'Смоленский Кремль', tag: 'Центр', desc: 'Крепостная стена Фёдора Коня (конец XVI в.), Громовая башня и Успенский собор на Соборной горе.' },
    { x: 260, y: 255, name: 'пл. Ленина', tag: 'Ориентир', desc: 'Главная площадь города, рядом Дом Советов, остановки транспорта и выход к паркам.' },
    { x: 240, y: 295, name: 'Сад Блонье', tag: 'Парк', desc: 'Старейший сквер в центре: памятник Глинке, остановки автобусов и кафе по периметру, где удобно погреться.' },
    { x: 195, y: 238, name: 'Лопатинский сад', tag: 'Парк', desc: 'Пруд с мостиками, валы 1812 года, прогулочные дорожки и спокойные зоны отдыха.' },
    { x: 270, y: 222, name: 'Драмтеатр', tag: 'Культура', desc: 'Смоленский театр драмы им. Грибоедова прямо у пл. Ленина.' },
    { x: 368, y: 190, name: 'Успенский собор', tag: 'Ориентир', desc: 'Главный собор города на возвышенности; видна панорама Заднепровья.' },
    { x: 335, y: 100, name: 'Ж/д вокзал', tag: 'Транспорт', desc: 'Смоленск-Центральный: поезда в Москву и Санкт-Петербург, камеры хранения.' },
    { x: 410, y: 118, name: 'Автовокзал', tag: 'Транспорт', desc: 'Междугородние автобусы по Смоленской области и соседним регионам.' },
    { x: 260, y: 95,  name: 'Заднепровье', tag: 'Район', desc: 'Северный берег Днепра: рынки, торговые центры, удобный выезд на трассу.' },
    { x: 455, y: 345, name: 'Киселёвка', tag: 'Район', desc: 'Крупный жилой район на юго-востоке: магазины, школы, парк 1100-летия Смоленска.' },
    { x: 175, y: 365, name: 'Промышленный / Поповка', tag: 'Район', desc: 'Жилые кварталы с ТЦ, остановками трамвая и спортплощадками.' },
    { x: 300, y: 155, name: 'Набережная Днепра', tag: 'Прогулка', desc: 'Пешеходный променад вдоль реки с видом на мост и крепостные башни.' }
  ];

  // --- DATA: SAINT PETERSBURG ---
  const SPB_POI = [
    { x: 305, y: 195, name: 'Дворцовая пл. / Эрмитаж', tag: 'Центр', desc: 'Главная площадь Санкт-Петербурга, Зимний дворец и Александровская колонна. Метро: Адмиралтейская.' },
    { x: 380, y: 230, name: 'Невский проспект', tag: 'Центр', desc: 'Главная магистраль от Адмиралтейства до пл. Александра Невского: книжные, кафе, каналы. Метро: Невский пр. (Л2) / Гостиный двор (Л3).' },
    { x: 320, y: 238, name: 'Казанский собор', tag: 'Ориентир', desc: 'Колоннада на Невском, рядом Дом Зингера и выход на канал Грибоедова.' },
    { x: 185, y: 185, name: 'Василеостровская', tag: 'Район', desc: 'Стрелка В.О., Ростральные колонны, пешеходная 6-7 линия и музеи.' },
    { x: 110, y: 255, name: 'Севкабель Порт', tag: 'Прогулка', desc: 'Пространство у залива: выставки, фуд-корт (можно погреться), вид на закат. Ближайшее метро: Приморская / Василеостровская (Л3).' },
    { x: 222, y: 258, name: 'Новая Голландия', tag: 'Парк', desc: 'Остров-парк с архитектурой, каток зимой и тёплые кафе в Бутылке. Ближайшее метро: Адмиралтейская (Л5) или Садовая.' },
    { x: 270, y: 112, name: 'Петроградка', tag: 'Район', desc: 'Каменноостровский проспект, тихие дворы и выход к Петропавловской крепости.' },
    { x: 288, y: 158, name: 'Петропавловская крепость', tag: 'Центр', desc: 'Заячий остров — историческое начало города, полуденный выстрел и вид на Неву.' },
    { x: 380, y: 165, name: 'Летний сад', tag: 'Парк', desc: 'Скульптуры, аллеи и фонтаны между Фонтанкой, Мойкой и Невой.' },
    { x: 460, y: 265, name: 'Московский вокзал', tag: 'Транспорт', desc: 'Пл. Восстания: приезд поездов из Смоленска/Москвы, переход на линии метро 1 и 3.' },
    { x: 560, y: 210, name: 'Ладожский вокзал', tag: 'Транспорт', desc: 'Современный вокзал на востоке (линия метро 4 — оранжевая).' },
    { x: 260, y: 230, name: 'Исаакиевский собор', tag: 'Ориентир', desc: 'Смотровая колоннада с панорамой на 360 градусов и выход к Медному всаднику.' }
  ];

  // --- DATA: SPB METRO LINES 1-5 (35 real key stations) ---
  const LINE_INFO = {
    1: { name: 'Линия 1 (Кировско-Выборгская)', color: '#e11d48', short: 'Л1' },
    2: { name: 'Линия 2 (Московско-Петроградская)', color: '#2563eb', short: 'Л2' },
    3: { name: 'Линия 3 (Невско-Василеостровская)', color: '#16a34a', short: 'Л3' },
    4: { name: 'Линия 4 (Лахтинско-Правобережная)', color: '#ea580c', short: 'Л4' },
    5: { name: 'Линия 5 (Фрунзенско-Приморская)', color: '#9333ea', short: 'Л5' }
  };

  const STATIONS = [
    // ===== Линия 1 (Кировско-Выборгская, красная, 19 станций) =====
    { id: 'devyatkino',      name: 'Девяткино',                  l: 1, x: 740, y: 40,  quirk: 'Наземная станция с кросс-платформенной пересадкой прямо на пригородные электрички.', car: 'Подходит любой вагон — платформа наземная.' },
    { id: 'grazhdansky',     name: 'Гражданский проспект',       l: 1, x: 740, y: 78,  quirk: 'Крупный жилой район на севере (Калининский район).' },
    { id: 'akademicheskaya', name: 'Академическая',              l: 1, x: 740, y: 116, quirk: 'Удобный выход к политехническим кварталам и Гражданскому проспекту.' },
    { id: 'politekh',        name: 'Политехническая',            l: 1, x: 740, y: 154, quirk: 'Рядом Санкт-Петербургский политехнический университет и парк.' },
    { id: 'pl_muzhestva',    name: 'Площадь Мужества',           l: 1, x: 740, y: 192, quirk: 'Исторический перегон к Лесной — знаменитый участок «Размыва».' },
    { id: 'lesnaya',         name: 'Лесная',                     l: 1, x: 720, y: 230, quirk: 'Переходная зона к Выборгской стороне.' },
    { id: 'vyborgskaya',     name: 'Выборгская',                 l: 1, x: 690, y: 268, quirk: 'Выход к промышленным и учебным кварталам у Большого Сампсониевского.' },
    { id: 'pl_lenina',       name: 'Площадь Ленина',             l: 1, x: 655, y: 306, quirk: 'Прямой выход к Финляндскому вокзалу и набережной Невы.', car: 'К вокзалу удобнее средний вагон.' },
    { id: 'chernyshev',      name: 'Чернышевская',               l: 1, x: 625, y: 344, quirk: 'Тихий исторический центр, выход к Таврическому саду.' },
    { id: 'pl_vosstaniya',   name: 'Площадь Восстания',          l: 1, x: 600, y: 392, quirk: 'Прямой выход на Московский вокзал. Переход на «Маяковскую» (Л3).', car: 'Средний вагон — ближе к переходу Л3 и вокзалу.' },
    { id: 'vladimirskaya',   name: 'Владимирская',               l: 1, x: 545, y: 452, quirk: 'Пересадка на «Достоевскую» (Л4) в конце зала.' },
    { id: 'pushkinskaya',    name: 'Пушкинская',                 l: 1, x: 470, y: 500, quirk: 'Выход прямо к Витебскому вокзалу (старейший в России). Переход на «Звенигородскую» (Л5).' },
    { id: 'ti1',             name: 'Технологический институт',   l: 1, x: 375, y: 540, quirk: 'Кросс-платформенная пересадка Л1 ↔ Л2: поезда на одном уровне через зал!' },
    { id: 'baltiyskaya',     name: 'Балтийская',                 l: 1, x: 300, y: 590, quirk: 'Выход к Балтийскому вокзалу (электрички в Петергоф и Ораниенбаум).' },
    { id: 'narvskaya',       name: 'Нарвская',                   l: 1, x: 255, y: 635, quirk: 'Выход к Нарвским Триумфальным воротам.' },
    { id: 'kirov_zavod',     name: 'Кировский завод',            l: 1, x: 220, y: 680, quirk: 'Историческая станция у Кировского завода.' },
    { id: 'avtovo',          name: 'Автово',                     l: 1, x: 195, y: 725, quirk: 'Одна из самых красивых станций мира — колонны облицованы литым стеклом и хрусталём!' },
    { id: 'leninsky',        name: 'Ленинский проспект',         l: 1, x: 175, y: 770, quirk: 'Одна из самых загруженных станций юго-запада.' },
    { id: 'pr_veteranov',    name: 'Проспект Ветеранов',         l: 1, x: 155, y: 815, quirk: 'Южная конечная Л1 с крупнейшим пассажиропотоком.' },

    // ===== Линия 2 (Московско-Петроградская, синяя, 18 станций) =====
    { id: 'parnas',          name: 'Парнас',                     l: 2, x: 470, y: 40,  quirk: 'Самая северная станция метро России, наземная крытая.' },
    { id: 'pr_prosvesh',     name: 'Проспект Просвещения',       l: 2, x: 470, y: 82,  quirk: 'Крупный жилой район на севере города.' },
    { id: 'ozerki',          name: 'Озерки',                     l: 2, x: 470, y: 124, quirk: 'Выход к Суздальским озёрам.' },
    { id: 'udelnaya',        name: 'Удельная',                   l: 2, x: 470, y: 166, quirk: 'Рядом платформа электричек и знаменитый блошиный рынок.' },
    { id: 'pionerskaya',     name: 'Пионерская',                 l: 2, x: 470, y: 208, quirk: 'Оживлённый узел Приморского района.' },
    { id: 'chernaya_rechka', name: 'Чёрная речка',               l: 2, x: 470, y: 250, quirk: 'Рядом место дуэли А. С. Пушкина.' },
    { id: 'petrogradskaya',  name: 'Петроградская',              l: 2, x: 470, y: 292, quirk: 'Станция закрытого типа («горизонтальный лифт»): двери платформы открываются вместе с поездом.' },
    { id: 'gorkovskaya',     name: 'Горьковская',                l: 2, x: 470, y: 334, quirk: 'Удобный выход к Петропавловской крепости и зоопарку.' },
    { id: 'nevsky',          name: 'Невский проспект',           l: 2, x: 430, y: 392, quirk: 'Выход к Казанскому собору и каналу Грибоедова. Переход на «Гостиный двор» (Л3).' },
    { id: 'sennaya',         name: 'Сенная площадь',             l: 2, x: 410, y: 452, quirk: 'Тройной пересадочный узел: Сенная (Л2) ↔ Спасская (Л4) ↔ Садовая (Л5). Следи за табличками!' },
    { id: 'ti2',             name: 'Технологический институт',   l: 2, x: 395, y: 540, quirk: 'Кросс-платформенная пересадка Л2 ↔ Л1 на одном уровне.' },
    { id: 'frunzenskaya',    name: 'Фрунзенская',                l: 2, x: 410, y: 600, quirk: 'Московский проспект, прямой путь в сторону юга.' },
    { id: 'mosk_vorota',     name: 'Московские ворота',          l: 2, x: 410, y: 642, quirk: 'Выход к Московским Триумфальным воротам.' },
    { id: 'elektrosila',     name: 'Электросила',                l: 2, x: 410, y: 684, quirk: 'Рядом парк Авиаторов и исторический завод.' },
    { id: 'park_pobedy',     name: 'Парк Победы',                l: 2, x: 410, y: 726, quirk: 'Станция закрытого типа («горизонтальный лифт»), выход к Московскому парку Победы.' },
    { id: 'moskovskaya',     name: 'Московская',                 l: 2, x: 410, y: 768, quirk: 'Автобусы прямо в аэропорт Пулково. Станция закрытого типа («горизонтальный лифт»).', car: 'Средний вагон удобнее к выходу на автобусы до Пулково.' },
    { id: 'zvezdnaya',       name: 'Звёздная',                   l: 2, x: 410, y: 810, quirk: 'Станция закрытого типа («горизонтальный лифт»).' },
    { id: 'kupchino',        name: 'Купчино',                    l: 2, x: 410, y: 852, quirk: 'Наземная южная конечная Л2 с пересадкой на электрички.' },

    // ===== Линия 3 (Невско-Василеостровская, зелёная, 12 станций) =====
    { id: 'begovaya',        name: 'Беговая',                    l: 3, x: 95,  y: 265, quirk: 'Западная конечная Л3 у парка 300-летия и Финского залива.' },
    { id: 'zenit',           name: 'Зенит',                      l: 3, x: 95,  y: 315, quirk: 'Станция рядом со стадионом «Газпром Арена» и Лахта Центром, стеклянные двери (горизонтальный лифт).' },
    { id: 'primorskaya',     name: 'Приморская',                 l: 3, x: 145, y: 360, quirk: 'Западная часть Васильевского острова.' },
    { id: 'vasileo',         name: 'Василеостровская',           l: 3, x: 245, y: 392, quirk: 'Станция закрытого типа («горизонтальный лифт»). Утром и вечером очень людно на эскалаторе.' },
    { id: 'gostiny',         name: 'Гостиный двор',              l: 3, x: 465, y: 392, quirk: 'Невский проспект, станция закрытого типа. Переход на «Невский проспект» (Л2).' },
    { id: 'mayakov',         name: 'Маяковская',                 l: 3, x: 565, y: 392, quirk: 'Станция закрытого типа. Переход на «Площадь Восстания» (Л1) и Московский вокзал.' },
    { id: 'pan1',            name: 'Площадь Александра Невского',l: 3, x: 745, y: 455, quirk: 'Рядом Александро-Невская лавра. Переход на Л4.' },
    { id: 'elizarovskaya',   name: 'Елизаровская',               l: 3, x: 775, y: 525, quirk: 'Станция закрытого типа («горизонтальный лифт»).' },
    { id: 'lomonosovskaya',  name: 'Ломоносовская',              l: 3, x: 795, y: 585, quirk: 'Станция закрытого типа («горизонтальный лифт»).' },
    { id: 'proletarskaya',   name: 'Пролетарская',               l: 3, x: 810, y: 645, quirk: 'Глубокая станция с двухкаскадным эскалатором.' },
    { id: 'obukhovo',        name: 'Обухово',                    l: 3, x: 825, y: 705, quirk: 'Выход к железнодорожной платформе Обухово.' },
    { id: 'rybatskoe',       name: 'Рыбацкое',                   l: 3, x: 840, y: 765, quirk: 'Наземная юго-восточная конечная Л3 с пересадкой на электрички.' },

    // ===== Линия 4 (Лахтинско-Правобережная, оранжевая, 9 станций) =====
    { id: 'gorny',           name: 'Горный институт',            l: 4, x: 185, y: 468, quirk: 'Новая западная конечная Л4 (открыта в конце 2024 года) на Васильевском острове, рядом с Севкабель Портом.' },
    { id: 'spasskaya',       name: 'Спасская',                   l: 4, x: 370, y: 452, quirk: 'Тройной пересадочный узел: Спасская (Л4) ↔ Сенная (Л2) ↔ Садовая (Л5).' },
    { id: 'dostoev',         name: 'Достоевская',                l: 4, x: 575, y: 468, quirk: 'Выход рядом с музеем Достоевского. Переход на «Владимирскую» (Л1).' },
    { id: 'ligovsky',        name: 'Лиговский проспект',         l: 4, x: 660, y: 468, quirk: 'Центральный участок оранжевой линии, удобный выход к Лиговскому проспекту.' },
    { id: 'pan2',            name: 'Площадь Александра Невского',l: 4, x: 765, y: 468, quirk: 'Пересадка Л4 ↔ Л3, рядом Александро-Невская лавра.' },
    { id: 'novocherk',       name: 'Новочеркасская',             l: 4, x: 840, y: 430, quirk: 'Симметричный круглый подземный вестибюль с 12 выходами.' },
    { id: 'ladozhskaya',     name: 'Ладожская',                  l: 4, x: 875, y: 380, quirk: 'Прямой выход на Ладожский вокзал.', car: 'К вокзалу удобнее средний вагон.' },
    { id: 'pr_bolshevikov',  name: 'Проспект Большевиков',       l: 4, x: 885, y: 325, quirk: 'Выход к Ледовому дворцу.' },
    { id: 'ul_dybenko',      name: 'Улица Дыбенко',              l: 4, x: 890, y: 270, quirk: 'Восточная конечная оранжевой линии Л4.' },

    // ===== Линия 5 (Фрунзенско-Приморская, фиолетовая, 15 станций) =====
    { id: 'komendant',       name: 'Комендантский проспект',     l: 5, x: 265, y: 120, quirk: 'Северная конечная фиолетовой линии Л5.' },
    { id: 'staraya_derevnya',name: 'Старая Деревня',             l: 5, x: 265, y: 170, quirk: 'Пересадка на электрички к Сестрорецку и Курортному району.' },
    { id: 'krestovsky',      name: 'Крестовский остров',         l: 5, x: 265, y: 220, quirk: 'Выход в Приморский парк Победы и к Диво-Острову.' },
    { id: 'chkalovskaya',    name: 'Чкаловская',                 l: 5, x: 265, y: 270, quirk: 'Петроградская сторона, авиационная тематика оформления.' },
    { id: 'sportivnaya',     name: 'Спортивная',                 l: 5, x: 265, y: 320, quirk: 'Единственная в мире двухэтажная пересадочная станция с траволатором под Невой!' },
    { id: 'admiral',         name: 'Адмиралтейская',             l: 5, x: 315, y: 392, quirk: 'Одна из самых глубоких станций мира (~86 м), двойной эскалатор. Ближайшая к Эрмитажу и Исаакию!', car: 'Ближе к эскалатору — первый/второй вагон.' },
    { id: 'sadovaya',        name: 'Садовая',                    l: 5, x: 390, y: 425, quirk: 'Тройной пересадочный узел: Садовая (Л5) ↔ Сенная (Л2) ↔ Спасская (Л4).' },
    { id: 'zvenig',          name: 'Звенигородская',             l: 5, x: 500, y: 505, quirk: 'Переход на «Пушкинскую» (Л1) и Витебский вокзал.' },
    { id: 'obvodny',         name: 'Обводный канал',             l: 5, x: 560, y: 555, quirk: 'Оформление в индустриальном стиле, рядом автовокзал.' },
    { id: 'volkovskaya',     name: 'Волковская',                 l: 5, x: 600, y: 605, quirk: 'Фрунзенский радиус, переход к наземному транспорту.' },
    { id: 'bukharestskaya',  name: 'Бухарестская',               l: 5, x: 625, y: 655, quirk: 'Южный участок фиолетовой линии Л5.' },
    { id: 'mezhdunarod',     name: 'Международная',              l: 5, x: 645, y: 705, quirk: 'Фрунзенский район, оживлённый торговый узел.' },
    { id: 'pr_slavy',        name: 'Проспект Славы',             l: 5, x: 660, y: 755, quirk: 'Удобный выход к парку Интернационалистов.' },
    { id: 'dunayskaya',      name: 'Дунайская',                  l: 5, x: 675, y: 805, quirk: 'Станция с боковыми платформами.' },
    { id: 'shushary',        name: 'Шушары',                     l: 5, x: 690, y: 855, quirk: 'Наземная южная конечная фиолетовой линии Л5 рядом с депо.' }
  ];

const ST_MAP = {};
  STATIONS.forEach(s => { ST_MAP[s.id] = s; });

  // Sequential track edges (weight = ~2.2 min)
  const LINE_SEQ = {
    1: ['devyatkino','grazhdansky','akademicheskaya','politekh','pl_muzhestva','lesnaya','vyborgskaya','pl_lenina','chernyshev','pl_vosstaniya','vladimirskaya','pushkinskaya','ti1','baltiyskaya','narvskaya','kirov_zavod','avtovo','leninsky','pr_veteranov'],
    2: ['parnas','pr_prosvesh','ozerki','udelnaya','pionerskaya','chernaya_rechka','petrogradskaya','gorkovskaya','nevsky','sennaya','ti2','frunzenskaya','mosk_vorota','elektrosila','park_pobedy','moskovskaya','zvezdnaya','kupchino'],
    3: ['begovaya','zenit','primorskaya','vasileo','gostiny','mayakov','pan1','elizarovskaya','lomonosovskaya','proletarskaya','obukhovo','rybatskoe'],
    4: ['gorny','spasskaya','dostoev','ligovsky','pan2','novocherk','ladozhskaya','pr_bolshevikov','ul_dybenko'],
    5: ['komendant','staraya_derevnya','krestovsky','chkalovskaya','sportivnaya','admiral','sadovaya','zvenig','obvodny','volkovskaya','bukharestskaya','mezhdunarod','pr_slavy','dunayskaya','shushary']
  };

  // All 7 real SPb Metro transfer complexes
  const TRANSFERS = [
    ['pl_vosstaniya','mayakov', 'Переход Л1 ↔ Л3: короткий эскалатор / лестница, рядом Московский вокзал. Вагон: средний (на центр зала).', 3],
    ['vladimirskaya','dostoev', 'Переход Л1 ↔ Л4: переход в торце зала (~3 мин). Вагон: ближе к концу/началу состава по указателям.', 3],
    ['pushkinskaya','zvenig',   'Переход Л1 ↔ Л5: из торца зала (~3 мин), рядом Витебский вокзал.', 3],
    ['ti1','ti2',               'Кросс-платформенная пересадка Л1 ↔ Л2: переход на одном уровне (~1 мин) — просто перейди платформу!', 1.5],
    ['nevsky','gostiny',        'Переход Л2 ↔ Л3: в центре зала или через торцевой эскалатор (~3 мин). Вагон: средний.', 3],
    ['sennaya','sadovaya',      'Тройной узел Л2 ↔ Л5: следи за цветными указателями (~4 мин). Вагон: средний.', 4],
    ['sennaya','spasskaya',     'Тройной узел Л2 ↔ Л4: переход через эскалатор (~4 мин). Вагон: средний.', 4],
    ['sadovaya','spasskaya',    'Тройной узел Л5 ↔ Л4: переход через эскалатор (~4 мин). Вагон: средний.', 4],
    ['pan1','pan2',             'Переход Л3 ↔ Л4: прямой переход (~3 мин), рядом Александро-Невская лавра. Вагон: средний.', 3]
  ];

  // Build adjacency list
  const ADJ = {};
  STATIONS.forEach(s => { ADJ[s.id] = []; });
  Object.entries(LINE_SEQ).forEach(([lid, arr]) => {
    for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i], b = arr[i + 1];
      ADJ[a].push({ to: b, w: 2.3, line: Number(lid), transfer: false });
      ADJ[b].push({ to: a, w: 2.3, line: Number(lid), transfer: false });
    }
  });
  TRANSFERS.forEach(([a, b, note, w]) => {
    ADJ[a].push({ to: b, w, transfer: true, note });
    ADJ[b].push({ to: a, w, transfer: true, note });
  });

  // Populate datalist
  const dl = document.getElementById('v37StationsList');
  if (dl) {
    dl.innerHTML = STATIONS.map(s => `<option value="${s.name}"></option>`).join('');
  }

  function findStationByName(str) {
    const q = String(str || '').trim().toLowerCase();
    if (!q) return null;
    return STATIONS.find(s => s.name.toLowerCase() === q)
      || STATIONS.find(s => s.name.toLowerCase().includes(q))
      || null;
  }

  // Dijkstra with small penalty for line change at cross-platform hubs
  function findRoute(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return null;
    const dist = {};
    const prev = {};
    const visited = new Set();
    STATIONS.forEach(s => { dist[s.id] = Infinity; });
    dist[fromId] = 0;

    while (true) {
      let u = null, best = Infinity;
      for (const s of STATIONS) {
        if (!visited.has(s.id) && dist[s.id] < best) { best = dist[s.id]; u = s.id; }
      }
      if (!u || u === toId) break;
      visited.add(u);

      for (const e of ADJ[u]) {
        const prevEdge = prev[u];
        let cost = e.w;
        if (!e.transfer && prevEdge && !prevEdge.transfer && prevEdge.line !== e.line) {
          cost += 2.0; // cross-platform hub change (e.g. Tech Inst)
        }
        const alt = dist[u] + cost;
        if (alt < dist[e.to]) {
          dist[e.to] = alt;
          prev[e.to] = { from: u, line: e.line || null, transfer: e.transfer, note: e.note || '' };
        }
      }
    }

    if (!prev[toId]) return null;
    const path = [];
    let cur = toId;
    while (cur !== fromId) {
      const p = prev[cur];
      path.push({ from: p.from, to: cur, line: p.line, transfer: p.transfer, note: p.note });
      cur = p.from;
    }
    path.reverse();
    return { path, minutes: Math.round(dist[toId]) };
  }

  // Active state
  let mode = null;
  let activeRoute = null;
  let vx = 0, vy = 0, vw = 640, vh = 460;
  let drag = null;

  function applyVB() { svg.setAttribute('viewBox', `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`); }
  function resetView() { if (mode === 'metro') { vx = 0; vy = 0; vw = 960; vh = 900; } else { vx = 0; vy = 0; vw = 640; vh = 460; } applyVB(); }
  function zoom(factor) {
    const baseW = mode === 'metro' ? 960 : 640;
    const baseH = mode === 'metro' ? 900 : 460;
    const nw = Math.max(220, Math.min(baseW * 1.4, vw * factor));
    const nh = (nw / baseW) * baseH;
    vx += (vw - nw) / 2; vy += (vh - nh) / 2;
    vw = nw; vh = nh;
    applyVB();
  }


  // Auto collision-free label placer using real browser getBBox() metrics
  function resolveSvgLabelOverlaps(svgEl, vbW, vbH) {
    const texts = Array.from(svgEl.querySelectorAll('text[data-lbl="1"]'));
    const placed = [];
    // Reserve circle node positions so labels don't sit directly on dots
    const circles = Array.from(svgEl.querySelectorAll('circle[data-node="1"]')).map(c => {
      const cx = parseFloat(c.getAttribute('cx') || 0);
      const cy = parseFloat(c.getAttribute('cy') || 0);
      const r = parseFloat(c.getAttribute('r') || 5) + 2;
      return { x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r };
    });

    function overlaps(a, b, pad) {
      return !(a.x2 + pad <= b.x1 || a.x1 - pad >= b.x2 || a.y2 + pad <= b.y1 || a.y1 - pad >= b.y2);
    }

    const candidates = [
      [10, 3, 'start'], [-10, 3, 'end'],
      [0, -10, 'middle'], [0, 14, 'middle'],
      [10, -9, 'start'], [-10, -9, 'end'],
      [10, 14, 'start'], [-10, 14, 'end'],
      [18, 3, 'start'], [-18, 3, 'end'],
      [0, -21, 'middle'], [0, 24, 'middle'],
      [20, -16, 'start'], [-20, -16, 'end'],
      [20, 20, 'start'], [-20, 20, 'end'],
      [30, 3, 'start'], [-30, 3, 'end'],
      [0, -32, 'middle'], [0, 35, 'middle'],
      [34, -22, 'start'], [-34, -22, 'end'],
      [34, 26, 'start'], [-34, 26, 'end'],
      [46, 3, 'start'], [-46, 3, 'end'],
      [0, -44, 'middle'], [0, 47, 'middle']
    ];

    texts.forEach(t => {
      const ax = parseFloat(t.dataset.ax || t.getAttribute('x') || 0);
      const ay = parseFloat(t.dataset.ay || t.getAttribute('y') || 0);
      let chosen = null;
      let bestScore = Infinity;

      for (let i = 0; i < candidates.length; i++) {
        const [dx, dy, anch] = candidates[i];
        t.setAttribute('x', (ax + dx).toFixed(1));
        t.setAttribute('y', (ay + dy).toFixed(1));
        t.setAttribute('text-anchor', anch);
        let bb;
        try { bb = t.getBBox(); } catch (_) { break; }
        const box = { x1: bb.x, y1: bb.y, x2: bb.x + bb.width, y2: bb.y + bb.height };
        if (box.x1 < 6 || box.y1 < 6 || box.x2 > vbW - 6 || box.y2 > vbH - 6) continue;
        let hitTxt = 0, hitDot = 0;
        for (const p of placed) if (overlaps(box, p, 2.0)) hitTxt++;
        for (const c of circles) if (overlaps(box, c, 0.5)) hitDot++;
        const score = hitTxt * 1000 + hitDot * 40 + i;
        if (hitTxt === 0 && hitDot === 0) {
          chosen = { dx, dy, anch, box };
          break;
        }
        if (score < bestScore) {
          bestScore = score;
          chosen = { dx, dy, anch, box };
        }
      }

      // If still overlapping, spiral outward to guarantee 0 text overlaps
      if (chosen && placed.some(p => overlaps(chosen.box, p, 1.5))) {
        outer:
        for (let dist = 54; dist <= 160; dist += 14) {
          for (let deg = 0; deg < 360; deg += 30) {
            const rad = deg * Math.PI / 180;
            const dx = Math.cos(rad) * dist;
            const dy = Math.sin(rad) * dist;
            const anch = dx > 12 ? 'start' : dx < -12 ? 'end' : 'middle';
            t.setAttribute('x', (ax + dx).toFixed(1));
            t.setAttribute('y', (ay + dy).toFixed(1));
            t.setAttribute('text-anchor', anch);
            let bb;
            try { bb = t.getBBox(); } catch (_) { break outer; }
            const box = { x1: bb.x, y1: bb.y, x2: bb.x + bb.width, y2: bb.y + bb.height };
            if (box.x1 < 6 || box.y1 < 6 || box.x2 > vbW - 6 || box.y2 > vbH - 6) continue;
            if (!placed.some(p => overlaps(box, p, 2.0))) {
              chosen = { dx, dy, anch, box };
              break outer;
            }
          }
        }
      }

      if (chosen) {
        t.setAttribute('x', (ax + chosen.dx).toFixed(1));
        t.setAttribute('y', (ay + chosen.dy).toFixed(1));
        t.setAttribute('text-anchor', chosen.anch);
        placed.push(chosen.box);
      }
    });
  }

  function renderSmolensk() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const bg = isLight ? '#f1f5f9' : '#0f172a';
    const water = isLight ? '#7dd3fc' : '#0369a1';
    const road = isLight ? '#cbd5e1' : '#334155';
    const park = isLight ? '#bbf7d0' : '#14532d';
    const txt = isLight ? '#0f172a' : '#f1f5f9';
    const muted = isLight ? '#475569' : '#94a3b8';

    vx = 0; vy = 0; vw = 900; vh = 720; applyVB();
    let out = `<rect x="0" y="0" width="900" height="720" fill="${bg}"/>`;
    // Parks
    out += `<ellipse cx="265" cy="405" rx="46" ry="30" fill="${park}" opacity="0.65"/>`;
    out += `<ellipse cx="370" cy="485" rx="34" ry="22" fill="${park}" opacity="0.65"/>`;
    // Winding Dnieper river
    out += `<path d="M 0,250 C 180,190 320,210 470,235 C 620,260 760,215 900,195" fill="none" stroke="${water}" stroke-width="44" stroke-linecap="round"/>`;
    out += `<text data-lbl="1" data-ax="120" data-ay="228" x="120" y="228" font-size="14" fill="${isLight ? '#0c4a6e' : '#bae6fd'}" font-weight="800">р. Днепр</text>`;
    // Bridges
    out += `<line x1="365" y1="185" x2="355" y2="275" stroke="${road}" stroke-width="10"/>`;
    out += `<line x1="560" y1="200" x2="555" y2="290" stroke="${road}" stroke-width="10"/>`;
    // Main arteries
    out += `<path d="M 480,110 L 420,260 L 380,410 L 250,590" fill="none" stroke="${road}" stroke-width="7"/>`;
    out += `<path d="M 380,410 L 545,495 L 700,565" fill="none" stroke="${road}" stroke-width="7"/>`;
    out += `<path d="M 210,395 L 445,365 L 670,340" fill="none" stroke="${road}" stroke-width="5"/>`;
    // Kremlin fortress wall contour
    out += `<polygon points="340,320 520,295 570,395 445,465 315,415" fill="none" stroke="#b45309" stroke-width="4" stroke-dasharray="8,5"/>`;
    // District watermarks
    out += `<text data-lbl="1" data-ax="450" data-ay="100" x="450" y="100" font-size="15" font-weight="800" fill="${muted}" opacity="0.65">Заднепровье</text>`;
    out += `<text data-lbl="1" data-ax="455" data-ay="375" x="455" y="375" font-size="15" font-weight="800" fill="${muted}" opacity="0.55">Центр</text>`;

    // Scaled well-spaced POIs
    const S_COORDS = [
      [445, 360], [380, 410], [370, 485], [265, 405],
      [330, 345], [535, 310], [500, 145], [645, 165],
      [325, 135], [700, 565], [235, 595], [440, 250]
    ];
    SMOLENSK_POI.forEach((p, idx) => {
      const [px, py] = S_COORDS[idx] || [p.x * 1.45, p.y * 1.45];
      const col = p.tag === 'Транспорт' ? '#f59e0b' : p.tag === 'Парк' ? '#22c55e' : '#3b82f6';
      out += `<g class="v36-pin" data-idx="${idx}" style="cursor:pointer;">
        <circle data-node="1" cx="${px}" cy="${py}" r="10" fill="${col}" stroke="#fff" stroke-width="2.5"/>
        <text data-lbl="1" data-ax="${px}" data-ay="${py}" x="${px}" y="${py - 14}" font-size="12.5" font-weight="700" fill="${txt}">${p.name}</text>
      </g>`;
    });
    svg.innerHTML = out;
    resolveSvgLabelOverlaps(svg, 900, 720);
    svg.querySelectorAll('.v36-pin').forEach(g => g.addEventListener('click', ev => {
      ev.stopPropagation();
      const p = SMOLENSK_POI[Number(g.dataset.idx)];
      infoBox.innerHTML = `<strong>${p.name}</strong> (${p.tag})<br>${p.desc}`;
    }));
    infoBox.innerHTML = '<strong>Смоленск (офлайн)</strong>: тапни по точке для ориентиров.';
  }

  function renderSpb() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const bg = isLight ? '#f1f5f9' : '#0f172a';
    const water = isLight ? '#7dd3fc' : '#0369a1';
    const road = isLight ? '#cbd5e1' : '#334155';
    const park = isLight ? '#bbf7d0' : '#14532d';
    const txt = isLight ? '#0f172a' : '#f1f5f9';
    const muted = isLight ? '#475569' : '#94a3b8';

    vx = 0; vy = 0; vw = 960; vh = 760; applyVB();
    let out = `<rect x="0" y="0" width="960" height="760" fill="${bg}"/>`;
    // Gulf of Finland & Neva branches
    out += `<path d="M 0,180 Q 120,240 165,375 Q 120,510 0,580 Z" fill="${water}" opacity="0.85"/>`;
    out += `<path d="M 140,340 Q 290,260 470,295 T 960,260" fill="none" stroke="${water}" stroke-width="52" stroke-linecap="round"/>`;
    out += `<path d="M 145,425 Q 250,480 335,380 L 420,295" fill="none" stroke="${water}" stroke-width="28" stroke-linecap="round"/>`;
    out += `<text data-lbl="1" data-ax="62" data-ay="375" x="62" y="375" font-size="14" fill="${isLight ? '#0c4a6e' : '#bae6fd'}" font-weight="800">Финский залив</text>`;
    out += `<text data-lbl="1" data-ax="760" data-ay="275" x="760" y="275" font-size="14" fill="${isLight ? '#0c4a6e' : '#bae6fd'}" font-weight="800">р. Нева</text>`;
    // Parks
    out += `<ellipse cx="605" cy="300" rx="40" ry="26" fill="${park}" opacity="0.65"/>`;
    out += `<ellipse cx="320" cy="495" rx="34" ry="22" fill="${park}" opacity="0.65"/>`;
    // Islands watermark
    out += `<text data-lbl="1" data-ax="250" data-ay="355" x="250" y="355" font-size="12" font-weight="700" fill="${muted}" opacity="0.75">В.О.</text>`;
    // Drawbridges
    out += `<line x1="435" y1="265" x2="445" y2="330" stroke="${road}" stroke-width="8"/>`;
    out += `<line x1="535" y1="255" x2="545" y2="325" stroke="${road}" stroke-width="8"/>`;
    out += `<line x1="650" y1="245" x2="655" y2="315" stroke="${road}" stroke-width="8"/>`;
    // Nevsky prospekt & major axes
    out += `<path d="M 435,345 L 580,425 L 725,495 L 860,365" fill="none" stroke="${road}" stroke-width="9"/>`;
    out += `<path d="M 415,150 L 435,345 L 355,445 L 185,485" fill="none" stroke="${road}" stroke-width="5"/>`;

    const P_COORDS = [
      [445, 345], [585, 420], [505, 465], [295, 330],
      [165, 495], [320, 495], [420, 145], [465, 225],
      [605, 300], [725, 495], [855, 360], [395, 430]
    ];
    SPB_POI.forEach((p, idx) => {
      const [px, py] = P_COORDS[idx] || [p.x * 1.5, p.y * 1.5];
      const col = p.tag === 'Транспорт' ? '#f59e0b' : p.tag === 'Парк' ? '#22c55e' : p.tag === 'Прогулка' ? '#06b6d4' : '#3b82f6';
      out += `<g class="v36-pin" data-idx="${idx}" style="cursor:pointer;">
        <circle data-node="1" cx="${px}" cy="${py}" r="10" fill="${col}" stroke="#fff" stroke-width="2.5"/>
        <text data-lbl="1" data-ax="${px}" data-ay="${py}" x="${px}" y="${py - 14}" font-size="12" font-weight="700" fill="${txt}">${p.name}</text>
      </g>`;
    });
    svg.innerHTML = out;
    resolveSvgLabelOverlaps(svg, 960, 760);
    svg.querySelectorAll('.v36-pin').forEach(g => g.addEventListener('click', ev => {
      ev.stopPropagation();
      const p = SPB_POI[Number(g.dataset.idx)];
      infoBox.innerHTML = `<strong>${p.name}</strong> (${p.tag})<br>${p.desc}`;
    }));
    infoBox.innerHTML = '<strong>Санкт-Петербург (офлайн)</strong>: тапни по точке для справки.';
  }

  function renderMetro() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const bg = isLight ? '#f8fafc' : '#0b1220';
    const txt = isLight ? '#0f172a' : '#f1f5f9';
    const MW = 1320, MH = 1200;
    vx = 0; vy = 0; vw = MW; vh = MH; applyVB();

    // Scale coordinates cleanly & spread dense center cluster
    const cx0 = 480, cy0 = 450;
    function mx(x) { return 660 + (x - cx0) * 1.38; }
    function my(y) { return 600 + (y - cy0) * 1.32; }

    const routeNodes = new Set();
    const routeEdges = new Set();
    if (activeRoute) {
      activeRoute.path.forEach(seg => {
        routeNodes.add(seg.from); routeNodes.add(seg.to);
        routeEdges.add(`${seg.from}|${seg.to}`);
        routeEdges.add(`${seg.to}|${seg.from}`);
      });
    }
    const dim = !!activeRoute;

    let out = `<rect x="0" y="0" width="${MW}" height="${MH}" fill="${bg}"/>`;

    // Line segments
    Object.entries(LINE_SEQ).forEach(([lid, arr]) => {
      const col = LINE_INFO[lid].color;
      for (let i = 0; i < arr.length - 1; i++) {
        const a = ST_MAP[arr[i]], b = ST_MAP[arr[i + 1]];
        const onPath = routeEdges.has(`${a.id}|${b.id}`);
        out += `<line x1="${mx(a.x)}" y1="${my(a.y)}" x2="${mx(b.x)}" y2="${my(b.y)}" stroke="${onPath ? '#f59e0b' : col}" stroke-width="${onPath ? '7' : '4.5'}" stroke-linecap="round" opacity="${dim ? (onPath ? '1' : '0.2') : '0.9'}"/>`;
      }
    });

    // Transfer connectors
    TRANSFERS.forEach(([aId, bId]) => {
      const a = ST_MAP[aId], b = ST_MAP[bId];
      const onPath = routeEdges.has(`${aId}|${bId}`);
      out += `<line x1="${mx(a.x)}" y1="${my(a.y)}" x2="${mx(b.x)}" y2="${my(b.y)}" stroke="${onPath ? '#f59e0b' : (isLight ? '#334155' : '#94a3b8')}" stroke-width="${onPath ? '6' : '3'}" stroke-dasharray="4,3" opacity="${dim ? (onPath ? '1' : '0.25') : '0.88'}"/>`;
    });

    // Legend
    Object.entries(LINE_INFO).forEach(([lid, li], i) => {
      out += `<circle cx="24" cy="${28 + i * 24}" r="6.5" fill="${li.color}"/>`;
      out += `<text x="38" y="${33 + i * 24}" font-size="13" fill="${txt}" font-weight="800">${li.short}</text>`;
    });

    // Stations
    const isHub = new Set(['pl_vosstaniya','mayakov','nevsky','gostiny','sennaya','sadovaya','spasskaya','vladimirskaya','dostoev','pushkinskaya','zvenig','ti1','ti2','pan1','pan2']);
    STATIONS.forEach(st => {
      const px = mx(st.x), py = my(st.y);
      const onPath = routeNodes.has(st.id);
      const op = dim ? (onPath ? '1' : '0.28') : '1';
      const hub = isHub.has(st.id);
      const r = onPath ? 8.5 : (hub ? 7.2 : 5.4);
      const stroke = onPath ? '#f59e0b' : LINE_INFO[st.l].color;
      out += `<g class="v37-st" data-sid="${st.id}" style="cursor:pointer;" opacity="${op}">
        <circle data-node="1" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="#fff" stroke="${stroke}" stroke-width="${onPath ? 3.5 : 2.5}"/>
        <text data-lbl="1" data-ax="${px.toFixed(1)}" data-ay="${py.toFixed(1)}" x="${(px + 10).toFixed(1)}" y="${(py + 3).toFixed(1)}" font-size="${onPath ? 12.5 : 10.5}" font-weight="${onPath || hub ? 800 : 600}" fill="${txt}">${st.name}</text>
      </g>`;
    });

    svg.innerHTML = out;
    resolveSvgLabelOverlaps(svg, MW, MH);
    svg.querySelectorAll('.v37-st').forEach(g => {
      g.addEventListener('click', ev => {
        ev.stopPropagation();
        const st = ST_MAP[g.dataset.sid];
        if (!st) return;
        const li = LINE_INFO[st.l];
        infoBox.innerHTML = `
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="v37-badge" style="background:${li.color};">${li.short}</span>
            <strong>${st.name}</strong>
          </div>
          <div class="small muted" style="margin-top:4px;">${li.name}</div>
          <div class="v37-st-actions">
            <button type="button" class="ls-btn ls-btn-sm" id="v37SetFrom">Отсюда</button>
            <button type="button" class="ls-btn ls-btn-sm ls-btn-primary" id="v37SetTo">Сюда</button>
          </div>`;
        const b1 = document.getElementById('v37SetFrom');
        const b2 = document.getElementById('v37SetTo');
        if (b1) b1.addEventListener('click', () => { document.getElementById('v37FromInput').value = st.name; });
        if (b2) b2.addEventListener('click', () => { document.getElementById('v37ToInput').value = st.name; buildRouteUI(); });
      });
    });
  }

  function buildRouteUI() {
    const fSt = findStationByName(document.getElementById('v37FromInput').value);
    const tSt = findStationByName(document.getElementById('v37ToInput').value);
    if (!fSt || !tSt) {
      routeCard.classList.remove('hidden');
      routeCard.innerHTML = 'Выбери две реальные станции из списка (например, <strong>Девяткино</strong> и <strong>Адмиралтейская</strong>).';
      return;
    }
    if (fSt.id === tSt.id) {
      routeCard.classList.remove('hidden');
      routeCard.innerHTML = 'Станция отправления и назначения совпадают.';
      return;
    }
    const res = findRoute(fSt.id, tSt.id);
    if (!res) {
      routeCard.classList.remove('hidden');
      routeCard.innerHTML = 'Маршрут не найден.';
      return;
    }
    activeRoute = res;
    renderMetro();

    // Group stops into readable legs + collect transfers and quirks
    const legs = [];
    const transfers = [];
    let stops = 0;
    let prevLine = null;
    res.path.forEach(seg => {
      if (seg.transfer) {
        transfers.push({ from: ST_MAP[seg.from].name, to: ST_MAP[seg.to].name, note: seg.note });
        prevLine = null;
      } else {
        stops++;
        if (prevLine !== seg.line) {
          legs.push({ line: seg.line, start: ST_MAP[seg.from].name, end: ST_MAP[seg.to].name, count: 1 });
          if (prevLine !== null && prevLine !== seg.line) {
            transfers.push({ from: ST_MAP[seg.from].name, to: ST_MAP[seg.from].name, note: `Кросс-платформенная пересадка Л${prevLine} ↔ Л${seg.line} на одном уровне — не перепутай направление!` });
          }
          prevLine = seg.line;
        } else {
          legs[legs.length - 1].end = ST_MAP[seg.to].name;
          legs[legs.length - 1].count++;
        }
      }
    });

    const usedIds = new Set();
    res.path.forEach(s => { usedIds.add(s.from); usedIds.add(s.to); });
    const quirks = [];
    ['devyatkino','admiral','sportivnaya','gorny','avtovo','zenit','ti1','sennaya','sadovaya','spasskaya','pl_vosstaniya','baltiyskaya','pushkinskaya','ladozhskaya','pl_lenina','moskovskaya','vasileo','petrogradskaya','park_pobedy','zvezdnaya','elizarovskaya','lomonosovskaya'].forEach(id => {
      if (usedIds.has(id) && ST_MAP[id]) quirks.push(`<strong>${ST_MAP[id].name}:</strong> ${ST_MAP[id].quirk}`);
    });

    let html = `<div class="v37-route-meta">
      <span>~${res.minutes} мин</span>
      <span>Остановок: ${stops}</span>
      <span>Пересадок: ${transfers.length}</span>
    </div>`;
    const V46_LINE_ENDS = {
      1: ['Девяткино', 'Проспект Ветеранов'],
      2: ['Парнас', 'Купчино'],
      3: ['Беговая', 'Рыбацкое'],
      4: ['Горный институт', 'Улица Дыбенко'],
      5: ['Комендантский проспект', 'Шушары']
    };
    const V46_DIR_FN = (line, startName, endName) => {
      const ends = V46_LINE_ENDS[line];
      if (!ends) return '';
      const sSt = Object.values(ST_MAP).find(s => s.line === line && s.name === startName);
      const eSt = Object.values(ST_MAP).find(s => s.line === line && s.name === endName);
      if (!sSt || !eSt) return `в сторону ${ends[1]}`;
      return (eSt.y >= sSt.y || eSt.x > sSt.x) ? ends[1] : ends[0];
    };
    const V46_WAGON = (endName) => {
      if (['Технологический институт','Площадь Восстания','Маяковская','Гостиный двор','Невский проспект'].includes(endName)) return 'Вагон: средний (ближе к центру зала и переходу)';
      if (['Сенная площадь','Садовая','Спасская'].includes(endName)) return 'Вагон: ближе к концу или середине состава — следи за табличками пересадки';
      if (['Адмиралтейская'].includes(endName)) return 'Вагон: первый/второй (ближе к длинному эскалатору на выход)';
      if (['Ладожская','Московская','Девяткино','Площадь Ленина'].includes(endName)) return 'Вагон: средний — удобный выход к вокзалу/выходу';
      return 'Вагон: средний (оптимально для пересадки и выхода)';
    };
    legs.forEach(lg => {
      const li = LINE_INFO[lg.line];
      const dir = V46_DIR_FN(lg.line, lg.start, lg.end);
      html += `<div class="v46-route-leg"><span class="v37-badge" style="background:${li.color};">${li.short}</span> <strong>${lg.start}</strong> &rarr; <strong>${lg.end}</strong> (${lg.count} ост.)<div class="small muted">Направление: в сторону ст. <strong>«${dir}»</strong></div><span class="v46-wagon-pill">${V46_WAGON(lg.end)}</span></div>`;
    });
    transfers.forEach(tr => {
      html += `<div class="v37-step"><strong>Пересадка (${tr.from}${tr.to !== tr.from ? ' → ' + tr.to : ''}):</strong> ${tr.note}</div>`;
    });
    if (quirks.length) {
      html += `<div class="v37-quirk"><strong>Особенности на пути:</strong><br>${quirks.slice(0, 4).join('<br>')}</div>`;
    }
    html += `<div class="v37-st-actions"><button type="button" class="ls-btn ls-btn-sm ls-btn-primary" id="v38LeaveFromRouteBtn">Посчитать выход</button></div>`;
    routeCard.classList.remove('hidden');
    routeCard.innerHTML = html;
    const lbtn = document.getElementById('v38LeaveFromRouteBtn');
    if (lbtn) lbtn.addEventListener('click', () => { if (window.v38OpenLeaveCalc) window.v38OpenLeaveCalc(res.minutes); });
  }

  document.getElementById('v37BuildRouteBtn').addEventListener('click', buildRouteUI);
  document.getElementById('v37SwapBtn').addEventListener('click', () => {
    const f = document.getElementById('v37FromInput');
    const t = document.getElementById('v37ToInput');
    const tmp = f.value; f.value = t.value; t.value = tmp;
    if (f.value && t.value) buildRouteUI();
  });
  document.getElementById('v37ClearRouteBtn').addEventListener('click', () => {
    activeRoute = null;
    document.getElementById('v37FromInput').value = '';
    document.getElementById('v37ToInput').value = '';
    routeCard.classList.add('hidden');
    renderMetro();
  });

  function showOfflineMode(m) {
    mode = m;
    wmLayerTabs.querySelectorAll('.ls-chip').forEach(c => c.classList.toggle('active', c.dataset.v36Omap === m));
    wmStage.classList.add('hidden');
    wrap.classList.remove('hidden');
    infoBox.classList.remove('hidden');
    routerBox.classList.toggle('hidden', m !== 'metro');
    routeCard.classList.toggle('hidden', m !== 'metro' || !activeRoute);
    resetView();
    if (m === 'smolensk') {
      renderSmolensk();
      updateGuide('smolensk');
      if (wmStatus) wmStatus.textContent = 'Режим: Смоленск (100% офлайн-схема с ориентирами)';
    } else if (m === 'spb') {
      renderSpb();
      updateGuide('spb');
      if (wmStatus) wmStatus.textContent = 'Режим: Санкт-Петербург (100% офлайн-схема)';
    } else if (m === 'metro') {
      renderMetro();
      updateGuide('metro');
      infoBox.innerHTML = '<strong>Метро СПб (линии 1–5, 38 станций, офлайн)</strong>: нажми на любую станцию для особенностей и кнопок «Отсюда / Сюда».';
      if (wmStatus) wmStatus.textContent = 'Режим: Метро СПб, линии 1–5 + маршрутизатор (100% офлайн)';
    }
  }

  function hideOfflineMode() {
    mode = null;
    wrap.classList.add('hidden');
    infoBox.classList.add('hidden');
    routerBox.classList.add('hidden');
    routeCard.classList.add('hidden');
    wmStage.classList.remove('hidden');
    updateGuide('world');
  }

  wmLayerTabs.addEventListener('click', e => {
    const btn = e.target.closest('.ls-chip');
    if (!btn) return;
    if (btn.dataset.v36Omap) showOfflineMode(btn.dataset.v36Omap);
    else if (btn.dataset.wmLayer) {
      wmLayerTabs.querySelectorAll('[data-v36-omap]').forEach(c => c.classList.remove('active'));
      hideOfflineMode();
    }
  });

  document.getElementById('v36OmapZoomIn').addEventListener('click', () => zoom(0.78));
  document.getElementById('v36OmapZoomOut').addEventListener('click', () => zoom(1.25));
  document.getElementById('v36OmapReset').addEventListener('click', resetView);

  let svgPinch = 0, svgTouchStart = null, svgMoved = false, svgTapTarget = null;
  svg.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    if (e.target.closest('.v36-pin') || e.target.closest('.v37-st')) return;
    e.preventDefault(); e.stopPropagation();
    drag = { x: e.clientX, y: e.clientY, vx, vy };
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerType === 'touch') return;
    e.preventDefault(); e.stopPropagation();
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    vx = drag.vx - (e.clientX - drag.x) * (vw / r.width);
    vy = drag.vy - (e.clientY - drag.y) * (vh / r.height);
    applyVB();
  });
  const endSvgPtr = e => {
    if (e.pointerType === 'touch') return;
    if (drag) { e.stopPropagation(); drag = null; }
  };
  svg.addEventListener('pointerup', endSvgPtr);
  svg.addEventListener('pointercancel', endSvgPtr);
  svg.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      svgTapTarget = e.target.closest('.v36-pin, .v37-st');
      svgTouchStart = { x: t.clientX, y: t.clientY, vx, vy };
      svgMoved = false; svgPinch = 0;
      e.preventDefault(); e.stopPropagation();
    } else if (e.touches.length >= 2) {
      svgTouchStart = null; svgTapTarget = null; svgMoved = true;
      svgPinch = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
      e.preventDefault(); e.stopPropagation();
    }
  }, { passive: false });
  svg.addEventListener('touchmove', e => {
    e.preventDefault(); e.stopPropagation();
    if (e.touches.length === 1 && svgTouchStart) {
      const t = e.touches[0];
      const dx = t.clientX - svgTouchStart.x, dy = t.clientY - svgTouchStart.y;
      if (Math.hypot(dx, dy) >= 8) svgMoved = true;
      if (svgMoved) {
        const r = svg.getBoundingClientRect();
        if (r.width && r.height) {
          vx = svgTouchStart.vx - dx * (vw / r.width);
          vy = svgTouchStart.vy - dy * (vh / r.height);
          applyVB();
        }
      }
    } else if (e.touches.length >= 2) {
      const d = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
      if (svgPinch > 10 && d > 10) {
        zoom(svgPinch / d);
      }
      svgPinch = d;
    }
  }, { passive: false });
  svg.addEventListener('touchend', e => {
    e.stopPropagation();
    if (e.touches.length === 0) {
      if (!svgMoved && svgTapTarget) {
        svgTapTarget.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
      svgTouchStart = null; svgTapTarget = null; svgPinch = 0; svgMoved = false;
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      svgPinch = 0; svgTapTarget = null; svgMoved = true;
      svgTouchStart = { x: t.clientX, y: t.clientY, vx, vy };
    }
  }, { passive: false });
  svg.addEventListener('touchcancel', e => {
    e.stopPropagation();
    svgTouchStart = null; svgTapTarget = null; svgPinch = 0; svgMoved = false;
  }, { passive: false });
  svg.addEventListener('wheel', e => {
    e.preventDefault(); e.stopPropagation();
    zoom(e.deltaY < 0 ? 0.85 : 1.18);
  }, { passive: false });

  updateGuide('world');

  window.v36OpenMapMode = function (m) {
    if (typeof setView === 'function') setView('worldmap');
    else document.querySelector('[data-nav="worldmap"]')?.click();
    setTimeout(() => showOfflineMode(m), 60);
  };
})();

})();
