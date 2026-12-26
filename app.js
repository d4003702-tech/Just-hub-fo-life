(() => {
'use strict';

const STORE_KEY = 'personal_hub_v8_state';
const MAX_3D = 250;

const $ = id => document.getElementById(id);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const _lazyModPromises = {};
function loadLazyModule(name) {
  if (_lazyModPromises[name]) return _lazyModPromises[name];
  _lazyModPromises[name] = new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = `./modules/${name}.js`;
    sc.async = true;
    sc.onload = () => resolve(true);
    sc.onerror = (err) => { delete _lazyModPromises[name]; reject(err); };
    document.head.appendChild(sc);
  }).catch(() => false);
  return _lazyModPromises[name];
}

let _leisureDbPromise = null;
function loadLeisureData() {
  if (window.__PH_LEISURE_DB) return Promise.resolve(window.__PH_LEISURE_DB);
  if (_leisureDbPromise) return _leisureDbPromise;
  if (typeof fetch !== 'function') return Promise.resolve({ tags: [], ideas: [], movies: [] });
  _leisureDbPromise = fetch('./data/leisure-db.json')
    .then(r => (r && r.ok) ? r.json() : null)
    .then(obj => {
      if (obj && typeof obj === 'object') {
        window.__PH_LEISURE_DB = obj;
        window.__PH_V49_MOVIES = obj.movies || [];
      }
      return window.__PH_LEISURE_DB || { tags: [], ideas: [], movies: [] };
    })
    .catch(() => ({ tags: [], ideas: [], movies: [] }));
  return _leisureDbPromise;
}

/* ---------- Defaults ---------- */
const OFP_DATA = {
  A: {
    desc: 'База: ноги, отжимания, корпус',
    items: [
      { id: 'a1', t: 'Разминка суставов и лёгкий бег на месте', m: '5 мин' },
      { id: 'a2', t: 'Приседания (темп 3-1-1)', m: '3 x 15' },
      { id: 'a3', t: 'Отжимания от пола', m: '3 x 12-15' },
      { id: 'a4', t: 'Выпады на каждую ногу', m: '3 x 10' },
      { id: 'a5', t: 'Планка классическая', m: '3 x 45с' },
      { id: 'a6', t: 'Растяжка плеч и ног', m: '3 мин' }
    ]
  },
  B: {
    desc: 'Спина, баланс и выносливость',
    items: [
      { id: 'b1', t: 'Разминка + вращения плеч', m: '5 мин' },
      { id: 'b2', t: 'Подтягивания / австралийские тяги', m: '3 x 8-10' },
      { id: 'b3', t: 'Лодочка (гиперэкстензия на полу)', m: '3 x 15' },
      { id: 'b4', t: 'Отжимания узким хватом', m: '3 x 10' },
      { id: 'b5', t: 'Боковая планка (обе стороны)', m: '2 x 35с' },
      { id: 'b6', t: 'Скручивания на пресс', m: '3 x 18' }
    ]
  },
  C: {
    desc: 'Взрывная сила, плечевой пояс, заминка',
    items: [
      { id: 'c1', t: 'Разминка + прыжки джампинг-джек', m: '5 мин' },
      { id: 'c2', t: 'Выпрыгивания из полуприседа', m: '3 x 10' },
      { id: 'c3', t: 'Бёрпи в ровном темпе', m: '3 x 8' },
      { id: 'c4', t: 'Скалолаз (mountain climbers)', m: '3 x 30с' },
      { id: 'c5', t: 'Стульчик у стены', m: '2 x 45с' },
      { id: 'c6', t: 'Дыхание и заминка', m: '3 мин' }
    ]
  }
};

const SPB_DEFAULT_CATS = [
  { id: 'bambu', name: 'Bambu Lab A1 (до отъезда)', items: [
    'Обесточить принтер и вынуть вилку',
    'Выгрузить филамент или убрать в пакет с силикагелем',
    'Очистить пластину PEI',
    'Проверить, что печать не поставлена в очередь'
  ]},
  { id: 'docs', name: 'Документы и деньги', items: [
    'Паспорт / свидетельство о рождении',
    'Билет на поезд (скан + офлайн в телефоне)',
    'Полис ОМС',
    'Банковская карта + немного наличных'
  ]},
  { id: 'tech', name: 'Техника и питание', items: [
    'iPhone 15 + кабель USB-C и адаптер',
    'Повербанк (заряжен на 100%)',
    'DualSense + кабель USB-C (проверить заряд и BT)',
    'Delta: проверить ROM и сохранения',
    'Наушники WH-CH720N + кабель',
    'Запасной короткий кабель USB-C'
  ]},
  { id: 'clothes', name: 'Зимняя одежда', items: [
    'Тёплая куртка / парка',
    'Термобельё',
    'Толстовка / свитер',
    'Тёплые штаны / джинсы',
    'Шапка, шарф и перчатки',
    'Носки (тёплые + обычные, 4 пары)',
    'Сменная футболка / бельё',
    'Обувь по погоде (влагозащита)'
  ]},
  { id: 'hygiene', name: 'Гигиена и аптечка', items: [
    'Зубная щётка и паста',
    'Дезодорант',
    'Влажные и сухие салфетки',
    'Бальзам для губ',
    'Пластырь, обезболивающее, от горла'
  ]},
  { id: 'train', name: 'В поезд (рюкзак)', items: [
    'Бутылка воды',
    'Перекус в дорогу',
    'Маска для сна / беруши (по желанию)',
    'Удобные носки или тапочки',
    'Зарядить телефон до 100%'
  ]}
];

const PRE_EXIT_DEFAULT = [
  'Закрыть окна и проверить свет',
  'Вынести мусор',
  'Выключить ПК и принтер Bambu Lab A1',
  'Взять паспорт, билет, ключи, телефон и карту',
  'Надеть повербанк и наушники в рюкзак'
];

const REF_ITEMS = [
  { t: 'iPhone 15', tags: 'iphone ios батарея зарядка usb-c камера', body: '<ul><li>Разъём USB-C: поддерживается зарядка до 20-27 Вт и подключение флешек.</li><li>Оптимизация заряда: лимит 80% в Настройки -> Аккумулятор -> Зарядка.</li><li>Скриншот: Боковая + Громкость вверх. Экстренный сброс: Гр+, Гр-, удерживать Боковую.</li></ul>' },
  { t: 'DualSense + Delta (iOS)', tags: 'dualsense геймпад bt bluetooth delta эмулятор', body: '<ul><li>Режим сопряжения DualSense: удерживать Create + PS до быстрого мигания синим.</li><li>На iPhone подключить в Bluetooth, затем проверить стики и курки во вкладке Утилиты -> Геймпад.</li><li>В Delta включить резервное копирование сохранений (Sync) до поездки.</li></ul>' },
  { t: 'Bambu Lab A1', tags: 'bambu a1 3d печать pla petg tpu пластина', body: '<ul><li>PLA: сопло 210-220°C, стол 55-65°C. Хорош для визуала и быстрых деталей.</li><li>PETG: сопло 240-255°C, стол 70-80°C. Прочнее, не плывёт от тепла, лучше под винты.</li><li>TPU: 220-235°C, низкая скорость, сушить перед печатью.</li><li>Перед отъездом: выгрузить нить, закрыть в пакет с силикагелем, выдернуть питание.</li></ul>' },
  { t: 'ОФП и отдых', tags: 'офп тренировка отдых таймер день а б в', body: '<ul><li>Базовый отдых между подходами: 60-90 секунд; на сложных подходах 120 секунд.</li><li>Двойной тап по цифрам таймера ставит паузу или продолжает отсчёт.</li><li>Кнопка Авто 60с запускает таймер сразу при отметке упражнения.</li></ul>' },
  { t: 'Формулы (алгебра и логика)', tags: 'формулы алгебра логика not and or де морган квадрат', body: '<ul><li>ФСУ: (a+b)² = a² + 2ab + b², (a-b)² = a² - 2ab + b², a²-b² = (a-b)(a+b).</li><li>Дискриминант: D = b² - 4ac, корни: (-b ± sqrt(D)) / (2a).</li><li>Де Морган: NOT (A AND B) = NOT A OR NOT B; NOT (A OR B) = NOT A AND NOT B.</li><li>Приоритет логики: скобки -> NOT -> AND -> OR.</li></ul>' },
  { t: 'Жесты и горячие клавиши (3D)', tags: 'жесты клавиши 3d песочница undo redo', body: '<ul><li>Перетаскивание мышью/пальцем: вращение камеры (инструмент Выбрать или вне объекта).</li><li>Колёсико / щипок: масштаб.</li><li><span class="kbd">Ctrl+Z</span> / <span class="kbd">Ctrl+Y</span>: отмена и повтор в 3D.</li><li><span class="kbd">Delete</span>: удалить выбранный объект. <span class="kbd">R</span>: поворот на 45°.</li></ul>' },
  { t: 'Установка как PWA', tags: 'pwa офлайн manifest sw.js iphone safari', body: '<ul><li>Скачай manifest.json, icon.png и sw.js из блока выше в одну папку с index.html.</li><li>Размести папку на HTTPS (или localhost). На iPhone в Safari: Поделиться -> На экран Домой.</li><li>Версия кэша сервис-воркера: <span class="mono">personal-hub-v4.5</span>.</li></ul>' }
];

const TROPHIES = [
  { id: 'first_open',    tier: 'bronze', name: 'Первый вход',      desc: 'Открыть Личный хаб.' },
  { id: 'theme_switch',  tier: 'bronze', name: 'По вкусу',         desc: 'Переключить тему или цвет акцента.' },
  { id: 'weather_sync',  tier: 'bronze', name: 'Сводка с неба',    desc: 'Загрузить погоду для Смоленска или СПб.' },
  { id: 'ofp_first',     tier: 'bronze', name: 'Первая отметка',   desc: 'Отметить любое упражнение в ОФП.' },
  { id: 'ofp_day_done',  tier: 'silver', name: 'День закрыт',      desc: 'Выполнить все упражнения в одном из дней А/Б/В.' },
  { id: 'ofp_week_done', tier: 'gold',   name: 'Полная неделя',    desc: 'Закрыть все три дня ОФП (А, Б и В).' },
  { id: 'timer_done',    tier: 'bronze', name: 'Передышка',        desc: 'Дождаться окончания таймера отдыха.' },
  { id: 'spb_first',     tier: 'bronze', name: 'На старт',         desc: 'Отметить первую вещь в сборах в Питер.' },
  { id: 'spb_half',      tier: 'silver', name: 'Половина сумки',   desc: 'Собрать минимум 50% вещей в Питер.' },
  { id: 'spb_full',      tier: 'gold',   name: 'Готов к поезду',   desc: 'Отметить 100% вещей в списке в Питер.' },
  { id: 'spb_custom',    tier: 'bronze', name: 'Свой пункт',       desc: 'Добавить свою вещь в список сборов.' },
  { id: 'snd_play',      tier: 'bronze', name: 'Фоновый режим',    desc: 'Включить любой генератор звука.' },
  { id: 'calc_used',     tier: 'bronze', name: 'Точный расчёт',    desc: 'Выбрать пресет материала в калькуляторе 3D.' },
  { id: 'logic_streak5', tier: 'silver', name: 'Чистая логика',    desc: 'Дать 5 верных ответов подряд в алгебре логики.' },
  { id: 'breath_cycle',  tier: 'bronze', name: 'Ровное дыхание',   desc: 'Завершить 1 цикл дыхания.' },
  { id: 's3d_build',     tier: 'silver', name: 'Строитель',        desc: 'Поставить минимум 15 объектов в 3D-песочнице.' },
  { id: 's3d_export',    tier: 'bronze', name: 'В файл',           desc: 'Экспортировать сцену в .obj.' },
  { id: 'circuit_first', tier: 'bronze', name: 'Замкнул цепь',     desc: 'Пройти первый уровень в «Схеме».' },
  { id: 'circuit_5',     tier: 'silver', name: 'Инженер',          desc: 'Пройти 5 уровней в «Схеме».' },
  { id: 'circuit_5x5',   tier: 'gold',   name: 'Высокое напряжение', desc: 'Пройти уровень 5x5 в «Схеме».' },
  { id: 'grades_used',   tier: 'bronze', name: 'Аналитик',         desc: 'Посчитать средний балл в калькуляторе оценок.' },
  { id: 'pomo_done',     tier: 'bronze', name: 'Фокус 15+',        desc: 'Завершить цикл Таймера учёбы.' },
  { id: 'base_used',     tier: 'bronze', name: 'Мастер систем',    desc: 'Перевести число в конвертере систем счисления.' },
  { id: 'quad_used',     tier: 'bronze', name: 'Дискриминант',     desc: 'Решить квадратное уравнение.' },
  { id: 'anti_bored',    tier: 'bronze', name: 'Против скуки',     desc: 'Воспользоваться кнопкой «Мне скучно».' },
  { id: 'streak_3',      tier: 'silver', name: 'Три дня подряд',   desc: 'Серия активности 3 дня.' },
  { id: 'streak_7',      tier: 'gold',   name: 'Неделя в деле',    desc: 'Серия активности 7 дней.' },
  { id: 'tr_used',       tier: 'bronze', name: 'Полиглот',         desc: 'Перевести слово или фразу в Переводчике RU/EN/FR.' },
  { id: 'pw_gen',        tier: 'bronze', name: 'Криптостойкий',    desc: 'Сгенерировать пароль длиной от 6 до 32 символов.' },
  { id: 'qr_made',       tier: 'bronze', name: 'В матрицу',        desc: 'Создать QR-код для текста, URL или Wi-Fi.' },
  { id: 'net_wiki',      tier: 'bronze', name: 'Сетевой инженер',  desc: 'Открыть любую статью о сетях, роутерах или Bluetooth.' },
  { id: 'pcb_boot',      tier: 'silver', name: 'Сборщик плат',     desc: 'Собрать и запустить 3D-материнскую плату (пройти POST).' },
  { id: 'pcb_cool',      tier: 'silver', name: 'Охлаждён и жив',   desc: 'Запустить 3D-плату ПК с термопастой и кулером без перегрева и КЗ.' },
  { id: 'shelf_critic',  tier: 'bronze', name: 'Критик',           desc: 'Поставить оценку и записать послевкусие фильму или аниме на Полке.' },
  { id: 'platinum',      tier: 'plat',   name: 'Платина хаба',     desc: 'Открыть все остальные 34 кубка.' }
];

const PALETTE = ['#d9534f','#e09132','#d8b740','#5ba35a','#3d91c9','#5d6cd6','#9b6ec2','#c4c8d0','#6e7782','#3f4650'];

const DEFAULT_HOME_ORDER = ['now', 'qnote', 'week', 'sleep', 'cal', 'walk', 'sched', 'weather'];
const HOME_CARD_LABELS = {
  now: 'Сейчас',
  qnote: 'Заметки',
  week: 'Активность',
  sleep: 'Сон',
  cal: 'Календарь',
  walk: 'Прогулки',
  sched: 'Расписание',
  weather: 'Погода'
};
function normalizeHomeOrder(arr) {
  const valid = new Set(DEFAULT_HOME_ORDER);
  const out = [];
  if (Array.isArray(arr)) {
    for (const k of arr) {
      if (typeof k === 'string' && valid.has(k) && !out.includes(k)) out.push(k);
    }
  }
  for (const k of DEFAULT_HOME_ORDER) {
    if (!out.includes(k)) out.push(k);
  }
  return out;
}

function createDefaultState() {
  return {
    theme: 'dark',
    accent: 'blue',
    uiSound: false,
    cdTarget: 'spb',
    weatherCity: 'smolensk',
    weatherCache: {},
    lastView: 'home',
    activeTool: 'sound',
    toolFavs: [],
    convCat: 'len',
    randList: '',
    spoolPresets: [],
    projects: [],
    projFilter: 'all',
    walkLog: [],
    walkMode: 'km',
    sleepStart: null,
    sleepLog: [],
    cheatTab: 'alg',
    customStats: [],
    vacationMode: false,
    vacationFrom: '2026-12-26',
    vacationTo: '2027-01-11',
    travelMode: false,
    soundWakeLock: false,
    countdowns: [
      { id: 'spb', title: 'Питер 28.12', label: 'До поездки в Питер', date: '2026-12-28', annual: false },
      { id: 'bday', title: 'ДР 20.01', label: 'До дня рождения', date: '2027-01-20', annual: true }
    ],
    activeTripId: 'spb',
    trips: null,
    calTasks: {},
    spbCatFilter: 'all',
    refQuery: '',
    grades: '',
    gradeThresh: 0.5,
    pomoCycles: 0,
    streakDays: 0,
    streakLastDate: '',
    streakFreezeUsedDate: '',
    xp: 0,
    weekActivity: {},
    schedule: { 1: 'Разговоры о неважном\nВероятность и статистика\nТехнология\nАнглийский язык\nФизика\nРусский язык\nБиология', 2: 'История\nМузыка\nАлгебра\nФизра\nАнглийский язык\nРусский язык\nЛитература', 3: 'Русский язык\nХимия\nФизика\nАлгебра\nГеометрия\nИнформатика\nОБЗР', 4: 'География\nИстория\nАлгебра\nФизра\nБиология\nРусский язык\nАнглийский язык', 5: 'Литература\nГеометрия\nХимия\nИстория\nАлгебра\nГеография' },
    quickNotes: [],
    quickNoteDraft: '',
    homeCollapsed: {},
    homeOrder: DEFAULT_HOME_ORDER.slice(),
    lastBackupAt: null,
    wikiFavs: [],
    wikiPinned: [],
    wikiCustom: [],
    wikiRecent: [],
    wikiStatus: {},
    circuitSize: 4,
    circuitSolved: 0,
    circuitBest: 0,
    ofpDay: 'A',
    ofpDone: {},
    ofpHidden: {},
    ofpAuto60: false,
    spbItems: SPB_DEFAULT_CATS.map(c => ({
      id: c.id,
      name: c.name,
      open: c.id === 'bambu' || c.id === 'docs',
      items: c.items.map((t, i) => ({ id: `${c.id}_${i}`, t, done: false }))
    })),
    spbHideDone: false,
    spbNotes: '',
    preExitDone: {},
    noteText: '',
    noteTs: 0,
    noteAuto24: false,
    trophies: {},
    s3dScene: null
  };
}

let state = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return createDefaultState();
    const p = JSON.parse(raw);
    const d = createDefaultState();
    return Object.assign(d, p, {
      ofpDone: p.ofpDone || {},
      ofpHidden: p.ofpHidden || {},
      preExitDone: p.preExitDone || {},
      trophies: p.trophies || {},
      weatherCache: p.weatherCache || {},
      toolFavs: Array.isArray(p.toolFavs) ? p.toolFavs.filter(x => typeof x === 'string') : [],
      weekActivity: p.weekActivity && typeof p.weekActivity === 'object' ? p.weekActivity : {},
      schedule: (() => { const s = Object.assign({}, d.schedule); if (p.schedule && typeof p.schedule === 'object') { [1, 2, 3, 4, 5].forEach(k => { if (typeof p.schedule[k] === 'string' && p.schedule[k].trim()) s[k] = p.schedule[k]; }); } return s; })(),
      quickNotes: Array.isArray(p.quickNotes) ? p.quickNotes : [],
      quickNoteDraft: typeof p.quickNoteDraft === 'string' ? p.quickNoteDraft : '',
      spoolPresets: Array.isArray(p.spoolPresets) ? p.spoolPresets : [],
      projects: Array.isArray(p.projects) ? p.projects : [],
      walkLog: Array.isArray(p.walkLog) ? p.walkLog : [],
      sleepStart: typeof p.sleepStart === 'number' && Number.isFinite(p.sleepStart) ? p.sleepStart : null,
      sleepLog: Array.isArray(p.sleepLog) ? p.sleepLog : [],
      customStats: Array.isArray(p.customStats) ? p.customStats : [],
      vacationMode: Boolean(p.vacationMode),
      vacationFrom: typeof p.vacationFrom === 'string' ? p.vacationFrom : d.vacationFrom,
      vacationTo: typeof p.vacationTo === 'string' ? p.vacationTo : d.vacationTo,
      travelMode: Boolean(p.travelMode),
      soundWakeLock: Boolean(p.soundWakeLock),
      countdowns: Array.isArray(p.countdowns) && p.countdowns.length ? p.countdowns : d.countdowns,
      activeTripId: typeof p.activeTripId === 'string' && p.activeTripId ? p.activeTripId : 'spb',
      trips: Array.isArray(p.trips) && p.trips.length ? p.trips : null,
      calTasks: p.calTasks && typeof p.calTasks === 'object' && !Array.isArray(p.calTasks) ? p.calTasks : {},
      homeCollapsed: p.homeCollapsed && typeof p.homeCollapsed === 'object' ? p.homeCollapsed : {},
      homeOrder: normalizeHomeOrder(p.homeOrder),
      lastBackupAt: typeof p.lastBackupAt === 'number' && Number.isFinite(p.lastBackupAt) ? p.lastBackupAt : null,
      wikiFavs: Array.isArray(p.wikiFavs) ? p.wikiFavs.filter(x => typeof x === 'string') : [],
      wikiPinned: Array.isArray(p.wikiPinned) ? p.wikiPinned.filter(x => typeof x === 'string') : [],
      wikiCustom: Array.isArray(p.wikiCustom) ? p.wikiCustom : [],
      wikiRecent: Array.isArray(p.wikiRecent) ? p.wikiRecent.filter(x => typeof x === 'string').slice(0, 7) : [],
      wikiStatus: p.wikiStatus && typeof p.wikiStatus === 'object' && !Array.isArray(p.wikiStatus) ? p.wikiStatus : {},
      spbItems: Array.isArray(p.spbItems) && p.spbItems.length ? p.spbItems : d.spbItems
    });
  } catch (e) {
    return createDefaultState();
  }
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
}

/* ---------- Audio (lazy Web Audio) ---------- */
let uiCtx = null;
function getCtx() {
  if (!uiCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) uiCtx = new AC();
  }
  if (uiCtx && uiCtx.state === 'suspended') {
    uiCtx.resume().catch(() => {});
  }
  return uiCtx;
}
function playBeep(freq = 660, dur = 0.12, gainVal = 0.06) {
  const ctx = getCtx(); if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(gainVal, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}
function playClick() {
  if (!state.uiSound) return;
  playBeep(520, 0.03, 0.02);
}
function playTrophyChime() {
  playBeep(784, 0.14, 0.055);
  setTimeout(() => playBeep(1046, 0.24, 0.055), 95);
}

/* ---------- Toast & Confetti ---------- */
function attachSwipeDismiss(el, opts = {}) {
  const onDismiss = opts.onDismiss || (() => {});
  const onHoldStart = opts.onHoldStart || null;
  const onHoldEnd = opts.onHoldEnd || null;
  const allowTapDismiss = !!opts.allowTapDismiss;
  let sx = 0, sy = 0, dx = 0, dy = 0, active = false, pointerId = null, dismissed = false;

  el.addEventListener('pointerdown', e => {
    if (dismissed) return;
    if (e.target.closest('button, a, input')) return;
    active = true;
    pointerId = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
    dx = 0; dy = 0;
    el.style.transition = 'none';
    if (onHoldStart) onHoldStart();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });
  el.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== pointerId || dismissed) return;
    dx = e.clientX - sx;
    dy = e.clientY - sy;
    const clampedY = Math.min(24, dy);
    const dist = Math.max(Math.abs(dx) / 140, Math.max(0, -clampedY) / 70);
    el.style.transform = `translate(${dx}px, ${clampedY}px)`;
    el.style.opacity = String(Math.max(0.2, 1 - dist * 0.8));
  });
  const finish = e => {
    if (!active || (e && e.pointerId !== pointerId)) return;
    active = false;
    pointerId = null;
    if (dismissed) return;
    const swipedUp = dy < -34;
    const swipedSide = Math.abs(dx) > 56;
    const tapped = allowTapDismiss && Math.abs(dx) < 8 && Math.abs(dy) < 8;
    if (swipedUp || swipedSide || tapped) {
      dismissed = true;
      el.style.transition = 'transform 180ms ease, opacity 180ms ease';
      if (swipedUp) el.style.transform = `translate(${dx}px, -90px)`;
      else if (swipedSide) el.style.transform = `translate(${dx > 0 ? 180 : -180}px, ${dy}px)`;
      else el.style.transform = 'translateY(-12px)';
      el.style.opacity = '0';
      setTimeout(onDismiss, 170);
      return;
    }
    el.style.transition = 'transform 160ms ease, opacity 160ms ease';
    el.style.transform = '';
    el.style.opacity = '';
    if (onHoldEnd) onHoldEnd();
  };
  el.addEventListener('pointerup', finish);
  el.addEventListener('pointercancel', finish);
}

function toast(title, sub = '', tier = '') {
  const wrap = $('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  const icColor = tier ? `tier-${tier}` : '';
  el.innerHTML = `<svg class="ic ic-sm ${icColor}" viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/></svg><div class="grow"><div style="font-weight:600">${esc(title)}</div>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div>`;
  wrap.appendChild(el);
  let removed = false;
  let timer = 0;
  let remaining = 3000;
  let startedAt = Date.now();
  const dismiss = () => {
    if (removed) return;
    removed = true;
    if (timer) { clearTimeout(timer); timer = 0; }
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 180);
  };
  const schedule = ms => {
    if (timer) clearTimeout(timer);
    startedAt = Date.now();
    remaining = Math.max(400, ms);
    timer = setTimeout(dismiss, remaining);
  };
  attachSwipeDismiss(el, {
    allowTapDismiss: true,
    onDismiss: () => {
      if (removed) return;
      removed = true;
      if (timer) { clearTimeout(timer); timer = 0; }
      el.remove();
    },
    onHoldStart: () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      remaining = Math.max(400, remaining - (Date.now() - startedAt));
    },
    onHoldEnd: () => {
      if (!removed) schedule(remaining);
    }
  });
  schedule(3000);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

let confRaf = 0;
function burstConfetti() {
  const cv = $('confettiCanvas');
  const ctx = cv.getContext('2d');
  cv.width = window.innerWidth; cv.height = window.innerHeight;
  cv.style.display = 'block';
  const colors = ['#3b82f6','#16a34a','#d4a63a','#e05252','#a8b2be'];
  const parts = Array.from({ length: 40 }, () => ({
    x: cv.width * (0.25 + Math.random() * 0.5),
    y: 40,
    vx: (Math.random() - 0.5) * 6,
    vy: Math.random() * 3 + 2,
    s: 4 + Math.random() * 4,
    c: colors[(Math.random() * colors.length) | 0],
    life: 1
  }));
  cancelAnimationFrame(confRaf);
  function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    let alive = false;
    for (const p of parts) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.018;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.s, p.s * 0.7);
    }
    ctx.globalAlpha = 1;
    if (alive) confRaf = requestAnimationFrame(tick);
    else cv.style.display = 'none';
  }
  confRaf = requestAnimationFrame(tick);
}

/* ---------- Undo Toast (replaces confirm) ---------- */
let undoTimer = 0, undoFn = null, undoRemaining = 0, undoStartedAt = 0, undoTotalMs = 4500;
function hideUndo() {
  if (undoTimer) { clearTimeout(undoTimer); undoTimer = 0; }
  undoFn = null;
  const ub = $('undoBar');
  ub.style.transition = '';
  ub.style.transform = '';
  ub.style.opacity = '';
  ub.classList.add('hidden');
}
function startUndoTimer(ms) {
  if (undoTimer) clearTimeout(undoTimer);
  const bar = $('undoProg');
  undoTotalMs = Math.max(4500, undoTotalMs);
  undoRemaining = Math.max(400, ms);
  undoStartedAt = Date.now();
  const ratio = Math.min(1, undoRemaining / undoTotalMs);
  bar.style.transition = 'none';
  bar.style.transform = `scaleX(${ratio})`;
  void bar.offsetWidth;
  bar.style.transition = `transform ${undoRemaining}ms linear`;
  bar.style.transform = 'scaleX(0)';
  undoTimer = setTimeout(hideUndo, undoRemaining);
}
function showUndo(msg, fn, ms = 4500) {
  hideUndo();
  undoFn = fn;
  undoTotalMs = ms;
  $('undoMsg').textContent = msg;
  $('undoBar').classList.remove('hidden');
  startUndoTimer(ms);
}
attachSwipeDismiss($('undoBar'), {
  allowTapDismiss: false,
  onDismiss: hideUndo,
  onHoldStart: () => {
    if (!undoTimer) return;
    clearTimeout(undoTimer);
    undoTimer = 0;
    undoRemaining = Math.max(400, undoRemaining - (Date.now() - undoStartedAt));
    const bar = $('undoProg');
    bar.style.transition = 'none';
    bar.style.transform = `scaleX(${Math.min(1, undoRemaining / undoTotalMs)})`;
  },
  onHoldEnd: () => {
    if (undoFn) startUndoTimer(undoRemaining);
  }
});
if ($('swUpdateBanner')) {
  attachSwipeDismiss($('swUpdateBanner'), {
    allowTapDismiss: false,
    onDismiss: () => {
      const b = $('swUpdateBanner');
      b.style.transition = '';
      b.style.transform = '';
      b.style.opacity = '';
      b.classList.add('hidden');
    }
  });
}
$('undoBtn').addEventListener('click', () => {
  const fn = undoFn;
  hideUndo();
  if (fn) { fn(); playClick(); toast('Отменено'); }
});

/* ---------- Confirm Modal ---------- */
let confirmCb = null;
function openConfirm(title, body, cb) {
  $('confirmTitle').textContent = title;
  $('confirmBody').textContent = body;
  confirmCb = cb;
  $('confirmModal').classList.remove('hidden');
}
$('confirmCancel').addEventListener('click', () => { $('confirmModal').classList.add('hidden'); confirmCb = null; });
$('confirmOk').addEventListener('click', () => {
  const fn = confirmCb;
  $('confirmModal').classList.add('hidden');
  confirmCb = null;
  if (fn) fn();
});

/* ---------- Trophies ---------- */
function unlockedCount() {
  return TROPHIES.filter(t => state.trophies[t.id]).length;
}
function unlock(id) {
  if (state.trophies[id]) return;
  const t = TROPHIES.find(x => x.id === id);
  if (!t) return;
  state.trophies[id] = Date.now();
  if (typeof gainXp === 'function') gainXp(40, true);
  saveState();
  renderTrophySummary();
  playTrophyChime();
  toast(`Кубок: ${t.name}`, t.desc, t.tier);
  if (t.tier === 'gold' || t.tier === 'plat') burstConfetti();
  if (id !== 'platinum') {
    const rest = TROPHIES.filter(x => x.id !== 'platinum' && !state.trophies[x.id]).length;
    if (rest === 0) unlock('platinum');
  }
}
function renderTrophySummary() {
  const n = unlockedCount();
  $('homeTrophy').textContent = `${n}/28`;
  $('homeTrophyBar').style.width = `${(n / 28) * 100}%`;
  $('trophyBarText').textContent = `Кубки ${n}/28`;
  $('trophyModalTitle').textContent = `Кубки (${n}/28)`;
}
function renderTrophyGrid() {
  const grid = $('trophyGrid');
  grid.innerHTML = TROPHIES.map(t => {
    const on = !!state.trophies[t.id];
    const lbl = { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото', plat: 'Платина' }[t.tier];
    return `<div class="trophy-item ${on ? '' : 'locked'}">
      <div class="trophy-tier tier-${t.tier}">
        <svg class="ic" viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>
      </div>
      <div class="grow">
        <div style="font-weight:600;font-size:13px">${esc(t.name)}</div>
        <div class="small muted">${lbl} - ${esc(t.desc)}</div>
      </div>
    </div>`;
  }).join('');
}
$('btnOpenTrophies').addEventListener('click', () => { renderTrophyGrid(); $('trophyModal').classList.remove('hidden'); playClick(); });
$('homeTrophyTile').addEventListener('click', () => { renderTrophyGrid(); $('trophyModal').classList.remove('hidden'); playClick(); });
$('trophyModalClose').addEventListener('click', () => $('trophyModal').classList.add('hidden'));
$('trophyModal').addEventListener('click', e => { if (e.target === $('trophyModal')) $('trophyModal').classList.add('hidden'); });

/* ---------- Theme & Accent (dark / oled AMOLED / light) ---------- */
function applyTheme() {
  const th = (state.theme === 'light' || state.theme === 'oled') ? state.theme : 'dark';
  state.theme = th;
  document.documentElement.setAttribute('data-theme', th);
  document.documentElement.setAttribute('data-accent', state.accent);
  const dark = th !== 'light';
  $('themeLabel').textContent = th === 'oled' ? 'AMOLED' : (th === 'dark' ? 'Тёмная' : 'Светлая');
  $('themeIcon').innerHTML = th === 'oled'
    ? '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>'
    : (dark
      ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
  const themeCol = th === 'oled' ? '#000000' : (th === 'dark' ? '#0d1016' : '#f1f4f9');
  $('metaTheme').setAttribute('content', themeCol);
  if ($('metaThemeDark')) $('metaThemeDark').setAttribute('content', themeCol);
  if ($('metaThemeLight')) $('metaThemeLight').setAttribute('content', themeCol);
  qsa('#setThemeSeg button').forEach(b => b.classList.toggle('active', b.dataset.settheme === th));
  qsa('#accentDots button').forEach(b => b.classList.toggle('active', b.dataset.setaccent === state.accent));
  $('setUiSound').checked = !!state.uiSound;
  if ($('setVacation')) $('setVacation').checked = !!state.vacationMode;
  if ($('setVacationFrom')) $('setVacationFrom').value = state.vacationFrom || '';
  if ($('setVacationTo')) $('setVacationTo').value = state.vacationTo || '';
  if ($('sndWakeLock')) $('sndWakeLock').checked = !!state.soundWakeLock;
  if (typeof s3d !== 'undefined' && s3d.active) s3d.draw();
}
function isVacationNow(dateStr) {
  if (state.vacationMode) return true;
  const d = dateStr || todayKey();
  const from = String(state.vacationFrom || '').trim();
  const to = String(state.vacationTo || '').trim();
  if (from && to) return d >= from && d <= to;
  if (from) return d >= from;
  if (to) return d <= to;
  return false;
}
$('btnThemeToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'oled' : (state.theme === 'oled' ? 'light' : 'dark');
  saveState(); applyTheme(); unlock('theme_switch'); playClick();
});
qsa('#setThemeSeg button').forEach(b => b.addEventListener('click', () => {
  state.theme = b.dataset.settheme; saveState(); applyTheme(); unlock('theme_switch'); playClick();
}));
qsa('#accentDots button').forEach(b => b.addEventListener('click', () => {
  state.accent = b.dataset.setaccent; saveState(); applyTheme(); unlock('theme_switch'); playClick();
}));
$('setUiSound').addEventListener('change', e => {
  state.uiSound = e.target.checked; saveState(); playClick();
});
if ($('setVacation')) {
  $('setVacation').addEventListener('change', e => {
    state.vacationMode = e.target.checked;
    saveState();
    renderSchedule();
    renderNowContext();
    playClick();
    toast(state.vacationMode ? 'Режим каникул включён' : 'Расписание обновлено');
  });
}
['setVacationFrom', 'setVacationTo'].forEach(id => {
  const el = $(id);
  if (!el) return;
  el.addEventListener('change', e => {
    if (id === 'setVacationFrom') state.vacationFrom = e.target.value || '';
    else state.vacationTo = e.target.value || '';
    saveState();
    renderSchedule();
    renderNowContext();
    playClick();
    toast('Даты каникул сохранены');
  });
});
if ($('btnVacClear')) {
  $('btnVacClear').addEventListener('click', () => {
    state.vacationMode = false;
    state.vacationFrom = '';
    state.vacationTo = '';
    if ($('setVacation')) $('setVacation').checked = false;
    if ($('setVacationFrom')) $('setVacationFrom').value = '';
    if ($('setVacationTo')) $('setVacationTo').value = '';
    saveState();
    renderSchedule();
    renderNowContext();
    playClick();
    toast('Каникулы сброшены', 'Расписание активно');
  });
}

/* ---------- Navigation ---------- */
let currentView = 'home';
function setView(name, fromInit = false) {
  const _prevView = currentView;
  currentView = name;
  state.lastView = name;
  if (!fromInit) saveState();
  qsa('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  const _navKey = (['ofp','spb','ref','leisure','3d','worldmap','translate','pwgen','qr','pcb3d'].includes(name)) ? 'more' : name;
  qsa('#bottomNav button').forEach(b => b.classList.toggle('active', b.dataset.nav === _navKey));
  if (name === '3d') {
    Promise.all([loadLazyModule('sandbox3d'), loadLazyModule('games')]).then(() => {
      if (currentView === '3d' && window._v24On3dEnter) window._v24On3dEnter();
    });
  } else {
    if (window._v24On3dLeave) window._v24On3dLeave();
    try { s3d.stop(); } catch (_) {}
  }
  if (name === 'tools' && activeTool === 'calc3d') requestAnimationFrame(() => { if (window._v29RenderCad) window._v29RenderCad(); });
  if (name === 'tools' && activeTool === 'pad') startPadLoop();
  else stopPadLoop();
  if (name === 'leisure') {
    loadLeisureData().then(() => loadLazyModule('leisure')).then(() => {
      if (currentView === 'leisure' && window._v32OnLeisureEnter) window._v32OnLeisureEnter();
    });
  } else {
    if (window._v32OnLeisureLeave) window._v32OnLeisureLeave();
  }
  if (name === 'pcb3d') {
    loadLazyModule('pcb3d').then(() => {
      if (currentView === 'pcb3d' && window._v34OnPcbEnter) window._v34OnPcbEnter();
    });
  } else {
    if (window._v34OnPcbLeave) window._v34OnPcbLeave();
  }
  if (name === 'worldmap') {
    loadLazyModule('maps-metro');
  }
  if (window._v33OnViewChange) window._v33OnViewChange(name, _prevView);
  if (name === 'home') renderHomeStats();
  if (name === 'wiki') { loadCheatsData(); renderWikiRecent(); renderWiki(); }
  document.dispatchEvent(new CustomEvent('ph:view-changed', { detail: { name, prev: _prevView, fromInit } }));
  if (!fromInit) playClick();
}
qsa('[data-nav]').forEach(el => el.addEventListener('click', () => {
  if (el.closest('#bottomNav') && el.dataset.nav === currentView) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  setView(el.dataset.nav);
}));

const VIEW_ORDER = ['home', 'ofp', 'spb', 'tools', '3d', 'wiki', 'ref'];
(function initSwipeNav() {
  const mainEl = document.querySelector('main');
  if (!mainEl) return;
  let sx = 0, sy = 0, tracking = false;
  const ignoreSelector = '#toolTabs, .subtabs, input, textarea, select, [type="range"], .seg, canvas, .modal-bg, .s3d-shell';
  mainEl.addEventListener('touchstart', e => {
    if (currentView === '3d' || e.touches.length !== 1) { tracking = false; return; }
    if (e.target && e.target.closest && e.target.closest(ignoreSelector)) { tracking = false; return; }
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    // Let v5.0 iOS edge-swipe-back handle touches starting in the left 32px edge
    if (sx <= 32) { tracking = false; return; }
    tracking = true;
  }, { passive: true });
  mainEl.addEventListener('touchend', e => {
    if (!tracking || !e.changedTouches.length) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const idx = VIEW_ORDER.indexOf(currentView);
    if (idx < 0) return;
    const nextIdx = dx < 0 ? idx + 1 : idx - 1;
    if (nextIdx >= 0 && nextIdx < VIEW_ORDER.length) {
      setView(VIEW_ORDER[nextIdx]);
    }
  }, { passive: true });
})();

/* ---------- Home: Countdown, Weather, Focus ---------- */
const CD_MONTHS_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function nextAnnualDate(month, day) {
  const now = new Date();
  let t = new Date(now.getFullYear(), month - 1, day, 0, 0, 0);
  if (t.getTime() <= now.getTime()) t = new Date(now.getFullYear() + 1, month - 1, day, 0, 0, 0);
  return t;
}
function parseIsoLocalDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0);
}
function ensureCountdowns() {
  if (!Array.isArray(state.countdowns) || !state.countdowns.length) {
    state.countdowns = [
      { id: 'spb', title: 'Питер 28.12', label: 'До поездки в Питер', date: '2026-12-28', annual: false },
      { id: 'bday', title: 'ДР 20.01', label: 'До дня рождения', date: '2027-01-20', annual: true }
    ];
  }
  return state.countdowns;
}
function renderCountdown() {
  const list = ensureCountdowns();
  let cur = list.find(x => x.id === state.cdTarget) || list[0];
  if (cur && cur.id !== state.cdTarget) state.cdTarget = cur.id;
  const seg = $('cdSeg');
  if (seg) {
    seg.innerHTML = list.map(ev =>
      `<button type="button" data-cd="${esc(ev.id)}" class="${ev.id === cur.id ? 'active' : ''}">${esc(ev.title)}</button>`
    ).join('') + `<button type="button" id="cdManageBtn" class="cd-manage-btn" title="Настроить события и отсчёты" aria-label="Настроить события">+</button>`;
    qsa('[data-cd]', seg).forEach(b => b.addEventListener('click', () => {
      state.cdTarget = b.dataset.cd;
      saveState();
      renderCountdown();
      playClick();
    }));
  }
  const parsed = parseIsoLocalDate(cur.date);
  let target = parsed || nextAnnualDate(12, 28);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  if (cur.annual && parsed) {
    target = nextAnnualDate(parsed.getMonth() + 1, parsed.getDate());
  }
  const diffMs = target.getTime() - Date.now();
  const dayDiff = Math.round((new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime() - todayStart.getTime()) / 86400000);
  const lbl = cur.label || ('До: ' + cur.title);
  $('cdLabel').textContent = lbl;
  if (dayDiff === 0) {
    $('cdVal').textContent = 'Сегодня!';
  } else if (diffMs > 0) {
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    $('cdVal').textContent = days > 0 ? `${days} дн ${hours} ч` : `${hours} ч ${mins} м`;
  } else {
    const ago = Math.max(1, Math.abs(dayDiff));
    $('cdVal').textContent = `Прошло ${ago} дн.`;
  }
  $('cdSub').textContent = `${target.getDate()} ${CD_MONTHS_GEN[target.getMonth()]} ${target.getFullYear()}${cur.annual ? ' · ежегодно' : ''}`;
  document.dispatchEvent(new CustomEvent('ph:countdown-rendered', { detail: { active: cur } }));
}
$('btnBored').addEventListener('click', () => {
  unlock('anti_bored');
  const picks = [
    () => { setView('tools'); setTool('circuit'); cirNewLevel(); toast('Схема', 'Попробуй замкнуть контур'); },
    () => { setView('tools'); setTool('logic'); genLogic(); toast('Алгебра логики', 'Короткий пример'); },
    () => { setView('tools'); setTool('breath'); toast('Дыхание', 'Сделай один спокойный цикл 4-4-4-4'); },
    () => { setView('3d'); toast('3D', 'Можно покрутить или достроить сцену'); },
    () => { setView('tools'); setTool('pomo'); const b = document.querySelector('[data-pomo="15,3"]'); if (b) b.click(); toast('Таймер учёбы 15/3', 'Быстрый спринт'); }
  ];
  picks[(Math.random() * picks.length) | 0]();
});

const CITIES = {
  smolensk: { name: 'Смоленск', lat: 54.7818, lon: 32.0401 },
  spb:      { name: 'СПб',      lat: 59.9311, lon: 30.3609 }
};
function wmoText(code) {
  if (code === 0) return 'Ясно';
  if (code <= 3) return 'Облачно';
  if (code <= 48) return 'Туман';
  if (code <= 67) return 'Дождь';
  if (code <= 77) return 'Снег';
  if (code <= 82) return 'Ливень';
  if (code <= 86) return 'Снегопад';
  return 'Гроза';
}
function renderWeatherFromCache(cityKey, note = '') {
  const c = state.weatherCache[cityKey];
  if (!c) {
    $('wTemp').textContent = '--°C';
    $('wDesc').textContent = note || 'Нет данных (офлайн)';
    return;
  }
  const ageMin = Math.max(0, Math.round((Date.now() - c.ts) / 60000));
  const ageTxt = ageMin < 1
    ? 'только что'
    : ageMin < 60
      ? `${ageMin} мин назад`
      : ageMin < 1440
        ? `${Math.floor(ageMin / 60)} ч ${ageMin % 60 ? (ageMin % 60) + ' мин ' : ''}назад`
        : `${Math.floor(ageMin / 1440)} дн. назад`;
  const offlineSuffix = !navigator.onLine ? ' · офлайн' : '';
  $('wTemp').textContent = `${c.temp > 0 ? '+' : ''}${Math.round(c.temp)}°C`;
  $('wDesc').textContent = `${CITIES[cityKey].name}: ${wmoText(c.code)}, ветер ${Math.round(c.wind)} м/с · обновлено ${ageTxt}${note ? ` (${note})` : offlineSuffix}`;
}
async function fetchWeather(cityKey, force = false) {
  const cached = state.weatherCache[cityKey];
  if (!navigator.onLine) {
    renderWeatherFromCache(cityKey, cached ? 'офлайн-кэш' : 'нет сети');
    return;
  }
  if (!force && cached && Date.now() - cached.ts < 15 * 60000) {
    renderWeatherFromCache(cityKey);
    return;
  }
  renderWeatherFromCache(cityKey, 'обновление...');
  const { lat, lon } = CITIES[cityKey];
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=ms`);
    if (!res.ok) throw new Error('http');
    const data = await res.json();
    const cur = data.current;
    state.weatherCache[cityKey] = { temp: cur.temperature_2m, code: cur.weather_code, wind: cur.wind_speed_10m, ts: Date.now() };
    saveState();
    renderWeatherFromCache(cityKey);
    unlock('weather_sync');
  } catch (e) {
    renderWeatherFromCache(cityKey, cached ? 'офлайн-кэш' : 'нет связи');
  }
}
$('wBtnSml').addEventListener('click', () => {
  state.weatherCity = 'smolensk'; saveState();
  $('wBtnSml').classList.add('active'); $('wBtnSpb').classList.remove('active');
  fetchWeather('smolensk'); playClick();
});
$('wBtnSpb').addEventListener('click', () => {
  state.weatherCity = 'spb'; saveState();
  $('wBtnSpb').classList.add('active'); $('wBtnSml').classList.remove('active');
  fetchWeather('spb'); playClick();
});
$('wRefresh').addEventListener('click', () => { fetchWeather(state.weatherCity, true); playClick(); });

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function yesterdayKey() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dateKeyDaysDiff(a, b) {
  if (!a || !b) return 9999;
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  const ta = Date.UTC(ya, ma - 1, da);
  const tb = Date.UTC(yb, mb - 1, db);
  return Math.round((tb - ta) / 86400000);
}
function isFreezeReady() {
  if (!state.streakFreezeUsedDate) return true;
  return dateKeyDaysDiff(state.streakFreezeUsedDate, todayKey()) >= 7;
}
function xpInfo(totalXp) {
  let rem = Math.max(0, Math.floor(totalXp || 0));
  let level = 1;
  let needed = 100;
  while (rem >= needed) {
    rem -= needed;
    level++;
    needed = 100 + (level - 1) * 50;
  }
  return { level, current: rem, needed, pct: Math.min(100, (rem / needed) * 100) };
}
function recordWeekActivity() {
  const k = todayKey();
  if (!state.weekActivity || typeof state.weekActivity !== 'object') state.weekActivity = {};
  state.weekActivity[k] = (state.weekActivity[k] || 0) + 1;
}
function gainXp(amount, skipSave = false) {
  if (!amount || amount <= 0) return;
  state.xp = Math.max(0, (state.xp || 0) + amount);
  if (!skipSave) {
    saveState();
    renderXpBar();
  }
}
function renderXpBar() {
  const elBadge = $('homeLevelBadge');
  if (!elBadge) return;
  const info = xpInfo(state.xp || 0);
  elBadge.textContent = `Ур. ${info.level}`;
  $('homeXpBar').style.width = `${info.pct.toFixed(1)}%`;
  $('homeXpText').textContent = `${info.current} / ${info.needed} XP`;
}
function renderWeekBars() {
  const wrap = $('weekBars');
  if (!wrap) return;
  const labels = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
  const act = state.weekActivity || {};
  const vals = [];
  let total = 0;
  const todayStr = todayKey();
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const v = act[k] || 0;
    total += v;
    vals.push({ lbl: labels[i], v, today: k === todayStr });
  }
  const maxV = Math.max(1, ...vals.map(x => x.v));
  wrap.innerHTML = vals.map(x => {
    const h = x.v > 0 ? Math.max(10, Math.round((x.v / maxV) * 100)) : 0;
    return `<div class="wbar-col${x.today ? ' today' : ''}" title="${x.lbl}: ${x.v}"><div class="wbar-track"><div class="wbar-fill" style="height:${h}%"></div></div><span class="wbar-lbl">${x.lbl}</span></div>`;
  }).join('');
  $('weekActTotal').textContent = `${total} действ.`;
  document.dispatchEvent(new CustomEvent('ph:activity-updated', { detail: { act: state.weekActivity || {}, streak: state.streakDays || 0 } }));
}
let nowActionFn = null;
function renderNowContext() {
  const card = $('nowContextCard');
  if (!card) return;
  const now = new Date();
  const h = now.getHours();
  const btn = $('nowActionBtn');
  const tag = $('nowTag');
  const title = $('nowTitle');
  const body = $('nowBody');
  const todayStr = todayKey();
  const actToday = (state.weekActivity && state.weekActivity[todayStr]) || 0;
  const ofpDayItems = (OFP_DATA[state.ofpDay] && OFP_DATA[state.ofpDay].items) || [];
  const ofpDayDone = ofpDayItems.filter(i => state.ofpDone[i.id]).length;
  const xp = xpInfo(state.xp || 0);

  if (h >= 5 && h < 12) {
    tag.textContent = 'Утро';
    title.textContent = 'Сейчас: старт дня';
    const w = state.weatherCache && state.weatherCache[state.weatherCity];
    const wTxt = w && typeof w.temp === 'number' ? `Погода: ${Math.round(w.temp)}°C.` : 'Погода: нажми «Обновить» выше.';
    const dow = now.getDay();
    let schedTxt = '';
    if (!isVacationNow(todayStr) && dow >= 1 && dow <= 5) {
      const lessons = (state.schedule && state.schedule[dow]) || '';
      const firstLine = lessons.split('\n').map(s => s.trim()).filter(Boolean)[0];
      schedTxt = firstLine ? ` Первый урок: ${firstLine}.` : ' Расписание на сегодня можно заполнить ниже.';
    }
    body.textContent = `${wTxt}${schedTxt} Фокус дня готов.`;
    btn.textContent = 'ОФП';
    nowActionFn = () => setView('ofp');
  } else if (h >= 12 && h < 17) {
    tag.textContent = 'День';
    title.textContent = 'Сейчас: фокус и учёба';
    body.textContent = 'Удобное время для короткого спринта в «Таймере учёбы» (15/3 или 25/5).';
    btn.textContent = 'Таймер учёбы';
    nowActionFn = () => { setView('tools'); setTool('pomo'); };
  } else if (h >= 17 && h < 23) {
    tag.textContent = 'Вечер';
    title.textContent = 'Сейчас: тренировка и итоги';
    body.textContent = `День ${state.ofpDay}: ${ofpDayDone}/${ofpDayItems.length} · Ур. ${xp.level} (${xp.current}/${xp.needed} XP).`;
    btn.textContent = 'Открыть ОФП';
    nowActionFn = () => setView('ofp');
  } else {
    tag.textContent = 'Ночь';
    title.textContent = 'Сейчас: тихий режим';
    body.textContent = `Итог дня: действий — ${actToday}, серия — ${state.streakDays || 0} дн. Можно включить звуки сна.`;
    btn.textContent = 'Звуки сна';
    nowActionFn = () => { setView('tools'); setTool('sound'); };
  }
  renderNowTodayTasks();
}
function renderNowTodayTasks() {
  const btn = $('nowTodayTasks');
  if (!btn) return;
  const todayStr = todayKey();
  const tasks = (state.calTasks && Array.isArray(state.calTasks[todayStr])) ? state.calTasks[todayStr] : [];
  const pending = tasks.filter(t => t && !t.done);
  if (!pending.length) {
    btn.classList.add('hidden');
    btn.textContent = '';
    return;
  }
  const firstText = String(pending[0].text || '').trim();
  const shortText = firstText.length > 36 ? firstText.slice(0, 35) + '…' : firstText;
  btn.textContent = `Сегодня дел: ${pending.length} (первое: ${shortText})`;
  btn.classList.remove('hidden');
}
if ($('nowTodayTasks')) {
  $('nowTodayTasks').addEventListener('click', () => {
    const calCard = $('homeCalCard');
    if (calCard) {
      if (state.homeCollapsed && state.homeCollapsed.cal) {
        state.homeCollapsed.cal = false;
        saveState();
        applyHomeCollapsed();
      }
      if (typeof calSelected === 'string') {
        calSelected = todayKey();
        if (typeof renderCalendar === 'function') renderCalendar();
      }
      calCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    playClick();
  });
}
$('nowActionBtn').addEventListener('click', () => {
  if (typeof nowActionFn === 'function') nowActionFn();
  playClick();
});

function renderQuickNotes() {
  const wrap = $('quickNoteList');
  if (!wrap) return;
  const list = Array.isArray(state.quickNotes) ? state.quickNotes : [];
  $('qnCount').textContent = String(list.length);
  if (!list.length) {
    wrap.innerHTML = '';
    return;
  }
  wrap.innerHTML = list.slice(0, 12).map(n =>
    `<div class="qn-item"><button type="button" class="qn-text" data-qncopy="${esc(n.id)}" title="Скопировать">${esc(n.text)}</button><div class="qn-actions"><button type="button" class="qn-btn" data-qncopy="${esc(n.id)}">Копия</button><button type="button" class="qn-btn" data-qndel="${esc(n.id)}" aria-label="Удалить">×</button></div></div>`
  ).join('');
  wrap.querySelectorAll('[data-qncopy]').forEach(el => el.addEventListener('click', () => {
    const item = (state.quickNotes || []).find(x => x.id === el.dataset.qncopy);
    if (!item) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(item.text).then(() => toast('Скопировано', 'Заметка в буфере')).catch(() => toast('Не удалось скопировать'));
    } else {
      toast('Буфер недоступен');
    }
    playClick();
  }));
  wrap.querySelectorAll('[data-qndel]').forEach(el => el.addEventListener('click', () => {
    const id = el.dataset.qndel;
    const prev = (state.quickNotes || []).slice();
    state.quickNotes = prev.filter(x => x.id !== id);
    saveState();
    renderQuickNotes();
    showUndo('Заметка удалена', () => {
      state.quickNotes = prev;
      saveState();
      renderQuickNotes();
    });
    playClick();
  }));
}
function syncClearBtn(inputId, btnId) {
  const inp = $(inputId), btn = $(btnId);
  if (!inp || !btn) return;
  btn.classList.toggle('hidden', !(inp.value || '').length);
}
function addQuickNote() {
  const inp = $('quickNoteInput');
  const text = (inp.value || '').trim();
  if (!text) return;
  if (!Array.isArray(state.quickNotes)) state.quickNotes = [];
  state.quickNotes.unshift({ id: 'qn_' + Date.now() + '_' + Math.floor(Math.random() * 1000), text, ts: Date.now() });
  if (state.quickNotes.length > 30) state.quickNotes.length = 30;
  inp.value = '';
  state.quickNoteDraft = '';
  syncClearBtn('quickNoteInput', 'clearQuickNote');
  saveState();
  renderQuickNotes();
  inp.blur();
  playClick();
}
$('btnQuickNoteAdd').addEventListener('click', addQuickNote);
$('quickNoteInput').value = state.quickNoteDraft || '';
$('quickNoteInput').addEventListener('input', e => {
  state.quickNoteDraft = e.target.value;
  syncClearBtn('quickNoteInput', 'clearQuickNote');
  saveState();
});
$('quickNoteInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); addQuickNote(); }
});
$('clearQuickNote').addEventListener('click', () => {
  $('quickNoteInput').value = '';
  state.quickNoteDraft = '';
  syncClearBtn('quickNoteInput', 'clearQuickNote');
  saveState();
  $('quickNoteInput').focus();
  playClick();
});
syncClearBtn('quickNoteInput', 'clearQuickNote');

function matchCheatSubject(name) {
  const s = String(name || '').toLowerCase();
  if (s.includes('алгебр')) return { key: 'alg', label: 'Алгебра' };
  if (s.includes('геометр')) return { key: 'geom', label: 'Геометрия' };
  if (s.includes('физик')) return { key: 'phys', label: 'Физика' };
  if (s.includes('хими')) return { key: 'chem', label: 'Химия' };
  if (s.includes('русск')) return { key: 'rus', label: 'Русский язык' };
  if (s.includes('информат')) return { key: 'inf', label: 'Информатика' };
  if (s.includes('англ')) return { key: 'eng', label: 'Английский' };
  if (s.includes('биолог')) return { key: 'bio', label: 'Биология' };
  if (s.includes('истори')) return { key: 'hist', label: 'История' };
  return null;
}
function getSchedProgress(now) {
  if (isVacationNow()) return null;
  const dow = now.getDay();
  if (dow < 1 || dow > 5) return null;
  const raw = (state.schedule && state.schedule[dow]) || '';
  const lessons = raw.split(String.fromCharCode(10)).map(s => s.trim()).filter(Boolean);
  const count = Math.min(lessons.length || BELL_SCHEDULE.length, BELL_SCHEDULE.length);
  const mins = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; i < count; i++) {
    const b = BELL_SCHEDULE[i];
    if (mins >= b.start && mins < b.end) return (mins - b.start) / (b.end - b.start);
    if (i < count - 1 && mins >= b.end && mins < BELL_SCHEDULE[i + 1].start) {
      return (mins - b.end) / (BELL_SCHEDULE[i + 1].start - b.end);
    }
  }
  return null;
}
function getSchedCheatTarget(now) {
  if (isVacationNow()) return null;
  const dow = now.getDay();
  if (dow < 1 || dow > 5) return null;
  const raw = (state.schedule && state.schedule[dow]) || '';
  const lessons = raw.split(String.fromCharCode(10)).map(s => s.trim()).filter(Boolean);
  const count = Math.min(lessons.length, BELL_SCHEDULE.length);
  if (!count) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  if (mins < BELL_SCHEDULE[0].start) return matchCheatSubject(lessons[0]);
  for (let i = 0; i < count; i++) {
    const b = BELL_SCHEDULE[i];
    if (mins >= b.start && mins < b.end) return matchCheatSubject(lessons[i]);
    if (i < count - 1 && mins >= b.end && mins < BELL_SCHEDULE[i + 1].start) return matchCheatSubject(lessons[i + 1]);
  }
  return null;
}
let activeSchedCheatKey = '';
function renderSchedule(overrideNow) {
  const card = $('scheduleCard');
  if (!card) return;
  const now = overrideNow instanceof Date ? overrideNow : new Date();
  const hidden = isVacationNow();
  card.classList.toggle('hidden', hidden);
  const st = $('schedStatus');
  if (st) st.textContent = hidden ? '' : getSchedStatus(now);
  const prog = $('schedProg'), fill = $('schedProgFill');
  if (prog && fill) {
    const frac = hidden ? null : getSchedProgress(now);
    if (frac === null) {
      prog.classList.add('hidden');
      fill.style.width = '0%';
    } else {
      prog.classList.remove('hidden');
      fill.style.width = Math.max(0, Math.min(100, Math.round(frac * 100))) + '%';
    }
  }
  const cb = $('schedCheatBtn');
  if (cb) {
    const target = hidden ? null : getSchedCheatTarget(now);
    if (target) {
      activeSchedCheatKey = target.key;
      cb.textContent = 'Шпаргалка: ' + target.label;
      cb.classList.remove('hidden');
    } else {
      activeSchedCheatKey = '';
      cb.classList.add('hidden');
    }
  }
}
const _scb = $('schedCheatBtn');
if (_scb) {
  _scb.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeSchedCheatKey) return;
    const _scMap = { alg:'alg', geom:'geom', phys:'phys', chem:'chem', rus:'rus', lit:'lit', inf:'inf', eng:'eng', bio:'bio', hist:'hist', geo:'geo', obzr:'obzr', soc:'soc', prob:'prob' };
    wikiSubj = _scMap[activeSchedCheatKey] || 'all';
    wikiMode = 'all';
    wikiGrade = 'all';
    wikiLimit = 40;
    if ($('wikiSearch')) $('wikiSearch').value = '';
    renderWikiSubjTabs();
    renderWikiRecent();
    renderWiki();
    setView('wiki');
    window.scrollTo({ top: 0, behavior: 'auto' });
    playClick();
  });
}
let activeSchedDay = (() => {
  const d = new Date().getDay();
  return d >= 1 && d <= 5 ? d : 1;
})();
const SCHED_LABELS = { 1: 'ПН', 2: 'ВТ', 3: 'СР', 4: 'ЧТ', 5: 'ПТ' }; const BELL_SCHEDULE = [{start:510,end:550,label:'08:30–09:10'},{start:560,end:600,label:'09:20–10:00'},{start:620,end:660,label:'10:20–11:00'},{start:680,end:720,label:'11:20–12:00'},{start:730,end:770,label:'12:10–12:50'},{start:790,end:830,label:'13:10–13:50'},{start:840,end:880,label:'14:00–14:40'}]; function getSchedStatus(now) { if (isVacationNow()) return ''; const dow = now.getDay(); if (dow < 1 || dow > 5) return ''; const raw = (state.schedule && state.schedule[dow]) || ''; const lessons = raw.split(String.fromCharCode(10)).map(s => s.trim()).filter(Boolean); const count = Math.min(lessons.length || BELL_SCHEDULE.length, BELL_SCHEDULE.length); const mins = now.getHours() * 60 + now.getMinutes(); if (mins < BELL_SCHEDULE[0].start) return 'Первый урок в 08:30'; for (let i = 0; i < count; i++) { const b = BELL_SCHEDULE[i]; if (mins >= b.start && mins < b.end) return 'Сейчас ' + (i + 1) + ' урок · до звонка ' + (b.end - mins) + ' мин'; if (i < count - 1 && mins >= b.end && mins < BELL_SCHEDULE[i + 1].start) return 'Перемена · до ' + (i + 2) + ' урока ' + (BELL_SCHEDULE[i + 1].start - mins) + ' мин'; } return 'Уроки закончились'; } function renderSchedBellList(day) { const list = $('schedBellList'); if (!list) return; const raw = (state.schedule && state.schedule[day]) || ''; const lessons = raw.split(String.fromCharCode(10)).map(s => s.trim()).filter(Boolean); list.innerHTML = ''; lessons.forEach((name, i) => { const row = document.createElement('div'); row.className = 'sched-row'; const num = document.createElement('span'); num.className = 'muted'; num.textContent = (i + 1) + '.'; const title = document.createElement('span'); title.className = 'sched-name'; title.textContent = name; row.append(num, title); if (BELL_SCHEDULE[i]) { const time = document.createElement('span'); time.className = 'muted sched-time'; time.textContent = BELL_SCHEDULE[i].label; row.appendChild(time); } list.appendChild(row); }); }
function updateSchedDay(day) {
  activeSchedDay = day;
  $('schedDayLabel').textContent = SCHED_LABELS[day] || 'ПН';
  qsa('#schedDaySeg button').forEach(b => b.classList.toggle('active', Number(b.dataset.sday) === day));
  $('schedText').value = (state.schedule && state.schedule[day]) || ''; renderSchedBellList(day);
}
qsa('#schedDaySeg button').forEach(b => b.addEventListener('click', () => {
  updateSchedDay(Number(b.dataset.sday));
  playClick();
}));
$('schedText').addEventListener('input', e => {
  if (!state.schedule || typeof state.schedule !== 'object') state.schedule = { 1: '', 2: '', 3: '', 4: '', 5: '' };
  state.schedule[activeSchedDay] = e.target.value; renderSchedBellList(activeSchedDay); renderSchedule();
  saveState();
});
updateSchedDay(activeSchedDay); renderSchedule(); setInterval(renderSchedule, 60000);

function renderStreak() {
  const t = todayKey();
  const activeToday = state.streakLastDate === t;
  let shown = state.streakDays || 0;
  const diff = state.streakLastDate ? dateKeyDaysDiff(state.streakLastDate, t) : 9999;
  if (state.streakLastDate && diff > 2) shown = 0;
  else if (state.streakLastDate && diff === 2 && !isFreezeReady()) shown = 0;
  $('streakText').textContent = `Серия: ${shown} дн.`;
  $('streakPill').classList.toggle('active', activeToday);
  const fEl = $('streakFreezeText');
  if (fEl) fEl.textContent = `Заморозка: ${isFreezeReady() ? '1/1' : '0/1'}`;
}
function markStreakActivity() {
  const t = todayKey();
  recordWeekActivity();
  if (state.streakLastDate === t) {
    saveState();
    renderWeekBars();
    return;
  }
  const diff = state.streakLastDate ? dateKeyDaysDiff(state.streakLastDate, t) : 9999;
  if (diff === 1) {
    state.streakDays = (state.streakDays || 0) + 1;
  } else if (diff === 2 && isFreezeReady()) {
    state.streakDays = (state.streakDays || 0) + 1;
    state.streakFreezeUsedDate = t;
    toast('Заморозка серии применена', 'Пропущенный день не сбросил серию');
  } else {
    state.streakDays = 1;
  }
  state.streakLastDate = t;
  saveState();
  renderStreak();
  renderWeekBars();
  if (state.streakDays >= 3) unlock('streak_3');
  if (state.streakDays >= 7) unlock('streak_7');
}

function renderHomeStats() {
  renderStreak();
  renderXpBar();
  renderWeekBars();
  renderSchedule();
  renderNowContext();
  renderQuickNotes();
  const ofpTotal = Object.values(OFP_DATA).reduce((s, d) => s + d.items.length, 0);
  const ofpDone = Object.values(OFP_DATA).reduce((s, d) => s + d.items.filter(i => state.ofpDone[i.id]).length, 0);
  $('homeOfp').textContent = `${ofpDone}/${ofpTotal}`;
  $('homeOfpBar').style.width = `${ofpTotal ? (ofpDone / ofpTotal) * 100 : 0}%`;

  const spbFlat = state.spbItems.flatMap(c => c.items);
  const spbTotal = spbFlat.length;
  const spbDone = spbFlat.filter(i => i.done).length;
  const spbPct = spbTotal ? Math.round((spbDone / spbTotal) * 100) : 0;
  $('homeSpb').textContent = `${spbDone}/${spbTotal} (${spbPct}%)`;
  $('homeSpbBar').style.width = `${spbPct}%`;

  renderTrophySummary();

  let focus = 'Отличный день, чтобы спокойно закрыть базовые дела.';
  if (spbTotal > 0 && spbDone < spbTotal) {
    const left = spbTotal - spbDone;
    const isSpbClose = (nextAnnualDate(12, 28).getTime() - Date.now()) / 86400000 < 10;
    if (isSpbClose) focus = `Фокус дня: до Питера осталось немного, в списке не отмечено пунктов: ${left}.`;
    else if (ofpDone < ofpTotal) focus = `Фокус дня: выполни день ${state.ofpDay} в ОФП (${ofpDone}/${ofpTotal} за неделю).`;
  } else if (ofpDone < ofpTotal) {
    focus = `Фокус дня: сборы закрыты, осталось добить ОФП (${ofpDone}/${ofpTotal}).`;
  } else {
    focus = 'Фокус дня: ОФП и сборы полностью закрыты. Можно отдохнуть или покрутить 3D.';
  }
  $('focusLine').textContent = focus;
}

/* ---------- OFP ---------- */
let restSec = 60, restLeft = 60, restInt = 0, restPaused = false, restEndTs = 0;
function fmtSec(s) {
  const cl = Math.max(0, Math.floor(s));
  const m = Math.floor(cl / 60), r = cl % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
function updateTimerUI() {
  const el = $('ofpTimer');
  if (el) {
    el.textContent = fmtSec(restLeft);
    el.classList.toggle('running', restInt !== 0 && !restPaused);
  }
  if (typeof syncWakeLock === 'function') syncWakeLock();
}
function stopRestTimer(resetToBase = true) {
  if (restInt) { clearInterval(restInt); restInt = 0; }
  restPaused = false;
  restEndTs = 0;
  if (resetToBase) restLeft = restSec;
  updateTimerUI();
}
function tickRestTimer() {
  if (!restInt || restPaused || !restEndTs) return;
  const rem = Math.ceil((restEndTs - Date.now()) / 1000);
  if (rem <= 0) {
    restLeft = 0;
    stopRestTimer(false);
    playBeep(740, 0.16, 0.08);
    setTimeout(() => playBeep(880, 0.2, 0.08), 180);
    if (navigator.vibrate) try { navigator.vibrate([120, 80, 120]); } catch (e) {}
    toast('Отдых окончен', 'Можно начинать следующий подход');
    unlock('timer_done');
    return;
  }
  if (rem !== restLeft) {
    restLeft = rem;
    updateTimerUI();
  }
}
function toggleRestPause() {
  if (!restInt) {
    if (restLeft > 0) startRestTimer(restLeft);
    return;
  }
  if (!restPaused) {
    restLeft = Math.max(1, Math.ceil((restEndTs - Date.now()) / 1000));
    restPaused = true;
    restEndTs = 0;
  } else {
    restPaused = false;
    restEndTs = Date.now() + restLeft * 1000;
  }
  updateTimerUI();
}
function startRestTimer(sec) {
  stopRestTimer(false);
  restSec = sec; restLeft = sec; restPaused = false;
  restEndTs = Date.now() + sec * 1000;
  qsa('[data-rest]').forEach(b => b.classList.toggle('active', Number(b.dataset.rest) === sec));
  updateTimerUI();
  restInt = setInterval(tickRestTimer, 250);
}
qsa('[data-rest]').forEach(b => b.addEventListener('click', () => { startRestTimer(Number(b.dataset.rest)); playClick(); }));
$('ofpTimerStop').addEventListener('click', () => { stopRestTimer(true); playClick(); });
let lastTap = 0;
$('ofpTimer').addEventListener('click', () => {
  const now = Date.now();
  if (now - lastTap < 350) {
    toggleRestPause();
  }
  lastTap = now;
});
$('ofpAuto60').addEventListener('change', e => { state.ofpAuto60 = e.target.checked; saveState(); });

function renderOfp() {
  const day = state.ofpDay;
  const info = OFP_DATA[day];
  qsa('#ofpDayTabs button').forEach(b => b.classList.toggle('active', b.dataset.day === day));
  $('ofpDayDesc').textContent = info.desc;
  $('ofpListTitle').textContent = `День ${day}`;
  $('ofpAuto60').checked = !!state.ofpAuto60;

  const doneCount = info.items.filter(i => state.ofpDone[i.id]).length;
  $('ofpListCount').textContent = `${doneCount}/${info.items.length}`;
  $('ofpDayBar').style.width = `${(doneCount / info.items.length) * 100}%`;

  const vis = info.items.filter(i => !state.ofpHidden[i.id]);
  const doneVis = vis.filter(i => state.ofpDone[i.id]).length;
  $('ofpListCount').textContent = `${doneVis}/${vis.length}`;
  $('ofpDayBar').style.width = `${vis.length ? (doneVis / vis.length) * 100 : 0}%`;

  const list = $('ofpList');
  list.innerHTML = vis.length ? vis.map(it => {
    const ch = !!state.ofpDone[it.id];
    return `<div class="check-item ${ch ? 'done' : ''}">
      <input type="checkbox" id="ofp_${it.id}" data-ofpid="${it.id}" ${ch ? 'checked' : ''}>
      <label class="item-label" for="ofp_${it.id}">${esc(it.t)}</label>
      <span class="item-meta mono">${esc(it.m)}</span>
      <button class="btn-del-row" data-ofpdel="${it.id}" title="Убрать упражнение" aria-label="Убрать упражнение">x</button>
    </div>`;
  }).join('') : '<div class="small muted" style="padding:10px 4px">Список пуст</div>';

  qsa('[data-ofpdel]', list).forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.ofpdel;
    const prevDone = !!state.ofpDone[id];
    state.ofpHidden[id] = true;
    delete state.ofpDone[id];
    saveState(); renderOfp(); renderHomeStats(); playClick();
    showUndo('Упражнение убрано', () => {
      delete state.ofpHidden[id];
      if (prevDone) state.ofpDone[id] = true;
      saveState(); renderOfp(); renderHomeStats();
    });
  }));

  qsa('[data-ofpid]', list).forEach(cb => cb.addEventListener('change', e => {
    const id = e.target.dataset.ofpid;
    state.ofpDone[id] = e.target.checked;
    saveState();
    renderOfp();
    renderHomeStats();
    if (e.target.checked) {
      unlock('ofp_first');
      gainXp(10);
      markStreakActivity();
      if (state.ofpAuto60) startRestTimer(60);
      const allDay = info.items.every(i => state.ofpDone[i.id]);
      if (allDay) { unlock('ofp_day_done'); gainXp(50); burstConfetti(); }
      const allWeek = Object.values(OFP_DATA).every(d => d.items.every(i => state.ofpDone[i.id]));
      if (allWeek) unlock('ofp_week_done');
    }
    playClick();
  }));
}
qsa('#ofpDayTabs button').forEach(b => b.addEventListener('click', () => {
  state.ofpDay = b.dataset.day; saveState(); renderOfp(); playClick();
}));
$('btnOfpReset').addEventListener('click', () => {
  const prevDone = Object.assign({}, state.ofpDone);
  const prevHidden = Object.assign({}, state.ofpHidden);
  state.ofpDone = {};
  state.ofpHidden = {};
  saveState(); renderOfp(); renderHomeStats(); playClick();
  showUndo('Неделя ОФП сброшена', () => {
    state.ofpDone = prevDone;
    state.ofpHidden = prevHidden;
    saveState(); renderOfp(); renderHomeStats();
  });
});

/* ---------- SPB Packing ---------- */
function renderSpb() {
  const catSel = $('spbAddCat');
  const prevCat = catSel.value;
  catSel.innerHTML = state.spbItems.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  if (prevCat && state.spbItems.some(c => c.id === prevCat)) catSel.value = prevCat;
  $('spbHideDone').checked = !!state.spbHideDone;
  $('spbNotes').value = state.spbNotes || '';

  const all = state.spbItems.flatMap(c => c.items);
  const done = all.filter(i => i.done).length;
  $('spbProgressText').textContent = `${done} из ${all.length} отмечено`;
  $('spbBar').style.width = `${all.length ? (done / all.length) * 100 : 0}%`;

  const fBar = $('spbCatFilter');
  fBar.innerHTML = `<button class="subtab ${state.spbCatFilter === 'all' ? 'active' : ''}" data-spbf="all">Все</button>` +
    state.spbItems.map(c => `<button class="subtab ${state.spbCatFilter === c.id ? 'active' : ''}" data-spbf="${esc(c.id)}">${esc(c.name.split(' (')[0])}</button>`).join('');
  qsa('[data-spbf]', fBar).forEach(b => b.addEventListener('click', () => {
    state.spbCatFilter = b.dataset.spbf; saveState(); renderSpb(); playClick();
  }));

  const catsToShow = state.spbCatFilter === 'all' ? state.spbItems : state.spbItems.filter(c => c.id === state.spbCatFilter);
  const wrap = $('spbCats');
  wrap.innerHTML = catsToShow.map(c => {
    const cDone = c.items.filter(i => i.done).length;
    const vis = state.spbHideDone ? c.items.filter(i => !i.done) : c.items;
    return `<div class="cat ${c.open ? '' : 'closed'}" data-catid="${esc(c.id)}">
      <button class="cat-head" type="button" data-cattog="${esc(c.id)}">
        <span>${esc(c.name)} <span class="muted small mono" style="font-weight:400">${cDone}/${c.items.length}</span></span>
        <svg class="ic ic-sm chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="cat-body">
        <div class="check-list">
          ${vis.length ? vis.map(it => `<div class="check-item ${it.done ? 'done' : ''}">
            <input type="checkbox" id="spb_${esc(it.id)}" data-spbid="${esc(it.id)}" data-spbc="${esc(c.id)}" ${it.done ? 'checked' : ''}>
            <label class="item-label" for="spb_${esc(it.id)}">${esc(it.t)}</label>
            <button class="btn-del-row" data-spbdel="${esc(it.id)}" data-spbc="${esc(c.id)}" title="Удалить" aria-label="Удалить">x</button>
          </div>`).join('') : '<div class="small muted" style="padding:8px 4px">Всё отмечено</div>'}
        </div>
      </div>
    </div>`;
  }).join('');

  qsa('[data-cattog]', wrap).forEach(b => b.addEventListener('click', () => {
    const c = state.spbItems.find(x => x.id === b.dataset.cattog);
    if (c) { c.open = !c.open; saveState(); renderSpb(); }
  }));
  qsa('[data-spbid]', wrap).forEach(cb => cb.addEventListener('change', e => {
    const c = state.spbItems.find(x => x.id === e.target.dataset.spbc);
    const it = c && c.items.find(x => x.id === e.target.dataset.spbid);
    if (!it) return;
    it.done = e.target.checked;
    saveState(); renderSpb(); renderHomeStats();
    if (it.done) {
      unlock('spb_first');
      gainXp(10);
      markStreakActivity();
      const f = state.spbItems.flatMap(x => x.items);
      const d = f.filter(x => x.done).length;
      if (d >= Math.ceil(f.length / 2)) unlock('spb_half');
      if (d === f.length && f.length > 0) { unlock('spb_full'); burstConfetti(); }
    }
    playClick();
  }));
  qsa('[data-spbdel]', wrap).forEach(btn => btn.addEventListener('click', () => {
    const c = state.spbItems.find(x => x.id === btn.dataset.spbc);
    if (!c) return;
    const idx = c.items.findIndex(x => x.id === btn.dataset.spbdel);
    if (idx < 0) return;
    const removed = c.items[idx];
    c.items.splice(idx, 1);
    saveState(); renderSpb(); renderHomeStats(); playClick();
    showUndo('Пункт удалён', () => {
      c.items.splice(Math.min(idx, c.items.length), 0, removed);
      saveState(); renderSpb(); renderHomeStats();
    });
  }));

  // Pre-exit checklist
  $('preExitList').innerHTML = PRE_EXIT_DEFAULT.map((t, i) => {
    const ch = !!state.preExitDone[i];
    return `<div class="check-item ${ch ? 'done' : ''}">
      <input type="checkbox" id="pe_${i}" data-pe="${i}" ${ch ? 'checked' : ''}>
      <label class="item-label" for="pe_${i}">${esc(t)}</label>
    </div>`;
  }).join('');
  qsa('[data-pe]').forEach(cb => cb.addEventListener('change', e => {
    state.preExitDone[e.target.dataset.pe] = e.target.checked;
    saveState(); renderSpb(); playClick();
  }));
}
$('spbHideDone').addEventListener('change', e => { state.spbHideDone = e.target.checked; saveState(); renderSpb(); });
$('spbAddForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('spbAddText').value.trim();
  if (!text) return;
  const c = state.spbItems.find(x => x.id === $('spbAddCat').value) || state.spbItems[0];
  c.items.push({ id: `u_${Date.now()}`, t: text, done: false });
  c.open = true;
  $('spbAddText').value = '';
  saveState(); renderSpb(); renderHomeStats(); unlock('spb_custom'); playClick();
});
$('preExitToggle').addEventListener('click', () => $('preExitCat').classList.toggle('closed'));
$('spbNotes').addEventListener('input', e => { state.spbNotes = e.target.value; saveState(); });

/* ---------- Tools Tabs & Favorites ---------- */
const TOOL_DEFS = [
  { id: 'circuit', name: 'Схема' },
  { id: 'sound', name: 'Звук' },
  { id: 'calc3d', name: 'Калькулятор 3D' },
  { id: 'note', name: 'Черновик' },
  { id: 'pad', name: 'Геймпад' },
  { id: 'grades', name: 'Оценки' },
  { id: 'pomo', name: 'Таймер учёбы' },
  { id: 'pct', name: 'Проценты' },
  { id: 'quad', name: 'Квадратные' },
  { id: 'base', name: 'Системы' },
  { id: 'logic', name: 'Алгебра логики' },
  { id: 'breath', name: 'Дыхание' },
  { id: 'conv', name: 'Конвертер' },
  { id: 'rand', name: 'Рандомайзер' },
  { id: 'sw', name: 'Секундомер' },
  { id: 'projects', name: 'Проекты' },
  { id: 'walk', name: 'Прогулки' },
  { id: 'sleep', name: 'Сон' },
  { id: 'stats', name: 'Рекорды' },
  { id: 'truth', name: 'Таблицы истинности' },
  { id: 'cal', name: 'Календарь' }
];
const STAR_SVG = '<svg class="fav-ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
let activeTool = TOOL_DEFS.some(t => t.id === state.activeTool) ? state.activeTool : 'sound';

function isToolFav(id) {
  return Array.isArray(state.toolFavs) && state.toolFavs.includes(id);
}
function renderToolTabs() {
  const wrap = $('toolTabs');
  const prevScroll = wrap.scrollLeft;
  const knownIds = new Set(TOOL_DEFS.map(t => t.id));
  const preservedHead = [];
  const preservedTail = [];
  Array.from(wrap.querySelectorAll('button')).forEach(btn => {
    if (btn.dataset.v36JumpPcb || btn.dataset.tool === 'uconv' || btn.dataset.tool === 'leave') {
      preservedHead.push(btn);
    } else if (btn.dataset.tool && !knownIds.has(btn.dataset.tool)) {
      preservedTail.push(btn);
    }
  });
  const favs = TOOL_DEFS.filter(t => isToolFav(t.id));
  const rest = TOOL_DEFS.filter(t => !isToolFav(t.id));
  const ordered = favs.concat(rest);
  wrap.innerHTML = ordered.map(t => {
    const on = t.id === activeTool;
    const fav = isToolFav(t.id);
    return `<button type="button" class="subtab${on ? ' active' : ''}" data-tool="${t.id}">${fav ? STAR_SVG : ''}<span>${esc(t.name)}</span></button>`;
  }).join('');
  wrap.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  for (let i = preservedHead.length - 1; i >= 0; i--) {
    wrap.insertBefore(preservedHead[i], wrap.firstChild);
  }
  preservedTail.forEach(btn => wrap.appendChild(btn));
  wrap.scrollLeft = prevScroll;
  updateToolFavBtn();
}
function updateToolFavBtn() {
  const btn = $('btnToggleToolFav');
  const txt = $('btnToggleToolFavText');
  const hint = $('toolFavHint');
  const fav = isToolFav(activeTool);
  btn.classList.toggle('is-fav', fav);
  btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
  txt.textContent = fav ? 'В избранном' : 'В избранное';
  const count = (state.toolFavs || []).length;
  hint.textContent = count > 0 ? `Закреплено: ${count}` : 'Закрепи нужную утилиту первой';
}
function setTool(toolName, fromInit = false) {
  if (!TOOL_DEFS.some(t => t.id === toolName)) toolName = 'sound';
  activeTool = toolName;
  state.activeTool = toolName;
  if (!fromInit) saveState();
  renderToolTabs();
  qsa('.tool-pane').forEach(p => {
    const match = p.id === `tool-${activeTool}`;
    p.classList.toggle('active', match);
    p.classList.toggle('hidden', !match);
  });
  if (activeTool === 'calc3d' && currentView === 'tools') requestAnimationFrame(() => { if (window._v29RenderCad) window._v29RenderCad(); });
  if (activeTool === 'pad' && currentView === 'tools') startPadLoop();
  else stopPadLoop();
  if (!fromInit) {
    if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: 'auto' });
    playClick();
  }
}
$('btnToggleToolFav').addEventListener('click', () => {
  if (!Array.isArray(state.toolFavs)) state.toolFavs = [];
  const idx = state.toolFavs.indexOf(activeTool);
  if (idx >= 0) {
    state.toolFavs.splice(idx, 1);
  } else {
    state.toolFavs.push(activeTool);
  }
  saveState();
  renderToolTabs();
  playClick();
});

/* ---------- Multi-Layer Sound Mixer (Web Audio + Presets + Media Session API) ---------- */
const SND_ORDER = ['rain', 'train', 'brown', 'pink', 'white'];
const SND_NAMES = { rain: 'Дождь', train: 'Поезд', brown: 'Коричневый', pink: 'Розовый', white: 'Белый' };
const SND_PRESETS = [
  { id: 'train_rain', name: 'Поезд в дождь', layers: { train: 65, rain: 45 } },
  { id: 'deep_focus', name: 'Глубокий фокус', layers: { brown: 70, pink: 25 } },
  { id: 'night_study', name: 'Ночная учёба', layers: { rain: 50, brown: 30 } },
  { id: 'quiet_car', name: 'Тихий вагон', layers: { train: 75, brown: 25 } }
];
let sndCtx = null, sndGain = null;
const sndLayers = {}; // type -> { src, filter, lfo, mod, lfoG, gain, vol }
const sndLayerVols = { rain: 65, train: 65, brown: 65, pink: 55, white: 45 };
let sndActive = '', sndActivePreset = '', sndLastMix = { train: 65, rain: 45 };
let sleepInt = 0, sleepEndTs = 0;
let sndBridgeEl = null, sndBridgeUrl = '';

function ensureSoundCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { if ($('sndStatus')) $('sndStatus').textContent = 'Web Audio не поддерживается'; return null; }
  if (!sndCtx) {
    sndCtx = new AC();
    sndGain = sndCtx.createGain();
    sndGain.connect(sndCtx.destination);
  }
  if (sndCtx.state === 'suspended') sndCtx.resume().catch(() => {});
  const master = (Number($('sndVol') ? $('sndVol').value : 40) / 100) * 0.42;
  sndGain.gain.value = master;
  return sndCtx;
}

function ensureSilentBridgeAudio() {
  if (sndBridgeEl) return sndBridgeEl;
  try {
    const numSamples = 8000;
    const buf = new ArrayBuffer(44 + numSamples * 2);
    const v = new DataView(buf);
    const ws = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + numSamples * 2, true); ws(8, 'WAVE');
    ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, numSamples * 2, true);
    sndBridgeUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    sndBridgeEl = document.createElement('audio');
    sndBridgeEl.src = sndBridgeUrl;
    sndBridgeEl.loop = true;
    sndBridgeEl.setAttribute('playsinline', '');
    sndBridgeEl.setAttribute('webkit-playsinline', '');
    sndBridgeEl.preload = 'auto';
    sndBridgeEl.volume = 0.01;
    sndBridgeEl.addEventListener('pause', () => {
      if (sndActive && document.hidden) stopSound();
    });
  } catch (e) { sndBridgeEl = null; }
  return sndBridgeEl;
}

function getActiveSoundLabel() {
  const keys = Object.keys(sndLayers);
  if (!keys.length) return '';
  if (sndActivePreset) {
    const p = SND_PRESETS.find(x => x.id === sndActivePreset);
    if (p) return p.name;
  }
  return keys.map(k => SND_NAMES[k] || k).join(' + ');
}

function updateSoundMediaSession() {
  if (!('mediaSession' in navigator)) return;
  try {
    const label = getActiveSoundLabel();
    if (!label) {
      navigator.mediaSession.playbackState = 'none';
      return;
    }
    const artUrl = new URL('./icon.png', location.href).href;
    if (typeof MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: label,
        artist: 'Личный хаб · Микшер шумов',
        album: 'Офлайн-генератор',
        artwork: [{ src: artUrl, sizes: '512x512', type: 'image/png' }]
      });
    }
    navigator.mediaSession.playbackState = 'playing';
    const cyclePreset = (dir) => {
      const idx = SND_PRESETS.findIndex(x => x.id === sndActivePreset);
      const nextIdx = idx < 0 ? 0 : (idx + dir + SND_PRESETS.length) % SND_PRESETS.length;
      applySoundPreset(SND_PRESETS[nextIdx].id);
    };
    navigator.mediaSession.setActionHandler('play', () => {
      if (!sndActive) applySoundMix(sndLastMix, sndActivePreset);
    });
    navigator.mediaSession.setActionHandler('pause', () => { stopSound(); });
    navigator.mediaSession.setActionHandler('stop', () => { stopSound(); clearSleepTimer(); });
    navigator.mediaSession.setActionHandler('nexttrack', () => cyclePreset(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => cyclePreset(-1));
  } catch (e) {}
}

function renderSoundMixerUI() {
  const keys = Object.keys(sndLayers);
  sndActive = keys.length ? (sndActivePreset || keys[0]) : '';
  qsa('#sndButtons button').forEach(b => b.classList.toggle('active', !!sndLayers[b.dataset.snd]));
  qsa('#sndPresets button').forEach(b => b.classList.toggle('active', b.dataset.spreset === sndActivePreset && keys.length > 0));
  const mixer = $('sndMixerRows');
  if (mixer) {
    qsa('[data-mlayer]', mixer).forEach(row => {
      const t = row.dataset.mlayer;
      const on = !!sndLayers[t];
      row.classList.toggle('active', on);
      const rng = row.querySelector('input[type="range"]');
      const lbl = row.querySelector('.snd-mval');
      const v = sndLayerVols[t] || 60;
      if (rng && Number(rng.value) !== v) rng.value = v;
      if (lbl) lbl.textContent = on ? `${v}%` : 'выкл';
    });
  }
  updateSoundStatusUI();
  updateSoundMediaSession();
  if (typeof syncWakeLock === 'function') syncWakeLock();
}

function updateSoundStatusUI() {
  const st = $('sndStatus');
  if (!st) return;
  const label = getActiveSoundLabel();
  if (!label) { st.textContent = 'Остановлено'; return; }
  if (sleepEndTs > Date.now()) {
    const rem = Math.max(0, Math.ceil((sleepEndTs - Date.now()) / 1000));
    st.textContent = `Играет: ${label} · сон через ${fmtSec(rem)}`;
  } else {
    st.textContent = `Играет: ${label}`;
  }
}

function clearSleepTimer() {
  if (sleepInt) { clearInterval(sleepInt); sleepInt = 0; }
  sleepEndTs = 0;
  qsa('[data-sleep]').forEach(x => x.classList.remove('active'));
  updateSoundStatusUI();
}

function tickSleepTimer() {
  if (!sleepEndTs) return;
  const remMs = sleepEndTs - Date.now();
  if (remMs <= 0) {
    clearSleepTimer();
    stopSound();
    toast('Звук остановлен по таймеру');
    return;
  }
  if (sndGain && sndActive) {
    const baseGain = (Number($('sndVol').value) / 100) * 0.42;
    const fade = remMs < 15000 ? Math.max(0.01, remMs / 15000) : 1;
    sndGain.gain.value = baseGain * fade;
  }
  updateSoundStatusUI();
}

function stopSoundLayer(type) {
  const lyr = sndLayers[type];
  if (!lyr) return;
  try { lyr.src.stop(); } catch (e) {}
  try { lyr.src.disconnect(); } catch (e) {}
  if (lyr.lfo) { try { lyr.lfo.stop(); } catch (e) {} try { lyr.lfo.disconnect(); } catch (e) {} }
  if (lyr.filter) { try { lyr.filter.disconnect(); } catch (e) {} }
  if (lyr.gain) { try { lyr.gain.disconnect(); } catch (e) {} }
  delete sndLayers[type];
  if (!Object.keys(sndLayers).length && sndBridgeEl) {
    try { sndBridgeEl.pause(); } catch (e) {}
  }
}

function startSoundLayer(type, volPct) {
  const ctx = ensureSoundCtx();
  if (!ctx) return;
  if (typeof volPct === 'number') sndLayerVols[type] = Math.max(5, Math.min(100, Math.round(volPct)));
  if (sndLayers[type]) {
    sndLayers[type].gain.gain.value = (sndLayerVols[type] / 100);
    return;
  }
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  if (type === 'white' || type === 'rain') {
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  } else if (type === 'pink') {
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886*b0 + w*0.0555179; b1 = 0.99332*b1 + w*0.0750759;
      b2 = 0.96900*b2 + w*0.1538520; b3 = 0.86650*b3 + w*0.3104856;
      b4 = 0.55000*b4 + w*0.5329522; b5 = -0.7616*b5 - w*0.0168980;
      data[i] = (b0+b1+b2+b3+b4+b5+b6+w*0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  } else {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.2;
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  const lyrGain = ctx.createGain();
  lyrGain.gain.value = (sndLayerVols[type] || 65) / 100;
  let lfo = null;
  if (type === 'rain') {
    filter.type = 'bandpass'; filter.frequency.value = 1100; filter.Q.value = 0.55;
    src.connect(filter); filter.connect(lyrGain);
  } else if (type === 'train') {
    filter.type = 'lowpass'; filter.frequency.value = 260;
    const mod = ctx.createGain(); mod.gain.value = 0.6;
    lfo = ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.8;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.25;
    lfo.connect(lfoG); lfoG.connect(mod.gain); lfo.start();
    src.connect(filter); filter.connect(mod); mod.connect(lyrGain);
  } else {
    filter.type = 'lowpass'; filter.frequency.value = type === 'white' ? 4800 : 1200;
    src.connect(filter); filter.connect(lyrGain);
  }
  lyrGain.connect(sndGain);
  src.start();
  sndLayers[type] = { src, filter, lfo, gain: lyrGain };
  const br = ensureSilentBridgeAudio();
  if (br) br.play().catch(() => {});
  unlock('snd_play');
}

function stopSound() {
  Object.keys(sndLayers).forEach(stopSoundLayer);
  sndActivePreset = '';
  renderSoundMixerUI();
}

function applySoundMix(mixObj, presetId = '') {
  Object.keys(sndLayers).forEach(stopSoundLayer);
  sndActivePreset = presetId || '';
  const entries = Object.entries(mixObj || {}).filter(([, v]) => Number(v) > 0);
  entries.forEach(([t, v]) => startSoundLayer(t, Number(v)));
  if (entries.length) sndLastMix = Object.fromEntries(entries);
  renderSoundMixerUI();
}

function applySoundPreset(presetId) {
  const p = SND_PRESETS.find(x => x.id === presetId);
  if (!p) return;
  if (sndActivePreset === presetId && Object.keys(sndLayers).length) {
    stopSound();
    return;
  }
  applySoundMix(p.layers, p.id);
  toast('Атмосфера', p.name);
}

function toggleSoundLayer(type) {
  sndActivePreset = '';
  if (sndLayers[type]) {
    stopSoundLayer(type);
  } else {
    startSoundLayer(type, sndLayerVols[type] || 65);
  }
  const cur = {};
  Object.keys(sndLayers).forEach(k => { cur[k] = sndLayerVols[k] || 65; });
  if (Object.keys(cur).length) sndLastMix = cur;
  renderSoundMixerUI();
}

function playSound(type, forcePlay = false) {
  if (forcePlay) {
    applySoundMix({ [type]: sndLayerVols[type] || 65 }, '');
  } else {
    toggleSoundLayer(type);
  }
}

qsa('#sndButtons button').forEach(b => b.addEventListener('click', () => { toggleSoundLayer(b.dataset.snd); playClick(); }));
qsa('#sndPresets button').forEach(b => b.addEventListener('click', () => { applySoundPreset(b.dataset.spreset); playClick(); }));
qsa('#sndMixerRows [data-mlayer]').forEach(row => {
  const t = row.dataset.mlayer;
  const rng = row.querySelector('input[type="range"]');
  if (rng) {
    rng.addEventListener('input', e => {
      const v = Number(e.target.value);
      sndLayerVols[t] = v;
      if (v <= 0) {
        stopSoundLayer(t);
      } else if (!sndLayers[t]) {
        sndActivePreset = '';
        startSoundLayer(t, v);
      } else {
        sndLayers[t].gain.gain.value = v / 100;
      }
      renderSoundMixerUI();
    });
  }
});
$('sndMuteBtn').addEventListener('click', () => { stopSound(); clearSleepTimer(); });
$('sndVol').addEventListener('input', e => {
  const v = Number(e.target.value);
  $('sndVolVal').textContent = `${v}%`;
  if (sndGain) sndGain.gain.value = (v / 100) * 0.42;
});
if ($('sndWakeLock')) {
  $('sndWakeLock').addEventListener('change', e => {
    state.soundWakeLock = e.target.checked;
    saveState();
    if (typeof syncWakeLock === 'function') syncWakeLock();
    playClick();
  });
}
qsa('[data-sleep]').forEach(b => b.addEventListener('click', () => {
  clearSleepTimer();
  const min = Number(b.dataset.sleep);
  if (!min) { toast('Таймер сна сброшен'); return; }
  b.classList.add('active');
  sleepEndTs = Date.now() + min * 60000;
  sleepInt = setInterval(tickSleepTimer, 500);
  updateSoundStatusUI();
  toast(`Таймер сна: ${min} мин`, 'Плавное затухание за 15 сек');
}));

/* ---------- 3D Print Calculator ---------- */
const MAT_PRESETS = {
  PLA:  { spool: 1300, watts: 90 },
  PETG: { spool: 1500, watts: 105 },
  TPU:  { spool: 2200, watts: 95 }
};
function calc3d() {
  const w = Math.max(0, Number($('cWeight').value) || 0);
  const sp = Math.max(0, Number($('cSpool').value) || 0);
  const h = Math.max(0, Number($('cHours').value) || 0) + Math.max(0, Number($('cMins').value) || 0) / 60;
  const watts = Math.max(0, Number($('cWatts').value) || 0);
  const rate = Math.max(0, Number($('cRate').value) || 0);
  const plastic = (w / 1000) * sp;
  const elec = (watts / 1000) * h * rate;
  $('cPlastic').textContent = `${plastic.toFixed(2)} руб.`;
  $('cElec').textContent = `${elec.toFixed(2)} руб.`;
  $('cTotal').textContent = `${(plastic + elec).toFixed(2)} руб.`;
}
['cWeight','cSpool','cHours','cMins','cWatts','cRate'].forEach(id => $(id).addEventListener('input', calc3d));
qsa('[data-mat]').forEach(b => b.addEventListener('click', () => {
  const p = MAT_PRESETS[b.dataset.mat];
  $('cSpool').value = p.spool; $('cWatts').value = p.watts;
  qsa('[data-mat]').forEach(x => x.classList.toggle('active', x === b));
  calc3d(); unlock('calc_used'); playClick();
}));

/* ---------- 3D Spool Presets & Bambu Lab A1 Remaining Tracker ---------- */
let activeSpoolId = '';
function getCalcWeightGrams() {
  return Math.max(0, Math.round(Number($('cWeight') ? $('cWeight').value : 0) || 0));
}
function renderSpoolPresets() {
  const wrap = $('spoolPresetList');
  if (!wrap) return;
  const list = Array.isArray(state.spoolPresets) ? state.spoolPresets : [];
  if (!list.length) {
    wrap.innerHTML = '<span class="small muted">Нет сохранённых катушек. Добавь PLA / PETG / TPU ниже, чтобы отслеживать остаток.</span>';
    return;
  }
  const partW = getCalcWeightGrams();
  wrap.className = 'v48-spool-list';
  wrap.innerHTML = list.map(p => {
    const total = Math.max(1, Number(p.weight) || 1000);
    const rem = Number.isFinite(Number(p.remaining)) ? Math.max(0, Math.round(Number(p.remaining))) : total;
    const pct = Math.max(0, Math.min(100, Math.round((rem / total) * 100)));
    const perKg = Math.round((p.price / total) * 1000);
    const cls = ['v48-spool-item'];
    if (p.id === activeSpoolId) cls.push('active');
    if (rem <= 150) cls.push('low');
    else if (rem <= 300) cls.push('warn');
    const lowBadge = rem <= 150 ? ' · <span style="color:#f87171;font-weight:700">мало!</span>' : '';
    return `<div class="${cls.join(' ')}">
      <div class="v48-spool-top">
        <button type="button" class="preset-apply" style="text-align:left;padding:0;background:none;border:0;color:inherit;cursor:pointer" data-spapply="${esc(p.id)}">
          <strong>${esc(p.name)}</strong> <span class="small muted mono">${esc(perKg)} ₽/кг</span>
        </button>
        <span class="small mono"><strong>${rem}</strong> / ${total} г (${pct}%)${lowBadge}</span>
      </div>
      <div class="v48-spool-bar"><i style="width:${pct}%"></i></div>
      <div class="v48-spool-acts">
        <button type="button" class="btn btn-sm btn-accent" data-spdeduct="${esc(p.id)}" ${partW <= 0 ? 'disabled' : ''}>Списать ${partW > 0 ? partW + ' г' : 'вес'}</button>
        <button type="button" class="btn btn-sm" data-sprefill="${esc(p.id)}">Новая катушка</button>
        <button type="button" class="btn btn-sm" data-spdel="${esc(p.id)}" aria-label="Удалить катушку">Удалить</button>
      </div>
    </div>`;
  }).join('');

  wrap.querySelectorAll('[data-spapply]').forEach(btn => btn.addEventListener('click', () => {
    const p = (state.spoolPresets || []).find(x => x.id === btn.dataset.spapply);
    if (!p) return;
    activeSpoolId = p.id;
    const perKg = p.weight > 0 ? Math.round((p.price / p.weight) * 1000) : Math.round(p.price);
    $('cSpool').value = perKg;
    qsa('[data-mat]').forEach(x => x.classList.remove('active'));
    const rem = Number.isFinite(Number(p.remaining)) ? Math.round(Number(p.remaining)) : p.weight;
    $('spoolAppliedHint').textContent = `${p.name}: осталось ${rem} г`;
    calc3d();
    renderSpoolPresets();
    playClick();
  }));

  wrap.querySelectorAll('[data-spdeduct]').forEach(btn => btn.addEventListener('click', () => {
    const p = (state.spoolPresets || []).find(x => x.id === btn.dataset.spdeduct);
    const w = getCalcWeightGrams();
    if (!p || w <= 0) return;
    const prev = Number.isFinite(Number(p.remaining)) ? Number(p.remaining) : (Number(p.weight) || 1000);
    p.remaining = Math.max(0, Math.round(prev - w));
    activeSpoolId = p.id;
    saveState();
    renderSpoolPresets();
    playClick();
    showUndo(`Списано ${w} г с «${p.name}» (осталось ${p.remaining} г)`, () => {
      p.remaining = prev;
      saveState();
      renderSpoolPresets();
    });
  }));

  wrap.querySelectorAll('[data-sprefill]').forEach(btn => btn.addEventListener('click', () => {
    const p = (state.spoolPresets || []).find(x => x.id === btn.dataset.sprefill);
    if (!p) return;
    const prev = Number.isFinite(Number(p.remaining)) ? Number(p.remaining) : (Number(p.weight) || 1000);
    p.remaining = Math.max(1, Math.round(Number(p.weight) || 1000));
    saveState();
    renderSpoolPresets();
    playClick();
    showUndo(`Катушка «${p.name}» обновлена до ${p.remaining} г`, () => {
      p.remaining = prev;
      saveState();
      renderSpoolPresets();
    });
  }));

  wrap.querySelectorAll('[data-spdel]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.spdel;
    const idx = (state.spoolPresets || []).findIndex(x => x.id === id);
    if (idx < 0) return;
    const removed = state.spoolPresets[idx];
    state.spoolPresets.splice(idx, 1);
    if (activeSpoolId === id) activeSpoolId = '';
    saveState();
    renderSpoolPresets();
    playClick();
    showUndo('Катушка удалена', () => {
      state.spoolPresets.splice(Math.min(idx, state.spoolPresets.length), 0, removed);
      saveState();
      renderSpoolPresets();
    });
  }));
}
if ($('cWeight')) $('cWeight').addEventListener('input', () => renderSpoolPresets());
$('spoolPresetForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('spName').value.trim();
  const price = parseFloat($('spPrice').value);
  const weight = parseFloat($('spWeight').value) || 1000;
  if (!name || !Number.isFinite(price) || price < 0 || !Number.isFinite(weight) || weight <= 0) {
    toast('Заполни название, цену и вес');
    return;
  }
  if (!Array.isArray(state.spoolPresets)) state.spoolPresets = [];
  const p = { id: 'sp_' + Date.now() + '_' + Math.floor(Math.random() * 1000), name, price, weight, remaining: Math.round(weight) };
  state.spoolPresets.push(p);
  $('spName').value = '';
  $('spPrice').value = '';
  $('spWeight').value = '1000';
  saveState();
  renderSpoolPresets();
  playClick();
  toast('Катушка добавлена', `${name}: ${weight} г`);
});

/* ---------- Project Backlog ---------- */
const PROJ_STATUS_ORDER = ['active', 'paused', 'done'];
const PROJ_STATUS_LABEL = { active: 'В работе', paused: 'Пауза', done: 'Готово' };
const PROJ_STATUS_BADGE = { active: 'badge-accent', paused: 'badge-warn', done: 'badge-ok' };
function renderProjects() {
  const filt = state.projFilter || 'all';
  qsa('#projFilterSeg button').forEach(b => b.classList.toggle('active', b.dataset.pfilt === filt));
  const all = Array.isArray(state.projects) ? state.projects : [];
  $('projCountHint').textContent = `Проектов: ${all.length}`;
  const vis = filt === 'all' ? all : all.filter(p => (p.status || 'active') === filt);
  const wrap = $('projList');
  if (!vis.length) {
    wrap.innerHTML = '<div class="small muted" style="padding:8px 2px">Пока пусто. Добавь свой проект выше.</div>';
    return;
  }
  wrap.innerHTML = vis.map(p => {
    const st = PROJ_STATUS_LABEL[p.status] ? p.status : 'active';
    const pct = Math.max(0, Math.min(100, Number(p.progress) || 0));
    return `<div class="item-card" data-projid="${esc(p.id)}">
      <div class="between" style="flex-wrap:wrap;gap:6px">
        <strong style="font-size:14px">${esc(p.name)}</strong>
        <div class="row">
          <button type="button" class="badge ${PROJ_STATUS_BADGE[st]}" data-projst="${esc(p.id)}" title="Переключить статус">${PROJ_STATUS_LABEL[st]}</button>
          <button type="button" class="btn-del-row" data-projdel="${esc(p.id)}" aria-label="Удалить проект">x</button>
        </div>
      </div>
      <div class="row mt-8">
        <div class="progress grow"><i data-projbar="${esc(p.id)}" style="width:${pct}%"></i></div>
        <span class="mono small" style="min-width:38px;text-align:right" data-projpct="${esc(p.id)}">${pct}%</span>
      </div>
      <input type="range" min="0" max="100" step="5" value="${pct}" data-projrng="${esc(p.id)}" style="width:100%;margin-top:6px" aria-label="Прогресс ${esc(p.name)}">
      <div class="field mt-8">
        <label>Следующая задача</label>
        <input type="text" class="v12-input" data-projnext="${esc(p.id)}" value="${esc(p.nextStep || '')}" placeholder="Что сделать дальше..." autocomplete="off">
      </div>
    </div>`;
  }).join('');
  wrap.querySelectorAll('[data-projst]').forEach(btn => btn.addEventListener('click', () => {
    const p = state.projects.find(x => x.id === btn.dataset.projst);
    if (!p) return;
    const i = PROJ_STATUS_ORDER.indexOf(p.status || 'active');
    p.status = PROJ_STATUS_ORDER[(i + 1) % PROJ_STATUS_ORDER.length];
    if (p.status === 'done') p.progress = 100;
    saveState();
    renderProjects();
    playClick();
  }));
  wrap.querySelectorAll('[data-projrng]').forEach(rng => rng.addEventListener('input', () => {
    const id = rng.dataset.projrng;
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    const val = Math.max(0, Math.min(100, Number(rng.value) || 0));
    p.progress = val;
    if (val === 100) p.status = 'done';
    const bar = wrap.querySelector(`[data-projbar="${id}"]`);
    const pctEl = wrap.querySelector(`[data-projpct="${id}"]`);
    if (bar) bar.style.width = `${val}%`;
    if (pctEl) pctEl.textContent = `${val}%`;
    saveState();
  }));
  wrap.querySelectorAll('[data-projrng]').forEach(rng => rng.addEventListener('change', () => renderProjects()));
  wrap.querySelectorAll('[data-projnext]').forEach(inp => inp.addEventListener('input', () => {
    const p = state.projects.find(x => x.id === inp.dataset.projnext);
    if (!p) return;
    p.nextStep = inp.value;
    saveState();
  }));
  wrap.querySelectorAll('[data-projdel]').forEach(btn => btn.addEventListener('click', () => {
    const idx = state.projects.findIndex(x => x.id === btn.dataset.projdel);
    if (idx < 0) return;
    const removed = state.projects[idx];
    state.projects.splice(idx, 1);
    saveState();
    renderProjects();
    playClick();
    showUndo('Проект удалён', () => {
      state.projects.splice(Math.min(idx, state.projects.length), 0, removed);
      saveState();
      renderProjects();
    });
  }));
}
qsa('#projFilterSeg button').forEach(b => b.addEventListener('click', () => {
  state.projFilter = b.dataset.pfilt;
  saveState();
  renderProjects();
  playClick();
}));
$('projAddForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('projName').value.trim();
  const nextStep = $('projNext').value.trim();
  if (!name) { toast('Укажи название проекта'); return; }
  if (!Array.isArray(state.projects)) state.projects = [];
  state.projects.unshift({ id: 'pr_' + Date.now() + '_' + Math.floor(Math.random() * 1000), name, progress: 0, nextStep, status: 'active' });
  $('projName').value = '';
  $('projNext').value = '';
  saveState();
  renderProjects();
  playClick();
  toast('Проект добавлен');
});

/* ---------- Walk Distance Calculator & Log ---------- */
function calcWalkMetrics() {
  const mode = state.walkMode === 'steps' ? 'steps' : 'km';
  const val = Math.max(0, parseFloat($('walkVal').value) || 0);
  const pace = Math.max(3, Math.min(30, parseFloat($('walkPace').value) || 11));
  const stepCm = Math.max(40, Math.min(120, parseFloat($('walkStepCm').value) || 75));
  const km = mode === 'km' ? val : (val * stepCm) / 100000;
  const steps = mode === 'steps' ? Math.round(val) : Math.round((km * 100000) / stepCm);
  const timeMin = km * pace;
  const speed = pace > 0 ? 60 / pace : 0;
  return { km, steps, pace, timeMin, speed };
}
function fmtWalkTime(min) {
  const total = Math.round(min);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
}
function renderWalk() {
  const mode = state.walkMode === 'steps' ? 'steps' : 'km';
  qsa('#walkModeSeg button').forEach(b => b.classList.toggle('active', b.dataset.wmode === mode));
  $('walkValLbl').textContent = mode === 'km' ? 'Дистанция (км)' : 'Количество шагов';
  $('walkVal').setAttribute('inputmode', mode === 'km' ? 'decimal' : 'numeric');
  $('walkVal').setAttribute('step', mode === 'km' ? '0.1' : '100');
  if (!$('walkDate').value) $('walkDate').value = todayKey();
  const m = calcWalkMetrics();
  $('walkOutKm').textContent = `${m.km.toFixed(2)} км`;
  $('walkOutSteps').textContent = m.steps.toLocaleString('ru-RU');
  $('walkOutTime').textContent = fmtWalkTime(m.timeMin);
  $('walkOutSpeed').textContent = `${m.speed.toFixed(1)} км/ч`;

  const log = Array.isArray(state.walkLog) ? state.walkLog : [];
  const totalKm = log.reduce((s, r) => s + (Number(r.km) || 0), 0);
  $('walkSummary').textContent = `Всего: ${totalKm.toFixed(1)} км (${log.length})`;
  if ($('homeWalkMonthKm') || $('homeWalkLast')) {
    const curMonth = todayKey().slice(0, 7);
    const monthKm = log.filter(r => typeof r.date === 'string' && r.date.startsWith(curMonth)).reduce((s, r) => s + (Number(r.km) || 0), 0);
    if ($('homeWalkMonthKm')) $('homeWalkMonthKm').textContent = `${monthKm.toFixed(1)} км за мес.`;
    if ($('homeWalkLast')) {
      if (log.length) {
        const last = log[0];
        $('homeWalkLast').textContent = `Последняя: ${Number(last.km).toFixed(2)} км · ${Number(last.steps).toLocaleString('ru-RU')} шагов (${last.date})`;
      } else {
        $('homeWalkLast').textContent = 'Записей пока нет.';
      }
    }
  }
  const wrap = $('walkLogList');
  if (!log.length) {
    wrap.innerHTML = '<div class="small muted">Записей пока нет.</div>';
    return;
  }
  wrap.innerHTML = log.map(r => `<div class="log-row">
    <div class="grow">
      <div class="mono" style="font-weight:600">${Number(r.km).toFixed(2)} км <span class="muted" style="font-weight:400">· ${Number(r.steps).toLocaleString('ru-RU')} шагов</span></div>
      <div class="small muted">${esc(r.date)} · ${fmtWalkTime(r.timeMin)} · темп ${Number(r.pace).toFixed(1)} мин/км</div>
    </div>
    <button type="button" class="btn-del-row" data-walkdel="${esc(r.id)}" aria-label="Удалить прогулку">x</button>
  </div>`).join('');
  wrap.querySelectorAll('[data-walkdel]').forEach(btn => btn.addEventListener('click', () => {
    const idx = state.walkLog.findIndex(x => x.id === btn.dataset.walkdel);
    if (idx < 0) return;
    const removed = state.walkLog[idx];
    state.walkLog.splice(idx, 1);
    saveState();
    renderWalk();
    playClick();
    showUndo('Прогулка удалена', () => {
      state.walkLog.splice(Math.min(idx, state.walkLog.length), 0, removed);
      saveState();
      renderWalk();
    });
  }));
}
qsa('#walkModeSeg button').forEach(b => b.addEventListener('click', () => {
  const prev = calcWalkMetrics();
  state.walkMode = b.dataset.wmode;
  $('walkVal').value = state.walkMode === 'steps' ? String(prev.steps || 5000) : prev.km.toFixed(1);
  saveState();
  renderWalk();
  playClick();
}));
['walkVal', 'walkPace', 'walkStepCm'].forEach(id => $(id).addEventListener('input', renderWalk));
$('walkSaveBtn').addEventListener('click', () => {
  const m = calcWalkMetrics();
  if (m.km <= 0) { toast('Укажи дистанцию больше 0'); return; }
  const date = $('walkDate').value || todayKey();
  if (!Array.isArray(state.walkLog)) state.walkLog = [];
  state.walkLog.unshift({ id: 'wk_' + Date.now() + '_' + Math.floor(Math.random() * 1000), date, km: Number(m.km.toFixed(2)), steps: m.steps, pace: m.pace, timeMin: Math.round(m.timeMin) });
  saveState();
  renderWalk();
  playClick();
  toast('Прогулка сохранена', `${m.km.toFixed(2)} км`);
});

/* ---------- Sleep Tracker ---------- */
function fmtSleepTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function dateOffsetKey(daysAgo) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function renderSleep() {
  if (!$('slDate').value) $('slDate').value = todayKey();
  const sleeping = typeof state.sleepStart === 'number' && state.sleepStart > 0;
  $('btnSleepStart').disabled = sleeping;
  $('btnSleepEnd').disabled = !sleeping;
  if (sleeping) {
    const mins = Math.max(0, Math.round((Date.now() - state.sleepStart) / 60000));
    $('sleepStatus').textContent = `Сон начат в ${fmtSleepTime(state.sleepStart)} (${Math.floor(mins / 60)} ч ${mins % 60} мин).`;
  } else {
    $('sleepStatus').textContent = 'Сейчас не отслеживается.';
  }

  const log = Array.isArray(state.sleepLog) ? state.sleepLog : [];
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const key = dateOffsetKey(i);
    const hrs = log.filter(r => r.date === key).reduce((s, r) => s + (Number(r.hours) || 0), 0);
    const lbl = key.slice(8, 10) + '.' + key.slice(5, 7);
    days.push({ key, lbl, hrs });
  }
  const nonZero = days.filter(d => d.hrs > 0);
  const avg = nonZero.length ? nonZero.reduce((s, d) => s + d.hrs, 0) / nonZero.length : 0;
  $('sleepAvg').textContent = nonZero.length ? `Среднее (7 дн.): ${avg.toFixed(1)} ч` : 'Среднее (7 дн.): --';
  const maxH = Math.max(9, ...days.map(d => d.hrs));
  const chartHtml = days.map(d => {
    const pct = d.hrs > 0 ? Math.min(100, Math.round((d.hrs / maxH) * 100)) : 0;
    const cls = d.hrs === 0 ? 'empty' : (d.hrs < 7 ? 'short' : '');
    return `<div class="bar-col">
      <span class="bar-val">${d.hrs > 0 ? d.hrs.toFixed(1) : ''}</span>
      <div class="bar-track"><div class="bar-fill ${cls}" style="height:${pct}%"></div></div>
      <span class="bar-lbl">${d.lbl}</span>
    </div>`;
  }).join('');
  $('sleepChart').innerHTML = chartHtml;
  if ($('homeSleepChart')) $('homeSleepChart').innerHTML = chartHtml;
  if ($('homeSleepStart')) $('homeSleepStart').disabled = sleeping;
  if ($('homeSleepEnd')) $('homeSleepEnd').disabled = !sleeping;
  if ($('homeSleepAvg')) $('homeSleepAvg').textContent = nonZero.length ? `~${avg.toFixed(1)} ч/д` : '--';
  if ($('homeSleepLast')) {
    if (sleeping) {
      $('homeSleepLast').textContent = $('sleepStatus').textContent;
    } else if (log.length) {
      const last = log[0];
      $('homeSleepLast').textContent = `Последний: ${Number(last.hours).toFixed(1)} ч (${last.range || last.date})`;
    } else {
      $('homeSleepLast').textContent = 'Записей сна пока нет.';
    }
  }

  const listWrap = $('sleepLogList');
  if (!log.length) {
    listWrap.innerHTML = '<div class="small muted">Записей сна пока нет.</div>';
    return;
  }
  listWrap.innerHTML = log.slice(0, 14).map(r => `<div class="log-row">
    <div class="grow">
      <div class="mono" style="font-weight:600">${Number(r.hours).toFixed(1)} ч <span class="muted" style="font-weight:400">· ${esc(r.range || '')}</span></div>
      <div class="small muted">${esc(r.date)}</div>
    </div>
    <button type="button" class="btn-del-row" data-sldel="${esc(r.id)}" aria-label="Удалить запись сна">x</button>
  </div>`).join('');
  listWrap.querySelectorAll('[data-sldel]').forEach(btn => btn.addEventListener('click', () => {
    const idx = state.sleepLog.findIndex(x => x.id === btn.dataset.sldel);
    if (idx < 0) return;
    const removed = state.sleepLog[idx];
    state.sleepLog.splice(idx, 1);
    saveState();
    renderSleep();
    playClick();
    showUndo('Запись сна удалена', () => {
      state.sleepLog.splice(Math.min(idx, state.sleepLog.length), 0, removed);
      saveState();
      renderSleep();
    });
  }));
}
function sleepStartAction() {
  state.sleepStart = Date.now();
  saveState();
  renderSleep();
  playClick();
  toast('Спокойной ночи', `Зафиксировано: ${fmtSleepTime(state.sleepStart)}`);
}
function sleepEndAction() {
  if (!state.sleepStart) return;
  const endTs = Date.now();
  const hours = Math.max(0.1, Number(((endTs - state.sleepStart) / 3600000).toFixed(2)));
  const range = `${fmtSleepTime(state.sleepStart)}–${fmtSleepTime(endTs)}`;
  if (!Array.isArray(state.sleepLog)) state.sleepLog = [];
  state.sleepLog.unshift({ id: 'sl_' + Date.now() + '_' + Math.floor(Math.random() * 1000), date: todayKey(), startTs: state.sleepStart, endTs, hours, range });
  state.sleepStart = null;
  saveState();
  renderSleep();
  playClick();
  toast('Доброе утро', `Записано: ${hours.toFixed(1)} ч`);
}
$('btnSleepStart').addEventListener('click', sleepStartAction);
$('btnSleepEnd').addEventListener('click', sleepEndAction);
if ($('homeSleepStart')) $('homeSleepStart').addEventListener('click', sleepStartAction);
if ($('homeSleepEnd')) $('homeSleepEnd').addEventListener('click', sleepEndAction);
$('sleepManualForm').addEventListener('submit', e => {
  e.preventDefault();
  const date = $('slDate').value || todayKey();
  const st = $('slStart').value;
  const en = $('slEnd').value;
  if (!st || !en) { toast('Укажи время начала и подъёма'); return; }
  const [sh, sm] = st.split(':').map(Number);
  const [eh, em] = en.split(':').map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins <= 0) mins += 1440;
  const hours = Number((mins / 60).toFixed(2));
  if (!Array.isArray(state.sleepLog)) state.sleepLog = [];
  state.sleepLog.unshift({ id: 'sl_' + Date.now() + '_' + Math.floor(Math.random() * 1000), date, hours, range: `${st}–${en}` });
  saveState();
  renderSleep();
  playClick();
  toast('Запись сна добавлена', `${hours.toFixed(1)} ч`);
});

/* ---------- Offline Cheat Sheets (Шпаргалки v18 — 9 предметов) ---------- */
const CHEAT_LABELS = {
  alg: 'Алгебра',
  geom: 'Геометрия',
  phys: 'Физика',
  chem: 'Химия',
  rus: 'Русский',
  inf: 'Информатика',
  eng: 'Английский',
  bio: 'Биология',
  hist: 'История'
};
const CHEAT_DATA = {};
let _cheatsPromise = null;
function loadCheatsData() {
  if (_cheatsPromise) return _cheatsPromise;
  if (typeof fetch !== 'function') return Promise.resolve(CHEAT_DATA);
  _cheatsPromise = fetch('./data/cheats.json')
    .then(r => (r && r.ok) ? r.json() : null)
    .then(obj => {
      if (obj && typeof obj === 'object') {
        Object.assign(CHEAT_DATA, obj);
        if (typeof renderCheats === 'function') renderCheats();
      }
      return CHEAT_DATA;
    })
    .catch(() => CHEAT_DATA);
  return _cheatsPromise;
}
function renderCheatCards(cards, defaultOpenFirst = true, showTag = '') {
  return cards.map((c, idx) => `<details class="cheat-acc"${(showTag || (defaultOpenFirst && idx === 0)) ? ' open' : ''}>
    <summary><span>${esc(c.title)}</span>${showTag ? `<span class="cheat-subj-tag">${esc(showTag)}</span>` : ''}</summary>
    <div class="cheat-acc-body">${c.body}</div>
  </details>`).join('');
}

function renderCheats() { if (!$('cheatTabs') && !$('cheatList')) return;
  const qEl = $('cheatSearch');
  const q = qEl ? qEl.value.trim().toLowerCase() : '';
  const clr = $('clearCheatSearch');
  if (clr) clr.classList.toggle('hidden', !q);
  const tabsEl = $('cheatTabs');
  const bodyEl = $('cheatBody');
  const countEl = $('cheatCountLbl');
  if (!bodyEl) return;
  if (!Object.keys(CHEAT_DATA).length) {
    loadCheatsData();
    bodyEl.innerHTML = '<div class="small muted" style="padding:10px 4px">Загрузка шпаргалок…</div>';
    return;
  }

  if (q) {
    if (tabsEl) tabsEl.classList.add('hidden');
    const hits = [];
    Object.keys(CHEAT_DATA).forEach(k => {
      const label = CHEAT_LABELS[k] || k;
      (CHEAT_DATA[k] || []).forEach(c => {
        const plain = (label + ' ' + c.title + ' ' + c.body.replace(/<[^>]+>/g, ' ')).toLowerCase();
        if (plain.includes(q)) hits.push({ label, card: c });
      });
    });
    if (countEl) countEl.textContent = `Найдено: ${hits.length}`;
    if (!hits.length) {
      bodyEl.innerHTML = `<div class="small muted" style="padding:10px 2px">По запросу «${esc(qEl.value.trim())}» ничего не найдено.</div>`;
      return;
    }
    bodyEl.innerHTML = hits.map(h => renderCheatCards([h.card], true, h.label)).join('');
    return;
  }

  if (tabsEl) tabsEl.classList.remove('hidden');
  if (countEl) countEl.textContent = '8 класс · 9 предметов';
  const key = CHEAT_DATA[state.cheatTab] ? state.cheatTab : 'alg';
  state.cheatTab = key;
  qsa('#cheatTabs button').forEach(b => b.classList.toggle('active', b.dataset.cheat === key));
  bodyEl.innerHTML = renderCheatCards(CHEAT_DATA[key], true, '');
}
qsa('#cheatTabs button').forEach(b => b.addEventListener('click', () => {
  state.cheatTab = b.dataset.cheat;
  saveState();
  renderCheats();
  playClick();
}));
if ($('cheatSearch')) {
  $('cheatSearch').addEventListener('input', renderCheats);
  $('cheatSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); $('cheatSearch').blur(); }
  });
}
if ($('clearCheatSearch')) {
  $('clearCheatSearch').addEventListener('click', () => {
    if ($('cheatSearch')) { $('cheatSearch').value = ''; $('cheatSearch').focus(); }
    renderCheats();
    playClick();
  });
}

/* ---------- Custom Records & Stats (empty default) ---------- */
function renderStats() {
  const wrap = $('statsList');
  const list = Array.isArray(state.customStats) ? state.customStats : [];
  if (!list.length) {
    wrap.innerHTML = '<div class="small muted" style="padding:8px 2px">Пока пусто. Нажми «+ Характеристика», чтобы начать отслеживать свой показатель.</div>';
    return;
  }
  wrap.innerHTML = list.map(st => {
    const entries = Array.isArray(st.entries) ? st.entries.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)) : [];
    const rule = st.rule === 'min' ? 'min' : 'max';
    const unit = st.unit ? ' ' + st.unit : '';
    let bestStr = '--';
    let deltaHtml = '<span class="delta-flat">нужно 2 замера</span>';
    if (entries.length) {
      const vals = entries.map(e => Number(e.value));
      const best = rule === 'min' ? Math.min(...vals) : Math.max(...vals);
      bestStr = `${Number(best.toFixed(2))}${unit}`;
      if (entries.length >= 2) {
        const last = vals[vals.length - 1];
        const prev = vals[vals.length - 2];
        const diff = Number((last - prev).toFixed(2));
        if (diff === 0) deltaHtml = '<span class="delta-flat">0</span>';
        else {
          const improved = rule === 'min' ? diff < 0 : diff > 0;
          const sign = diff > 0 ? '+' : '';
          deltaHtml = `<span class="${improved ? 'delta-good' : 'delta-bad'}">${sign}${diff}${unit} (${improved ? 'рост' : 'спад'})</span>`;
        }
      }
    }
    const recent = entries.slice(-10);
    const maxV = recent.length ? Math.max(...recent.map(e => Math.abs(Number(e.value))), 0.001) : 1;
    const minV = recent.length ? Math.min(...recent.map(e => Number(e.value))) : 0;
    const barsHtml = recent.length ? recent.map(e => {
      const v = Number(e.value);
      const pct = maxV === minV ? 60 : Math.max(12, Math.round((Math.abs(v) / maxV) * 100));
      return `<div class="bar-col">
        <span class="bar-val">${Number(v.toFixed(1))}</span>
        <div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div>
        <span class="bar-lbl">${e.date.slice(8, 10)}.${e.date.slice(5, 7)}</span>
      </div>`;
    }).join('') : '<div class="small muted" style="padding:6px 0">Нет замеров.</div>';
    const histRows = entries.slice().reverse().map(e => `<div class="log-row">
      <span class="mono">${Number(e.value)}${esc(unit)}</span>
      <span class="small muted grow">${esc(e.date)}</span>
      <button type="button" class="btn-del-row" data-stedel="${esc(st.id)}" data-entid="${esc(e.id)}" aria-label="Удалить замер">x</button>
    </div>`).join('');
    return `<div class="item-card" data-statid="${esc(st.id)}">
      <div class="between" style="flex-wrap:wrap;gap:6px">
        <div>
          <strong style="font-size:14px">${esc(st.name)}</strong>
          <span class="badge" style="margin-left:6px">${rule === 'min' ? 'меньше лучше' : 'больше лучше'}</span>
        </div>
        <button type="button" class="btn-del-row" data-stdel="${esc(st.id)}" aria-label="Удалить характеристику">x</button>
      </div>
      <div class="between mt-8" style="flex-wrap:wrap;gap:6px">
        <div class="small">Рекорд: <strong class="mono">${esc(bestStr)}</strong></div>
        <div class="small">К предыдущему: ${deltaHtml}</div>
      </div>
      <div class="bar-chart-dyn mt-8">${barsHtml}</div>
      <form class="grid-3 mt-8" data-staddform="${esc(st.id)}" autocomplete="off">
        <input type="number" class="v12-input" inputmode="decimal" step="any" data-stval="${esc(st.id)}" placeholder="Значение" autocomplete="off">
        <input type="date" class="v12-input" data-stdate="${esc(st.id)}" value="${todayKey()}">
        <button type="submit" class="btn btn-accent">+ Замер</button>
      </form>
      ${entries.length ? `<details class="more"><summary>История замеров (${entries.length})</summary><div class="more-body">${histRows}</div></details>` : ''}
    </div>`;
  }).join('');

  wrap.querySelectorAll('[data-stdel]').forEach(btn => btn.addEventListener('click', () => {
    const idx = state.customStats.findIndex(x => x.id === btn.dataset.stdel);
    if (idx < 0) return;
    const removed = state.customStats[idx];
    state.customStats.splice(idx, 1);
    saveState();
    renderStats();
    playClick();
    showUndo('Характеристика удалена', () => {
      state.customStats.splice(Math.min(idx, state.customStats.length), 0, removed);
      saveState();
      renderStats();
    });
  }));
  wrap.querySelectorAll('[data-staddform]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const sid = form.dataset.staddform;
    const st = state.customStats.find(x => x.id === sid);
    if (!st) return;
    const valInp = form.querySelector(`[data-stval="${sid}"]`);
    const dateInp = form.querySelector(`[data-stdate="${sid}"]`);
    const val = parseFloat(valInp.value);
    if (!Number.isFinite(val)) { toast('Укажи числовое значение'); return; }
    const date = (dateInp && dateInp.value) || todayKey();
    if (!Array.isArray(st.entries)) st.entries = [];
    st.entries.push({ id: 'en_' + Date.now() + '_' + Math.floor(Math.random() * 1000), date, value: val });
    saveState();
    renderStats();
    playClick();
    toast('Замер добавлен', `${st.name}: ${val}${st.unit ? ' ' + st.unit : ''}`);
  }));
  wrap.querySelectorAll('[data-stedel]').forEach(btn => btn.addEventListener('click', () => {
    const st = state.customStats.find(x => x.id === btn.dataset.stedel);
    if (!st || !Array.isArray(st.entries)) return;
    const idx = st.entries.findIndex(x => x.id === btn.dataset.entid);
    if (idx < 0) return;
    const removed = st.entries[idx];
    st.entries.splice(idx, 1);
    saveState();
    renderStats();
    playClick();
    showUndo('Замер удалён', () => {
      st.entries.splice(Math.min(idx, st.entries.length), 0, removed);
      saveState();
      renderStats();
    });
  }));
}
$('btnToggleStatForm').addEventListener('click', () => {
  $('statCreateForm').classList.toggle('hidden');
  playClick();
});
$('btnCancelStatForm').addEventListener('click', () => {
  $('statCreateForm').classList.add('hidden');
  playClick();
});
$('statCreateForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('stName').value.trim();
  const unit = $('stUnit').value.trim();
  const rule = $('stRule').value === 'min' ? 'min' : 'max';
  if (!name) { toast('Укажи название характеристики'); return; }
  if (!Array.isArray(state.customStats)) state.customStats = [];
  state.customStats.unshift({ id: 'cs_' + Date.now() + '_' + Math.floor(Math.random() * 1000), name, unit, rule, entries: [] });
  $('stName').value = '';
  $('stUnit').value = '';
  $('statCreateForm').classList.add('hidden');
  saveState();
  renderStats();
  playClick();
  toast('Характеристика создана', name);
});

/* ---------- Truth Table Generator (safe parser, no eval) ---------- */
function ttTokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '(' || ch === ')') { tokens.push({ t: ch }); i++; continue; }
    if (ch === '¬' || ch === '!') { tokens.push({ t: 'NOT' }); i++; continue; }
    if (ch === '∧' || ch === '&') {
      if (ch === '&' && expr[i + 1] === '&') i++;
      tokens.push({ t: 'AND' }); i++; continue;
    }
    if (ch === '∨' || ch === '|') {
      if (ch === '|' && expr[i + 1] === '|') i++;
      tokens.push({ t: 'OR' }); i++; continue;
    }
    if (ch === '→') { tokens.push({ t: 'IMP' }); i++; continue; }
    if (ch === '-' && expr[i + 1] === '>') { tokens.push({ t: 'IMP' }); i += 2; continue; }
    if (ch === '↔') { tokens.push({ t: 'EQV' }); i++; continue; }
    if (ch === '<' && expr[i + 1] === '-' && expr[i + 2] === '>') { tokens.push({ t: 'EQV' }); i += 3; continue; }
    if (/[A-Ca-c]/.test(ch)) {
      const up = ch.toUpperCase();
      tokens.push({ t: 'VAR', v: up }); i++; continue;
    }
    throw new Error('Неизвестный символ: ' + ch);
  }
  return tokens;
}
function ttParse(tokens) {
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];
  function parseEqv() {
    let left = parseImp();
    while (peek() && peek().t === 'EQV') { consume(); const right = parseImp(); left = { k: 'EQV', l: left, r: right, label: `(${left.label} ↔ ${right.label})` }; }
    return left;
  }
  function parseImp() {
    let left = parseOr();
    if (peek() && peek().t === 'IMP') { consume(); const right = parseImp(); left = { k: 'IMP', l: left, r: right, label: `(${left.label} → ${right.label})` }; }
    return left;
  }
  function parseOr() {
    let left = parseAnd();
    while (peek() && peek().t === 'OR') { consume(); const right = parseAnd(); left = { k: 'OR', l: left, r: right, label: `(${left.label} ∨ ${right.label})` }; }
    return left;
  }
  function parseAnd() {
    let left = parseNot();
    while (peek() && peek().t === 'AND') { consume(); const right = parseNot(); left = { k: 'AND', l: left, r: right, label: `(${left.label} ∧ ${right.label})` }; }
    return left;
  }
  function parseNot() {
    if (peek() && peek().t === 'NOT') { consume(); const a = parseNot(); return { k: 'NOT', a, label: `¬${a.label}` }; }
    return parsePrimary();
  }
  function parsePrimary() {
    const tk = peek();
    if (!tk) throw new Error('Ожидалась переменная или "("');
    if (tk.t === 'VAR') { consume(); return { k: 'VAR', v: tk.v, label: tk.v }; }
    if (tk.t === '(') {
      consume();
      const inner = parseEqv();
      if (!peek() || peek().t !== ')') throw new Error('Не хватает закрывающей ")"');
      consume();
      return inner;
    }
    throw new Error('Лишний оператор в выражении');
  }
  if (!tokens.length) throw new Error('Введите формулу');
  const ast = parseEqv();
  if (pos < tokens.length) throw new Error('Лишние символы в конце формулы');
  return ast;
}
function ttEval(node, env, map) {
  let val;
  if (node.k === 'VAR') val = env[node.v];
  else if (node.k === 'NOT') val = ttEval(node.a, env, map) ? 0 : 1;
  else if (node.k === 'AND') { const lv = ttEval(node.l, env, map); const rv = ttEval(node.r, env, map); val = (lv && rv) ? 1 : 0; }
  else if (node.k === 'OR') { const lv = ttEval(node.l, env, map); const rv = ttEval(node.r, env, map); val = (lv || rv) ? 1 : 0; }
  else if (node.k === 'IMP') { const a = ttEval(node.l, env, map); const b = ttEval(node.r, env, map); val = (!a || b) ? 1 : 0; }
  else if (node.k === 'EQV') val = (ttEval(node.l, env, map) === ttEval(node.r, env, map)) ? 1 : 0;
  if (node.k !== 'VAR') map[node.label] = val;
  return val;
}
function ttCollect(node, vars, subs) {
  if (node.k === 'VAR') { vars.add(node.v); return; }
  if (node.k === 'NOT') ttCollect(node.a, vars, subs);
  else { ttCollect(node.l, vars, subs); ttCollect(node.r, vars, subs); }
  if (!subs.includes(node.label)) subs.push(node.label);
}
function renderTruthTable() {
  const err = $('ttErr'), out = $('ttOut');
  if (!err || !out) return;
  const raw = ($('ttExpr').value || '').trim();
  err.textContent = '';
  try {
    const ast = ttParse(ttTokenize(raw));
    const vSet = new Set();
    const subs = [];
    ttCollect(ast, vSet, subs);
    const vars = Array.from(vSet).sort();
    if (!vars.length) throw new Error('Добавьте переменную A, B или C');
    const rows = 1 << vars.length;
    const finalLabel = subs[subs.length - 1];
    let html = '<table class="tt-table"><thead><tr>' +
      vars.map(v => `<th>${esc(v)}</th>`).join('') +
      subs.map(s => `<th class="${s === finalLabel ? 'tt-res-col' : ''}">${esc(s)}</th>`).join('') +
      '</tr></thead><tbody>';
    for (let m = 0; m < rows; m++) {
      const env = {};
      vars.forEach((v, idx) => { env[v] = (m >> (vars.length - 1 - idx)) & 1; });
      const vals = {};
      ttEval(ast, env, vals);
      html += '<tr>' +
        vars.map(v => `<td>${env[v]}</td>`).join('') +
        subs.map(s => {
          const val = vals[s];
          const cls = s === finalLabel ? (val ? 'tt-res-1' : 'tt-res-0') : '';
          return `<td class="${cls}">${val}</td>`;
        }).join('') +
        '</tr>';
    }
    html += '</tbody></table>';
    out.innerHTML = html;
  } catch (e) {
    out.innerHTML = '';
    err.textContent = e.message || 'Ошибка в формуле';
  }
}
$('ttBuildBtn').addEventListener('click', () => { renderTruthTable(); playClick(); });
$('ttExpr').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); renderTruthTable(); } });
$('ttClearBtn').addEventListener('click', () => { $('ttExpr').value = ''; $('ttOut').innerHTML = ''; $('ttErr').textContent = ''; playClick(); });
qsa('#ttKeys [data-ttins]').forEach(b => b.addEventListener('click', () => {
  const inp = $('ttExpr');
  const s = b.dataset.ttins;
  const st = inp.selectionStart ?? inp.value.length;
  const en = inp.selectionEnd ?? inp.value.length;
  inp.value = inp.value.slice(0, st) + s + inp.value.slice(en);
  inp.focus();
  playClick();
}));

/* ---------- Mini-Calendar & Daily Tasks ---------- */
const CAL_MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
let calCursor = new Date();
calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth(), 1);
let calSelected = todayKey();
function fmtYmd(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function renderCalendar() {
  const grid = $('calGrid');
  if (!grid) return;
  const y = calCursor.getFullYear(), m = calCursor.getMonth();
  $('calMonthTitle').textContent = `${CAL_MONTHS[m]} ${y}`;
  $('calSelLabel').textContent = calSelected;
  const today = todayKey();
  const tasksMap = state.calTasks && typeof state.calTasks === 'object' ? state.calTasks : {};
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    let cy = y, cm = m, cd, other = false;
    if (i < firstDow) {
      cd = prevDays - firstDow + 1 + i; cm = m - 1; if (cm < 0) { cm = 11; cy--; } other = true;
    } else if (i >= firstDow + daysInMonth) {
      cd = i - firstDow - daysInMonth + 1; cm = m + 1; if (cm > 11) { cm = 0; cy++; } other = true;
    } else {
      cd = i - firstDow + 1;
    }
    const key = fmtYmd(cy, cm, cd);
    const hasTasks = Array.isArray(tasksMap[key]) && tasksMap[key].length > 0;
    const cls = ['cal-cell', other ? 'other' : '', key === today ? 'today' : '', key === calSelected ? 'sel' : ''].filter(Boolean).join(' ');
    cells += `<button type="button" class="${cls}" data-calday="${key}"><span>${cd}</span>${hasTasks ? '<span class="cal-dot"></span>' : ''}</button>`;
  }
  const bindGrid = (el) => {
    if (!el) return;
    el.innerHTML = cells;
    el.querySelectorAll('[data-calday]').forEach(btn => btn.addEventListener('click', () => {
      calSelected = btn.dataset.calday;
      renderCalendar();
      playClick();
    }));
  };
  bindGrid(grid);
  bindGrid($('homeCalGrid'));
  if ($('homeCalMonthTitle')) $('homeCalMonthTitle').textContent = `${CAL_MONTHS[m]} ${y}`;
  if ($('homeCalSelLabel')) $('homeCalSelLabel').textContent = calSelected;
  renderCalTasks();
}
function renderCalTasksInto(wrap, titleEl, idPrefix) {
  if (!wrap) return;
  if (titleEl) titleEl.textContent = `Дела на ${calSelected}`;
  const list = (state.calTasks && Array.isArray(state.calTasks[calSelected])) ? state.calTasks[calSelected] : [];
  if (!list.length) {
    wrap.innerHTML = '<div class="small muted">На этот день дел нет.</div>';
    return;
  }
  wrap.innerHTML = list.map(t => `<div class="check-item ${t.done ? 'done' : ''}">
    <input type="checkbox" id="${idPrefix}_${esc(t.id)}" data-ctid="${esc(t.id)}" ${t.done ? 'checked' : ''}>
    <label class="item-label" for="${idPrefix}_${esc(t.id)}">${esc(t.text)}</label>
    <button type="button" class="btn-del-row" data-ctdel="${esc(t.id)}" aria-label="Удалить дело">x</button>
  </div>`).join('');
  wrap.querySelectorAll('[data-ctid]').forEach(cb => cb.addEventListener('change', e => {
    const it = (state.calTasks[calSelected] || []).find(x => x.id === e.target.dataset.ctid);
    if (!it) return;
    it.done = e.target.checked;
    saveState(); renderCalTasks(); playClick();
  }));
  wrap.querySelectorAll('[data-ctdel]').forEach(btn => btn.addEventListener('click', () => {
    const arr = state.calTasks[calSelected];
    if (!Array.isArray(arr)) return;
    const idx = arr.findIndex(x => x.id === btn.dataset.ctdel);
    if (idx < 0) return;
    const removed = arr[idx];
    const dayKey = calSelected;
    arr.splice(idx, 1);
    if (!arr.length) delete state.calTasks[dayKey];
    saveState(); renderCalendar(); playClick();
    showUndo('Дело удалено', () => {
      if (!Array.isArray(state.calTasks[dayKey])) state.calTasks[dayKey] = [];
      state.calTasks[dayKey].splice(Math.min(idx, state.calTasks[dayKey].length), 0, removed);
      saveState(); renderCalendar();
    });
  }));
}
function renderCalTasks() {
  if (typeof renderNowTodayTasks === 'function') renderNowTodayTasks();
  renderCalTasksInto($('calTaskList'), $('calTasksTitle'), 'ct');
  renderCalTasksInto($('homeCalTaskList'), $('homeCalTasksTitle'), 'hct');
}
$('calPrev').addEventListener('click', () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1); renderCalendar(); playClick(); });
$('calNext').addEventListener('click', () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1); renderCalendar(); playClick(); });
if ($('homeCalPrev')) $('homeCalPrev').addEventListener('click', () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1); renderCalendar(); playClick(); });
if ($('homeCalNext')) $('homeCalNext').addEventListener('click', () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1); renderCalendar(); playClick(); });
if ($('homeCalTaskForm')) $('homeCalTaskForm').addEventListener('submit', e => {
  e.preventDefault();
  const txt = $('homeCalTaskInput').value.trim();
  if (!txt) return;
  if (!state.calTasks || typeof state.calTasks !== 'object') state.calTasks = {};
  if (!Array.isArray(state.calTasks[calSelected])) state.calTasks[calSelected] = [];
  state.calTasks[calSelected].push({ id: 'ct_' + Date.now() + '_' + Math.floor(Math.random() * 1000), text: txt, done: false });
  $('homeCalTaskInput').value = '';
  saveState(); renderCalendar(); playClick();
});
$('calTaskForm').addEventListener('submit', e => {
  e.preventDefault();
  const txt = $('calTaskInput').value.trim();
  if (!txt) return;
  if (!state.calTasks || typeof state.calTasks !== 'object') state.calTasks = {};
  if (!Array.isArray(state.calTasks[calSelected])) state.calTasks[calSelected] = [];
  state.calTasks[calSelected].push({ id: 'ct_' + Date.now() + '_' + Math.floor(Math.random() * 1000), text: txt, done: false });
  $('calTaskInput').value = '';
  saveState(); renderCalendar(); playClick();
});

/* ---------- Scratchpad ---------- */
function checkNoteAuto() {
  if (state.noteAuto24 && state.noteTs && Date.now() - state.noteTs > 86400000) {
    state.noteText = ''; state.noteTs = 0; saveState();
  }
}
function renderNote() {
  checkNoteAuto();
  $('noteText').value = state.noteText || '';
  $('noteAuto24').checked = !!state.noteAuto24;
  $('noteMeta').textContent = state.noteText ? `Символов: ${state.noteText.length}` : 'Пусто';
}
$('noteText').addEventListener('input', e => {
  state.noteText = e.target.value; state.noteTs = Date.now(); saveState();
  $('noteMeta').textContent = state.noteText ? `Символов: ${state.noteText.length}` : 'Пусто';
});
$('noteAuto24').addEventListener('change', e => { state.noteAuto24 = e.target.checked; saveState(); });
$('noteClear').addEventListener('click', () => {
  const prevTxt = state.noteText || '';
  const prevTs = state.noteTs || 0;
  if (!prevTxt) return;
  state.noteText = ''; state.noteTs = 0; saveState(); renderNote(); playClick();
  showUndo('Черновик очищен', () => {
    state.noteText = prevTxt; state.noteTs = prevTs; saveState(); renderNote();
  });
});
$('noteCopy').addEventListener('click', () => {
  const txt = $('noteText').value;
  if (!txt) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('Скопировано')).catch(() => fallbackCopy(txt));
  } else fallbackCopy(txt);
});
function fallbackCopy(txt) {
  const ta = document.createElement('textarea');
  ta.value = txt; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('Скопировано'); } catch (e) {}
  ta.remove();
}

/* ---------- Gamepad Tester ---------- */
let padRaf = 0;
const PAD_NAMES = ['A/X','B/O','X/Sq','Y/Tr','L1','R1','L2','R2','Shr','Opt','L3','R3','Up','Dn','Lt','Rt','PS','Pad'];
function drawStick(cv, x, y) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height, cx = w / 2, cy = h / 2, r = w * 0.42;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-2').trim();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  ctx.beginPath(); ctx.arc(cx + x * r * 0.85, cy + y * r * 0.85, 8, 0, Math.PI * 2); ctx.fill();
}
function initPadGrid() {
  $('padBtns').innerHTML = PAD_NAMES.map((n, i) => `<div class="pad-btn" id="pbtn_${i}">${n}</div>`).join('');
  drawStick($('padL'), 0, 0);
  drawStick($('padR'), 0, 0);
}
function padTick() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = Array.from(pads).find(Boolean);
  if (p) {
    $('padStatus').textContent = p.id.slice(0, 32);
    const lx = Math.abs(p.axes[0] || 0) < 0.04 ? 0 : p.axes[0];
    const ly = Math.abs(p.axes[1] || 0) < 0.04 ? 0 : p.axes[1];
    const rx = Math.abs(p.axes[2] || 0) < 0.04 ? 0 : p.axes[2];
    const ry = Math.abs(p.axes[3] || 0) < 0.04 ? 0 : p.axes[3];
    drawStick($('padL'), lx, ly); drawStick($('padR'), rx, ry);
    $('padLVal').textContent = `L: ${lx.toFixed(2)}, ${ly.toFixed(2)}`;
    $('padRVal').textContent = `R: ${rx.toFixed(2)}, ${ry.toFixed(2)}`;
    const l2 = p.buttons[6] ? p.buttons[6].value : 0;
    const r2 = p.buttons[7] ? p.buttons[7].value : 0;
    $('padL2Val').textContent = `${Math.round(l2 * 100)}%`; $('padL2Bar').style.width = `${l2 * 100}%`;
    $('padR2Val').textContent = `${Math.round(r2 * 100)}%`; $('padR2Bar').style.width = `${r2 * 100}%`;
    for (let i = 0; i < PAD_NAMES.length; i++) {
      const el = $(`pbtn_${i}`);
      if (el) el.classList.toggle('on', !!(p.buttons[i] && p.buttons[i].pressed));
    }
  } else {
    $('padStatus').textContent = 'Нажми кнопку на геймпаде';
  }
  padRaf = requestAnimationFrame(padTick);
}
function startPadLoop() { if (!padRaf) padRaf = requestAnimationFrame(padTick); }
function stopPadLoop() { if (padRaf) { cancelAnimationFrame(padRaf); padRaf = 0; } }

/* ---------- Grade Calculator ---------- */
function parseGrades(raw) {
  const matches = String(raw || '').match(/[2-5]/g);
  return matches ? matches.map(Number) : [];
}
function neededCount(sum, n, targetAvg, addVal) {
  if (sum / n >= targetAvg) return 0;
  if (addVal <= targetAvg) return Infinity;
  return Math.max(0, Math.ceil((targetAvg * n - sum) / (addVal - targetAvg) - 1e-9));
}
function renderGrades() {
  const raw = state.grades || '';
  if ($('grInput').value !== raw) $('grInput').value = raw;
  const th = Math.min(0.95, Math.max(0.1, Number(state.gradeThresh) || 0.5));
  qsa('#grThreshSeg button').forEach(b => b.classList.toggle('active', Math.abs(Number(b.dataset.grth) - th) < 0.001));
  if (document.activeElement !== $('grCustomTh')) $('grCustomTh').value = th.toFixed(2);

  const list = parseGrades(raw);
  $('grCount').textContent = String(list.length);
  if (!list.length) {
    $('grAvg').textContent = '--';
    $('grFinal').textContent = '--';
    $('grAdvice').textContent = 'Введите или нажмите оценки выше.';
    return;
  }
  const sum = list.reduce((a, b) => a + b, 0);
  const avg = sum / list.length;
  const whole = Math.floor(avg);
  const frac = avg - whole;
  const finalG = Math.min(5, Math.max(2, frac >= th - 1e-9 ? whole + 1 : whole));
  $('grAvg').textContent = avg.toFixed(2);
  $('grFinal').textContent = String(finalG);
  unlock('grades_used');

  const t4 = 3 + th;
  const t5 = 4 + th;
  const lines = [];
  if (avg >= t5 - 1e-9) {
    lines.push(`Уже хватает на 5 (порог ${t5.toFixed(2)}).`);
  } else {
    const need5for5 = neededCount(sum, list.length, t5, 5);
    lines.push(`До 5 (${t5.toFixed(2)}): нужно ${need5for5} пятёрок подряд.`);
  }
  if (avg < t4 - 1e-9) {
    const need4for4 = neededCount(sum, list.length, t4, 4);
    const need5for4 = neededCount(sum, list.length, t4, 5);
    lines.push(`До 4 (${t4.toFixed(2)}): нужно ${need4for4} четвёрок или ${need5for4} пятёрок подряд.`);
  }
  $('grAdvice').textContent = lines.join(' ');
}
$('grInput').addEventListener('input', e => {
  state.grades = e.target.value;
  saveState(); renderGrades();
});
qsa('[data-gradd]').forEach(b => b.addEventListener('click', () => {
  const cur = parseGrades(state.grades);
  cur.push(Number(b.dataset.gradd));
  state.grades = cur.join(' ');
  saveState(); renderGrades(); playClick();
}));
$('grUndo').addEventListener('click', () => {
  const cur = parseGrades(state.grades);
  if (!cur.length) return;
  cur.pop();
  state.grades = cur.join(' ');
  saveState(); renderGrades(); playClick();
});
$('grClear').addEventListener('click', () => {
  const prev = state.grades || '';
  if (!prev) return;
  state.grades = '';
  saveState(); renderGrades(); playClick();
  showUndo('Оценки очищены', () => { state.grades = prev; saveState(); renderGrades(); });
});
qsa('#grThreshSeg button').forEach(b => b.addEventListener('click', () => {
  state.gradeThresh = Number(b.dataset.grth);
  saveState(); renderGrades(); playClick();
}));
$('grCustomTh').addEventListener('input', e => {
  const v = parseFloat(e.target.value);
  if (isNaN(v) || v < 0.1 || v > 0.95) return;
  state.gradeThresh = v;
  saveState(); renderGrades();
});

/* ---------- Base Converter (DEC / BIN / OCT / HEX) ---------- */
function parseBigIntBase(str, base) {
  const s = str.trim().replace(/[\s_]/g, '').toUpperCase();
  if (!s) return null;
  const reMap = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-F]+$/ };
  if (!reMap[base].test(s)) return false;
  if (base === 10) return BigInt(s);
  if (base === 2) return BigInt('0b' + s);
  if (base === 8) return BigInt('0o' + s);
  return BigInt('0x' + s);
}
function updateBases(sourceId, base) {
  const val = parseBigIntBase($(sourceId).value, base);
  if (val === null) {
    ['bDec','bBin','bOct','bHex'].forEach(id => { if (id !== sourceId) $(id).value = ''; });
    $('baseMsg').textContent = 'Введите число в любое поле для мгновенного перевода.';
    return;
  }
  if (val === false) {
    $('baseMsg').textContent = `Недопустимые символы для основания ${base}.`;
    return;
  }
  if (sourceId !== 'bDec') $('bDec').value = val.toString(10);
  if (sourceId !== 'bBin') $('bBin').value = val.toString(2);
  if (sourceId !== 'bOct') $('bOct').value = val.toString(8);
  if (sourceId !== 'bHex') $('bHex').value = val.toString(16).toUpperCase();
  $('baseMsg').textContent = `Бит: ${val.toString(2).length}`;
  unlock('base_used');
}
$('bDec').addEventListener('input', () => updateBases('bDec', 10));
$('bBin').addEventListener('input', () => updateBases('bBin', 2));
$('bOct').addEventListener('input', () => updateBases('bOct', 8));
$('bHex').addEventListener('input', () => updateBases('bHex', 16));
$('baseClear').addEventListener('click', () => {
  ['bDec','bBin','bOct','bHex'].forEach(id => $(id).value = '');
  $('baseMsg').textContent = 'Введите число в любое поле для мгновенного перевода.';
  playClick();
});
qsa('[data-bcopy]').forEach(b => b.addEventListener('click', () => {
  const txt = $(b.dataset.bcopy).value.trim();
  if (!txt) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('Скопировано')).catch(() => fallbackCopy(txt));
  } else fallbackCopy(txt);
}));

/* ---------- Study Timer (Pomodoro, drift-free) & Complete Wake Lock ---------- */
let pWork = 25, pBreak = 5, pIsWork = true, pLeft = 25 * 60, pInt = 0, pEndTs = 0;
let wakeLockSentinel = null;
function needWakeLock() {
  const swActive = typeof swRunning !== 'undefined' && swRunning;
  const restActive = typeof restInt !== 'undefined' && restInt !== 0 && !restPaused;
  const breathActive = typeof bRunning !== 'undefined' && bRunning;
  const soundLock = typeof sndActive !== 'undefined' && Boolean(sndActive) && Boolean(state && state.soundWakeLock);
  return Boolean(pInt) || swActive || restActive || breathActive || soundLock;
}
async function syncWakeLock() {
  try {
    if (!('wakeLock' in navigator) || !navigator.wakeLock) return;
    if (needWakeLock() && !document.hidden) {
      if (!wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      }
    } else if (wakeLockSentinel) {
      const s = wakeLockSentinel;
      wakeLockSentinel = null;
      await s.release();
    }
  } catch (e) {
    wakeLockSentinel = null;
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (typeof tickRestTimer === 'function') tickRestTimer();
    if (typeof tickPomo === 'function') tickPomo();
    if (typeof tickBreath === 'function') tickBreath();
    if (typeof tickSleepTimer === 'function') tickSleepTimer();
    if (needWakeLock()) syncWakeLock();
  } else if (wakeLockSentinel) {
    syncWakeLock();
  }
});
function renderPomo() {
  $('pomoPhase').textContent = pIsWork ? 'Работа' : 'Отдых';
  $('pomoDisplay').textContent = fmtSec(pLeft);
  $('pomoToggle').textContent = pInt ? 'Пауза' : 'Старт';
  $('pomoCycles').textContent = `Циклов: ${state.pomoCycles || 0}`;
  syncWakeLock();
}
function stopPomo() {
  if (pInt) {
    if (pEndTs) pLeft = Math.max(1, Math.ceil((pEndTs - Date.now()) / 1000));
    clearInterval(pInt);
    pInt = 0;
  }
  pEndTs = 0;
  renderPomo();
}
function tickPomo() {
  if (!pInt || !pEndTs) return;
  const rem = Math.ceil((pEndTs - Date.now()) / 1000);
  if (rem <= 0) {
    playBeep(700, 0.16, 0.06);
    setTimeout(() => playBeep(920, 0.2, 0.06), 180);
    if (navigator.vibrate) try { navigator.vibrate([120, 80, 120]); } catch (e) {}
    if (pIsWork) {
      state.pomoCycles = (state.pomoCycles || 0) + 1;
      saveState();
      unlock('pomo_done');
      gainXp(25);
      markStreakActivity();
      toast('Сессия завершена', 'Время короткого отдыха');
      pIsWork = false; pLeft = pBreak * 60;
    } else {
      toast('Отдых окончен', 'Можно возвращаться к учёбе');
      pIsWork = true; pLeft = pWork * 60;
    }
    pEndTs = Date.now() + pLeft * 1000;
    renderPomo();
    return;
  }
  if (rem !== pLeft) {
    pLeft = rem;
    renderPomo();
  }
}
function togglePomo() {
  if (pInt) { stopPomo(); return; }
  pEndTs = Date.now() + Math.max(1, pLeft) * 1000;
  pInt = setInterval(tickPomo, 250);
  renderPomo();
}
qsa('[data-pomo]').forEach(b => b.addEventListener('click', () => {
  const [wk, br] = b.dataset.pomo.split(',').map(Number);
  pWork = wk; pBreak = br; pIsWork = true; pLeft = wk * 60;
  stopPomo();
  qsa('[data-pomo]').forEach(x => x.classList.toggle('active', x === b));
  playClick();
}));
$('pomoToggle').addEventListener('click', () => {
  togglePomo(); playClick();
});
$('pomoReset').addEventListener('click', () => {
  stopPomo(); pIsWork = true; pLeft = pWork * 60; renderPomo(); playClick();
});

/* ---------- Percent Calculator ---------- */
let pctMode = 'of';
function calcPct() {
  const x = parseFloat($('pctX').value);
  const y = parseFloat($('pctY').value);
  if (isNaN(x) || isNaN(y)) { $('pctRes').textContent = '--'; $('pctSub').textContent = ''; return; }
  if (pctMode === 'of') {
    $('pctXLbl').textContent = 'X (%)'; $('pctYLbl').textContent = 'Y (число)';
    const res = (x / 100) * y;
    $('pctRes').textContent = Number(res.toFixed(4)).toString();
    $('pctSub').textContent = `${x}% от ${y}`;
  } else if (pctMode === 'ratio') {
    $('pctXLbl').textContent = 'X (часть)'; $('pctYLbl').textContent = 'Y (целое)';
    if (y === 0) { $('pctRes').textContent = '--'; $('pctSub').textContent = 'Деление на 0'; return; }
    const res = (x / y) * 100;
    $('pctRes').textContent = `${Number(res.toFixed(2))}%`;
    $('pctSub').textContent = `${x} составляет ${Number(res.toFixed(2))}% от ${y}`;
  } else {
    $('pctXLbl').textContent = 'X (%)'; $('pctYLbl').textContent = 'Y (число)';
    const plus = y * (1 + x / 100);
    const minus = y * (1 - x / 100);
    $('pctRes').textContent = `+${Number(plus.toFixed(2))} / ${Number(minus.toFixed(2))}`;
    $('pctSub').textContent = `${y} + ${x}% = ${Number(plus.toFixed(2))}; ${y} - ${x}% = ${Number(minus.toFixed(2))}`;
  }
}
qsa('#pctModes button').forEach(b => b.addEventListener('click', () => {
  pctMode = b.dataset.pmode;
  qsa('#pctModes button').forEach(x => x.classList.toggle('active', x === b));
  calcPct(); playClick();
}));
$('pctX').addEventListener('input', calcPct);
$('pctY').addEventListener('input', calcPct);

/* ---------- Quadratic Equation Solver ---------- */
function fmtNum(n) {
  return Number.isInteger(n) ? String(n) : Number(n.toFixed(4)).toString();
}
function calcQuad() {
  const a = parseFloat($('qA').value);
  const b = parseFloat($('qB').value);
  const c = parseFloat($('qC').value);
  if (isNaN(a) || isNaN(b) || isNaN(c)) {
    $('qD').textContent = '--'; $('qRoots').textContent = '--'; $('qSteps').textContent = ''; return;
  }
  if (a === 0) {
    $('qD').textContent = 'линейное';
    if (b === 0) {
      $('qRoots').textContent = c === 0 ? 'бесконечно много' : 'нет корней';
      $('qSteps').textContent = `0*x + (${c}) = 0`;
    } else {
      const x = -c / b;
      $('qRoots').textContent = `x = ${fmtNum(x)}`;
      $('qSteps').textContent = `${fmtNum(b)}*x = ${fmtNum(-c)} -> x = ${fmtNum(x)}`;
    }
    return;
  }
  const D = b * b - 4 * a * c;
  $('qD').textContent = fmtNum(D);
  if (D < 0) {
    $('qRoots').textContent = 'нет вещественных корней';
    $('qSteps').textContent = `D = (${fmtNum(b)})² - 4*(${fmtNum(a)})*(${fmtNum(c)}) = ${fmtNum(D)} < 0`;
  } else if (Math.abs(D) < 1e-12) {
    const x = -b / (2 * a);
    $('qRoots').textContent = `x = ${fmtNum(x)}`;
    $('qSteps').textContent = `D = 0
x = -(${fmtNum(b)}) / (2*${fmtNum(a)}) = ${fmtNum(x)}`;
  } else {
    const sd = Math.sqrt(D);
    const x1 = (-b + sd) / (2 * a);
    const x2 = (-b - sd) / (2 * a);
    $('qRoots').textContent = `x1 = ${fmtNum(x1)}, x2 = ${fmtNum(x2)}`;
    unlock('quad_used');
    $('qSteps').textContent = `D = (${fmtNum(b)})² - 4*(${fmtNum(a)})*(${fmtNum(c)}) = ${fmtNum(D)}
sqrt(D) = ${fmtNum(sd)}
x1 = (${fmtNum(-b)} + ${fmtNum(sd)}) / ${fmtNum(2 * a)} = ${fmtNum(x1)}
x2 = (${fmtNum(-b)} - ${fmtNum(sd)}) / ${fmtNum(2 * a)} = ${fmtNum(x2)}`;
  }
}
['qA','qB','qC'].forEach(id => $(id).addEventListener('input', calcQuad));

/* ---------- Formula accordion ---------- */
qsa('[data-ftog]').forEach(b => b.addEventListener('click', () => {
  b.parentElement.classList.toggle('closed');
  playClick();
}));

/* ---------- Circuit Puzzle (Схема) ---------- */
// Bitmask: 1=N, 2=E, 4=S, 8=W
const DIR = [{ dr: -1, dc: 0, b: 1, opp: 4 }, { dr: 0, dc: 1, b: 2, opp: 8 }, { dr: 1, dc: 0, b: 4, opp: 1 }, { dr: 0, dc: -1, b: 8, opp: 2 }];
function rotMask(m, steps) {
  let r = m;
  for (let i = 0; i < (steps & 3); i++) {
    r = ((r << 1) & 15) | (r >> 3);
  }
  return r;
}
let cirN = state.circuitSize === 5 ? 5 : 4;
let cirCells = [], cirMoves = 0, cirWon = false, cirTargets = 0;

function cirBuildTree(n) {
  const masks = Array.from({ length: n * n }, () => 0);
  const vis = Array.from({ length: n * n }, () => false);
  const stack = [0];
  vis[0] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const r = Math.floor(cur / n), c = cur % n;
    const nbrs = [];
    for (const d of DIR) {
      const nr = r + d.dr, nc = c + d.dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr * n + nc]) {
        nbrs.push({ idx: nr * n + nc, b: d.b, opp: d.opp });
      }
    }
    if (!nbrs.length) { stack.pop(); continue; }
    const pick = nbrs[(Math.random() * nbrs.length) | 0];
    masks[cur] |= pick.b;
    masks[pick.idx] |= pick.opp;
    vis[pick.idx] = true;
    stack.push(pick.idx);
  }
  return masks;
}
function cirCountBits(m) { return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1); }

function cirNewLevel() {
  cirN = state.circuitSize === 5 ? 5 : 4;
  qsa('#cirSizeSeg button').forEach(b => b.classList.toggle('active', Number(b.dataset.csize) === cirN));
  const masks = cirBuildTree(cirN);
  cirCells = masks.map((base, idx) => {
    const deg = cirCountBits(base);
    const isSrc = idx === 0;
    const isTgt = !isSrc && deg === 1;
    const rot = Math.floor(Math.random() * 4);
    return { base, rot, visualDeg: rot * 90, isSrc, isTgt, lit: false };
  });
  if (cirCheckSolved()) {
    cirCells[0].rot = (cirCells[0].rot + 1) & 3;
    cirCells[0].visualDeg = cirCells[0].rot * 90;
  }
  cirTargets = cirCells.filter(c => c.isTgt).length;
  cirMoves = 0; cirWon = false;
  cirTrace();
  cirRender(true);
}
function cirTrace() {
  cirCells.forEach(c => c.lit = false);
  const q = [0];
  cirCells[0].lit = true;
  while (q.length) {
    const cur = q.shift();
    const r = Math.floor(cur / cirN), c = cur % cirN;
    const m = rotMask(cirCells[cur].base, cirCells[cur].rot);
    for (const d of DIR) {
      if (!(m & d.b)) continue;
      const nr = r + d.dr, nc = c + d.dc;
      if (nr < 0 || nr >= cirN || nc < 0 || nc >= cirN) continue;
      const nIdx = nr * cirN + nc;
      if (cirCells[nIdx].lit) continue;
      const nm = rotMask(cirCells[nIdx].base, cirCells[nIdx].rot);
      if (nm & d.opp) {
        cirCells[nIdx].lit = true;
        q.push(nIdx);
      }
    }
  }
}
function cirCheckSolved() {
  cirTrace();
  return cirCells.every(c => !c.isTgt || c.lit);
}
function cirSvg(cell) {
  const m = cell.base;
  const col = cell.lit ? 'var(--accent)' : 'var(--border-2)';
  let lines = '';
  if (m & 1) lines += `<line x1="25" y1="25" x2="25" y2="0" stroke="${col}" stroke-width="5" stroke-linecap="square"/>`;
  if (m & 2) lines += `<line x1="25" y1="25" x2="50" y2="25" stroke="${col}" stroke-width="5" stroke-linecap="square"/>`;
  if (m & 4) lines += `<line x1="25" y1="25" x2="25" y2="50" stroke="${col}" stroke-width="5" stroke-linecap="square"/>`;
  if (m & 8) lines += `<line x1="25" y1="25" x2="0" y2="25" stroke="${col}" stroke-width="5" stroke-linecap="square"/>`;
  let center = `<circle cx="25" cy="25" r="4" fill="${col}"/>`;
  if (cell.isSrc) center = `<rect x="17" y="17" width="16" height="16" rx="3" fill="var(--accent)"/>`;
  else if (cell.isTgt) center = `<circle cx="25" cy="25" r="8" fill="${cell.lit ? 'var(--ok)' : 'var(--card)'}" stroke="${cell.lit ? 'var(--ok)' : 'var(--muted)'}" stroke-width="2.5"/>`;
  return `<svg viewBox="0 0 50 50" style="transform:rotate(${cell.visualDeg}deg)">${lines}${center}</svg>`;
}
function cirRender(rebuild = false) {
  const grid = $('cirGrid');
  grid.style.gridTemplateColumns = `repeat(${cirN}, 1fr)`;
  const litT = cirCells.filter(c => c.isTgt && c.lit).length;
  $('cirMeta').textContent = `Уровень ${(state.circuitSolved || 0) + 1} · Ходы: ${cirMoves}`;
  $('cirRecord').textContent = `Рекорд: ${state.circuitBest || 0}`;
  $('cirStatus').textContent = cirWon ? 'Контур замкнут!' : `Узлов запитано: ${litT}/${cirTargets}`;

  if (rebuild || grid.children.length !== cirCells.length) {
    grid.innerHTML = cirCells.map((c, i) => `<button class="cir-cell ${c.lit ? 'lit' : ''} ${c.isSrc ? 'src' : ''} ${c.isTgt ? 'tgt' : ''}" data-cir="${i}" aria-label="Плитка ${i + 1}">${cirSvg(c)}</button>`).join('');
    qsa('[data-cir]', grid).forEach(btn => btn.addEventListener('click', () => {
      if (cirWon) return;
      const idx = Number(btn.dataset.cir);
      const cell = cirCells[idx];
      cell.rot = (cell.rot + 1) & 3;
      cell.visualDeg += 90;
      cirMoves++;
      playClick();
      const solved = cirCheckSolved();
      cirRender(false);
      if (solved) {
        cirWon = true;
        state.circuitSolved = (state.circuitSolved || 0) + 1;
        if (state.circuitSolved > (state.circuitBest || 0)) state.circuitBest = state.circuitSolved;
        saveState();
        gainXp(30);
        markStreakActivity();
        unlock('circuit_first');
        if (state.circuitSolved >= 5) unlock('circuit_5');
        if (cirN === 5) unlock('circuit_5x5');
        playBeep(523, 0.14, 0.05);
        setTimeout(() => playBeep(659, 0.16, 0.05), 80);
        setTimeout(() => playBeep(784, 0.24, 0.05), 160);
        cirRender(false);
        toast('Схема собрана', `Ходов: ${cirMoves}. Нажми «Новая» для следующего уровня.`);
      }
    }));
  } else {
    for (let i = 0; i < cirCells.length; i++) {
      const btn = grid.children[i];
      const cell = cirCells[i];
      btn.classList.toggle('lit', cell.lit);
      btn.innerHTML = cirSvg(cell);
    }
  }
}
$('cirNew').addEventListener('click', () => { cirNewLevel(); playClick(); });
qsa('#cirSizeSeg button').forEach(b => b.addEventListener('click', () => {
  state.circuitSize = Number(b.dataset.csize);
  saveState(); cirNewLevel(); playClick();
}));

/* ---------- Logic Trainer ---------- */
let lCur = null, lOk = 0, lAll = 0, lStreak = 0;
function genLogic() {
  const A = Math.random() < 0.5 ? 0 : 1;
  const B = Math.random() < 0.5 ? 0 : 1;
  const op = ['AND', 'OR'][(Math.random() * 2) | 0];
  const nA = Math.random() < 0.5, nB = Math.random() < 0.5, nAll = Math.random() < 0.35;
  const vA = nA ? (1 - A) : A;
  const vB = nB ? (1 - B) : B;
  const inner = op === 'AND' ? (vA & vB) : (vA | vB);
  const ans = nAll ? (1 - inner) : inner;
  const sA = nA ? 'NOT A' : 'A';
  const sB = nB ? 'NOT B' : 'B';
  const expr = nAll ? `NOT (${sA} ${op} ${sB})` : `${sA} ${op} ${sB}`;
  const expl = `${sA}=${vA}, ${sB}=${vB} -> ${vA} ${op} ${vB} = ${inner}` + (nAll ? ` -> NOT ${inner} = ${ans}` : '');
  lCur = { ans, expl };
  $('logicVars').textContent = `A = ${A}, B = ${B}`;
  $('logicExpr').textContent = expr;
  $('logicFeedback').textContent = '';
}
function answerLogic(val) {
  if (!lCur) return;
  lAll++;
  markStreakActivity();
  if (val === lCur.ans) {
    lOk++; lStreak++;
    $('logicFeedback').innerHTML = `<span style="color:var(--ok)">Верно.</span> ${esc(lCur.expl)}`;
    if (lStreak >= 5) unlock('logic_streak5');
  } else {
    lStreak = 0;
    $('logicFeedback').innerHTML = `<span style="color:var(--danger)">Неверно (ответ ${lCur.ans}).</span> ${esc(lCur.expl)}`;
  }
  $('logicScore').textContent = `Счёт: ${lOk} / ${lAll} (серия ${lStreak})`;
  playClick();
}
$('logicAns0').addEventListener('click', () => answerLogic(0));
$('logicAns1').addEventListener('click', () => answerLogic(1));
$('logicNext').addEventListener('click', genLogic);

/* ---------- Breathing (drift-free + Wake Lock) ---------- */
let bMode = '4444', bTimer = 0, bRunning = false, bPhaseIdx = 0, bSecLeft = 0, bCycles = 0, bPhaseEndTs = 0;
const B_PHASES = {
  '4444': [
    { name: 'Вдох', cls: 'inhale', s: 4 },
    { name: 'Пауза', cls: 'hold', s: 4 },
    { name: 'Выдох', cls: 'exhale', s: 4 },
    { name: 'Пауза', cls: '', s: 4 }
  ],
  '478': [
    { name: 'Вдох', cls: 'inhale', s: 4 },
    { name: 'Пауза', cls: 'hold', s: 7 },
    { name: 'Выдох', cls: 'exhale', s: 8 }
  ]
};
function stopBreath() {
  if (bTimer) { clearInterval(bTimer); bTimer = 0; }
  bRunning = false;
  bPhaseEndTs = 0;
  $('breathToggle').textContent = 'Старт';
  $('breathPhase').textContent = 'Готово';
  $('breathSec').textContent = '--';
  $('breathRing').className = 'breath-ring';
  if (typeof syncWakeLock === 'function') syncWakeLock();
}
function applyBreathStep(startTs) {
  const p = B_PHASES[bMode][bPhaseIdx];
  $('breathPhase').textContent = p.name;
  $('breathSec').textContent = p.s;
  $('breathRing').className = `breath-ring ${p.cls}`;
  bSecLeft = p.s;
  bPhaseEndTs = (startTs || Date.now()) + p.s * 1000;
}
function tickBreath() {
  if (!bRunning || !bPhaseEndTs) return;
  const now = Date.now();
  if (now >= bPhaseEndTs) {
    let guard = 0;
    while (now >= bPhaseEndTs && guard < 12) {
      guard++;
      const prevEnd = bPhaseEndTs;
      bPhaseIdx = (bPhaseIdx + 1) % B_PHASES[bMode].length;
      if (bPhaseIdx === 0) {
        bCycles++;
        $('breathCycles').textContent = `Циклов: ${bCycles}`;
        unlock('breath_cycle');
      }
      applyBreathStep(prevEnd);
    }
    const rem = Math.max(1, Math.ceil((bPhaseEndTs - now) / 1000));
    bSecLeft = rem;
    $('breathSec').textContent = rem;
  } else {
    const rem = Math.max(1, Math.ceil((bPhaseEndTs - now) / 1000));
    if (rem !== bSecLeft) {
      bSecLeft = rem;
      $('breathSec').textContent = rem;
    }
  }
}
$('breathToggle').addEventListener('click', () => {
  if (bRunning) { stopBreath(); return; }
  bRunning = true; bPhaseIdx = 0;
  $('breathToggle').textContent = 'Стоп';
  applyBreathStep(Date.now());
  bTimer = setInterval(tickBreath, 200);
  if (typeof syncWakeLock === 'function') syncWakeLock();
});
qsa('#breathModes button').forEach(b => b.addEventListener('click', () => {
  bMode = b.dataset.bmode;
  qsa('#breathModes button').forEach(x => x.classList.toggle('active', x === b));
  if (bRunning) stopBreath();
  playClick();
}));

/* ---------- Reference ---------- */
function renderRef(q = '') {
  const s = q.trim().toLowerCase();
  const list = REF_ITEMS.filter(it => !s || (it.t + ' ' + it.tags + ' ' + it.body).toLowerCase().includes(s));
  $('refList').innerHTML = list.length
    ? list.map(it => `<div class="ref-item"><h4>${esc(it.t)}</h4>${it.body}</div>`).join('')
    : '<div class="small muted">Ничего не найдено</div>';
}
$('refSearch').addEventListener('input', e => {
  state.refQuery = e.target.value; saveState(); renderRef(e.target.value);
});

/* ---------- Backup & PWA files ---------- */
function dlFile(name, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
}
function v24DeepMerge(base, incoming) {
  if (Array.isArray(base)) {
    return Array.isArray(incoming) ? incoming.slice() : base.slice();
  }
  if (base && typeof base === 'object') {
    const out = {};
    const src = (incoming && typeof incoming === 'object' && !Array.isArray(incoming)) ? incoming : {};
    for (const k of Object.keys(base)) {
      out[k] = (k in src && src[k] !== undefined && src[k] !== null)
        ? v24DeepMerge(base[k], src[k])
        : v24DeepMerge(base[k], undefined);
    }
    for (const k of Object.keys(src)) {
      if (!(k in out) && src[k] !== undefined) out[k] = src[k];
    }
    return out;
  }
  return (incoming !== undefined && incoming !== null) ? incoming : base;
}
function v24BackupSummary(p) {
  const parts = [];
  if (Array.isArray(p.wikiCustom)) parts.push(`Свои статьи: ${p.wikiCustom.length}`);
  if (Array.isArray(p.wikiFavs)) parts.push(`Избранное Вики: ${p.wikiFavs.length}`);
  if (p.wikiStatus && typeof p.wikiStatus === 'object') parts.push(`Метки Вики: ${Object.keys(p.wikiStatus).length}`);
  if (Array.isArray(p.sleepLogs)) parts.push(`Сон: ${p.sleepLogs.length}`);
  if (Array.isArray(p.walkLogs)) parts.push(`Прогулки: ${p.walkLogs.length}`);
  if (typeof p.noteText === 'string' && p.noteText.trim()) parts.push(`Заметка: ${p.noteText.trim().length} симв.`);
  if (p.lastBackupAt) {
    const d = new Date(p.lastBackupAt);
    if (!isNaN(d)) parts.push(`Дата: ${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`);
  }
  const missing = ['wikiCustom','wikiStatus','wikiRecent','homeOrder'].filter(k => !(k in p));
  if (missing.length) parts.push(`Старый формат (сохраню новые поля: ${missing.join(', ')})`);
  return parts.length ? parts.join(' · ') : 'Минимальный бэкап (значения по умолчанию сохранятся)';
}
function applyImportedState(rawText) {
  let p;
  try {
    p = JSON.parse(String(rawText || '').trim());
  } catch (err) {
    toast('Ошибка JSON', 'Проверь корректность формата');
    return false;
  }
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    toast('Неверный формат', 'Ожидается JSON-объект бэкапа');
    return false;
  }
  const summary = v24BackupSummary(p);
  openConfirm('Импорт бэкапа', `Предпросмотр: ${summary}. Данные будут безопасно объединены со схемой v24. Продолжить?`, () => {
    state = v24DeepMerge(createDefaultState(), p);
    if (!Array.isArray(state.wikiCustom)) state.wikiCustom = [];
    if (!Array.isArray(state.wikiFavs)) state.wikiFavs = [];
    if (!Array.isArray(state.wikiPinned)) state.wikiPinned = [];
    if (!Array.isArray(state.wikiRecent)) state.wikiRecent = [];
    if (!state.wikiStatus || typeof state.wikiStatus !== 'object') state.wikiStatus = {};
    if (!Array.isArray(state.homeOrder)) state.homeOrder = createDefaultState().homeOrder || [];
    if (!Array.isArray(state.worldSaves)) state.worldSaves = [null, null, null];
    saveState(); applyTheme();
    try { renderCountdown(); } catch (_) {}
    try { renderOfp(); } catch (_) {}
    try { renderSpb(); } catch (_) {}
    try { renderNote(); } catch (_) {}
    try { renderGrades(); } catch (_) {}
    try { renderRef(state.refQuery || ''); if ($('refSearch')) $('refSearch').value = state.refQuery || ''; } catch (_) {}
    try { renderSpoolPresets(); } catch (_) {}
    try { renderProjects(); } catch (_) {}
    try { renderWalk(); } catch (_) {}
    try { renderSleep(); } catch (_) {}
    try { if (typeof renderCheats === 'function') renderCheats(); } catch (_) {}
    try { renderStats(); } catch (_) {}
    try { renderTruthTable(); } catch (_) {}
    try { renderCalendar(); } catch (_) {}
    try { renderSchedule(); } catch (_) {}
    try { renderHomeStats(); } catch (_) {}
    try { if (typeof renderWiki === 'function') renderWiki(); } catch (_) {}
    try { if (window._v24RefreshBackup) window._v24RefreshBackup(); } catch (_) {}
    try { if (window._v23Spark) window._v23Spark(); } catch (_) {}
    const box = $('pasteJsonBox'); if (box) box.classList.add('hidden');
    toast('Бэкап безопасно загружен');
  });
  return true;
}
function renderLastBackup() {
  const el = $('lastBackupInfo');
  if (!el) return;
  const ts = state.lastBackupAt;
  if (!ts || typeof ts !== 'number') {
    el.textContent = 'Последний бэкап: ещё не делался';
    return;
  }
  const diffDays = Math.floor((Date.now() - ts) / 86400000);
  if (diffDays <= 0) el.textContent = 'Последний бэкап: сегодня';
  else if (diffDays === 1) el.textContent = 'Последний бэкап: вчера';
  else el.textContent = `Последний бэкап: ${diffDays} дн. назад`;
}
renderLastBackup();
$('btnExportJson').addEventListener('click', () => {
  state.lastBackupAt = Date.now();
  saveState();
  renderLastBackup();
  dlFile('personal-hub-backup.json', JSON.stringify(state, null, 2), 'application/json');
  toast('Бэкап экспортирован');
});
if ($('btnShareJson')) {
  $('btnShareJson').addEventListener('click', async () => {
    state.lastBackupAt = Date.now();
    saveState();
    renderLastBackup();
    const jsonStr = JSON.stringify(state, null, 2);
    const fname = `personal-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const file = new File([jsonStr], fname, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Бэкап Личного хаба', files: [file] });
        toast('Бэкап отправлен');
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: 'Бэкап Личного хаба', text: jsonStr });
        toast('Бэкап отправлен');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    dlFile(fname, jsonStr, 'application/json');
    toast('Бэкап сохранён файлом');
  });
}
$('btnCopyJson').addEventListener('click', () => {
  const txt = JSON.stringify(state, null, 2);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('JSON скопирован')).catch(() => fallbackCopy(txt));
  } else fallbackCopy(txt);
});
$('btnTogglePasteJson').addEventListener('click', () => {
  $('pasteJsonBox').classList.toggle('hidden');
  playClick();
});
$('btnCancelPasteJson').addEventListener('click', () => {
  $('pasteJsonBox').classList.add('hidden');
  playClick();
});
$('btnApplyPasteJson').addEventListener('click', () => {
  applyImportedState($('pasteJsonText').value);
});
$('btnImportJson').addEventListener('click', () => $('importJsonFile').click());
$('importJsonFile').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => applyImportedState(String(r.result || ''));
  r.readAsText(f); e.target.value = '';
});
$('btnDlManifest').addEventListener('click', () => {
  const manifest = {
    name: 'Личный хаб',
    short_name: 'Хаб',
    start_url: './index.html',
    display: 'standalone',
    background_color: '#111317',
    theme_color: '#111317',
    lang: 'ru',
    icons: [{ src: 'icon.png', sizes: '192x192', type: 'image/png' }, { src: 'icon.png', sizes: '512x512', type: 'image/png' }]
  };
  dlFile('manifest.json', JSON.stringify(manifest, null, 2), 'application/json');
  toast('manifest.json скачан');
});
$('btnDlIcon').addEventListener('click', () => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  const c = cv.getContext('2d');
  c.fillStyle = '#111317'; c.fillRect(0, 0, 512, 512);
  c.strokeStyle = '#3b82f6'; c.lineWidth = 22;
  c.strokeRect(86, 86, 340, 340);
  c.fillStyle = '#eceff4'; c.font = 'bold 180px -apple-system, Arial, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ЛХ', 256, 268);
  cv.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'icon.png';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
    toast('icon.png скачан');
  }, 'image/png');
});
$('btnDlSw').addEventListener('click', () => {
  const sw = `const CACHE_NAME = 'personal-hub-v32';
const KEEP_CACHE_PREFIXES = ['ph-dict-ext-'];
const IMMUTABLE_DATA = ['/wiki-db.json', '/dict-core.json', '/data/wiki-extra.json', '/data/leisure-db.json', '/data/cheats.json'];
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './hub-v48.js',
  './hub-v49.js',
  './hub-v50.js',
  './manifest.json',
  './icon.png',
  './apple-touch-icon.png',
  './wiki-db.json',
  './dict-core.json',
  './data/wiki-extra.json',
  './data/leisure-db.json',
  './data/cheats.json',
  './modules/sandbox3d.js',
  './modules/games.js',
  './modules/leisure.js',
  './modules/pcb3d.js',
  './modules/maps-metro.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && !KEEP_CACHE_PREFIXES.some((p) => key.startsWith(p)))
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Instant offline-first navigation with background refresh (Stale-While-Revalidate)
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = (await cache.match('./index.html', { ignoreSearch: true })) ||
                       (await cache.match('./', { ignoreSearch: true }));
        const netPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put('./index.html', response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(netPromise);
          return cached;
        }
        const netResp = await netPromise;
        return netResp || new Response('Офлайн-кэш ещё не готов. Открой приложение один раз с интернетом.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Pure Cache-First for heavy immutable JSON databases (refreshed on CACHE_NAME bump)
  if (IMMUTABLE_DATA.some((p) => url.pathname.endsWith(p))) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const netResp = await fetch(request).catch(() => null);
        if (netResp && netResp.ok) cache.put(request, netResp.clone());
        return netResp || Response.error();
      })
    );
    return;
  }

  // Cache-First with background update for same-origin static assets
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const netPromise = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(netPromise);
        return cached;
      }
      return (await netPromise) || Response.error();
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
`;
  dlFile('sw.js', sw, 'application/javascript');
  toast('sw.js скачан');
});

/* ---------- ZERO-LAG 3D SANDBOX ---------- */
/* ---------- ZERO-LAG 3D SANDBOX (lazy modules/sandbox3d.js) ---------- */
const s3d = {
  get active() { return !!(window.__PH_S3D && window.__PH_S3D.active); },
  start() { if (window.__PH_S3D) window.__PH_S3D.start(); else loadLazyModule('sandbox3d').then(() => { if (window.__PH_S3D && currentView === '3d') window.__PH_S3D.start(); }); },
  stop() { if (window.__PH_S3D) window.__PH_S3D.stop(); },
  showPaused() { if (window.__PH_S3D) window.__PH_S3D.showPaused(); },
  draw() { if (window.__PH_S3D) window.__PH_S3D.draw(); }
};
/* ---------- Global Esc Handler ---------- */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('trophyModal').classList.contains('hidden')) { $('trophyModal').classList.add('hidden'); return; }
  if (!$('confirmModal').classList.contains('hidden')) { $('confirmModal').classList.add('hidden'); confirmCb = null; return; }
  if (!$('s3dMenu').classList.contains('hidden')) { $('s3dMenu').classList.add('hidden'); return; }
  if ($('s3dShell').classList.contains('wide')) {
    $('s3dShell').classList.remove('wide');
    $('s3dWideBtn').textContent = 'Шире';
    setTimeout(() => { if (s3d.active) s3d.draw(); }, 30);
  }
});

/* ---------- Init ---------- */
applyTheme();
renderCountdown();
setInterval(renderCountdown, 60000);
$('wBtnSml').classList.toggle('active', state.weatherCity === 'smolensk');
$('wBtnSpb').classList.toggle('active', state.weatherCity === 'spb');
fetchWeather(state.weatherCity);
renderOfp();
renderSpb();
renderNote();
calc3d();
renderGrades();
renderPomo();
calcPct();
calcQuad();
cirNewLevel();
initPadGrid();
genLogic();
/* ---------- Converter ---------- */
const CONV_DATA = {
  len: {
    name: 'Длина',
    units: [
      { id: 'mm', label: 'мм', toBase: v => v / 1000, fromBase: v => v * 1000 },
      { id: 'cm', label: 'см', toBase: v => v / 100, fromBase: v => v * 100 },
      { id: 'm',  label: 'м',  toBase: v => v, fromBase: v => v },
      { id: 'km', label: 'км', toBase: v => v * 1000, fromBase: v => v / 1000 },
      { id: 'in', label: 'дюймы', toBase: v => v * 0.0254, fromBase: v => v / 0.0254 }
    ],
    defFrom: 'mm', defTo: 'cm'
  },
  mass: {
    name: 'Масса',
    units: [
      { id: 'g',  label: 'г', toBase: v => v / 1000, fromBase: v => v * 1000 },
      { id: 'kg', label: 'кг', toBase: v => v, fromBase: v => v },
      { id: 't',  label: 'т', toBase: v => v * 1000, fromBase: v => v / 1000 },
      { id: 'lb', label: 'фунты', toBase: v => v * 0.45359237, fromBase: v => v / 0.45359237 }
    ],
    defFrom: 'g', defTo: 'kg'
  },
  speed: {
    name: 'Скорость',
    units: [
      { id: 'ms',  label: 'м/с', toBase: v => v, fromBase: v => v },
      { id: 'kmh', label: 'км/ч', toBase: v => v / 3.6, fromBase: v => v * 3.6 }
    ],
    defFrom: 'ms', defTo: 'kmh'
  },
  temp: {
    name: 'Температура',
    units: [
      { id: 'c', label: '°C', toBase: v => v, fromBase: v => v },
      { id: 'f', label: '°F', toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
      { id: 'k', label: 'K',  toBase: v => v - 273.15, fromBase: v => v + 273.15 }
    ],
    defFrom: 'c', defTo: 'f'
  },
  data: {
    name: 'Данные',
    units: [
      { id: 'b',  label: 'Б',  toBase: v => v, fromBase: v => v },
      { id: 'kb', label: 'КБ', toBase: v => v * 1024, fromBase: v => v / 1024 },
      { id: 'mb', label: 'МБ', toBase: v => v * 1024 * 1024, fromBase: v => v / (1024 * 1024) },
      { id: 'gb', label: 'ГБ', toBase: v => v * 1024 * 1024 * 1024, fromBase: v => v / (1024 * 1024 * 1024) }
    ],
    defFrom: 'mb', defTo: 'gb'
  }
};
let convCat = CONV_DATA[state.convCat] ? state.convCat : 'len';
function fmtConv(n) {
  if (!Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a === 0) return '0';
  if (a >= 1e9 || a < 1e-6) return n.toExponential(4).replace(/\.?0+e/, 'e');
  return Number(n.toFixed(6)).toString();
}
function fillConvUnits(cat) {
  const d = CONV_DATA[cat];
  const opts = d.units.map(u => `<option value="${u.id}">${esc(u.label)}</option>`).join('');
  $('convFrom').innerHTML = opts;
  $('convTo').innerHTML = opts;
  $('convFrom').value = d.defFrom;
  $('convTo').value = d.defTo;
  qsa('#convCatSeg button').forEach(b => b.classList.toggle('active', b.dataset.ccat === cat));
}
function renderConv() {
  const d = CONV_DATA[convCat];
  const val = parseFloat($('convVal').value);
  const fromU = d.units.find(u => u.id === $('convFrom').value) || d.units[0];
  const toU = d.units.find(u => u.id === $('convTo').value) || d.units[1] || d.units[0];
  if (!Number.isFinite(val)) {
    $('convMainRes').textContent = '—';
    $('convAllGrid').innerHTML = '';
    return;
  }
  const base = fromU.toBase(val);
  $('convMainRes').textContent = `${fmtConv(toU.fromBase(base))} ${toU.label}`;
  $('convAllGrid').innerHTML = d.units.map(u =>
    `<div class="conv-tile"><div class="val">${fmtConv(u.fromBase(base))}</div><div class="lbl">${esc(u.label)}</div></div>`
  ).join('');
}
qsa('#convCatSeg button').forEach(b => b.addEventListener('click', () => {
  convCat = b.dataset.ccat;
  state.convCat = convCat;
  saveState();
  fillConvUnits(convCat);
  renderConv();
  playClick();
}));
$('convVal').addEventListener('input', renderConv);
$('convFrom').addEventListener('change', renderConv);
$('convTo').addEventListener('change', renderConv);
$('convSwap').addEventListener('click', () => {
  const tmp = $('convFrom').value;
  $('convFrom').value = $('convTo').value;
  $('convTo').value = tmp;
  renderConv();
  playClick();
});
fillConvUnits(convCat);
renderConv();

/* ---------- Randomizer ---------- */
let randMode = 'num';
let randDiceSides = 6;
let coinHeads = 0, coinTails = 0;
let randHist = [];
function secureRandInt(maxExclusive) {
  if (window.crypto && window.crypto.getRandomValues && maxExclusive > 0) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    do { window.crypto.getRandomValues(arr); } while (arr[0] >= limit);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}
function showRandResult(val) {
  $('randOut').textContent = String(val);
  randHist.unshift(String(val));
  if (randHist.length > 5) randHist.length = 5;
  $('randHistory').textContent = 'Последние: ' + randHist.join(' · ');
}
function setRandMode(m) {
  randMode = m;
  qsa('#randModeSeg button').forEach(b => b.classList.toggle('active', b.dataset.rmode === m));
  ['num', 'coin', 'dice', 'list'].forEach(id => $('randPane-' + id).classList.toggle('hidden', id !== m));
}
qsa('#randModeSeg button').forEach(b => b.addEventListener('click', () => { setRandMode(b.dataset.rmode); playClick(); }));
$('randListInput').value = state.randList || '';
$('randListInput').addEventListener('input', e => { state.randList = e.target.value; saveState(); });
$('btnRandNum').addEventListener('click', () => {
  let a = parseInt($('randMin').value, 10);
  let b = parseInt($('randMax').value, 10);
  if (!Number.isFinite(a)) a = 1;
  if (!Number.isFinite(b)) b = 100;
  if (a > b) { const t = a; a = b; b = t; }
  const span = b - a + 1;
  if (span <= 0 || span > 1e9) { showRandResult('Неверный диапазон'); return; }
  showRandResult(a + secureRandInt(span));
  playClick();
});
$('btnRandCoin').addEventListener('click', () => {
  const isHead = secureRandInt(2) === 0;
  if (isHead) coinHeads++; else coinTails++;
  $('randCoinStats').textContent = `Орёл: ${coinHeads} · Решка: ${coinTails}`;
  showRandResult(isHead ? 'Орёл' : 'Решка');
  playClick();
});
function resetRandAll() {
  coinHeads = 0; coinTails = 0;
  randHist = [];
  $('randCoinStats').textContent = 'Орёл: 0 · Решка: 0';
  $('randOut').textContent = '—';
  $('randHistory').textContent = '';
  playClick();
}
$('btnCoinReset').addEventListener('click', resetRandAll);
$('btnRandReset').addEventListener('click', resetRandAll);
qsa('#randDiceSeg button').forEach(b => b.addEventListener('click', () => {
  randDiceSides = parseInt(b.dataset.dice, 10) || 6;
  qsa('#randDiceSeg button').forEach(x => x.classList.toggle('active', x === b));
  playClick();
}));
$('btnRandDice').addEventListener('click', () => {
  showRandResult(`${1 + secureRandInt(randDiceSides)} (d${randDiceSides})`);
  playClick();
});
$('btnRandList').addEventListener('click', () => {
  const items = $('randListInput').value.split(/[,\n]+/).map(s => s.trim()).filter(Boolean);
  if (!items.length) { showRandResult('Добавь варианты'); return; }
  showRandResult(items[secureRandInt(items.length)]);
  playClick();
});

/* ---------- Stopwatch (performance.now) ---------- */
let swRunning = false;
let swStartTs = 0;
let swAccumMs = 0;
let swRafId = 0;
let swLaps = [];
function swElapsedMs() {
  return swRunning ? swAccumMs + (performance.now() - swStartTs) : swAccumMs;
}
function fmtSw(ms) {
  const totalCs = Math.floor(Math.max(0, ms) / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60) % 60;
  const hr = Math.floor(totalSec / 3600);
  const pad = n => String(n).padStart(2, '0');
  return hr > 0 ? `${hr}:${pad(min)}:${pad(sec)}.${pad(cs)}` : `${pad(min)}:${pad(sec)}.${pad(cs)}`;
}
function swTick() {
  $('swDisplay').textContent = fmtSw(swElapsedMs());
  if (swRunning) swRafId = requestAnimationFrame(swTick);
}
function swStopRaf() {
  if (swRafId) { cancelAnimationFrame(swRafId); swRafId = 0; }
}
function renderSwLaps() {
  $('swLapCount').textContent = `Кругов: ${swLaps.length}`;
  const wrap = $('swLaps');
  if (!swLaps.length) { wrap.innerHTML = ''; return; }
  wrap.innerHTML = swLaps.slice().reverse().map(l =>
    `<div class="sw-lap"><span>Круг ${l.n}</span><span class="muted">+${fmtSw(l.delta)}</span><span>${fmtSw(l.total)}</span></div>`
  ).join('');
}
function updateSwButtons() {
  const hasTime = swElapsedMs() > 0 || swLaps.length > 0;
  $('swToggle').textContent = swRunning ? 'Пауза' : 'Старт';
  $('swDisplay').classList.toggle('running', swRunning);
  $('swLap').disabled = !swRunning && !hasTime;
  $('swReset').disabled = !hasTime && !swRunning;
  if (typeof syncWakeLock === 'function') syncWakeLock();
}
$('swToggle').addEventListener('click', () => {
  if (swRunning) {
    swAccumMs += performance.now() - swStartTs;
    swRunning = false;
    swStopRaf();
    $('swDisplay').textContent = fmtSw(swAccumMs);
  } else {
    swStartTs = performance.now();
    swRunning = true;
    swStopRaf();
    swRafId = requestAnimationFrame(swTick);
  }
  updateSwButtons();
  playClick();
});
$('swLap').addEventListener('click', () => {
  const total = swElapsedMs();
  if (total <= 0) return;
  const prevTotal = swLaps.length ? swLaps[swLaps.length - 1].total : 0;
  swLaps.push({ n: swLaps.length + 1, total, delta: total - prevTotal });
  renderSwLaps();
  updateSwButtons();
  playClick();
});
$('swReset').addEventListener('click', () => {
  swRunning = false;
  swStopRaf();
  swAccumMs = 0;
  swStartTs = 0;
  swLaps = [];
  $('swDisplay').textContent = '00:00.00';
  renderSwLaps();
  updateSwButtons();
  playClick();
});
window.addEventListener('pagehide', swStopRaf);

// Collapsible Home cards (persisted in localStorage)
function applyHomeCollapsed() {
  const map = state.homeCollapsed || {};
  qsa('.home-card[data-hcard]').forEach(el => {
    el.classList.toggle('is-collapsed', !!map[el.dataset.hcard]);
  });
  const sc = $('scheduleCard');
  if (sc && typeof map.sched === 'boolean') sc.open = !map.sched;
}
qsa('[data-htoggle]').forEach(btn => btn.addEventListener('click', () => {
  const key = btn.dataset.htoggle;
  if (!state.homeCollapsed || typeof state.homeCollapsed !== 'object') state.homeCollapsed = {};
  state.homeCollapsed[key] = !state.homeCollapsed[key];
  saveState();
  applyHomeCollapsed();
  playClick();
}));
const schedCardEl = $('scheduleCard');
if (schedCardEl) {
  schedCardEl.addEventListener('toggle', () => {
    if (!state.homeCollapsed || typeof state.homeCollapsed !== 'object') state.homeCollapsed = {};
    state.homeCollapsed.sched = !schedCardEl.open;
    saveState();
  });
}
applyHomeCollapsed();

// Reorderable Home cards & Compact Mode (persisted in localStorage)
const homeSortableEl = $('homeSortableList');
const btnHomeOrder = $('btnHomeOrder');
const btnHomeOrderReset = $('btnHomeOrderReset');
const btnHomeCompact = $('btnHomeCompact');
const homeOrderHint = $('homeOrderHint');
let homeSortMode = false;

function allHomeCardsCollapsed() {
  const map = state.homeCollapsed || {};
  return DEFAULT_HOME_ORDER.every(k => !!map[k]);
}

function syncHomeCompactBtn() {
  if (!btnHomeCompact) return;
  const allClosed = allHomeCardsCollapsed();
  btnHomeCompact.textContent = allClosed ? 'Развернуть все' : 'Компактный режим';
  btnHomeCompact.setAttribute('aria-pressed', allClosed ? 'true' : 'false');
  btnHomeCompact.classList.toggle('btn-accent', allClosed);
}

if (btnHomeCompact) {
  btnHomeCompact.addEventListener('click', () => {
    const collapseAll = !allHomeCardsCollapsed();
    if (!state.homeCollapsed || typeof state.homeCollapsed !== 'object') state.homeCollapsed = {};
    DEFAULT_HOME_ORDER.forEach(k => { state.homeCollapsed[k] = collapseAll; });
    saveState();
    applyHomeCollapsed();
    syncHomeCompactBtn();
    playClick();
  });
}

// Keep compact button state synced when individual cards toggle
qsa('[data-htoggle]').forEach(btn => btn.addEventListener('click', () => syncHomeCompactBtn()));
if (schedCardEl) schedCardEl.addEventListener('toggle', () => syncHomeCompactBtn());
syncHomeCompactBtn();

if ($('btnHomeWalkOpen')) {
  $('btnHomeWalkOpen').addEventListener('click', () => {
    setView('tools');
    setTool('walk');
    playClick();
  });
}

function ensureHomeOrderControls() {
  if (!homeSortableEl) return;
  qsa('#homeSortableList > [data-hcard]').forEach(card => {
    if (card.querySelector('.horder-controls')) return;
    const key = card.dataset.hcard;
    const bar = document.createElement('div');
    bar.className = 'horder-controls';
    bar.innerHTML = `<button type="button" class="horder-handle" data-hdrag="${esc(key)}" aria-label="Перетащить">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="7" x2="19" y2="7"/><line x1="5" y1="12" x2="19" y2="12"/><line x1="5" y1="17" x2="19" y2="17"/></svg>
      </button>
      <span class="horder-label">${esc(HOME_CARD_LABELS[key] || key)}</span>
      <button type="button" class="horder-btn" data-hmove="up" data-hkey="${esc(key)}" aria-label="Выше">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
      </button>
      <button type="button" class="horder-btn" data-hmove="down" data-hkey="${esc(key)}" aria-label="Ниже">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>`;
    const summaryEl = card.tagName === 'DETAILS' ? card.querySelector(':scope > summary') : null;
    if (summaryEl) {
      summaryEl.parentNode.insertBefore(bar, summaryEl);
    } else {
      card.insertBefore(bar, card.firstChild);
    }
  });
}

function getHomeOrderFromDOM() {
  if (!homeSortableEl) return DEFAULT_HOME_ORDER.slice();
  return qsa('#homeSortableList > [data-hcard]').map(el => el.dataset.hcard);
}

function syncHomeOrderButtons() {
  if (!homeSortableEl) return;
  const cards = qsa('#homeSortableList > [data-hcard]');
  cards.forEach((card, idx) => {
    const up = card.querySelector('[data-hmove="up"]');
    const dn = card.querySelector('[data-hmove="down"]');
    if (up) up.disabled = idx === 0;
    if (dn) dn.disabled = idx === cards.length - 1;
  });
}

function applyHomeOrder() {
  if (!homeSortableEl) return;
  ensureHomeOrderControls();
  const order = normalizeHomeOrder(state.homeOrder);
  state.homeOrder = order;
  const cardMap = {};
  qsa('#homeSortableList > [data-hcard]').forEach(el => { cardMap[el.dataset.hcard] = el; });
  order.forEach(k => {
    if (cardMap[k]) homeSortableEl.appendChild(cardMap[k]);
  });
  syncHomeOrderButtons();
}

function setHomeSortMode(on) {
  homeSortMode = !!on;
  if (homeSortableEl) homeSortableEl.classList.toggle('is-sorting', homeSortMode);
  if (btnHomeOrder) {
    btnHomeOrder.textContent = homeSortMode ? 'Готово' : 'Порядок';
    btnHomeOrder.setAttribute('aria-pressed', homeSortMode ? 'true' : 'false');
    btnHomeOrder.classList.toggle('btn-accent', homeSortMode);
  }
  if (btnHomeOrderReset) btnHomeOrderReset.classList.toggle('hidden', !homeSortMode);
  if (homeOrderHint) homeOrderHint.classList.toggle('hidden', !homeSortMode);
  syncHomeOrderButtons();
}

function moveHomeCard(key, dir) {
  if (!homeSortableEl) return;
  const order = normalizeHomeOrder(state.homeOrder);
  const idx = order.indexOf(key);
  if (idx === -1) return;
  const target = dir === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= order.length) return;
  const tmp = order[idx];
  order[idx] = order[target];
  order[target] = tmp;
  state.homeOrder = order;
  saveState();
  applyHomeOrder();
  playClick();
}

if (btnHomeOrder) {
  btnHomeOrder.addEventListener('click', () => {
    setHomeSortMode(!homeSortMode);
    playClick();
  });
}
if (btnHomeOrderReset) {
  btnHomeOrderReset.addEventListener('click', () => {
    state.homeOrder = DEFAULT_HOME_ORDER.slice();
    saveState();
    applyHomeOrder();
    playClick();
    toast('Порядок сброшен');
  });
}
if (homeSortableEl) {
  homeSortableEl.addEventListener('click', e => {
    const moveBtn = e.target.closest('[data-hmove]');
    if (!moveBtn) return;
    e.preventDefault();
    e.stopPropagation();
    moveHomeCard(moveBtn.dataset.hkey, moveBtn.dataset.hmove);
  });

  // Pointer-drag reordering (handle-only so normal iPhone scrolling is unaffected)
  let dragCard = null;
  let dragPointerId = null;
  let dragLastY = 0;

  homeSortableEl.addEventListener('pointerdown', e => {
    const handle = e.target.closest('[data-hdrag]');
    if (!handle || !homeSortMode) return;
    const card = handle.closest('[data-hcard]');
    if (!card) return;
    e.preventDefault();
    dragCard = card;
    dragPointerId = e.pointerId;
    dragLastY = e.clientY;
    dragCard.classList.add('horder-dragging');
    try { handle.setPointerCapture(e.pointerId); } catch (_) {}
  });

  homeSortableEl.addEventListener('pointermove', e => {
    if (!dragCard || e.pointerId !== dragPointerId) return;
    e.preventDefault();
    const y = e.clientY;
    const dy = y - dragLastY;
    dragCard.style.transform = `translateY(${Math.max(-24, Math.min(24, dy))}px)`;
    const siblings = qsa('#homeSortableList > [data-hcard]').filter(el => el !== dragCard);
    let moved = false;
    for (const sib of siblings) {
      const r = sib.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (dragCard.compareDocumentPosition(sib) & Node.DOCUMENT_POSITION_FOLLOWING) {
        if (y > mid) {
          homeSortableEl.insertBefore(sib, dragCard);
          dragLastY = y;
          moved = true;
          break;
        }
      } else if (y < mid) {
        homeSortableEl.insertBefore(dragCard, sib);
        dragLastY = y;
        moved = true;
        break;
      }
    }
    if (moved) dragCard.style.transform = '';
  });

  const endDrag = e => {
    if (!dragCard || (e && e.pointerId !== dragPointerId)) return;
    dragCard.style.transform = '';
    dragCard.classList.remove('horder-dragging');
    dragCard = null;
    dragPointerId = null;
    state.homeOrder = normalizeHomeOrder(getHomeOrderFromDOM());
    saveState();
    syncHomeOrderButtons();
    playClick();
  };
  homeSortableEl.addEventListener('pointerup', endDrag);
  homeSortableEl.addEventListener('pointercancel', endDrag);
}
applyHomeOrder();
renderNowTodayTasks();

// v16: Tap empty background blurs active input (closes iOS keyboard)
document.addEventListener('pointerdown', e => {
  const ae = document.activeElement;
  if (!ae || (ae.tagName !== 'INPUT' && ae.tagName !== 'TEXTAREA' && ae.tagName !== 'SELECT')) return;
  if (e.target.closest('input, textarea, select, button, a, label, summary, [contenteditable]')) return;
  ae.blur();
});

// v16: Enter key shortcuts in short fields
['walkVal', 'walkPace', 'walkStepCm'].forEach(id => {
  const el = $(id);
  if (!el) return;
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if ($('walkSaveBtn')) $('walkSaveBtn').click();
      el.blur();
    }
  });
});

// v16: Modal swipe-down to close (on .modal-head) + global Escape
qsa('.modal-bg').forEach(bg => {
  const modal = bg.querySelector('.modal');
  const head = bg.querySelector('.modal-head');
  if (!modal || !head) return;
  let active = false, sy = 0, dy = 0, pid = null;
  head.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, input')) return;
    active = true; pid = e.pointerId; sy = e.clientY; dy = 0;
    modal.style.transition = 'none';
    try { head.setPointerCapture(e.pointerId); } catch (_) {}
  });
  head.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== pid) return;
    dy = Math.max(0, e.clientY - sy);
    modal.style.transform = `translateY(${dy}px)`;
    modal.style.opacity = String(Math.max(0.35, 1 - dy / 220));
  });
  const end = e => {
    if (!active || (e && e.pointerId !== pid)) return;
    active = false; pid = null;
    if (dy > 64) {
      modal.style.transition = 'transform 160ms ease, opacity 160ms ease';
      modal.style.transform = 'translateY(140px)';
      modal.style.opacity = '0';
      setTimeout(() => {
        modal.style.transition = '';
        modal.style.transform = '';
        modal.style.opacity = '';
        if (bg.id === 'confirmModal' && $('confirmCancel')) $('confirmCancel').click();
        else if (bg.id === 'trophyModal' && $('trophyModalClose')) $('trophyModalClose').click();
        else bg.classList.add('hidden');
      }, 150);
    } else {
      modal.style.transition = 'transform 150ms ease, opacity 150ms ease';
      modal.style.transform = '';
      modal.style.opacity = '';
    }
  };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const cm = $('confirmModal');
  if (cm && !cm.classList.contains('hidden')) {
    if ($('confirmCancel')) $('confirmCancel').click();
    return;
  }
  const tm = $('trophyModal');
  if (tm && !tm.classList.contains('hidden')) {
    if ($('trophyModalClose')) $('trophyModalClose').click();
    return;
  }
  if (typeof homeSortMode !== 'undefined' && homeSortMode) {
    setHomeSortMode(false);
    return;
  }
  const ae = document.activeElement;
  if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) ae.blur();
});

// Weather compact status sync
const _wTempEl = $('wTemp');
if (_wTempEl) {
  const syncWCompact = () => {
    const wc = $('wCompact');
    if (wc && _wTempEl) wc.textContent = _wTempEl.textContent || '--°C';
  };
  new MutationObserver(syncWCompact).observe(_wTempEl, { childList: true, characterData: true, subtree: true });
  syncWCompact();
}

// Clear buttons & blur-on-Enter
$('clearRefSearch').addEventListener('click', () => {
  $('refSearch').value = '';
  state.refQuery = '';
  saveState();
  renderRef('');
  syncClearBtn('refSearch', 'clearRefSearch');
  $('refSearch').focus();
  playClick();
});
$('refSearch').addEventListener('input', () => syncClearBtn('refSearch', 'clearRefSearch'));
$('refSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); $('refSearch').blur(); }
});
$('spbAddText').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('spbAddText').blur();
});
$('grInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); $('grInput').blur(); }
});
$('clearRandList').addEventListener('click', () => {
  $('randListInput').value = '';
  state.randList = '';
  saveState();
  syncClearBtn('randListInput', 'clearRandList');
  $('randListInput').focus();
  playClick();
});
$('randListInput').addEventListener('input', () => syncClearBtn('randListInput', 'clearRandList'));
syncClearBtn('randListInput', 'clearRandList');

// Live mini timer chip in header.topbar
let liveChipTarget = null;
function updateLiveTimerChip() {
  const chip = $('liveTimerChip');
  const txt = $('liveTimerChipText');
  if (!chip || !txt) return;
  let label = '';
  let target = null;
  if (typeof pInt !== 'undefined' && pInt !== 0) {
    label = `${pIsWork ? 'Учёба' : 'Перерыв'} ${fmtSec(pLeft)}`;
    target = 'pomo';
  } else if (typeof restInt !== 'undefined' && restInt !== 0 && !restPaused) {
    label = `Отдых ${fmtSec(restLeft)}`;
    target = 'rest';
  } else if (typeof swRunning !== 'undefined' && swRunning) {
    const t = fmtSw(swElapsedMs());
    label = `Сек ${t.slice(0, -3)}`;
    target = 'sw';
  }
  if (label) {
    txt.textContent = label;
    liveChipTarget = target;
    chip.classList.remove('hidden');
  } else {
    liveChipTarget = null;
    chip.classList.add('hidden');
  }
}
$('liveTimerChip').addEventListener('click', () => {
  if (liveChipTarget === 'pomo') { setView('tools'); setTool('pomo'); }
  else if (liveChipTarget === 'rest') { setView('ofp'); }
  else if (liveChipTarget === 'sw') { setView('tools'); setTool('sw'); }
  playClick();
});
setInterval(updateLiveTimerChip, 500);
updateLiveTimerChip();

$('refSearch').value = state.refQuery || '';
syncClearBtn('refSearch', 'clearRefSearch');
renderRef(state.refQuery || '');
renderSpoolPresets();
renderProjects();
renderWalk();
renderSleep();

/* ---------- Offline Mini-Wikipedia (WIKI_DB: 225 articles) ---------- */
const WIKI_SUBJECTS = [["alg","Алгебра"],["geom","Геометрия"],["phys","Физика"],["chem","Химия"],["rus","Русский"],["lit","Литература"],["inf","Информатика и IT"],["eng","Английский"],["bio","Биология"],["hist","История"],["geo","География"],["obzr","ОБЗР"],["prob","Вероятность"],["soc","Общество"],["print3d","3D-печать"],["mc","Minecraft"],["fabric","Fabric-моддинг"],["github","GitHub"],["axiom","Axiom"],["gamedev","3D и GameDev"],["cyber","Кибербезопасность"],["sport","Волейбол и ОФП"]];
const WIKI_SUBJ_MAP = Object.fromEntries(WIKI_SUBJECTS);
const WIKI_DB = [];
let _wikiBasePromise = null;
function loadWikiBase() {
  if (_wikiBasePromise) return _wikiBasePromise;
  if (typeof fetch !== 'function') return Promise.resolve(WIKI_DB);
  _wikiBasePromise = Promise.all([
    fetch('./wiki-db.json').then(r => (r && r.ok) ? r.json() : []).catch(() => []),
    fetch('./data/wiki-extra.json').then(r => (r && r.ok) ? r.json() : []).catch(() => [])
  ])
    .then(([baseArr, extraArr]) => {
      const merged = (Array.isArray(baseArr) ? baseArr : []).concat(Array.isArray(extraArr) ? extraArr : []);
      if (merged.length) {
        const existing = new Set(WIKI_DB.map(x => x && x.id));
        const fresh = merged.filter(x => x && !existing.has(x.id));
        if (fresh.length) {
          WIKI_DB.push(...fresh);
          if (typeof renderWikiSubjTabs === 'function') renderWikiSubjTabs();
          if (typeof renderWiki === 'function') renderWiki();
          document.dispatchEvent(new CustomEvent('ph:wiki-ready'));
        }
      }
      return WIKI_DB;
    })
    .catch(() => WIKI_DB);
  return _wikiBasePromise;
}

/* === v5.0: V33_WIKI_EXTRA + V34_WIKI_EXTRA moved to data/wiki-extra.json (loaded by loadWikiDb) === */
// === Smart Wiki Search Engine (v21): normalization, translit, layout swap, synonyms, fuzzy ===
function _normWikiText(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9+#.-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const _KB_EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const _KB_RU = "йцукенгшщзхъфывапролджэячсмитьбю";
const _EN_TO_RU_KB = {};
const _RU_TO_EN_KB = {};
for (let i = 0; i < _KB_EN.length; i++) {
  _EN_TO_RU_KB[_KB_EN[i]] = _KB_RU[i];
  _RU_TO_EN_KB[_KB_RU[i]] = _KB_EN[i];
}
function _swapWikiLayout(str) {
  let outRu = '', outEn = '', hasEn = false, hasRu = false;
  const s = String(str || '').toLowerCase();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (_EN_TO_RU_KB[ch]) { outRu += _EN_TO_RU_KB[ch]; hasEn = true; } else outRu += ch;
    if (_RU_TO_EN_KB[ch]) { outEn += _RU_TO_EN_KB[ch]; hasRu = true; } else outEn += ch;
  }
  const res = [];
  if (hasEn) res.push(_normWikiText(outRu));
  if (hasRu) res.push(_normWikiText(outEn));
  return res.filter(Boolean);
}

const _TR_RU_EN = {
  'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ж':'zh','з':'z','и':'i','й':'y',
  'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u',
  'ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e',
  'ю':'yu','я':'ya'
};
function _translitRuToEn(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) out += (_TR_RU_EN[s[i]] !== undefined ? _TR_RU_EN[s[i]] : s[i]);
  return out;
}
function _translitEnToRu(s) {
  return s
    .replace(/sch/g, 'щ').replace(/sh/g, 'ш').replace(/ch/g, 'ч').replace(/zh/g, 'ж')
    .replace(/ya/g, 'я').replace(/yu/g, 'ю').replace(/ts/g, 'ц').replace(/ph/g, 'ф')
    .replace(/th/g, 'т').replace(/ck/g, 'к').replace(/x/g, 'кс').replace(/qu/g, 'кв')
    .replace(/a/g, 'а').replace(/b/g, 'б').replace(/c/g, 'к').replace(/d/g, 'д')
    .replace(/e/g, 'е').replace(/f/g, 'ф').replace(/g/g, 'г').replace(/h/g, 'х')
    .replace(/i/g, 'и').replace(/j/g, 'дж').replace(/k/g, 'к').replace(/l/g, 'л')
    .replace(/m/g, 'м').replace(/n/g, 'н').replace(/o/g, 'о').replace(/p/g, 'п')
    .replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т').replace(/u/g, 'у')
    .replace(/v/g, 'в').replace(/w/g, 'в').replace(/y/g, 'и').replace(/z/g, 'з');
}

const _WIKI_SYN_GROUPS = [
  ['гитхаб', 'github'],
  ['гит', 'git'],
  ['аксиом', 'axiom'],
  ['фабрик', 'fabric'],
  ['питон', 'пайтон', 'python'],
  ['джава', 'ява', 'java'],
  ['докер', 'docker'],
  ['линукс', 'linux', 'дебиан', 'debian'],
  ['нгинкс', 'энджинкс', 'nginx'],
  ['скюэл', 'скуэль', 'сиквел', 'sql', 'sqlite'],
  ['майн', 'майнкрафт', 'minecraft'],
  ['редстоун', 'redstone'],
  ['чмод', 'chmod'],
  ['човн', 'chown'],
  ['ссш', 'сш', 'ssh'],
  ['пва', 'pwa'],
  ['хтмл', 'html'],
  ['цсс', 'css'],
  ['джс', 'js', 'javascript', 'джаваскрипт'],
  ['джейсон', 'json'],
  ['баш', 'bash'],
  ['днс', 'dns'],
  ['хттп', 'http', 'https'],
  ['кад', 'блендер', 'cad'],
  ['бамбу', 'bambu'],
  ['виет', 'виета'],
  ['синус', 'sin'],
  ['косинус', 'cos'],
  ['тангенс', 'tg', 'tan'],
  ['миксин', 'миксины', 'mixin', 'mixins'],
  ['градл', 'грэдл', 'gradle'],
  ['вайфай', 'wifi'],
  ['кэш', 'кеш', 'cache'],
  ['юфв', 'ufw'],
  ['системд', 'ситемд', 'systemd'],
  ['ооп', 'oop'],
  ['корс', 'cors'],
  ['впн', 'vpn'],
  ['пла', 'pla'],
  ['петг', 'petg'],
  ['тпу', 'tpu'],
  ['абс', 'abs'],
  ['рейкаст', 'рэйкаст', 'raycast'],
  ['лерп', 'lerp'],
  ['аабб', 'aabb'],
  ['фишинг', 'phishing'],
  ['двафа', '2fa'],
  ['редис', 'redis'],
  ['реакт', 'react'],
  ['крон', 'cron'],
  ['свг', 'svg'],
  ['канвас', 'canvas'],
  ['юнити', 'unity'],
  ['пифагор', 'пифагора'],
  ['дискриминант', 'дискриминанта']
];
const _WIKI_SYN_MAP = {};
for (let g = 0; g < _WIKI_SYN_GROUPS.length; g++) {
  const grp = _WIKI_SYN_GROUPS[g];
  for (let i = 0; i < grp.length; i++) {
    const key = grp[i];
    if (!_WIKI_SYN_MAP[key]) _WIKI_SYN_MAP[key] = new Set();
    for (let j = 0; j < grp.length; j++) if (j !== i) _WIKI_SYN_MAP[key].add(grp[j]);
  }
}

function _expandWikiVariants(rawQ) {
  const base = _normWikiText(rawQ);
  const direct = new Set();
  const expanded = new Set();
  if (!base) return { base, direct: [], expanded: [], tokens: [] };
  direct.add(base);
  const addSyn = (word) => {
    const s = _WIKI_SYN_MAP[word];
    if (s) s.forEach(x => expanded.add(x));
  };
  const baseTokens = base.split(' ').filter(w => w.length >= 2);
  baseTokens.forEach(w => {
    addSyn(w);
    if (/[а-я]/.test(w)) {
      const tr = _translitRuToEn(w);
      if (tr && tr !== w) expanded.add(tr);
    } else if (/[a-z]/.test(w)) {
      const tr = _translitEnToRu(w);
      if (tr && tr !== w) expanded.add(tr);
    }
  });
  _swapWikiLayout(rawQ).forEach(sw => {
    if (sw && sw !== base) {
      expanded.add(sw);
      sw.split(' ').forEach(w => addSyn(w));
    }
  });
  // Also add full translit of base phrase
  if (/[а-я]/.test(base)) expanded.add(_translitRuToEn(base));
  else if (/[a-z]/.test(base)) expanded.add(_translitEnToRu(base));
  direct.forEach(x => expanded.delete(x));
  return {
    base,
    direct: [...direct],
    expanded: [...expanded].filter(x => x.length >= 2),
    tokens: baseTokens.filter(w => w.length >= 4)
  };
}

function _damerauDist(a, b, maxD) {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > maxD) return maxD + 1;
  if (a === b) return 0;
  const dp = new Array(la + 1);
  for (let i = 0; i <= la; i++) dp[i] = new Array(lb + 1);
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    let rowMin = maxD + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxD) return maxD + 1;
  }
  return dp[la][lb];
}

function _indexWikiItem(item) {
  const slbl = WIKI_SUBJ_MAP[item.s] || (item.s === 'custom' ? 'Своё' : '');
  const tNorm = _normWikiText(item.t);
  const kNorm = _normWikiText((item.k || '') + ' ' + slbl);
  const bNorm = _normWikiText((item.sum || '') + ' ' + (item.b || '') + ' ' + (item.ex || ''));
  const allNorm = (tNorm + ' ' + kNorm + ' ' + bNorm).trim();
  const tokSet = new Set();
  const headSet = new Set();
  const addToks = (txt, isHead) => {
    const arr = txt.split(' ');
    for (let i = 0; i < arr.length; i++) {
      const w = arr[i];
      if (w.length >= 3) {
        tokSet.add(w);
        if (isHead) headSet.add(w);
      }
    }
  };
  addToks(tNorm, true);
  addToks(kNorm, true);
  addToks(bNorm, false);
  item._tNorm = tNorm;
  item._kNorm = kNorm;
  item._bNorm = bNorm;
  item._searchText = allNorm;
  item._headTokens = [...headSet];
  item._tokens = [...tokSet];
}

function _initWikiSearchCache() {
  for (let i = 0; i < WIKI_DB.length; i++) {
    if (!WIKI_DB[i]._tokens) _indexWikiItem(WIKI_DB[i]);
  }
}

function getAllWiki() {
  _initWikiSearchCache();
  const custom = Array.isArray(state.wikiCustom) ? state.wikiCustom.map(x => {
    const c = Object.assign({}, x, { custom: true });
    _indexWikiItem(c);
    return c;
  }) : [];
  return [...custom, ...WIKI_DB];
}

function _scoreWikiDirect(item, qInfo) {
  const q = qInfo.base;
  if (!q) return 1;
  if (item._tNorm === q) return 1000;
  if (item._tNorm.startsWith(q)) return 820;
  if (item._tNorm.includes(' ' + q + ' ') || item._tNorm.endsWith(' ' + q)) return 760;
  if (item._tNorm.includes(q)) return 660;
  if (item._kNorm.includes(q)) return 460;
  // Expanded synonyms / translit / keyboard layout
  let expScore = 0;
  for (let i = 0; i < qInfo.expanded.length; i++) {
    const v = qInfo.expanded[i];
    if (item._tNorm.includes(v)) { expScore = Math.max(expScore, 400); }
    else if (item._kNorm.includes(v)) { expScore = Math.max(expScore, 340); }
    else if (item._bNorm.includes(v)) { expScore = Math.max(expScore, 240); }
  }
  if (expScore > 0) return expScore;
  if (item._bNorm.includes(q)) return 200;
  return 0;
}

function _scoreWikiFuzzy(item, tokens) {
  if (!tokens.length || !item._tokens) return 0;
  let totalScore = 0;
  let matched = 0;
  for (let t = 0; t < tokens.length; t++) {
    const qw = tokens[t];
    const maxD = qw.length >= 7 ? 2 : 1;
    let best = maxD + 1;
    let inHead = false;
    const toks = item._tokens;
    for (let i = 0; i < toks.length; i++) {
      const tw = toks[i];
      if (Math.abs(tw.length - qw.length) > maxD) continue;
      // Quick first/last char filter only for maxD===1? Skip to stay safe on transpositions
      const d = _damerauDist(qw, tw, maxD);
      if (d < best) {
        best = d;
        if (best === 0) break;
      }
    }
    if (best <= maxD) {
      matched++;
      // Check if it was in title/tags
      for (let h = 0; h < item._headTokens.length; h++) {
        if (_damerauDist(qw, item._headTokens[h], maxD) <= maxD) { inHead = true; break; }
      }
      totalScore += (inHead ? 110 : 75) - best * 15;
    }
  }
  return matched === tokens.length ? totalScore : 0;
}
function findWikiById(id) {
  return getAllWiki().find(x => x.id === id) || null;
}

function toggleWikiList(field, id) {
  if (!Array.isArray(state[field])) state[field] = [];
  const idx = state[field].indexOf(id);
  if (idx === -1) state[field].push(id);
  else state[field].splice(idx, 1);
  saveState();
}

function setWikiStatus(id, val) {
  if (!state.wikiStatus || typeof state.wikiStatus !== 'object') state.wikiStatus = {};
  if (state.wikiStatus[id] === val) delete state.wikiStatus[id];
  else state.wikiStatus[id] = val;
  saveState();
}

function pushWikiRecent(id) {
  if (!Array.isArray(state.wikiRecent)) state.wikiRecent = [];
  state.wikiRecent = [id, ...state.wikiRecent.filter(x => x !== id)].slice(0, 7);
  saveState();
  renderWikiRecent();
}

function renderWikiRecent() {
  const wrap = $('wikiRecentWrap');
  const bar = $('wikiRecentBar');
  if (!wrap || !bar) return;
  const ids = Array.isArray(state.wikiRecent) ? state.wikiRecent : [];
  const items = ids.map(findWikiById).filter(Boolean).slice(0, 7);
  if (!items.length) {
    wrap.classList.add('hidden');
    bar.innerHTML = '';
    return;
  }
  wrap.classList.remove('hidden');
  bar.innerHTML = items.map(it => {
    const short = it.t.length > 26 ? it.t.slice(0, 25) + '…' : it.t;
    return `<button type="button" class="wiki-recent-chip" data-wrec="${esc(it.id)}">${esc(short)}</button>`;
  }).join('');
  bar.querySelectorAll('[data-wrec]').forEach(btn => btn.addEventListener('click', () => openWikiModal(btn.dataset.wrec)));
}

function copyWikiItem(item) {
  if (!item) return;
  const txt = `${item.t} (${WIKI_SUBJ_MAP[item.s] || item.s}, ${item.g})\n${item.sum}\n${item.b}${item.ex ? '\nПримеры и ловушки: ' + item.ex : ''}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('Статья скопирована')).catch(() => fallbackCopy(txt));
  } else fallbackCopy(txt);
}

function findRelatedWiki(item) {
  const tokens = new Set((item.k || '').toLowerCase().split(/\s+/).filter(w => w.length >= 3));
  if (!tokens.size) return [];
  return getAllWiki()
    .filter(x => x.id !== item.id)
    .map(x => {
      let score = 0;
      const xk = (x.k || '').toLowerCase().split(/\s+/);
      xk.forEach(w => { if (tokens.has(w)) score += 2; });
      if (x.s === item.s) score += 1;
      return { x, score };
    })
    .filter(o => o.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(o => o.x);
}

function deleteCustomWiki(id) {
  if (!Array.isArray(state.wikiCustom)) return;
  const idx = state.wikiCustom.findIndex(x => x.id === id);
  if (idx === -1) return;
  const removed = state.wikiCustom[idx];
  state.wikiCustom.splice(idx, 1);
  saveState();
  if (wikiActiveId === id) closeWikiModal();
  renderWikiRecent();
  renderWiki();
  showUndo('Статья удалена', () => {
    if (!Array.isArray(state.wikiCustom)) state.wikiCustom = [];
    state.wikiCustom.splice(Math.min(idx, state.wikiCustom.length), 0, removed);
    saveState();
    renderWikiRecent();
    renderWiki();
  });
}

function openWikiCustomModal(editId = null) {
  const m = $('wikiCustomModal');
  if (!m) return;
  wikiEditId = editId;
  const sel = $('wcSubj');
  if (sel && !sel.options.length) {
    sel.innerHTML = [...WIKI_SUBJECTS, ['custom', 'Своё']].map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  }
  const existing = editId ? (state.wikiCustom || []).find(x => x.id === editId) : null;
  $('wikiCustomModalTitle').textContent = existing ? 'Изменить статью' : 'Новая статья';
  $('wcTitle').value = existing ? existing.t : '';
  $('wcSubj').value = existing ? existing.s : 'alg';
  $('wcGrade').value = existing ? existing.g : '8';
  $('wcKw').value = existing ? (existing.k || '') : '';
  $('wcSum').value = existing ? (existing.sum || '') : '';
  $('wcBody').value = existing ? (existing.b || '') : '';
  m.classList.remove('hidden');
  playClick();
}
function closeWikiCustomModal() {
  if ($('wikiCustomModal')) $('wikiCustomModal').classList.add('hidden');
  wikiEditId = null;
}

function syncWikiModalBtns() {
  if (!wikiActiveId) return;
  const item = findWikiById(wikiActiveId);
  const isFav = Array.isArray(state.wikiFavs) && state.wikiFavs.includes(wikiActiveId);
  const isPin = Array.isArray(state.wikiPinned) && state.wikiPinned.includes(wikiActiveId);
  const st = (state.wikiStatus && state.wikiStatus[wikiActiveId]) || '';
  if ($('wikiModalFav')) {
    $('wikiModalFav').textContent = isFav ? 'В избранном' : 'В избранное';
    $('wikiModalFav').classList.toggle('btn-accent', isFav);
  }
  if ($('wikiModalPin')) {
    $('wikiModalPin').textContent = isPin ? 'Открепить' : 'Закрепить';
    $('wikiModalPin').classList.toggle('btn-accent', isPin);
  }
  if ($('wikiModalRepeat')) $('wikiModalRepeat').classList.toggle('btn-accent', st === 'repeat');
  if ($('wikiModalKnow')) $('wikiModalKnow').classList.toggle('btn-accent', st === 'know');
  const isCustom = !!(item && item.custom);
  if ($('wikiModalEdit')) $('wikiModalEdit').classList.toggle('hidden', !isCustom);
  if ($('wikiModalDel')) $('wikiModalDel').classList.toggle('hidden', !isCustom);
}

function openWikiModal(id) {
  const item = findWikiById(id);
  if (!item || !$('wikiModal')) return;
  wikiActiveId = item.id;
  pushWikiRecent(item.id);
  const slbl = WIKI_SUBJ_MAP[item.s] || (item.s === 'custom' ? 'Своё' : item.s);
  const isPin = Array.isArray(state.wikiPinned) && state.wikiPinned.includes(item.id);
  const st = (state.wikiStatus && state.wikiStatus[item.id]) || '';
  $('wikiModalTitle').textContent = item.t;
  $('wikiModalMeta').innerHTML =
    `<span class="wiki-badge">${esc(slbl)}</span>` +
    `<span class="wiki-badge">${esc(item.g)}</span>` +
    (item.custom ? '<span class="wiki-badge wiki-badge-custom">Своя</span>' : '') +
    (isPin ? '<span class="wiki-badge wiki-badge-pin">Закреплено</span>' : '') +
    (st === 'repeat' ? '<span class="wiki-badge wiki-badge-repeat">Повторить</span>' : '') +
    (st === 'know' ? '<span class="wiki-badge wiki-badge-know">Знаю</span>' : '');
  $('wikiModalSummary').textContent = item.sum || '';
  $('wikiModalBody').textContent = item.b || '';
  const svgEl = $('wikiModalSvg');
  if (svgEl) {
    if (item.svg) { svgEl.innerHTML = item.svg; svgEl.classList.remove('hidden'); }
    else { svgEl.innerHTML = ''; svgEl.classList.add('hidden'); }
  }
  if (item.id && item.id.startsWith('net_')) unlock('net_wiki');
  const exBox = $('wikiModalExBox');
  if (exBox) {
    if (item.ex) {
      exBox.className = 'wiki-ex-box';
      exBox.textContent = item.ex;
    } else {
      exBox.className = 'wiki-ex-empty';
      exBox.textContent = 'Отдельных примеров и ловушек для этой статьи пока нет. Подробный разбор — во вкладке «Подробнее», похожие темы — ниже.';
    }
  }
  setWikiModalTab('short');
  const rel = findRelatedWiki(item);
  const relWrap = $('wikiModalRelWrap');
  const relList = $('wikiModalRelated');
  if (rel.length) {
    relWrap.classList.remove('hidden');
    relList.innerHTML = rel.map(r => `<button type="button" class="wiki-rel-btn" data-wikirel="${esc(r.id)}">${esc(r.t)}</button>`).join('');
    relList.querySelectorAll('[data-wikirel]').forEach(btn => btn.addEventListener('click', () => {
      openWikiModal(btn.dataset.wikirel);
      const mb = $('wikiModal').querySelector('.modal-body');
      if (mb) mb.scrollTop = 0;
      playClick();
    }));
  } else {
    relWrap.classList.add('hidden');
    relList.innerHTML = '';
  }
  syncWikiModalBtns();
  $('wikiModal').classList.remove('hidden');
  playClick();
}

function setWikiModalTab(tab) {
  const active = (tab === 'more' || tab === 'ex') ? tab : 'short';
  const pS = $('wikiPaneShort'), pM = $('wikiPaneMore'), pE = $('wikiPaneEx');
  if (pS) pS.classList.toggle('hidden', active !== 'short');
  if (pM) pM.classList.toggle('hidden', active !== 'more');
  if (pE) pE.classList.toggle('hidden', active !== 'ex');
  document.querySelectorAll('#wikiModalTabs [data-wmtab]').forEach(btn => {
    const on = btn.dataset.wmtab === active;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
}

function closeWikiModal() {
  if ($('wikiModal')) $('wikiModal').classList.add('hidden');
  wikiActiveId = null;
}

if ($('wikiModalClose')) $('wikiModalClose').addEventListener('click', closeWikiModal);
document.querySelectorAll('#wikiModalTabs [data-wmtab]').forEach(btn => btn.addEventListener('click', () => {
  setWikiModalTab(btn.dataset.wmtab);
  playClick();
}));
if ($('wikiModal')) $('wikiModal').addEventListener('click', e => { if (e.target === $('wikiModal')) closeWikiModal(); });
if ($('wikiModalCopy')) $('wikiModalCopy').addEventListener('click', () => { copyWikiItem(findWikiById(wikiActiveId)); playClick(); });
if ($('wikiModalFav')) $('wikiModalFav').addEventListener('click', () => {
  if (!wikiActiveId) return;
  toggleWikiList('wikiFavs', wikiActiveId);
  syncWikiModalBtns();
  renderWiki();
  playClick();
});
if ($('wikiModalPin')) $('wikiModalPin').addEventListener('click', () => {
  if (!wikiActiveId) return;
  toggleWikiList('wikiPinned', wikiActiveId);
  const item = findWikiById(wikiActiveId);
  if (item) openWikiModal(item.id);
  renderWiki();
  playClick();
});
if ($('wikiModalRepeat')) $('wikiModalRepeat').addEventListener('click', () => {
  if (!wikiActiveId) return;
  setWikiStatus(wikiActiveId, 'repeat');
  openWikiModal(wikiActiveId);
  renderWiki();
  playClick();
});
if ($('wikiModalKnow')) $('wikiModalKnow').addEventListener('click', () => {
  if (!wikiActiveId) return;
  setWikiStatus(wikiActiveId, 'know');
  openWikiModal(wikiActiveId);
  renderWiki();
  playClick();
});
if ($('wikiModalEdit')) $('wikiModalEdit').addEventListener('click', () => {
  if (!wikiActiveId) return;
  const id = wikiActiveId;
  closeWikiModal();
  openWikiCustomModal(id);
});
if ($('wikiModalDel')) $('wikiModalDel').addEventListener('click', () => {
  if (wikiActiveId) deleteCustomWiki(wikiActiveId);
});

if ($('btnWikiAdd')) $('btnWikiAdd').addEventListener('click', () => openWikiCustomModal(null));
if ($('wikiCustomClose')) $('wikiCustomClose').addEventListener('click', closeWikiCustomModal);
if ($('wikiCustomCancel')) $('wikiCustomCancel').addEventListener('click', closeWikiCustomModal);
if ($('wikiCustomModal')) $('wikiCustomModal').addEventListener('click', e => { if (e.target === $('wikiCustomModal')) closeWikiCustomModal(); });
if ($('wikiCustomForm')) {
  $('wikiCustomForm').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('wcTitle').value.trim();
    const b = $('wcBody').value.trim();
    if (!t || !b) { toast('Укажи заголовок и текст'); return; }
    const rec = {
      id: wikiEditId || ('wc_' + Date.now() + '_' + Math.floor(Math.random() * 1000)),
      s: $('wcSubj').value || 'custom',
      g: $('wcGrade').value || '8',
      t,
      k: $('wcKw').value.trim(),
      sum: $('wcSum').value.trim() || b.split('\n')[0].slice(0, 80),
      b,
      custom: true,
      updatedAt: Date.now()
    };
    if (!Array.isArray(state.wikiCustom)) state.wikiCustom = [];
    if (wikiEditId) {
      const idx = state.wikiCustom.findIndex(x => x.id === wikiEditId);
      if (idx !== -1) state.wikiCustom[idx] = rec;
      else state.wikiCustom.unshift(rec);
    } else {
      state.wikiCustom.unshift(rec);
    }
    saveState();
    closeWikiCustomModal();
    renderWikiRecent();
    renderWiki();
    playClick();
    toast(wikiEditId ? 'Статья обновлена' : 'Статья добавлена');
  });
}

if ($('btnWikiRandom')) {
  $('btnWikiRandom').addEventListener('click', () => {
    const pool = wikiLastFilteredIds.length ? wikiLastFilteredIds : getAllWiki().map(x => x.id);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openWikiModal(pick);
  });
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('wikiCustomModal') && !$('wikiCustomModal').classList.contains('hidden')) { closeWikiCustomModal(); return; }
  if ($('wikiModal') && !$('wikiModal').classList.contains('hidden')) { closeWikiModal(); return; }
});

function renderWikiSubjTabs() {
  const wrap = $('wikiSubjTabs');
  if (!wrap) return;
  const items = [['all', 'Все предметы'], ...WIKI_SUBJECTS, ['custom', 'Своё']];
  wrap.innerHTML = items.map(([k, lbl]) => `<button type="button" class="subtab${wikiSubj === k ? ' active' : ''}" data-wsubj="${k}">${esc(lbl)}</button>`).join('');
  wrap.querySelectorAll('[data-wsubj]').forEach(b => b.addEventListener('click', () => {
    wikiSubj = b.dataset.wsubj;
    wikiLimit = 40;
    renderWikiSubjTabs();
    renderWiki();
    playClick();
  }));
}

function wikiGradeMatch(g, filter) {
  if (filter === 'all') return true;
  if (filter === 'IT') return g === 'IT';
  if (g === filter) return true;
  if (g === '7-9') return true;
  if (g === '7-8' && (filter === '7' || filter === '8')) return true;
  if (g === '8-9' && (filter === '8' || filter === '9')) return true;
  return false;
}

function renderWiki() {
  const listEl = $('wikiList');
  if (!listEl) return;
  const all = getAllWiki();
  const qEl = $('wikiSearch');
  const q = qEl ? qEl.value.trim().toLowerCase() : '';
  const clr = $('clearWikiSearch');
  if (clr) clr.classList.toggle('hidden', !q);
  const favSet = new Set(Array.isArray(state.wikiFavs) ? state.wikiFavs : []);
  const pinSet = new Set(Array.isArray(state.wikiPinned) ? state.wikiPinned : []);
  const stMap = state.wikiStatus && typeof state.wikiStatus === 'object' ? state.wikiStatus : {};
  if ($('wikiTotalLbl')) $('wikiTotalLbl').textContent = `${all.length} статей`;
  if ($('refWikiCount')) $('refWikiCount').textContent = `${all.length} офлайн-статей (школа + ОГЭ + IT/Minecraft/Fabric/GitHub/Axiom + 3D), свои статьи и поиск`;

  const pool = all.filter(item => {
    if (wikiMode === 'fav' && !favSet.has(item.id)) return false;
    if (wikiMode === 'pin' && !pinSet.has(item.id)) return false;
    if (wikiMode === 'repeat' && stMap[item.id] !== 'repeat') return false;
    if (wikiMode === 'know' && stMap[item.id] !== 'know') return false;
    if (wikiMode === 'custom' && !item.custom) return false;
    if (!wikiGradeMatch(item.g, wikiGrade)) return false;
    if (wikiSubj !== 'all' && item.s !== wikiSubj) return false;
    return true;
  });

  let filtered = pool;
  let usedFuzzy = false;
  if (q) {
    const qInfo = _expandWikiVariants(q);
    const scored = [];
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i];
      const sc = _scoreWikiDirect(it, qInfo);
      if (sc > 0) scored.push({ it, sc });
    }
    // Run fuzzy fallback only when direct/synonym/layout matches are sparse
    if (scored.length < 5 && qInfo.tokens.length > 0) {
      const seen = new Set(scored.map(x => x.it.id));
      for (let i = 0; i < pool.length; i++) {
        const it = pool[i];
        if (seen.has(it.id)) continue;
        const fsc = _scoreWikiFuzzy(it, qInfo.tokens);
        if (fsc > 0) {
          scored.push({ it, sc: fsc });
          usedFuzzy = true;
        }
      }
    }
    scored.sort((a, b) => {
      const pDiff = (pinSet.has(b.it.id) ? 1 : 0) - (pinSet.has(a.it.id) ? 1 : 0);
      if (pDiff !== 0) return pDiff;
      return b.sc - a.sc;
    });
    filtered = scored.map(x => x.it);
  } else {
    filtered.sort((a, b) => (pinSet.has(b.id) ? 1 : 0) - (pinSet.has(a.id) ? 1 : 0));
  }
  wikiLastFilteredIds = filtered.map(x => x.id);

  if ($('wikiCountLbl')) {
    $('wikiCountLbl').textContent = `Найдено: ${filtered.length} из ${all.length}` + (usedFuzzy ? ' (с учётом опечаток)' : '');
  }
  const shown = filtered.slice(0, wikiLimit);
  if (!shown.length) {
    listEl.innerHTML = `<div class="small muted" style="padding:10px 2px">Ничего не найдено. Попробуй другой запрос или сбрось фильтры.</div>`;
  } else {
    listEl.innerHTML = shown.map(item => {
      const isFav = favSet.has(item.id);
      const isPin = pinSet.has(item.id);
      const st = stMap[item.id] || '';
      const slbl = WIKI_SUBJ_MAP[item.s] || (item.s === 'custom' ? 'Своё' : item.s);
      return `<div class="wiki-card${isPin ? ' is-pinned' : ''}">
        <button type="button" class="wiki-card-open" data-wikiopen="${esc(item.id)}">
          <div class="wiki-sum-top">
            <span class="wiki-title">${esc(item.t)}</span>
            <span class="wiki-badges">
              ${item.custom ? '<span class="wiki-badge wiki-badge-custom">Своя</span>' : ''}
              ${isPin ? '<span class="wiki-badge wiki-badge-pin">Закреплено</span>' : ''}
              ${st === 'repeat' ? '<span class="wiki-badge wiki-badge-repeat">Повторить</span>' : ''}
              ${st === 'know' ? '<span class="wiki-badge wiki-badge-know">Знаю</span>' : ''}
              <span class="wiki-badge">${esc(slbl)}</span>
              <span class="wiki-badge">${esc(item.g)}</span>
            </span>
          </div>
          <span class="wiki-summary">${esc(item.sum || '')}</span>
        </button>
        <div class="wiki-actions">
          <button type="button" class="btn btn-sm${st === 'repeat' ? ' btn-accent' : ''}" data-wikist="repeat" data-wikiid="${esc(item.id)}">Повторить</button>
          <button type="button" class="btn btn-sm${st === 'know' ? ' btn-accent' : ''}" data-wikist="know" data-wikiid="${esc(item.id)}">Знаю</button>
          <button type="button" class="btn btn-sm${isPin ? ' btn-accent' : ''}" data-wikipin="${esc(item.id)}">${isPin ? 'Открепить' : 'Закрепить'}</button>
          <button type="button" class="btn btn-sm${isFav ? ' btn-accent' : ''}" data-wikifav="${esc(item.id)}">${isFav ? 'В избранном' : 'В избранное'}</button>
          <button type="button" class="btn btn-sm" data-wikicopy="${esc(item.id)}">Скопировать</button>
          ${item.custom ? `<button type="button" class="btn btn-sm" data-wikiedit="${esc(item.id)}">Изменить</button><button type="button" class="btn btn-sm btn-danger" data-wikidel="${esc(item.id)}">Удалить</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  const moreWrap = $('wikiMoreWrap');
  const rem = filtered.length - shown.length;
  if (moreWrap) {
    moreWrap.classList.toggle('hidden', rem <= 0);
    if (rem > 0 && $('btnWikiMore')) $('btnWikiMore').textContent = `Показать ещё (осталось ${rem})`;
  }

  listEl.querySelectorAll('[data-wikiopen]').forEach(btn => btn.addEventListener('click', () => openWikiModal(btn.dataset.wikiopen)));
  listEl.querySelectorAll('[data-wikicopy]').forEach(btn => btn.addEventListener('click', () => {
    copyWikiItem(findWikiById(btn.dataset.wikicopy));
    playClick();
  }));
  listEl.querySelectorAll('[data-wikifav]').forEach(btn => btn.addEventListener('click', () => {
    toggleWikiList('wikiFavs', btn.dataset.wikifav);
    renderWiki();
    playClick();
  }));
  listEl.querySelectorAll('[data-wikipin]').forEach(btn => btn.addEventListener('click', () => {
    toggleWikiList('wikiPinned', btn.dataset.wikipin);
    renderWiki();
    playClick();
  }));
  listEl.querySelectorAll('[data-wikist]').forEach(btn => btn.addEventListener('click', () => {
    setWikiStatus(btn.dataset.wikiid, btn.dataset.wikist);
    renderWiki();
    playClick();
  }));
  listEl.querySelectorAll('[data-wikiedit]').forEach(btn => btn.addEventListener('click', () => openWikiCustomModal(btn.dataset.wikiedit)));
  listEl.querySelectorAll('[data-wikidel]').forEach(btn => btn.addEventListener('click', () => deleteCustomWiki(btn.dataset.wikidel)));
}

if ($('wikiSearch')) {
  $('wikiSearch').addEventListener('input', () => {
    clearTimeout(wikiSearchTimer);
    wikiSearchTimer = setTimeout(() => {
      wikiLimit = 40;
      renderWiki();
    }, 80);
  });
  $('wikiSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); $('wikiSearch').blur(); }
  });
}
if ($('clearWikiSearch')) {
  $('clearWikiSearch').addEventListener('click', () => {
    if ($('wikiSearch')) { $('wikiSearch').value = ''; $('wikiSearch').focus(); }
    wikiLimit = 40;
    renderWiki();
    playClick();
  });
}
qsa('#wikiGradeSeg [data-wgrade]').forEach(btn => btn.addEventListener('click', () => {
  wikiGrade = btn.dataset.wgrade;
  wikiLimit = 40;
  qsa('#wikiGradeSeg [data-wgrade]').forEach(b => b.classList.toggle('active', b === btn));
  renderWiki();
  playClick();
}));
qsa('#wikiGradeSeg [data-wmode]').forEach(btn => btn.addEventListener('click', () => {
  wikiMode = btn.dataset.wmode;
  wikiLimit = 40;
  qsa('#wikiGradeSeg [data-wmode]').forEach(b => b.classList.toggle('active', b === btn));
  renderWiki();
  playClick();
}));
if ($('btnWikiMore')) {
  $('btnWikiMore').addEventListener('click', () => {
    wikiLimit += 40;
    renderWiki();
    playClick();
  });
}
if ($('btnOpenWikiFromRef')) {
  $('btnOpenWikiFromRef').addEventListener('click', () => {
    setView('wiki');
    window.scrollTo({ top: 0, behavior: 'auto' });
    playClick();
  });
}
renderWikiSubjTabs();
renderWikiRecent();
renderWiki();

renderCheats();
renderStats();
renderTruthTable();
renderCalendar();
function applyUrlHash(fromInit = false) {
  const h = (location.hash || '').replace(/^#/, '').trim().toLowerCase();
  if (!h) return false;
  const viewMap = { home: 'home', ofp: 'ofp', piter: 'spb', spb: 'spb', tools: 'tools', '3d': '3d', game: '3d', td: '3d', wiki: 'wiki', wikipedia: 'wiki', cheats: 'wiki', cheat: 'wiki', formulas: 'wiki', ref: 'ref', info: 'ref', more: 'more', leisure: 'leisure', wheel: 'leisure', shelf: 'leisure', algo: 'leisure', games: '3d', worldmap: 'worldmap', map: 'worldmap', translate: 'translate', dict: 'translate', pwgen: 'pwgen', pw: 'pwgen', qr: 'qr', pcb3d: 'pcb3d', pcb: 'pcb3d' };
  const toolMap = { study: 'pomo', pomo: 'pomo', sound: 'sound', conv: 'conv', rand: 'rand', sw: 'sw', calc3d: 'calc3d', note: 'note', grades: 'grades', pad: 'pad', circuit: 'circuit', breath: 'breath', projects: 'projects', backlog: 'projects', walk: 'walk', walks: 'walk', sleep: 'sleep', stats: 'stats', records: 'stats', logic: 'logic', pct: 'pct', quad: 'quad', base: 'base', truth: 'truth', cal: 'cal', calendar: 'cal' };
  if (toolMap[h]) {
    setTool(toolMap[h], fromInit);
    setView('tools', fromInit);
    return true;
  }
  if (viewMap[h]) {
    setView(viewMap[h], fromInit);
    return true;
  }
  return false;
}
window.addEventListener('hashchange', () => applyUrlHash(false));
if (!applyUrlHash(true)) {
  setTool(state.activeTool || 'sound', true);
  setView(state.lastView || 'home', true);
}
renderHomeStats();
unlock('first_open');
const _splash = $('appSplash');
if (_splash) {
  requestAnimationFrame(() => {
    setTimeout(() => {
      _splash.classList.add('fade-out');
      setTimeout(() => { if (_splash.parentNode) _splash.parentNode.removeChild(_splash); }, 420);
    }, 60);
  });
}

// Запрос постоянного хранилища (снижает риск очистки кэша на iOS)
if (navigator.storage && typeof navigator.storage.persist === 'function') {
  navigator.storage.persist().catch(() => {});
}

// Ленивая подгрузка базы Вики (wiki-db.json) сразу после первого рендера
if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => loadWikiBase(), { timeout: 600 });
} else {
  setTimeout(() => loadWikiBase(), 80);
}

let _swReg = null;
async function refreshOfflineStatus() {
  const el = $('offlineStatusInfo');
  if (!el) return;
  const online = navigator.onLine ? 'Онлайн' : 'Офлайн';
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
    el.textContent = `Сеть: ${online} · Локальный файл (SW недоступен)`;
    return;
  }
  let cachedCore = false;
  let cachedWiki = false;
  let cachedDict = false;
  try {
    if ('caches' in window) {
      cachedCore = !!(await caches.match('./index.html', { ignoreSearch: true }));
      cachedWiki = !!(await caches.match('./wiki-db.json', { ignoreSearch: true }));
      cachedDict = !!(await caches.match('./dict-core.json', { ignoreSearch: true }));
    }
  } catch (e) {}
  const ready = cachedCore && !!navigator.serviceWorker.controller;
  const parts = [];
  if (cachedWiki) parts.push('Вики');
  if (cachedDict) parts.push('Словарь');
  el.textContent = ready
    ? `Офлайн готов (${online}${parts.length ? ' · кэш: ' + parts.join(' + ') : ''})`
    : `Сеть: ${online} · Кэш готовится (открой с иконки 1 раз с интернетом)`;
}
window.addEventListener('online', refreshOfflineStatus);
window.addEventListener('offline', refreshOfflineStatus);
window.__PH_V48_GET_ACTIVITY = () => ({ act: (state && state.weekActivity) || {}, streak: (state && state.streakDays) || 0 });
window.__PH_CORE = {
  $,
  qsa,
  getState: () => state,
  saveState,
  esc,
  toast,
  showUndo,
  playClick,
  playBeep,
  unlock,
  gainXp,
  markStreakActivity,
  setView,
  setTool,
  getCurrentView: () => currentView,
  MAX_3D,
  PALETTE,
  burstConfetti,
  renderHomeStats,
  renderSpb,
  loadWikiDb: loadWikiBase,
  loadWikiBase,
  loadDictCore,
  loadCheatsData,
  loadLeisureData,
  loadLazyModule
};
window.__PH_V49 = {
  getState: () => state,
  saveState,
  setView,
  setTool,
  getCurrentView: () => currentView,
  renderCountdown,
  renderSpb,
  renderHomeStats,
  renderSchedule,
  renderNowContext,
  applyTheme,
  gainXp,
  markStreakActivity,
  unlock,
  loadWikiDb: loadWikiBase,
  loadWikiBase,
  loadDictCore,
  loadCheatsData,
  loadLeisureData,
  loadLazyModule,
  openWikiModal: (id) => { if (typeof openWikiModal === 'function') openWikiModal(id); },
  openCheatSubject: (key) => {
    state.cheatTab = key;
    saveState();
    loadCheatsData();
    setView('wiki');
    if (typeof wikiSubj !== 'undefined') {
      wikiSubj = key;
      if (typeof renderWikiSubjTabs === 'function') renderWikiSubjTabs();
      if (typeof renderWiki === 'function') renderWiki();
    }
  },
  getWiki: () => (Array.isArray(state.wikiCustom) ? state.wikiCustom : []).concat(typeof WIKI_DB !== 'undefined' ? WIKI_DB : []),
  getDict: () => (typeof V33_DICT_RAW !== 'undefined' ? V33_DICT_RAW : []),
  getCheats: () => ({ labels: typeof CHEAT_LABELS !== 'undefined' ? CHEAT_LABELS : {}, data: typeof CHEAT_DATA !== 'undefined' ? CHEAT_DATA : {} }),
  getSpbDefaults: () => SPB_DEFAULT_CATS,
  getLiveStatus: () => ({
    pomo: { active: Boolean(pInt), isWork: pIsWork, left: pLeft, formatted: fmtSec(pLeft) },
    rest: { active: Boolean(restInt), paused: restPaused, left: restLeft, formatted: fmtSec(restLeft) },
    breath: { active: bRunning, phase: (B_PHASES[bMode] && B_PHASES[bMode][bPhaseIdx] && B_PHASES[bMode][bPhaseIdx].name) || 'Дыхание', left: bSecLeft },
    sw: { active: typeof swRunning !== 'undefined' && swRunning, formatted: typeof swElapsedMs === 'function' ? fmtSw(swElapsedMs()).slice(0, -3) : '00:00' },
    sound: {
      active: Boolean(sndActive),
      type: sndActive,
      name: getActiveSoundLabel() || SND_NAMES[sndActive] || '',
      sleepLeft: sleepEndTs > Date.now() ? Math.ceil((sleepEndTs - Date.now()) / 1000) : 0,
      sleepFmt: sleepEndTs > Date.now() ? fmtSec(Math.ceil((sleepEndTs - Date.now()) / 1000)) : ''
    }
  }),
  togglePomo,
  stopPomo,
  toggleRestPause,
  stopRestTimer,
  stopBreath,
  playSound,
  applySoundPreset,
  toggleSoundLayer,
  stopSound,
  clearSleepTimer,
  toggleSw: () => { const b = $('swToggle'); if (b) b.click(); },
  resetSw: () => { const b = $('swReset'); if (b) b.click(); },
  exportBackupData: () => {
    let srs = null;
    try { srs = JSON.parse(localStorage.getItem('personal_hub_srs_v1') || 'null'); } catch (_) {}
    return { app: 'PersonalHub', version: 5, exportedAt: new Date().toISOString(), state, srs };
  },
  applyBackupData: (parsed) => {
    if (!parsed || typeof parsed !== 'object' || !parsed.state || typeof parsed.state !== 'object') return false;
    localStorage.setItem(STORE_KEY, JSON.stringify(parsed.state));
    if (parsed.srs && typeof parsed.srs === 'object') {
      try { localStorage.setItem('personal_hub_srs_v1', JSON.stringify(parsed.srs)); } catch (_) {}
    }
    return true;
  },
  toast,
  showUndo,
  playClick,
  esc,
  fmtSec
};

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let waitingSw = null;
  let swRefreshing = false;
  const showSwBanner = sw => {
    waitingSw = sw;
    const banner = $('swUpdateBanner');
    if (banner) banner.classList.remove('hidden');
  };
  const btnSw = $('btnSwUpdate');
  if (btnSw) {
    btnSw.addEventListener('click', () => {
      if (waitingSw) waitingSw.postMessage({ type: 'SKIP_WAITING' });
    });
  }
  const btnCheckSw = $('btnCheckSwUpdate');
  if (btnCheckSw) {
    btnCheckSw.addEventListener('click', async () => {
      if (!_swReg) { toast('Service Worker ещё не активен'); return; }
      try {
        await _swReg.update();
        if (_swReg.waiting) {
          showSwBanner(_swReg.waiting);
          toast('Найдено обновление — нажми «Обновить»');
        } else {
          toast('У тебя последняя версия');
        }
        refreshOfflineStatus();
      } catch (e) {
        toast('Нет сети для проверки обновлений');
      }
    });
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swRefreshing) return;
    swRefreshing = true;
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    _swReg = reg;
    if (reg.waiting && navigator.serviceWorker.controller) showSwBanner(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed') {
          if (navigator.serviceWorker.controller) showSwBanner(nw);
          setTimeout(refreshOfflineStatus, 400);
        }
      });
    });
    setTimeout(refreshOfflineStatus, 600);
  }).catch(() => refreshOfflineStatus());
} else {
  refreshOfflineStatus();
}

// === Personal Hub v23 Features: Quiz, 3D Orbit Canvas, Split-View Wiki, Note->Wiki, Sparklines ===
(function initV23() {
  // --- A. Last backup status indicator in Utilities ---
  function refreshToolsBackupLbl() {
    const el = $('toolsBackupLbl');
    if (!el) return;
    if (state.lastBackupAt) {
      const d = new Date(state.lastBackupAt);
      const pad = n => String(n).padStart(2, '0');
      el.textContent = `Последний бэкап: ${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } else {
      el.textContent = 'Последний бэкап: ещё не сохранялся (экспорт в «Инфо»)';
    }
  }
  refreshToolsBackupLbl();

  // --- B. One-tap Note -> Wiki custom article ---
  if ($('btnNoteToWiki')) {
    $('btnNoteToWiki').addEventListener('click', () => {
      const raw = ($('noteText') ? $('noteText').value : '').trim();
      if (!raw) { toast('Сначала напиши текст в черновике'); return; }
      const lines = raw.split(/\n+/);
      const title = lines[0].slice(0, 80);
      const body = lines.slice(1).join('\n').trim() || raw;
      setView('wiki');
      if (typeof openCustomWikiModal === 'function') openCustomWikiModal(null);
      else if ($('btnWikiAdd')) $('btnWikiAdd').click();
      if ($('wcTitle')) $('wcTitle').value = title;
      if ($('wcSubj')) $('wcSubj').value = 'custom';
      if ($('wcGrade')) $('wcGrade').value = 'Своё';
      if ($('wcSum')) $('wcSum').value = title;
      if ($('wcBody')) $('wcBody').value = body;
      playClick();
    });
  }

  // --- C. Landscape Split-View Detail Pane for Wiki ---
  let wdActiveId = null;
  function setWdTab(tab) {
    const t = (tab === 'more' || tab === 'ex') ? tab : 'short';
    if ($('wdPaneShort')) $('wdPaneShort').classList.toggle('hidden', t !== 'short');
    if ($('wdPaneMore')) $('wdPaneMore').classList.toggle('hidden', t !== 'more');
    if ($('wdPaneEx')) $('wdPaneEx').classList.toggle('hidden', t !== 'ex');
    qsa('#wdTabs [data-wdtab]').forEach(b => b.classList.toggle('active', b.dataset.wdtab === t));
  }
  function syncWdBtns() {
    if (!wdActiveId) return;
    const isPin = Array.isArray(state.wikiPinned) && state.wikiPinned.includes(wdActiveId);
    const isFav = Array.isArray(state.wikiFavs) && state.wikiFavs.includes(wdActiveId);
    const st = (state.wikiStatus && state.wikiStatus[wdActiveId]) || '';
    if ($('wdPin')) $('wdPin').textContent = isPin ? 'Открепить' : 'Закрепить';
    if ($('wdFav')) $('wdFav').textContent = isFav ? 'Убрать из избр.' : 'В избранное';
    if ($('wdRepeat')) $('wdRepeat').classList.toggle('btn-accent', st === 'repeat');
    if ($('wdKnow')) $('wdKnow').classList.toggle('btn-accent', st === 'know');
  }
  function renderWikiDetailPane(id) {
    const item = typeof findWikiById === 'function' ? findWikiById(id) : null;
    if (!item || !$('wikiDetailContent')) return;
    wdActiveId = item.id;
    $('wikiDetailEmpty').classList.add('hidden');
    $('wikiDetailContent').classList.remove('hidden');
    $('wdTitle').textContent = item.t;
    const slbl = (typeof WIKI_SUBJ_MAP !== 'undefined' && WIKI_SUBJ_MAP[item.s]) || (item.s === 'custom' ? 'Своё' : item.s);
    const st = (state.wikiStatus && state.wikiStatus[item.id]) || '';
    $('wdMeta').innerHTML =
      `<span class="wiki-badge">${esc(slbl)}</span>` +
      `<span class="wiki-badge">${esc(item.g)}</span>` +
      (st === 'repeat' ? '<span class="wiki-badge wiki-badge-repeat">Повторить</span>' : '') +
      (st === 'know' ? '<span class="wiki-badge wiki-badge-know">Знаю</span>' : '');
    $('wdSummary').textContent = item.sum || '';
    $('wdBody').textContent = item.b || '';
    if ($('wdExBox')) {
      $('wdExBox').className = item.ex ? 'wiki-ex-box' : 'wiki-ex-empty';
      $('wdExBox').textContent = item.ex || 'Отдельных примеров и ловушек нет — см. «Подробнее».';
    }
    setWdTab('short');
    syncWdBtns();
  }
  qsa('#wdTabs [data-wdtab]').forEach(b => b.addEventListener('click', () => { setWdTab(b.dataset.wdtab); playClick(); }));
  if ($('wdRepeat')) $('wdRepeat').addEventListener('click', () => { if (wdActiveId) { setWikiStatus(wdActiveId, 'repeat'); syncWdBtns(); renderWikiDetailPane(wdActiveId); renderWiki(); } });
  if ($('wdKnow')) $('wdKnow').addEventListener('click', () => { if (wdActiveId) { setWikiStatus(wdActiveId, 'know'); syncWdBtns(); renderWikiDetailPane(wdActiveId); renderWiki(); } });
  if ($('wdPin')) $('wdPin').addEventListener('click', () => { if (wdActiveId) { toggleWikiList('wikiPinned', wdActiveId); syncWdBtns(); renderWiki(); } });
  if ($('wdFav')) $('wdFav').addEventListener('click', () => { if (wdActiveId) { toggleWikiList('wikiFavs', wdActiveId); syncWdBtns(); renderWiki(); } });
  if ($('wdCopy')) $('wdCopy').addEventListener('click', () => { const it = wdActiveId ? findWikiById(wdActiveId) : null; if (it && typeof copyWikiItem === 'function') copyWikiItem(it); });

  // Intercept openWikiModal: on landscape/wide (>=640px landscape or >=1024px) populate split-view instead of modal
  const _origOpenWikiModal = window.openWikiModal || (typeof openWikiModal === 'function' ? openWikiModal : null);
  function _isSplitWiki() {
    return (window.innerWidth >= 1024) || (window.innerWidth >= 640 && window.innerWidth > window.innerHeight);
  }
  if ($('wikiList')) {
    $('wikiList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wikiopen]');
      if (!btn || !_isSplitWiki()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const id = btn.dataset.wikiopen;
      if (typeof pushWikiRecent === 'function') pushWikiRecent(id);
      renderWikiDetailPane(id);
      playClick();
    }, true);
  }
  if (typeof renderWikiDetailPane === 'function' && Array.isArray(wikiLastFilteredIds) && wikiLastFilteredIds.length) {
    renderWikiDetailPane(wikiLastFilteredIds[0]);
  }

  // --- D. Wiki Self-Check Flashcards (Quiz) ---
  let quizQueue = [];
  let quizTotal = 0;
  let quizDone = 0;
  let quizStreak = 0;
  let quizFlipped = false;

  function buildQuizQueue() {
    const all = typeof getAllWiki === 'function' ? getAllWiki() : [];
    const stMap = state.wikiStatus && typeof state.wikiStatus === 'object' ? state.wikiStatus : {};
    const rep = all.filter(x => stMap[x.id] === 'repeat');
    let pool = rep.length ? rep : (wikiLastFilteredIds.length ? wikiLastFilteredIds.map(findWikiById).filter(Boolean) : all);
    if (!rep.length) {
      pool = pool.slice().sort(() => Math.random() - 0.5).slice(0, 10);
    }
    return pool.slice();
  }
  function renderQuizCard() {
    const total = Math.max(quizTotal, 1);
    if ($('quizStreakLbl')) $('quizStreakLbl').textContent = `Серия: ${quizStreak}`;
    if ($('quizProgLbl')) $('quizProgLbl').textContent = `${quizDone} / ${quizTotal}`;
    if ($('quizProgFill')) $('quizProgFill').style.width = `${Math.min(100, Math.round(quizDone / total * 100))}%`;
    if (!quizQueue.length) {
      $('quizCard').classList.add('hidden');
      $('quizFoot').classList.add('hidden');
      $('quizDoneBox').classList.remove('hidden');
      $('quizDoneText').textContent = `Пройдено карточек: ${quizDone}. Текущая серия: ${quizStreak}.`;
      return;
    }
    $('quizCard').classList.remove('hidden');
    $('quizFoot').classList.remove('hidden');
    $('quizDoneBox').classList.add('hidden');
    const item = quizQueue[0];
    const slbl = (typeof WIKI_SUBJ_MAP !== 'undefined' && WIKI_SUBJ_MAP[item.s]) || (item.s === 'custom' ? 'Своё' : item.s);
    $('quizMeta').innerHTML = `<span class="wiki-badge">${esc(slbl)}</span><span class="wiki-badge">${esc(item.g)}</span>`;
    const _qd = window._v24QuizDir || 't2s';
    if (_qd === 's2t') {
      $('quizTitle').textContent = item.sum || item.b || item.t;
      $('quizSummary').textContent = item.t + (item.b && item.sum ? ' — ' + item.b : '');
    } else {
      $('quizTitle').textContent = item.t;
      $('quizSummary').textContent = item.sum || item.b || '';
    }
    if (item.ex) {
      $('quizEx').textContent = item.ex;
      $('quizEx').classList.remove('hidden');
    } else {
      $('quizEx').textContent = '';
      $('quizEx').classList.add('hidden');
    }
    quizFlipped = false;
    $('quizFront').classList.remove('hidden');
    $('quizBack').classList.add('hidden');
    $('quizBtnFlip').textContent = 'Показать ответ';
  }
  function flipQuizCard() {
    if (!quizQueue.length) return;
    quizFlipped = !quizFlipped;
    $('quizFront').classList.toggle('hidden', quizFlipped);
    $('quizBack').classList.toggle('hidden', !quizFlipped);
    $('quizBtnFlip').textContent = quizFlipped ? 'Скрыть ответ' : 'Показать ответ';
    playClick();
  }
  function openWikiQuiz() {
    quizQueue = buildQuizQueue();
    quizTotal = quizQueue.length;
    quizDone = 0;
    quizStreak = 0;
    renderQuizCard();
    $('wikiQuizModal').classList.remove('hidden');
    playClick();
  }
  function closeWikiQuiz() {
    $('wikiQuizModal').classList.add('hidden');
  }
  if ($('btnWikiQuiz')) $('btnWikiQuiz').addEventListener('click', openWikiQuiz);
  if ($('wikiQuizClose')) $('wikiQuizClose').addEventListener('click', closeWikiQuiz);
  if ($('wikiQuizModal')) $('wikiQuizModal').addEventListener('click', e => { if (e.target.id === 'wikiQuizModal') closeWikiQuiz(); });
  if ($('quizCard')) $('quizCard').addEventListener('click', flipQuizCard);
  if ($('quizBtnFlip')) $('quizBtnFlip').addEventListener('click', flipQuizCard);
  if ($('quizBtnRepeat')) $('quizBtnRepeat').addEventListener('click', () => {
    if (!quizQueue.length) return;
    const it = quizQueue.shift();
    if (!state.wikiStatus || typeof state.wikiStatus !== 'object') state.wikiStatus = {};
    state.wikiStatus[it.id] = 'repeat';
    saveState();
    quizQueue.push(it);
    quizStreak = 0;
    renderQuizCard();
    if (typeof renderWiki === 'function') renderWiki();
    playClick();
  });
  if ($('quizBtnKnow')) $('quizBtnKnow').addEventListener('click', () => {
    if (!quizQueue.length) return;
    const it = quizQueue.shift();
    if (!state.wikiStatus || typeof state.wikiStatus !== 'object') state.wikiStatus = {};
    state.wikiStatus[it.id] = 'know';
    saveState();
    quizDone++;
    quizStreak++;
    renderQuizCard();
    if (typeof renderWiki === 'function') renderWiki();
    playClick();
  });
  if ($('quizRestartBtn')) $('quizRestartBtn').addEventListener('click', openWikiQuiz);

  // --- E. Offline 3D Canvas Orbit Engine + Primitives + Gear Math ---
  const MAT_PROPS = {
    PLA:  { density: 1.24, pricePerKg: 1200, flowMm3s: 11.0 },
    PETG: { density: 1.27, pricePerKg: 1350, flowMm3s: 8.5  },
    TPU:  { density: 1.21, pricePerKg: 2100, flowMm3s: 3.5  },
    ABS:  { density: 1.04, pricePerKg: 1400, flowMm3s: 9.0  }
  };
  let c3dPrim = 'cube';
  let yaw = 0.65, pitch = 0.45, zoom = 1.05;
  let vx = 0, vy = 0, dragging = false, lastX = 0, lastY = 0, rafId = 0;

  function buildMesh() {
    const p1 = Math.max(1, parseFloat($('c3dP1')?.value) || 40);
    const p2 = Math.max(1, parseFloat($('c3dP2')?.value) || 40);
    const p3 = Math.max(1, parseFloat($('c3dP3')?.value) || 25);
    const verts = [], faces = [];
    const addBox = (wx, wy, wz) => {
      const x = wx/2, y = wy/2, z = wz/2;
      verts.push([-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]);
      faces.push([0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]);
    };
    const addRing = (outerR, innerR, h, segs) => {
      const z0 = -h/2, z1 = h/2;
      if (innerR <= 0) {
        for (let i = 0; i < segs; i++) {
          const a = i / segs * Math.PI * 2;
          verts.push([Math.cos(a)*outerR, Math.sin(a)*outerR, z0]);
        }
        for (let i = 0; i < segs; i++) {
          const a = i / segs * Math.PI * 2;
          verts.push([Math.cos(a)*outerR, Math.sin(a)*outerR, z1]);
        }
        const bot = [], top = [];
        for (let i = 0; i < segs; i++) {
          const n = (i+1)%segs;
          bot.push(i); top.push(segs+i);
          faces.push([i, n, segs+n, segs+i]);
        }
        faces.push(bot, top);
      } else {
        for (let i = 0; i < segs; i++) {
          const a = i / segs * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          verts.push([ca*outerR, sa*outerR, z0], [ca*outerR, sa*outerR, z1], [ca*innerR, sa*innerR, z0], [ca*innerR, sa*innerR, z1]);
        }
        for (let i = 0; i < segs; i++) {
          const n = (i+1)%segs;
          const o0=i*4, o1=i*4+1, i0=i*4+2, i1=i*4+3;
          const no0=n*4, no1=n*4+1, ni0=n*4+2, ni1=n*4+3;
          faces.push([o0,no0,no1,o1],[i0,i1,ni1,ni0],[o1,no1,ni1,i1],[o0,i0,ni0,no0]);
        }
      }
    };
    if (c3dPrim === 'cube') {
      addBox(p1, p2, p3);
    } else if (c3dPrim === 'cyl') {
      addRing(p1/2, 0, p2, 24);
    } else if (c3dPrim === 'tube') {
      const outer = p1/2;
      const inner = Math.min(outer - 0.8, p2/2);
      addRing(outer, Math.max(0.5, inner), p3, 24);
    } else if (c3dPrim === 'gear') {
      const m = p1, z = Math.max(6, Math.min(80, Math.round(p2))), h = p3;
      const rPitch = (m * z) / 2;
      const rOut = rPitch + m;
      const rRoot = Math.max(1, rPitch - 1.25 * m);
      const pts = [];
      for (let i = 0; i < z; i++) {
        const a0 = (i / z) * Math.PI * 2;
        const step = (Math.PI * 2) / z;
        pts.push([Math.cos(a0)*rRoot, Math.sin(a0)*rRoot]);
        pts.push([Math.cos(a0 + step*0.18)*rOut, Math.sin(a0 + step*0.18)*rOut]);
        pts.push([Math.cos(a0 + step*0.48)*rOut, Math.sin(a0 + step*0.48)*rOut]);
        pts.push([Math.cos(a0 + step*0.66)*rRoot, Math.sin(a0 + step*0.66)*rRoot]);
      }
      const n = pts.length, z0 = -h/2, z1 = h/2;
      pts.forEach(p => verts.push([p[0], p[1], z0]));
      pts.forEach(p => verts.push([p[0], p[1], z1]));
      const bot = [], top = [];
      for (let i = 0; i < n; i++) {
        const ni = (i+1)%n;
        bot.push(i); top.push(n+i);
        faces.push([i, ni, n+ni, n+i]);
      }
      faces.push(bot, top);
    }
    return { verts, faces };
  }

  function calc3dMetrics() {
    const p1 = Math.max(1, parseFloat($('c3dP1')?.value) || 40);
    const p2 = Math.max(1, parseFloat($('c3dP2')?.value) || 40);
    const p3 = Math.max(1, parseFloat($('c3dP3')?.value) || 25);
    const matKey = ($('c3dMatSelect')?.value) || 'PLA';
    const mat = MAT_PROPS[matKey] || MAT_PROPS.PLA;
    let volMm3 = 0;
    const gearEl = $('c3dGearInfo');
    if (c3dPrim === 'cube') {
      volMm3 = p1 * p2 * p3;
      if (gearEl) gearEl.classList.add('hidden');
    } else if (c3dPrim === 'cyl') {
      volMm3 = Math.PI * (p1/2)**2 * p2;
      if (gearEl) gearEl.classList.add('hidden');
    } else if (c3dPrim === 'tube') {
      const rOut = p1/2, rIn = Math.min(rOut - 0.4, p2/2);
      volMm3 = Math.PI * Math.max(1, rOut*rOut - rIn*rIn) * p3;
      if (gearEl) gearEl.classList.add('hidden');
    } else if (c3dPrim === 'gear') {
      const m = p1, z1 = Math.max(6, Math.round(p2)), h = p3;
      const z2 = Math.max(6, Math.round(parseFloat($('c3dZ2')?.value) || 32));
      const dPitch = m * z1;
      const step = Math.PI * m;
      const centerDist = m * (z1 + z2) / 2;
      const ratio = z2 / z1;
      volMm3 = Math.PI * ((dPitch * 0.96) / 2)**2 * h * 0.88;
      if (gearEl) {
        gearEl.classList.remove('hidden');
        gearEl.textContent = `Делительный Ø: ${dPitch.toFixed(1)} мм · Шаг: ${step.toFixed(2)} мм · Межосевое (z₁=${z1}, z₂=${z2}): ${centerDist.toFixed(1)} мм · Передаточное: ${ratio.toFixed(2)}:1`;
      }
    }
    const effVol = volMm3 * 0.48; // typical walls + ~20% infill estimate
    const volCm3 = volMm3 / 1000;
    const massG = (effVol / 1000) * mat.density;
    const filLenM = (effVol / (Math.PI * 0.875 * 0.875)) / 1000;
    const mins = Math.max(3, Math.round((effVol / mat.flowMm3s) / 60));
    const cost = Math.round((massG / 1000) * mat.pricePerKg);
    if ($('c3dVol')) $('c3dVol').textContent = `${volCm3.toFixed(1)} см³`;
    if ($('c3dMass')) $('c3dMass').textContent = `${massG.toFixed(1)} г`;
    if ($('c3dLen')) $('c3dLen').textContent = `${filLenM.toFixed(2)} м`;
    if ($('c3dTime')) $('c3dTime').textContent = `${mins >= 60 ? Math.floor(mins/60)+'ч '+mins%60+'м' : mins+' мин'} · ~${cost} ₽`;
  }

  function renderC3D() {
    const cv = $('c3dCanvas');
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const w = Math.max(220, rect.width || 320), h = Math.max(180, rect.height || 220);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)) {
      cv.width = Math.round(w*dpr);
      cv.height = Math.round(h*dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    const { verts, faces } = buildMesh();
    let maxR = 1;
    for (let i = 0; i < verts.length; i++) {
      const v = verts[i];
      maxR = Math.max(maxR, Math.hypot(v[0], v[1], v[2]));
    }
    const scale = (Math.min(w, h) * 0.36 / maxR) * zoom;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    const proj = (v) => {
      const x1 = v[0]*cy - v[1]*sy;
      const y1 = v[0]*sy + v[1]*cy;
      const z1 = v[2];
      const y2 = y1*cp - z1*sp;
      const z2 = y1*sp + z1*cp;
      return [w/2 + x1*scale, h/2 - z2*scale, y2];
    };
    const pv = verts.map(proj);

    // Subtle XYZ axes
    const orig = proj([0,0,0]);
    const axLen = maxR * 1.15;
    [['X', [axLen,0,0], '#d9534f'], ['Y', [0,axLen,0], '#4caf50'], ['Z', [0,0,axLen], '#2b7de9']].forEach(([lbl, vec, col]) => {
      const p = proj(vec);
      ctx.beginPath(); ctx.moveTo(orig[0], orig[1]); ctx.lineTo(p[0], p[1]);
      ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = col; ctx.font = '10px sans-serif'; ctx.fillText(lbl, p[0]+3, p[1]+3);
    });

    const sorted = faces.map(f => {
      let avgZ = 0;
      for (let i = 0; i < f.length; i++) avgZ += pv[f[i]][2];
      avgZ /= f.length;
      return { f, avgZ };
    }).sort((a, b) => b.avgZ - a.avgZ);

    const fillBase = isDark ? [68, 76, 92] : [224, 230, 240];
    const strokeCol = isDark ? 'rgba(220,228,240,0.45)' : 'rgba(30,40,60,0.45)';
    sorted.forEach(({ f, avgZ }, idx) => {
      const shade = 0.8 + 0.25 * (idx / Math.max(1, sorted.length));
      ctx.beginPath();
      ctx.moveTo(pv[f[0]][0], pv[f[0]][1]);
      for (let i = 1; i < f.length; i++) ctx.lineTo(pv[f[i]][0], pv[f[i]][1]);
      ctx.closePath();
      ctx.fillStyle = `rgb(${Math.min(255,Math.round(fillBase[0]*shade))},${Math.min(255,Math.round(fillBase[1]*shade))},${Math.min(255,Math.round(fillBase[2]*shade))})`;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });
  }

  function stepOrbit() {
    if (!dragging) {
      vx *= 0.9; vy *= 0.9;
      yaw += vx; pitch = Math.max(-1.35, Math.min(1.35, pitch + vy));
      renderC3D();
      if (Math.abs(vx) > 0.001 || Math.abs(vy) > 0.001) {
        rafId = requestAnimationFrame(stepOrbit);
      } else {
        rafId = 0;
      }
    }
  }
  function syncPrimLabels() {
    const gEx = $('c3dGearExtra');
    if (c3dPrim === 'cube') {
      $('c3dL1').textContent = 'Ширина X (мм)'; $('c3dL2').textContent = 'Глубина Y (мм)'; $('c3dL3').textContent = 'Высота Z (мм)';
      $('c3dP1').value = 40; $('c3dP2').value = 40; $('c3dP3').value = 25;
      if (gEx) gEx.classList.add('hidden');
    } else if (c3dPrim === 'cyl') {
      $('c3dL1').textContent = 'Диаметр Ø (мм)'; $('c3dL2').textContent = 'Высота H (мм)'; $('c3dL3').textContent = 'Запас (мм)';
      $('c3dP1').value = 32; $('c3dP2').value = 45; $('c3dP3').value = 1;
      if (gEx) gEx.classList.add('hidden');
    } else if (c3dPrim === 'tube') {
      $('c3dL1').textContent = 'Внешний Ø (мм)'; $('c3dL2').textContent = 'Внутр. Ø (мм)'; $('c3dL3').textContent = 'Высота H (мм)';
      $('c3dP1').value = 42; $('c3dP2').value = 26; $('c3dP3').value = 40;
      if (gEx) gEx.classList.add('hidden');
    } else if (c3dPrim === 'gear') {
      $('c3dL1').textContent = 'Модуль m (мм)'; $('c3dL2').textContent = 'Зубьев z₁'; $('c3dL3').textContent = 'Толщина H (мм)';
      $('c3dP1').value = 2; $('c3dP2').value = 18; $('c3dP3').value = 8;
      if (gEx) gEx.classList.remove('hidden');
    }
    calc3dMetrics();
    renderC3D();
  }

  qsa('#c3dPrimSeg button').forEach(btn => btn.addEventListener('click', () => {
    qsa('#c3dPrimSeg button').forEach(x => x.classList.toggle('active', x === btn));
    c3dPrim = btn.dataset.prim;
    syncPrimLabels();
    playClick();
  }));
  ['c3dP1', 'c3dP2', 'c3dP3', 'c3dZ2', 'c3dMatSelect'].forEach(id => {
    if ($(id)) $(id).addEventListener('input', () => { calc3dMetrics(); renderC3D(); });
  });
  if ($('c3dZoom')) $('c3dZoom').addEventListener('input', () => { zoom = parseFloat($('c3dZoom').value) || 1.05; renderC3D(); });
  if ($('c3dReset')) $('c3dReset').addEventListener('click', () => { yaw = 0.65; pitch = 0.45; zoom = 1.05; if ($('c3dZoom')) $('c3dZoom').value = '1.05'; renderC3D(); });

  const cv = $('c3dCanvas');
  if (cv) {
    cv.addEventListener('pointerdown', e => {
      dragging = true; vx = 0; vy = 0; lastX = e.clientX; lastY = e.clientY;
      cv.setPointerCapture?.(e.pointerId);
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    });
    cv.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      vx = dx * 0.012; vy = dy * 0.012;
      yaw += vx; pitch = Math.max(-1.35, Math.min(1.35, pitch + vy));
      renderC3D();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(vx) > 0.001 || Math.abs(vy) > 0.001) rafId = requestAnimationFrame(stepOrbit);
    };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(1.9, zoom - e.deltaY * 0.0015));
      if ($('c3dZoom')) $('c3dZoom').value = zoom.toFixed(2);
      renderC3D();
    }, { passive: false });
  }
  calc3dMetrics();
  setTimeout(renderC3D, 80);
  // Expose for theme/tool refresh
  window._v23RefreshC3D = () => { calc3dMetrics(); renderC3D(); };

  // --- F. 7-entry SVG Sparklines & Streaks for Sleep & Walks ---
  function drawSparkSvg(svgEl, vals) {
    if (!svgEl || !vals.length) return;
    const w = 140, h = 36, pad = 4;
    const maxV = Math.max(...vals, 1), minV = Math.min(...vals, 0);
    const span = Math.max(0.1, maxV - minV);
    const pts = vals.map((v, i) => {
      const x = vals.length === 1 ? w / 2 : pad + (i / (vals.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - minV) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    svgEl.innerHTML =
      `<polyline fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.join(' ')}"/>` +
      pts.map(p => { const [cx, cy] = p.split(','); return `<circle cx="${cx}" cy="${cy}" r="2.3" fill="var(--accent)"/>`; }).join('');
  }
  function refreshSparklines() {
    // Sleep
    const sLogs = Array.isArray(state.sleepLogs) ? state.sleepLogs.slice(-7) : [];
    const sWrap = $('sleepSparkWrap');
    if (sWrap) {
      if (sLogs.length) {
        sWrap.classList.remove('hidden');
        const hrs = sLogs.map(x => Number(x.hours || x.durH || (x.durMin ? x.durMin / 60 : 0)) || 0);
        drawSparkSvg($('sleepSparkSvg'), hrs);
        if ($('sleepStreakLbl')) $('sleepStreakLbl').textContent = `Серия: ${state.sleepLogs.length} зап.`;
      } else sWrap.classList.add('hidden');
    }
    // Walks
    const wLogs = Array.isArray(state.walkLogs) ? state.walkLogs.slice(-7) : [];
    const wWrap = $('walkSparkWrap');
    if (wWrap) {
      if (wLogs.length) {
        wWrap.classList.remove('hidden');
        const km = wLogs.map(x => Number(x.km || x.val || 0) || 0);
        drawSparkSvg($('walkSparkSvg'), km);
        if ($('walkStreakLbl')) $('walkStreakLbl').textContent = `Серия: ${state.walkLogs.length} зап.`;
      } else wWrap.classList.add('hidden');
    }
  }
  window._v23Spark = refreshSparklines; refreshSparklines();
  // Re-draw when switching into tools
  document.addEventListener('click', e => {
    if (e.target.closest('[data-tool="calc3d"]')) setTimeout(() => { calc3dMetrics(); renderC3D(); }, 30);
    if (e.target.closest('[data-tool="sleep"], [data-tool="walk"]')) setTimeout(refreshSparklines, 30);
    if (e.target.closest('[data-nav="tools"]')) setTimeout(() => { refreshToolsBackupLbl(); refreshSparklines(); renderC3D(); }, 40);
  });
})();

// === Personal Hub v23 Enhanced Tools Wiring ===
(function initV23Tools() {
  // 1. Truth table presets, СДНФ/СКНФ & Copy
  function computeTtExtras() {
    const tbl = document.querySelector('#ttOut table');
    const box = $('ttStatsBox');
    if (!tbl || !box) { if (box) box.classList.add('hidden'); return; }
    const rows = [...tbl.querySelectorAll('tbody tr')];
    if (!rows.length) { box.classList.add('hidden'); return; }
    const headers = [...tbl.querySelectorAll('thead th')].map(th => th.textContent.trim());
    const varNames = headers.slice(0, -1).filter(h => /^[A-C]$/.test(h));
    let ones = 0, zeros = 0;
    const minterms = [], maxterms = [];
    rows.forEach(tr => {
      const cells = [...tr.querySelectorAll('td')].map(td => td.textContent.trim());
      const out = cells[cells.length - 1];
      const vals = cells.slice(0, varNames.length);
      if (out === '1') {
        ones++;
        minterms.push('(' + vals.map((v, i) => v === '1' ? varNames[i] : '¬' + varNames[i]).join('∧') + ')');
      } else {
        zeros++;
        maxterms.push('(' + vals.map((v, i) => v === '0' ? varNames[i] : '¬' + varNames[i]).join('∨') + ')');
      }
    });
    const sdnf = minterms.length ? (minterms.length <= 4 ? minterms.join(' ∨ ') : `${minterms.length} минтерма(ов)`) : '— (противоречие)';
    const sknf = maxterms.length ? (maxterms.length <= 4 ? maxterms.join(' ∧ ') : `${maxterms.length} макстерма(ов)`) : '— (тавтология)';
    box.classList.remove('hidden');
    box.textContent = `Истинно (1): ${ones} · Ложно (0): ${zeros}\nСДНФ: ${sdnf}\nСКНФ: ${sknf}`;
  }
  qsa('#ttPresets [data-tt]').forEach(btn => btn.addEventListener('click', () => {
    const inp = $('ttExpr');
    if (!inp) return;
    inp.value = btn.dataset.tt;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const genBtn = $('ttBuildBtn') || document.querySelector('#tool-truth button.btn-accent');
    if (genBtn) genBtn.click();
    setTimeout(computeTtExtras, 40);
    playClick();
  }));
  if ($('ttCopyBtn')) {
    $('ttCopyBtn').addEventListener('click', () => {
      const tbl = document.querySelector('#ttOut table');
      if (!tbl) { toast('Сначала построй таблицу'); return; }
      const lines = [...tbl.querySelectorAll('tr')].map(tr =>
        [...tr.querySelectorAll('th,td')].map(c => c.textContent.trim()).join('\t')
      );
      const txt = lines.join('\n') + ($('ttStatsBox') && !$('ttStatsBox').classList.contains('hidden') ? '\n' + $('ttStatsBox').textContent : '');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast('Таблица скопирована')).catch(() => fallbackCopy(txt));
      } else fallbackCopy(txt);
    });
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#tool-truth')) setTimeout(computeTtExtras, 50);
  });

  // 2. Notes Checklist toggle mode with live X/Y progress
  let noteCheckOn = false;
  let noteCheckedMap = {};
  function renderNoteChecklist() {
    const view = $('noteChecklistView');
    const area = $('noteText');
    if (!view || !area) return;
    const lines = area.value.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) {
      view.innerHTML = '<div class="small muted">Нет строк для чек-листа — напиши пункты в черновике.</div>';
      return;
    }
    let done = 0;
    const htmlRows = lines.map((line, i) => {
      const chk = !!noteCheckedMap[line];
      if (chk) done++;
      return `<label class="row" style="gap:8px;padding:4px 0;cursor:pointer;font-size:14px"><input type="checkbox" data-nchk="${i}" ${chk ? 'checked' : ''}><span style="${chk ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(line)}</span></label>`;
    }).join('');
    view.innerHTML = `<div class="small mono muted" style="margin-bottom:6px">Прогресс: ${done}/${lines.length}</div>` + htmlRows;
    view.querySelectorAll('[data-nchk]').forEach(cb => cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.nchk);
      noteCheckedMap[lines[idx]] = cb.checked;
      renderNoteChecklist();
    }));
  }
  if ($('btnNoteChecklist')) {
    $('btnNoteChecklist').addEventListener('click', () => {
      noteCheckOn = !noteCheckOn;
      $('btnNoteChecklist').classList.toggle('btn-accent', noteCheckOn);
      if ($('noteText')) $('noteText').classList.toggle('hidden', noteCheckOn);
      if ($('noteChecklistView')) $('noteChecklistView').classList.toggle('hidden', !noteCheckOn);
      if (noteCheckOn) renderNoteChecklist();
      playClick();
    });
  }

  // 3. Sleep & Walk quick presets
  function addQuickSleep(hours) {
    if (!Array.isArray(state.sleepLogs)) state.sleepLogs = [];
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const dateKey = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
    state.sleepLogs.push({ id: 'sl_' + Date.now(), date: dateKey, durMin: Math.round(hours * 60), hours });
    saveState();
    toast(`Записан сон: ${hours} ч`);
    if (typeof renderSleep === 'function') renderSleep(); if (typeof window._v23Spark === 'function') window._v23Spark();
    playClick();
  }
  if ($('btnSleepPreset8')) $('btnSleepPreset8').addEventListener('click', () => addQuickSleep(8));
  if ($('btnSleepPreset75')) $('btnSleepPreset75').addEventListener('click', () => addQuickSleep(7.5));

  function addQuickWalk(km) {
    if (!Array.isArray(state.walkLogs)) state.walkLogs = [];
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const dateKey = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
    state.walkLogs.push({ id: 'wk_' + Date.now(), date: dateKey, km });
    saveState();
    toast(`Записана прогулка: ${km} км`);
    if (typeof renderWalk === 'function') renderWalk(); if (typeof window._v23Spark === 'function') window._v23Spark();
    playClick();
  }
  if ($('btnWalkPreset5')) $('btnWalkPreset5').addEventListener('click', () => addQuickWalk(5));
  if ($('btnWalkPreset2')) $('btnWalkPreset2').addEventListener('click', () => addQuickWalk(2));

  // 4. Download time calculator inside #tool-conv
  function calcDlTime() {
    const mb = Math.max(0.1, parseFloat($('dlSizeMb')?.value) || 0);
    const mbps = Math.max(0.1, parseFloat($('dlSpeedMbps')?.value) || 1);
    const mbPerSec = mbps / 8;
    const sec = Math.round(mb / mbPerSec);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const parts = [];
    if (h) parts.push(`${h} ч`);
    if (m || h) parts.push(`${m} мин`);
    parts.push(`${s} с`);
    if ($('dlTimeOut')) $('dlTimeOut').textContent = `≈ ${parts.join(' ')} (${mbPerSec.toFixed(1)} МБ/с)`;
  }
  ['dlSizeMb', 'dlSpeedMbps'].forEach(id => { if ($(id)) $(id).addEventListener('input', calcDlTime); });
  calcDlTime();

  // 5. Enrich backup label with compact data summary
  function refreshDataSummaryPill() {
    const el = $('toolsBackupLbl');
    if (!el) return;
    const cWiki = Array.isArray(state.wikiCustom) ? state.wikiCustom.length : 0;
    const cFav = Array.isArray(state.wikiFavs) ? state.wikiFavs.length : 0;
    const cSleep = Array.isArray(state.sleepLogs) ? state.sleepLogs.length : 0;
    const cWalk = Array.isArray(state.walkLogs) ? state.walkLogs.length : 0;
    const bak = state.lastBackupAt ? (() => {
      const d = new Date(state.lastBackupAt);
      const pad = n => String(n).padStart(2, '0');
      return `${pad(d.getDate())}.${pad(d.getMonth()+1)}`;
    })() : 'нет';
    el.textContent = `Бэкап: ${bak} · Свои статьи: ${cWiki} · Избр.: ${cFav} · Сон: ${cSleep} · Прогулки: ${cWalk}`;
  }
  refreshDataSummaryPill();
  document.addEventListener('click', e => {
    if (e.target.closest('[data-nav="tools"], #btnSleepPreset8, #btnSleepPreset75, #btnWalkPreset5, #btnWalkPreset2')) {
      setTimeout(refreshDataSummaryPill, 60);
    }
  });
})();


/* === personal-hub-v4.5 init === */
(function initV24() {
  // 1. Copy text helper (HTTPS + file:// fallback)
  function copyPlainText(text, okMsg) {
    const done = () => toast(okMsg || 'Скопировано для Telegram');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); cb(); } catch (_) { toast('Не удалось скопировать'); }
    document.body.removeChild(ta);
  }

  // 2. Landscape keyboard adaptation (focusin / focusout)
  document.addEventListener('focusin', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      const tp = (e.target.type || '').toLowerCase();
      if (!['range','checkbox','radio','file','button'].includes(tp)) {
        document.body.classList.add('kbd-open');
      }
    }
  });
  document.addEventListener('focusout', () => {
    setTimeout(() => {
      const a = document.activeElement;
      if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) document.body.classList.remove('kbd-open');
    }, 120);
  });

  // 3. Quiet >7-day backup reminder & #view-more quick buttons
  function refreshV24Backup() {
    const warn = $('toolsBackupWarn'), warnTxt = $('toolsBackupWarnText'), moreLbl = $('moreBackupStatus');
    const ts = state.lastBackupAt;
    let days = Infinity, dateStr = 'ещё не делался';
    if (ts && typeof ts === 'number') {
      days = Math.floor((Date.now() - ts) / 86400000);
      const d = new Date(ts);
      dateStr = `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()} (${days} дн. назад)`;
    }
    if (moreLbl) moreLbl.textContent = `Последний бэкап: ${dateStr}`;
    if (warn && warnTxt) {
      if (days > 7) {
        warnTxt.textContent = ts ? `С последнего бэкапа прошло ${days} дн. — сохрани копию JSON` : 'Бэкап ещё не сохранялся — лучше сделать копию JSON';
        warn.classList.remove('hidden');
      } else warn.classList.add('hidden');
    }
  }
  window._v24RefreshBackup = refreshV24Backup;
  refreshV24Backup();
  const goToBackup = () => {
    setView('ref');
    setTimeout(() => { if ($('btnExportJson')) $('btnExportJson').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
  };
  if ($('toolsBackupWarnBtn')) $('toolsBackupWarnBtn').addEventListener('click', goToBackup);
  if ($('moreBackupBtn')) $('moreBackupBtn').addEventListener('click', goToBackup);
  if ($('moreThemeBtn')) $('moreThemeBtn').addEventListener('click', () => {
    if ($('themeToggle')) $('themeToggle').click();
    else { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); }
  });
  if ($('moreCompactBtn')) $('moreCompactBtn').addEventListener('click', () => {
    if ($('btnCompactToggle')) $('btnCompactToggle').click();
    else { state.compactHome = !state.compactHome; saveState(); document.body.classList.toggle('compact-home', !!state.compactHome); toast(state.compactHome ? 'Компактный вид включён' : 'Обычный вид включён'); }
  });

  // 4. Clean Telegram export button in #wikiModal
  if ($('wikiModalCopyTg')) {
    $('wikiModalCopyTg').addEventListener('click', () => {
      const title = ($('wikiModalTitle') ? $('wikiModalTitle').textContent : '').trim();
      const sum = ($('wikiModalSummary') ? $('wikiModalSummary').innerText : '').trim();
      const body = ($('wikiModalBody') ? $('wikiModalBody').innerText : '').trim();
      const ex = ($('wikiModalEx') ? $('wikiModalEx').innerText : '').trim();
      const parts = [title];
      if (sum) parts.push('', sum);
      if (body && body !== sum) parts.push('', body);
      if (ex) parts.push('', 'Пример / ловушка:', ex);
      copyPlainText(parts.join('\n'), 'Статья скопирована для Telegram');
    });
  }

  // 5. Two-way quiz direction toggle inside #wikiQuizModal
  window._v24QuizDir = 't2s';
  qsa('#quizDirSeg button').forEach(btn => {
    btn.addEventListener('click', () => {
      const newDir = btn.dataset.qdir || 't2s';
      if (newDir === window._v24QuizDir) return;
      qsa('#quizDirSeg button').forEach(b => b.classList.toggle('active', b === btn));
      window._v24QuizDir = newDir;
      const front = $('quizFront'), back = $('quizBack');
      const mTitle = $('quizTitle'), mSum = $('quizSummary');
      if (mTitle && mSum) {
        const curT = mTitle.textContent.trim();
        const curS = mSum.textContent.trim();
        mTitle.textContent = curS.split(' — ')[0] || curS;
        mSum.textContent = curT;
      }
      if (front && back) { front.classList.remove('hidden'); back.classList.add('hidden'); }
      playClick();
    });
  });

  // 6. Global quick search on Home (Wiki + Custom + Notes + Utilities tools)
  const gInput = $('globalSearchInput'), gClear = $('globalSearchClear'), gRes = $('globalSearchResults');
  const G_TOOLS = [
    { id: 'calc3d', t: '3D-расчёт детали (CAD)', k: '3d cad шестерня печать bambu' },
    { id: 'truth', t: 'Таблицы истинности', k: 'логика огэ сднф скнф истина' },
    { id: 'base', t: 'Конвертер систем счисления', k: 'dec bin hex oct двоичная шестнадцатеричная' },
    { id: 'conv', t: 'Конвертер единиц и загрузки', k: 'мб мбит скорость перевод время' },
    { id: 'note', t: 'Заметки и чек-лист', k: 'заметка список дела черновик' },
    { id: 'sleep', t: 'Трекер сна', k: 'сон график часы' },
    { id: 'walk', t: 'Трекер прогулок', k: 'прогулка км шаги график' },
    { id: 'pomo', t: 'Таймер Помодоро', k: 'помодоро таймер учёба' },
    { id: 'sw', t: 'Секундомер', k: 'секундомер время' },
    { id: 'cal', t: 'Календарь и расписание', k: 'расписание уроки календарь' },
    { id: 'grades', t: 'Калькулятор оценок', k: 'оценки средний балл' },
    { id: 'quad', t: 'Квадратные уравнения', k: 'дискриминант корни алгебра' },
    { id: 'pct', t: 'Проценты', k: 'процент скидка' },
  ];
  function runGlobalSearch() {
    if (!gInput || !gRes) return;
    const q = gInput.value.trim().toLowerCase().replace(/ё/g, 'е');
    if (gClear) gClear.classList.toggle('hidden', !q);
    if (!q) { gRes.classList.add('hidden'); gRes.innerHTML = ''; return; }
    const hits = [];
    for (const tl of G_TOOLS) {
      if ((tl.t + ' ' + tl.k).toLowerCase().includes(q)) {
        hits.push({ kind: 'Утилита', title: tl.t, act: () => { setTool(tl.id); setView('tools'); } });
      }
    }
    const note = (state.noteText || '').trim();
    if (note && note.toLowerCase().replace(/ё/g, 'е').includes(q)) {
      const line = note.split(/\n/).find(l => l.toLowerCase().replace(/ё/g, 'е').includes(q)) || note.slice(0, 48);
      hits.push({ kind: 'Заметка', title: line.slice(0, 56), act: () => { setTool('note'); setView('tools'); } });
    }
    const allWiki = (Array.isArray(state.wikiCustom) ? state.wikiCustom : []).concat(typeof WIKI_DB !== 'undefined' ? WIKI_DB : []);
    let wCount = 0;
    for (const a of allWiki) {
      const hay = (a._searchText || ((a.t || '') + ' ' + (a.k || '') + ' ' + (a.sum || ''))).toLowerCase().replace(/ё/g, 'е');
      if (hay.includes(q)) {
        hits.push({
          kind: 'Вики',
          title: a.t,
          act: () => {
            setView('wiki');
            if ($('wikiSearch')) { $('wikiSearch').value = a.t; $('wikiSearch').dispatchEvent(new Event('input')); }
            setTimeout(() => { if (typeof openWikiModal === 'function') openWikiModal(a.id); }, 40);
          }
        });
        if (++wCount >= 10) break;
      }
    }
    if (!hits.length) {
      gRes.innerHTML = `<div class="gsearch-item"><span class="muted">Ничего не найдено по «${esc(q)}»</span></div>`;
    } else {
      gRes.innerHTML = hits.slice(0, 14).map((h, idx) =>
        `<button type="button" class="gsearch-item" data-gs="${idx}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(h.title)}</span><span class="gsearch-kind">${esc(h.kind)}</span></button>`
      ).join('');
      qsa('#globalSearchResults [data-gs]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = hits[Number(btn.dataset.gs)];
          gRes.classList.add('hidden');
          if (item && item.act) item.act();
        });
      });
    }
    gRes.classList.remove('hidden');
  }
  if (gInput) {
    let gsTimer = 0;
    gInput.addEventListener('input', () => { clearTimeout(gsTimer); gsTimer = setTimeout(runGlobalSearch, 90); });
    gInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const first = gRes && gRes.querySelector('[data-gs]'); if (first) first.click(); }
      else if (e.key === 'Escape') { gRes.classList.add('hidden'); gInput.blur(); }
    });
  }
  if (gClear) gClear.addEventListener('click', () => { gInput.value = ''; runGlobalSearch(); gInput.focus(); });
  document.addEventListener('click', e => {
    if (gRes && !e.target.closest('#globalSearchWrap')) gRes.classList.add('hidden');
  });

  // 7. Upgraded 3D CAD inside #view-3d (Retina DPR <= 2, directional light, base grid/shadow, Solid/Wireframe)
  let v3dMode = 'cad';
  let cadPrim = 'cube', cadShade = 'solid', cadYaw = 0.65, cadPitch = 0.48, cadZoom = 1.05;
  let cadVx = 0, cadVy = 0, cadDrag = false, cadLastX = 0, cadLastY = 0, cadRaf = 0;

  function norm3(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
  function buildCadMesh() {
    const p1 = Math.max(2, Number($('v24CadP1')?.value) || 40);
    const p2 = Math.max(2, Number($('v24CadP2')?.value) || 40);
    const p3 = Math.max(2, Number($('v24CadP3')?.value) || 25);
    const verts = [], faces = [];
    if (cadPrim === 'cube') {
      const hx = p1/2, hy = p2/2, hz = p3/2;
      verts.push([-hx,-hy,-hz],[hx,-hy,-hz],[hx,hy,-hz],[-hx,hy,-hz],[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]);
      faces.push([0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]);
    } else if (cadPrim === 'cyl') {
      const r = p1/2, hz = p3/2, seg = 24;
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*r, Math.sin(a)*r, -hz]); }
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*r, Math.sin(a)*r, hz]); }
      const bFace = [], tFace = [];
      for (let i = 0; i < seg; i++) { const j = (i+1)%seg; faces.push([i,j,seg+j,seg+i]); bFace.unshift(i); tFace.push(seg+i); }
      faces.push(bFace, tFace);
    } else if (cadPrim === 'tube') {
      const ro = Math.max(3, p1/2), ri = Math.min(ro-0.8, Math.max(1, p2/2)), hz = p3/2, seg = 24;
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*ro, Math.sin(a)*ro, -hz]); }
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*ro, Math.sin(a)*ro, hz]); }
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*ri, Math.sin(a)*ri, -hz]); }
      for (let i = 0; i < seg; i++) { const a = i/seg*Math.PI*2; verts.push([Math.cos(a)*ri, Math.sin(a)*ri, hz]); }
      for (let i = 0; i < seg; i++) {
        const j = (i+1)%seg;
        faces.push([i,j,seg+j,seg+i],[2*seg+j,2*seg+i,3*seg+i,3*seg+j],[seg+i,seg+j,3*seg+j,3*seg+i],[2*seg+i,2*seg+j,j,i]);
      }
    } else {
      const m = Math.max(0.5, Math.min(10, p1)), z = Math.max(6, Math.min(48, Math.round(p2))), hz = p3/2;
      const rp = m*z/2, ro = rp + m*0.9, ri = Math.max(1.5, rp - m*1.1), steps = z*2;
      for (let i = 0; i < steps; i++) { const a = i/steps*Math.PI*2, r = i%2===0?ro:ri; verts.push([Math.cos(a)*r, Math.sin(a)*r, -hz]); }
      for (let i = 0; i < steps; i++) { const a = i/steps*Math.PI*2, r = i%2===0?ro:ri; verts.push([Math.cos(a)*r, Math.sin(a)*r, hz]); }
      const bFace = [], tFace = [];
      for (let i = 0; i < steps; i++) { const j = (i+1)%steps; faces.push([i,j,steps+j,steps+i]); bFace.unshift(i); tFace.push(steps+i); }
      faces.push(bFace, tFace);
    }
    return { verts, faces };
  }
  function updateCadStats() {
    const el = $('v24CadStats'); if (!el) return;
    const p1 = Math.max(1, Number($('v24CadP1')?.value) || 40);
    const p2 = Math.max(1, Number($('v24CadP2')?.value) || 40);
    const p3 = Math.max(1, Number($('v24CadP3')?.value) || 25);
    const densMap = { pla: 1.24, petg: 1.27, tpu: 1.21, abs: 1.04 };
    const mat = $('v24CadMat')?.value || 'pla';
    const dens = densMap[mat] || 1.24;
    let volMm3 = 0, extra = '';
    if (cadPrim === 'cube') volMm3 = p1*p2*p3;
    else if (cadPrim === 'cyl') volMm3 = Math.PI*(p1/2)**2*p3;
    else if (cadPrim === 'tube') volMm3 = Math.PI*Math.max(0.5,(p1/2)**2-(p2/2)**2)*p3;
    else {
      const z2 = Math.max(6, Math.round(Number($('v24CadZ2')?.value) || 32));
      const d1 = p1*p2, d2 = p1*z2, aDist = (d1+d2)/2;
      volMm3 = Math.PI*(d1/2)**2*p3;
      extra = `Делительный Ø: ${d1.toFixed(1)} мм · Шаг: ${(Math.PI*p1).toFixed(2)} мм · Межосевое: ${aDist.toFixed(1)} мм · i=${(z2/Math.max(1,p2)).toFixed(2)}<br>`;
    }
    const grams = (volMm3/1000)*dens*0.45;
    const mins = Math.max(5, Math.round(grams*2.2));
    el.innerHTML = `${extra}Оценка печати (${mat.toUpperCase()}): ~${grams.toFixed(1)} г · ~${mins>=60?Math.floor(mins/60)+'ч '+mins%60+'м':mins+' мин'}`;
  }
  function renderV24Cad() {
    const cv = $('v24CadCanvas'); if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const w = Math.max(220, rect.width || 320), h = Math.max(160, rect.height || 240);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)) { cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);
    const { verts, faces } = buildCadMesh();
    let maxR = 1, minZ = Infinity;
    for (const v of verts) { maxR = Math.max(maxR, Math.hypot(v[0], v[1], v[2])); minZ = Math.min(minZ, v[2]); }
    const scale = (Math.min(w, h)*0.35/maxR)*cadZoom;
    const cy = Math.cos(cadYaw), sy = Math.sin(cadYaw), cp = Math.cos(cadPitch), sp = Math.sin(cadPitch);
    const proj = v => {
      const x1 = v[0]*cy - v[1]*sy, y1 = v[0]*sy + v[1]*cy, z1 = v[2];
      return [w/2 + x1*scale, h/2 - (y1*sp + z1*cp)*scale, y1*cp - z1*sp];
    };
    const gridR = maxR*1.15;
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)'; ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      const t = i/3*gridR;
      const a = proj([t,-gridR,minZ]), b = proj([t,gridR,minZ]), c = proj([-gridR,t,minZ]), d = proj([gridR,t,minZ]);
      ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c[0],c[1]); ctx.lineTo(d[0],d[1]); ctx.stroke();
    }
    const sh = proj([0,0,minZ]);
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.10)';
    ctx.beginPath(); ctx.ellipse(sh[0], sh[1], Math.min(w*0.28, scale*maxR*0.62), Math.max(8, scale*maxR*0.18), 0, 0, Math.PI*2); ctx.fill();
    const light = norm3([0.55,-0.45,0.72]);
    const pv = verts.map(proj);
    const rv = verts.map(v => { const x1 = v[0]*cy-v[1]*sy, y1 = v[0]*sy+v[1]*cy, z1 = v[2]; return [x1, y1*cp-z1*sp, y1*sp+z1*cp]; });
    const sorted = faces.map(f => {
      const a = rv[f[0]], b = rv[f[1]], c = rv[f[2]];
      const u = [b[0]-a[0],b[1]-a[1],b[2]-a[2]], v = [c[0]-a[0],c[1]-a[1],c[2]-a[2]];
      const n = norm3([u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]);
      return { f, avgY: f.reduce((s,i)=>s+pv[i][2],0)/f.length, shade: 0.34 + 0.62*Math.max(0, Math.abs(n[0]*light[0]+n[1]*light[1]+n[2]*light[2])) };
    }).sort((A,B)=>B.avgY-A.avgY);
    const edgeColor = isDark ? 'rgba(180,210,255,0.65)' : 'rgba(20,40,70,0.55)';
    for (const item of sorted) {
      const f = item.f;
      ctx.beginPath(); ctx.moveTo(pv[f[0]][0], pv[f[0]][1]);
      for (let i = 1; i < f.length; i++) ctx.lineTo(pv[f[i]][0], pv[f[i]][1]);
      ctx.closePath();
      if (cadShade === 'solid') {
        const s = item.shade;
        ctx.fillStyle = `rgb(${Math.round((isDark?60:52)+s*65)},${Math.round((isDark?110:118)+s*75)},${Math.round((isDark?185:195)+s*55)})`;
        ctx.fill();
      }
      ctx.strokeStyle = edgeColor; ctx.lineWidth = cadShade === 'wire' ? 1.1 : 0.7; ctx.stroke();
    }
    updateCadStats();
  }
  function kickCadInertia() {
    if (cadRaf) return;
    const step = () => {
      if (cadDrag) { cadRaf = 0; return; }
      cadYaw += cadVx; cadPitch = Math.max(-1.4, Math.min(1.4, cadPitch + cadVy));
      cadVx *= 0.9; cadVy *= 0.9; renderV24Cad();
      if (Math.abs(cadVx) > 0.0006 || Math.abs(cadVy) > 0.0006) cadRaf = requestAnimationFrame(step); else cadRaf = 0;
    };
    cadRaf = requestAnimationFrame(step);
  }
  const cadCv = $('v24CadCanvas');
  if (cadCv) {
    cadCv.addEventListener('pointerdown', e => { cadDrag = true; cadLastX = e.clientX; cadLastY = e.clientY; cadVx = 0; cadVy = 0; cadCv.setPointerCapture(e.pointerId); });
    cadCv.addEventListener('pointermove', e => {
      if (!cadDrag) return;
      const dx = e.clientX - cadLastX, dy = e.clientY - cadLastY; cadLastX = e.clientX; cadLastY = e.clientY;
      cadVx = dx*0.011; cadVy = dy*0.011; cadYaw += cadVx; cadPitch = Math.max(-1.4, Math.min(1.4, cadPitch + cadVy));
      renderV24Cad();
    });
    cadCv.addEventListener('pointerup', () => { cadDrag = false; kickCadInertia(); });
    cadCv.addEventListener('pointercancel', () => { cadDrag = false; });
    cadCv.addEventListener('wheel', e => { e.preventDefault(); cadZoom = Math.max(0.55, Math.min(2.0, cadZoom - e.deltaY*0.0012)); if ($('v24CadZoom')) $('v24CadZoom').value = cadZoom.toFixed(2); renderV24Cad(); }, { passive: false });
  }
  qsa('#v24CadPrimSeg button').forEach(btn => btn.addEventListener('click', () => {
    qsa('#v24CadPrimSeg button').forEach(b => b.classList.toggle('active', b === btn));
    cadPrim = btn.dataset.prim;
    if ($('v24CadGearExtra')) $('v24CadGearExtra').classList.toggle('hidden', cadPrim !== 'gear');
    if (cadPrim === 'cube') { $('v24CadL1').textContent = 'Ширина X (мм)'; $('v24CadL2').textContent = 'Глубина Y (мм)'; $('v24CadL3').textContent = 'Высота Z (мм)'; $('v24CadP1').value = 40; $('v24CadP2').value = 40; $('v24CadP3').value = 25; }
    else if (cadPrim === 'cyl') { $('v24CadL1').textContent = 'Диаметр Ø (мм)'; $('v24CadL2').textContent = 'Резерв'; $('v24CadL3').textContent = 'Высота Z (мм)'; $('v24CadP1').value = 44; $('v24CadP3').value = 26; }
    else if (cadPrim === 'tube') { $('v24CadL1').textContent = 'Внешн. Ø (мм)'; $('v24CadL2').textContent = 'Внутр. Ø (мм)'; $('v24CadL3').textContent = 'Длина Z (мм)'; $('v24CadP1').value = 44; $('v24CadP2').value = 28; $('v24CadP3').value = 30; }
    else { $('v24CadL1').textContent = 'Модуль m (мм)'; $('v24CadL2').textContent = 'Зубьев z₁'; $('v24CadL3').textContent = 'Толщина (мм)'; $('v24CadP1').value = 2; $('v24CadP2').value = 18; $('v24CadP3').value = 10; }
    renderV24Cad();
  }));
  qsa('#v24CadShadingSeg button').forEach(btn => btn.addEventListener('click', () => {
    qsa('#v24CadShadingSeg button').forEach(b => b.classList.toggle('active', b === btn));
    cadShade = btn.dataset.shade; renderV24Cad();
  }));
  ['v24CadP1','v24CadP2','v24CadP3','v24CadZ2','v24CadMat'].forEach(id => { if ($(id)) $(id).addEventListener('input', renderV24Cad); });
  if ($('v24CadZoom')) $('v24CadZoom').addEventListener('input', e => { cadZoom = Number(e.target.value) || 1.05; renderV24Cad(); });
  if ($('v24CadReset')) $('v24CadReset').addEventListener('click', () => { cadYaw = 0.65; cadPitch = 0.48; cadZoom = 1.05; cadVx = 0; cadVy = 0; if ($('v24CadZoom')) $('v24CadZoom').value = 1.05; renderV24Cad(); });
  window._v29RenderCad = renderV24Cad;


})();

/* === v5.0: games, leisure-db & leisure logic moved to lazy modules/ & data/ === */
/* === v33: КОМПАКТНОЕ ЯДРО ОФЛАЙН-СЛОВАРЯ RU / EN / FR === */
/* Формат: [категория, ru, en, fr] */
const V33_DICT_RAW = [];
let _dictCorePromise = null;
function loadDictCore() {
  if (_dictCorePromise) return _dictCorePromise;
  if (typeof fetch !== 'function') return Promise.resolve(V33_DICT_RAW);
  _dictCorePromise = fetch('./dict-core.json')
    .then(r => (r && r.ok) ? r.json() : null)
    .then(arr => {
      if (Array.isArray(arr) && arr.length && !V33_DICT_RAW.length) {
        V33_DICT_RAW.push(...arr);
        document.dispatchEvent(new CustomEvent('ph:dict-core-ready'));
      }
      return V33_DICT_RAW;
    })
    .catch(() => V33_DICT_RAW);
  return _dictCorePromise;
}


/* === v33: МОДУЛИ КАРТА МИРА, ПЕРЕВОДЧИК, ПАРОЛИ, QR-КОДЫ (внутри основного IIFE) === */
(function initV33Modules() {
  function dprCanvas(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const rw = Math.max(10, Math.round(w));
    const rh = Math.max(10, Math.round(h));
    if (canvas.width !== Math.round(rw * dpr) || canvas.height !== Math.round(rh * dpr)) {
      canvas.width = Math.round(rw * dpr);
      canvas.height = Math.round(rh * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rw, h: rh };
  }

  // === 1. КАРТА МИРА (#worldmap) ===
  const WM_CITIES = [
    ['Смоленск', 54.78, 32.04], ['Москва', 55.75, 37.62], ['Санкт-Петербург', 59.93, 30.33],
    ['Минск', 53.90, 27.56], ['Киев', 50.45, 30.52], ['Казань', 55.80, 49.12],
    ['Екатеринбург', 56.84, 60.60], ['Новосибирск', 55.03, 82.92], ['Владивосток', 43.12, 131.89],
    ['Сочи', 43.59, 39.72], ['Калининград', 54.71, 20.51], ['Лондон', 51.51, -0.13],
    ['Париж', 48.86, 2.35], ['Берлин', 52.52, 13.40], ['Рим', 41.90, 12.50],
    ['Мадрид', 40.42, -3.70], ['Стокгольм', 59.33, 18.07], ['Стамбул', 41.01, 28.98],
    ['Каир', 30.04, 31.24], ['Кейптаун', -33.92, 18.42], ['Найроби', -1.29, 36.82],
    ['Дубай', 25.20, 55.27], ['Мумбаи', 19.08, 72.88], ['Дели', 28.61, 77.21],
    ['Бангкок', 13.76, 100.50], ['Сингапур', 1.35, 103.82], ['Пекин', 39.90, 116.41],
    ['Шанхай', 31.23, 121.47], ['Сеул', 37.57, 126.98], ['Токио', 35.68, 139.65],
    ['Сидней', -33.87, 151.21], ['Нью-Йорк', 40.71, -74.01], ['Чикаго', 41.88, -87.63],
    ['Лос-Анджелес', 34.05, -118.24], ['Торонто', 43.65, -79.38], ['Мехико', 19.43, -99.13],
    ['Рио-де-Жанейро', -22.91, -43.17], ['Буэнос-Айрес', -34.60, -58.38]
  ];
  // Упрощённые векторные контуры материков [lon, lat]
  const WM_LAND = [
    [[-168,66],[-162,55],[-140,60],[-125,49],[-122,36],[-117,32],[-106,22],[-97,26],[-83,25],[-81,31],[-74,40],[-67,45],[-60,46],[-66,58],[-80,63],[-95,69],[-130,70],[-156,71],[-168,66]],
    [[-82,9],[-78,10],[-62,10],[-50,0],[-35,-6],[-38,-16],[-44,-23],[-54,-35],[-65,-46],[-69,-55],[-74,-52],[-72,-35],[-70,-18],[-81,-5],[-78,2],[-82,9]],
    [[-10,36],[-9,43],[-2,43],[2,51],[8,54],[5,60],[12,66],[25,71],[32,68],[42,67],[60,70],[60,55],[42,46],[30,46],[26,40],[18,40],[14,45],[9,44],[2,41],[-5,36],[-10,36]],
    [[-17,15],[-12,28],[-6,36],[10,37],[16,32],[25,31],[32,31],[42,12],[51,12],[44,2],[40,-10],[35,-24],[27,-34],[18,-35],[15,-22],[12,-6],[9,4],[0,5],[-8,5],[-17,15]],
    [[26,40],[36,36],[48,30],[58,22],[52,14],[43,12],[36,28],[40,36],[52,40],[60,55],[60,70],[80,73],[110,73],[140,70],[170,66],[160,55],[140,54],[130,42],[120,38],[122,30],[114,22],[104,10],[100,14],[90,22],[77,8],[68,24],[60,25],[48,30],[40,42],[26,40]],
    [[114,-22],[122,-18],[132,-12],[142,-11],[150,-22],[153,-28],[149,-37],[138,-35],[128,-32],[115,-34],[114,-22]],
    [[-52,60],[-42,64],[-22,72],[-18,80],[-45,82],[-65,78],[-58,68],[-52,60]],
    [[130,31],[136,34],[141,38],[145,44],[140,42],[136,37],[131,34],[130,31]],
    [[-6,50],[0,50],[2,52],[-2,58],[-6,57],[-5,53],[-6,50]]
  ];

  let wmLat = 54.78, wmLon = 32.04, wmZoom = 2.6;
  let wmLayer = 'satellite';
  let wmTileCache = new Map();
  let wmTileFailed = false;
  let wmActive = false;

  function lonToX(lon, z) { return ((lon + 180) / 360) * 256 * Math.pow(2, z); }
  function latToY(lat, z) {
    const rad = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * 256 * Math.pow(2, z);
  }
  function xToLon(x, z) { return (x / (256 * Math.pow(2, z))) * 360 - 180; }
  function yToLat(y, z) {
    const n = Math.PI - (2 * Math.PI * y) / (256 * Math.pow(2, z));
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  function getTileUrl(kind, z, tx, ty) {
    if (kind === 'satellite') return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
    if (kind === 'labels') return `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${ty}/${tx}`;
    return `https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`;
  }

  function getTileImg(kind, z, tx, ty) {
    const maxT = Math.pow(2, z);
    const wrappedX = ((tx % maxT) + maxT) % maxT;
    if (ty < 0 || ty >= maxT) return null;
    const key = `${kind}/${z}/${wrappedX}/${ty}`;
    if (wmTileCache.has(key)) return wmTileCache.get(key);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const rec = { img, ok: false, err: false };
    img.onload = () => { rec.ok = true; if (wmActive) drawWorldMap(); };
    img.onerror = () => { rec.err = true; wmTileFailed = true; if (wmActive) drawWorldMap(); };
    img.src = getTileUrl(kind, z, wrappedX, ty);
    if (wmTileCache.size > 140) {
      const firstKey = wmTileCache.keys().next().value;
      wmTileCache.delete(firstKey);
    }
    wmTileCache.set(key, rec);
    return rec;
  }

  function drawWorldMap() {
    const canvas = $('wmCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const { ctx, w, h } = dprCanvas(canvas, rect.width || 340, rect.height || 310);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    ctx.fillStyle = isLight ? '#cde2f5' : '#0b192c';
    ctx.fillRect(0, 0, w, h);

    // Offline vector base (always drawn first as crisp fallback)
    const cx = lonToX(wmLon, wmZoom);
    const cy = latToY(wmLat, wmZoom);
    const ox = w / 2 - cx;
    const oy = h / 2 - cy;

    // Graticule
    ctx.strokeStyle = isLight ? 'rgba(30,64,120,0.12)' : 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = lonToX(lon, wmZoom) + ox;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = latToY(lat, wmZoom) + oy;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Continents
    ctx.fillStyle = isLight ? '#cbd5c0' : '#1e3a32';
    ctx.strokeStyle = isLight ? '#64748b' : '#3b6b5c';
    ctx.lineWidth = 1;
    for (const poly of WM_LAND) {
      ctx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const px = lonToX(lon, wmZoom) + ox;
        const py = latToY(lat, wmZoom) + oy;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Online tiles overlay
    let tilesLoaded = 0;
    const useOnline = wmLayer !== 'offline' && navigator.onLine !== false;
    if (useOnline) {
      const z = Math.max(1, Math.min(12, Math.round(wmZoom)));
      const tcx = lonToX(wmLon, z);
      const tcy = latToY(wmLat, z);
      const scale = Math.pow(2, wmZoom - z);
      const tilePx = 256 * scale;
      const startX = Math.floor((tcx - (w / 2) / scale) / 256);
      const endX = Math.floor((tcx + (w / 2) / scale) / 256);
      const startY = Math.floor((tcy - (h / 2) / scale) / 256);
      const endY = Math.floor((tcy + (h / 2) / scale) / 256);
      for (let ty = startY; ty <= endY; ty++) {
        for (let tx = startX; tx <= endX; tx++) {
          const rec = getTileImg(wmLayer, z, tx, ty);
          const dx = w / 2 + (tx * 256 - tcx) * scale;
          const dy = h / 2 + (ty * 256 - tcy) * scale;
          if (rec && rec.ok) {
            ctx.drawImage(rec.img, dx, dy, tilePx + 0.5, tilePx + 0.5);
            tilesLoaded++;
          }
          if (wmLayer === 'satellite') {
            const lbl = getTileImg('labels', z, tx, ty);
            if (lbl && lbl.ok) ctx.drawImage(lbl.img, dx, dy, tilePx + 0.5, tilePx + 0.5);
          }
        }
      }
    }

    // Cities markers
    ctx.font = '600 10.5px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'middle';
    for (const [name, lat, lon] of WM_CITIES) {
      const px = lonToX(lon, wmZoom) + ox;
      const py = latToY(lat, wmZoom) + oy;
      if (px < -40 || px > w + 40 || py < -20 || py > h + 20) continue;
      ctx.beginPath();
      ctx.arc(px, py, name === 'Смоленск' ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = name === 'Смоленск' ? '#f59e0b' : '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = isLight && !tilesLoaded ? 'rgba(255,255,255,0.85)' : 'rgba(11,19,34,0.82)';
      ctx.strokeText(name, px + 6, py);
      ctx.fillStyle = isLight && !tilesLoaded ? '#0f172a' : '#f8fafc';
      ctx.fillText(name, px + 6, py);
    }

    const st = $('wmStatus');
    if (st) {
      if (wmLayer === 'offline') st.textContent = `Режим: Офлайн-вектор · зум ${wmZoom.toFixed(1)} · ${wmLat.toFixed(2)}, ${wmLon.toFixed(2)}`;
      else if (tilesLoaded > 0) st.textContent = `Режим: ${wmLayer === 'satellite' ? 'Спутник ArcGIS' : 'Схема OSM'} · тайлов ${tilesLoaded} · зум ${wmZoom.toFixed(1)}`;
      else st.textContent = `Режим: Офлайн-резерв (${wmTileFailed ? 'тайлы недоступны' : 'нет сети'}) · зум ${wmZoom.toFixed(1)}`;
    }
  }

  let wmDrag = false, wmLastX = 0, wmLastY = 0, wmPinchDist = 0, wmPointerId = null;
  const wmCanvas = $('wmCanvas');
  if (wmCanvas) {
    const panWmBy = (dx, dy) => {
      wmLon = Math.max(-180, Math.min(180, xToLon(lonToX(wmLon, wmZoom) - dx, wmZoom)));
      wmLat = Math.max(-75, Math.min(82, yToLat(latToY(wmLat, wmZoom) - dy, wmZoom)));
      drawWorldMap();
    };
    wmCanvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return; // handled by non-passive touch listeners for iOS Safari
      e.preventDefault(); e.stopPropagation();
      wmDrag = true; wmPointerId = e.pointerId; wmLastX = e.clientX; wmLastY = e.clientY;
      try { wmCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    wmCanvas.addEventListener('pointermove', e => {
      if (!wmDrag || !wmActive || e.pointerType === 'touch') return;
      e.preventDefault(); e.stopPropagation();
      const dx = e.clientX - wmLastX, dy = e.clientY - wmLastY;
      wmLastX = e.clientX; wmLastY = e.clientY;
      panWmBy(dx, dy);
    });
    const endWmPtr = e => {
      if (e.pointerType === 'touch') return;
      if (wmDrag) { e.stopPropagation(); wmDrag = false; }
      if (wmPointerId !== null) { try { wmCanvas.releasePointerCapture(wmPointerId); } catch (_) {} wmPointerId = null; }
    };
    wmCanvas.addEventListener('pointerup', endWmPtr);
    wmCanvas.addEventListener('pointercancel', endWmPtr);
    wmCanvas.addEventListener('touchstart', e => {
      e.preventDefault(); e.stopPropagation();
      if (e.touches.length === 1) {
        wmDrag = true; wmPinchDist = 0;
        wmLastX = e.touches[0].clientX; wmLastY = e.touches[0].clientY;
      } else if (e.touches.length >= 2) {
        wmDrag = false;
        wmPinchDist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
      }
    }, { passive: false });
    wmCanvas.addEventListener('touchmove', e => {
      e.preventDefault(); e.stopPropagation();
      if (!wmActive) return;
      if (e.touches.length === 1 && wmDrag) {
        const dx = e.touches[0].clientX - wmLastX, dy = e.touches[0].clientY - wmLastY;
        wmLastX = e.touches[0].clientX; wmLastY = e.touches[0].clientY;
        panWmBy(dx, dy);
      } else if (e.touches.length >= 2) {
        const d = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
        if (wmPinchDist > 10 && d > 10) {
          const delta = (d - wmPinchDist) * 0.015;
          wmZoom = Math.max(1, Math.min(11, wmZoom + delta));
          drawWorldMap();
        }
        wmPinchDist = d;
      }
    }, { passive: false });
    const endWmTouch = e => {
      e.stopPropagation();
      if (!e.touches || e.touches.length === 0) { wmDrag = false; wmPinchDist = 0; }
      else if (e.touches.length === 1) {
        wmPinchDist = 0; wmDrag = true;
        wmLastX = e.touches[0].clientX; wmLastY = e.touches[0].clientY;
      }
    };
    wmCanvas.addEventListener('touchend', endWmTouch, { passive: false });
    wmCanvas.addEventListener('touchcancel', endWmTouch, { passive: false });
    wmCanvas.addEventListener('wheel', e => {
      e.preventDefault(); e.stopPropagation();
      wmZoom = Math.max(1, Math.min(11, wmZoom + (e.deltaY < 0 ? 0.45 : -0.45)));
      drawWorldMap();
    }, { passive: false });
  }
  $('wmZoomIn').addEventListener('click', () => { wmZoom = Math.min(11, wmZoom + 0.8); drawWorldMap(); });
  $('wmZoomOut').addEventListener('click', () => { wmZoom = Math.max(1, wmZoom - 0.8); drawWorldMap(); });
  qsa('#wmLayerTabs .ls-chip').forEach(b => b.addEventListener('click', () => {
    wmLayer = b.dataset.wmLayer;
    wmTileFailed = false;
    qsa('#wmLayerTabs .ls-chip').forEach(x => x.classList.toggle('active', x === b));
    drawWorldMap();
  }));
  function searchCity() {
    const q = ($('wmSearchInput').value || '').trim().toLowerCase();
    const hitsBox = $('wmCityHits');
    hitsBox.innerHTML = '';
    const hits = q ? WM_CITIES.filter(c => c[0].toLowerCase().includes(q)) : WM_CITIES.slice(0, 6);
    hits.slice(0, 8).forEach(([name, lat, lon]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ls-chip';
      btn.textContent = name;
      btn.addEventListener('click', () => {
        wmLat = lat; wmLon = lon; wmZoom = Math.max(wmZoom, 4.6);
        drawWorldMap();
      });
      hitsBox.appendChild(btn);
    });
    if (hits.length === 1) {
      wmLat = hits[0][1]; wmLon = hits[0][2]; wmZoom = Math.max(wmZoom, 4.8);
      drawWorldMap();
    }
  }
  $('wmFindBtn').addEventListener('click', searchCity);
  $('wmSearchInput').addEventListener('input', searchCity);
  searchCity();

  // === 2. ПЕРЕВОДЧИК И СЛОВАРЬ RU / EN / FR (#translate) ===
  const CUSTOM_DICT_KEY = 'ph_v33_custom_dict';
  const EXT_DICT_CACHE = 'ph-dict-ext-v33';
  let extDictEntries = [];
  let customDict = [];
  try { customDict = JSON.parse(localStorage.getItem(CUSTOM_DICT_KEY) || '[]'); if (!Array.isArray(customDict)) customDict = []; } catch (_) { customDict = []; }

  const BASE_DICT = (typeof V33_DICT_RAW !== 'undefined' ? V33_DICT_RAW : []).map(r => [r[1], r[2], r[3], r[0]]);
  function syncBaseDictFromRaw() {
    if (BASE_DICT.length || !Array.isArray(V33_DICT_RAW) || !V33_DICT_RAW.length) return;
    for (let i = 0; i < V33_DICT_RAW.length; i++) {
      const r = V33_DICT_RAW[i];
      if (r && r.length >= 4) BASE_DICT.push([r[1], r[2], r[3], r[0]]);
    }
    if (typeof updateDictMeta === 'function') updateDictMeta();
    if (typeof renderDictList === 'function') renderDictList();
  }
  document.addEventListener('ph:dict-core-ready', syncBaseDictFromRaw);
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => loadDictCore(), { timeout: 900 });
  else setTimeout(() => loadDictCore(), 140);
  function getFullDict() {
    const seen = new Set();
    const out = [];
    for (const src of [customDict, BASE_DICT, extDictEntries]) {
      for (const r of src) {
        if (!r || r.length < 3) continue;
        const ru = String(r[0] || '').trim(), en = String(r[1] || '').trim(), fr = String(r[2] || '').trim(), cat = String(r[3] || 'Своё').trim();
        const k = `${ru.toLowerCase()}|${en.toLowerCase()}|${fr.toLowerCase()}`;
        if (!ru && !en && !fr) continue;
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ ru, en, fr, cat, custom: src === customDict });
      }
    }
    return out;
  }

  function updateDictMeta() {
    const all = getFullDict();
    const lbl = $('trCountLbl');
    if (lbl) {
      lbl.textContent = `В словаре сейчас: ${all.length} записей (ядро ${BASE_DICT.length}${customDict.length ? ` + своих ${customDict.length}` : ''}${extDictEntries.length ? ` + расширенный ${extDictEntries.length}` : ''})`;
    }
    const sel = $('dictCat');
    if (sel) {
      const cur = sel.value;
      const cats = Array.from(new Set(all.map(x => x.cat))).sort();
      sel.innerHTML = '<option value="">Все категории</option>' + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      sel.value = cur;
    }
    const badge = $('moreDictCount');
    if (badge) badge.textContent = `${all.length} записей RU/EN/FR`;
  }

  function translateText() {
    const raw = ($('trInput').value || '').trim();
    const from = $('trFrom').value;
    const to = $('trTo').value;
    const out = $('trOutput');
    if (!raw) { out.textContent = 'Перевод появится здесь мгновенно'; return; }
    if (from === to) { out.textContent = raw; return; }
    const all = getFullDict();
    const norm = s => s.toLowerCase().replace(/[.,!?;:"'()]/g, '').trim();
    const exact = all.find(e => norm(e[from]) === norm(raw));
    if (exact) {
      out.textContent = exact[to];
      unlock('tr_used');
      return;
    }
    // Пословный перевод с учётом знаков препинания
    const words = raw.split(/(\s+)/);
    const translated = words.map(tok => {
      if (/^\s+$/.test(tok)) return tok;
      const m = tok.match(/^([.,!?;:"'()]*)(.*?)([.,!?;:"'()]*)$/);
      const pre = m ? m[1] : '', core = m ? m[2] : tok, post = m ? m[3] : '';
      const hit = all.find(e => norm(e[from]) === norm(core));
      return hit ? pre + hit[to] + post : tok;
    }).join('');
    out.textContent = translated;
    unlock('tr_used');
  }

  function renderDictList() {
    const q = ($('dictSearch').value || '').trim().toLowerCase();
    const cat = $('dictCat').value || '';
    const all = getFullDict();
    const hits = all.filter(e => {
      if (cat && e.cat !== cat) return false;
      if (!q) return true;
      return e.ru.toLowerCase().includes(q) || e.en.toLowerCase().includes(q) || e.fr.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q);
    });
    $('dictFoundLbl').textContent = `Найдено: ${hits.length} (показано ${Math.min(hits.length, 40)})`;
    const box = $('dictList');
    box.innerHTML = '';
    hits.slice(0, 40).forEach(e => {
      const row = document.createElement('div');
      row.className = 'v33-dict-item';
      const w = document.createElement('div');
      w.className = 'v33-dict-words';
      w.innerHTML = `<strong>${esc(e.ru)}</strong> &middot; ${esc(e.en)} &middot; ${esc(e.fr)}<small>${esc(e.cat)}</small>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ls-btn ls-btn-sm';
      btn.textContent = e.custom ? 'Удалить' : 'Коп.';
      btn.addEventListener('click', () => {
        if (e.custom) {
          customDict = customDict.filter(x => !(x[0] === e.ru && x[1] === e.en && x[2] === e.fr));
          try { localStorage.setItem(CUSTOM_DICT_KEY, JSON.stringify(customDict)); } catch (_) {}
          updateDictMeta(); renderDictList();
        } else {
          copyPlainText(`${e.ru} — ${e.en} — ${e.fr}`, 'Скопировано');
        }
      });
      row.appendChild(w); row.appendChild(btn);
      box.appendChild(row);
    });
  }

  $('trInput').addEventListener('input', translateText);
  $('trFrom').addEventListener('change', translateText);
  $('trTo').addEventListener('change', translateText);
  $('trSwapBtn').addEventListener('click', () => {
    const f = $('trFrom').value; $('trFrom').value = $('trTo').value; $('trTo').value = f;
    translateText();
  });
  $('trCopyBtn').addEventListener('click', () => copyPlainText($('trOutput').textContent || '', 'Перевод скопирован'));
  $('trClearBtn').addEventListener('click', () => { $('trInput').value = ''; translateText(); });
  $('dictSearch').addEventListener('input', renderDictList);
  $('dictCat').addEventListener('change', renderDictList);
  $('dictAddBtn').addEventListener('click', () => {
    const ru = $('dictAddRu').value.trim(), en = $('dictAddEn').value.trim(), fr = $('dictAddFr').value.trim();
    if (!ru || (!en && !fr)) { toast('Заполни русский и хотя бы один перевод'); return; }
    customDict.unshift([ru, en || ru, fr || en || ru, 'Своё']);
    try { localStorage.setItem(CUSTOM_DICT_KEY, JSON.stringify(customDict)); } catch (_) {}
    $('dictAddRu').value = ''; $('dictAddEn').value = ''; $('dictAddFr').value = '';
    updateDictMeta(); renderDictList();
    toast('Слово добавлено в словарь');
  });
  qsa('#trTabs .v33-subtab').forEach(btn => btn.addEventListener('click', () => {
    const tab = btn.dataset.trTab;
    qsa('#trTabs .v33-subtab').forEach(b => b.classList.toggle('active', b === btn));
    $('trPaneTrans').classList.toggle('hidden', tab !== 'trans');
    $('trPaneDict').classList.toggle('hidden', tab !== 'dict');
    if (tab === 'dict') renderDictList();
  }));

  function parseDictCsv(text) {
    const rows = [];
    const lines = String(text || '').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const delim = line.includes(';') && !line.includes(',') ? ';' : ',';
      const cols = [];
      let cur = '', inQ = false;
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === '"') { inQ = !inQ; continue; }
        if (ch === delim && !inQ) { cols.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      cols.push(cur.trim());
      if (i === 0 && /^(ru|рус|russian)$/i.test(cols[0])) continue;
      if (cols.length >= 3 && cols[0] && cols[1] && cols[2]) {
        rows.push([cols[0], cols[1], cols[2], cols[3] || 'import']);
      }
    }
    return rows;
  }

  function ingestExtDictPayload(data, sourceName) {
    const arr = Array.isArray(data) ? data : (data && Array.isArray(data.entries) ? data.entries : []);
    if (!arr.length) { $('dictExtStatus').textContent = 'Файл пустой или неверный формат [ru, en, fr, cat] / CSV'; return; }
    extDictEntries = arr.filter(r => Array.isArray(r) && r.length >= 3).map(r => [String(r[0]).trim(), String(r[1]).trim(), String(r[2]).trim(), String(r[3] || 'ext').trim()]);
    let ruC = 0, enC = 0, frC = 0;
    extDictEntries.forEach(r => { if (r[0]) ruC++; if (r[1]) enC++; if (r[2]) frC++; });
    $('dictExtStatus').textContent = `Подключён ${sourceName}: ${extDictEntries.length} записей (RU ${ruC} / EN ${enC} / FR ${frC})`;
    updateDictMeta();
    renderDictList();
    toast(`Словарь подключён: ${extDictEntries.length} записей`);
  }

  $('dictLoadExtBtn').addEventListener('click', async () => {
    try {
      await loadDictCore();
      syncBaseDictFromRaw();
      if ('caches' in window) {
        const cache = await caches.open(EXT_DICT_CACHE);
        const customResp = await cache.match('./dict-custom.json');
        if (customResp && customResp.ok) {
          const json = await customResp.json();
          ingestExtDictPayload(json, 'пользовательский словарь (кэш)');
          return;
        }
      }
      $('dictExtStatus').textContent = `Базовый словарь офлайн уже активен (${BASE_DICT.length} слов). Для расширения используй «Импорт JSON / CSV».`;
      toast('Словарь уже готов офлайн', `${BASE_DICT.length} слов`);
    } catch (e) {
      $('dictExtStatus').textContent = 'Для подключения доп. словаря нажми «Импорт JSON / CSV».';
    }
  });
  $('dictImportFile').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      const isCsv = /\.csv$/i.test(file.name) || (!raw.trim().startsWith('[') && !raw.trim().startsWith('{'));
      try {
        const parsed = isCsv ? parseDictCsv(raw) : JSON.parse(raw);
        ingestExtDictPayload(parsed, file.name);
        if ('caches' in window && !isCsv) {
          caches.open(EXT_DICT_CACHE).then(c => c.put('./dict-custom.json', new Response(raw, { headers: { 'Content-Type': 'application/json' } }))).catch(() => {});
        }
      } catch (_) {
        $('dictExtStatus').textContent = 'Ошибка чтения JSON / CSV';
      }
    };
    reader.readAsText(file);
  });

  // === 3. ГЕНЕРАТОР ПАРОЛЕЙ (#pwgen) ===
  function genPassword() {
    const len = Number($('pwLen').value) || 11;
    $('pwLenVal').textContent = String(len);
    const noAmb = $('pwNoAmb').checked;
    let pool = '';
    if ($('pwUpper').checked) pool += noAmb ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if ($('pwLower').checked) pool += noAmb ? 'abcdefghijkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
    if ($('pwDigits').checked) pool += noAmb ? '23456789' : '0123456789';
    if ($('pwSymbols').checked) pool += '!@#$%^&*';
    if (!pool) { pool = 'abcdefghijkmnpqrstuvwxyz23456789'; }
    const buf = new Uint32Array(len);
    crypto.getRandomValues(buf);
    let pw = '';
    for (let i = 0; i < len; i++) pw += pool[buf[i] % pool.length];
    $('pwOutput').textContent = pw;
    const bits = Math.round(len * Math.log2(pool.length));
    $('pwEntropyLbl').textContent = `Энтропия: ${bits} бит`;
    const bar = $('pwStrengthBar'), st = $('pwStrengthLbl');
    if (bits < 45) { st.textContent = 'Слабый'; bar.style.width = '28%'; bar.style.background = '#ef4444'; }
    else if (bits < 65) { st.textContent = 'Средний'; bar.style.width = '58%'; bar.style.background = '#f59e0b'; }
    else if (bits < 85) { st.textContent = 'Сильный'; bar.style.width = '82%'; bar.style.background = '#22c55e'; }
    else { st.textContent = 'Отличный'; bar.style.width = '100%'; bar.style.background = '#10b981'; }
    unlock('pw_gen');
  }
  ['pwLen', 'pwUpper', 'pwLower', 'pwDigits', 'pwSymbols', 'pwNoAmb'].forEach(id => {
    $(id).addEventListener('input', genPassword);
    $(id).addEventListener('change', genPassword);
  });
  $('pwGenBtn').addEventListener('click', genPassword);
  $('pwCopyBtn').addEventListener('click', () => copyPlainText($('pwOutput').textContent || '', 'Пароль скопирован'));

  // === 4. QR-КОДЫ (ЧИСТЫЙ ОФЛАЙН-ЭНКОДЕР V1–10 EC M + ЧИТАТЕЛЬ) ===
  const QR_M_CAP = [0, 14, 26, 42, 62, 84, 106, 122, 152, 180, 213];
  const QR_M_EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const QR_M_BLOCKS = [0, [1,16], [1,28], [1,44], [2,32], [2,43], [4,27], [4,31], [2,38,2,39], [3,36,2,37], [4,43,1,44]];
  const QR_ALIGN = [[], [], [6,18], [6,22], [6,26], [6,30], [6,34], [6,22,38], [6,24,42], [6,26,46], [6,28,50]];

  const GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
  for (let i = 0, v = 1; i < 255; i++) {
    GF_EXP[i] = v; GF_LOG[v] = i;
    v <<= 1; if (v & 256) v ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
  function rsGenPoly(deg) {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) { next[j] ^= p[j]; next[j + 1] ^= gfMul(p[j], GF_EXP[i]); }
      p = next;
    }
    return p;
  }
  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const out = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = out[i];
      if (coef !== 0) for (let j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], coef);
    }
    return out.slice(data.length);
  }
  function bchFormat(val) {
    let d = val << 10;
    for (let i = 14; i >= 10; i--) if (d & (1 << i)) d ^= 0x537 << (i - 10);
    return ((val << 10) | d) ^ 0x5412;
  }
  function bchVersion(ver) {
    let d = ver << 12;
    for (let i = 17; i >= 12; i--) if (d & (1 << i)) d ^= 0x1f25 << (i - 12);
    return (ver << 12) | d;
  }
  function encodeQR(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    while (ver <= 10 && bytes.length > QR_M_CAP[ver]) ver++;
    if (ver > 10) throw new Error('Слишком длинный текст для QR v1–10');
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver < 10 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);
    const spec = QR_M_BLOCKS[ver];
    let totalData = 0;
    for (let i = 0; i < spec.length; i += 2) totalData += spec[i] * spec[i + 1];
    pushBits(0, Math.min(4, totalData * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0; for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pads = [0xec, 0x11]; let pi = 0;
    while (data.length < totalData) data.push(pads[pi++ % 2]);
    const blocks = [], ecBlocks = [], ecLen = QR_M_EC[ver];
    let off = 0;
    for (let i = 0; i < spec.length; i += 2) {
      const cnt = spec[i], sz = spec[i + 1];
      for (let k = 0; k < cnt; k++) {
        const blk = data.slice(off, off + sz); off += sz;
        blocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen));
      }
    }
    const stream = [];
    const maxLen = Math.max(...blocks.map(b => b.length));
    for (let i = 0; i < maxLen; i++) for (const b of blocks) if (i < b.length) stream.push(b[i]);
    for (let i = 0; i < ecLen; i++) for (const e of ecBlocks) stream.push(e[i]);

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
    const setF = (x, y, v) => { if (x >= 0 && y >= 0 && x < size && y < size) { mat[y][x] = v ? 1 : 0; isFunc[y][x] = true; } };
    const placeFinder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        setF(x, y, d !== 2 && d !== 4);
      }
    };
    placeFinder(3, 3); placeFinder(size - 4, 3); placeFinder(3, size - 4);
    for (let i = 8; i < size - 8; i++) { setF(i, 6, i % 2 === 0); setF(6, i, i % 2 === 0); }
    const pos = QR_ALIGN[ver];
    for (const ax of pos) for (const ay of pos) {
      if ((ax < 9 && ay < 9) || (ax < 9 && ay > size - 10) || (ax > size - 10 && ay < 9)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    setF(8, size - 8, 1);
    for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) setF(i, 8, 0); if (!isFunc[i][8]) setF(8, i, 0); }
    for (let i = 0; i < 8; i++) { setF(size - 1 - i, 8, 0); setF(8, size - 1 - i, 0); }
    if (ver >= 7) {
      const vb = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vb >> i) & 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
        setF(a, b, bit); setF(b, a, bit);
      }
    }
    let bi = 0;
    const totalBits = stream.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          if (!isFunc[y][x]) {
            let bit = 0;
            if (bi < totalBits) bit = (stream[bi >> 3] >> (7 - (bi & 7))) & 1;
            mat[y][x] = bit; bi++;
          }
        }
      }
    }
    let bestMat = null, bestMask = 0, bestPen = 1e9;
    const maskFn = (m, x, y) => [
      (x + y) % 2 === 0, y % 2 === 0, x % 3 === 0, (x + y) % 3 === 0,
      (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, ((x * y) % 2) + ((x * y) % 3) === 0,
      (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
    ][m];
    for (let m = 0; m < 8; m++) {
      const test = mat.map((row, y) => row.map((v, x) => isFunc[y][x] ? v : (v ^ (maskFn(m, x, y) ? 1 : 0))));
      const fb = bchFormat((0 << 3) | m); // EC M = 00
      for (let i = 0; i < 6; i++) test[8][i] = (fb >> i) & 1;
      test[8][7] = (fb >> 6) & 1; test[8][8] = (fb >> 7) & 1; test[7][8] = (fb >> 8) & 1;
      for (let i = 9; i < 15; i++) test[14 - i][8] = (fb >> i) & 1;
      for (let i = 0; i < 8; i++) test[size - 1 - i][8] = (fb >> i) & 1;
      for (let i = 8; i < 15; i++) test[8][size - 15 + i] = (fb >> i) & 1;
      let pen = 0;
      for (let y = 0; y < size; y++) {
        let run = 1;
        for (let x = 1; x < size; x++) { if (test[y][x] === test[y][x-1]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; } else run = 1; }
      }
      for (let x = 0; x < size; x++) {
        let run = 1;
        for (let y = 1; y < size; y++) { if (test[y][x] === test[y-1][x]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; } else run = 1; }
      }
      if (pen < bestPen) { bestPen = pen; bestMask = m; bestMat = test; }
    }
    return { ver, size, mat: bestMat };
  }

  let qrMode = 'text';
  function getQrPayload() {
    if (qrMode === 'wifi') {
      const ssid = ($('qrWifiSsid').value || '').trim();
      const pass = $('qrWifiPass').value || '';
      const sec = $('qrWifiSec').value || 'WPA';
      if (!ssid) return '';
      return `WIFI:T:${sec};S:${ssid};P:${pass};;`;
    }
    return ($('qrTextInput').value || '').trim();
  }
  function renderQr() {
    const payload = getQrPayload();
    const canvas = $('qrOutCanvas');
    const ctx = canvas.getContext('2d');
    if (!payload) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      $('qrInfoLbl').textContent = 'Введи текст, URL или SSID';
      return;
    }
    try {
      const qr = encodeQR(payload);
      const quiet = 3;
      const cell = Math.max(4, Math.floor(240 / (qr.size + quiet * 2)));
      const dim = (qr.size + quiet * 2) * cell;
      canvas.width = dim; canvas.height = dim;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, dim, dim);
      ctx.fillStyle = '#000000';
      for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++) {
        if (qr.mat[y][x]) ctx.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell);
      }
      $('qrInfoLbl').textContent = `Версия QR: v${qr.ver} (${qr.size}×${qr.size}) · EC M · ${payload.length} симв.`;
      unlock('qr_made');
    } catch (e) {
      $('qrInfoLbl').textContent = e.message;
    }
  }
  qsa('#qrModeChips .ls-chip').forEach(btn => btn.addEventListener('click', () => {
    qrMode = btn.dataset.qrMode;
    qsa('#qrModeChips .ls-chip').forEach(b => b.classList.toggle('active', b === btn));
    $('qrTextFields').classList.toggle('hidden', qrMode !== 'text');
    $('qrWifiFields').classList.toggle('hidden', qrMode !== 'wifi');
    renderQr();
  }));
  ['qrTextInput', 'qrWifiSsid', 'qrWifiPass', 'qrWifiSec'].forEach(id => {
    $(id).addEventListener('input', renderQr);
    $(id).addEventListener('change', renderQr);
  });
  $('qrDownloadBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'qr-code.png';
    a.href = $('qrOutCanvas').toDataURL('image/png');
    a.click();
    toast('QR сохранён в PNG');
  });
  $('qrCopyBtn').addEventListener('click', () => copyPlainText(getQrPayload(), 'Текст QR скопирован'));

  // Чтение QR (BarcodeDetector + безопасная заглушка для Safari)
  let qrStream = null, qrScanTimer = 0;
  const hasBD = typeof window !== 'undefined' && 'BarcodeDetector' in window;
  $('qrScanSupportNote').textContent = hasBD
    ? 'Браузер поддерживает нативный BarcodeDetector — работает чтение с фото и живой камеры.'
    : 'В этом браузере (например iOS Safari) нет встроенного BarcodeDetector. Для сканирования используй стандартную камеру устройства — здесь модуль не падает и ошибок не даёт.';

  function stopQrCam() {
    if (qrScanTimer) { clearInterval(qrScanTimer); qrScanTimer = 0; }
    if (qrStream) { qrStream.getTracks().forEach(t => t.stop()); qrStream = null; }
    $('qrVideo').classList.add('hidden');
    $('qrCamStopBtn').classList.add('hidden');
  }
  $('qrFileInput').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!hasBD) { $('qrScanResult').textContent = 'BarcodeDetector не поддерживается в этом браузере.'; return; }
    try {
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      const bmp = await createImageBitmap(file);
      const res = await det.detect(bmp);
      $('qrScanResult').textContent = res.length ? res[0].rawValue : 'QR-код на фото не обнаружен';
    } catch (_) {
      $('qrScanResult').textContent = 'Не удалось распознать QR с фото.';
    }
  });
  $('qrCamBtn').addEventListener('click', async () => {
    if (!hasBD || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $('qrScanResult').textContent = 'Живой сканер недоступен в этом браузере (нет BarcodeDetector или камеры).';
      return;
    }
    try {
      qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = $('qrVideo');
      v.srcObject = qrStream; v.classList.remove('hidden'); $('qrCamStopBtn').classList.remove('hidden');
      await v.play();
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      qrScanTimer = setInterval(async () => {
        try {
          const res = await det.detect(v);
          if (res.length) { $('qrScanResult').textContent = res[0].rawValue; stopQrCam(); toast('QR распознан!'); }
        } catch (_) {}
      }, 350);
    } catch (_) {
      $('qrScanResult').textContent = 'Нет доступа к камере.';
    }
  });
  $('qrCamStopBtn').addEventListener('click', stopQrCam);
  qsa('#qrTabs .v33-subtab').forEach(btn => btn.addEventListener('click', () => {
    const tab = btn.dataset.qrTab;
    qsa('#qrTabs .v33-subtab').forEach(b => b.classList.toggle('active', b === btn));
    $('qrPaneMake').classList.toggle('hidden', tab !== 'make');
    $('qrPaneScan').classList.toggle('hidden', tab !== 'scan');
    if (tab !== 'scan') stopQrCam();
  }));

  // === УНИВЕРСАЛЬНАЯ КНОПКА «← Назад» ===
  window._v33PrevView = 'more';
  qsa('[data-v33-back]').forEach(btn => btn.addEventListener('click', () => {
    const target = (window._v33PrevView && window._v33PrevView !== currentView) ? window._v33PrevView : 'more';
    setView(target);
  }));

  // Хуки входа/выхода из view
  window._v33OnViewChange = function (name, prev) {
    if (['3d', 'leisure', 'worldmap', 'translate', 'pwgen', 'qr', 'pcb3d', 'ofp', 'spb', 'ref'].includes(name)) {
      if (prev && prev !== name && !['3d', 'leisure', 'worldmap', 'translate', 'pwgen', 'qr', 'pcb3d', 'ofp', 'spb', 'ref'].includes(prev)) {
        window._v33PrevView = prev;
      } else if (prev === 'more' || prev === 'tools' || prev === 'home') {
        window._v33PrevView = prev;
      }
    }
    wmActive = (name === 'worldmap');
    if (wmActive) requestAnimationFrame(drawWorldMap);
    if (name !== 'qr') stopQrCam();
    if (name === 'pwgen' && $('pwOutput').textContent === '-----------') genPassword();
    if (name === 'qr') renderQr();
    if (name === 'translate') updateDictMeta();
  };

  window.addEventListener('resize', () => { if (wmActive) drawWorldMap(); });

  // Инициализация
  updateDictMeta();
  genPassword();
  renderQr();
  if (typeof currentView !== 'undefined' && currentView === 'worldmap') {
    wmActive = true;
    requestAnimationFrame(drawWorldMap);
  }
})();


/* === v5.0: pcb3d, games-v35, maps-metro moved to lazy modules/ === */
window.v36OpenMapMode = function (m) {
  setView('worldmap');
  loadLazyModule('maps-metro').then(() => {
    if (typeof window.v36OpenMapMode === 'function' && !window.v36OpenMapMode.__isStub) {
      window.v36OpenMapMode(m);
    }
  });
};
window.v36OpenMapMode.__isStub = true;
/* === v36 FEATURES: Wiki of the Day, Utilities Quick Bar, Moved Algorithms, Foldable Panels, QR iPhone Note === */
(function initV36Features() {
  // 1. ГЛАВНАЯ: тихая компактная карточка «Статья дня»
  const homeSec = document.getElementById('view-home');
  if (homeSec && typeof WIKI_DB !== 'undefined' && Array.isArray(WIKI_DB) && !document.getElementById('v36WdayCard')) {
    const now = new Date();
    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let hash = 0;
    for (let i = 0; i < dayKey.length; i++) hash = ((hash << 5) - hash + dayKey.charCodeAt(i)) | 0;
    let currentIdx = WIKI_DB.length ? (Math.abs(hash) % WIKI_DB.length) : 0;

    const card = document.createElement('div');
    card.id = 'v36WdayCard';
    card.className = 'card mt-12 v36-wday-card';
    card.innerHTML = `
      <div class="v36-wday-head">
        <span class="small muted" style="font-weight:700;">Статья дня</span>
        <button type="button" class="btn btn-sm" id="v36WdayNext">Другая случайная</button>
      </div>
      <div class="v36-wday-title" id="v36WdayTitle">—</div>
      <div class="v36-wday-sum" id="v36WdaySum">—</div>
    `;

    function renderWday() {
      if (!WIKI_DB.length) return;
      const item = WIKI_DB[currentIdx % WIKI_DB.length];
      if (!item) return;
      document.getElementById('v36WdayTitle').textContent = item.t;
      document.getElementById('v36WdaySum').textContent = (item.sum || item.b || '').slice(0, 120);
      card.dataset.wikiId = item.id;
    }

    const xpCard = homeSec.querySelector('#homeLevelBadge') && homeSec.querySelector('#homeLevelBadge').closest('.card');
    if (xpCard) xpCard.insertAdjacentElement('afterend', card);
    else homeSec.appendChild(card);

    renderWday();

    card.addEventListener('click', e => {
      if (e.target.closest('#v36WdayNext')) return;
      const wid = card.dataset.wikiId;
      if (wid && typeof openWikiModal === 'function') openWikiModal(wid);
    });
    document.getElementById('v36WdayNext').addEventListener('click', e => {
      e.stopPropagation();
      currentIdx = Math.floor(Math.random() * WIKI_DB.length);
      renderWday();
    });
    document.addEventListener('ph:wiki-ready', () => {
      currentIdx = Math.abs(hash) % WIKI_DB.length;
      renderWday();
    });
  }

  // 2. УТИЛИТЫ: панель быстрого доступа (Карта, Переводчик, Пароли, QR) + перенос Алгоритмов из Досуга
  const toolsSec = document.getElementById('view-tools');
  const toolTabs = document.getElementById('toolTabs');
  if (toolsSec && toolTabs && !document.getElementById('v36QuickBar')) {
    const qbar = document.createElement('div');
    qbar.id = 'v36QuickBar';
    qbar.className = 'v36-quick-bar';
    qbar.innerHTML = `
      <button type="button" class="v36-qbtn accent" data-nav="worldmap"><span>Карта</span></button>
      <button type="button" class="v36-qbtn accent" data-nav="translate"><span>Переводчик</span></button>
      <button type="button" class="v36-qbtn" data-nav="pwgen"><span>Пароли</span></button>
      <button type="button" class="v36-qbtn" data-nav="qr"><span>QR-коды</span></button>
    `;
    toolsSec.insertBefore(qbar, toolTabs);
    qbar.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof setView === 'function') setView(btn.dataset.nav);
      });
    });

    // Add quick button to 3D-плата + 2D-лаба right inside toolTabs
    if (!toolTabs.querySelector('[data-v36-jump-pcb]')) {
      const pcbBtn = document.createElement('button');
      pcbBtn.type = 'button';
      pcbBtn.className = 'subtab';
      pcbBtn.dataset.v36JumpPcb = '1';
      pcbBtn.textContent = '3D-плата';
      pcbBtn.addEventListener('click', () => {
        if (typeof setView === 'function') setView('pcb3d');
      });
      toolTabs.insertBefore(pcbBtn, toolTabs.firstChild);
    }

    // Move Алгоритмы pane (#ls-pane-algo) from Досуг into Утилиты
    const algoPane = document.getElementById('ls-pane-algo');
    const lsAlgoTabBtn = document.querySelector('#lsTabs [data-ls-tab="algo"]');
    if (algoPane) {
      if (lsAlgoTabBtn) lsAlgoTabBtn.style.display = 'none';
      const algoWrap = document.createElement('div');
      algoWrap.className = 'tool-pane hidden';
      algoWrap.id = 'tool-algo';
      const algoCard = document.createElement('div');
      algoCard.className = 'card';
      algoCard.innerHTML = `<div class="card-head"><span class="card-title">Алгоритмы</span><span class="small muted">сортировки и поиск пути</span></div>`;
      algoPane.classList.add('active');
      algoCard.appendChild(algoPane);
      algoWrap.appendChild(algoCard);
      toolsSec.appendChild(algoWrap);

      const algoTab = document.createElement('button');
      algoTab.type = 'button';
      algoTab.className = 'subtab';
      algoTab.dataset.tool = 'algo';
      algoTab.textContent = 'Алгоритмы';
      toolTabs.appendChild(algoTab);

      toolTabs.addEventListener('click', e => {
        const b = e.target.closest('.subtab');
        if (!b || b.dataset.v36JumpPcb) return;
        const t = b.dataset.tool;
        if (t === 'algo') {
          toolTabs.querySelectorAll('.subtab').forEach(x => x.classList.toggle('active', x === algoTab));
          toolsSec.querySelectorAll('.tool-pane').forEach(p => {
            const match = p.id === 'tool-algo';
            p.classList.toggle('active', match);
            p.classList.toggle('hidden', !match);
          });
          loadLeisureData().then(() => loadLazyModule('leisure')).then(() => {
            if (window._v32OnLeisureEnter) window._v32OnLeisureEnter('algo');
            window.dispatchEvent(new Event('resize'));
          });
        } else {
          algoWrap.classList.add('hidden');
        }
      });
    }
  }

  // 3. Fold secondary panels inside #pcb3d (so canvas breathes on 393px)
  const pcbChecks = document.getElementById('pcbChecks');
  if (pcbChecks && !pcbChecks.closest('details.v36-fold')) {
    const det = document.createElement('details');
    det.className = 'v36-fold';
    const sum = document.createElement('summary');
    sum.textContent = 'Чек-лист POST и охлаждения (6 шагов)';
    pcbChecks.parentElement.insertBefore(det, pcbChecks);
    det.appendChild(sum);
    det.appendChild(pcbChecks);
    // Also hide verbose label directly above if present
    const prev = det.previousElementSibling;
    if (prev && prev.textContent && prev.textContent.includes('Как оживить плату')) prev.classList.add('hidden');
  }

  // 4. Fold secondary blocks inside TD (#tdV35Strip wave preview & CTA description)
  const tdWavePrev = document.getElementById('tdWavePreview');
  if (tdWavePrev && !tdWavePrev.closest('details.v36-fold')) {
    const det = document.createElement('details');
    det.className = 'v36-fold';
    const sum = document.createElement('summary');
    sum.textContent = 'Предпросмотр волн и подсказка Командира';
    tdWavePrev.parentElement.insertBefore(det, tdWavePrev);
    det.appendChild(sum);
    det.appendChild(tdWavePrev);
    const ctaSt = document.getElementById('tdCtaStatus');
    if (ctaSt) det.appendChild(ctaSt);
  }

  // 5. QR-коды: понятная заметка для iPhone
  const qrNote = document.getElementById('qrScanSupportNote');
  if (qrNote) {
    const hasBD = 'BarcodeDetector' in window;
    qrNote.innerHTML = hasBD
      ? 'Браузер поддерживает <strong>BarcodeDetector</strong> — можно сканировать фото или живой камерой.'
      : 'В этом браузере нет встроенного <strong>BarcodeDetector</strong>. На <strong>iPhone</strong> удобнее и надёжнее сканировать QR-коды штатной камерой.';
  }
})();

/* === v36 SPB MAP JUMP HANDLERS === */
(function(){
  const jm = document.getElementById('spbJumpMapBtn');
  const jt = document.getElementById('spbJumpMetroBtn');
  if (jm) jm.addEventListener('click', () => { if (window.v36OpenMapMode) window.v36OpenMapMode('spb'); });
  if (jt) jt.addEventListener('click', () => { if (window.v36OpenMapMode) window.v36OpenMapMode('metro'); });
})();


/* === v38 LEAVE CALCULATOR + UNIT & DOWNLOAD CONVERTER === */
(function initV38Tools() {
  const toolsSec = document.getElementById('view-tools');
  const toolTabs = document.getElementById('toolTabs');
  if (!toolsSec || !toolTabs) return;

  function addToolTab(id, label, paneEl) {
    if (toolTabs.querySelector(`[data-tool="${id}"]`)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'subtab';
    btn.dataset.tool = id;
    btn.textContent = label;
    toolTabs.insertBefore(btn, toolTabs.firstChild);
    toolsSec.appendChild(paneEl);
  }

  function showV38Tool(targetId) {
    toolTabs.querySelectorAll('.subtab').forEach(x => {
      if (x.dataset.v36JumpPcb) return;
      x.classList.toggle('active', x.dataset.tool === targetId);
    });
    toolsSec.querySelectorAll('.tool-pane').forEach(p => {
      const match = p.id === `tool-${targetId}`;
      p.classList.toggle('active', match);
      p.classList.toggle('hidden', !match);
    });
    if (targetId === 'algo') window.dispatchEvent(new Event('resize'));
  }

  toolTabs.addEventListener('click', e => {
    const b = e.target.closest('.subtab');
    if (!b || b.dataset.v36JumpPcb) return;
    if (b.dataset.tool === 'leave' || b.dataset.tool === 'uconv') {
      showV38Tool(b.dataset.tool);
    } else {
      const lp = document.getElementById('tool-leave');
      const cp = document.getElementById('tool-uconv');
      if (lp) lp.classList.add('hidden');
      if (cp) cp.classList.add('hidden');
    }
  });

  // =========================================================================
  // 1. КАЛЬКУЛЯТОР «ВО СКОЛЬКО ВЫЙТИ»
  // =========================================================================
  const leavePane = document.createElement('div');
  leavePane.id = 'tool-leave';
  leavePane.className = 'tool-pane hidden';
  leavePane.innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Во сколько выйти</span>
        <span class="small muted">переход через полночь учтён</span>
      </div>
      <div class="v38-leave-grid">
        <div class="v38-field">
          <label for="v38LeaveTarget">Нужно быть к (HH:MM)</label>
          <input type="time" id="v38LeaveTarget" value="12:00">
        </div>
        <div class="v38-field">
          <label for="v38LeaveWalk1">Пешком до метро (мин)</label>
          <input type="number" id="v38LeaveWalk1" min="0" max="180" value="10">
        </div>
        <div class="v38-field">
          <label for="v38LeaveRide">Дорога / метро (мин)</label>
          <input type="number" id="v38LeaveRide" min="0" max="360" value="20">
        </div>
        <div class="v38-field">
          <label for="v38LeaveWalk2">Пешком от метро (мин)</label>
          <input type="number" id="v38LeaveWalk2" min="0" max="180" value="8">
        </div>
        <div class="v38-field" style="grid-column:1/-1;">
          <label for="v38LeaveBuf">Запас (мин)</label>
          <input type="number" id="v38LeaveBuf" min="0" max="120" value="10">
        </div>
      </div>
      <div class="v38-leave-out">
        <div class="small muted" id="v38LeaveSub">Всего в пути: 48 мин</div>
        <div class="v38-leave-big" id="v38LeaveBig">Выйти в 11:12</div>
      </div>
      <div class="v38-timeline" id="v38LeaveTimeline"></div>
    </div>
  `;
  addToolTab('leave', 'Выход', leavePane);

  function fmtMin(totalMin) {
    let m = Math.round(totalMin) % 1440;
    if (m < 0) m += 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function calcLeave() {
    const tStr = document.getElementById('v38LeaveTarget').value || '12:00';
    const [th, tm] = tStr.split(':').map(n => parseInt(n, 10) || 0);
    const arrive = th * 60 + tm;
    const w1 = Math.max(0, Number(document.getElementById('v38LeaveWalk1').value) || 0);
    const ride = Math.max(0, Number(document.getElementById('v38LeaveRide').value) || 0);
    const w2 = Math.max(0, Number(document.getElementById('v38LeaveWalk2').value) || 0);
    const buf = Math.max(0, Number(document.getElementById('v38LeaveBuf').value) || 0);
    const total = w1 + ride + w2 + buf;
    const depart = arrive - total;

    document.getElementById('v38LeaveSub').textContent = `Всего в пути с запасом: ${total} мин (${w1} + ${ride} + ${w2} + запас ${buf})`;
    document.getElementById('v38LeaveBig').textContent = `Выйти в ${fmtMin(depart)}`;
    document.getElementById('v38LeaveTimeline').innerHTML = `
      <div class="v38-tl-box"><span>Выйти из дома</span><strong>${fmtMin(depart)}</strong></div>
      <div class="v38-tl-box"><span>В метро</span><strong>${fmtMin(depart + w1)}</strong></div>
      <div class="v38-tl-box"><span>Выход из метро</span><strong>${fmtMin(depart + w1 + ride)}</strong></div>
      <div class="v38-tl-box"><span>На месте (запас)</span><strong>${fmtMin(arrive - buf)} / ${fmtMin(arrive)}</strong></div>
    `;
  }

  ['v38LeaveTarget', 'v38LeaveWalk1', 'v38LeaveRide', 'v38LeaveWalk2', 'v38LeaveBuf'].forEach(id => {
    document.getElementById(id).addEventListener('input', calcLeave);
  });
  calcLeave();

  window.v38OpenLeaveCalc = function (metroMins) {
    if (typeof setView === 'function') setView('tools');
    else Array.from(document.querySelectorAll('.nav-btn, nav button')).find(b => b.innerText.includes('Утилиты'))?.click();
    setTimeout(() => {
      showV38Tool('leave');
      if (Number.isFinite(Number(metroMins)) && Number(metroMins) > 0) {
        document.getElementById('v38LeaveRide').value = String(Math.round(Number(metroMins)));
      }
      calcLeave();
    }, 60);
  };

  // =========================================================================
  // 2. КОНВЕРТЕР ВЕЛИЧИН + СКОРОСТЬ СКАЧИВАНИЯ
  // =========================================================================
  const convPane = document.createElement('div');
  convPane.id = 'tool-uconv';
  convPane.className = 'tool-pane hidden';
  convPane.innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Конвертер и скачивание</span>
        <span class="small muted">точный офлайн-расчёт</span>
      </div>
      <div class="v38-conv-tabs">
        <button type="button" class="ls-chip active" data-v38-ctab="units">Величины (14)</button>
        <button type="button" class="ls-chip" data-v38-ctab="dl">Скачивание</button>
      </div>

      <!-- ВЕЛИЧИНЫ -->
      <div id="v38PaneUnits">
        <div class="v38-field" style="margin-bottom:8px;">
          <label for="v38CatSel">Категория</label>
          <select id="v38CatSel"></select>
        </div>
        <div class="v38-field" style="margin-bottom:8px;">
          <label for="v38ValIn">Значение</label>
          <input type="number" step="any" id="v38ValIn" value="1">
        </div>
        <div class="v38-conv-row">
          <div class="v38-field">
            <label for="v38FromSel">Из</label>
            <select id="v38FromSel"></select>
          </div>
          <button type="button" class="v37-swap-btn" id="v38UnitSwap" aria-label="Поменять единицы">&#8644;</button>
          <div class="v38-field">
            <label for="v38ToSel">В</label>
            <select id="v38ToSel"></select>
          </div>
        </div>
        <div class="v38-conv-res" id="v38ConvRes">—</div>
        <div class="small muted" id="v38ConvNote" style="margin-bottom:6px;"></div>
        <div class="v38-tbl-wrap">
          <table class="v38-tbl" id="v38AllUnitsTbl"><thead><tr><th>Единица</th><th>Значение</th></tr></thead><tbody></tbody></table>
        </div>
      </div>

      <!-- СКАЧИВАНИЕ -->
      <div id="v38PaneDl" class="hidden">
        <div class="v38-leave-grid">
          <div class="v38-field">
            <label for="v38DlSize">Размер файла</label>
            <input type="number" step="any" min="0" id="v38DlSize" value="100">
          </div>
          <div class="v38-field">
            <label for="v38DlSizeUnit">Единица</label>
            <select id="v38DlSizeUnit">
              <option value="MB">МБ (1024 КБ)</option>
              <option value="GB" selected>ГБ (1024 МБ)</option>
              <option value="TB">ТБ (1024 ГБ)</option>
            </select>
          </div>
          <div class="v38-field">
            <label for="v38DlSpeed">Скорость канала</label>
            <input type="number" step="any" min="0.1" id="v38DlSpeed" value="100">
          </div>
          <div class="v38-field">
            <label for="v38DlSpeedUnit">Единица скорости</label>
            <select id="v38DlSpeedUnit">
              <option value="Mbps" selected>Мбит/с</option>
              <option value="MBs">МБ/с</option>
            </select>
          </div>
        </div>
        <div class="v38-conv-res" id="v38DlRes">—</div>
        <div class="small muted" style="margin-bottom:6px;">Справочник (1 ГБ = 1024 МБ, чистая скорость без потерь протокола):</div>
        <div class="v38-tbl-wrap">
          <table class="v38-tbl" id="v38DlRefTbl">
            <thead><tr><th>Канал</th><th>МБ/с</th><th>10 ГБ</th><th>50 ГБ</th><th>100 ГБ</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  addToolTab('uconv', 'Величины', convPane);

  // Switch between Величины / Скачивание
  convPane.querySelectorAll('[data-v38-ctab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.v38Ctab;
      convPane.querySelectorAll('[data-v38-ctab]').forEach(x => x.classList.toggle('active', x === btn));
      document.getElementById('v38PaneUnits').classList.toggle('hidden', m !== 'units');
      document.getElementById('v38PaneDl').classList.toggle('hidden', m !== 'dl');
    });
  });

  // Exact offline unit definitions (to base SI or special handler)
  const CATS = {
    length: {
      name: 'Длина', base: 'м',
      units: { mm: ['мм', 0.001], cm: ['см', 0.01], m: ['м', 1], km: ['км', 1000], in: ['дюйм (in)', 0.0254], ft: ['фут (ft)', 0.3048], yd: ['ярд (yd)', 0.9144], mi: ['миля (mi)', 1609.344] }
    },
    mass: {
      name: 'Масса', base: 'кг',
      units: { mg: ['мг', 1e-6], g: ['г', 0.001], kg: ['кг', 1], t: ['т', 1000], oz: ['унция (oz)', 0.028349523125], lb: ['фунт (lb)', 0.45359237] }
    },
    volume: {
      name: 'Объём', base: 'л',
      units: { mm3: ['мм³', 1e-6], cm3: ['см³ (мл)', 0.001], l: ['дм³ (л)', 1], m3: ['м³', 1000], gal: ['галлон (US)', 3.785411784] }
    },
    area: {
      name: 'Площадь', base: 'м²',
      units: { mm2: ['мм²', 1e-6], cm2: ['см²', 1e-4], m2: ['м²', 1], sotka: ['сотка', 100], ha: ['га', 10000], km2: ['км²', 1e6] }
    },
    force: {
      name: 'Сила', base: 'Н',
      units: { N: ['Н (ньютон)', 1], kN: ['кН', 1000], kgf: ['кгс', 9.80665], lbf: ['lbf', 4.4482216152605] }
    },
    power: {
      name: 'Мощность', base: 'Вт',
      units: { W: ['Вт', 1], kW: ['кВт', 1000], MW: ['МВт', 1e6], hp: ['л.с. (метр.)', 735.49875] }
    },
    energy: {
      name: 'Энергия', base: 'Дж',
      units: { J: ['Дж', 1], kJ: ['кДж', 1000], MJ: ['МДж', 1e6], Wh: ['Вт·ч', 3600], kWh: ['кВт·ч', 3600000], cal: ['кал', 4.184], kcal: ['ккал', 4184] }
    },
    pressure: {
      name: 'Давление', base: 'Па',
      units: { Pa: ['Па', 1], kPa: ['кПа', 1000], MPa: ['МПа', 1e6], bar: ['бар', 1e5], atm: ['атм', 101325], mmHg: ['мм рт. ст.', 133.322387] }
    },
    speed: {
      name: 'Скорость', base: 'м/с',
      units: { ms: ['м/с', 1], kmh: ['км/ч', 1 / 3.6], mph: ['миль/ч', 0.44704], kn: ['узел (kn)', 1852 / 3600] }
    },
    temp: {
      name: 'Температура', special: true,
      units: { C: ['°C'], F: ['°F'], K: ['K'] }
    },
    time: {
      name: 'Время', base: 'с',
      units: { ms: ['мс', 0.001], s: ['с', 1], min: ['мин', 60], h: ['ч', 3600], d: ['сут', 86400] }
    },
    data: {
      name: 'Данные (1024)', base: 'байт', note: 'Двоичная приставка: 1 КБ = 1024 байт, 1 МБ = 1024 КБ, 1 ГБ = 1024 МБ, 1 ТБ = 1024 ГБ.',
      units: { bit: ['бит', 0.125], B: ['байт', 1], KB: ['КБ', 1024], MB: ['МБ', 1048576], GB: ['ГБ', 1073741824], TB: ['ТБ', 1099511627776] }
    },
    anglefreq: {
      name: 'Углы', base: 'град',
      units: { deg: ['град (°)', 1], rad: ['рад', 180 / Math.PI] }
    },
    freq: {
      name: 'Частота', base: 'Гц',
      units: { Hz: ['Гц', 1], kHz: ['кГц', 1e3], MHz: ['МГц', 1e6], GHz: ['ГГц', 1e9] }
    }
  };

  function fmtNum(n) {
    if (!Number.isFinite(n)) return '—';
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (abs >= 1e9 || (abs > 0 && abs < 1e-6)) return n.toExponential(4);
    return Number(n.toFixed(abs >= 100 ? 3 : abs >= 1 ? 4 : 6)).toString();
  }

  function convertTemp(val, from, to) {
    let c = val;
    if (from === 'F') c = (val - 32) * (5 / 9);
    else if (from === 'K') c = val - 273.15;
    if (to === 'C') return c;
    if (to === 'F') return c * (9 / 5) + 32;
    return c + 273.15;
  }

  const catSel = document.getElementById('v38CatSel');
  const fromSel = document.getElementById('v38FromSel');
  const toSel = document.getElementById('v38ToSel');
  const valIn = document.getElementById('v38ValIn');

  catSel.innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');

  function populateUnits() {
    const cat = CATS[catSel.value];
    const entries = Object.entries(cat.units);
    const opts = entries.map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
    fromSel.innerHTML = opts;
    toSel.innerHTML = opts;
    if (entries.length > 1) toSel.selectedIndex = 1;
    document.getElementById('v38ConvNote').textContent = cat.note || '';
    updateConv();
  }

  function updateConv() {
    const cat = CATS[catSel.value];
    const val = parseFloat(valIn.value);
    const f = fromSel.value, t = toSel.value;
    if (!Number.isFinite(val)) {
      document.getElementById('v38ConvRes').textContent = '—';
      return;
    }
    const res = cat.special
      ? convertTemp(val, f, t)
      : (val * cat.units[f][1]) / cat.units[t][1];
    document.getElementById('v38ConvRes').textContent = `${fmtNum(val)} ${cat.units[f][0]} = ${fmtNum(res)} ${cat.units[t][0]}`;

    const tbody = document.querySelector('#v38AllUnitsTbl tbody');
    tbody.innerHTML = Object.entries(cat.units).map(([k, u]) => {
      const v = cat.special ? convertTemp(val, f, k) : (val * cat.units[f][1]) / u[1];
      return `<tr><td>${u[0]}</td><td><strong>${fmtNum(v)}</strong></td></tr>`;
    }).join('');
  }

  catSel.addEventListener('change', populateUnits);
  fromSel.addEventListener('change', updateConv);
  toSel.addEventListener('change', updateConv);
  valIn.addEventListener('input', updateConv);
  document.getElementById('v38UnitSwap').addEventListener('click', () => {
    const tmp = fromSel.value; fromSel.value = toSel.value; toSel.value = tmp;
    updateConv();
  });
  populateUnits();

  // Download speed calculator
  function fmtDur(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '—';
    const s = Math.round(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h} ч ${m} мин ${r} с`;
    if (m > 0) return `${m} мин ${r} с`;
    return `${r} с`;
  }

  function updateDl() {
    const size = Math.max(0, parseFloat(document.getElementById('v38DlSize').value) || 0);
    const su = document.getElementById('v38DlSizeUnit').value;
    const sp = Math.max(0.01, parseFloat(document.getElementById('v38DlSpeed').value) || 0.01);
    const spu = document.getElementById('v38DlSpeedUnit').value;

    const bytes = size * (su === 'TB' ? 1099511627776 : su === 'GB' ? 1073741824 : 1048576);
    const bps = spu === 'MBs' ? sp * 1048576 : (sp * 1e6) / 8;
    const sec = bytes / bps;
    const mbs = bps / 1048576;
    document.getElementById('v38DlRes').textContent = `${fmtDur(sec)} (${mbs.toFixed(1)} МБ/с)`;
  }

  ['v38DlSize', 'v38DlSizeUnit', 'v38DlSpeed', 'v38DlSpeedUnit'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateDl);
    document.getElementById(id).addEventListener('change', updateDl);
  });
  updateDl();

  // Fill reference table
  const dlBody = document.querySelector('#v38DlRefTbl tbody');
  dlBody.innerHTML = [10, 50, 100, 300, 1000].map(mbps => {
    const bps = (mbps * 1e6) / 8;
    const mbs = (bps / 1048576).toFixed(1);
    const t10 = fmtDur((10 * 1073741824) / bps);
    const t50 = fmtDur((50 * 1073741824) / bps);
    const t100 = fmtDur((100 * 1073741824) / bps);
    return `<tr><td><strong>${mbps} Мбит/с</strong></td><td>${mbs}</td><td>${t10}</td><td>${t50}</td><td>${t100}</td></tr>`;
  }).join('');
})();


/* === v4.5 FEATURES === */
(function initV45Features() {
  // =========================================================================
  // 1. УТИЛИТЫ: Настраиваемое Избранное + Поиск + Сворачиваемый каталог
  // =========================================================================
  const FAV_KEY = 'ph_v45_fav_tools';
  const ALL_UTILS = [
    // В дорогу и на каждый день
    { id: 'worldmap',  cat: 'daily', label: 'Карта (Мир / Смоленск / СПб / Метро)', view: 'worldmap' },
    { id: 'translate', cat: 'daily', label: 'Переводчик RU / EN / FR',              view: 'translate' },
    { id: 'leave',     cat: 'daily', label: 'Во сколько выйти',                     tool: 'leave' },
    { id: 'pwgen',     cat: 'daily', label: 'Пароли (11 симв.)',         view: 'pwgen' },
    { id: 'qr',        cat: 'daily', label: 'QR-коды (создать / скан)',             view: 'qr' },
    // Инженерия и код
    { id: 'pcb3d',     cat: 'eng',   label: '3D-плата и 2D-лаба',             view: 'pcb3d' },
    { id: 'calc3d',    cat: 'eng',   label: '3D CAD (Bambu Lab A1)',                tool: 'calc3d' },
    { id: 'algo',      cat: 'eng',   label: 'Алгоритмы',        tool: 'algo' },
    { id: 'circuit',   cat: 'eng',   label: 'Схема (головоломка)',                  tool: 'circuit' },
    { id: 'pad',       cat: 'eng',   label: 'Геймпад',            tool: 'pad' },
    // Справочники и расчёты
    { id: 'uconv',     cat: 'calc',  label: 'Величины (14) и скачивание',           tool: 'uconv' },
    { id: 'grades',    cat: 'calc',  label: 'Оценки',                   tool: 'grades' },
    { id: 'pomo',      cat: 'calc',  label: 'Таймер учёбы (Помодоро)',              tool: 'pomo' },
    { id: 'pct',       cat: 'calc',  label: 'Проценты',                             tool: 'pct' },
    { id: 'sound',     cat: 'calc',  label: 'Звук',                         tool: 'sound' },
    { id: 'note',      cat: 'calc',  label: 'Черновик',                             tool: 'note' }
  ];
  const CAT_LABELS = {
    daily: 'В дорогу и на каждый день',
    eng:   'Инженерия и код',
    calc:  'Справочники и расчёты'
  };

  function loadFavs() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_KEY) || 'null');
      if (Array.isArray(arr) && arr.length) return arr.filter(id => ALL_UTILS.some(u => u.id === id));
    } catch (_) {}
    return ['worldmap', 'translate', 'pwgen', 'qr'];
  }
  let favs = loadFavs();
  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (_) {}
  }

  function openUtil(u) {
    if (!u) return;
    if (u.view) {
      const nb = document.querySelector(`[data-nav="${u.view}"]`); if (nb) nb.click();
    } else if (u.tool) {
      const tab = document.querySelector(`#toolTabs [data-tool="${u.tool}"]`);
      if (tab) tab.click();
    }
  }

  const toolsSec = document.getElementById('view-tools');
  const toolTabs = document.getElementById('toolTabs');
  if (toolsSec && toolTabs && !document.getElementById('v45UtilsHub')) {
    const oldBar = document.getElementById('v36QuickBar');
    if (oldBar) oldBar.classList.add('hidden');

    const hub = document.createElement('div');
    hub.id = 'v45UtilsHub';
    hub.innerHTML = `
      <div class="small muted" style="font-weight:700;margin-bottom:5px;">Избранное</div>
      <div class="v45-fav-grid" id="v45FavGrid"></div>
      <details class="v36-fold" id="v45CatalogFold" style="margin-bottom:8px;">
        <summary>Все утилиты и закрепление (${ALL_UTILS.length})</summary>
        <div style="padding-top:6px;">
          <input type="search" class="v45-util-search" id="v45UtilSearch" placeholder="Поиск по утилитам..." autocomplete="off">
          <div id="v45CatContainer"></div>
        </div>
      </details>
    `;
    toolsSec.insertBefore(hub, toolTabs);

    function renderFavs() {
      const grid = document.getElementById('v45FavGrid');
      if (!grid) return;
      if (!favs.length) {
        grid.innerHTML = '<div class="small muted" style="grid-column:1/-1;text-align:center;padding:6px;">Нет закреплённых утилит — открой список ниже и нажми «Закрепить».</div>';
        return;
      }
      grid.innerHTML = favs.map(id => {
        const u = ALL_UTILS.find(x => x.id === id);
        if (!u) return '';
        const short = u.label.split(' (')[0];
        return `<button type="button" class="v45-fav-card" data-v45-open="${u.id}">${short}</button>`;
      }).join('');
      grid.querySelectorAll('[data-v45-open]').forEach(btn => {
        btn.addEventListener('click', () => openUtil(ALL_UTILS.find(x => x.id === btn.dataset.v45Open)));
      });
    }

    function renderCatalog() {
      const cont = document.getElementById('v45CatContainer');
      const q = (document.getElementById('v45UtilSearch').value || '').trim().toLowerCase();
      if (!cont) return;
      let html = '';
      Object.entries(CAT_LABELS).forEach(([catKey, catName]) => {
        const items = ALL_UTILS.filter(u => u.cat === catKey && (!q || u.label.toLowerCase().includes(q)));
        if (!items.length) return;
        html += `<details class="v36-fold" ${q ? 'open' : ''} style="margin-top:6px;">
          <summary>${catName} (${items.length})</summary>
          <div class="v45-cat-list">
            ${items.map(u => {
              const pinned = favs.includes(u.id);
              return `<div class="v45-util-row">
                <button type="button" class="v45-util-open" data-v45-open="${u.id}">${u.label}</button>
                <button type="button" class="v45-pin-btn ${pinned ? 'pinned' : ''}" data-v45-pin="${u.id}">${pinned ? 'В избранном' : 'Закрепить'}</button>
              </div>`;
            }).join('')}
          </div>
        </details>`;
      });
      cont.innerHTML = html || '<div class="small muted" style="padding:6px;">Ничего не найдено</div>';
      cont.querySelectorAll('[data-v45-open]').forEach(btn => {
        btn.addEventListener('click', () => openUtil(ALL_UTILS.find(x => x.id === btn.dataset.v45Open)));
      });
      cont.querySelectorAll('[data-v45-pin]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.v45Pin;
          if (favs.includes(id)) favs = favs.filter(x => x !== id);
          else favs.push(id);
          saveFavs();
          renderFavs();
          renderCatalog();
        });
      });
    }

    document.getElementById('v45UtilSearch').addEventListener('input', renderCatalog);
    renderFavs();
    renderCatalog();
  }

  // =========================================================================
  // 2. СБОРЩИК 3D-ПЛАТ ПК (#pcb3d): «Показать пример с нуля» (6 шагов)
  // =========================================================================
  const pcbPresetBtn = document.getElementById('pcbPresetBtn');
  if (pcbPresetBtn && !document.getElementById('v45PcbDemoBtn')) {
    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.id = 'v45PcbDemoBtn';
    demoBtn.className = 'ls-btn ls-btn-sm ls-btn-primary';
    demoBtn.textContent = 'Показать пример с нуля';
    pcbPresetBtn.insertAdjacentElement('afterend', demoBtn);

    const demoBox = document.createElement('div');
    demoBox.id = 'v45PcbDemoBox';
    demoBox.className = 'v45-demo-box hidden';
    demoBox.innerHTML = `
      <div class="v45-demo-head">
        <span id="v45DemoStepLbl">Шаг 1/6: Питание</span>
        <button type="button" class="ls-btn ls-btn-sm" id="v45DemoClose">Закрыть</button>
      </div>
      <div class="v45-demo-msg" id="v45DemoMsg"></div>
      <div class="ls-row" style="gap:6px;">
        <button type="button" class="ls-btn ls-btn-sm" id="v45DemoPrev">Назад</button>
        <button type="button" class="ls-btn ls-btn-sm ls-btn-primary" id="v45DemoNext">Далее</button>
        <button type="button" class="ls-btn ls-btn-sm" id="v45DemoAuto">Авто</button>
        <button type="button" class="ls-btn ls-btn-sm" id="v45DemoReset">Сброс</button>
      </div>
    `;
    const pcbStage = document.querySelector('#pcbPane3d .pcb-stage');
    if (pcbStage) pcbStage.insertAdjacentElement('beforebegin', demoBox);

    const STEPS = [
      { title: 'Шаг 1/6: Питание', msg: 'Ставим <strong>24-pin БП</strong>, <strong>VRM</strong> и <strong>Конденсатор</strong>. Они превращают 12 В блока питания в стабильное низковольтное питание для платы и сглаживают скачки.', status: 'Демо 1/6: Питание подключено (24-pin → VRM → Конденсатор)' },
      { title: 'Шаг 2/6: Тактирование', msg: 'Ставим <strong>Кварц (100 МГц)</strong>. Он задаёт опорный ритм, по которому синхронно тикают шины и контроллеры процессора.', status: 'Демо 2/6: Тактовый генератор 100 МГц запущен' },
      { title: 'Шаг 3/6: Прошивка старта', msg: 'Ставим <strong>BIOS</strong> и <strong>Чипсет</strong>. При нажатии кнопки питания BIOS первым просыпается и запускает самопроверку железа (POST).', status: 'Демо 3/6: BIOS и Чипсет готовы к POST' },
      { title: 'Шаг 4/6: Процессор и охлаждение', msg: 'Ставим <strong>CPU</strong>, наносим <strong>Термопасту</strong> и крепим <strong>Кулер</strong>. Без пасты и кулера процессор быстро перегреется и сработает защита БП.', status: 'Демо 4/6: CPU установлен и охлаждён' },
      { title: 'Шаг 5/6: Память и видео', msg: 'Ставим <strong>RAM</strong> и <strong>GPU</strong>, пропаиваем быстрые шины. Оперативка держит запущенные программы, а видеокарта выводит картинку на экран.', status: 'Демо 5/6: RAM и GPU подключены по шинам' },
      { title: 'Шаг 6/6: Накопитель и сеть', msg: 'Ставим <strong>NVMe SSD</strong> и <strong>Сеть</strong> → <strong>POST пройден — ПК запущен!</strong> Все импульсы бегут по дорожкам, температура в норме.', status: 'POST пройден — ПК запущен и охлаждён! Импульсы в норме', finalize: true }
    ];

    let stepIdx = 0, autoTimer = 0;
    function applyDemoStep(i) {
      stepIdx = Math.max(0, Math.min(STEPS.length - 1, i));
      const s = STEPS[stepIdx];
      document.getElementById('v45DemoStepLbl').textContent = s.title;
      document.getElementById('v45DemoMsg').innerHTML = s.msg;
      const pill = document.getElementById('pcbStatusPill');
      if (pill) pill.textContent = s.status;
      if (s.finalize) {
        pcbPresetBtn.click();
      } else if (stepIdx === 0) {
        const clr = document.getElementById('pcbClearBtn');
        if (clr) clr.click();
        if (pill) pill.textContent = s.status;
      }
    }

    demoBtn.addEventListener('click', () => {
      demoBox.classList.remove('hidden');
      applyDemoStep(0);
    });
    document.getElementById('v45DemoClose').addEventListener('click', () => {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; }
      demoBox.classList.add('hidden');
    });
    document.getElementById('v45DemoPrev').addEventListener('click', () => applyDemoStep(stepIdx - 1));
    document.getElementById('v45DemoNext').addEventListener('click', () => applyDemoStep(stepIdx + 1));
    document.getElementById('v45DemoReset').addEventListener('click', () => {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; }
      applyDemoStep(0);
    });
    document.getElementById('v45DemoAuto').addEventListener('click', () => {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; return; }
      applyDemoStep(0);
      autoTimer = setInterval(() => {
        if (stepIdx >= STEPS.length - 1) { clearInterval(autoTimer); autoTimer = 0; return; }
        applyDemoStep(stepIdx + 1);
      }, 1800);
    });
  }

  // =========================================================================
  // 3. CREATE: Цепочка целей (1–4) + 1-строчные подсказки станков
  // =========================================================================
  const crStage = document.querySelector('#ghPaneCreate .cr-stage');
  if (crStage && !document.getElementById('v45CrGoals')) {
    const GOAL_KEY = 'ph_v45_cr_goals';
    let goals = [false, false, false, false];
    try {
      const saved = JSON.parse(localStorage.getItem(GOAL_KEY) || 'null');
      if (Array.isArray(saved) && saved.length === 4) goals = saved.map(Boolean);
    } catch (_) {}
    function saveGoals() { try { localStorage.setItem(GOAL_KEY, JSON.stringify(goals)); } catch (_) {} }

    const GOAL_TEXTS = [
      '1. Получи первый слиток через Печь',
      '2. Построй рабочую линию с конвейером',
      '3. Подключи Паровой двигатель (+SU)',
      '4. Закрой 3 заказа фабрики'
    ];

    const gBox = document.createElement('div');
    gBox.id = 'v45CrGoals';
    gBox.className = 'v45-goals-box';
    crStage.insertAdjacentElement('beforebegin', gBox);

    function renderGoals() {
      const doneCount = goals.filter(Boolean).length;
      gBox.innerHTML = `<div class="small muted" style="font-weight:700;margin-bottom:3px;">Цели фабрики: ${doneCount}/4</div>` +
        GOAL_TEXTS.map((t, i) => `<div class="v45-goal-row ${goals[i] ? 'done' : ''}" data-g="${i}"><span>${goals[i] ? '[OK]' : '[ ]'} ${t}</span></div>`).join('');
      gBox.querySelectorAll('[data-g]').forEach(row => {
        row.addEventListener('click', () => {
          const i = Number(row.dataset.g);
          goals[i] = !goals[i];
          saveGoals(); renderGoals();
        });
      });
    }
    renderGoals();

    // Auto-complete goals when pressing v35 Create buttons
    const hintBar = document.createElement('div');
    hintBar.id = 'v45CrHintBar';
    hintBar.className = 'v45-hint-bar';
    hintBar.textContent = 'Подсказка: нажми на любой станок или элемент ниже, чтобы увидеть вход → выход и нагрузку SU.';
    crStage.insertAdjacentElement('afterend', hintBar);

    const TOOL_HINTS = {
      belt:    'Конвейер: перемещает детали по направлению стрелки · 4 SU',
      wheel:   'Водяное колесо: источник вращения · +256 SU',
      motor:   'Мотор: мощный привод линии · +512 SU',
      gear_s:  'Шестерня (М): передаёт вращение · RPM ×1',
      gear_l:  'Шестерня (Б): снижает скорость, меняет передачу · RPM ×0.5',
      shaft:   'Вал: прямая передача вращения · 0 SU',
      feeder:  'Питатель: подаёт сырую руду на конвейер · 16 SU',
      crusher: 'Дробилка: руда → дроблёная руда · 64 SU',
      press:   'Пресс: слиток → железный лист · 64 SU',
      output:  'Выход: принимает готовые детали в заказ · 0 SU'
    };
    const crPal = document.getElementById('crPalette');
    if (crPal) {
      crPal.addEventListener('click', e => {
        const b = e.target.closest('[data-cr-tool]');
        if (!b) return;
        const k = b.dataset.crTool;
        if (TOOL_HINTS[k]) hintBar.textContent = TOOL_HINTS[k];
        if (k === 'belt' && !goals[1]) { goals[1] = true; saveGoals(); renderGoals(); }
      });
    }
    const fBtn = document.getElementById('crAddFurnace');
    if (fBtn) fBtn.addEventListener('click', () => { hintBar.textContent = 'Печь: руда → слиток · добавлено в цех'; });
    const mBtn = document.getElementById('crAddMixer');
    if (mBtn) mBtn.addEventListener('click', () => { hintBar.textContent = 'Миксер: слитки → латунный сплав'; });
    const sBtn = document.getElementById('crAddSteam');
    if (sBtn) sBtn.addEventListener('click', () => { hintBar.textContent = 'Паровой двигатель: +128 SU к мощности цеха'; if (!goals[2]) { goals[2] = true; saveGoals(); renderGoals(); } });
    const bBtn = document.getElementById('crRunBatchBtn');
    if (bBtn) bBtn.addEventListener('click', () => { if (!goals[0]) { goals[0] = true; saveGoals(); renderGoals(); } });
  }

  // =========================================================================
  // 4. КАРТЫ ГОРОДОВ: Шпаргалка вокзалов СПб + режим работы метро + фильтр
  // =========================================================================
  const mapGuide = document.getElementById('v37MapGuide');
  if (mapGuide && !document.getElementById('v45CityCheat')) {
    const cheat = document.createElement('details');
    cheat.id = 'v45CityCheat';
    cheat.className = 'v36-fold';
    cheat.innerHTML = `
      <summary>Шпаргалка СПб: Вокзал &rarr; Метро &rarr; Центр (05:30–00:30)</summary>
      <div class="small" style="padding:4px 0;line-height:1.5;color:var(--text-2);">
        <div><strong>Московский вокзал</strong> &rarr; Пл. Восстания (Л1) / Маяковская (Л3) &rarr; 1–2 ост. до Невского</div>
        <div><strong>Ладожский вокзал</strong> &rarr; Ладожская (Л4) &rarr; до Спасской / центра ~12 мин</div>
        <div><strong>Финляндский вокзал</strong> &rarr; Пл. Ленина (Л1) &rarr; 1 ост. до Чернышевской</div>
        <div><strong>Балтийский вокзал</strong> &rarr; Балтийская (Л1) &rarr; 1 ост. до Техноложки</div>
        <div><strong>Витебский вокзал</strong> &rarr; Пушкинская (Л1) / Звенигородская (Л5) &rarr; 1 ост. до Садовой</div>
        <div class="muted" style="margin-top:4px;">Метро СПб работает примерно с <strong>05:30 до 00:30</strong>. Где погреться/перекусить: фуд-корты в ТЦ у вокзалов, Севкабель Порт, Бутылка в Новой Голландии, кафе у пл. Ленина и Блонье в Смоленске.</div>
        <div style="margin-top:6px;"><button type="button" class="ls-btn ls-btn-sm ls-btn-primary" id="v45JumpMetroBtn">Открыть Метро СПб</button></div>
      </div>
    `;
    mapGuide.insertAdjacentElement('afterend', cheat);
    document.getElementById('v45JumpMetroBtn').addEventListener('click', () => {
      if (window.v36OpenMapMode) window.v36OpenMapMode('metro');
    });
  }

  // =========================================================================
  // 5. ПЕРЕВОДЧИК: Честный пример формата CSV/JSON до 40 000+ записей
  // =========================================================================
  const dictSt = document.getElementById('dictExtStatus');
  if (dictSt && !document.getElementById('v45DictFmtHint')) {
    const fmt = document.createElement('div');
    fmt.id = 'v45DictFmtHint';
    fmt.className = 'v45-fmt-hint';
    fmt.innerHTML = 'Пример импорта (до 40 000+ слов):<br>JSON: [["дом","house","maison","быт"]]<br>CSV: дом,house,maison,быт';
    dictSt.insertAdjacentElement('afterend', fmt);
  }
})();

})();


/* === v4.6 FEATURES === */
(function initV46Features() {

/* === v4.6.2 FEATURES === */
(function initV462Features() {
  const UGROUP_KEY = 'ph_v462_util_groups';
  const OLD_UGROUP_KEY = 'ph_v46_util_groups';
  const CALC_HIST_KEY = 'ph_v462_calc_hist';

  // Safe recursive-descent expression parser (NO eval, NO new Function)
  function evalSafeExpr(raw) {
    const cleaned = String(raw || '')
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/sqrt\(/gi, '√(');
    if (!cleaned) return { ok: false, err: 'Пустое выражение' };
    if (/[^0-9+\-*/^()%√.]/.test(cleaned)) {
      return { ok: false, err: 'Недопустимый символ' };
    }

    let pos = 0;
    const len = cleaned.length;

    function peek() { return cleaned[pos]; }
    function consume() { return cleaned[pos++]; }

    function parseExpr() {
      let left = parseTerm();
      while (pos < len && (peek() === '+' || peek() === '-')) {
        const op = consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (pos < len && (peek() === '*' || peek() === '/')) {
        const op = consume();
        const right = parsePower();
        if (op === '/') {
          if (right === 0) throw new Error('Деление на ноль');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parsePower() {
      let base = parseUnary();
      if (pos < len && peek() === '^') {
        consume();
        const exp = parsePower(); // right-associative
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      if (pos < len && peek() === '+') { consume(); return parseUnary(); }
      if (pos < len && peek() === '-') { consume(); return -parseUnary(); }
      if (pos < len && peek() === '√') {
        consume();
        const v = parseUnary();
        if (v < 0) throw new Error('Корень из отрицательного числа');
        return Math.sqrt(v);
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let v = parsePrimary();
      while (pos < len && peek() === '%') {
        consume();
        v = v / 100;
      }
      return v;
    }

    function parsePrimary() {
      if (peek() === '(') {
        consume();
        const v = parseExpr();
        if (peek() !== ')') throw new Error('Не закрыта скобка');
        consume();
        return v;
      }
      const start = pos;
      let dots = 0;
      while (pos < len && ((peek() >= '0' && peek() <= '9') || peek() === '.')) {
        if (peek() === '.') dots++;
        if (dots > 1) throw new Error('Лишняя точка в числе');
        consume();
      }
      if (pos === start || cleaned.slice(start, pos) === '.') {
        throw new Error('Ожидалось число');
      }
      const num = Number(cleaned.slice(start, pos));
      if (!Number.isFinite(num)) throw new Error('Некорректное число');
      return num;
    }

    try {
      const val = parseExpr();
      if (pos !== len) return { ok: false, err: 'Лишние символы в конце' };
      if (!Number.isFinite(val)) return { ok: false, err: 'Результат не конечен' };
      return { ok: true, value: val };
    } catch (e) {
      return { ok: false, err: e.message || 'Ошибка выражения' };
    }
  }

  function fmtCalc(n) {
    if (!Number.isFinite(n)) return 'Ошибка';
    if (Math.abs(n) < 1e-12) return '0';
    const rounded = Number(n.toFixed(10));
    return rounded.toString();
  }

  function gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) { const t = a % b; a = b; b = t; }
    return a || 1;
  }

  // Expose parser & fraction helper for self-check/debugging
  window._v462EvalSafe = evalSafeExpr;
  window._v462CalcFrac = function(a, b, op, c, d) {
    a = Math.trunc(Number(a)); b = Math.trunc(Number(b));
    c = Math.trunc(Number(c)); d = Math.trunc(Number(d));
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || !Number.isFinite(d)) {
      return { ok: false, err: 'Введи целые числа' };
    }
    if (b === 0 || d === 0) return { ok: false, err: 'Знаменатель не может быть 0' };
    let num = 0, den = 1;
    if (op === '+') { num = a * d + c * b; den = b * d; }
    else if (op === '-') { num = a * d - c * b; den = b * d; }
    else if (op === '*') { num = a * c; den = b * d; }
    else if (op === '/') {
      if (c === 0) return { ok: false, err: 'Деление на ноль' };
      num = a * d; den = b * c;
    } else return { ok: false, err: 'Неизвестная операция' };
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    const rn = num / g;
    const rd = den / g;
    const dec = Number((rn / rd).toFixed(4)).toString();
    const whole = Math.trunc(rn / rd);
    const rem = Math.abs(rn % rd);
    let exact = rd === 1 ? `${rn}` : `${rn}/${rd}`;
    let mixed = '';
    if (rd !== 1 && Math.abs(rn) > rd) {
      mixed = `${whole} ${rem}/${rd}`;
    }
    return { ok: true, num: rn, den: rd, g, exact, mixed, dec };
  };

  // -------------------------------------------------------------------------
  // Build merged hub switcher bar & new panes (Calculator, Fractions)
  // -------------------------------------------------------------------------
  const toolsSec = document.getElementById('view-tools');
  const toolTabs = document.getElementById('toolTabs');
  if (!toolsSec || !toolTabs) return;

  // Hide old hub containers if any
  ['v45UtilsHub', 'v36QuickBar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  // Hub bar right after #toolTabs
  let hubBar = document.getElementById('v462HubBar');
  if (!hubBar) {
    hubBar = document.createElement('div');
    hubBar.id = 'v462HubBar';
    hubBar.className = 'hidden';
    toolTabs.insertAdjacentElement('afterend', hubBar);
  }

  // New panes: Calculator & Fractions
  const paneCalc = document.createElement('div');
  paneCalc.id = 'v462PaneCalc';
  paneCalc.className = 'tool-pane hidden';
  paneCalc.innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Калькулятор</span>
        <span class="small muted">безопасный парсер (без eval)</span>
      </div>
      <div class="v462-calc-screen">
        <input id="v462CalcInput" class="v462-calc-input" type="text" inputmode="text" placeholder="(2+3)*4^2" aria-label="Выражение" autocomplete="off">
        <div id="v462CalcRes" class="v462-calc-res">0</div>
      </div>
      <div class="small muted" id="v462CalcErr" style="min-height:18px;margin-bottom:6px;"></div>
      <div class="v462-keypad">
        <button type="button" class="v462-key op" data-k="(">(</button>
        <button type="button" class="v462-key op" data-k=")">)</button>
        <button type="button" class="v462-key op" data-k="^">^</button>
        <button type="button" class="v462-key op" data-k="√(">√</button>
        <button type="button" class="v462-key" data-k="7">7</button>
        <button type="button" class="v462-key" data-k="8">8</button>
        <button type="button" class="v462-key" data-k="9">9</button>
        <button type="button" class="v462-key op" data-k="/">/</button>
        <button type="button" class="v462-key" data-k="4">4</button>
        <button type="button" class="v462-key" data-k="5">5</button>
        <button type="button" class="v462-key" data-k="6">6</button>
        <button type="button" class="v462-key op" data-k="*">*</button>
        <button type="button" class="v462-key" data-k="1">1</button>
        <button type="button" class="v462-key" data-k="2">2</button>
        <button type="button" class="v462-key" data-k="3">3</button>
        <button type="button" class="v462-key op" data-k="-">-</button>
        <button type="button" class="v462-key" data-k="0">0</button>
        <button type="button" class="v462-key" data-k=".">.</button>
        <button type="button" class="v462-key op" data-k="%">%</button>
        <button type="button" class="v462-key op" data-k="+">+</button>
      </div>
      <button type="button" class="v462-primary-btn" id="v462CalcEq">Посчитать (=)</button>
      <div class="v462-sec-row">
        <button type="button" class="v462-sec-btn" id="v462CalcBack">Стереть</button>
        <button type="button" class="v462-sec-btn" id="v462CalcClear">Очистить</button>
        <button type="button" class="v462-sec-btn" id="v462CalcClearHist">Сброс истории</button>
      </div>
      <div class="v462-hist" id="v462CalcHist"></div>
    </div>
  `;
  hubBar.insertAdjacentElement('afterend', paneCalc);

  const paneFrac = document.createElement('div');
  paneFrac.id = 'v462PaneFrac';
  paneFrac.className = 'tool-pane hidden';
  paneFrac.innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Дроби</span>
        <span class="small muted">сокращение НОД и смешанное число</span>
      </div>
      <div class="v462-frac-row">
        <div class="v462-frac-box">
          <input id="v462Fa" type="number" step="1" value="1" aria-label="Числитель первой дроби">
          <div class="v462-frac-bar"></div>
          <input id="v462Fb" type="number" step="1" value="2" aria-label="Знаменатель первой дроби">
        </div>
        <select id="v462Fop" class="v462-frac-op" aria-label="Операция">
          <option value="+">+</option>
          <option value="-">-</option>
          <option value="*">*</option>
          <option value="/">/</option>
        </select>
        <div class="v462-frac-box">
          <input id="v462Fc" type="number" step="1" value="1" aria-label="Числитель второй дроби">
          <div class="v462-frac-bar"></div>
          <input id="v462Fd" type="number" step="1" value="3" aria-label="Знаменатель второй дроби">
        </div>
      </div>
      <button type="button" class="v462-primary-btn" id="v462FracBtn">Посчитать</button>
      <div class="v462-sec-row">
        <button type="button" class="v462-sec-btn" data-fpre="1,2,+,1,3">1/2 + 1/3</button>
        <button type="button" class="v462-sec-btn" data-fpre="3,4,+,5,4">3/4 + 5/4</button>
        <button type="button" class="v462-sec-btn" id="v462FracReset">Сброс</button>
      </div>
      <div class="v462-frac-out" id="v462FracOut">
        <div class="v462-frac-big" id="v462FracBig">5/6 (0.8333)</div>
        <div class="small muted" id="v462FracSub">НОД сокращения: 1</div>
      </div>
    </div>
  `;
  paneCalc.insertAdjacentElement('afterend', paneFrac);

  // Add one primary button inside #tool-leave (Выход) if not already there
  const leaveTimeline = document.getElementById('v38LeaveTimeline');
  if (leaveTimeline && !document.getElementById('v462LeaveCopyBtn')) {
    const lbtn = document.createElement('button');
    lbtn.type = 'button';
    lbtn.id = 'v462LeaveCopyBtn';
    lbtn.className = 'v462-primary-btn';
    lbtn.style.marginTop = '10px';
    lbtn.textContent = 'Скопировать выход';
    lbtn.addEventListener('click', () => {
      const txt = (document.getElementById('v38LeaveBig') || {}).textContent || '';
      const sub = (document.getElementById('v38LeaveSub') || {}).textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${txt} (${sub})`).catch(() => {});
      }
      const old = lbtn.textContent;
      lbtn.textContent = 'Скопировано';
      setTimeout(() => { lbtn.textContent = old; }, 1200);
    });
    leaveTimeline.insertAdjacentElement('afterend', lbtn);
  }

  // Calculator history & events
  function loadCalcHist() {
    try { return JSON.parse(localStorage.getItem(CALC_HIST_KEY) || '[]').slice(0, 10); } catch (_) { return []; }
  }
  function saveCalcHist(list) {
    try { localStorage.setItem(CALC_HIST_KEY, JSON.stringify(list.slice(0, 10))); } catch (_) {}
  }
  function renderCalcHist() {
    const box = document.getElementById('v462CalcHist');
    if (!box) return;
    const list = loadCalcHist();
    if (!list.length) {
      box.innerHTML = '<div class="small muted">История пуста</div>';
      return;
    }
    box.innerHTML = list.map(h =>
      `<button type="button" class="v462-hist-item" data-hexpr="${h.expr.replace(/"/g, '&quot;')}"><span>${h.expr}</span><strong>= ${h.res}</strong></button>`
    ).join('');
    box.querySelectorAll('[data-hexpr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('v462CalcInput');
        if (inp) { inp.value = btn.dataset.hexpr; runCalc(false); }
      });
    });
  }
  function runCalc(saveHist) {
    const inp = document.getElementById('v462CalcInput');
    const resEl = document.getElementById('v462CalcRes');
    const errEl = document.getElementById('v462CalcErr');
    if (!inp || !resEl || !errEl) return;
    const expr = inp.value.trim();
    if (!expr) { resEl.textContent = '0'; errEl.textContent = ''; return; }
    const out = evalSafeExpr(expr);
    if (!out.ok) {
      errEl.textContent = out.err;
      resEl.textContent = '—';
      return;
    }
    const fmt = fmtCalc(out.value);
    errEl.textContent = '';
    resEl.textContent = fmt;
    if (saveHist) {
      const list = loadCalcHist().filter(x => x.expr !== expr);
      list.unshift({ expr, res: fmt });
      saveCalcHist(list);
      renderCalcHist();
    }
  }
  paneCalc.querySelectorAll('[data-k]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById('v462CalcInput');
      if (inp) { inp.value += btn.dataset.k; inp.focus(); }
    });
  });
  document.getElementById('v462CalcEq').addEventListener('click', () => runCalc(true));
  document.getElementById('v462CalcInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); runCalc(true); }
  });
  document.getElementById('v462CalcBack').addEventListener('click', () => {
    const inp = document.getElementById('v462CalcInput');
    if (inp) inp.value = inp.value.slice(0, -1);
  });
  document.getElementById('v462CalcClear').addEventListener('click', () => {
    const inp = document.getElementById('v462CalcInput');
    if (inp) inp.value = '';
    document.getElementById('v462CalcRes').textContent = '0';
    document.getElementById('v462CalcErr').textContent = '';
  });
  document.getElementById('v462CalcClearHist').addEventListener('click', () => {
    saveCalcHist([]);
    renderCalcHist();
  });
  renderCalcHist();

  // Fractions events
  function runFrac() {
    const a = document.getElementById('v462Fa').value;
    const b = document.getElementById('v462Fb').value;
    const op = document.getElementById('v462Fop').value;
    const c = document.getElementById('v462Fc').value;
    const d = document.getElementById('v462Fd').value;
    const big = document.getElementById('v462FracBig');
    const sub = document.getElementById('v462FracSub');
    const r = window._v462CalcFrac(a, b, op, c, d);
    if (!r.ok) {
      big.textContent = r.err;
      sub.textContent = '';
      return;
    }
    big.textContent = r.den === 1 ? `${r.exact}` : `${r.exact} (${r.dec})`;
    const parts = [];
    if (r.mixed) parts.push(`Смешанное: ${r.mixed}`);
    parts.push(`НОД: ${r.g}`);
    if (r.den === 1) parts.push(`Десятичная: ${r.dec}`);
    sub.textContent = parts.join(' · ');
  }
  document.getElementById('v462FracBtn').addEventListener('click', runFrac);
  paneFrac.querySelectorAll('[data-fpre]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [a, b, op, c, d] = btn.dataset.fpre.split(',');
      document.getElementById('v462Fa').value = a;
      document.getElementById('v462Fb').value = b;
      document.getElementById('v462Fop').value = op;
      document.getElementById('v462Fc').value = c;
      document.getElementById('v462Fd').value = d;
      runFrac();
    });
  });
  document.getElementById('v462FracReset').addEventListener('click', () => {
    document.getElementById('v462Fa').value = 1;
    document.getElementById('v462Fb').value = 2;
    document.getElementById('v462Fop').value = '+';
    document.getElementById('v462Fc').value = 1;
    document.getElementById('v462Fd').value = 3;
    runFrac();
  });
  runFrac();

  // -------------------------------------------------------------------------
  // Merged Hubs Definitions
  // -------------------------------------------------------------------------
  const HUBS = {
    conv: {
      title: 'Конвертер',
      tabs: [
        { key: 'units', label: 'Величины (14)' },
        { key: 'dl',    label: 'Скачивание' },
        { key: 'base',  label: 'Базовый' }
      ]
    },
    clock: {
      title: 'Часы',
      tabs: [
        { key: 'pomo', label: 'Таймер' },
        { key: 'sw',   label: 'Секундомер' }
      ]
    },
    logic: {
      title: 'Логика и таблицы',
      tabs: [
        { key: 'logic', label: 'Алгебра логики' },
        { key: 'truth', label: 'Таблицы истинности' }
      ]
    },
    math: {
      title: 'Мат. калькулятор',
      tabs: [
        { key: 'calc', label: 'Калькулятор' },
        { key: 'frac', label: 'Дроби' },
        { key: 'pct',  label: 'Проценты' },
        { key: 'quad', label: 'Квадратные' },
        { key: 'base', label: 'Системы' }
      ]
    }
  };

  function hideAllToolPanes() {
    document.querySelectorAll('#view-tools .tool-pane').forEach(p => {
      p.classList.add('hidden');
      p.classList.remove('active');
    });
  }

  function showPaneById(id) {
    hideAllToolPanes();
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('hidden');
      el.classList.add('active');
    }
  }

  function openHub(hubKey, tabKey) {
    const hub = HUBS[hubKey];
    if (!hub) return;
    const activeKey = tabKey || hub.tabs[0].key;
    hubBar.classList.remove('hidden');
    hubBar.innerHTML = `
      <div class="v462-hub-top">
        <span class="v462-hub-title">${hub.title}</span>
        <button type="button" class="v462-sec-btn" style="min-height:34px;padding:4px 10px;font-size:12px;" id="v462HubClose">Закрыть</button>
      </div>
      <div class="v462-hub-tabs">
        ${hub.tabs.map(t => `<button type="button" class="v462-hub-tab${t.key === activeKey ? ' active' : ''}" data-htab="${t.key}">${t.label}</button>`).join('')}
      </div>
    `;
    document.getElementById('v462HubClose').addEventListener('click', () => {
      hubBar.classList.add('hidden');
      hideAllToolPanes();
    });
    hubBar.querySelectorAll('[data-htab]').forEach(btn => {
      btn.addEventListener('click', () => openHub(hubKey, btn.dataset.htab));
    });

    if (hubKey === 'conv') {
      if (activeKey === 'units' || activeKey === 'dl') {
        showPaneById('tool-uconv');
        const ctab = document.querySelector(`[data-v38-ctab="${activeKey}"]`);
        if (ctab) ctab.click();
      } else {
        showPaneById('tool-conv');
      }
    } else if (hubKey === 'clock') {
      showPaneById(activeKey === 'sw' ? 'tool-sw' : 'tool-pomo');
    } else if (hubKey === 'logic') {
      showPaneById(activeKey === 'truth' ? 'tool-truth' : 'tool-logic');
    } else if (hubKey === 'math') {
      if (activeKey === 'calc') showPaneById('v462PaneCalc');
      else if (activeKey === 'frac') showPaneById('v462PaneFrac');
      else if (activeKey === 'pct') showPaneById('tool-pct');
      else if (activeKey === 'quad') showPaneById('tool-quad');
      else if (activeKey === 'base') showPaneById('tool-base');
    }
    hubBar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  window._v462OpenHub = openHub;

  // Hide hub bar when user manually clicks a regular #toolTabs button
  toolTabs.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) {
      hubBar.classList.add('hidden');
      paneCalc.classList.add('hidden');
      paneFrac.classList.add('hidden');
    }
  });


  // -------------------------------------------------------------------------
  // v4.6.3: Clean Mobile App Utilities Menu + Fullscreen Tool View + ← Утилиты
  // -------------------------------------------------------------------------
  const V462_UTILS = [
    // Избранное
    { id: 'worldmap',  label: 'Карта и метро',     sub: 'Смоленск, СПб, Метро 73',       view: 'worldmap',  def: 'fav' },
    { id: 'translate', label: 'Переводчик',        sub: 'RU / EN / FR, 2 668 слов',      view: 'translate', def: 'fav' },
    { id: 'pwgen',     label: 'Пароли (11 симв.)', sub: 'Надёжный генератор офлайн',     view: 'pwgen',     def: 'fav' },
    { id: 'qr',        label: 'QR-коды',           sub: 'Создание QR без интернета',     view: 'qr',        def: 'fav' },
    // Нужное
    { id: 'conv',      label: 'Конвертер',         sub: 'Величины (14), скачивание',     hub: 'conv',       def: 'need' },
    { id: 'leave',     label: 'Во сколько выйти',  sub: 'Расчёт выхода и запаса',        tool: 'leave',     def: 'need' },
    { id: 'clock',     label: 'Часы',              sub: 'Таймер учёбы и секундомер',     hub: 'clock',      def: 'need' },
    { id: 'math',      label: 'Мат. калькулятор',  sub: 'Парсер, дроби, %, корни',       hub: 'math',       def: 'need' },
    { id: 'logic',     label: 'Логика и таблицы',  sub: 'Алгебра логики и истинность',   hub: 'logic',      def: 'need' },
    { id: 'grades',    label: 'Оценки',            sub: 'Средний балл и до оценки',      tool: 'grades',    def: 'need' },
    // Обычные (свёрнута по умолчанию; все редкие сохранены!)
    { id: 'pcb3d',     label: '3D-плата и 2D-лаба', sub: 'Схемы цепей и физика ПК',      view: 'pcb3d',     def: 'reg' },
    { id: 'calc3d',    label: 'Калькулятор 3D',     sub: 'Вес, время и цена печати',      tool: 'calc3d',    def: 'reg' },
    { id: 'algo',      label: 'Алгоритмы',          sub: 'Сортировки и поиск пути',       algo: true,        def: 'reg' },
    { id: 'circuit',   label: 'Схема',              sub: 'Головоломка плиток 4×4 / 5×5',  tool: 'circuit',   def: 'reg' },
    { id: 'sound',     label: 'Звук',               sub: 'Фоновый шум для фокуса',        tool: 'sound',     def: 'reg' },
    { id: 'pad',       label: 'Геймпад',            sub: 'Проверка кнопок и стиков',      tool: 'pad',       def: 'reg' },
    { id: 'breath',    label: 'Дыхание',            sub: 'Таймер ровного дыхания',        tool: 'breath',    def: 'reg' },
    { id: 'walk',      label: 'Прогулки',           sub: 'Учёт маршрутов и времени',      tool: 'walk',      def: 'reg' },
    { id: 'sleep',     label: 'Сон',                sub: 'Расчёт циклов и подъёма',       tool: 'sleep',     def: 'reg' },
    { id: 'stats',     label: 'Рекорды',            sub: 'Сводка личной статистики',      tool: 'stats',     def: 'reg' },
    { id: 'note',      label: 'Черновик',           sub: 'Быстрые заметки на ходу',       tool: 'note',      def: 'reg' },
    { id: 'projects',  label: 'Проекты',            sub: 'Список текущих задач',          tool: 'projects',  def: 'reg' },
    { id: 'rand',      label: 'Рандомайзер',        sub: 'Числа, монетка, жребий',        tool: 'rand',      def: 'reg' },
    { id: 'cal',       label: 'Календарь',          sub: 'Месяц и быстрые даты',          tool: 'cal',       def: 'reg' }
  ];

  // Ensure fullscreen header bar inside #view-tools
  let toolHdr = document.getElementById('v463ToolHeader');
  if (!toolHdr) {
    toolHdr = document.createElement('div');
    toolHdr.id = 'v463ToolHeader';
    toolHdr.className = 'hidden';
    toolHdr.innerHTML = `
      <button type="button" class="v463-back-btn" id="v463BackBtn">← Утилиты</button>
      <span class="v463-tool-title" id="v463ToolTitle">Утилита</span>
    `;
    toolsSec.insertBefore(toolHdr, toolsSec.firstChild);
  }

  // External view back button helper (when opening Карта/Переводчик/Пароли/QR/3D-плата/Алгоритмы from Утилиты)
  function attachExtBackBar(viewEl) {
    if (!viewEl) return;
    let bar = viewEl.querySelector('.v463-ext-back');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'v463-ext-back';
      bar.style.cssText = 'margin:0 0 8px 0;padding:0;';
      bar.innerHTML = '<button type="button" class="v463-back-btn">← Утилиты</button>';
      bar.querySelector('button').addEventListener('click', () => {
        const tb = document.querySelector('[data-nav="tools"]');
        if (tb) tb.click();
        showUtilsMenu();
      });
      viewEl.insertBefore(bar, viewEl.firstChild);
    }
  }

  let listWrap = document.getElementById('v46UtilsList');
  if (!listWrap) {
    listWrap = document.createElement('div');
    listWrap.id = 'v46UtilsList';
    toolsSec.insertBefore(listWrap, toolTabs);
  }

  function showUtilsMenu() {
    toolHdr.classList.add('hidden');
    hubBar.classList.add('hidden');
    hideAllToolPanes();
    listWrap.classList.remove('hidden');
    try { toolsSec.scrollTop = 0; window.scrollTo(0, 0); } catch (_) {}
  }
  window._v463ShowUtilsMenu = showUtilsMenu;

  document.getElementById('v463BackBtn').addEventListener('click', showUtilsMenu);

  // Override hub close button to return cleanly to menu
  const origOpenHub = openHub;
  openHub = function(hubKey, tabKey) {
    listWrap.classList.add('hidden');
    toolHdr.classList.remove('hidden');
    const titleEl = document.getElementById('v463ToolTitle');
    if (titleEl && HUBS[hubKey]) titleEl.textContent = HUBS[hubKey].title;
    origOpenHub(hubKey, tabKey);
    const closeBtn = document.getElementById('v462HubClose');
    if (closeBtn) closeBtn.style.display = 'none';
    try { toolsSec.scrollTop = 0; window.scrollTo(0, 0); } catch (_) {}
  };
  window._v462OpenHub = openHub;

  function loadUtilGroups() {
    const base = {};
    V462_UTILS.forEach(u => { base[u.id] = u.def; });
    try {
      const saved = JSON.parse(localStorage.getItem(UGROUP_KEY) || localStorage.getItem(OLD_UGROUP_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        V462_UTILS.forEach(u => {
          if (saved[u.id] === 'fav' || saved[u.id] === 'need' || saved[u.id] === 'reg') {
            base[u.id] = saved[u.id];
          }
        });
      }
    } catch (_) {}
    return base;
  }
  const utilGroups = loadUtilGroups();
  function saveUtilGroups() {
    try { localStorage.setItem(UGROUP_KEY, JSON.stringify(utilGroups)); } catch (_) {}
  }

  function openUtil(u) {
    if (!u) return;
    if (u.view) {
      hubBar.classList.add('hidden');
      const nb = document.querySelector(`[data-nav="${u.view}"]`); if (nb) nb.click();
      attachExtBackBar(document.getElementById('view-' + u.view));
      try { window.scrollTo(0, 0); } catch (_) {}
    } else if (u.hub) {
      openHub(u.hub);
    } else if (u.algo) {
      hubBar.classList.add('hidden');
      const lb = document.querySelector('[data-nav="leisure"]'); if (lb) lb.click();
      const algoBtn = document.querySelector('#lsTabs [data-ls-tab="algo"]');
      if (algoBtn) { algoBtn.style.display = ''; algoBtn.click(); }
      attachExtBackBar(document.getElementById('view-leisure'));
      try { window.scrollTo(0, 0); } catch (_) {}
    } else if (u.tool) {
      listWrap.classList.add('hidden');
      hubBar.classList.add('hidden');
      toolHdr.classList.remove('hidden');
      document.getElementById('v463ToolTitle').textContent = u.label;
      const tab = document.querySelector(`#toolTabs [data-tool="${u.tool}"]`);
      if (tab) {
        tab.click();
      } else {
        showPaneById(`tool-${u.tool}`);
      }
      // Make sure only the target tool pane is visible
      showPaneById(`tool-${u.tool}`);
      if (u.tool === 'calc3d' && window._v29RenderCad) requestAnimationFrame(() => window._v29RenderCad());
      try { toolsSec.scrollTop = 0; window.scrollTo(0, 0); } catch (_) {}
    }
  }
  window._v463OpenUtilById = id => openUtil(V462_UTILS.find(x => x.id === id));

  const TIERS = [
    { key: 'fav',  title: 'Избранное', fold: false },
    { key: 'need', title: 'Нужное',    fold: false },
    { key: 'reg',  title: 'Обычные',   fold: true }
  ];

  function renderRows(items) {
    if (!items.length) {
      return '<div class="small muted" style="padding:4px 6px;">Пусто — перенеси сюда любую утилиту кнопками справа.</div>';
    }
    return `<div class="v46-tier-list">${items.map(u => `
      <div class="v46-u-row">
        <button type="button" class="v46-u-open" data-v462-open="${u.id}">
          <span class="v46-u-open-title">${u.label}</span>
          <span class="v463-u-sub">${u.sub}</span>
        </button>
        <div class="v46-u-tier-seg" role="group" aria-label="Группа">
          <button type="button" class="v46-tbtn ${utilGroups[u.id] === 'fav' ? 'active' : ''}" data-v462-set="${u.id}:fav">Избр.</button>
          <button type="button" class="v46-tbtn ${utilGroups[u.id] === 'need' ? 'active' : ''}" data-v462-set="${u.id}:need">Нужн.</button>
          <button type="button" class="v46-tbtn ${utilGroups[u.id] === 'reg' ? 'active' : ''}" data-v462-set="${u.id}:reg">Обыч.</button>
        </div>
      </div>`).join('')}</div>`;
  }

  function renderUtilTiers() {
    const regDetails = document.getElementById('v462RegFold');
    const keepRegOpen = regDetails ? regDetails.open : false;

    listWrap.innerHTML = TIERS.map(t => {
      const items = V462_UTILS.filter(u => utilGroups[u.id] === t.key);
      if (t.fold) {
        return `<details id="v462RegFold" class="v462-reg-fold"${keepRegOpen ? ' open' : ''}>
          <summary>${t.title} (${items.length}) — раскрыть</summary>
          ${renderRows(items)}
        </details>`;
      }
      return `<div>
        <div class="v46-tier-head">${t.title} (${items.length})</div>
        ${renderRows(items)}
      </div>`;
    }).join('');

    listWrap.querySelectorAll('[data-v462-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        openUtil(V462_UTILS.find(x => x.id === btn.dataset.v462Open));
      });
    });
    listWrap.querySelectorAll('[data-v462-set]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [id, tier] = btn.dataset.v462Set.split(':');
        utilGroups[id] = tier;
        saveUtilGroups();
        renderUtilTiers();
      });
    });
  }
  renderUtilTiers();
  // Always start on the clean menu view (hide all tool panes!)
  showUtilsMenu();

})();


  // -------------------------------------------------------------------------
  // 2. WIKI: Simplify header by folding filter chips into <details>
  // -------------------------------------------------------------------------
  const wikiGrade = document.getElementById('wikiGradeSeg');
  if (wikiGrade && !wikiGrade.closest('details.v46-wiki-fold')) {
    const det = document.createElement('details');
    det.className = 'v46-wiki-fold';
    const sum = document.createElement('summary');
    sum.textContent = 'Фильтры и разделы';
    det.appendChild(sum);
    const parent = wikiGrade.parentNode;
    parent.insertBefore(det, wikiGrade);
    det.appendChild(wikiGrade);
    // Also tuck subject filter bar if adjacent
    const nextEl = det.nextElementSibling;
    if (nextEl && (nextEl.id === 'wikiSubjSeg' || nextEl.classList.contains('wiki-filters'))) {
      det.appendChild(nextEl);
    }
    const nextEl2 = det.nextElementSibling;
    if (nextEl2 && (nextEl2.id === 'wikiSubjSeg' || nextEl2.classList.contains('wiki-filters'))) {
      det.appendChild(nextEl2);
    }
  }

  // -------------------------------------------------------------------------
  // 3. MAP: Remove world map UI completely, keep Смоленск | Питер | Метро СПб
  //    Default to Метро СПб + add quick popular station buttons
  // -------------------------------------------------------------------------
  const wmView = document.getElementById('view-worldmap');
  if (wmView) {
    const titleEl = wmView.querySelector('.v33-head-title');
    if (titleEl) titleEl.textContent = 'Карты (офлайн)';
    const layerTabs = document.getElementById('wmLayerTabs');
    if (layerTabs) {
      // Hide world map layer buttons
      layerTabs.querySelectorAll('[data-wm-layer]').forEach(b => b.remove());
      const spbBtn = layerTabs.querySelector('[data-v36-omap="spb"]');
      if (spbBtn) spbBtn.textContent = 'Питер';
    }
    const wmSearchRow = document.getElementById('wmSearchInput')?.closest('.ls-row');
    if (wmSearchRow) wmSearchRow.classList.add('hidden');
    const wmHits = document.getElementById('wmCityHits');
    if (wmHits) wmHits.classList.add('hidden');
    const wmStage = wmView.querySelector('.v33-map-stage');
    if (wmStage) wmStage.classList.add('hidden');
    const wmStatus = document.getElementById('wmStatus');
    if (wmStatus) wmStatus.classList.add('hidden');
    const wmNote = wmView.querySelector('.v33-note-box');
    if (wmNote) wmNote.classList.add('hidden');

    // Add quick popular SPb Metro stations inside router box
    const routerBox = document.getElementById('v37MetroRouter');
    if (routerBox && !document.getElementById('v46QuickSt')) {
      const qs = document.createElement('div');
      qs.id = 'v46QuickSt';
      qs.className = 'v46-quick-st';
      const pops = ['Девяткино', 'Площадь Восстания', 'Невский проспект', 'Адмиралтейская', 'Сенная площадь', 'Ладожская'];
      qs.innerHTML = '<span class="small muted" style="width:100%;font-weight:700;">Популярные станции (тап → в «Куда», Shift/долгий или повторно → «Откуда»):</span>' +
        pops.map(n => `<button type="button" data-v46-st="${n}">${n}</button>`).join('');
      routerBox.appendChild(qs);
      let fillFrom = true;
      qs.querySelectorAll('[data-v46-st]').forEach(b => {
        b.addEventListener('click', () => {
          const inp = document.getElementById(fillFrom ? 'v37FromInput' : 'v37ToInput');
          if (inp) inp.value = b.dataset.v46St;
          fillFrom = !fillFrom;
        });
      });
    }

    // Activate Метро СПб by default on first open
    setTimeout(() => {
      const metroBtn = document.querySelector('[data-v36-omap="metro"]');
      if (metroBtn) metroBtn.click();
    }, 80);
  }

  // -------------------------------------------------------------------------
  // 4. FREEFORM 2D CIRCUIT LAB inside #pcbPane2d
  // -------------------------------------------------------------------------
  const pane2d = document.getElementById('pcbPane2d');
  if (pane2d && !document.getElementById('v46ClabEditor')) {
    const legacyStage = pane2d.querySelector('.clab-stage');
    if (legacyStage) legacyStage.classList.add('hidden');

    const PARTS = [
      { id: 'bat',   name: 'БП / Батарейка', sym: 'U',  role: 'Даёт напряжение (3.3 / 5 / 12 В). В реальном ПК это блок питания и линии VRM, питающие процессор, память и видеокарту.' },
      { id: 'gnd',   name: 'Земля (GND)',    sym: 'GND',role: 'Общий «минус» схемы (0 В). В ПК вся материнская плата использует общий слой земли для возврата тока.' },
      { id: 'res',   name: 'Резистор',       sym: 'R',  role: 'Ограничивает ток по закону Ома (I = U / R). В ПК защищает светодиоды, входы микросхем и задаёт режимы работы транзисторов.' },
      { id: 'led',   name: 'Светодиод (LED)',sym: 'LED',role: 'Светится при прямом токе (~1.8–2.1 В). Без резистора сгорит! В ПК это индикаторы питания, диска и подсветка.' },
      { id: 'sw',    name: 'Выключатель',    sym: 'SW', role: 'Размыкает или замыкает цепь тапом. В ПК по такому принципу работают кнопка Power, концевики и переключатели.' },
      { id: 'cap',   name: 'Конденсатор',    sym: 'C',  role: 'Накапливает заряд и сглаживает провалы напряжения. В ПК десятки конденсаторов возле CPU убирают пульсации питания.' },
      { id: 'diode', name: 'Диод',           sym: 'D',  role: 'Пропускает ток только в одну сторону. В ПК защищает плату от обратной полярности и выпрямляет ток в блоке питания.' },
      { id: 'npn',   name: 'Транзистор NPN', sym: 'Q',  role: 'Электронный ключ: слабый сигнал управляет сильным током. Миллиарды транзисторов в CPU образуют логические 0 и 1.' },
      { id: 'ind',   name: 'Катушка / Дроссель', sym: 'L', role: 'Сглаживает скачки тока магнитным полем. В ПК крупные квадратные дроссели вокруг CPU — основа стабильного VRM.' }
    ];

    const editor = document.createElement('div');
    editor.id = 'v46ClabEditor';
    editor.innerHTML = `
      <div class="v46-clab-tools" id="v46ClabModes">
        <button type="button" class="active" data-clab-mode="place">Ставить / Двигать</button>
        <button type="button" data-clab-mode="wire">Провод</button>
        <button type="button" data-clab-mode="del">Удалить</button>
        <button type="button" id="v46ClabClear">Очистить</button>
      </div>
      <div class="ls-row" style="gap:8px;align-items:center;">
        <span class="small muted">Напряжение БП:</span>
        <select id="v46ClabVolt" class="ls-input" style="width:auto;min-height:40px;">
          <option value="3.3">3.3 В</option>
          <option value="5" selected>5 В</option>
          <option value="12">12 В</option>
        </select>
        <span class="small muted">Резистор:</span>
        <select id="v46ClabOhm" class="ls-input" style="width:auto;min-height:40px;">
          <option value="100">100 Ом</option>
          <option value="220" selected>220 Ом</option>
          <option value="470">470 Ом</option>
          <option value="1000">1 кОм</option>
          <option value="4700">4.7 кОм</option>
        </select>
      </div>
      <canvas id="v46ClabCanvas"></canvas>
      <div class="pcb-telemetry">
        <div class="pcb-tel-box"><strong id="v46I">0.0 мА</strong><span>Ток I = U / R</span></div>
        <div class="pcb-tel-box"><strong id="v46U">0.0 В</strong><span>Напряжение U</span></div>
        <div class="pcb-tel-box"><strong id="v46P">0.00 Вт</strong><span>Мощность P = U·I</span></div>
      </div>
      <div class="v46-clab-explain" id="v46ClabExplain">Выбери деталь ниже и тапни по сетке. В режиме «Провод» тапай по двум деталям, чтобы соединить их. Тап по Выключателю переключает ВКЛ/ВЫКЛ.</div>
      <div class="v46-clab-parts" id="v46ClabParts">
        ${PARTS.map((p, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-clab-part="${p.id}">${p.sym} · ${p.name}</button>`).join('')}
      </div>
      <div class="small muted" style="font-weight:700;margin-top:4px;">Готовые примеры (как в реальном ПК):</div>
            <details class="v36-fold" id="v461ClabGuide" style="margin-top:8px;">
        <summary>Гайд по 2D-схемам и физике ПК</summary>
        <div class="small" style="padding:6px 0 2px;line-height:1.5;display:flex;flex-direction:column;gap:8px;">
          <div><strong>Как управлять:</strong> выбери деталь ниже и тапни по сетке. Режим <strong>«Ставить / Двигать»</strong> перетаскивает детали. Режим <strong>«Провод»</strong> соединяет две детали тапами. Тап по <strong>Выключателю</strong> переключает ON/OFF. Режим <strong>«Удалить»</strong> убирает деталь и её провода.</div>
          <div><strong>3 главные формулы:</strong><br>
            &bull; Закон Ома: <code>I = U / R</code> (ток = напряжение / сопротивление)<br>
            &bull; Мощность нагрева: <code>P = U &middot; I</code> (Ватты)<br>
            &bull; Безопасный ток светодиода (LED): <code>~10–20 мА</code> (всегда ставь резистор!)
          </div>
          <div><strong>Шпаргалка по 9 деталям в ПК:</strong><br>
            &bull; <strong>БП (U):</strong> линии 3.3 / 5 / 12 В питают плату и процессор.<br>
            &bull; <strong>Земля (GND):</strong> общий 0 В для возврата тока.<br>
            &bull; <strong>Резистор (R):</strong> ограничивает ток, защищает LED и входы микросхем.<br>
            &bull; <strong>LED:</strong> индикатор питания/диска (горит от 1.8–2.1 В).<br>
            &bull; <strong>Выключатель (SW):</strong> размыкает/замыкает цепь (как кнопка Power).<br>
            &bull; <strong>Конденсатор (C):</strong> накапливает заряд и сглаживает провалы у CPU.<br>
            &bull; <strong>Диод (D):</strong> пропускает ток в одну сторону (защита от обратной полярности).<br>
            &bull; <strong>Транзистор (Q):</strong> ключ, основа логических <code>0</code> и <code>1</code> в CPU.<br>
            &bull; <strong>Катушка / Дроссель (L):</strong> сглаживает скачки тока (основа VRM).
          </div>
          <div><strong>3 пошаговых эксперимента:</strong>
            <div class="ls-row" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:6px;">
              <button type="button" class="ls-btn ls-btn-sm" data-clab-preset="led">Эксперимент 1: Защити LED резистором (5 В, 220 Ом → 13.6 мА)</button>
              <button type="button" class="ls-btn ls-btn-sm" data-clab-preset="rc">Эксперимент 2: Сгладь пульсации питания CPU (RC/LC-фильтр)</button>
              <button type="button" class="ls-btn ls-btn-sm" data-clab-preset="npn">Эксперимент 3: Собери логический ключ 0/1 на транзисторе</button>
            </div>
          </div>
        </div>
      </details>
      <div class="v46-clab-presets" id="v46ClabPresets">
        <button type="button" data-clab-preset="led">1. Индикатор LED с резистором (защита от перегорания)</button>
        <button type="button" data-clab-preset="rc">2. RC-фильтр питания (сглаживание пульсаций как у CPU)</button>
        <button type="button" data-clab-preset="npn">3. Транзисторный ключ (как один бит 0/1 в процессоре)</button>
      </div>
    `;
    pane2d.insertBefore(editor, pane2d.firstChild);

    const cv = document.getElementById('v46ClabCanvas');
    const ctx = cv.getContext('2d');
    const explainEl = document.getElementById('v46ClabExplain');
    const iEl = document.getElementById('v46I');
    const uEl = document.getElementById('v46U');
    const pEl = document.getElementById('v46P');

    let mode = 'place';
    let selPart = 'bat';
    let nextId = 1;
    let nodes = [];   // { id, type, x, y, on }
    let wires = [];   // { a, b }
    let wireStart = null;
    let dragNode = null;
    let moved = false;

    const getVolt = () => Number(document.getElementById('v46ClabVolt').value) || 5;
    const getOhm = () => Number(document.getElementById('v46ClabOhm').value) || 220;

    function loadPreset(name) {
      nodes = []; wires = []; wireStart = null; nextId = 1;
      const add = (type, x, y, on = true) => { const n = { id: nextId++, type, x, y, on }; nodes.push(n); return n; };
      if (name === 'led') {
        document.getElementById('v46ClabVolt').value = '5';
        document.getElementById('v46ClabOhm').value = '220';
        const b = add('bat', 60, 140), s = add('sw', 145, 75, true), r = add('res', 235, 75), l = add('led', 310, 140), g = add('gnd', 180, 215);
        wires.push({ a: b.id, b: s.id }, { a: s.id, b: r.id }, { a: r.id, b: l.id }, { a: l.id, b: g.id }, { a: g.id, b: b.id });
        explainEl.innerHTML = '<strong>Индикатор LED с резистором:</strong> при 5 В и резисторе 220 Ом ток равен I = (5 - 2) / 220 ≈ <strong>13.6 мА</strong> — светодиод горит ярко и не перегорает. Попробуй убрать резистор или поставить 12 В и посмотри на защиту!';
      } else if (name === 'rc') {
        document.getElementById('v46ClabVolt').value = '3.3';
        document.getElementById('v46ClabOhm').value = '100';
        const b = add('bat', 55, 140), l = add('ind', 135, 80), r = add('res', 225, 80), c = add('cap', 225, 195), g = add('gnd', 110, 210);
        wires.push({ a: b.id, b: l.id }, { a: l.id, b: r.id }, { a: r.id, b: c.id }, { a: c.id, b: g.id }, { a: g.id, b: b.id });
        explainEl.innerHTML = '<strong>RC/LC-фильтр питания (как у CPU):</strong> дроссель сглаживает резкие скачки тока, а конденсатор «подпитывает» нагрузку в микропаузах. Именно так VRM на материнской плате держит стабильные 1.1–3.3 В.';
      } else if (name === 'npn') {
        document.getElementById('v46ClabVolt').value = '5';
        document.getElementById('v46ClabOhm').value = '470';
        const b = add('bat', 55, 140), s = add('sw', 130, 80, true), q = add('npn', 215, 140), r = add('res', 295, 80), l = add('led', 295, 190), g = add('gnd', 150, 225);
        wires.push({ a: b.id, b: s.id }, { a: s.id, b: q.id }, { a: b.id, b: r.id }, { a: r.id, b: l.id }, { a: l.id, b: q.id }, { a: q.id, b: g.id });
        explainEl.innerHTML = '<strong>Транзисторный ключ (1 бит в процессоре):</strong> выключатель открывает базу NPN-транзистора — он замыкает сильную цепь LED (<strong>логическая 1</strong>). Разомкни выключатель — ток прекратится (<strong>логический 0</strong>).';
      }
      recalc();
      draw();
    }

    function recalc() {
      const U = getVolt();
      const hasBat = nodes.some(n => n.type === 'bat');
      const hasGnd = nodes.some(n => n.type === 'gnd');
      const swOff = nodes.some(n => n.type === 'sw' && !n.on);
      const resCount = nodes.filter(n => n.type === 'res').length;
      const ledCount = nodes.filter(n => n.type === 'led').length;
      const closed = hasBat && hasGnd && wires.length >= 2 && !swOff;

      if (!closed) {
        iEl.textContent = '0.0 мА';
        uEl.textContent = '0.0 В';
        pEl.textContent = '0.00 Вт';
        return { closed: false, burn: false, I: 0 };
      }
      const R = resCount > 0 ? resCount * getOhm() : 0;
      const Udrop = ledCount > 0 ? Math.min(U, 2.0) : 0;
      const Ueff = Math.max(0, U - Udrop);
      let burn = false;
      let I = 0; // amps
      if (R === 0) {
        burn = true;
        I = 0.5;
        explainEl.innerHTML = '<strong style="color:#ef4444;">Внимание: короткое замыкание / перегорание!</strong> В замкнутой цепи нет резистора. Добавь <strong>Резистор (R)</strong>, чтобы ограничить ток по закону Ома I = U / R.';
      } else {
        I = Ueff / R;
        if (ledCount > 0 && I > 0.035) {
          burn = true;
          explainEl.innerHTML = `<strong style="color:#ef4444;">Опасный ток для LED (${(I*1000).toFixed(1)} мА)!</strong> Увеличь сопротивление резистора или снизь напряжение БП.`;
        }
      }
      const P = U * I;
      iEl.textContent = `${(I * 1000).toFixed(1)} мА`;
      uEl.textContent = `${U.toFixed(1)} В`;
      pEl.textContent = `${P.toFixed(2)} Вт`;
      return { closed: true, burn, I };
    }

    function draw() {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      ctx.clearRect(0, 0, r.width, r.height);

      // Subtle grid
      ctx.strokeStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
      ctx.lineWidth = 1;
      for (let x = 20; x < r.width; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, r.height); ctx.stroke(); }
      for (let y = 20; y < r.height; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(r.width, y); ctx.stroke(); }

      const st = recalc();

      // Draw wires
      wires.forEach(w => {
        const na = nodes.find(n => n.id === w.a);
        const nb = nodes.find(n => n.id === w.b);
        if (!na || !nb) return;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.strokeStyle = st.burn ? '#ef4444' : (st.closed ? '#22c55e' : '#64748b');
        ctx.lineWidth = st.closed ? 3 : 2;
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach(n => {
        const p = PARTS.find(x => x.id === n.type) || { sym: '?' };
        const isSel = wireStart === n.id;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 20, 0, Math.PI * 2);
        let fill = dark ? '#1e293b' : '#ffffff';
        if (n.type === 'led' && st.closed) fill = st.burn ? '#ef4444' : '#facc15';
        if (n.type === 'sw') fill = n.on ? '#16a34a' : '#475569';
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.strokeStyle = isSel ? '#38bdf8' : (n.type === 'bat' ? '#f97316' : (dark ? '#94a3b8' : '#334155'));
        ctx.stroke();

        ctx.fillStyle = (n.type === 'led' && st.closed && !st.burn) ? '#0f172a' : (dark ? '#f8fafc' : '#0f172a');
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lbl = n.type === 'bat' ? `${getVolt()}V` : (n.type === 'res' ? `${getOhm()}Ω` : (n.type === 'sw' ? (n.on ? 'ON' : 'OFF') : p.sym));
        ctx.fillText(lbl, n.x, n.y);
      });
    }

    function hitNode(x, y) {
      return nodes.find(n => Math.hypot(n.x - x, n.y - y) <= 24) || null;
    }
    function getPos(e) {
      const r = cv.getBoundingClientRect();
      const t = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : e);
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }

    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const pos = getPos(e);
      const hit = hitNode(pos.x, pos.y);
      moved = false;
      if (mode === 'del') {
        if (hit) {
          nodes = nodes.filter(n => n.id !== hit.id);
          wires = wires.filter(w => w.a !== hit.id && w.b !== hit.id);
          draw();
        }
        return;
      }
      if (mode === 'wire') {
        if (!hit) { wireStart = null; draw(); return; }
        if (wireStart === null) { wireStart = hit.id; }
        else if (wireStart !== hit.id) {
          if (!wires.some(w => (w.a === wireStart && w.b === hit.id) || (w.a === hit.id && w.b === wireStart))) {
            wires.push({ a: wireStart, b: hit.id });
          }
          wireStart = null;
        } else { wireStart = null; }
        draw();
        return;
      }
      if (hit) {
        dragNode = hit;
        const p = PARTS.find(x => x.id === hit.type);
        if (p) explainEl.innerHTML = `<strong>${p.name}:</strong> ${p.role}`;
      } else {
        const n = { id: nextId++, type: selPart, x: pos.x, y: pos.y, on: true };
        nodes.push(n);
        const p = PARTS.find(x => x.id === selPart);
        if (p) explainEl.innerHTML = `<strong>${p.name}:</strong> ${p.role}`;
        draw();
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!dragNode) return;
      e.preventDefault(); e.stopPropagation();
      const pos = getPos(e);
      moved = true;
      const r = cv.getBoundingClientRect();
      dragNode.x = Math.max(22, Math.min(r.width - 22, pos.x));
      dragNode.y = Math.max(22, Math.min(r.height - 22, pos.y));
      draw();
    });
    cv.addEventListener('pointerup', e => {
      if (dragNode && !moved && dragNode.type === 'sw') {
        dragNode.on = !dragNode.on;
        draw();
      }
      dragNode = null;
    });
    cv.addEventListener('touchstart', e => { e.stopPropagation(); }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });

    editor.querySelectorAll('[data-clab-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.clabMode;
      wireStart = null;
      editor.querySelectorAll('[data-clab-mode]').forEach(x => x.classList.toggle('active', x === b));
      draw();
    }));
    editor.querySelectorAll('[data-clab-part]').forEach(b => b.addEventListener('click', () => {
      selPart = b.dataset.clabPart;
      mode = 'place';
      editor.querySelectorAll('[data-clab-mode]').forEach(x => x.classList.toggle('active', x.dataset.clabMode === 'place'));
      editor.querySelectorAll('[data-clab-part]').forEach(x => x.classList.toggle('active', x === b));
      const p = PARTS.find(x => x.id === selPart);
      if (p) explainEl.innerHTML = `<strong>${p.name}:</strong> ${p.role}`;
    }));
    editor.querySelectorAll('[data-clab-preset]').forEach(b => b.addEventListener('click', () => loadPreset(b.dataset.clabPreset)));
    document.getElementById('v46ClabClear').addEventListener('click', () => { nodes = []; wires = []; wireStart = null; recalc(); draw(); });
    document.getElementById('v46ClabVolt').addEventListener('change', draw);
    document.getElementById('v46ClabOhm').addEventListener('change', draw);

    document.querySelector('[data-pcblab="2d"]')?.addEventListener('click', () => setTimeout(() => { if (!nodes.length) loadPreset('led'); else draw(); }, 50));
    window.addEventListener('resize', () => { if (!pane2d.classList.contains('hidden')) draw(); });
  }
})();
