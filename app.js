(() => {
'use strict';

const STORE_KEY = 'personal_hub_v8_state';
const MAX_3D = 250;

const $ = id => document.getElementById(id);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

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

/* ---------- Theme & Accent ---------- */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-accent', state.accent);
  const dark = state.theme === 'dark';
  $('themeLabel').textContent = dark ? 'Тёмная' : 'Светлая';
  $('themeIcon').innerHTML = dark
    ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
    : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const themeCol = dark ? '#111317' : '#f4f5f7';
  $('metaTheme').setAttribute('content', themeCol);
  if ($('metaThemeDark')) $('metaThemeDark').setAttribute('content', themeCol);
  if ($('metaThemeLight')) $('metaThemeLight').setAttribute('content', themeCol);
  qsa('#setThemeSeg button').forEach(b => b.classList.toggle('active', b.dataset.settheme === state.theme));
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
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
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
    if (window._v24On3dEnter) window._v24On3dEnter();
  } else {
    if (window._v24On3dLeave) window._v24On3dLeave();
    try { s3d.stop(); } catch (_) {}
  }
  if (name === 'tools' && activeTool === 'calc3d') requestAnimationFrame(() => { if (window._v29RenderCad) window._v29RenderCad(); });
  if (name === 'tools' && activeTool === 'pad') startPadLoop();
  else stopPadLoop();
  if (name === 'leisure') {
    if (window._v32OnLeisureEnter) window._v32OnLeisureEnter();
  } else {
    if (window._v32OnLeisureLeave) window._v32OnLeisureLeave();
  }
  if (name === 'pcb3d') { if (window._v34OnPcbEnter) window._v34OnPcbEnter(); } else { if (window._v34OnPcbLeave) window._v34OnPcbLeave(); }
  if (window._v33OnViewChange) window._v33OnViewChange(name, _prevView);
  if (name === 'home') renderHomeStats();
  if (name === 'wiki') { renderWikiRecent(); renderWiki(); }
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

/* ---------- Sound Generator (Web Audio + Media Session API) ---------- */
const SND_ORDER = ['rain', 'train', 'brown', 'pink', 'white'];
const SND_NAMES = { rain: 'Дождь', train: 'Поезд', brown: 'Коричневый шум', pink: 'Розовый шум', white: 'Белый шум' };
let sndCtx = null, sndGain = null, sndSrc = null, sndFilter = null, sndLfo = null, sndActive = '', sndLastType = 'rain';
let sleepInt = 0, sleepEndTs = 0;
let sndBridgeEl = null, sndBridgeUrl = '';

function ensureSilentBridgeAudio() {
  if (sndBridgeEl) return sndBridgeEl;
  try {
    // 1-second 8kHz mono silent PCM WAV so iOS Safari exposes Lock Screen / Dynamic Island controls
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

function updateSoundMediaSession(type) {
  if (!('mediaSession' in navigator)) return;
  try {
    if (!type) {
      navigator.mediaSession.playbackState = 'none';
      return;
    }
    const title = SND_NAMES[type] || 'Фоновый шум';
    const artUrl = new URL('./icon.png', location.href).href;
    if (typeof MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: 'Личный хаб · Фоновый шум',
        album: 'Офлайн-генератор',
        artwork: [{ src: artUrl, sizes: '512x512', type: 'image/png' }]
      });
    }
    navigator.mediaSession.playbackState = 'playing';
    const cycleSound = (dir) => {
      const idx = SND_ORDER.indexOf(sndActive || sndLastType || 'rain');
      const next = SND_ORDER[(idx + dir + SND_ORDER.length) % SND_ORDER.length];
      playSound(next, true);
    };
    navigator.mediaSession.setActionHandler('play', () => {
      if (!sndActive) playSound(sndLastType || 'rain', true);
    });
    navigator.mediaSession.setActionHandler('pause', () => { stopSound(); });
    navigator.mediaSession.setActionHandler('stop', () => { stopSound(); clearSleepTimer(); });
    navigator.mediaSession.setActionHandler('nexttrack', () => cycleSound(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => cycleSound(-1));
  } catch (e) {}
}

function updateSoundStatusUI() {
  const st = $('sndStatus');
  if (!st) return;
  if (!sndActive) {
    st.textContent = 'Остановлено';
    return;
  }
  const base = `Играет: ${SND_NAMES[sndActive] || sndActive}`;
  if (sleepEndTs > Date.now()) {
    const rem = Math.max(0, Math.ceil((sleepEndTs - Date.now()) / 1000));
    st.textContent = `${base} · сон через ${fmtSec(rem)}`;
  } else {
    st.textContent = base;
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
    const baseGain = (Number($('sndVol').value) / 100) * 0.35;
    const fade = remMs < 15000 ? Math.max(0.01, remMs / 15000) : 1;
    sndGain.gain.value = baseGain * fade;
  }
  updateSoundStatusUI();
}

function stopSound() {
  if (sndSrc) { try { sndSrc.stop(); } catch (e) {} sndSrc.disconnect(); sndSrc = null; }
  if (sndLfo) { try { sndLfo.stop(); } catch (e) {} sndLfo.disconnect(); sndLfo = null; }
  if (sndFilter) { sndFilter.disconnect(); sndFilter = null; }
  if (sndBridgeEl) { try { sndBridgeEl.pause(); } catch (e) {} }
  sndActive = '';
  qsa('#sndButtons button').forEach(b => b.classList.remove('active'));
  updateSoundMediaSession('');
  updateSoundStatusUI();
  if (typeof syncWakeLock === 'function') syncWakeLock();
}

function playSound(type, forcePlay = false) {
  if (!forcePlay && sndActive === type) { stopSound(); return; }
  stopSound();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { $('sndStatus').textContent = 'Web Audio не поддерживается'; return; }
  if (!sndCtx) {
    sndCtx = new AC();
    sndGain = sndCtx.createGain();
    sndGain.connect(sndCtx.destination);
  }
  if (sndCtx.state === 'suspended') sndCtx.resume().catch(() => {});
  const len = sndCtx.sampleRate * 3;
  const buf = sndCtx.createBuffer(1, len, sndCtx.sampleRate);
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
  sndSrc = sndCtx.createBufferSource();
  sndSrc.buffer = buf; sndSrc.loop = true;
  sndFilter = sndCtx.createBiquadFilter();
  if (type === 'rain') { sndFilter.type = 'bandpass'; sndFilter.frequency.value = 1100; sndFilter.Q.value = 0.55; }
  else if (type === 'train') {
    sndFilter.type = 'lowpass'; sndFilter.frequency.value = 260;
    const mod = sndCtx.createGain();
    mod.gain.value = 0.6;
    sndLfo = sndCtx.createOscillator();
    sndLfo.type = 'square'; sndLfo.frequency.value = 1.8;
    const lfoG = sndCtx.createGain(); lfoG.gain.value = 0.25;
    sndLfo.connect(lfoG); lfoG.connect(mod.gain); sndLfo.start();
    sndSrc.connect(sndFilter); sndFilter.connect(mod); mod.connect(sndGain);
  } else {
    sndFilter.type = 'lowpass'; sndFilter.frequency.value = type === 'white' ? 4800 : 1200;
  }
  if (type !== 'train') { sndSrc.connect(sndFilter); sndFilter.connect(sndGain); }
  const vol = Number($('sndVol').value) / 100;
  sndGain.gain.value = vol * 0.35;
  sndSrc.start();
  sndActive = type;
  sndLastType = type;
  const br = ensureSilentBridgeAudio();
  if (br) br.play().catch(() => {});
  updateSoundMediaSession(type);
  qsa('#sndButtons button').forEach(b => b.classList.toggle('active', b.dataset.snd === type));
  updateSoundStatusUI();
  if (typeof syncWakeLock === 'function') syncWakeLock();
  unlock('snd_play');
}
qsa('#sndButtons button').forEach(b => b.addEventListener('click', () => playSound(b.dataset.snd)));
$('sndMuteBtn').addEventListener('click', () => { stopSound(); clearSleepTimer(); });
$('sndVol').addEventListener('input', e => {
  const v = Number(e.target.value);
  $('sndVolVal').textContent = `${v}%`;
  if (sndGain) sndGain.gain.value = (v / 100) * 0.35;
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
const CHEAT_DATA = {
  alg: [
    {
      title: 'Дискриминант и квадратные уравнения (ax² + bx + c = 0)',
      body: `<div class="mono">D = b² − 4ac</div>
        <ul>
          <li><b>D &gt; 0:</b> два корня — <span class="mono">x₁,₂ = (−b ± √D) / (2a)</span></li>
          <li><b>D = 0:</b> один корень — <span class="mono">x = −b / (2a)</span></li>
          <li><b>D &lt; 0:</b> действительных корней нет</li>
        </ul>`
    },
    {
      title: 'Теорема Виета',
      body: `<div class="mono">x₁ + x₂ = −b / a,  x₁ · x₂ = c / a</div>
        <div class="small muted mt-8">Для приведённого уравнения (a = 1): <span class="mono">x₁ + x₂ = −b</span>, <span class="mono">x₁ · x₂ = c</span>.</div>`
    },
    {
      title: 'Неполные квадратные уравнения',
      body: `<ul>
        <li><b>c = 0</b> (<span class="mono">ax² + bx = 0</span>): <span class="mono">x(ax + b) = 0</span> → x₁ = 0, x₂ = −b/a</li>
        <li><b>b = 0</b> (<span class="mono">ax² + c = 0</span>): <span class="mono">x² = −c/a</span> (при −c/a &gt; 0: x = ±√(−c/a))</li>
        <li><b>b = c = 0</b> (<span class="mono">ax² = 0</span>): единственный корень x = 0</li>
      </ul>`
    },
    {
      title: 'Формулы сокращённого умножения (ФСУ)',
      body: `<div class="mono">(a + b)² = a² + 2ab + b²</div>
        <div class="mono">(a − b)² = a² − 2ab + b²</div>
        <div class="mono">a² − b² = (a − b)(a + b)</div>
        <div class="mono">(a ± b)³ = a³ ± 3a²b + 3ab² ± b³</div>
        <div class="mono">a³ ± b³ = (a ± b)(a² ∓ ab + b²)</div>`
    },
    {
      title: 'Свойства степеней и квадратных корней',
      body: `<ul>
        <li><b>Степени:</b> <span class="mono">aᵐ·aⁿ = aᵐ⁺ⁿ</span>, <span class="mono">aᵐ/aⁿ = aᵐ⁻ⁿ</span>, <span class="mono">(aᵐ)ⁿ = aᵐⁿ</span>, <span class="mono">a⁰ = 1</span>, <span class="mono">a⁻ⁿ = 1/aⁿ</span></li>
        <li><b>Корни (a, b ≥ 0):</b> <span class="mono">√(ab) = √a · √b</span>, <span class="mono">√(a/b) = √a / √b</span> (b &gt; 0), <span class="mono">(√a)² = a</span>, <span class="mono">√(a²) = |a|</span></li>
      </ul>`
    },
    {
      title: 'Свойства числовых неравенств',
      body: `<ul>
        <li>Если <span class="mono">a &gt; b</span> и <span class="mono">b &gt; c</span>, то <span class="mono">a &gt; c</span> (транзитивность).</li>
        <li>Прибавление любого числа <span class="mono">c</span> сохраняет знак: <span class="mono">a + c &gt; b + c</span>.</li>
        <li>Умножение на <span class="mono">c &gt; 0</span> сохраняет знак; на <span class="mono">c &lt; 0</span> — <b>меняет знак на противоположный</b>.</li>
        <li>Если <span class="mono">0 &lt; a &lt; b</span>, то <span class="mono">1/a &gt; 1/b</span>.</li>
      </ul>`
    },
    {
      title: 'Базовые графики функций',
      body: `<ul>
        <li><span class="mono">y = kx + b</span> — прямая (k: наклон, b: пересечение с осью Oy).</li>
        <li><span class="mono">y = k/x</span> — гипербола (I и III четв. при k &gt; 0; II и IV при k &lt; 0; x ≠ 0).</li>
        <li><span class="mono">y = x²</span> — парабола (ветви вверх, вершина (0;0), ось симметрии x = 0).</li>
        <li><span class="mono">y = √x</span> — ветвь параболы (x ≥ 0, y ≥ 0, возрастает).</li>
      </ul>`
    }
  ],
  geom: [
    {
      title: 'Все площади фигур',
      body: `<ul>
        <li>Квадрат: <span class="mono">S = a²</span></li>
        <li>Прямоугольник: <span class="mono">S = a · b</span></li>
        <li>Параллелограмм: <span class="mono">S = a · h = a · b · sin α</span></li>
        <li>Треугольник: <span class="mono">S = ½ · a · h = ½ · a · b · sin γ</span></li>
        <li>Прямоугольный треугольник: <span class="mono">S = ½ · a · b</span> (по катетам)</li>
        <li>Ромб: <span class="mono">S = ½ · d₁ · d₂ = a · h</span></li>
        <li>Трапеция: <span class="mono">S = ½ · (a + b) · h</span></li>
      </ul>`
    },
    {
      title: 'Теорема Пифагора и пифагоровы тройки',
      body: `<div class="mono">c² = a² + b²</div>
        <div class="small muted mt-8">Базовые тройки (умножаются на любое k):</div>
        <div class="mono">3–4–5 · 5–12–13 · 8–15–17 · 7–24–25</div>
        <ul class="mt-8">
          <li><b>Равные высоты:</b> <span class="mono">S₁ / S₂ = a₁ / a₂</span>.</li>
          <li><b>Равный угол:</b> <span class="mono">S₁ / S₂ = (a₁b₁) / (a₂b₂)</span>.</li>
        </ul>`
    },
    {
      title: 'Подобие треугольников (3 признака и S₁/S₂)',
      body: `<ul>
        <li><b>1 признак (по 2 углам):</b> два угла одного Δ соответственно равны двум углам другого.</li>
        <li><b>2 признак (по 2 сторонам и углу):</b> две стороны пропорциональны, углы между ними равны.</li>
        <li><b>3 признак (по 3 сторонам):</b> все три стороны пропорциональны с коэффициентом <span class="mono">k</span>.</li>
        <li>Периметры относятся как <span class="mono">P₁/P₂ = k</span>, площади — как <span class="mono">S₁/S₂ = k²</span>.</li>
      </ul>`
    },
    {
      title: 'Тригонометрия (sin, cos, tg, ctg)',
      body: `<div class="mono">sin α = a/c · cos α = b/c · tg α = a/b · ctg α = b/a</div>
        <table class="cheat-table mt-8">
          <tr><th></th><th>30°</th><th>45°</th><th>60°</th></tr>
          <tr><th>sin</th><td class="mono">1/2</td><td class="mono">√2/2</td><td class="mono">√3/2</td></tr>
          <tr><th>cos</th><td class="mono">√3/2</td><td class="mono">√2/2</td><td class="mono">1/2</td></tr>
          <tr><th>tg</th><td class="mono">√3/3</td><td class="mono">1</td><td class="mono">√3</td></tr>
          <tr><th>ctg</th><td class="mono">√3</td><td class="mono">1</td><td class="mono">√3/3</td></tr>
        </table>
        <div class="small muted mt-8">Основное тождество: <span class="mono">sin²α + cos²α = 1</span>.</div>`
    },
    {
      title: 'Окружность: углы и касательная',
      body: `<ul>
        <li><b>Центральный угол</b> равен градусной мере дуги: <span class="mono">∠AOB = ◡AB</span>.</li>
        <li><b>Вписанный угол</b> равен половине дуги: <span class="mono">∠ACB = ½·◡AB</span> (опирающийся на диаметр — 90°).</li>
        <li><b>Касательная</b> перпендикулярна радиусу, проведённому в точку касания; отрезки касательных из одной точки равны.</li>
      </ul>`
    },
    {
      title: 'Четырёхугольники: свойства и признаки',
      body: `<ul>
        <li><b>Параллелограмм:</b> противоположные стороны и углы равны; диагонали делятся точкой пересечения пополам.</li>
        <li><b>Прямоугольник:</b> все углы 90°; диагонали равны.</li>
        <li><b>Ромб:</b> все стороны равны; диагонали перпендикулярны и являются биссектрисами углов.</li>
        <li><b>Квадрат:</b> одновременно прямоугольник и ромб.</li>
      </ul>`
    }
  ],
  phys: [
    {
      title: 'Тепловые явления и КПД',
      body: `<ul>
        <li><b>Нагревание / охлаждение:</b> <span class="mono">Q = c·m·Δt</span> (c — уд. теплоёмкость)</li>
        <li><b>Плавление / кристаллизация:</b> <span class="mono">Q = λ·m</span></li>
        <li><b>Парообразование / конденсация:</b> <span class="mono">Q = L·m</span></li>
        <li><b>Сгорание топлива:</b> <span class="mono">Q = q·m</span></li>
        <li><b>КПД нагревателя:</b> <span class="mono">η = (Aп / Qз) · 100%</span></li>
      </ul>`
    },
    {
      title: 'Электричество: закон Ома, работа, мощность',
      body: `<ul>
        <li><b>Закон Ома для участка цепи:</b> <span class="mono">I = U / R</span> (<span class="mono">U = I·R</span>, <span class="mono">R = U/I</span>)</li>
        <li><b>Сопротивление проводника:</b> <span class="mono">R = ρ · l / S</span></li>
        <li><b>Работа тока:</b> <span class="mono">A = U · I · t = q · U</span></li>
        <li><b>Мощность тока:</b> <span class="mono">P = U · I = I²·R = U²/R</span></li>
        <li><b>Закон Джоуля–Ленца:</b> <span class="mono">Q = I² · R · t</span></li>
      </ul>`
    },
    {
      title: 'Последовательное и параллельное соединение',
      body: `<table class="cheat-table">
        <tr><th>Величина</th><th>Последовательное</th><th>Параллельное</th></tr>
        <tr><th>Ток (I)</th><td class="mono">I = I₁ = I₂</td><td class="mono">I = I₁ + I₂</td></tr>
        <tr><th>Напряжение (U)</th><td class="mono">U = U₁ + U₂</td><td class="mono">U = U₁ = U₂</td></tr>
        <tr><th>Сопротивление (R)</th><td class="mono">R = R₁ + R₂</td><td class="mono">1/R = 1/R₁ + 1/R₂</td></tr>
      </table>
      <div class="small muted mt-8">Для двух параллельных резисторов: <span class="mono">R = (R₁·R₂) / (R₁ + R₂)</span>.</div>`
    },
    {
      title: 'Перевод единиц в СИ',
      body: `<ul>
        <li><b>Масса:</b> 1 г = 0,001 кг · 1 т = 1000 кг</li>
        <li><b>Длина:</b> 1 см = 0,01 м · 1 мм = 0,001 м · 1 км = 1000 м</li>
        <li><b>Площадь:</b> 1 см² = 10⁻⁴ м² · 1 мм² = 10⁻⁶ м²</li>
        <li><b>Энергия / мощность:</b> 1 кДж = 1000 Дж · 1 кВт = 1000 Вт · 1 кВт·ч = 3,6 МДж</li>
      </ul>`
    }
  ],
  chem: [
    {
      title: 'Постоянные валентности и с.о. + расчёт',
      body: `<ul>
        <li><b>I (+1):</b> H, Li, Na, K, Ag (F всегда −1)</li>
        <li><b>II (+2):</b> Be, Mg, Ca, Ba, Zn (O обычно −2)</li>
        <li><b>III (+3):</b> B, Al</li>
      </ul>
      <div class="mono mt-8">V(A) = (V(B) · y) / x   (для AₓBᵧ)</div>
      <div class="small muted">Сумма единиц валентности (или степеней окисления) в нейтральной молекуле равна 0.</div>`
    },
    {
      title: '4 типа оксидов (ЭₓOᵧ)',
      body: `<ul>
        <li><b>Несолеобразующие:</b> CO, NO, N₂O, SiO</li>
        <li><b>Основные:</b> металлы I–II вал. (Na₂O, CaO, MgO)</li>
        <li><b>Кислотные:</b> неметаллы и металлы V–VII вал. (CO₂, SO₂, SO₃, P₂O₅, CrO₃)</li>
        <li><b>Амфотерные:</b> BeO, ZnO, Al₂O₃, Cr₂O₃, Fe₂O₃</li>
      </ul>`
    },
    {
      title: 'Основные кислоты и кислотные остатки',
      body: `<table class="cheat-table">
        <tr><th>Кислота</th><th>Название</th><th>Остаток</th><th>Заряд</th></tr>
        <tr><td class="mono">HCl</td><td>соляная</td><td class="mono">Cl⁻</td><td>−1 (хлорид)</td></tr>
        <tr><td class="mono">HNO₃</td><td>азотная</td><td class="mono">NO₃⁻</td><td>−1 (нитрат)</td></tr>
        <tr><td class="mono">H₂SO₄</td><td>серная</td><td class="mono">SO₄²⁻</td><td>−2 (сульфат)</td></tr>
        <tr><td class="mono">H₂SO₃</td><td>сернистая</td><td class="mono">SO₃²⁻</td><td>−2 (сульфит)</td></tr>
        <tr><td class="mono">H₂CO₃</td><td>угольная</td><td class="mono">CO₃²⁻</td><td>−2 (карбонат)</td></tr>
        <tr><td class="mono">H₂SiO₃</td><td>кремниевая</td><td class="mono">SiO₃²⁻</td><td>−2 (силикат)</td></tr>
        <tr><td class="mono">H₃PO₄</td><td>фосфорная</td><td class="mono">PO₄³⁻</td><td>−3 (фосфат)</td></tr>
      </table>`
    },
    {
      title: 'Основания, щёлочи, соли и 4 типа реакций',
      body: `<ul>
        <li><b>Основания:</b> Me(OH)ₙ (растворимые — <b>щёлочи</b>: NaOH, KOH, Ba(OH)₂, Ca(OH)₂ малораств.).</li>
        <li><b>Соли:</b> MeₓRᵧ (металл + кислотный остаток).</li>
        <li><b>4 типа реакций:</b> соединение (A+B→AB), разложение (AB→A+B), замещение (A+BC→AC+B), обмен (AB+CD→AD+CB).</li>
      </ul>`
    },
    {
      title: 'Массовая доля и количество вещества',
      body: `<ul>
        <li><b>Массовая доля:</b> <span class="mono">ω = m_в / m_р-ра</span> (или ×100%)</li>
        <li><b>Количество вещества:</b> <span class="mono">n = m / M</span> (моль)</li>
        <li><b>Число частиц:</b> <span class="mono">N = n · Nₐ</span> (<span class="mono">Nₐ = 6,02·10²³ моль⁻¹</span>)</li>
        <li><b>Объём газа (н.у.):</b> <span class="mono">V = n · Vₘ</span> (<span class="mono">Vₘ = 22,4 л/моль</span>)</li>
      </ul>`
    }
  ],
  rus: [
    {
      title: '§16 Подлежащее и 3 главные ловушки',
      body: `<ul>
        <li><b>Одно слово:</b> сущ./мест. в И. п., числ., прил./прич. в знач. сущ., инфинитив.</li>
        <li><b>Неделимые словосочетания:</b> <i>три книги</i>, <i>несколько дней</i>, <i>ряд/часть + Р. п.</i>, <i>кто-то из</i>.</li>
        <li><b>Ловушка 1 (И.п. vs В.п.):</b> <i>День сменяет ночь</i> — кто действует = подлежащее «день».</li>
        <li><b>Ловушка 2 («Брат с сестрой»):</b> сказуемое мн. ч. (<i>пошли</i>) → всё сочетание; ед. ч. (<i>пошёл</i>) → только «брат».</li>
        <li><b>Ловушка 3 (Инфинитив):</b> <i>Учиться — всегда пригодится</i> («что?» = подлежащее).</li>
      </ul>`
    },
    {
      title: 'Виды сказуемых (ПГС, СГС, СИС)',
      body: `<ul>
        <li><b>ПГС</b> (простое глагольное): один глагол в форме наклонения (<i>пишу, будет читать</i>) или фразеологизм.</li>
        <li><b>СГС</b> (составное глагольное): вспомогательный глагол/слово + инфинитив (<i>начал читать, рад помочь</i>).</li>
        <li><b>СИС</b> (составное именное): глагол-связка (<i>быть, стать, казаться</i>) + именная часть (сущ., прил., прич.).</li>
      </ul>`
    },
    {
      title: 'Тире между подлежащим и сказуемым',
      body: `<ul>
        <li><b>Ставится:</b> сущ. И.п. — сущ. И.п.; инф. — инф.; сущ. — инф.; числ. — числ.; перед <i>это, вот, значит</i>.</li>
        <li><b>НЕ ставится:</b> если есть частица <i>не</i>, сравнит. союз (<i>как, словно, будто</i>), связка <i>есть/является</i>, или подлежащее выражено личным местоимением (без логич. паузы).</li>
      </ul>`
    },
    {
      title: 'Типы односоставных предложений',
      body: `<ul>
        <li><b>Назывное:</b> только подлежащее (<i>Ночь. Тишина.</i>).</li>
        <li><b>Определённо-личное:</b> сказуемое 1–2 л. ед./мн. ч. (<i>Люблю грозу</i>, <i>Идите сюда</i>).</li>
        <li><b>Неопределённо-личное:</b> 3 л. мн. ч. / прош. мн. ч. (<i>В дверь постучали</i>).</li>
        <li><b>Безличное:</b> нет и не может быть подлежащего (<i>Смеркается. Мне холодно.</i>).</li>
      </ul>`
    },
    {
      title: 'Причастный и деепричастный обороты',
      body: `<ul>
        <li><b>Причастный оборот</b> обособляется, если стоит <b>после</b> определяемого слова (или относится к личному местоимению).</li>
        <li><b>Деепричастный оборот</b> (и одиночное деепричастие) обособляется <b>почти всегда</b>, кроме фразеологизмов (<i>сломя голову</i>) и слов со значением образа действия в конце.</li>
      </ul>`
    }
  ],
  inf: [
    {
      title: 'Логические операции и таблицы истинности',
      body: `<div class="small muted">Приоритет: скобки &gt; НЕ &gt; И &gt; ИЛИ &gt; → &gt; ↔</div>
      <table class="cheat-table mt-8">
        <tr><th>A</th><th>B</th><th>¬A</th><th>A∧B</th><th>A∨B</th><th>A→B</th><th>A↔B</th></tr>
        <tr><td class="mono">0</td><td class="mono">0</td><td class="mono">1</td><td class="mono">0</td><td class="mono">0</td><td class="mono">1</td><td class="mono">1</td></tr>
        <tr><td class="mono">0</td><td class="mono">1</td><td class="mono">1</td><td class="mono">0</td><td class="mono">1</td><td class="mono">1</td><td class="mono">0</td></tr>
        <tr><td class="mono">1</td><td class="mono">0</td><td class="mono">0</td><td class="mono">0</td><td class="mono">1</td><td class="mono">0</td><td class="mono">0</td></tr>
        <tr><td class="mono">1</td><td class="mono">1</td><td class="mono">0</td><td class="mono">1</td><td class="mono">1</td><td class="mono">1</td><td class="mono">1</td></tr>
      </table>`
    },
    {
      title: 'Законы алгебры логики',
      body: `<ul>
        <li><b>Двойного отрицания:</b> <span class="mono">¬(¬A) = A</span></li>
        <li><b>Де Моргана:</b> <span class="mono">¬(A ∧ B) = ¬A ∨ ¬B</span> · <span class="mono">¬(A ∨ B) = ¬A ∧ ¬B</span></li>
        <li><b>Распределительный:</b> <span class="mono">A ∧ (B ∨ C) = (A∧B) ∨ (A∧C)</span></li>
        <li><b>Поглощения:</b> <span class="mono">A ∨ (A ∧ B) = A</span> · <span class="mono">A ∧ (A ∨ B) = A</span></li>
        <li><b>Импликация:</b> <span class="mono">A → B = ¬A ∨ B</span></li>
      </ul>`
    },
    {
      title: 'Формула включений-исключений',
      body: `<div class="mono">|A ∪ B| = |A| + |B| − |A ∩ B|</div>
        <div class="small muted mt-8">Для трёх множеств: <span class="mono">|A|+|B|+|C|−|A∩B|−|A∩C|−|B∩C|+|A∩B∩C|</span>.</div>`
    },
    {
      title: 'Степени двойки (до 2¹⁰) и единицы информации',
      body: `<div class="mono" style="line-height:1.7">2⁰=1 · 2¹=2 · 2²=4 · 2³=8 · 2⁴=16 · 2⁵=32<br>2⁶=64 · 2⁷=128 · 2⁸=256 · 2⁹=512 · 2¹⁰=1024</div>
        <ul class="mt-8">
          <li>1 байт = 8 бит</li>
          <li>1 Кбайт = 1024 байт (2¹⁰)</li>
          <li>1 Мбайт = 1024 Кбайт · 1 Гбайт = 1024 Мбайт</li>
        </ul>`
    },
    {
      title: 'Системы счисления (2 / 8 / 10 / 16)',
      body: `<ul>
        <li><b>10 → q:</b> делим на основание q, остатки записываем снизу вверх.</li>
        <li><b>q → 10:</b> сумма цифр, умноженных на qⁱ (справа налево, начиная с i=0).</li>
        <li><b>2 ↔ 8:</b> группами по 3 бита (триады). <b>2 ↔ 16:</b> по 4 бита (тетрады).</li>
        <li>В 16-ричной: <span class="mono">A=10, B=11, C=12, D=13, E=14, F=15</span>.</li>
      </ul>`
    },
    {
      title: 'Шпаргалка по базовому Python',
      body: `<code class="cheat-code"># Циклы
for i in range(0, 10, 2): print(i)
while n &gt; 0: n //= 10

# Списки и срезы
a = [10, 20, 30, 40]
a.append(50)        # добавить
a[1:3]              # [20, 30]
a[::-1]             # разворот

# Словари и функции
d = {'k': 1}; d.get('k', 0)
def add(x, y=0):
    return x + y</code>`
    }
  ],
  eng: [
    {
      title: 'Основные времена (формула + маркеры)',
      body: `<ul>
        <li><b>Present Simple:</b> V1 / V1+s (<i>usually, often, every day</i>)</li>
        <li><b>Past Simple:</b> V2 / did + V1 (<i>yesterday, ago, last week</i>)</li>
        <li><b>Future Simple:</b> will + V1 (<i>tomorrow, next year</i>)</li>
        <li><b>Present Continuous:</b> am/is/are + V-ing (<i>now, at the moment</i>)</li>
        <li><b>Past Continuous:</b> was/were + V-ing (<i>while, at 5 pm yesterday</i>)</li>
        <li><b>Present Perfect:</b> have/has + V3 (<i>already, just, yet, ever, since</i>)</li>
        <li><b>Past Perfect:</b> had + V3 (<i>by 5 pm, before, after</i>)</li>
      </ul>`
    },
    {
      title: '25 частых неправильных глаголов',
      body: `<div class="mono" style="font-size:12px;line-height:1.65">
        be–was/were–been · become–became–become · begin–began–begun<br>
        break–broke–broken · bring–brought–brought · buy–bought–bought<br>
        come–came–come · do–did–done · drink–drank–drunk<br>
        eat–ate–eaten · find–found–found · get–got–got<br>
        give–gave–given · go–went–gone · have–had–had<br>
        know–knew–known · make–made–made · read–read–read<br>
        run–ran–run · say–said–said · see–saw–seen<br>
        speak–spoke–spoken · take–took–taken · tell–told–told · write–wrote–written
      </div>`
    },
    {
      title: 'Степени сравнения прилагательных',
      body: `<ul>
        <li><b>Короткие:</b> <span class="mono">+er / the +est</span> (fast → faster → the fastest).</li>
        <li><b>Длинные:</b> <span class="mono">more / the most</span> (interesting → more interesting).</li>
        <li><b>Исключения:</b> good–better–best · bad–worse–worst · far–farther/further–farthest/furthest · many/much–more–most.</li>
      </ul>`
    },
    {
      title: 'Модальные глаголы',
      body: `<ul>
        <li><b>can / could</b> — умение, возможность (прош. форма: could)</li>
        <li><b>must</b> — строгая обязанность / личная необходимость</li>
        <li><b>have to</b> — вынужденная необходимость (по правилам)</li>
        <li><b>should</b> — совет («следует»)</li>
        <li><b>may / might</b> — разрешение, вероятность</li>
      </ul>`
    }
  ],
  bio: [
    {
      title: 'Сравнение типов червей',
      body: `<table class="cheat-table">
        <tr><th>Признак</th><th>Плоские</th><th>Круглые</th><th>Кольчатые</th></tr>
        <tr><th>Полость тела</th><td>нет (паренхима)</td><td>первичная</td><td>вторичная (целом)</td></tr>
        <tr><th>Кровеносная</th><td>нет</td><td>нет</td><td>замкнутая</td></tr>
        <tr><th>Пищеварит.</th><td>слепозамкнутая</td><td>сквозная</td><td>сквозная</td></tr>
        <tr><th>Примеры</th><td>планария, цепень</td><td>аскарида, острица</td><td>дождевой червь</td></tr>
      </table>`
    },
    {
      title: 'Жизненные циклы паразитов и профилактика',
      body: `<ul>
        <li><b>Печёночный сосальщик:</b> окончательный хозяин — КРС/человек; промежуточный — малый прудовик. Не пить сырую воду из водоёмов!</li>
        <li><b>Бычий цепень:</b> окончательный — человек; промежуточный — КРС (финны в мясе). Тщательная термообработка говядины!</li>
        <li><b>Аскарида (без смены хозяев):</b> яйца попадают в рот с грязных рук/овощей → личинка мигрирует через лёгкие → кишечник. Мыть руки и овощи!</li>
      </ul>`
    }
  ],
  hist: [
    {
      title: 'Эпоха Петра I и Северная война',
      body: `<ul>
        <li><b>1700–1721</b> — Северная война (Россия vs Швеция).</li>
        <li><b>1703</b> — основание Санкт-Петербурга.</li>
        <li><b>1709</b> — Полтавская битва (разгром армии Карла XII).</li>
        <li><b>1714</b> — морская победа у мыса Гангут.</li>
        <li><b>1721</b> — Ништадтский мир; провозглашение Российской империи.</li>
        <li><b>Реформы:</b> Сенат (1711), коллегии (1718–1720), Синод (1721), Табель о рангах (1722), подушная подать.</li>
      </ul>`
    },
    {
      title: 'Эпоха дворцовых переворотов (1725–1762)',
      body: `<ul>
        <li><b>1725–1727</b> — Екатерина I (Верховный тайный совет).</li>
        <li><b>1727–1730</b> — Пётр II.</li>
        <li><b>1730–1740</b> — Анна Иоанновна («бироновщина», отмена указа о единонаследии).</li>
        <li><b>1741–1761</b> — Елизавета Петровна (основание МГУ в 1755, Семилетняя война).</li>
        <li><b>1761–1762</b> — Пётр III (Манифест о вольности дворянства, 1762).</li>
      </ul>`
    },
    {
      title: 'Правление Екатерины II (1762–1796)',
      body: `<ul>
        <li><b>1767–1768</b> — Уложенная комиссия («просвещённый абсолютизм»).</li>
        <li><b>1768–1774</b> — Русско-турецкая война (Кючук-Кайнарджийский мир, выход к Чёрному морю).</li>
        <li><b>1773–1775</b> — восстание Е. И. Пугачёва; губернская реформа (1775).</li>
        <li><b>1783</b> — присоединение Крыма к России.</li>
        <li><b>1785</b> — Жалованные грамоты дворянству и городам.</li>
        <li><b>1787–1791</b> — вторая русско-турецкая война (взятие Измаила, Ясский мир).</li>
      </ul>`
    }
  ]
};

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
  const sw = `const CACHE_NAME = 'personal-hub-v31';
const KEEP_CACHE_PREFIXES = ['ph-dict-ext-'];
const IMMUTABLE_DATA = ['/wiki-db.json', '/dict-core.json'];
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './hub-v48.js',
  './hub-v49.js',
  './manifest.json',
  './icon.png',
  './wiki-db.json',
  './dict-core.json'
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
    if (currentView !== '3d') return;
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
    else if (currentView === '3d') start();
  });

  $('s3dResumeBtn').addEventListener('click', () => { start(); playClick(); });
  }
  return { start, stop, showPaused, draw, get active() { return active; } };
})();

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
  _wikiBasePromise = fetch('./wiki-db.json')
    .then(r => (r && r.ok) ? r.json() : null)
    .then(arr => {
      if (Array.isArray(arr) && arr.length) {
        const existing = new Set(WIKI_DB.map(x => x && x.id));
        const fresh = arr.filter(x => x && !existing.has(x.id));
        if (fresh.length) {
          WIKI_DB.unshift(...fresh);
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

/* === v33: НОВЫЕ ТОЧНЫЕ СТАТЬИ О СЕТЯХ, РОУТЕРАХ, BLUETOOTH И АРХИТЕКТУРЕ ПК (С INLINE SVG) === */
const V33_SVG_PACKET = `<svg viewBox="0 0 360 118" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Путь пакета от браузера до сервера">
  <rect x="4" y="28" width="58" height="44" rx="7" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <text x="33" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Браузер</text>
  <text x="33" y="62" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">HTTPS</text>
  <line x1="62" y1="50" x2="84" y2="50" stroke="#3b82f6" stroke-width="2"/>
  <polygon points="84,46 91,50 84,54" fill="#3b82f6"/>
  <rect x="92" y="28" width="58" height="44" rx="7" fill="none" stroke="#3b82f6" stroke-width="1.6"/>
  <text x="121" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">DNS</text>
  <text x="121" y="62" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">Имя → IP</text>
  <line x1="150" y1="50" x2="172" y2="50" stroke="#3b82f6" stroke-width="2"/>
  <polygon points="172,46 179,50 172,54" fill="#3b82f6"/>
  <rect x="180" y="28" width="76" height="44" rx="7" fill="none" stroke="#22c55e" stroke-width="1.6"/>
  <text x="218" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">TCP + TLS</text>
  <text x="218" y="62" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">SYN/ACK · ключ</text>
  <line x1="256" y1="50" x2="278" y2="50" stroke="#22c55e" stroke-width="2"/>
  <polygon points="278,46 285,50 278,54" fill="#22c55e"/>
  <rect x="286" y="28" width="70" height="44" rx="7" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
  <text x="321" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Сервер</text>
  <text x="321" y="62" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">HTTP 200</text>
  <path d="M 321 74 C 321 102, 33 102, 33 74" fill="none" stroke="currentColor" opacity="0.45" stroke-width="1.3" stroke-dasharray="4 3"/>
  <text x="180" y="109" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">Ответ HTML / JSON / картинки обратно через роутер</text>
</svg>`;

const V33_SVG_ROUTER = `<svg viewBox="0 0 360 156" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Устройство домашнего роутера">
  <rect x="8" y="54" width="66" height="44" rx="7" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
  <text x="41" y="74" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Провайдер</text>
  <text x="41" y="88" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8.5">WAN (IP)</text>
  <line x1="74" y1="76" x2="104" y2="76" stroke="#f59e0b" stroke-width="2"/>
  <rect x="104" y="16" width="152" height="122" rx="10" fill="none" stroke="#3b82f6" stroke-width="1.8"/>
  <text x="180" y="34" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">Домашний роутер</text>
  <rect x="116" y="44" width="60" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="146" y="64" text-anchor="middle" fill="currentColor" font-size="9">NAT</text>
  <rect x="184" y="44" width="60" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="214" y="64" text-anchor="middle" fill="currentColor" font-size="9">Firewall</text>
  <rect x="116" y="86" width="60" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="146" y="106" text-anchor="middle" fill="currentColor" font-size="9">DHCP</text>
  <rect x="184" y="86" width="60" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="214" y="106" text-anchor="middle" fill="currentColor" font-size="9">DNS-кэш</text>
  <line x1="256" y1="48" x2="286" y2="34" stroke="#22c55e" stroke-width="1.8"/>
  <line x1="256" y1="76" x2="286" y2="76" stroke="#22c55e" stroke-width="1.8"/>
  <line x1="256" y1="104" x2="286" y2="118" stroke="#3b82f6" stroke-width="1.8"/>
  <rect x="286" y="18" width="66" height="30" rx="6" fill="none" stroke="#22c55e" stroke-width="1.4"/>
  <text x="319" y="37" text-anchor="middle" fill="currentColor" font-size="9">ПК (LAN)</text>
  <rect x="286" y="61" width="66" height="30" rx="6" fill="none" stroke="#22c55e" stroke-width="1.4"/>
  <text x="319" y="80" text-anchor="middle" fill="currentColor" font-size="9">Принтер</text>
  <rect x="286" y="104" width="66" height="30" rx="6" fill="none" stroke="#3b82f6" stroke-width="1.4"/>
  <text x="319" y="123" text-anchor="middle" fill="currentColor" font-size="9">Wi-Fi 5ГГц</text>
</svg>`;

const V33_SVG_OSI = `<svg viewBox="0 0 360 198" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Сравнение моделей OSI и TCP/IP">
  <text x="112" y="16" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">OSI (7 уровней)</text>
  <text x="278" y="16" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">TCP/IP (4 уровня)</text>
  <rect x="14" y="24" width="196" height="22" rx="4" fill="none" stroke="#3b82f6" stroke-width="1.3"/><text x="112" y="39" text-anchor="middle" fill="currentColor" font-size="9">7. Прикладной (HTTP, DNS, SSH)</text>
  <rect x="14" y="49" width="196" height="22" rx="4" fill="none" stroke="#3b82f6" stroke-width="1.3"/><text x="112" y="64" text-anchor="middle" fill="currentColor" font-size="9">6. Представления (TLS, UTF-8)</text>
  <rect x="14" y="74" width="196" height="22" rx="4" fill="none" stroke="#3b82f6" stroke-width="1.3"/><text x="112" y="89" text-anchor="middle" fill="currentColor" font-size="9">5. Сеансовый (сессии)</text>
  <rect x="224" y="24" width="122" height="72" rx="5" fill="none" stroke="#3b82f6" stroke-width="1.6"/><text x="285" y="64" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">Прикладной</text>
  <rect x="14" y="100" width="196" height="22" rx="4" fill="none" stroke="#22c55e" stroke-width="1.3"/><text x="112" y="115" text-anchor="middle" fill="currentColor" font-size="9">4. Транспортный (TCP, UDP)</text>
  <rect x="224" y="100" width="122" height="22" rx="4" fill="none" stroke="#22c55e" stroke-width="1.6"/><text x="285" y="115" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Транспортный</text>
  <rect x="14" y="126" width="196" height="22" rx="4" fill="none" stroke="#f59e0b" stroke-width="1.3"/><text x="112" y="141" text-anchor="middle" fill="currentColor" font-size="9">3. Сетевой (IP, ICMP, маршруты)</text>
  <rect x="224" y="126" width="122" height="22" rx="4" fill="none" stroke="#f59e0b" stroke-width="1.6"/><text x="285" y="141" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Межсетевой (IP)</text>
  <rect x="14" y="152" width="196" height="20" rx="4" fill="none" stroke="#8b5cf6" stroke-width="1.3"/><text x="112" y="165" text-anchor="middle" fill="currentColor" font-size="8.7">2. Канальный (MAC, Ethernet, Wi-Fi)</text>
  <rect x="14" y="175" width="196" height="20" rx="4" fill="none" stroke="#8b5cf6" stroke-width="1.3"/><text x="112" y="188" text-anchor="middle" fill="currentColor" font-size="8.7">1. Физический (кабель, радио, оптика)</text>
  <rect x="224" y="152" width="122" height="43" rx="5" fill="none" stroke="#8b5cf6" stroke-width="1.6"/><text x="285" y="177" text-anchor="middle" fill="currentColor" font-size="9.2" font-weight="700">Доступ к сети</text>
</svg>`;

const V33_SVG_BLE = `<svg viewBox="0 0 360 124" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Архитектура Bluetooth Classic и BLE GATT">
  <rect x="10" y="16" width="156" height="92" rx="8" fill="none" stroke="#3b82f6" stroke-width="1.5"/>
  <text x="88" y="34" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Bluetooth Classic (BR/EDR)</text>
  <text x="88" y="52" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">2.4 ГГц · FHSS · 79 каналов</text>
  <rect x="24" y="64" width="128" height="32" rx="5" fill="none" stroke="currentColor" opacity="0.7" stroke-width="1.1"/>
  <text x="88" y="78" text-anchor="middle" fill="currentColor" font-size="8.5">A2DP (аудио) · HFP</text>
  <text x="88" y="90" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">Непрерывный поток</text>
  <rect x="194" y="16" width="156" height="92" rx="8" fill="none" stroke="#22c55e" stroke-width="1.5"/>
  <text x="272" y="34" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Bluetooth LE (BLE)</text>
  <text x="272" y="52" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">2.4 ГГц · 40 каналов (3 adv)</text>
  <rect x="208" y="64" width="128" height="32" rx="5" fill="none" stroke="currentColor" opacity="0.7" stroke-width="1.1"/>
  <text x="272" y="78" text-anchor="middle" fill="currentColor" font-size="8.5">GATT: Service → Char</text>
  <text x="272" y="90" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">Низкое потребление (часы, датчики)</text>
</svg>`;

const V33_SVG_PC = `<svg viewBox="0 0 360 156" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Архитектура ПК">
  <rect x="116" y="14" width="128" height="58" rx="8" fill="none" stroke="#3b82f6" stroke-width="1.8"/>
  <text x="180" y="31" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">CPU</text>
  <text x="180" y="45" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">ALU · Регистры · L1/L2/L3</text>
  <text x="180" y="60" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">Контроллер памяти + PCIe</text>
  <line x1="116" y1="43" x2="82" y2="43" stroke="#22c55e" stroke-width="2"/>
  <rect x="10" y="21" width="72" height="44" rx="7" fill="none" stroke="#22c55e" stroke-width="1.6"/>
  <text x="46" y="41" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">RAM</text>
  <text x="46" y="55" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">DDR4 / DDR5</text>
  <line x1="244" y1="43" x2="278" y2="43" stroke="#f59e0b" stroke-width="2"/>
  <rect x="278" y="21" width="72" height="44" rx="7" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
  <text x="314" y="41" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">GPU</text>
  <text x="314" y="55" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">PCIe x16</text>
  <line x1="180" y1="72" x2="180" y2="96" stroke="#8b5cf6" stroke-width="2"/>
  <rect x="104" y="96" width="152" height="46" rx="8" fill="none" stroke="#8b5cf6" stroke-width="1.6"/>
  <text x="180" y="114" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Чипсет / Материнская плата</text>
  <text x="180" y="129" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8">VRM · UEFI/BIOS · USB · LAN</text>
  <line x1="104" y1="119" x2="78" y2="119" stroke="currentColor" opacity="0.7" stroke-width="1.5"/>
  <rect x="10" y="99" width="68" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="44" y="117" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">NVMe SSD</text>
  <text x="44" y="130" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="7.8">PCIe / M.2</text>
  <line x1="256" y1="119" x2="282" y2="119" stroke="currentColor" opacity="0.7" stroke-width="1.5"/>
  <rect x="282" y="99" width="68" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="316" y="117" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">БП (PSU)</text>
  <text x="316" y="130" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="7.8">12V / 5V / 3.3V</text>
</svg>`;

const V33_SVG_WIFI = `<svg viewBox="0 0 360 110" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Сравнение диапазонов Wi-Fi 2.4, 5 и 6 ГГц">
  <rect x="8" y="14" width="106" height="82" rx="7" fill="none" stroke="#f59e0b" stroke-width="1.5"/>
  <text x="61" y="34" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">2.4 ГГц</text>
  <text x="61" y="54" text-anchor="middle" fill="currentColor" font-size="8.5">Дальность: макс</text>
  <text x="61" y="69" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Стены: хорошо</text>
  <text x="61" y="84" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Каналы: 1 / 6 / 11</text>
  <rect x="127" y="14" width="106" height="82" rx="7" fill="none" stroke="#3b82f6" stroke-width="1.5"/>
  <text x="180" y="34" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">5 ГГц</text>
  <text x="180" y="54" text-anchor="middle" fill="currentColor" font-size="8.5">Баланс скорости</text>
  <text x="180" y="69" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Стены: средне</text>
  <text x="180" y="84" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Меньше помех</text>
  <rect x="246" y="14" width="106" height="82" rx="7" fill="none" stroke="#22c55e" stroke-width="1.5"/>
  <text x="299" y="34" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">6 ГГц</text>
  <text x="299" y="54" text-anchor="middle" fill="currentColor" font-size="8.5">Wi-Fi 6E / 7</text>
  <text x="299" y="69" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Стены: слабо</text>
  <text x="299" y="84" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Чистый эфир</text>
</svg>`;

const V33_WIKI_EXTRA = [
  { id:"net_packet_flow", s:"inf", g:"Сети", t:"Путь интернет-пакета (DNS → TCP → TLS → HTTP)", k:"пакет запрос браузер сервер dns tcp tls http схема", sum:"Как сайт открывается за миллисекунды: от имени домена до ответа HTML.", b:"1. Браузер ищет IP домена через кэш ОС/роутера или DNS-запрос.\n2. Открывает TCP-соединение (тройное рукопожатие SYN → SYN-ACK → ACK).\n3. Выполняет TLS-рукопожатие (проверка сертификата и согласование ключей).\n4. Отправляет HTTP-запрос (GET /) и получает ответ (200 OK + данные).\n5. На пути каждый пакет проходит NAT роутера и маршрутизаторы провайдера по таблице маршрутизации.", ex:"Если сайт не открывается, но ping по IP проходит — чаще всего виноват DNS.", svg:V33_SVG_PACKET },
  { id:"net_router_inside", s:"inf", g:"Сети", t:"Устройство домашнего роутера", k:"роутер маршрутизатор wan lan nat dhcp firewall схема", sum:"Роутер объединяет локальную сеть (LAN/Wi-Fi) с интернетом (WAN).", b:"Внутри домашнего роутера одновременно работают несколько служб:\n- WAN-порт получает адрес от провайдера (DHCP/PPPoE/Static).\n- NAT переводит приватные локальные адреса в один внешний IP.\n- DHCP раздаёт IP, маску, шлюз и DNS всем устройствам дома.\n- Firewall блокирует входящие подключения снаружи по умолчанию.\n- Встроенный коммутатор (LAN-порты) и точка доступа (Wi-Fi) соединяют устройства внутри квартиры.", ex:"Двойной NAT (роутер за роутером провайдера) мешает пробросу портов и онлайн-играм.", svg:V33_SVG_ROUTER },
  { id:"net_osi_tcpip", s:"inf", g:"Сети", t:"Модель OSI и стек TCP/IP", k:"osi tcp ip уровни инкапсуляция схема", sum:"OSI — учебная схема из 7 уровней; интернет реально работает на 4 уровнях TCP/IP.", b:"OSI раскладывает передачу данных сверху вниз: Прикладной (HTTP/DNS), Представления (TLS/кодировка), Сеансовый, Транспортный (TCP/UDP), Сетевой (IP), Канальный (Ethernet/Wi-Fi/MAC), Физический (сигнал в кабеле или радио).\nПри отправке происходит инкапсуляция: данные оборачиваются в сегмент (TCP) → пакет (IP) → кадр (Ethernet) → биты.", ex:"В диагностике иди снизу вверх: кабель/Wi-Fi (L1) → ARP/MAC (L2) → IP/ping (L3) → порт/TCP (L4) → HTTP (L7).", svg:V33_SVG_OSI },
  { id:"net_ipv4_subnet", s:"inf", g:"Сети", t:"IPv4, маски подсетей и шлюз", k:"ipv4 маска подсеть cidr шлюз gateway", sum:"IPv4 состоит из 32 бит (4 октета 0–255); маска отделяет сеть от хоста.", b:"Пример: 192.168.1.42/24 означает, что первые 24 бита (192.168.1) — адрес сети, а последние 8 бит (.42) — номер устройства.\nАдрес .0 — идентификатор сети, .255 — широковещательный (broadcast).\nШлюз по умолчанию (обычно 192.168.1.1) получает все пакеты, предназначенные за пределы твоей подсети.", ex:"Маска /24 = 255.255.255.0 (254 рабочих адреса); /16 = 65 534 адреса.", svg:"" },
  { id:"net_rfc1918", s:"inf", g:"Сети", t:"Приватные IP-диапазоны (RFC 1918)", k:"rfc1918 локальный ip 10 172 192", sum:"Три диапазона, которые не маршрутизируются в открытом интернете.", b:"- 10.0.0.0/8 (10.0.0.0 – 10.255.255.255)\n- 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)\n- 192.168.0.0/16 (192.168.0.0 – 192.168.255.255)\nДополнительно 100.64.0.0/10 используется провайдерами для CGNAT (серый IP).", ex:"Если в панели роутера на WAN адрес 100.64.x.x — у тебя серый IP за CGNAT.", svg:"" },
  { id:"net_ipv6", s:"inf", g:"Сети", t:"IPv6: зачем он нужен и как выглядит", k:"ipv6 адреса slaаc двойное двоеточие", sum:"128-битная адресация, решающая нехватку адресов IPv4.", b:"Адрес IPv6 записывается как 8 групп по 4 шестнадцатеричных символа (например 2001:0db8::1). Подряд идущие нулевые группы можно один раз сократить через ::.\nВ IPv6 каждому устройству можно выдать глобальный адрес без NAT, но firewall на роутере всё равно обязателен.", ex:"Петлевой адрес в IPv6 — ::1 (аналог 127.0.0.1 в IPv4).", svg:"" },
  { id:"net_nat_dhcp", s:"inf", g:"Сети", t:"NAT, DHCP и аренда адресов", k:"nat dhcp lease пул ip порт", sum:"DHCP выдаёт настройки сети, а NAT выпускает всю локалку наружу через один IP.", b:"Процесс DHCP (DORA): Discover → Offer → Request → Acknowledge. Устройство получает IP на время аренды (lease), обычно 12–24 часа.\nNAT (чаще PAT/NAPT) запоминает таблицу соответствий (внутренний IP:порт ↔ внешний IP:порт), чтобы ответ сервера вернулся нужному ПК.", ex:"Для домашнего сервера или принтера лучше закрепить статическую аренду (DHCP reservation) по MAC-адресу.", svg:"" },
  { id:"net_dns", s:"inf", g:"Сети", t:"DNS: телефонная книга интернета", k:"dns записи a aaaa cname mx txt домен", sum:"DNS переводит доменные имена в IP-адреса и хранит служебные записи.", b:"Основные типы записей:\n- A — IPv4-адрес домена\n- AAAA — IPv6-адрес домена\n- CNAME — псевдоним другого домена\n- MX — почтовый сервер\n- TXT — текстовые проверки (SPF, DKIM, подтверждение владения).\nКэширование управляется полем TTL (в секундах).", ex:"Запрос к корню идёт через рекурсивный резолвер (например 1.1.1.1 или 8.8.8.8), а не сразу к сайту.", svg:"" },
  { id:"net_tcp_udp", s:"inf", g:"Сети", t:"TCP и UDP: в чём разница", k:"tcp udp порт надёжность игры стриминг", sum:"TCP гарантирует доставку и порядок; UDP быстрее, но без подтверждений.", b:"TCP создаёт соединение, нумерует байты, повторяет потерянные сегменты и управляет скоростью (окно перегрузки). Используется в HTTP/HTTPS, SSH, файлах.\nUDP просто отправляет датаграммы без рукопожатия — минимальная задержка. Используется в DNS, онлайн-играх, VoIP, видеозвонках и HTTP/3 (QUIC).", ex:"В играх по UDP потерянный пакет устаревает быстрее, чем придёт повтор TCP.", svg:"" },
  { id:"net_http_versions", s:"inf", g:"Сети", t:"HTTP/1.1, HTTP/2 и HTTP/3", k:"http https http2 http3 quic", sum:"Эволюция веб-протокола ради скорости и мультиплексирования.", b:"- HTTP/1.1: текстовый протокол, один активный запрос на соединение (либо несколько TCP-соединений).\n- HTTP/2: бинарный, много запросов параллельно в одном TCP-соединении, сжатие заголовков.\n- HTTP/3: работает поверх QUIC (UDP) со встроенным TLS 1.3 — нет блокировки всех потоков при потере одного пакета.", ex:"Код 200 — OK, 301/302 — редирект, 403 — запрещено, 404 — не найдено, 502 — ошибка шлюза.", svg:"" },
  { id:"net_tls", s:"inf", g:"Сети", t:"TLS-рукопожатие (HTTPS)", k:"tls ssl https сертификат шифрование", sum:"Как браузер и сервер создают защищённый канал без передачи ключа в открытом виде.", b:"В TLS 1.3:\n1. ClientHello (поддерживаемые шифры + доля ключа ECDHE).\n2. ServerHello + сертификат сервера (подписанный центром сертификации CA).\n3. Обе стороны вычисляют общий симметричный ключ (AES-GCM или ChaCha20) — дальнейшие данные шифруются быстро.\nСертификат защищает от подмены сервера (MITM).", ex:"Ошибки системного времени на ПК часто ломают проверку срока действия TLS-сертификата.", svg:"" },
  { id:"net_ssh", s:"inf", g:"Сети", t:"SSH: удалённый доступ и ключи", k:"ssh порт 22 ключи ed25519 sftp", sum:"Зашифрованный терминал на удалённый сервер (порт 22/TCP).", b:"Аутентификация по ключам (например ed25519) безопаснее пароля: приватный ключ остаётся на твоём ПК, публичный кладётся в ~/.ssh/authorized_keys на сервере.\nSSH также умеет передавать файлы (scp/sftp) и пробрасывать порты (туннелирование -L/-R).", ex:"Никогда не публикуй приватный ключ (~/.ssh/id_ed25519) и держи на нём права 600.", svg:"" },
  { id:"net_vpn_wg", s:"inf", g:"Сети", t:"VPN и WireGuard", k:"vpn wireguard туннель ключи mtu", sum:"Шифрованный виртуальный туннель между устройствами или сетями поверх обычного интернета.", b:"WireGuard работает на уровне ядра ОС (в Linux), использует современную криптографию (Curve25519, ChaCha20-Poly1305) и минимальный код (~4000 строк).\nКаждому пиру задаётся пара ключей и AllowedIPs — список подсетей, которые должны идти через туннель.", ex:"Если сайты частично не грузятся через VPN — часто нужно уменьшить MTU (например до 1420 или 1280).", svg:"" },
  { id:"net_ethernet_cats", s:"inf", g:"Сети", t:"Ethernet и категории витой пары", k:"ethernet cat5e cat6 cat6a rj45 скорость", sum:"Медный кабель надёжнее и стабильнее Wi-Fi для стационарного ПК.", b:"- Cat5e: до 1 Гбит/с на 100 м (на коротких линиях часто держит 2.5 Гбит/с).\n- Cat6: до 10 Гбит/с на 55 м (1 Гбит/с на 100 м), меньше перекрёстных помех.\n- Cat6a: до 10 Гбит/с на все 100 м, толще и жёстче.\nГлавный враг скорости — перегибы и плохой обжим (если оторвалась 1 жила, линк падает с 1000 до 100 Мбит/с).", ex:"Проверяй стандарт обжима T568B с обоих концов кабеля.", svg:"" },
  { id:"net_switch_router_hub", s:"inf", g:"Сети", t:"Хаб vs Коммутатор vs Роутер", k:"хаб коммутатор switch роутер l2 l3", sum:"Три устройства, которые работают на разных уровнях модели OSI.", b:"- Хаб (концентратор, L1): тупо повторяет сигнал во все порты — коллизии и низкая скорость (устарел).\n- Коммутатор / свитч (L2): учит MAC-адреса и отправляет кадр только в нужный порт.\n- Роутер (L3): соединяет разные IP-сети (например LAN и интернет) и выбирает маршрут.", ex:"Чтобы просто добавить ещё 4 LAN-порта в комнате, нужен неуправляемый свитч, а не второй роутер.", svg:"" },
  { id:"net_arp", s:"inf", g:"Сети", t:"ARP: как IP превращается в MAC", k:"arp таблица mac broadcast локальная сеть", sum:"Протокол, связывающий IPv4-адрес со встроенным MAC-адресом в локальной сети.", b:"Когда ПК хочет отправить пакет на 192.168.1.1, он кричит broadcast-запросом «У кого IP 192.168.1.1?». Роутер отвечает своим MAC-адресом, и ПК сохраняет пару в ARP-кэш.\nПосмотреть таблицу: arp -a (Windows) или ip neigh (Linux).", ex:"За пределы локальной сети пакет всегда отправляется на MAC-адрес шлюза (роутера).", svg:"" },
  { id:"net_vlan", s:"inf", g:"Сети", t:"VLAN: виртуальные локальные сети", k:"vlan 802.1q тег trunk access", sum:"Разделение одного физического коммутатора на несколько изолированных сетей.", b:"Стандарт IEEE 802.1Q добавляет 4-байтный тег VLAN ID (1–4094) в заголовок Ethernet-кадра.\nAccess-порт принадлежит одному VLAN (для обычных устройств), Trunk-порт передаёт трафик сразу нескольких VLAN между свитчами и роутером.", ex:"Удобно вынести умный дом (IoT) в отдельный VLAN, чтобы камеры/розетки не видели основной ПК.", svg:"" },
  { id:"net_poe", s:"inf", g:"Сети", t:"PoE: питание по Ethernet-кабелю", k:"poe 802.3af at bt питание", sum:"Передача данных и питания 48 В по одной витой паре.", b:"Основные стандарты:\n- 802.3af (PoE): до 15.4 Вт на порту.\n- 802.3at (PoE+): до 30 Вт на порту.\n- 802.3bt (PoE++): до 60–90 Вт.\nИспользуется для Wi-Fi точек доступа, IP-камер и мини-роутеров без лишних розеток.", ex:"Активный PoE сначала договаривается с устройством — безопасен для обычной сетевой карты.", svg:"" },
  { id:"net_fiber_gpon", s:"inf", g:"Сети", t:"Оптоволокно: GPON и SFP", k:"оптика gpon ont sfp лазер", sum:"Передача данных световыми импульсами по стеклянному волокну.", b:"Преимущества: огромная пропускная способность, минимальная задержка и полная нечувствительность к электромагнитным помехам.\nВ квартирах чаще всего используется GPON (пассивное дерево: один порт провайдера делится на десятки абонентов); на стороне дома ставится терминал ONT/ONU.", ex:"Нельзя резко перегибать оптический патч-корд и нельзя смотреть в активный торец лазера.", svg:"" },
  { id:"net_wifi_bands", s:"inf", g:"Сети", t:"Wi-Fi 2.4, 5 и 6 ГГц: как выбрать", k:"wifi диапазоны 2.4 5 6 ггц скорость стены схема", sum:"Чем выше частота — тем больше скорость и меньше помех, но хуже прохождение сквозь стены.", b:"- 2.4 ГГц: лучше бьёт через бетон, но эфир перегружен соседями и Bluetooth. Используй только неперекрывающиеся каналы 1, 6 или 11.\n- 5 ГГц: основной рабочий диапазон для дома (быстрый, много каналов).\n- 6 ГГц (Wi-Fi 6E/7): чистейший широкий эфир на короткой дистанции в одной комнате.", ex:"Для онлайн-игр и ПК напротив роутера всегда выбирай 5/6 ГГц (а лучше кабель).", svg:V33_SVG_WIFI },
  { id:"net_wifi_tech", s:"inf", g:"Сети", t:"OFDM, MIMO и ширина канала в Wi-Fi", k:"ofdm mimo beamформинг ширина канала 20 40 80", sum:"Почему современный Wi-Fi передаёт сотни мегабит по воздуху.", b:"- OFDM разбивает широкий канал на десятки узких поднесущих, устойчивых к переотражениям от стен.\n- MIMO (например 2×2) передаёт несколько потоков сразу через разные антенны.\n- Ширина канала 80/160 МГц удваивает пиковую скорость, но собирает вдвое больше шума соседей.", ex:"Если в многоквартирном доме скорость скачет — попробуй сузить канал с 160 до 80 МГц (на 5 ГГц) или до 20 МГц (на 2.4 ГГц).", svg:"" },
  { id:"net_wifi_security", s:"inf", g:"Сети", t:"WPA2 vs WPA3 и почему режется скорость Wi-Fi", k:"wpa2 wpa3 скорость режется полудуплекс", sum:"Шифрование защищает эфир, а реальная скорость Wi-Fi всегда ниже канальной (PHY).", b:"WPA3 заменяет уязвимое рукопожатие PSK на SAE (устойчиво к офлайн-перебору пароля) и включает защиту служебных кадров (PMF).\nРеальная скорость Wi-Fi составляет обычно 50–65% от заявленной на коробке, потому что Wi-Fi работает в полудуплексе (в один момент говорит только один клиент) + служебные заголовки и помехи.", ex:"Никогда не используй устаревшие WEP/TKIP и старайся отключить WPS.", svg:"" },
  { id:"net_bt_classic_ble", s:"inf", g:"Сети", t:"Bluetooth Classic и BLE: устройство и отличия", k:"bluetooth ble gatt fhss a2dp hid схема", sum:"Два режима Bluetooth на 2.4 ГГц: поток данных (Classic) и экономичные датчики (BLE).", b:"Bluetooth работает в диапазоне 2.4 ГГц с псевдослучайной перестройкой частоты (FHSS), чтобы избегать помех Wi-Fi.\n- Classic (BR/EDR): непрерывный поток, 79 каналов (наушники, колонки).\n- BLE (Low Energy): 40 каналов (3 рекламных для поиска), спит почти всё время и работает от батарейки-таблетки месяцами (часы, трекеры, мыши).", ex:"Bluetooth рассчитан на короткую дистанцию (обычно до 10 м) и малое потребление, а не на большие скорости как Wi-Fi.", svg:V33_SVG_BLE },
  { id:"net_bt_gatt_profiles", s:"inf", g:"Сети", t:"Профили Bluetooth и GATT (Service / Characteristic)", k:"gatt service characteristic uuid a2dp hfp hid", sum:"Как устройства обмениваются данными после сопряжения (pairing).", b:"В Bluetooth Classic используют готовые профили:\n- A2DP — качественное стерео-аудио\n- HFP — гарнитура и микрофон\n- HID — клавиатуры, мыши, геймпады.\nВ BLE данные организованы как дерево GATT: Сервис (например «Батарея») → Характеристика (уровень заряда 0–100%, операции Read/Write/Notify).", ex:"Когда наушники переключаются на микрофон и звук становится «как из трубы» — они сменили профиль A2DP на HFP.", svg:"" },
  { id:"net_bt_pairing", s:"inf", g:"Сети", t:"Сопряжение (Pairing) и Bonding в Bluetooth", k:"pairing bonding passkey ключи bluetooth", sum:"Разница между временным обменом ключами и запоминанием устройства.", b:"Pairing — процедура проверки подлинности (подтверждение кода или кнопка) и создания временного зашифрованного канала.\nBonding — сохранение долгосрочных ключей (LTK) во flash-памяти, чтобы при следующем включении устройства подключились автоматически без нового ввода кода.", ex:"Если устройство не переподключается после сброса телефона — удали старую запись сопряжения с обеих сторон.", svg:"" },
  { id:"net_pc_arch", s:"inf", g:"Архитектура ПК", t:"Архитектура ПК: общая схема работы", k:"архитектура пк cpu ram gpu ssd чипсет материнская плата схема", sum:"Как процессор, память, видеокарта, накопители и питание работают в связке.", b:"CPU читает инструкции и данные из оперативной памяти (RAM) через свой встроенный контроллер. Видеокарта (GPU) подключена к CPU напрямую по быстрым линиям PCIe x16. Остальные устройства (USB, LAN, SATA, дополнительные M.2) обычно идут через чипсет материнской платы.\nБлок питания (PSU) преобразует 230 В в стабильные линии +12 В, +5 В и +3.3 В.", ex:"Самые частые «бутылочные горлышки» в играх и задачах — нехватка VRAM/GPU, медленный HDD вместо SSD или одноканальная RAM.", svg:V33_SVG_PC },
  { id:"net_pc_cpu", s:"inf", g:"Архитектура ПК", t:"CPU: ALU, регистры и кэш L1–L3", k:"cpu процессор alu регистры кэш l1 l2 l3 конвейер", sum:"Внутри ядра процессора: почему кэш в разы важнее лишних мегагерц.", b:"- Регистры — сверхбыстрая память прямо внутри ядра (десятки байт).\n- ALU (АЛУ) выполняет сложение, сдвиги и логику.\n- Кэш L1 (самый быстрый, ~1 нс), L2 (больше, но чуть медленнее) и общий L3 снижают число дорогих обращений к RAM (~60–80 нс).\nСовременные ядра работают конвейерно и предугадывают ветвления (branch prediction).", ex:"Большой L3-кэш (как в чипах с 3D V-Cache) заметно поднимает минимальный FPS в играх.", svg:"" },
  { id:"net_pc_ram", s:"inf", g:"Архитектура ПК", t:"RAM: канальность, частота и тайминги", k:"ram оперативная память ddr4 ddr5 dual channel тайминги", sum:"Оперативная память хранит активные программы и данные; пропадает при выключении питания.", b:"Двухканальный режим (Dual Channel — 2 планки в правильных слотах A2/B2) удваивает пропускную способность шины памяти.\nРеальная задержка определяется сочетанием частоты (МТ/с) и таймингов (CL): например 6000 МТ/с CL30 быстрее и отзывчивее 6000 МТ/с CL40.", ex:"После сборки ПК не забудь включить профиль XMP/EXPO в UEFI — иначе память будет работать на базовой скорости.", svg:"" },
  { id:"net_pc_pcie_nvme", s:"inf", g:"Архитектура ПК", t:"PCIe, NVMe SSD и SATA SSD", k:"pcie nvme sata ssd m2 линии скорость", sum:"Почему NVMe M.2 в 5–10 раз быстрее SATA SSD по линейной скорости.", b:"SATA III ограничен пропускной способностью ~550–600 МБ/с. NVMe работает напрямую через линии PCIe с малой задержкой и очередями команд:\n- PCIe 3.0 x4: до ~3.5 ГБ/с\n- PCIe 4.0 x4: до ~7 ГБ/с\n- PCIe 5.0 x4: до ~14 ГБ/с.\nДля игр и ОС важнее случайное чтение мелких файлов (4K), чем линейный пик.", ex:"Слот M.2 ближе к процессору обычно подключён к линиям CPU напрямую — ставь системный SSD туда.", svg:"" },
  { id:"net_pc_gpu_vrm", s:"inf", g:"Архитектура ПК", t:"GPU, VRAM и питание VRM / БП", k:"gpu видеокарта vram vrm бп psu ватт 80 plus", sum:"GPU — массив из тысяч простых ядер для параллельных вычислений (графика и ИИ).", b:"Видеокарта хороша в задачах, где нужно сделать одну операцию над миллионами пикселей или чисел сразу.\nVRM (система питания на материнской плате и видеокарте) понижает 12 В до ~1.0–1.3 В для кристаллов CPU/GPU. Качественный БП с сертификатом 80 Plus даёт стабильное напряжение и защиты (OVP/OCP/SCP).", ex:"Не экономь на блоке питания — при просадке или коротком замыкании он защищает всю сборку.", svg:"" },
  { id:"net_pc_uefi", s:"inf", g:"Архитектура ПК", t:"UEFI / BIOS и загрузка ОС", k:"uefi bios post gpt mbr bootloader", sum:"Что происходит с момента нажатия кнопки питания до экрана входа в систему.", b:"1. UEFI запускает POST (самопроверка CPU, RAM, GPU, накопителей).\n2. Читает таблицу разделов GPT и раздел EFI System Partition (ESP).\n3. Передаёт управление загрузчику (Windows Boot Manager / GRUB).\n4. Загрузчик подгружает ядро ОС и драйверы.", ex:"Если ПК не стартует после изменения настроек RAM/разгона — сбрось CMOS батарейкой или перемычкой CLR_CMOS.", svg:"" },
  { id:"net_diag_ping_trace", s:"inf", g:"Сети", t:"Диагностика: ping и traceroute / tracert", k:"ping traceroute tracert icmp задержка потери", sum:"Первые команды, чтобы понять, есть ли связь и на каком узле она обрывается.", b:"- ping 1.1.1.1 — проверяет доступность по ICMP, задержку (RTT в мс) и процент потерь пакетов.\n- traceroute (Linux/macOS) или tracert (Windows) показывает цепочку маршрутизаторов до цели, увеличивая TTL (1, 2, 3…).\nЕсли на 1-м хопе (роутере) потери — проблема дома; если дальше — у провайдера или на магистрали.", ex:"Звёздочки (* * *) на одном промежуточном узле не всегда поломка — узел может просто не отвечать на ICMP.", svg:"" },
  { id:"net_diag_ip_ss", s:"inf", g:"Сети", t:"Диагностика в Linux: ip a и ss -tulpn", k:"ip a ss tulpn linux порты интерфейсы", sum:"Показывают локальные адреса, состояние линка и какие программы слушают порты.", b:"- ip a — список сетевых интерфейсов, их MAC, IPv4/IPv6 и статус UP/DOWN.\n- ip r — таблица маршрутизации (ищи строку default via ... — это шлюз).\n- ss -tulpn — открытые TCP/UDP порты и процессы, которые их заняли (t=TCP, u=UDP, l=listening, p=process, n=числами).", ex:"Современный пакет iproute2 (ip, ss) заменил устаревшие ifconfig и netstat.", svg:"" },
  { id:"net_diag_dig_mtr_curl", s:"inf", g:"Сети", t:"Диагностика: dig, mtr и curl -I", k:"dig mtr curl заголовки dns диагностика", sum:"Три команды для проверки DNS, плавающих потерь и HTTP-ответов сервера.", b:"- dig example.com +short — быстро проверяет, какой IP возвращает DNS (и с какого сервера).\n- mtr 1.1.1.1 — объединяет ping и traceroute в реальном времени, удобно ловить плавающие потери.\n- curl -I https://example.com — запрашивает только HTTP-заголовки ответа (статус 200/301/403, редиректы, кэш).", ex:"Флаг -v у curl покажет подробности TLS-сертификата и согласования HTTP/2.", svg:"" },
  { id:"net_ports_common", s:"inf", g:"Сети", t:"Частые сетевые порты (шпаргалка)", k:"порты 22 53 80 443 25565 51820", sum:"Порт (0–65535) указывает конкретной службе на устройстве, куда передать пакет.", b:"- 22/TCP — SSH\n- 53/UDP,TCP — DNS\n- 67–68/UDP — DHCP\n- 80/TCP — HTTP\n- 443/TCP,UDP — HTTPS (вкл. HTTP/3)\n- 123/UDP — NTP (синхронизация времени)\n- 51820/UDP — WireGuard (по умолчанию)\n- 25565/TCP — Minecraft Java.", ex:"Диапазон 0–1023 — системные порты; 1024–49151 — зарегистрированные; 49152–65535 — временные клиентские.", svg:"" },
  { id:"net_firewall_rules", s:"inf", g:"Сети", t:"Firewall и проброс портов (Port Forwarding)", k:"firewall ufw nftables проброс портов dmz", sum:"Правила фильтрации трафика и как аккуратно открыть доступ к домашнему сервису.", b:"Базовый принцип firewall: «запретить всё входящее, разрешить установленные ответы (ESTABLISHED, RELATED) и только нужные порты».\nPort Forwarding на роутере перенаправляет внешний порт на конкретный LAN IP:порт (например для игрового сервера). Требует белого (публичного) IP у провайдера.", ex:"Не включай DMZ для основного ПК — это открывает его полностью в интернет.", svg:"" },
  { id:"net_proxy_vs_vpn", s:"inf", g:"Сети", t:"Прокси vs VPN: в чём разница", k:"прокси socks5 http vpn туннель", sum:"Прокси работает на уровне одного приложения; VPN заворачивает трафик всей системы.", b:"HTTP/SOCKS5-прокси настраивается в браузере или конкретной программе и не всегда шифрует канал (если нет TLS/SSH).\nVPN создаёт виртуальный сетевой интерфейс и шифрует весь выбранный IP-трафик ОС по правилам маршрутизации.", ex:"Для точечной работы одной утилиты удобен SOCKS5 через SSH (ssh -D 1080).", svg:"" },
  { id:"net_qos_bufferbloat", s:"inf", g:"Сети", t:"Пинг, джиттер и bufferbloat", k:"пинг джиттер bufferbloat qos fq_codel cake", sum:"Почему лагает игра, когда кто-то дома начинает скачивать большой файл.", b:"- Пинг (RTT) — время прохождения пакета туда-обратно.\n- Джиттер — разброс пинга (плох для голоса и игр).\n- Bufferbloat — раздувание очереди в буфере роутера под нагрузкой: скорость высокая, но задержка подскакивает на сотни мс.\nЛечится умной очередью QoS / SQM (алгоритмы CAKE или fq_codel) на роутере.", ex:"Ограничь максимум SQM на ~90–95% от реальной скорости тарифа, чтобы очередь контролировал твой роутер, а не провайдер.", svg:"" }
];

if (typeof V33_WIKI_EXTRA !== "undefined") { for (const _a of V33_WIKI_EXTRA) WIKI_DB.push(_a); }

/* === v34: 10 НАГЛЯДНЫХ INLINE SVG-СХЕМ (С ЛЁГКОЙ АНИМАЦИЕЙ) === */
const V34_SVG_LIGHTNING = `<svg viewBox="0 0 360 148" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема разряда молнии и громоотвода">
  <ellipse cx="140" cy="28" rx="88" ry="20" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <text x="140" y="25" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Грозовое облако</text>
  <text x="140" y="38" text-anchor="middle" fill="#60a5fa" font-size="11" font-weight="700">-  -  -  -  -  -</text>
  <polyline points="132,48 118,74 142,78 122,108 148,112 132,126" fill="none" stroke="#facc15" stroke-width="2.8" stroke-linejoin="round">
    <animate attributeName="opacity" values="0.25;1;0.4;1;0.25" dur="2.2s" repeatCount="indefinite"/>
  </polyline>
  <line x1="16" y1="128" x2="344" y2="128" stroke="#22c55e" stroke-width="2"/>
  <text x="132" y="142" text-anchor="middle" fill="#22c55e" font-size="9" font-weight="700">Земля: наведённый заряд + + +</text>
  <rect x="268" y="82" width="46" height="46" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <line x1="291" y1="42" x2="291" y2="82" stroke="#f59e0b" stroke-width="2.2"/>
  <polygon points="287,44 291,34 295,44" fill="#f59e0b"/>
  <text x="291" y="142" text-anchor="middle" fill="currentColor" font-size="8.5">Громоотвод</text>
</svg>`;

const V34_SVG_ENGINE = `<svg viewBox="0 0 360 154" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="4-тактный двигатель внутреннего сгорания">
  <rect x="112" y="20" width="76" height="104" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/>
  <rect x="116" y="42" width="68" height="24" rx="2" fill="#3b82f6" opacity="0.75">
    <animate attributeName="y" values="36;72;36" dur="2.4s" repeatCount="indefinite"/>
  </rect>
  <line x1="150" y1="66" x2="150" y2="112" stroke="currentColor" stroke-width="3">
    <animate attributeName="y1" values="60;96;60" dur="2.4s" repeatCount="indefinite"/>
  </line>
  <circle cx="150" cy="116" r="10" fill="none" stroke="#f59e0b" stroke-width="2"/>
  <line x1="150" y1="14" x2="150" y2="28" stroke="#facc15" stroke-width="2.5">
    <animate attributeName="opacity" values="0;1;0;0" dur="2.4s" repeatCount="indefinite"/>
  </line>
  <text x="150" y="142" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Свеча → камера → поршень</text>
  <text x="22" y="42" fill="#3b82f6" font-size="9" font-weight="700">1. Впуск</text>
  <text x="22" y="64" fill="currentColor" font-size="9">2. Сжатие</text>
  <text x="210" y="42" fill="#f59e0b" font-size="9" font-weight="700">3. Рабочий ход</text>
  <text x="210" y="64" fill="#94a3b8" font-size="9">4. Выпуск</text>
  <text x="210" y="92" fill="currentColor" opacity="0.75" font-size="8.2">1 цикл = 2 оборота</text>
  <text x="210" y="106" fill="currentColor" opacity="0.75" font-size="8.2">коленвала (720°)</text>
</svg>`;

const V34_SVG_BULB_LED = `<svg viewBox="0 0 360 128" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Лампа накаливания и LED">
  <rect x="10" y="14" width="160" height="100" rx="8" fill="none" stroke="currentColor" opacity="0.5" stroke-width="1.2"/>
  <text x="90" y="30" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Накаливания</text>
  <circle cx="90" cy="64" r="22" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
  <polyline points="80,78 80,62 84,56 88,62 92,56 96,62 100,56 100,78" fill="none" stroke="#facc15" stroke-width="1.8"/>
  <text x="90" y="104" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">Вольфрам · КПД ~5% (тепло)</text>
  <rect x="190" y="14" width="160" height="100" rx="8" fill="none" stroke="#3b82f6" opacity="0.8" stroke-width="1.2"/>
  <text x="270" y="30" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Светодиод (LED)</text>
  <rect x="228" y="50" width="42" height="28" rx="3" fill="#3b82f6" opacity="0.35" stroke="#3b82f6"/>
  <rect x="270" y="50" width="42" height="28" rx="3" fill="#22c55e" opacity="0.35" stroke="#22c55e"/>
  <text x="249" y="68" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">P</text>
  <text x="291" y="68" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">N</text>
  <line x1="270" y1="45" x2="270" y2="37" stroke="#facc15" stroke-width="1.8"/>
  <text x="270" y="104" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">p–n переход · КПД 30–50%</text>
</svg>`;

const V34_SVG_DRILL = `<svg viewBox="0 0 360 112" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Перфоратор: вращение и удар бойка">
  <rect x="16" y="28" width="90" height="54" rx="8" fill="none" stroke="#3b82f6" stroke-width="1.6"/>
  <text x="61" y="52" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">Двигатель</text>
  <text x="61" y="66" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="8">редуктор</text>
  <rect x="116" y="34" width="76" height="42" rx="6" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
  <rect x="130" y="42" width="24" height="26" rx="3" fill="#f59e0b" opacity="0.8">
    <animate attributeName="x" values="124;162;124" dur="1.1s" repeatCount="indefinite"/>
  </rect>
  <text x="154" y="96" text-anchor="middle" fill="currentColor" font-size="8.5">Боёк (пневмоудар)</text>
  <line x1="192" y1="55" x2="316" y2="55" stroke="currentColor" stroke-width="5" stroke-dasharray="10 4"/>
  <polygon points="316,50 332,55 316,60" fill="#22c55e"/>
  <text x="260" y="36" text-anchor="middle" fill="#22c55e" font-size="8.5" font-weight="700">Вращение + удар → SDS+</text>
  <text x="260" y="96" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8.5">Бур дробит бетон</text>
</svg>`;

const V34_SVG_MICROSCOPE = `<svg viewBox="0 0 360 124" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ход лучей в микроскопе">
  <line x1="14" y1="62" x2="346" y2="62" stroke="currentColor" opacity="0.35" stroke-dasharray="4 3"/>
  <line x1="42" y1="62" x2="42" y2="42" stroke="#22c55e" stroke-width="2.4"/>
  <text x="42" y="84" text-anchor="middle" fill="currentColor" font-size="8.5">Объект</text>
  <ellipse cx="122" cy="62" rx="7" ry="38" fill="none" stroke="#3b82f6" stroke-width="2"/>
  <text x="122" y="114" text-anchor="middle" fill="#3b82f6" font-size="8.5" font-weight="700">Объектив</text>
  <ellipse cx="262" cy="62" rx="8" ry="42" fill="none" stroke="#f59e0b" stroke-width="2"/>
  <text x="262" y="114" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-weight="700">Окуляр</text>
  <polyline points="42,42 122,42 212,92 262,102 332,90" fill="none" stroke="#facc15" stroke-width="1.6"/>
  <polyline points="42,42 122,62 212,92 262,62 332,90" fill="none" stroke="#f59e0b" stroke-width="1.3" opacity="0.8"/>
  <line x1="212" y1="62" x2="212" y2="92" stroke="#ef4444" stroke-width="2"/>
  <text x="212" y="52" text-anchor="middle" fill="#ef4444" font-size="7.8">Пром. образ</text>
  <text x="330" y="54" text-anchor="middle" fill="currentColor" font-size="8.5">Глаз</text>
</svg>`;

const V34_SVG_CIRCUIT = `<svg viewBox="0 0 360 120" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Последовательное и параллельное соединение">
  <text x="88" y="18" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">Последовательно (I = const)</text>
  <rect x="20" y="32" width="136" height="62" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <rect x="46" y="25" width="32" height="14" rx="2" fill="#3b82f6"/>
  <rect x="98" y="25" width="32" height="14" rx="2" fill="#3b82f6"/>
  <text x="88" y="110" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">R = R₁ + R₂ · U = U₁ + U₂</text>
  <text x="270" y="18" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">Параллельно (U = const)</text>
  <rect x="202" y="32" width="136" height="62" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <line x1="202" y1="63" x2="338" y2="63" stroke="currentColor" stroke-width="1.5"/>
  <rect x="254" y="25" width="32" height="14" rx="2" fill="#22c55e"/>
  <rect x="254" y="56" width="32" height="14" rx="2" fill="#22c55e"/>
  <text x="270" y="110" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">1/R = 1/R₁ + 1/R₂ · I = I₁ + I₂</text>
</svg>`;

const V34_SVG_LENS = `<svg viewBox="0 0 360 116" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Собирающая линза и фокус">
  <line x1="16" y1="58" x2="344" y2="58" stroke="currentColor" opacity="0.4" stroke-dasharray="4 3"/>
  <ellipse cx="180" cy="58" rx="9" ry="44" fill="#3b82f6" opacity="0.22" stroke="#3b82f6" stroke-width="2"/>
  <circle cx="272" cy="58" r="3.5" fill="#ef4444"/>
  <text x="272" y="76" text-anchor="middle" fill="#ef4444" font-size="9.5" font-weight="700">F (фокус)</text>
  <polyline points="24,32 180,32 326,84" fill="none" stroke="#facc15" stroke-width="1.8"/>
  <polyline points="24,84 180,84 326,32" fill="none" stroke="#facc15" stroke-width="1.8"/>
  <text x="86" y="24" text-anchor="middle" fill="currentColor" font-size="8.5">Параллельные лучи</text>
  <text x="180" y="111" text-anchor="middle" fill="currentColor" opacity="0.8" font-size="8.5">1/F = 1/d + 1/f · D = 1/F (дптр)</text>
</svg>`;

const V34_SVG_GEARS = `<svg viewBox="0 0 360 124" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Зубчатый редуктор">
  <g transform="translate(132,62)">
    <g>
      <circle r="34" fill="none" stroke="#3b82f6" stroke-width="10" stroke-dasharray="8 5"/>
      <circle r="22" fill="none" stroke="#3b82f6" stroke-width="2"/>
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite"/>
    </g>
    <text y="5" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Z₁=16</text>
  </g>
  <g transform="translate(208,62)">
    <g>
      <circle r="22" fill="none" stroke="#f59e0b" stroke-width="9" stroke-dasharray="7 5"/>
      <circle r="13" fill="none" stroke="#f59e0b" stroke-width="2"/>
      <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="3.3s" repeatCount="indefinite"/>
    </g>
    <text y="4" text-anchor="middle" fill="currentColor" font-size="8" font-weight="700">Z₂</text>
  </g>
  <text x="180" y="115" text-anchor="middle" fill="currentColor" opacity="0.85" font-size="8.8">Передаточное число i = Z₂ / Z₁ · встречное вращение</text>
</svg>`;

const V34_SVG_FRIDGE = `<svg viewBox="0 0 360 128" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Цикл работы холодильника">
  <rect x="20" y="42" width="76" height="44" rx="7" fill="none" stroke="#ef4444" stroke-width="1.6"/>
  <text x="58" y="61" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Компрессор</text>
  <text x="58" y="75" text-anchor="middle" fill="#ef4444" font-size="7.8">сжимает газ</text>
  <line x1="96" y1="64" x2="132" y2="64" stroke="#ef4444" stroke-width="2"/>
  <rect x="132" y="16" width="96" height="36" rx="7" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
  <text x="180" y="32" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Конденсатор</text>
  <text x="180" y="44" text-anchor="middle" fill="#f59e0b" font-size="7.8">отдаёт тепло наружу</text>
  <line x1="228" y1="64" x2="264" y2="64" stroke="#3b82f6" stroke-width="2"/>
  <rect x="264" y="42" width="76" height="44" rx="7" fill="none" stroke="#3b82f6" stroke-width="1.6"/>
  <text x="302" y="61" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Дроссель</text>
  <text x="302" y="75" text-anchor="middle" fill="#3b82f6" font-size="7.8">сброс давления</text>
  <rect x="132" y="78" width="96" height="36" rx="7" fill="none" stroke="#06b6d4" stroke-width="1.6"/>
  <text x="180" y="94" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Испаритель</text>
  <text x="180" y="106" text-anchor="middle" fill="#06b6d4" font-size="7.8">забирает тепло внутри</text>
</svg>`;

const V34_SVG_SPEAKER = `<svg viewBox="0 0 360 116" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Устройство динамика">
  <rect x="34" y="28" width="38" height="60" rx="4" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="53" y="62" text-anchor="middle" fill="currentColor" font-size="8.5" font-weight="700">Магнит</text>
  <rect x="74" y="42" width="22" height="32" rx="2" fill="#f59e0b" opacity="0.8">
    <animate attributeName="x" values="72;82;72" dur="0.9s" repeatCount="indefinite"/>
  </rect>
  <polygon points="96,42 158,16 158,100 96,74" fill="none" stroke="#3b82f6" stroke-width="2"/>
  <text x="132" y="62" text-anchor="middle" fill="currentColor" font-size="8.5">Диффузор</text>
  <path d="M180,38 Q196,58 180,78" fill="none" stroke="#22c55e" stroke-width="2">
    <animate attributeName="opacity" values="0.2;1;0.2" dur="0.9s" repeatCount="indefinite"/>
  </path>
  <path d="M204,28 Q226,58 204,88" fill="none" stroke="#22c55e" stroke-width="2">
    <animate attributeName="opacity" values="1;0.2;1" dur="0.9s" repeatCount="indefinite"/>
  </path>
  <text x="278" y="54" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">Звуковые волны</text>
  <text x="278" y="70" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="8">ток → сила Лоренца</text>
</svg>`;


/* === v34: РАСШИРЕНИЕ БАЗЫ ЗНАНИЙ ВИКИ (С SVG-СХЕМАМИ) === */
const V34_WIKI_EXTRA = [
  {id:"dev_lightning",s:"phys",g:"Как это работает",t:"Молния и громоотвод: как возникает разряд",k:"молния гроза громоотвод заряд лидер разряд",sum:"Электрический пробой воздуха между грозовым облаком и землёй (десятки килоампер).",b:"Внутри облака потоки воздуха и кристаллы льда разделяют заряды: верх заряжается «+», низ «−». На земле под облаком наводится противоположный заряд «+».\nКогда напряжённость поля превышает пробой воздуха (~30 кВ/см в сухом воздухе, меньше во влажном), вниз ступенями идёт лидер, навстречу с высоких точек тянется стример, и проходит главный обратный разряд. Громоотвод (молниеотвод) безопасно перехватывает его и уводит ток в землю по толстому проводнику.",ex:"Гром — ударная волна от мгновенного нагрева канала до ~25 000–30 000 °C. Звук идёт ~340 м/с: задержка 3 с ≈ 1 км.",svg:V34_SVG_LIGHTNING},
  {id:"dev_ice4",s:"phys",g:"Как это работает",t:"4-тактный двигатель внутреннего сгорания (ДВС)",k:"двс двигатель 4 такта поршень свеча впуск сжатие выпуск",sum:"Один рабочий цикл состоит из 4 ходов поршня (2 оборота коленвала, 720°).",b:"1. Впуск — впускной клапан открыт, поршень идёт вниз, затягивая топливно-воздушную смесь.\n2. Сжатие — оба клапана закрыты, поршень идёт вверх и сжимает смесь.\n3. Рабочий ход — свеча даёт искру, сгорание толкает поршень вниз и крутит коленвал.\n4. Выпуск — выпускной клапан открыт, поршень выталкивает отработавшие газы.",ex:"У 2-тактного ДВС рабочий ход происходит каждый оборот (проще и легче, но хуже экологичность и смазка).",svg:V34_SVG_ENGINE},
  {id:"dev_bulb_led",s:"phys",g:"Как это работает",t:"Лампочка накаливания и LED-лампа",k:"лампочка led светодиод вольфрам кпд p-n переход",sum:"Сравнение теплового излучения вольфрамовой нити и электролюминесценции полупроводника.",b:"В лампе накаливания ток разогревает вольфрамовую нить до ~2700–3000 K; ~95% энергии уходит в тепло (ИК), и лишь ~5% в видимый свет.\nВ LED-лампе электроны и дырки рекомбинируют в p–n переходе, сразу излучая фотоны нужной длины волны. Для бытовой сети 230 В внутри LED-лампы стоит драйвер (выпрямитель + стабилизатор тока).",ex:"Белые LED — это синий кристалл + жёлтый люминофор. Световая отдача LED в 6–10 раз выше лампы накаливания.",svg:V34_SVG_BULB_LED},
  {id:"dev_drill_hammer",s:"phys",g:"Как это работает",t:"Ударная дрель и перфоратор (бур)",k:"перфоратор дрель удар бур sds боёк бетон",sum:"Чем ударная дрель отличается от настоящего пневматического перфоратора.",b:"Ударная дрель создаёт мелкую вибрацию двумя храповыми шайбами — на твёрдом бетоне приходится сильно давить.\nПерфоратор имеет кривошипно-шатунный или пьяный подшипник, который разгоняет поршень и воздушную подушку: та бьёт бойком прямо по хвостовику бура SDS+. Вращение + мощный одиночный удар крошат бетон без лишнего усилия.",ex:"Для бетона и кирпича нужен перфоратор с буром (твердосплавная напайка), для металла и дерева — дрель со сверлом.",svg:V34_SVG_DRILL},
  {id:"opt_microscope",s:"phys",g:"Оптика",t:"Микроскоп: ход лучей и увеличение",k:"микроскоп объектив окуляр ход лучей увеличение оптика",sum:"Двухступенчатая оптическая система: объектив даёт промежуточное изображение, окуляр увеличивает его как лупа.",b:"Объект помещают чуть дальше фокуса F₁ короткофокусного объектива — он строит увеличенное, действительное и перевёрнутое промежуточное изображение внутри тубуса.\nОкуляр работает как лупа и превращает его в мнимое, ещё сильнее увеличенное изображение для глаза. Полное увеличение ≈ Гобъектива × Гокуляра.",ex:"Разрешение обычного светового микроскопа ограничено дифракцией (половина длины волны света ≈ 200 нм).",svg:V34_SVG_MICROSCOPE},
  {id:"opt_lens_conv",s:"phys",g:"Оптика",t:"Собирающая и рассеивающая линза",k:"линза фокус диоптрии формула тонкой линзы преломление",sum:"Преломление света на сферических поверхностях собирает или рассеивает пучок лучей.",b:"Собирающая линза (толще в центре) сводит параллельные лучи в действительный фокус F. Рассеивающая (тоньше в центре) даёт мнимый фокус.\nФормула тонкой линзы: 1/F = 1/d + 1/f, где d — расстояние до предмета, f — до изображения. Оптическая сила D = 1/F (измеряется в диоптриях, дптр).",ex:"Для близорукости ставят рассеивающие линзы (D < 0), для дальнозоркости — собирающие (D > 0).",svg:V34_SVG_LENS},
  {id:"mech_gears_pair",s:"phys",g:"Механика",t:"Зубчатые передачи и редуктор",k:"шестерня редуктор передаточное число зубья момент",sum:"Передача вращения без проскальзывания с изменением скорости и крутящего момента.",b:"Ведущая шестерня с Z₁ зубьев вращает ведомую с Z₂ зубьев в противоположную сторону.\nПередаточное число i = Z₂ / Z₁ = ω₁ / ω₂. Если i > 1, скорость падает в i раз, а крутящий момент (без учёта потерь) растёт в i раз.",ex:"Чтобы сохранить направление вращения, ставят паразитную шестерню или планетарную передачу.",svg:V34_SVG_GEARS},
  {id:"dev_fridge",s:"phys",g:"Как это работает",t:"Холодильник: цикл сжатия и испарения",k:"холодильник компрессор фреон испаритель конденсатор",sum:"Холодильник не «производит холод», а перекачивает тепло изнутри комнаты в заднюю решётку.",b:"1. Компрессор сжимает пары хладагента — они нагреваются.\n2. В конденсаторе (задняя решётка) газ отдаёт тепло воздуху и превращается в жидкость.\n3. Через тонкий дроссель (капиллярную трубку) давление резко падает.\n4. В испарителе внутри камеры жидкость кипит и активно забирает тепло у продуктов.",ex:"По тому же циклу, только «наоборот», работает кондиционер и тепловой насос.",svg:V34_SVG_FRIDGE},
  {id:"dev_speaker",s:"phys",g:"Как это работает",t:"Динамик и микрофон: электродинамический принцип",k:"динамик микрофон катушка магнит звук лоренц",sum:"Взаимное превращение электрического тока и колебаний воздуха.",b:"В динамике переменный звуковой ток проходит через катушку в поле постоянного магнита. Сила Ампера/Лоренца двигает катушку вместе с диффузором вперёд-назад, создавая звуковые волны.\nВ динамическом микрофоне процесс обратный: звук двигает мембрану с катушкой, и закон электромагнитной индукции наводит слабый ток.",ex:"Импеданс динамика (4/8 Ом) нужно согласовывать с усилителем, чтобы не перегреть выход.",svg:V34_SVG_SPEAKER},
  {id:"v34_dev_1",s:"phys",g:"Как это работает",t:"Дизельный двигатель",k:"дизельный двигатель как это работает",sum:"Сжатие воздуха до ~500–700 °C и самовоспламенение впрыснутого дизельного топлива без свечей зажигания.",b:"Сжатие воздуха до ~500–700 °C и самовоспламенение впрыснутого дизельного топлива без свечей зажигания.",ex:"",svg:""},
  {id:"v34_dev_2",s:"phys",g:"Как это работает",t:"2-тактный двигатель",k:"2-тактный двигатель как это работает",sum:"Впуск/сжатие и рабочий ход/выпуск совмещены за один оборот коленвала (360°) через продувочные окна.",b:"Впуск/сжатие и рабочий ход/выпуск совмещены за один оборот коленвала (360°) через продувочные окна.",ex:"",svg:""},
  {id:"v34_dev_3",s:"phys",g:"Как это работает",t:"Коллекторный электродвигатель",k:"коллекторный электродвигатель как это работает",sum:"Постоянное поле статора и вращающийся якорь со щётками-коллектором, переключающими направление тока.",b:"Постоянное поле статора и вращающийся якорь со щётками-коллектором, переключающими направление тока.",ex:"",svg:""},
  {id:"v34_dev_4",s:"phys",g:"Как это работает",t:"Бесколлекторный двигатель (BLDC)",k:"бесколлекторный двигатель (bldc) как это работает",sum:"Вращается постоянный магнит, а обмотки статора переключает электронный контроллер (ESC) без щёток.",b:"Вращается постоянный магнит, а обмотки статора переключает электронный контроллер (ESC) без щёток.",ex:"",svg:""},
  {id:"v34_dev_5",s:"phys",g:"Как это работает",t:"Люминесцентная лампа",k:"люминесцентная лампа как это работает",sum:"Электрический разряд в парах ртути даёт УФ, который люминофор на стенках колбы превращает в видимый свет.",b:"Электрический разряд в парах ртути даёт УФ, который люминофор на стенках колбы превращает в видимый свет.",ex:"",svg:""},
  {id:"v34_dev_6",s:"phys",g:"Как это работает",t:"Микроволновая печь (магнетрон)",k:"микроволновая печь (магнетрон) как это работает",sum:"Магнетрон излучает СВЧ ~2.45 ГГц, раскачивая дипольные молекулы воды в еде и нагревая её трением.",b:"Магнетрон излучает СВЧ ~2.45 ГГц, раскачивая дипольные молекулы воды в еде и нагревая её трением.",ex:"",svg:""},
  {id:"v34_dev_7",s:"phys",g:"Как это работает",t:"Стиральная машина",k:"стиральная машина как это работает",sum:"Барабан с перфорацией, ТЭН для нагрева, помпа слива и отжим на 800–1400 об/мин за счёт центробежной силы.",b:"Барабан с перфорацией, ТЭН для нагрева, помпа слива и отжим на 800–1400 об/мин за счёт центробежной силы.",ex:"",svg:""},
  {id:"v34_dev_8",s:"phys",g:"Как это работает",t:"Электрочайник и термостат",k:"электрочайник и термостат как это работает",sum:"ТЭН греет воду, а пар по каналу нагревает биметаллическую пластину — при 100 °C она изгибается и размыкает цепь.",b:"ТЭН греет воду, а пар по каналу нагревает биметаллическую пластину — при 100 °C она изгибается и размыкает цепь.",ex:"",svg:""},
  {id:"v34_dev_9",s:"phys",g:"Как это работает",t:"Утюг с парогенератором",k:"утюг с парогенератором как это работает",sum:"Нагретая подошва (регулируется биметаллическим термостатом) размягчает волокна ткани, пар снимает складки.",b:"Нагретая подошва (регулируется биметаллическим термостатом) размягчает волокна ткани, пар снимает складки.",ex:"",svg:""},
  {id:"v34_dev_10",s:"phys",g:"Как это работает",t:"Циклонный пылесос",k:"циклонный пылесос как это работает",sum:"Воздух закручивается в конусе; тяжёлые пылинки центробежной силой прижимаются к стенке и опадают в контейнер.",b:"Воздух закручивается в конусе; тяжёлые пылинки центробежной силой прижимаются к стенке и опадают в контейнер.",ex:"",svg:""},
  {id:"v34_dev_11",s:"phys",g:"Как это работает",t:"Лифт и противовес",k:"лифт и противовес как это работает",sum:"Противовес уравновешивает кабину + ~50% загрузки, поэтому мотор преодолевает лишь разницу масс.",b:"Противовес уравновешивает кабину + ~50% загрузки, поэтому мотор преодолевает лишь разницу масс.",ex:"",svg:""},
  {id:"v34_dev_12",s:"phys",g:"Как это работает",t:"Цилиндровый замок",k:"цилиндровый замок как это работает",sum:"Подпружиненные штифты разной длины; «родной» ключ выравнивает линию разреза ровно по границе ротора.",b:"Подпружиненные штифты разной длины; «родной» ключ выравнивает линию разреза ровно по границе ротора.",ex:"",svg:""},
  {id:"v34_dev_13",s:"phys",g:"Как это работает",t:"Кварцевые часы",k:"кварцевые часы как это работает",sum:"Кристалл кварца в генераторе колеблется 32 768 Гц; делитель на 2¹⁵ даёт ровно 1 импульс в секунду.",b:"Кристалл кварца в генераторе колеблется 32 768 Гц; делитель на 2¹⁵ даёт ровно 1 импульс в секунду.",ex:"",svg:""},
  {id:"v34_dev_14",s:"phys",g:"Как это работает",t:"Механические часы",k:"механические часы как это работает",sum:"Пружина через зубчатую передачу крутит анкерный механизм, а баланс задаёт стабильный период колебаний.",b:"Пружина через зубчатую передачу крутит анкерный механизм, а баланс задаёт стабильный период колебаний.",ex:"",svg:""},
  {id:"v34_dev_15",s:"phys",g:"Как это работает",t:"Компас",k:"компас как это работает",sum:"Свободно вращающаяся намагниченная стрелка выстраивается вдоль линий магнитного поля Земли (с учётом склонения).",b:"Свободно вращающаяся намагниченная стрелка выстраивается вдоль линий магнитного поля Земли (с учётом склонения).",ex:"",svg:""},
  {id:"v34_dev_16",s:"phys",g:"Как это работает",t:"Гироскоп",k:"гироскоп как это работает",sum:"Быстро вращающийся ротор сохраняет направление оси в пространстве (момент импульса); в смартфонах — MEMS.",b:"Быстро вращающийся ротор сохраняет направление оси в пространстве (момент импульса); в смартфонах — MEMS.",ex:"",svg:""},
  {id:"v34_dev_17",s:"phys",g:"Как это работает",t:"GPS и спутниковая навигация",k:"gps и спутниковая навигация как это работает",sum:"Приёмник измеряет время прихода радиосигнала минимум от 4 спутников и вычисляет координаты (трилатерация).",b:"Приёмник измеряет время прихода радиосигнала минимум от 4 спутников и вычисляет координаты (трилатерация).",ex:"",svg:""},
  {id:"v34_dev_18",s:"phys",g:"Как это работает",t:"NFC и RFID",k:"nfc и rfid как это работает",sum:"Индуктивная связь на 13.56 МГц (NFC) или УВЧ (RFID): катушка ридера питает чип карты и читает ответ.",b:"Индуктивная связь на 13.56 МГц (NFC) или УВЧ (RFID): катушка ридера питает чип карты и читает ответ.",ex:"",svg:""},
  {id:"v34_dev_19",s:"phys",g:"Как это работает",t:"Радар (радиолокатор)",k:"радар (радиолокатор) как это работает",sum:"Отправляет короткий радиоимпульс и по времени возврата эха вычисляет дальность (s = c·t/2), а по Доплеру — скорость.",b:"Отправляет короткий радиоимпульс и по времени возврата эха вычисляет дальность (s = c·t/2), а по Доплеру — скорость.",ex:"",svg:""},
  {id:"v34_dev_20",s:"phys",g:"Как это работает",t:"Сонар (гидролокатор)",k:"сонар (гидролокатор) как это работает",sum:"Работает как радар, но в воде использует ультразвук (~1500 м/с), поскольку радиоволны в воде быстро затухают.",b:"Работает как радар, но в воде использует ультразвук (~1500 м/с), поскольку радиоволны в воде быстро затухают.",ex:"",svg:""},
  {id:"v34_dev_21",s:"phys",g:"Как это работает",t:"Экран IPS (LCD)",k:"экран ips (lcd) как это работает",sum:"Жидкие кристаллы работают как затворы перед общей LED-подсветкой; широкие углы обзора и точные цвета.",b:"Жидкие кристаллы работают как затворы перед общей LED-подсветкой; широкие углы обзора и точные цвета.",ex:"",svg:""},
  {id:"v34_dev_22",s:"phys",g:"Как это работает",t:"Экран OLED",k:"экран oled как это работает",sum:"Каждый субпиксель сам светится при токе: настоящий чёрный (выключенный пиксель), высокий контраст и тонкая матрица.",b:"Каждый субпиксель сам светится при токе: настоящий чёрный (выключенный пиксель), высокий контраст и тонкая матрица.",ex:"",svg:""},
  {id:"v34_dev_23",s:"phys",g:"Как это работает",t:"Экран E-Ink (электронные чернила)",k:"экран e-ink (электронные чернила) как это работает",sum:"Микрокапсулы с чёрными и белыми частицами двигаются электрическим полем и держат картинку без питания.",b:"Микрокапсулы с чёрными и белыми частицами двигаются электрическим полем и держат картинку без питания.",ex:"",svg:""},
  {id:"v34_dev_24",s:"phys",g:"Как это работает",t:"Li-Ion аккумулятор",k:"li-ion аккумулятор как это работает",sum:"Ионы лития перемещаются между катодом и графитовым анодом через электролит; боится переразряда и сильного нагрева.",b:"Ионы лития перемещаются между катодом и графитовым анодом через электролит; боится переразряда и сильного нагрева.",ex:"",svg:""},
  {id:"v34_dev_25",s:"phys",g:"Как это работает",t:"Солнечная панель",k:"солнечная панель как это работает",sum:"В кремниевом p–n переходе фотоны выбивают электроны (фотоэффект), создавая постоянный ток.",b:"В кремниевом p–n переходе фотоны выбивают электроны (фотоэффект), создавая постоянный ток.",ex:"",svg:""},
  {id:"v34_dev_26",s:"phys",g:"Как это работает",t:"Ветрогенератор",k:"ветрогенератор как это работает",sum:"Лопасти с аэродинамическим профилем раскручивают ротор через редуктор или прямой привод генератора.",b:"Лопасти с аэродинамическим профилем раскручивают ротор через редуктор или прямой привод генератора.",ex:"",svg:""},
  {id:"v34_dev_27",s:"phys",g:"Как это работает",t:"ГЭС (гидроэлектростанция)",k:"гэс (гидроэлектростанция) как это работает",sum:"Напор воды (потенциальная энергия mgh) крутит турбину, соединённую с синхронным генератором.",b:"Напор воды (потенциальная энергия mgh) крутит турбину, соединённую с синхронным генератором.",ex:"",svg:""},
  {id:"v34_dev_28",s:"phys",g:"Как это работает",t:"АЭС (атомная электростанция)",k:"аэс (атомная электростанция) как это работает",sum:"Деление урана-235 греет теплоноситель, тот кипятит воду во втором контуре — пар крутит турбину.",b:"Деление урана-235 греет теплоноситель, тот кипятит воду во втором контуре — пар крутит турбину.",ex:"",svg:""},
  {id:"v34_dev_29",s:"phys",g:"Как это работает",t:"Тепловой насос",k:"тепловой насос как это работает",sum:"Забирает низкопотенциальное тепло улицы/грунта и компрессором переносит его в дом с COP 3–4.",b:"Забирает низкопотенциальное тепло улицы/грунта и компрессором переносит его в дом с COP 3–4.",ex:"",svg:""},
  {id:"v34_dev_30",s:"phys",g:"Как это работает",t:"Кондиционер (сплит-система)",k:"кондиционер (сплит-система) как это работает",sum:"Фреоновый цикл между внутренним блоком (испаритель) и уличным блоком (конденсатор + компрессор).",b:"Фреоновый цикл между внутренним блоком (испаритель) и уличным блоком (конденсатор + компрессор).",ex:"",svg:""},
  {id:"v34_dev_31",s:"phys",g:"Как это работает",t:"Посудомоечная машина",k:"посудомоечная машина как это работает",sum:"Разбрызгиватели под давлением смывают жир горячей водой (55–70 °C) с энзимами, затем сушка паром.",b:"Разбрызгиватели под давлением смывают жир горячей водой (55–70 °C) с энзимами, затем сушка паром.",ex:"",svg:""},
  {id:"v34_dev_32",s:"phys",g:"Как это работает",t:"Тостер",k:"тостер как это работает",sum:"Нихромовые спирали излучают инфракрасное тепло; таймер или биметалл отключает питание и отпускает пружину.",b:"Нихромовые спирали излучают инфракрасное тепло; таймер или биметалл отключает питание и отпускает пружину.",ex:"",svg:""},
  {id:"v34_dev_33",s:"phys",g:"Как это работает",t:"Фен для волос",k:"фен для волос как это работает",sum:"Крыльчатка гонит воздух через открытую нихромовую спираль; термопредохранитель защищает от перегрева.",b:"Крыльчатка гонит воздух через открытую нихромовую спираль; термопредохранитель защищает от перегрева.",ex:"",svg:""},
  {id:"v34_dev_34",s:"phys",g:"Как это работает",t:"Электробритва",k:"электробритва как это работает",sum:"Сетчатая колеблет нож линейно, роторная вращает круглые головки; питание от Li-Ion или сети.",b:"Сетчатая колеблет нож линейно, роторная вращает круглые головки; питание от Li-Ion или сети.",ex:"",svg:""},
  {id:"v34_dev_35",s:"phys",g:"Как это работает",t:"3D-принтер CoreXY vs дрыгостол",k:"3d-принтер corexy vs дрыгостол как это работает",sum:"В CoreXY голова двигается по X/Y двумя неподвижными ремнями (выше скорость), в дрыгостоле стол ездит по Y.",b:"В CoreXY голова двигается по X/Y двумя неподвижными ремнями (выше скорость), в дрыгостоле стол ездит по Y.",ex:"",svg:""},
  {id:"v34_dev_36",s:"phys",g:"Как это работает",t:"Индукционная плита",k:"индукционная плита как это работает",sum:"Катушка создаёт переменное магнитное поле, наводящее вихревые токи Фуко прямо в ферромагнитном дне кастрюли.",b:"Катушка создаёт переменное магнитное поле, наводящее вихревые токи Фуко прямо в ферромагнитном дне кастрюли.",ex:"",svg:""},
  {id:"v34_dev_37",s:"phys",g:"Как это работает",t:"Хлебопечка",k:"хлебопечка как это работает",sum:"Сочетает планетарный/лопастный замес теста, расстойку при ~35–40 °C и выпечку ТЭНом по программе.",b:"Сочетает планетарный/лопастный замес теста, расстойку при ~35–40 °C и выпечку ТЭНом по программе.",ex:"",svg:""},
  {id:"v34_dev_38",s:"phys",g:"Как это работает",t:"Вакуумный упаковщик",k:"вакуумный упаковщик как это работает",sum:"Помпа откачивает воздух из гофрированного пакета, затем нагретая полоса запаивает полиэтиленовый край.",b:"Помпа откачивает воздух из гофрированного пакета, затем нагретая полоса запаивает полиэтиленовый край.",ex:"",svg:""},
  {id:"v34_dev_39",s:"phys",g:"Как это работает",t:"Увлажнитель ультразвуковой",k:"увлажнитель ультразвуковой как это работает",sum:"Пьезопластина на ~1.7 МГц разбивает воду в холодный микротуман, который выдувает вентилятор.",b:"Пьезопластина на ~1.7 МГц разбивает воду в холодный микротуман, который выдувает вентилятор.",ex:"",svg:""},
  {id:"v34_dev_40",s:"phys",g:"Как это работает",t:"Робот-пылесос (LiDAR)",k:"робот-пылесос (lidar) как это работает",sum:"Вращающийся лазерный дальномер строит 2D-карту комнат (SLAM) и планирует проезд змейкой.",b:"Вращающийся лазерный дальномер строит 2D-карту комнат (SLAM) и планирует проезд змейкой.",ex:"",svg:""},
  {id:"v34_dev_41",s:"phys",g:"Как это работает",t:"Пейджер и радиосигнал",k:"пейджер и радиосигнал как это работает",sum:"Односторонний приёмник на выделенной частоте: ловит короткие текстовые пакеты с большой дальностью.",b:"Односторонний приёмник на выделенной частоте: ловит короткие текстовые пакеты с большой дальностью.",ex:"",svg:""},
  {id:"v34_dev_42",s:"phys",g:"Как это работает",t:"Домофон и магнитный замок",k:"домофон и магнитный замок как это работает",sum:"Электромагнит держит стальную пластину дверцы с усилием 200–500 кг и размыкается кнопкой/ключом.",b:"Электромагнит держит стальную пластину дверцы с усилием 200–500 кг и размыкается кнопкой/ключом.",ex:"",svg:""},
  {id:"v34_dev_43",s:"phys",g:"Как это работает",t:"Тепловизор",k:"тепловизор как это работает",sum:"Матрица микроболометров ловит длинноволновое ИК-излучение (8–14 мкм) и строит карту температур.",b:"Матрица микроболометров ловит длинноволновое ИК-излучение (8–14 мкм) и строит карту температур.",ex:"",svg:""},
  {id:"v34_dev_44",s:"phys",g:"Как это работает",t:"Шуруповёрт (планетарный редуктор)",k:"шуруповёрт (планетарный редуктор) как это работает",sum:"Мощный коллекторный или BLDC-мотор + планетарный редуктор и фрикционная муфта ограничения момента.",b:"Мощный коллекторный или BLDC-мотор + планетарный редуктор и фрикционная муфта ограничения момента.",ex:"",svg:""},
  {id:"v34_dev_45",s:"phys",g:"Как это работает",t:"Электрическая зубная щётка",k:"электрическая зубная щётка как это работает",sum:"Возвратно-вращательная или звуковая (пьезо/линейный мотор на 200–350 Гц) очистка без сильного нажима.",b:"Возвратно-вращательная или звуковая (пьезо/линейный мотор на 200–350 Гц) очистка без сильного нажима.",ex:"",svg:""},
  {id:"v34_dev_46",s:"phys",g:"Как это работает",t:"Пауэрбанк (BMS + DC-DC)",k:"пауэрбанк (bms + dc-dc) как это работает",sum:"Плата защиты BMS следит за ячейками Li-Ion, а повышающий преобразователь делает 5 В / 9 В / 12 В на USB.",b:"Плата защиты BMS следит за ячейками Li-Ion, а повышающий преобразователь делает 5 В / 9 В / 12 В на USB.",ex:"",svg:""},
  {id:"v34_dev_47",s:"phys",g:"Как это работает",t:"Автоматические ворота",k:"автоматические ворота как это работает",sum:"Рейка и шестерня или линейный актуатор с концевыми выключателями и датчиком препятствий (фотоэлемент).",b:"Рейка и шестерня или линейный актуатор с концевыми выключателями и датчиком препятствий (фотоэлемент).",ex:"",svg:""},
  {id:"v34_dev_48",s:"phys",g:"Как это работает",t:"Лазерный принтер",k:"лазерный принтер как это работает",sum:"Лазер рисует заряд на фотобарабане, тонер прилипает к заряженным местам и впекается печкой при ~180–200 °C.",b:"Лазер рисует заряд на фотобарабане, тонер прилипает к заряженным местам и впекается печкой при ~180–200 °C.",ex:"",svg:""},
  {id:"v34_dev_49",s:"phys",g:"Как это работает",t:"Струйный принтер",k:"струйный принтер как это работает",sum:"Пьезо- или термокапли микролитрами вылетают из дюз (CMYK) прямо на бумагу с точностью до микрометров.",b:"Пьезо- или термокапли микролитрами вылетают из дюз (CMYK) прямо на бумагу с точностью до микрометров.",ex:"",svg:""},
  {id:"v34_dev_50",s:"phys",g:"Как это работает",t:"ИК-пульт ДУ",k:"ик-пульт ду как это работает",sum:"Светодиод на 940 нм мигает модулированным кодом (обычно 38 кГц), который не мешает дневному свету.",b:"Светодиод на 940 нм мигает модулированным кодом (обычно 38 кГц), который не мешает дневному свету.",ex:"",svg:""},
  {id:"v34_mech_1",s:"phys",g:"Механика",t:"Рычаг 1-го рода",k:"рычаг 1-го рода механика",sum:"Точка опоры между силой и грузом (качели, ножницы, лом). Выигрыш в силе = плечо силы / плечо груза.",b:"Точка опоры между силой и грузом (качели, ножницы, лом). Выигрыш в силе = плечо силы / плечо груза.",ex:"",svg:""},
  {id:"v34_mech_2",s:"phys",g:"Механика",t:"Рычаг 2-го рода",k:"рычаг 2-го рода механика",sum:"Груз между точкой опоры и силой (тачка, орехокол) — всегда даёт выигрыш в силе.",b:"Груз между точкой опоры и силой (тачка, орехокол) — всегда даёт выигрыш в силе.",ex:"",svg:""},
  {id:"v34_mech_3",s:"phys",g:"Механика",t:"Рычаг 3-го рода",k:"рычаг 3-го рода механика",sum:"Сила между опорой и грузом (пинцет, рука человека) — выигрыш в скорости и ходе.",b:"Сила между опорой и грузом (пинцет, рука человека) — выигрыш в скорости и ходе.",ex:"",svg:""},
  {id:"v34_mech_4",s:"phys",g:"Механика",t:"Подвижный и неподвижный блок",k:"подвижный и неподвижный блок механика",sum:"Неподвижный меняет лишь направление силы; подвижный даёт выигрыш в силе в 2 раза (проигрыш в пути в 2 раза).",b:"Неподвижный меняет лишь направление силы; подвижный даёт выигрыш в силе в 2 раза (проигрыш в пути в 2 раза).",ex:"",svg:""},
  {id:"v34_mech_5",s:"phys",g:"Механика",t:"Полиспаст",k:"полиспаст механика",sum:"Система из нескольких подвижных и неподвижных блоков: выигрыш в силе равен числу ветвей каната.",b:"Система из нескольких подвижных и неподвижных блоков: выигрыш в силе равен числу ветвей каната.",ex:"",svg:""},
  {id:"v34_mech_6",s:"phys",g:"Механика",t:"Цилиндрическая передача",k:"цилиндрическая передача механика",sum:"Прямозубая проста и дёшева; косозубая тише и плавнее, но создаёт осевую нагрузку на вал.",b:"Прямозубая проста и дёшева; косозубая тише и плавнее, но создаёт осевую нагрузку на вал.",ex:"",svg:""},
  {id:"v34_mech_7",s:"phys",g:"Механика",t:"Коническая передача",k:"коническая передача механика",sum:"Передаёт вращение между пересекающимися валами (чаще под углом 90°, например в редукторе болгарки).",b:"Передаёт вращение между пересекающимися валами (чаще под углом 90°, например в редукторе болгарки).",ex:"",svg:""},
  {id:"v34_mech_8",s:"phys",g:"Механика",t:"Червячная передача",k:"червячная передача механика",sum:"Большое передаточное число (10–100) в одной паре и эффект самоторможения (обратно крутить трудно).",b:"Большое передаточное число (10–100) в одной паре и эффект самоторможения (обратно крутить трудно).",ex:"",svg:""},
  {id:"v34_mech_9",s:"phys",g:"Механика",t:"Планетарная передача",k:"планетарная передача механика",sum:"Солнечная шестерня, сателлиты в водиле и коронная шестерня — компактна и держит высокий момент.",b:"Солнечная шестерня, сателлиты в водиле и коронная шестерня — компактна и держит высокий момент.",ex:"",svg:""},
  {id:"v34_mech_10",s:"phys",g:"Механика",t:"Ремённая передача",k:"ремённая передача механика",sum:"Тихая, гасит рывки и защищает мотор проскальзыванием; зубчатый ремень (ГРМ) сохраняет фазы.",b:"Тихая, гасит рывки и защищает мотор проскальзыванием; зубчатый ремень (ГРМ) сохраняет фазы.",ex:"",svg:""},
  {id:"v34_mech_11",s:"phys",g:"Механика",t:"Цепная передача",k:"цепная передача механика",sum:"Нет проскальзывания, высокий КПД (~96–98%), работает на большом межосевом расстоянии (велосипед, мотоцикл).",b:"Нет проскальзывания, высокий КПД (~96–98%), работает на большом межосевом расстоянии (велосипед, мотоцикл).",ex:"",svg:""},
  {id:"v34_mech_12",s:"phys",g:"Механика",t:"Подшипник качения",k:"подшипник качения механика",sum:"Шарики или ролики заменяют трение скольжения трением качения, резко снижая потери и износ.",b:"Шарики или ролики заменяют трение скольжения трением качения, резко снижая потери и износ.",ex:"",svg:""},
  {id:"v34_mech_13",s:"phys",g:"Механика",t:"Подшипник скольжения",k:"подшипник скольжения механика",sum:"Втулка из бронзы/полимера или масляный клин (вкладыши коленвала ДВС); дёшев и компактен.",b:"Втулка из бронзы/полимера или масляный клин (вкладыши коленвала ДВС); дёшев и компактен.",ex:"",svg:""},
  {id:"v34_mech_14",s:"phys",g:"Механика",t:"Муфта жёсткая и упругая",k:"муфта жёсткая и упругая механика",sum:"Соединяет соосные валы; упругая компенсирует небольшие перекосы и гасит крутильные удары.",b:"Соединяет соосные валы; упругая компенсирует небольшие перекосы и гасит крутильные удары.",ex:"",svg:""},
  {id:"v34_mech_15",s:"phys",g:"Механика",t:"Сцепление автомобиля",k:"сцепление автомобиля механика",sum:"Фрикционный диск плавно соединяет/разъединяет двигатель и коробку передач при старте и переключении.",b:"Фрикционный диск плавно соединяет/разъединяет двигатель и коробку передач при старте и переключении.",ex:"",svg:""},
  {id:"v34_mech_16",s:"phys",g:"Механика",t:"Коробка передач (МКПП/АКПП)",k:"коробка передач (мкпп/акпп) механика",sum:"Меняет передаточное число, чтобы двигатель всегда работал в эффективном диапазоне оборотов.",b:"Меняет передаточное число, чтобы двигатель всегда работал в эффективном диапазоне оборотов.",ex:"",svg:""},
  {id:"v34_mech_17",s:"phys",g:"Механика",t:"Дифференциал",k:"дифференциал механика",sum:"Делит момент между левым и правым колесом, позволяя им крутиться с разной скоростью в повороте.",b:"Делит момент между левым и правым колесом, позволяя им крутиться с разной скоростью в повороте.",ex:"",svg:""},
  {id:"v34_mech_18",s:"phys",g:"Механика",t:"Дисковые тормоза",k:"дисковые тормоза механика",sum:"Суппорт прижимает колодки к стальному диску, превращая кинетическую энергию в тепло.",b:"Суппорт прижимает колодки к стальному диску, превращая кинетическую энергию в тепло.",ex:"",svg:""},
  {id:"v34_mech_19",s:"phys",g:"Механика",t:"Амортизатор (демпфер)",k:"амортизатор (демпфер) механика",sum:"Поршень продавливает масло через калиброванные клапаны, гася колебания пружины подвески.",b:"Поршень продавливает масло через калиброванные клапаны, гася колебания пружины подвески.",ex:"",svg:""},
  {id:"v34_mech_20",s:"phys",g:"Механика",t:"Гидравлический пресс",k:"гидравлический пресс механика",sum:"По закону Паскаля малое усилие на малом поршне создаёт пропорционально большую силу на большом (F₂/F₁ = S₂/S₁).",b:"По закону Паскаля малое усилие на малом поршне создаёт пропорционально большую силу на большом (F₂/F₁ = S₂/S₁).",ex:"",svg:""},
  {id:"v34_mech_21",s:"phys",g:"Механика",t:"Пневматический привод",k:"пневматический привод механика",sum:"Сжатый воздух (обычно 6–8 бар) двигает поршень цилиндра: быстро и чисто, но воздух сжимаем.",b:"Сжатый воздух (обычно 6–8 бар) двигает поршень цилиндра: быстро и чисто, но воздух сжимаем.",ex:"",svg:""},
  {id:"v34_mech_22",s:"phys",g:"Механика",t:"Центробежный насос",k:"центробежный насос механика",sum:"Крыльчатка разгоняет жидкость от центра к краю корпуса, создавая напор и непрерывный поток.",b:"Крыльчатка разгоняет жидкость от центра к краю корпуса, создавая напор и непрерывный поток.",ex:"",svg:""},
  {id:"v34_mech_23",s:"phys",g:"Механика",t:"Поршневой насос",k:"поршневой насос механика",sum:"Возвратно-поступательный поршень и два обратных клапана создают высокое давление на малых расходах.",b:"Возвратно-поступательный поршень и два обратных клапана создают высокое давление на малых расходах.",ex:"",svg:""},
  {id:"v34_mech_24",s:"phys",g:"Механика",t:"Обратный клапан",k:"обратный клапан механика",sum:"Пропускает воду или воздух только в одном направлении — защищает от обратного потока.",b:"Пропускает воду или воздух только в одном направлении — защищает от обратного потока.",ex:"",svg:""},
  {id:"v34_mech_25",s:"phys",g:"Механика",t:"Предохранительный клапан",k:"предохранительный клапан механика",sum:"Сбрасывает избыточное давление при превышении порога (бойлер, компрессор, гидросистема).",b:"Сбрасывает избыточное давление при превышении порога (бойлер, компрессор, гидросистема).",ex:"",svg:""},
  {id:"v34_mech_26",s:"phys",g:"Механика",t:"Резьбовое соединение (шаг, момент)",k:"резьбовое соединение (шаг, момент) механика",sum:"Самотормозящая клиновая пара; стандартная метрическая резьба M6×1, M8×1.25; момент затяжки в Н·м.",b:"Самотормозящая клиновая пара; стандартная метрическая резьба M6×1, M8×1.25; момент затяжки в Н·м.",ex:"",svg:""},
  {id:"v34_mech_27",s:"phys",g:"Механика",t:"Шпонка и шлицевое соединение",k:"шпонка и шлицевое соединение механика",sum:"Передают крутящий момент между валом и шестернёй/ступицей без проворачивания.",b:"Передают крутящий момент между валом и шестернёй/ступицей без проворачивания.",ex:"",svg:""},
  {id:"v34_mech_28",s:"phys",g:"Механика",t:"Пружина сжатия и растяжения",k:"пружина сжатия и растяжения механика",sum:"Запасает упругую энергию по закону Гука: F = k·Δx, E = k·Δx²/2.",b:"Запасает упругую энергию по закону Гука: F = k·Δx, E = k·Δx²/2.",ex:"",svg:""},
  {id:"v34_mech_29",s:"phys",g:"Механика",t:"Храповой механизм",k:"храповой механизм механика",sum:"Зубчатое колесо + собачка: разрешает вращение только в одну сторону (трещотка, лебёдка).",b:"Зубчатое колесо + собачка: разрешает вращение только в одну сторону (трещотка, лебёдка).",ex:"",svg:""},
  {id:"v34_mech_30",s:"phys",g:"Механика",t:"Кривошипно-шатунный механизм",k:"кривошипно-шатунный механизм механика",sum:"Превращает возвратно-поступательное движение поршня во вращение коленвала (и наоборот).",b:"Превращает возвратно-поступательное движение поршня во вращение коленвала (и наоборот).",ex:"",svg:""},
  {id:"v34_mech_31",s:"phys",g:"Механика",t:"Кулачковый механизм",k:"кулачковый механизм механика",sum:"Профилированный кулачок задаёт нужный закон подъёма толкателя (клапаны в двигателе).",b:"Профилированный кулачок задаёт нужный закон подъёма толкателя (клапаны в двигателе).",ex:"",svg:""},
  {id:"v34_mech_32",s:"phys",g:"Механика",t:"Маховик",k:"маховик механика",sum:"Тяжёлый вращающийся диск с большим моментом инерции — сглаживает неравномерность работы ДВС.",b:"Тяжёлый вращающийся диск с большим моментом инерции — сглаживает неравномерность работы ДВС.",ex:"",svg:""},
  {id:"v34_mech_33",s:"phys",g:"Механика",t:"Трение покоя, скольжения и качения",k:"трение покоя, скольжения и качения механика",sum:"Fтр = μ·N. Трение покоя обычно больше скольжения; качения в десятки раз меньше скольжения.",b:"Fтр = μ·N. Трение покоя обычно больше скольжения; качения в десятки раз меньше скольжения.",ex:"",svg:""},
  {id:"v34_mech_34",s:"phys",g:"Механика",t:"Усталость металла",k:"усталость металла механика",sum:"Разрушение от многократных циклических нагрузок ниже предела прочности; начинается с микротрещин у концентраторов.",b:"Разрушение от многократных циклических нагрузок ниже предела прочности; начинается с микротрещин у концентраторов.",ex:"",svg:""},
  {id:"v34_mech_35",s:"phys",g:"Механика",t:"Напряжение и деформация",k:"напряжение и деформация механика",sum:"Механическое напряжение σ = F/S (Па), относительное удлинение ε = ΔL/L; модуль Юнга E = σ/ε.",b:"Механическое напряжение σ = F/S (Па), относительное удлинение ε = ΔL/L; модуль Юнга E = σ/ε.",ex:"",svg:""},
  {id:"v34_mech_36",s:"phys",g:"Механика",t:"Допуск и посадка",k:"допуск и посадка механика",sum:"Зазор/натяг между валом и отверстием; в 3D-печати обычно закладывают 0.2–0.4 мм зазора.",b:"Зазор/натяг между валом и отверстием; в 3D-печати обычно закладывают 0.2–0.4 мм зазора.",ex:"",svg:""},
  {id:"v34_mech_37",s:"phys",g:"Механика",t:"Момент силы (крутящий момент)",k:"момент силы (крутящий момент) механика",sum:"M = F·d (Н·м) — способность силы повернуть тело относительно оси.",b:"M = F·d (Н·м) — способность силы повернуть тело относительно оси.",ex:"",svg:""},
  {id:"v34_mech_38",s:"phys",g:"Механика",t:"Центр масс и устойчивость",k:"центр масс и устойчивость механика",sum:"Тело устойчиво, пока вертикаль из центра масс проходит внутри площади опоры.",b:"Тело устойчиво, пока вертикаль из центра масс проходит внутри площади опоры.",ex:"",svg:""},
  {id:"v34_mech_39",s:"phys",g:"Механика",t:"Маятник и резонанс",k:"маятник и резонанс механика",sum:"Совпадение частоты внешнего воздействия с собственной частотой резко увеличивает амплитуду.",b:"Совпадение частоты внешнего воздействия с собственной частотой резко увеличивает амплитуду.",ex:"",svg:""},
  {id:"v34_mech_40",s:"phys",g:"Механика",t:"Эффект Бернулли",k:"эффект бернулли механика",sum:"В сужении потока скорость жидкости/газа растёт, а статическое давление падает (пульверизатор, крыло).",b:"В сужении потока скорость жидкости/газа растёт, а статическое давление падает (пульверизатор, крыло).",ex:"",svg:""},
  {id:"v34_mech_41",s:"phys",g:"Механика",t:"Подъёмная сила крыла",k:"подъёмная сила крыла механика",sum:"Профиль и угол атаки отклоняют поток воздуха вниз, создавая разницу давлений сверху и снизу.",b:"Профиль и угол атаки отклоняют поток воздуха вниз, создавая разницу давлений сверху и снизу.",ex:"",svg:""},
  {id:"v34_mech_42",s:"phys",g:"Механика",t:"Арки и фермы",k:"арки и фермы механика",sum:"Арка переводит изгиб в сжатие; треугольная ферма жёстка, потому что треугольник не меняет форму без изменения сторон.",b:"Арка переводит изгиб в сжатие; треугольная ферма жёстка, потому что треугольник не меняет форму без изменения сторон.",ex:"",svg:""},
  {id:"v34_mech_43",s:"phys",g:"Механика",t:"Кавитация",k:"кавитация механика",sum:"Вскипание жидкости в зоне низкого давления с последующим схлопыванием пузырьков — разрушает гребные винты.",b:"Вскипание жидкости в зоне низкого давления с последующим схлопыванием пузырьков — разрушает гребные винты.",ex:"",svg:""},
  {id:"v34_mech_44",s:"phys",g:"Механика",t:"Балансировка роторов",k:"балансировка роторов механика",sum:"Смещение центра масс к оси вращения убирает вибрацию на высоких оборотах (колёса, кулеры).",b:"Смещение центра масс к оси вращения убирает вибрацию на высоких оборотах (колёса, кулеры).",ex:"",svg:""},
  {id:"v34_mech_45",s:"phys",g:"Механика",t:"КПД механизма",k:"кпд механизма механика",sum:"η = Aполезная / Aзатраченная × 100%; всегда меньше 100% из-за трения, нагрева и потерь.",b:"η = Aполезная / Aзатраченная × 100%; всегда меньше 100% из-за трения, нагрева и потерь.",ex:"",svg:""},
  {id:"v34_el_2",s:"phys",g:"Электричество",t:"Законы Кирхгофа",k:"законы кирхгофа электричество",sum:"1-й: сумма токов в узле равна 0. 2-й: сумма напряжений в замкнутом контуре равна 0.",b:"1-й: сумма токов в узле равна 0. 2-й: сумма напряжений в замкнутом контуре равна 0.",ex:"",svg:""},
  {id:"v34_el_3",s:"phys",g:"Электричество",t:"Мощность постоянного тока",k:"мощность постоянного тока электричество",sum:"P = U·I = I²·R = U²/R (Вт). Показывает, сколько джоулей энергии выделяется в секунду.",b:"P = U·I = I²·R = U²/R (Вт). Показывает, сколько джоулей энергии выделяется в секунду.",ex:"",svg:""},
  {id:"v34_el_4",s:"phys",g:"Электричество",t:"Переменный ток (AC) и частота",k:"переменный ток (ac) и частота электричество",sum:"Синусоидальное напряжение; в сети 230 В (действующее), амплитуда ~325 В, частота 50 Гц.",b:"Синусоидальное напряжение; в сети 230 В (действующее), амплитуда ~325 В, частота 50 Гц.",ex:"",svg:""},
  {id:"v34_el_5",s:"phys",g:"Электричество",t:"Постоянный ток (DC)",k:"постоянный ток (dc) электричество",sum:"Направление и величина тока стабильны (аккумуляторы, USB, питание микросхем).",b:"Направление и величина тока стабильны (аккумуляторы, USB, питание микросхем).",ex:"",svg:""},
  {id:"v34_el_6",s:"phys",g:"Электричество",t:"Трансформатор",k:"трансформатор электричество",sum:"Две катушки на общем сердечнике; работает только на AC. U₂/U₁ ≈ N₂/N₁ (повышает/понижает напряжение).",b:"Две катушки на общем сердечнике; работает только на AC. U₂/U₁ ≈ N₂/N₁ (повышает/понижает напряжение).",ex:"",svg:""},
  {id:"v34_el_7",s:"phys",g:"Электричество",t:"Диод и его ВАХ",k:"диод и его вах электричество",sum:"Полупроводниковый клапан: пропускает ток в прямом направлении (падение ~0.6–0.7 В у кремния) и запирает в обратном.",b:"Полупроводниковый клапан: пропускает ток в прямом направлении (падение ~0.6–0.7 В у кремния) и запирает в обратном.",ex:"",svg:""},
  {id:"v34_el_8",s:"phys",g:"Электричество",t:"Диодный мост (выпрямитель)",k:"диодный мост (выпрямитель) электричество",sum:"Четыре диода превращают переменное напряжение AC в пульсирующее постоянное DC.",b:"Четыре диода превращают переменное напряжение AC в пульсирующее постоянное DC.",ex:"",svg:""},
  {id:"v34_el_9",s:"phys",g:"Электричество",t:"Стабилитрон (диод Зенера)",k:"стабилитрон (диод зенера) электричество",sum:"Работает на контролируемом обратном пробое, удерживая опорное напряжение на нагрузке.",b:"Работает на контролируемом обратном пробое, удерживая опорное напряжение на нагрузке.",ex:"",svg:""},
  {id:"v34_el_10",s:"phys",g:"Электричество",t:"Биполярный транзистор (BJT)",k:"биполярный транзистор (bjt) электричество",sum:"Управляется током базы: малый ток база-эмиттер открывает больший ток коллектор-эмиттер (NPN/PNP).",b:"Управляется током базы: малый ток база-эмиттер открывает больший ток коллектор-эмиттер (NPN/PNP).",ex:"",svg:""},
  {id:"v34_el_11",s:"phys",g:"Электричество",t:"Полевой транзистор (MOSFET)",k:"полевой транзистор (mosfet) электричество",sum:"Управляется напряжением на затворе (почти без тока в статике); идеален как быстрый ключ для питания.",b:"Управляется напряжением на затворе (почти без тока в статике); идеален как быстрый ключ для питания.",ex:"",svg:""},
  {id:"v34_el_12",s:"phys",g:"Электричество",t:"Конденсатор (ёмкость, ESR)",k:"конденсатор (ёмкость, esr) электричество",sum:"Запасает энергию в электрическом поле: E = C·U²/2. Пропускает переменный ток и блокирует постоянный.",b:"Запасает энергию в электрическом поле: E = C·U²/2. Пропускает переменный ток и блокирует постоянный.",ex:"",svg:""},
  {id:"v34_el_13",s:"phys",g:"Электричество",t:"Катушка индуктивности (дроссель)",k:"катушка индуктивности (дроссель) электричество",sum:"Запасает энергию в магнитном поле: E = L·I²/2. Противостоит резкому изменению тока.",b:"Запасает энергию в магнитном поле: E = L·I²/2. Противостоит резкому изменению тока.",ex:"",svg:""},
  {id:"v34_el_14",s:"phys",g:"Электричество",t:"Электромагнитное реле",k:"электромагнитное реле электричество",sum:"Катушка притягивает якорь и замыкает силовые контакты — слабым сигналом можно включать мощную нагрузку 230 В.",b:"Катушка притягивает якорь и замыкает силовые контакты — слабым сигналом можно включать мощную нагрузку 230 В.",ex:"",svg:""},
  {id:"v34_el_15",s:"phys",g:"Электричество",t:"Оптопара (оптоизоляция)",k:"оптопара (оптоизоляция) электричество",sum:"Светодиод + фототранзистор внутри одного корпуса: передаёт сигнал без гальванической связи цепей.",b:"Светодиод + фототранзистор внутри одного корпуса: передаёт сигнал без гальванической связи цепей.",ex:"",svg:""},
  {id:"v34_el_16",s:"phys",g:"Электричество",t:"Линейный стабилизатор (LDO)",k:"линейный стабилизатор (ldo) электричество",sum:"Гасит лишнее напряжение в тепло (например 12 В → 5 В греется сильно при большом токе).",b:"Гасит лишнее напряжение в тепло (например 12 В → 5 В греется сильно при большом токе).",ex:"",svg:""},
  {id:"v34_el_17",s:"phys",g:"Электричество",t:"Импульсный преобразователь (Buck/Boost)",k:"импульсный преобразователь (buck/boost) электричество",sum:"Быстрый ключ + дроссель + диод + конденсатор: высокий КПД 85–95% (понижает Buck или повышает Boost).",b:"Быстрый ключ + дроссель + диод + конденсатор: высокий КПД 85–95% (понижает Buck или повышает Boost).",ex:"",svg:""},
  {id:"v34_el_18",s:"phys",g:"Электричество",t:"ШИМ (PWM)",k:"шим (pwm) электричество",sum:"Регулирует среднюю мощность изменением коэффициента заполнения импульсов (яркость LED, скорость кулеров).",b:"Регулирует среднюю мощность изменением коэффициента заполнения импульсов (яркость LED, скорость кулеров).",ex:"",svg:""},
  {id:"v34_el_19",s:"phys",g:"Электричество",t:"Операционный усилитель (ОУ)",k:"операционный усилитель (оу) электричество",sum:"Дифференциальный усилитель с огромным усилением; с обратной связью работает как усилитель, сумматор или компаратор.",b:"Дифференциальный усилитель с огромным усилением; с обратной связью работает как усилитель, сумматор или компаратор.",ex:"",svg:""},
  {id:"v34_el_20",s:"phys",g:"Электричество",t:"Делитель напряжения",k:"делитель напряжения электричество",sum:"Два последовательных резистора: Uвых = Uвх · R₂ / (R₁ + R₂). Не подходит для мощных нагрузок.",b:"Два последовательных резистора: Uвых = Uвх · R₂ / (R₁ + R₂). Не подходит для мощных нагрузок.",ex:"",svg:""},
  {id:"v34_el_21",s:"phys",g:"Электричество",t:"Подтягивающий резистор (Pull-up)",k:"подтягивающий резистор (pull-up) электричество",sum:"Притягивает вход микроконтроллера к питанию (или GND), чтобы вывод не «висел в воздухе» и не ловил наводки.",b:"Притягивает вход микроконтроллера к питанию (или GND), чтобы вывод не «висел в воздухе» и не ловил наводки.",ex:"",svg:""},
  {id:"v34_el_22",s:"phys",g:"Электричество",t:"Логические вентили (AND, OR, NOT, XOR)",k:"логические вентили (and, or, not, xor) электричество",sum:"Базовые кирпичики цифровой электроники; из NAND/NOR можно собрать любую логическую функцию.",b:"Базовые кирпичики цифровой электроники; из NAND/NOR можно собрать любую логическую функцию.",ex:"",svg:""},
  {id:"v34_el_23",s:"phys",g:"Электричество",t:"Триггер (D/JK-триггер)",k:"триггер (d/jk-триггер) электричество",sum:"Ячейка памяти на 1 бит: хранит состояние до следующего тактового импульса (основа регистров).",b:"Ячейка памяти на 1 бит: хранит состояние до следующего тактового импульса (основа регистров).",ex:"",svg:""},
  {id:"v34_el_24",s:"phys",g:"Электричество",t:"АЦП и ЦАП (ADC/DAC)",k:"ацп и цап (adc/dac) электричество",sum:"АЦП переводит аналоговое напряжение в число (например 10/12 бит); ЦАП делает обратное (вывод звука).",b:"АЦП переводит аналоговое напряжение в число (например 10/12 бит); ЦАП делает обратное (вывод звука).",ex:"",svg:""},
  {id:"v34_el_25",s:"phys",g:"Электричество",t:"Резонансный LC-контур",k:"резонансный lc-контур электричество",sum:"Обменивает энергию между C и L на частоте f = 1/(2π√LC) — основа радиоприёмников и фильтров.",b:"Обменивает энергию между C и L на частоте f = 1/(2π√LC) — основа радиоприёмников и фильтров.",ex:"",svg:""},
  {id:"v34_el_26",s:"phys",g:"Электричество",t:"RC-фильтр (ФНЧ и ФВЧ)",k:"rc-фильтр (фнч и фвч) электричество",sum:"ФНЧ пропускает низкие частоты и сглаживает шум; ФВЧ пропускает высокие и отсекает постоянную составляющую.",b:"ФНЧ пропускает низкие частоты и сглаживает шум; ФВЧ пропускает высокие и отсекает постоянную составляющую.",ex:"",svg:""},
  {id:"v34_el_27",s:"phys",g:"Электричество",t:"Защита: автомат vs УЗО",k:"защита: автомат vs узо электричество",sum:"Автоматический выключатель защищает проводку от перегрузки и КЗ; УЗО защищает человека от тока утечки (30 мА).",b:"Автоматический выключатель защищает проводку от перегрузки и КЗ; УЗО защищает человека от тока утечки (30 мА).",ex:"",svg:""},
  {id:"v34_el_28",s:"phys",g:"Электричество",t:"Дифавтомат",k:"дифавтомат электричество",sum:"Объединяет в одном корпусе функции автоматического выключателя и УЗО.",b:"Объединяет в одном корпусе функции автоматического выключателя и УЗО.",ex:"",svg:""},
  {id:"v34_el_29",s:"phys",g:"Электричество",t:"Заземление (PE)",k:"заземление (pe) электричество",sum:"Отдельный жёлто-зелёный провод соединяет металлические корпуса приборов с землёй для срабатывания защиты.",b:"Отдельный жёлто-зелёный провод соединяет металлические корпуса приборов с землёй для срабатывания защиты.",ex:"",svg:""},
  {id:"v34_el_30",s:"phys",g:"Электричество",t:"Мультиметр: замер U, I, R",k:"мультиметр: замер u, i, r электричество",sum:"Напряжение меряют параллельно, ток — в разрыв цепи (последовательно), сопротивление — только без питания!",b:"Напряжение меряют параллельно, ток — в разрыв цепи (последовательно), сопротивление — только без питания!",ex:"",svg:""},
  {id:"v34_el_31",s:"phys",g:"Электричество",t:"Осциллограф",k:"осциллограф электричество",sum:"Показывает форму сигнала во времени U(t): амплитуду, частоту, пульсации питания, ШИМ и помехи.",b:"Показывает форму сигнала во времени U(t): амплитуду, частоту, пульсации питания, ШИМ и помехи.",ex:"",svg:""},
  {id:"v34_el_32",s:"phys",g:"Электричество",t:"Пайка: припой и флюс",k:"пайка: припой и флюс электричество",sum:"Флюс снимает оксидную плёнку, припой смачивает детали при 300–350 °C. Хорошая пайка — блестящий вогнутый конус.",b:"Флюс снимает оксидную плёнку, припой смачивает детали при 300–350 °C. Хорошая пайка — блестящий вогнутый конус.",ex:"",svg:""},
  {id:"v34_el_33",s:"phys",g:"Электричество",t:"Предохранитель (плавкий/PTC)",k:"предохранитель (плавкий/ptc) электричество",sum:"Разрывает цепь при превышении тока; PTC (самовосстанавливающийся) после остывания снова проводит.",b:"Разрывает цепь при превышении тока; PTC (самовосстанавливающийся) после остывания снова проводит.",ex:"",svg:""},
  {id:"v34_el_34",s:"phys",g:"Электричество",t:"Термистор (NTC/PTC)",k:"термистор (ntc/ptc) электричество",sum:"Резистор, сопротивление которого сильно зависит от температуры; используется в датчиках и защите пускового тока.",b:"Резистор, сопротивление которого сильно зависит от температуры; используется в датчиках и защите пускового тока.",ex:"",svg:""},
  {id:"v34_el_35",s:"phys",g:"Электричество",t:"Фоторезистор и фотодиод",k:"фоторезистор и фотодиод электричество",sum:"Меняют сопротивление или ток под действием света (датчики освещённости, автояркость).",b:"Меняют сопротивление или ток под действием света (датчики освещённости, автояркость).",ex:"",svg:""},
  {id:"v34_el_36",s:"phys",g:"Электричество",t:"Датчик Холла",k:"датчик холла электричество",sum:"Реагирует на магнитное поле — определяет обороты вентиляторов, положение вала BLDC и крышки ноутбука.",b:"Реагирует на магнитное поле — определяет обороты вентиляторов, положение вала BLDC и крышки ноутбука.",ex:"",svg:""},
  {id:"v34_el_37",s:"phys",g:"Электричество",t:"Пьезоэлемент",k:"пьезоэлемент электричество",sum:"При сжатии даёт напряжение (зажигалка, датчик удара), при напряжении — изгибается (пищалка, зуммер).",b:"При сжатии даёт напряжение (зажигалка, датчик удара), при напряжении — изгибается (пищалка, зуммер).",ex:"",svg:""},
  {id:"v34_el_38",s:"phys",g:"Электричество",t:"Энкодер (инкрементальный)",k:"энкодер (инкрементальный) электричество",sum:"Два сдвинутых по фазе сигнала (A/B) показывают и шаг поворота, и направление (крутилка громкости).",b:"Два сдвинутых по фазе сигнала (A/B) показывают и шаг поворота, и направление (крутилка громкости).",ex:"",svg:""},
  {id:"v34_el_39",s:"phys",g:"Электричество",t:"Шины I2C, SPI и UART",k:"шины i2c, spi и uart электричество",sum:"I2C — 2 провода (SDA/SCL) для датчиков; SPI — быстрая (MOSI/MISO/SCK/CS); UART — точка-точка (TX/RX).",b:"I2C — 2 провода (SDA/SCL) для датчиков; SPI — быстрая (MOSI/MISO/SCK/CS); UART — точка-точка (TX/RX).",ex:"",svg:""},
  {id:"v34_el_40",s:"phys",g:"Электричество",t:"Короткое замыкание (КЗ)",k:"короткое замыкание (кз) электричество",sum:"Соединение полюсов источника с почти нулевым сопротивлением → резкий скачок тока и нагрев проводов.",b:"Соединение полюсов источника с почти нулевым сопротивлением → резкий скачок тока и нагрев проводов.",ex:"",svg:""},
  {id:"v34_el_41",s:"phys",g:"Электричество",t:"Трёхфазная сеть 380/400 В",k:"трёхфазная сеть 380/400 в электричество",sum:"Три синусоиды, сдвинутые на 120°. Между фазой и нулём — 230 В, между двумя фазами — 400 В.",b:"Три синусоиды, сдвинутые на 120°. Между фазой и нулём — 230 В, между двумя фазами — 400 В.",ex:"",svg:""},
  {id:"v34_el_42",s:"phys",g:"Электричество",t:"Твердотельное реле (SSR)",k:"твердотельное реле (ssr) электричество",sum:"Бесконтактное переключение симистором/MOSFET через оптопару: бесшумное и долговечное.",b:"Бесконтактное переключение симистором/MOSFET через оптопару: бесшумное и долговечное.",ex:"",svg:""},
  {id:"v34_el_43",s:"phys",g:"Электричество",t:"Симистор (TRIAC)",k:"симистор (triac) электричество",sum:"Управляет мощностью переменного тока AC (диммеры ламп, регуляторы оборотов пылесоса/дрели).",b:"Управляет мощностью переменного тока AC (диммеры ламп, регуляторы оборотов пылесоса/дрели).",ex:"",svg:""},
  {id:"v34_el_44",s:"phys",g:"Электричество",t:"Датчик ультразвуковой (HC-SR04)",k:"датчик ультразвуковой (hc-sr04) электричество",sum:"Шлёт пачку 40 кГц и по времени эха считает расстояние d = v·t/2 (v ≈ 343 м/с).",b:"Шлёт пачку 40 кГц и по времени эха считает расстояние d = v·t/2 (v ≈ 343 м/с).",ex:"",svg:""},
  {id:"v34_el_45",s:"phys",g:"Электричество",t:"Активный и реактивный ток",k:"активный и реактивный ток электричество",sum:"Резисторы потребляют активную мощность (Вт); катушки и конденсаторы создают реактивный обмен (вар).",b:"Резисторы потребляют активную мощность (Вт); катушки и конденсаторы создают реактивный обмен (вар).",ex:"",svg:""},
  {id:"v34_el_46",s:"phys",g:"Электричество",t:"Эффект Пельтье",k:"эффект пельтье электричество",sum:"При токе через спай двух полупроводников одна сторона охлаждается, другая греется (мини-холодильники).",b:"При токе через спай двух полупроводников одна сторона охлаждается, другая греется (мини-холодильники).",ex:"",svg:""},
  {id:"v34_el_47",s:"phys",g:"Электричество",t:"Закон Джоуля–Ленца",k:"закон джоуля–ленца электричество",sum:"Q = I²·R·t — количество теплоты, выделяющееся проводником с током.",b:"Q = I²·R·t — количество теплоты, выделяющееся проводником с током.",ex:"",svg:""},
  {id:"v34_el_48",s:"phys",g:"Электричество",t:"Травление и слои печатной платы",k:"травление и слои печатной платы электричество",sum:"Текстолит FR-4 с медной фольгой; в многослойных платах (ПК) 4–12 слоёв с переходными отверстиями (via).",b:"Текстолит FR-4 с медной фольгой; в многослойных платах (ПК) 4–12 слоёв с переходными отверстиями (via).",ex:"",svg:""},
  {id:"v34_opt_1",s:"phys",g:"Оптика",t:"Отражение света",k:"отражение света оптика",sum:"Угол падения равен углу отражения; падающий и отражённый лучи лежат в одной плоскости с нормалью.",b:"Угол падения равен углу отражения; падающий и отражённый лучи лежат в одной плоскости с нормалью.",ex:"",svg:""},
  {id:"v34_opt_2",s:"phys",g:"Оптика",t:"Преломление (закон Снеллиуса)",k:"преломление (закон снеллиуса) оптика",sum:"n₁·sin(α) = n₂·sin(β). При переходе из воздуха в стекло или воду луч приближается к нормали.",b:"n₁·sin(α) = n₂·sin(β). При переходе из воздуха в стекло или воду луч приближается к нормали.",ex:"",svg:""},
  {id:"v34_opt_3",s:"phys",g:"Оптика",t:"Полное внутреннее отражение",k:"полное внутреннее отражение оптика",sum:"При выходе из более плотной среды под углом больше критического свет целиком отражается внутрь (оптоволокно).",b:"При выходе из более плотной среды под углом больше критического свет целиком отражается внутрь (оптоволокно).",ex:"",svg:""},
  {id:"v34_opt_4",s:"phys",g:"Оптика",t:"Телескоп: рефрактор и рефлектор",k:"телескоп: рефрактор и рефлектор оптика",sum:"Рефрактор собирает свет линзой, рефлектор — вогнутым зеркалом (нет хроматической аберрации).",b:"Рефрактор собирает свет линзой, рефлектор — вогнутым зеркалом (нет хроматической аберрации).",ex:"",svg:""},
  {id:"v34_opt_5",s:"phys",g:"Оптика",t:"Бинокль и призмы Порро",k:"бинокль и призмы порро оптика",sum:"Призмы внутри бинокля переворачивают изображение обратно в прямое и укорачивают корпус.",b:"Призмы внутри бинокля переворачивают изображение обратно в прямое и укорачивают корпус.",ex:"",svg:""},
  {id:"v34_opt_6",s:"phys",g:"Оптика",t:"Фотоаппарат: диафрагма, выдержка, ISO",k:"фотоаппарат: диафрагма, выдержка, iso оптика",sum:"Диафрагма регулирует свет и глубину резкости (f/1.8 размывает фон), выдержка — смаз движения, ISO — усиление.",b:"Диафрагма регулирует свет и глубину резкости (f/1.8 размывает фон), выдержка — смаз движения, ISO — усиление.",ex:"",svg:""},
  {id:"v34_opt_7",s:"phys",g:"Оптика",t:"Плоское, вогнутое и выпуклое зеркало",k:"плоское, вогнутое и выпуклое зеркало оптика",sum:"Вогнутое фокусирует лучи (прожектор), выпуклое расширяет обзор (зеркала безопасности).",b:"Вогнутое фокусирует лучи (прожектор), выпуклое расширяет обзор (зеркала безопасности).",ex:"",svg:""},
  {id:"v34_opt_8",s:"phys",g:"Оптика",t:"Призма и дисперсия света",k:"призма и дисперсия света оптика",sum:"Показатель преломления зависит от длины волны: синий преломляется сильнее красного, белый раскладывается в спектр.",b:"Показатель преломления зависит от длины волны: синий преломляется сильнее красного, белый раскладывается в спектр.",ex:"",svg:""},
  {id:"v34_opt_9",s:"phys",g:"Оптика",t:"Как появляется радуга",k:"как появляется радуга оптика",sum:"Солнечный свет преломляется и отражается внутри капель дождя (углы ~40–42° относительно тени головы).",b:"Солнечный свет преломляется и отражается внутри капель дождя (углы ~40–42° относительно тени головы).",ex:"",svg:""},
  {id:"v34_opt_10",s:"phys",g:"Оптика",t:"Мираж",k:"мираж оптика",sum:"Искривление лучей в слоях воздуха разной температуры и плотности (горячий асфальт или пустыня).",b:"Искривление лучей в слоях воздуха разной температуры и плотности (горячий асфальт или пустыня).",ex:"",svg:""},
  {id:"v34_opt_11",s:"phys",g:"Оптика",t:"Поляризация света",k:"поляризация света оптика",sum:"Обычный свет колеблется во всех плоскостях; поляроидные очки гасят горизонтальные блики от воды и дороги.",b:"Обычный свет колеблется во всех плоскостях; поляроидные очки гасят горизонтальные блики от воды и дороги.",ex:"",svg:""},
  {id:"v34_opt_12",s:"phys",g:"Оптика",t:"Лазер (вынужденное излучение)",k:"лазер (вынужденное излучение) оптика",sum:"Когерентный, монохроматический, почти не расходящийся пучок света одной длины волны.",b:"Когерентный, монохроматический, почти не расходящийся пучок света одной длины волны.",ex:"",svg:""},
  {id:"v34_opt_13",s:"phys",g:"Оптика",t:"ИК и УФ излучение",k:"ик и уф излучение оптика",sum:"ИК — длиннее 780 нм (тепло, пульты); УФ — короче 380 нм (загар, стерилизация, проверка купюр).",b:"ИК — длиннее 780 нм (тепло, пульты); УФ — короче 380 нм (загар, стерилизация, проверка купюр).",ex:"",svg:""},
  {id:"v34_opt_14",s:"phys",g:"Оптика",t:"Северное сияние",k:"северное сияние оптика",sum:"Заряженные частицы солнечного ветра, направляемые магнитным полем Земли, возбуждают кислород и азот в атмосфере.",b:"Заряженные частицы солнечного ветра, направляемые магнитным полем Земли, возбуждают кислород и азот в атмосфере.",ex:"",svg:""},
  {id:"v34_opt_15",s:"phys",g:"Оптика",t:"Дифракция и интерференция",k:"дифракция и интерференция оптика",sum:"Огибание препятствий и наложение волн (радужные разводы на мыльном пузыре и CD-диске).",b:"Огибание препятствий и наложение волн (радужные разводы на мыльном пузыре и CD-диске).",ex:"",svg:""},
  {id:"v34_opt_16",s:"phys",g:"Оптика",t:"Скорость света и световой год",k:"скорость света и световой год оптика",sum:"В вакууме c ≈ 299 792 км/с; световой год — расстояние, не время (~9.46 трлн км).",b:"В вакууме c ≈ 299 792 км/с; световой год — расстояние, не время (~9.46 трлн км).",ex:"",svg:""},
  {id:"v34_opt_17",s:"phys",g:"Оптика",t:"Цвет неба и закатов (Рэлей)",k:"цвет неба и закатов (рэлей) оптика",sum:"Короткий синий свет рассеивается молекулами воздуха сильнее красного; на закате путь длиннее и остаётся красный.",b:"Короткий синий свет рассеивается молекулами воздуха сильнее красного; на закате путь длиннее и остаётся красный.",ex:"",svg:""},
  {id:"v34_opt_18",s:"phys",g:"Оптика",t:"Люминесценция и флуоресценция",k:"люминесценция и флуоресценция оптика",sum:"Флуоресценция гаснет сразу после выключения подсветки; фосфоресценция светится ещё минуты.",b:"Флуоресценция гаснет сразу после выключения подсветки; фосфоресценция светится ещё минуты.",ex:"",svg:""},
  {id:"v34_opt_19",s:"phys",g:"Оптика",t:"Теплопроводность, конвекция, излучение",k:"теплопроводность, конвекция, излучение оптика",sum:"Три способа переноса тепла: касанием, потоками жидкости/газа и электромагнитными волнами.",b:"Три способа переноса тепла: касанием, потоками жидкости/газа и электромагнитными волнами.",ex:"",svg:""},
  {id:"v34_opt_20",s:"phys",g:"Оптика",t:"Давление воздуха и погода",k:"давление воздуха и погода оптика",sum:"Высокое давление (антициклон) обычно приносит ясную погоду; низкое (циклон) — облака и осадки.",b:"Высокое давление (антициклон) обычно приносит ясную погоду; низкое (циклон) — облака и осадки.",ex:"",svg:""},
  {id:"v34_opt_21",s:"phys",g:"Оптика",t:"Влажность воздуха и точка росы",k:"влажность воздуха и точка росы оптика",sum:"Точка росы — температура, при которой пар начинает конденсироваться в капли (запотевание окон).",b:"Точка росы — температура, при которой пар начинает конденсироваться в капли (запотевание окон).",ex:"",svg:""},
  {id:"v34_opt_22",s:"phys",g:"Оптика",t:"Эффект Доплера",k:"эффект доплера оптика",sum:"Изменение воспринимаемой частоты волны при движении источника (сирена скорой, красное смещение галактик).",b:"Изменение воспринимаемой частоты волны при движении источника (сирена скорой, красное смещение галактик).",ex:"",svg:""},
  {id:"v34_opt_23",s:"phys",g:"Оптика",t:"Реактивное движение",k:"реактивное движение оптика",sum:"Тело ускоряется, отбрасывая массу газа назад (закон сохранения импульса: ракеты работают и в вакууме).",b:"Тело ускоряется, отбрасывая массу газа назад (закон сохранения импульса: ракеты работают и в вакууме).",ex:"",svg:""},
  {id:"v34_opt_24",s:"phys",g:"Оптика",t:"Вторая космическая скорость",k:"вторая космическая скорость оптика",sum:"Для Земли ~11.2 км/с (покинуть притяжение), первая ~7.9 км/с (выйти на круговую орбиту).",b:"Для Земли ~11.2 км/с (покинуть притяжение), первая ~7.9 км/с (выйти на круговую орбиту).",ex:"",svg:""},
  {id:"v34_opt_25",s:"phys",g:"Оптика",t:"Поверхностное натяжение",k:"поверхностное натяжение оптика",sum:"Молекулы поверхности притягиваются внутрь, создавая «плёнку» (капли шарообразны, водомерки).",b:"Молекулы поверхности притягиваются внутрь, создавая «плёнку» (капли шарообразны, водомерки).",ex:"",svg:""},
  {id:"v34_opt_26",s:"phys",g:"Оптика",t:"Капиллярный эффект",k:"капиллярный эффект оптика",sum:"Подъём смачивающей жидкости в тонких трубках (поглощение воды бумажной салфеткой и корнями).",b:"Подъём смачивающей жидкости в тонких трубках (поглощение воды бумажной салфеткой и корнями).",ex:"",svg:""},
  {id:"v34_opt_27",s:"phys",g:"Оптика",t:"Закон Архимеда",k:"закон архимеда оптика",sum:"На тело в жидкости/газе действует выталкивающая сила F = ρ·g·Vпогруж.",b:"На тело в жидкости/газе действует выталкивающая сила F = ρ·g·Vпогруж.",ex:"",svg:""},
  {id:"v34_opt_28",s:"phys",g:"Оптика",t:"Твёрдость, прочность и хрупкость",k:"твёрдость, прочность и хрупкость оптика",sum:"Стекло твёрдое, но хрупкое; сталь прочная и пластичная — выдерживает удар.",b:"Стекло твёрдое, но хрупкое; сталь прочная и пластичная — выдерживает удар.",ex:"",svg:""},
  {id:"v34_opt_29",s:"phys",g:"Оптика",t:"Температура кипения и давление",k:"температура кипения и давление оптика",sum:"На высоте давление ниже — вода кипит при <100 °C; в скороварке давление выше — кипит при ~120 °C.",b:"На высоте давление ниже — вода кипит при <100 °C; в скороварке давление выше — кипит при ~120 °C.",ex:"",svg:""},
  {id:"v34_opt_30",s:"phys",g:"Оптика",t:"Энтропия простыми словами",k:"энтропия простыми словами оптика",sum:"Мера беспорядка (числа микросостояний); в замкнутой системе тепло само идёт от горячего к холодному.",b:"Мера беспорядка (числа микросостояний); в замкнутой системе тепло само идёт от горячего к холодному.",ex:"",svg:""},
  {id:"v34_opt_31",s:"phys",g:"Оптика",t:"Гравитация и невесомость на МКС",k:"гравитация и невесомость на мкс оптика",sum:"На МКС ~90% земной гравитации — невесомость возникает из-за непрерывного свободного падения по орбите.",b:"На МКС ~90% земной гравитации — невесомость возникает из-за непрерывного свободного падения по орбите.",ex:"",svg:""},
  {id:"v34_opt_32",s:"phys",g:"Оптика",t:"Акустика: децибелы (дБ)",k:"акустика: децибелы (дб) оптика",sum:"Логарифмическая шкала громкости: +10 дБ примерно вдвое громче на слух, 0 дБ — порог слышимости.",b:"Логарифмическая шкала громкости: +10 дБ примерно вдвое громче на слух, 0 дБ — порог слышимости.",ex:"",svg:""},
  {id:"v34_opt_33",s:"phys",g:"Оптика",t:"Ультразвук и инфразвук",k:"ультразвук и инфразвук оптика",sum:"Человек слышит ~20 Гц – 20 кГц; выше — ультразвук (УЗИ, сонар), ниже — инфразвук (землетрясения).",b:"Человек слышит ~20 Гц – 20 кГц; выше — ультразвук (УЗИ, сонар), ниже — инфразвук (землетрясения).",ex:"",svg:""},
  {id:"v34_opt_34",s:"phys",g:"Оптика",t:"Магнитное поле Земли",k:"магнитное поле земли оптика",sum:"Создаётся конвекцией жидкого железного ядра; защищает атмосферу от солнечного ветра.",b:"Создаётся конвекцией жидкого железного ядра; защищает атмосферу от солнечного ветра.",ex:"",svg:""},
  {id:"v34_opt_35",s:"phys",g:"Оптика",t:"Радиоактивность (α, β, γ)",k:"радиоактивность (α, β, γ) оптика",sum:"α-частицы тормозятся листом бумаги, β — алюминием, γ-излучение — толстым свинцом/бетоном.",b:"α-частицы тормозятся листом бумаги, β — алюминием, γ-излучение — толстым свинцом/бетоном.",ex:"",svg:""},
  {id:"v34_opt_36",s:"phys",g:"Оптика",t:"Сверхпроводимость",k:"сверхпроводимость оптика",sum:"При критически низкой температуре электрическое сопротивление падает ровно до нуля.",b:"При критически низкой температуре электрическое сопротивление падает ровно до нуля.",ex:"",svg:""},
  {id:"v34_opt_37",s:"phys",g:"Оптика",t:"Фокусировка глаза (аккомодация)",k:"фокусировка глаза (аккомодация) оптика",sum:"Ресничная мышца меняет кривизну хрусталика, чтобы изображение всегда попадало на сетчатку.",b:"Ресничная мышца меняет кривизну хрусталика, чтобы изображение всегда попадало на сетчатку.",ex:"",svg:""},
  {id:"v34_opt_38",s:"phys",g:"Оптика",t:"Светодиодная лента и резисторы",k:"светодиодная лента и резисторы оптика",sum:"На 12 В обычно ставят 3 LED последовательно + токоограничивающий резистор; можно резать только по меткам.",b:"На 12 В обычно ставят 3 LED последовательно + токоограничивающий резистор; можно резать только по меткам.",ex:"",svg:""},
  {id:"v34_ch_1",s:"chem",g:"Химия в быту",t:"Кислоты и основания (pH)",k:"кислоты и основания (ph) химия в быту",sum:"Шкала pH 0–14: <7 кислая (уксус, лимон), 7 нейтральная (вода), >7 щелочная (сода, мыло).",b:"Шкала pH 0–14: <7 кислая (уксус, лимон), 7 нейтральная (вода), >7 щелочная (сода, мыло).",ex:"",svg:""},
  {id:"v34_ch_2",s:"chem",g:"Химия в быту",t:"Коррозия железа (ржавчина)",k:"коррозия железа (ржавчина) химия в быту",sum:"Окисление железа кислородом во влажной среде; соль ускоряет процесс как электролит.",b:"Окисление железа кислородом во влажной среде; соль ускоряет процесс как электролит.",ex:"",svg:""},
  {id:"v34_ch_3",s:"chem",g:"Химия в быту",t:"Цинкование и нержавеющая сталь",k:"цинкование и нержавеющая сталь химия в быту",sum:"Цинк защищает сталь гальванически; нержавейка содержит ≥10.5% хрома (плёнка Cr₂O₃).",b:"Цинк защищает сталь гальванически; нержавейка содержит ≥10.5% хрома (плёнка Cr₂O₃).",ex:"",svg:""},
  {id:"v34_ch_4",s:"chem",g:"Химия в быту",t:"Сплавы: сталь, чугун, латунь, бронза",k:"сплавы: сталь, чугун, латунь, бронза химия в быту",sum:"Сталь — Fe+C (<2%), чугун — Fe+C (>2%), латунь — Cu+Zn, бронза — Cu+Sn.",b:"Сталь — Fe+C (<2%), чугун — Fe+C (>2%), латунь — Cu+Zn, бронза — Cu+Sn.",ex:"",svg:""},
  {id:"v34_ch_5",s:"chem",g:"Химия в быту",t:"Алюминий и оксидная плёнка",k:"алюминий и оксидная плёнка химия в быту",sum:"Алюминий лёгок и не ржавеет, потому что мгновенно покрывается плотным слоем Al₂O₃.",b:"Алюминий лёгок и не ржавеет, потому что мгновенно покрывается плотным слоем Al₂O₃.",ex:"",svg:""},
  {id:"v34_ch_6",s:"chem",g:"Химия в быту",t:"Жёсткость воды и накипь",k:"жёсткость воды и накипь химия в быту",sum:"Соли кальция и магния при кипячении выпадают в осадок (CaCO₃) на ТЭНе чайника.",b:"Соли кальция и магния при кипячении выпадают в осадок (CaCO₃) на ТЭНе чайника.",ex:"",svg:""},
  {id:"v34_ch_7",s:"chem",g:"Химия в быту",t:"Как работает мыло и ПАВ",k:"как работает мыло и пав химия в быту",sum:"Молекула ПАВ имеет «гидрофильную» голову (к воде) и «липофильный» хвост (к жиру) — образует мицеллы.",b:"Молекула ПАВ имеет «гидрофильную» голову (к воде) и «липофильный» хвост (к жиру) — образует мицеллы.",ex:"",svg:""},
  {id:"v34_ch_8",s:"chem",g:"Химия в быту",t:"Сода и уксус: нейтрализация",k:"сода и уксус: нейтрализация химия в быту",sum:"NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑ (выделяется углекислый газ).",b:"NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑ (выделяется углекислый газ).",ex:"",svg:""},
  {id:"v34_ch_9",s:"chem",g:"Химия в быту",t:"Электролиз воды",k:"электролиз воды химия в быту",sum:"Под действием постоянного тока вода расщепляется на водород (катод, 2 объёма) и кислород (анод, 1 объём).",b:"Под действием постоянного тока вода расщепляется на водород (катод, 2 объёма) и кислород (анод, 1 объём).",ex:"",svg:""},
  {id:"v34_ch_10",s:"chem",g:"Химия в быту",t:"Катализатор в выхлопе авто",k:"катализатор в выхлопе авто химия в быту",sum:"Платина/палладий/родий ускоряют дожигание CO и NOx в безопасные CO₂ и N₂ без расхода себя.",b:"Платина/палладий/родий ускоряют дожигание CO и NOx в безопасные CO₂ и N₂ без расхода себя.",ex:"",svg:""},
  {id:"v34_ch_11",s:"chem",g:"Химия в быту",t:"Активированный уголь (адсорбция)",k:"активированный уголь (адсорбция) химия в быту",sum:"Огромная площадь пор удерживает молекулы запахов, красителей и токсинов на поверхности.",b:"Огромная площадь пор удерживает молекулы запахов, красителей и токсинов на поверхности.",ex:"",svg:""},
  {id:"v34_ch_12",s:"chem",g:"Химия в быту",t:"Стекло, керамика и закалка",k:"стекло, керамика и закалка химия в быту",sum:"Закалённое стекло охлаждают резко — поверхность сжата, оно прочнее и рассыпается в тупые крошки.",b:"Закалённое стекло охлаждают резко — поверхность сжата, оно прочнее и рассыпается в тупые крошки.",ex:"",svg:""},
  {id:"v34_ch_13",s:"chem",g:"Химия в быту",t:"Силикон и эпоксидная смола",k:"силикон и эпоксидная смола химия в быту",sum:"Двухкомпонентные полимеры сшиваются необратимо (термореактивные); хорошо клеят и герметизируют.",b:"Двухкомпонентные полимеры сшиваются необратимо (термореактивные); хорошо клеят и герметизируют.",ex:"",svg:""},
  {id:"v34_ch_14",s:"chem",g:"Химия в быту",t:"Цианоакрилат (суперклей)",k:"цианоакрилат (суперклей) химия в быту",sum:"Полимеризуется за секунды от следов влаги на поверхности; плохо держит сильный изгиб.",b:"Полимеризуется за секунды от следов влаги на поверхности; плохо держит сильный изгиб.",ex:"",svg:""},
  {id:"v34_ch_15",s:"chem",g:"Химия в быту",t:"Перекись водорода (H₂O₂)",k:"перекись водорода (h₂o₂) химия в быту",sum:"Разлагается на воду и активный кислород (на ране шипит от фермента каталазы).",b:"Разлагается на воду и активный кислород (на ране шипит от фермента каталазы).",ex:"",svg:""},
  {id:"v34_ch_16",s:"chem",g:"Химия в быту",t:"Антифриз (этиленгликоль)",k:"антифриз (этиленгликоль) химия в быту",sum:"Понижает температуру замерзания и повышает кипение охлаждающей жидкости ДВС.",b:"Понижает температуру замерзания и повышает кипение охлаждающей жидкости ДВС.",ex:"",svg:""},
  {id:"v34_ch_17",s:"chem",g:"Химия в быту",t:"Угарный газ (CO) — опасность",k:"угарный газ (co) — опасность химия в быту",sum:"Не имеет запаха и цвета; связывается с гемоглобином в ~200 раз прочнее кислорода.",b:"Не имеет запаха и цвета; связывается с гемоглобином в ~200 раз прочнее кислорода.",ex:"",svg:""},
  {id:"v34_ch_18",s:"chem",g:"Химия в быту",t:"Полимеры: термопласты и реактопласты",k:"полимеры: термопласты и реактопласты химия в быту",sum:"Термопласты (PLA, PETG) можно переплавлять повторно; реактопласты (бакелит, эпоксидка) — нет.",b:"Термопласты (PLA, PETG) можно переплавлять повторно; реактопласты (бакелит, эпоксидка) — нет.",ex:"",svg:""},
  {id:"v34_ch_19",s:"chem",g:"Химия в быту",t:"Гидрофобные покрытия",k:"гидрофобные покрытия химия в быту",sum:"Снижают смачиваемость поверхности — вода скатывается в капли (лотус-эффект).",b:"Снижают смачиваемость поверхности — вода скатывается в капли (лотус-эффект).",ex:"",svg:""},
  {id:"v34_ch_20",s:"chem",g:"Химия в быту",t:"Кварцевый песок и кремний",k:"кварцевый песок и кремний химия в быту",sum:"SiO₂ восстанавливают до чистого кремния для солнечных панелей и микропроцессоров.",b:"SiO₂ восстанавливают до чистого кремния для солнечных панелей и микропроцессоров.",ex:"",svg:""},
  {id:"v34_ch_21",s:"chem",g:"Химия в быту",t:"Сухой лёд (твёрдый CO₂)",k:"сухой лёд (твёрдый co₂) химия в быту",sum:"Сублимирует при −78.5 °C сразу в газ, минуя жидкую фазу.",b:"Сублимирует при −78.5 °C сразу в газ, минуя жидкую фазу.",ex:"",svg:""},
  {id:"v34_ch_22",s:"chem",g:"Химия в быту",t:"Фреоны и хладагенты",k:"фреоны и хладагенты химия в быту",sum:"Современные R600a (изобутан) и R32 не разрушают озоновый слой в отличие от старых CFC.",b:"Современные R600a (изобутан) и R32 не разрушают озоновый слой в отличие от старых CFC.",ex:"",svg:""},
  {id:"v34_ch_23",s:"chem",g:"Химия в быту",t:"Маркировка пластика (1–7)",k:"маркировка пластика (1–7) химия в быту",sum:"1 PET (бутылки), 2 HDPE (канистры), 4 LDPE (пакеты), 5 PP (контейнеры), 6 PS (пенопласт).",b:"1 PET (бутылки), 2 HDPE (канистры), 4 LDPE (пакеты), 5 PP (контейнеры), 6 PS (пенопласт).",ex:"",svg:""},
  {id:"v34_ch_24",s:"chem",g:"Химия в быту",t:"Анодирование алюминия",k:"анодирование алюминия химия в быту",sum:"Электрохимически наращивает толстый пористый слой оксида, который можно окрашивать.",b:"Электрохимически наращивает толстый пористый слой оксида, который можно окрашивать.",ex:"",svg:""},
  {id:"v34_ch_25",s:"chem",g:"Химия в быту",t:"Окислительно-восстановительные реакции",k:"окислительно-восстановительные реакции химия в быту",sum:"Окислитель забирает электроны (сам восстанавливается), восстановитель отдаёт электроны.",b:"Окислитель забирает электроны (сам восстанавливается), восстановитель отдаёт электроны.",ex:"",svg:""},
  {id:"v34_p3d_1",s:"print3d",g:"3D-печать и CAD",t:"PLA vs PETG vs ABS vs TPU",k:"pla vs petg vs abs vs tpu 3d-печать и cad",sum:"PLA жёсткий и простой; PETG прочнее и терпит улицу; ABS требует термокамеры; TPU гибкий.",b:"PLA жёсткий и простой; PETG прочнее и терпит улицу; ABS требует термокамеры; TPU гибкий.",ex:"",svg:""},
  {id:"v34_p3d_2",s:"print3d",g:"3D-печать и CAD",t:"Гигроскопичность филамента",k:"гигроскопичность филамента 3d-печать и cad",sum:"Влажный PETG/TPU/Nylon «стреляет» паром в сопле и даёт паутину — суши катушку при 50–65 °C.",b:"Влажный PETG/TPU/Nylon «стреляет» паром в сопле и даёт паутину — суши катушку при 50–65 °C.",ex:"",svg:""},
  {id:"v34_p3d_4",s:"print3d",g:"3D-печать и CAD",t:"Толщина стенки и заполнение",k:"толщина стенки и заполнение 3d-печать и cad",sum:"Прочность детали дают прежде всего периметры (3–4 стенки), а не 100% infill.",b:"Прочность детали дают прежде всего периметры (3–4 стенки), а не 100% infill.",ex:"",svg:""},
  {id:"v34_p3d_5",s:"print3d",g:"3D-печать и CAD",t:"Инфилл Gyroid vs Grid",k:"инфилл gyroid vs grid 3d-печать и cad",sum:"Gyroid не пересекается сам с собой в одном слое и одинаково прочен во всех направлениях.",b:"Gyroid не пересекается сам с собой в одном слое и одинаково прочен во всех направлениях.",ex:"",svg:""},
  {id:"v34_p3d_6",s:"print3d",g:"3D-печать и CAD",t:"Охлаждение детали и мосты",k:"охлаждение детали и мосты 3d-печать и cad",sum:"На мостах и нависаниях нужен сильный обдув для PLA/PETG; для ABS обдув почти выключают.",b:"На мостах и нависаниях нужен сильный обдув для PLA/PETG; для ABS обдув почти выключают.",ex:"",svg:""},
  {id:"v34_p3d_7",s:"print3d",g:"3D-печать и CAD",t:"Калибровка Pressure Advance",k:"калибровка pressure advance 3d-печать и cad",sum:"Компенсирует задержку давления в сопле — делает углы острыми, без «наплывов».",b:"Компенсирует задержку давления в сопле — делает углы острыми, без «наплывов».",ex:"",svg:""},
  {id:"v34_p3d_8",s:"print3d",g:"3D-печать и CAD",t:"Input Shaper (компенсация резонанса)",k:"input shaper (компенсация резонанса) 3d-печать и cad",sum:"Подавляет вибрацию рамы (эхо/гостинг) на высоких ускорениях 5000–20000 мм/с².",b:"Подавляет вибрацию рамы (эхо/гостинг) на высоких ускорениях 5000–20000 мм/с².",ex:"",svg:""},
  {id:"v34_p3d_9",s:"print3d",g:"3D-печать и CAD",t:"Направление слоёв и прочность",k:"направление слоёв и прочность 3d-печать и cad",sum:"Деталь слабее всего по оси Z (между слоями); ориентируй нагрузку вдоль периметров.",b:"Деталь слабее всего по оси Z (между слоями); ориентируй нагрузку вдоль периметров.",ex:"",svg:""},
  {id:"v34_p3d_10",s:"print3d",g:"3D-печать и CAD",t:"Принтерный зазор под посадку",k:"принтерный зазор под посадку 3d-печать и cad",sum:"Для свободного входа оси оставляй зазор 0.25–0.35 мм; для тугой посадки 0.1–0.15 мм.",b:"Для свободного входа оси оставляй зазор 0.25–0.35 мм; для тугой посадки 0.1–0.15 мм.",ex:"",svg:""},
  {id:"v34_p3d_11",s:"print3d",g:"3D-печать и CAD",t:"Швы Z-Seam",k:"швы z-seam 3d-печать и cad",sum:"Место старта/конца периметра; прячь его в острый угол модели или включай Scarf Joint.",b:"Место старта/конца периметра; прячь его в острый угол модели или включай Scarf Joint.",ex:"",svg:""},
  {id:"v34_p3d_12",s:"print3d",g:"3D-печать и CAD",t:"Поддержки Tree (органические)",k:"поддержки tree (органические) 3d-печать и cad",sum:"Экономят пластик, легче отламываются и меньше портят нижнюю поверхность детали.",b:"Экономят пластик, легче отламываются и меньше портят нижнюю поверхность детали.",ex:"",svg:""},
  {id:"v34_p3d_13",s:"print3d",g:"3D-печать и CAD",t:"Brim и Raft для адгезии",k:"brim и raft для адгезии 3d-печать и cad",sum:"Brim расширяет основание против отлипания углов; Raft нужен крайне редко на кривом столе.",b:"Brim расширяет основание против отлипания углов; Raft нужен крайне редко на кривом столе.",ex:"",svg:""},
  {id:"v34_p3d_14",s:"print3d",g:"3D-печать и CAD",t:"Тепловое искривление (Warping)",k:"тепловое искривление (warping) 3d-печать и cad",sum:"Охлаждающиеся верхние слои тянут углы вверх — помогает тёплый стол и отсутствие сквозняков.",b:"Охлаждающиеся верхние слои тянут углы вверх — помогает тёплый стол и отсутствие сквозняков.",ex:"",svg:""},
  {id:"v34_p3d_15",s:"print3d",g:"3D-печать и CAD",t:"Паутина (Stringing)",k:"паутина (stringing) 3d-печать и cad",sum:"Устраняется сушкой филамента, настройкой ретракта и небольшим снижением температуры сопла.",b:"Устраняется сушкой филамента, настройкой ретракта и небольшим снижением температуры сопла.",ex:"",svg:""},
  {id:"v34_p3d_16",s:"print3d",g:"3D-печать и CAD",t:"Термический мостик (Heat Creep)",k:"термический мостик (heat creep) 3d-печать и cad",sum:"Если радиатор хотенда плохо охлаждается, пластик размягчается раньше времени и клинит подачу.",b:"Если радиатор хотенда плохо охлаждается, пластик размягчается раньше времени и клинит подачу.",ex:"",svg:""},
  {id:"v34_p3d_17",s:"print3d",g:"3D-печать и CAD",t:"Оформление резьбы в 3D-печати",k:"оформление резьбы в 3d-печати 3d-печать и cad",sum:"Для М3/М4 лучше латунные впаиваемые втулки (heat-set inserts), чем нарезанная в пластике резьба.",b:"Для М3/М4 лучше латунные впаиваемые втулки (heat-set inserts), чем нарезанная в пластике резьба.",ex:"",svg:""},
  {id:"v34_p3d_18",s:"print3d",g:"3D-печать и CAD",t:"Шаг резьбы и усадка отверстий",k:"шаг резьбы и усадка отверстий 3d-печать и cad",sum:"Вертикальные круглые отверстия на FDM всегда чуть меньше номинала — добавляй +0.2–0.3 мм.",b:"Вертикальные круглые отверстия на FDM всегда чуть меньше номинала — добавляй +0.2–0.3 мм.",ex:"",svg:""},
  {id:"v34_p3d_19",s:"print3d",g:"3D-печать и CAD",t:"Компактный фаски вместо скругления снизу",k:"компактный фаски вместо скругления снизу 3d-печать и cad",sum:"Нависающее скругление 90° печатается плохо; снизу лучше ставить фаску 45°.",b:"Нависающее скругление 90° печатается плохо; снизу лучше ставить фаску 45°.",ex:"",svg:""},
  {id:"v34_p3d_20",s:"print3d",g:"3D-печать и CAD",t:"Экспорт STL vs STEP",k:"экспорт stl vs step 3d-печать и cad",sum:"STEP сохраняет точную аналитическую геометрию; STL — треугольную сетку (ставь высокое качество).",b:"STEP сохраняет точную аналитическую геометрию; STL — треугольную сетку (ставь высокое качество).",ex:"",svg:""},
  {id:"v34_geo_1",s:"geo",g:"География и природа",t:"Литосферные плиты и землетрясения",k:"литосферные плиты и землетрясения география и природа",sum:"На границах плит накапливается напряжение; его резкий сброс вызывает сейсмические волны.",b:"На границах плит накапливается напряжение; его резкий сброс вызывает сейсмические волны.",ex:"",svg:""},
  {id:"v34_geo_2",s:"geo",g:"География и природа",t:"Вулканы и магма",k:"вулканы и магма география и природа",sum:"Магма поднимается по зонам субдукции или рифта; излившись на поверхность, называется лавой.",b:"Магма поднимается по зонам субдукции или рифта; излившись на поверхность, называется лавой.",ex:"",svg:""},
  {id:"v34_geo_3",s:"geo",g:"География и природа",t:"Приливы и отливы",k:"приливы и отливы география и природа",sum:"Вызваны гравитацией Луны (и в меньшей степени Солнца) — обычно два прилива в сутки.",b:"Вызваны гравитацией Луны (и в меньшей степени Солнца) — обычно два прилива в сутки.",ex:"",svg:""},
  {id:"v34_geo_4",s:"geo",g:"География и природа",t:"Муссоны",k:"муссоны география и природа",sum:"Сезонные ветры: летом дуют с холодного океана на нагретую сушу (дожди), зимой обратно.",b:"Сезонные ветры: летом дуют с холодного океана на нагретую сушу (дожди), зимой обратно.",ex:"",svg:""},
  {id:"v34_geo_5",s:"geo",g:"География и природа",t:"Циклон и антициклон",k:"циклон и антициклон география и природа",sum:"В циклоне воздух втягивается к центру и поднимается (облака, дождь); в антициклоне опускается (ясно).",b:"В циклоне воздух втягивается к центру и поднимается (облака, дождь); в антициклоне опускается (ясно).",ex:"",svg:""},
  {id:"v34_geo_6",s:"geo",g:"География и природа",t:"Слои атмосферы",k:"слои атмосферы география и природа",sum:"Тропосфера (погода, до 10–17 км), стратосфера (озоновый слой), мезосфера, термосфера, экзосфера.",b:"Тропосфера (погода, до 10–17 км), стратосфера (озоновый слой), мезосфера, термосфера, экзосфера.",ex:"",svg:""},
  {id:"v34_geo_7",s:"geo",g:"География и природа",t:"Смена времён года",k:"смена времён года география и природа",sum:"Определяется наклоном земной оси (23.4°), а не расстоянием до Солнца.",b:"Определяется наклоном земной оси (23.4°), а не расстоянием до Солнца.",ex:"",svg:""},
  {id:"v34_geo_8",s:"geo",g:"География и природа",t:"Часовые пояса",k:"часовые пояса география и природа",sum:"Земля поворачивается на 360° за 24 ч = 15° за 1 час; линия перемены дат проходит около 180°.",b:"Земля поворачивается на 360° за 24 ч = 15° за 1 час; линия перемены дат проходит около 180°.",ex:"",svg:""},
  {id:"v34_geo_9",s:"geo",g:"География и природа",t:"Течение Гольфстрим",k:"течение гольфстрим география и природа",sum:"Тёплое атлантическое течение заметно смягчает зиму в Западной и Северной Европе.",b:"Тёплое атлантическое течение заметно смягчает зиму в Западной и Северной Европе.",ex:"",svg:""},
  {id:"v34_geo_10",s:"geo",g:"География и природа",t:"Карстовые пещеры",k:"карстовые пещеры география и природа",sum:"Образуются растворением известняка слабокислой грунтовой водой (CaCO₃ + H₂O + CO₂).",b:"Образуются растворением известняка слабокислой грунтовой водой (CaCO₃ + H₂O + CO₂).",ex:"",svg:""},
  {id:"v34_geo_11",s:"geo",g:"География и природа",t:"Дельта и эстуарий реки",k:"дельта и эстуарий реки география и природа",sum:"Дельта — наносное разветвление (Волга, Нил); эстуарий — широкая воронка в океан (Амазонка).",b:"Дельта — наносное разветвление (Волга, Нил); эстуарий — широкая воронка в океан (Амазонка).",ex:"",svg:""},
  {id:"v34_geo_12",s:"geo",g:"География и природа",t:"Ледники и морены",k:"ледники и морены география и природа",sum:"Медленно текущие массы льда сдвигают и откладывают обломки породы (морены).",b:"Медленно текущие массы льда сдвигают и откладывают обломки породы (морены).",ex:"",svg:""},
  {id:"v34_geo_13",s:"geo",g:"География и природа",t:"Озоновый слой",k:"озоновый слой география и природа",sum:"Молекулы O₃ в стратосфере поглощают опасный коротковолновый УФ-С и большую часть УФ-В.",b:"Молекулы O₃ в стратосфере поглощают опасный коротковолновый УФ-С и большую часть УФ-В.",ex:"",svg:""},
  {id:"v34_geo_14",s:"geo",g:"География и природа",t:"Парниковый эффект",k:"парниковый эффект география и природа",sum:"CO₂, H₂O и CH₄ пропускают видимый свет, но частично задерживают уходящее ИК-тепло.",b:"CO₂, H₂O и CH₄ пропускают видимый свет, но частично задерживают уходящее ИК-тепло.",ex:"",svg:""},
  {id:"v34_geo_15",s:"geo",g:"География и природа",t:"Солёность океана",k:"солёность океана география и природа",sum:"В среднем ~35 г/л (35‰); выше в Красном море, ниже в Балтийском из-за стока рек.",b:"В среднем ~35 г/л (35‰); выше в Красном море, ниже в Балтийском из-за стока рек.",ex:"",svg:""},
  {id:"v34_geo_16",s:"geo",g:"География и природа",t:"Эль-Ниньо",k:"эль-ниньо география и природа",sum:"Ослабление пассатов в Тихом океане переносит тёплую воду к Южной Америке и меняет погоду в мире.",b:"Ослабление пассатов в Тихом океане переносит тёплую воду к Южной Америке и меняет погоду в мире.",ex:"",svg:""},
  {id:"v34_geo_17",s:"geo",g:"География и природа",t:"Магнитный и географический полюс",k:"магнитный и географический полюс география и природа",sum:"Они не совпадают и медленно дрейфуют; разница углов называется магнитным склонением.",b:"Они не совпадают и медленно дрейфуют; разница углов называется магнитным склонением.",ex:"",svg:""},
  {id:"v34_geo_18",s:"geo",g:"География и природа",t:"Высотная поясность",k:"высотная поясность география и природа",sum:"С подъёмом на каждые 1000 м температура в среднем падает примерно на 6 °C.",b:"С подъёмом на каждые 1000 м температура в среднем падает примерно на 6 °C.",ex:"",svg:""},
  {id:"v34_inf2_1",s:"inf",g:"Информатика и алгоритмы",t:"Сложность O(1), O(log n), O(n), O(n²)",k:"сложность o(1), o(log n), o(n), o(n²) информатика и алгоритмы",sum:"O(1) — доступ по индексу, O(log n) — бинарный поиск, O(n log n) — быстрая/слияние, O(n²) — пузырёк.",b:"O(1) — доступ по индексу, O(log n) — бинарный поиск, O(n log n) — быстрая/слияние, O(n²) — пузырёк.",ex:"",svg:""},
  {id:"v34_inf2_2",s:"inf",g:"Информатика и алгоритмы",t:"Бинарный поиск",k:"бинарный поиск информатика и алгоритмы",sum:"Работает только на отсортированном массиве: каждый шаг делит область поиска пополам.",b:"Работает только на отсортированном массиве: каждый шаг делит область поиска пополам.",ex:"",svg:""},
  {id:"v34_inf2_3",s:"inf",g:"Информатика и алгоритмы",t:"Сортировка пузырьком (Bubble Sort)",k:"сортировка пузырьком (bubble sort) информатика и алгоритмы",sum:"Сравнивает соседние пары и меняет местами; простая, но медленная — O(n²).",b:"Сравнивает соседние пары и меняет местами; простая, но медленная — O(n²).",ex:"",svg:""},
  {id:"v34_inf2_4",s:"inf",g:"Информатика и алгоритмы",t:"Сортировка вставками (Insertion Sort)",k:"сортировка вставками (insertion sort) информатика и алгоритмы",sum:"Вставляет очередной элемент в уже отсортированную левую часть; очень быстра на почти отсортированных данных.",b:"Вставляет очередной элемент в уже отсортированную левую часть; очень быстра на почти отсортированных данных.",ex:"",svg:""},
  {id:"v34_inf2_5",s:"inf",g:"Информатика и алгоритмы",t:"Сортировка слиянием (Merge Sort)",k:"сортировка слиянием (merge sort) информатика и алгоритмы",sum:"Делит массив пополам и сливает отсортированные части; гарантирует O(n log n) и стабильность.",b:"Делит массив пополам и сливает отсортированные части; гарантирует O(n log n) и стабильность.",ex:"",svg:""},
  {id:"v34_inf2_6",s:"inf",g:"Информатика и алгоритмы",t:"Быстрая сортировка (Quick Sort)",k:"быстрая сортировка (quick sort) информатика и алгоритмы",sum:"Выбирает опорный элемент (pivot) и делит на меньшие/большие; в среднем O(n log n) без лишней памяти.",b:"Выбирает опорный элемент (pivot) и делит на меньшие/большие; в среднем O(n log n) без лишней памяти.",ex:"",svg:""},
  {id:"v34_inf2_8",s:"inf",g:"Информатика и алгоритмы",t:"Хеш-таблица (dict / HashMap)",k:"хеш-таблица (dict / hashmap) информатика и алгоритмы",sum:"Вычисляет индекс по хеш-функции — поиск/вставка в среднем за O(1).",b:"Вычисляет индекс по хеш-функции — поиск/вставка в среднем за O(1).",ex:"",svg:""},
  {id:"v34_inf2_9",s:"inf",g:"Информатика и алгоритмы",t:"Поиск в ширину (BFS)",k:"поиск в ширину (bfs) информатика и алгоритмы",sum:"Обходит граф слоями через очередь; находит кратчайший путь в невзвешенном графе.",b:"Обходит граф слоями через очередь; находит кратчайший путь в невзвешенном графе.",ex:"",svg:""},
  {id:"v34_inf2_10",s:"inf",g:"Информатика и алгоритмы",t:"Поиск в глубину (DFS)",k:"поиск в глубину (dfs) информатика и алгоритмы",sum:"Идёт до конца ветки через стек/рекурсию; удобен для компонент связности и топологической сортировки.",b:"Идёт до конца ветки через стек/рекурсию; удобен для компонент связности и топологической сортировки.",ex:"",svg:""},
  {id:"v34_inf2_11",s:"inf",g:"Информатика и алгоритмы",t:"Алгоритм Дейкстры",k:"алгоритм дейкстры информатика и алгоритмы",sum:"Находит кратчайшие пути во взвешенном графе с неотрицательными весами рёбер.",b:"Находит кратчайшие пути во взвешенном графе с неотрицательными весами рёбер.",ex:"",svg:""},
  {id:"v34_inf2_12",s:"inf",g:"Информатика и алгоритмы",t:"Алгоритм A* (A-star)",k:"алгоритм a* (a-star) информатика и алгоритмы",sum:"Дейкстра + эвристика h(n) до цели (например манхэттенское расстояние) — быстрее находит путь.",b:"Дейкстра + эвристика h(n) до цели (например манхэттенское расстояние) — быстрее находит путь.",ex:"",svg:""},
  {id:"v34_inf2_13",s:"inf",g:"Информатика и алгоритмы",t:"Динамическое программирование",k:"динамическое программирование информатика и алгоритмы",sum:"Запоминает результаты подзадач, чтобы не считать их заново (Фибоначчи, рюкзак, пути на сетке).",b:"Запоминает результаты подзадач, чтобы не считать их заново (Фибоначчи, рюкзак, пути на сетке).",ex:"",svg:""},
  {id:"v34_inf2_14",s:"inf",g:"Информатика и алгоритмы",t:"Рекурсия и базовый случай",k:"рекурсия и базовый случай информатика и алгоритмы",sum:"Функция вызывает саму себя; без базового случая возникает переполнение стека (RecursionError).",b:"Функция вызывает саму себя; без базового случая возникает переполнение стека (RecursionError).",ex:"",svg:""},
  {id:"v34_inf2_15",s:"inf",g:"Информатика и алгоритмы",t:"Кодировки ASCII и UTF-8",k:"кодировки ascii и utf-8 информатика и алгоритмы",sum:"ASCII — 7 бит (латиница, 128 символов); UTF-8 — 1–4 байта (кириллица = 2 байта, совместим с ASCII).",b:"ASCII — 7 бит (латиница, 128 символов); UTF-8 — 1–4 байта (кириллица = 2 байта, совместим с ASCII).",ex:"",svg:""},
  {id:"v34_inf2_16",s:"inf",g:"Информатика и алгоритмы",t:"Дополнительный код (целые со знаком)",k:"дополнительный код (целые со знаком) информатика и алгоритмы",sum:"Отрицательные числа хранят как инверсию битов + 1 — сложение и вычитание работают одинаково.",b:"Отрицательные числа хранят как инверсию битов + 1 — сложение и вычитание работают одинаково.",ex:"",svg:""},
  {id:"v34_inf2_17",s:"inf",g:"Информатика и алгоритмы",t:"Числа с плавающей точкой (IEEE 754)",k:"числа с плавающей точкой (ieee 754) информатика и алгоритмы",sum:"0.1 + 0.2 != 0.3 из-за двоичного округления дробей; для денег используй целые копейки/Decimal.",b:"0.1 + 0.2 != 0.3 из-за двоичного округления дробей; для денег используй целые копейки/Decimal.",ex:"",svg:""},
  {id:"v34_inf2_18",s:"inf",g:"Информатика и алгоритмы",t:"Законы де Моргана",k:"законы де моргана информатика и алгоритмы",sum:"¬(A ∧ B) = ¬A ∨ ¬B и ¬(A ∨ B) = ¬A ∧ ¬B — часто встречаются в ОГЭ и условиях кода.",b:"¬(A ∧ B) = ¬A ∨ ¬B и ¬(A ∨ B) = ¬A ∧ ¬B — часто встречаются в ОГЭ и условиях кода.",ex:"",svg:""},
  {id:"v34_inf2_19",s:"inf",g:"Информатика и алгоритмы",t:"Системы счисления: 2 ↔ 8 ↔ 16",k:"системы счисления: 2 ↔ 8 ↔ 16 информатика и алгоритмы",sum:"1 восьмеричная цифра = 3 бита, 1 шестнадцатеричная = 4 бита (перевод группами без десятичной).",b:"1 восьмеричная цифра = 3 бита, 1 шестнадцатеричная = 4 бита (перевод группами без десятичной).",ex:"",svg:""},
  {id:"v34_inf2_20",s:"inf",g:"Информатика и алгоритмы",t:"Объём памяти изображения и звука",k:"объём памяти изображения и звука информатика и алгоритмы",sum:"Картинка: W × H × i (бит). Звук: fдискр × глубину × каналы × время.",b:"Картинка: W × H × i (бит). Звук: fдискр × глубину × каналы × время.",ex:"",svg:""},
  {id:"v34_oge_1",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Ловушка: корень из квадрата",k:"ловушка: корень из квадрата огэ: формулы и ловушки",sum:"√(x²) = |x|, а НЕ просто x! При x = −3 ответ +3.",b:"√(x²) = |x|, а НЕ просто x! При x = −3 ответ +3.",ex:"",svg:""},
  {id:"v34_oge_2",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Ловушка: деление на выражение с x",k:"ловушка: деление на выражение с x огэ: формулы и ловушки",sum:"Нельзя просто сократить (x−2) в уравнении, если x=2 может быть корнем — переноси и выноси за скобку.",b:"Нельзя просто сократить (x−2) в уравнении, если x=2 может быть корнем — переноси и выноси за скобку.",ex:"",svg:""},
  {id:"v34_oge_3",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Ловушка: неравенство на отрицательное число",k:"ловушка: неравенство на отрицательное число огэ: формулы и ловушки",sum:"При умножении или делении неравенства на отрицательное число знак (< / >) меняется на противоположный.",b:"При умножении или делении неравенства на отрицательное число знак (< / >) меняется на противоположный.",ex:"",svg:""},
  {id:"v34_oge_4",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Дискриминант и теорема Виета",k:"дискриминант и теорема виета огэ: формулы и ловушки",sum:"D = b² − 4ac. При a = 1: x₁ + x₂ = −b, x₁·x₂ = c.",b:"D = b² − 4ac. При a = 1: x₁ + x₂ = −b, x₁·x₂ = c.",ex:"",svg:""},
  {id:"v34_oge_5",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Вершина параболы",k:"вершина параболы огэ: формулы и ловушки",sum:"xв = −b / (2a), yв подставляется в уравнение. При a > 0 ветви вверх, при a < 0 вниз.",b:"xв = −b / (2a), yв подставляется в уравнение. При a > 0 ветви вверх, при a < 0 вниз.",ex:"",svg:""},
  {id:"v34_oge_6",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Площади треугольника (3 формулы)",k:"площади треугольника (3 формулы) огэ: формулы и ловушки",sum:"½·a·h, ½·a·b·sin(γ) и формула Герона √(p(p−a)(p−b)(p−c)).",b:"½·a·h, ½·a·b·sin(γ) и формула Герона √(p(p−a)(p−b)(p−c)).",ex:"",svg:""},
  {id:"v34_oge_9",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Вписанный и центральный угол",k:"вписанный и центральный угол огэ: формулы и ловушки",sum:"Вписанный угол равен половине дуги (и половине центрального); опирающийся на диаметр равен 90°.",b:"Вписанный угол равен половине дуги (и половине центрального); опирающийся на диаметр равен 90°.",ex:"",svg:""},
  {id:"v34_oge_10",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Подобие треугольников",k:"подобие треугольников огэ: формулы и ловушки",sum:"Отношение периметров = k, отношение площадей = k²!",b:"Отношение периметров = k, отношение площадей = k²!",ex:"",svg:""},
  {id:"v34_oge_11",s:"alg",g:"ОГЭ: формулы и ловушки",t:"ОДЗ дроби и корня",k:"одз дроби и корня огэ: формулы и ловушки",sum:"Знаменатель ≠ 0; под квадратным корнем ≥ 0.",b:"Знаменатель ≠ 0; под квадратным корнем ≥ 0.",ex:"",svg:""},
  {id:"v34_oge_12",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Проценты: туда и обратно",k:"проценты: туда и обратно огэ: формулы и ловушки",sum:"+20% а затем −20% НЕ возвращают к исходному: 100 → 120 → 96 (−4%).",b:"+20% а затем −20% НЕ возвращают к исходному: 100 → 120 → 96 (−4%).",ex:"",svg:""},
  {id:"v34_oge_13",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Средняя скорость",k:"средняя скорость огэ: формулы и ловушки",sum:"Всегда весь путь / всё время (2v₁v₂/(v₁+v₂) для равных половин пути), а НЕ (v₁+v₂)/2.",b:"Всегда весь путь / всё время (2v₁v₂/(v₁+v₂) для равных половин пути), а НЕ (v₁+v₂)/2.",ex:"",svg:""},
  {id:"v34_oge_14",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Единицы СИ в физике",k:"единицы си в физике огэ: формулы и ловушки",sum:"Километры→метры (×1000), минуты→секунды (×60), граммы→килограммы (÷1000), см²→м² (÷10 000).",b:"Километры→метры (×1000), минуты→секунды (×60), граммы→килограммы (÷1000), см²→м² (÷10 000).",ex:"",svg:""},
  {id:"v34_oge_15",s:"alg",g:"ОГЭ: формулы и ловушки",t:"Плотность в кг/м³",k:"плотность в кг/м³ огэ: формулы и ловушки",sum:"1 г/см³ = 1000 кг/м³ (вода 1000 кг/м³, лёд ~900 кг/м³).",b:"1 г/см³ = 1000 кг/м³ (вода 1000 кг/м³, лёд ~900 кг/м³).",ex:"",svg:""},
];

if (typeof V34_WIKI_EXTRA !== "undefined") { for (const _a of V34_WIKI_EXTRA) WIKI_DB.push(_a); }

let wikiGrade = 'all';
let wikiSubj = 'all';
let wikiMode = 'all'; // 'all' | 'fav' | 'pin' | 'repeat' | 'know' | 'custom'
let wikiLimit = 40;
let wikiSearchTimer = 0;
let wikiActiveId = null;
let wikiEditId = null;
let wikiLastFilteredIds = [];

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
  openWikiModal: (id) => { if (typeof openWikiModal === 'function') openWikiModal(id); },
  openCheatSubject: (key) => {
    state.cheatTab = key;
    saveState();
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
      name: SND_NAMES[sndActive] || '',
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
  stopSound,
  clearSleepTimer,
  toggleSw: () => { const b = $('swToggle'); if (b) b.click(); },
  resetSw: () => { const b = $('swReset'); if (b) b.click(); },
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
        if (currentView !== '3d' || activeGame !== 'create' || document.hidden) { raf = 0; return; }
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
        if (currentView !== '3d' || activeGame !== 'surv' || document.hidden) { raf = 0; return; }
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
        if (currentView !== '3d' || activeGame !== 'hockey' || document.hidden) { raf = 0; return; }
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
      if (currentView === '3d') {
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
      if (currentView !== '3d') return;
      if (activeGame === 'create') createGame.resize();
      else if (activeGame === 'surv') survGame.resize();
      else if (activeGame === 'hockey') hockeyGame.resize();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAll();
      else if (currentView === '3d') window._v24On3dEnter();
    });
  })();


  /* === personal-hub-v4.5: Leisure Data (20 Tags, 125+ Evening Ideas, 310+ Real Movies) === */
  const LS_EVE_TAGS = [
    { id: 'solo',    label: 'Один' },
    { id: 'friends', label: 'С друзьями' },
    { id: 'home',    label: 'Дома' },
    { id: 'out',     label: 'На улице' },
    { id: 'pc',      label: 'У ПК' },
    { id: 'noscr',   label: 'Без экрана' },
    { id: 'low',     label: 'Мало сил' },
    { id: 'high',    label: 'Полон сил' },
    { id: 'music',   label: 'С музыкой' },
    { id: 'code',    label: 'Кодинг' },
    { id: 'print3d', label: '3D-печать' },
    { id: 'movie',   label: 'Кино / сериал' },
    { id: 'sport',   label: 'Спорт / движ' },
    { id: 'short',   label: 'На 15–30 мин' },
    { id: 'long',    label: 'На весь вечер' },
    { id: 'think',   label: 'Подумать' },
    { id: 'relax',   label: 'Расслабиться' },
    { id: 'cold',    label: 'Холод / зима' },
    { id: 'warm',    label: 'Тепло / прогулка' },
    { id: 'craft',   label: 'Творчество' }
  ];

  const LS_EVE_IDEAS = [
    // Кодинг / ПК (18)
    { t: 'Собери мини-бота в Telegram на Python для напоминаний', tags: ['solo','home','pc','code','long','think','craft'] },
    { t: 'Устрой 25-минутный спидран по 3 задачам на Codewars', tags: ['solo','home','pc','code','short','think','high'] },
    { t: 'Перепиши один старый скрипт, убрав дубли и ускорив в 2 раза', tags: ['solo','home','pc','code','long','think'] },
    { t: 'Настрой красивый терминал, тему редактора и горячие клавиши', tags: ['solo','home','pc','code','short','relax','craft'] },
    { t: 'Сделай генератор случайных пиксельных иконок на Canvas', tags: ['solo','home','pc','code','long','craft'] },
    { t: 'Напиши парсер новостей/погоды для своего города в консоль', tags: ['solo','home','pc','code','long','think'] },
    { t: 'Изучи новую фишку CSS Grid или Canvas за 30 минут с практикой', tags: ['solo','home','pc','code','short','think'] },
    { t: 'Собери простую игру «Змейка» или «Понг» в одном HTML-файле', tags: ['solo','home','pc','code','long','craft','high'] },
    { t: 'Наведи порядок в GitHub-репозиториях и допиши README с картинками', tags: ['solo','home','pc','code','short','relax'] },
    { t: 'Попробуй сделать маленький мод для Minecraft на Fabric с одним новым предметом', tags: ['solo','home','pc','code','long','think','craft'] },
    { t: 'Сделай простую 3D-сцену или обби-уровень в Roblox Studio', tags: ['solo','home','pc','code','long','craft'] },
    { t: 'Запусти локальный сервер и проверь резервные копии проектов', tags: ['solo','home','pc','code','short','think'] },
    { t: 'Разбери 5 полезных алгоритмов в модуле «Алгоритмы» этого хаба', tags: ['solo','home','pc','code','short','think'] },
    { t: 'Устрой челлендж: сверстать экран без единого внешнего файла', tags: ['solo','home','pc','code','long','craft'] },
    { t: 'Запиши свой плейлист для кодинга и выключи все уведомления на час', tags: ['solo','home','pc','code','music','long','relax'] },
    { t: 'Сделай скрипт для автоматической сортировки папки «Загрузки»', tags: ['solo','home','pc','code','short','think'] },
    { t: 'Потренируй горячие клавиши IDE на небольшом пет-проекте', tags: ['solo','home','pc','code','short','high'] },
    { t: 'Созвонись с другом и вместе пофиксите баг или соберите мини-игру', tags: ['friends','home','pc','code','long','think'] },

    // 3D-печать / Крафт (14)
    { t: 'Смоделируй полезный крючок или органайзер для стола под Bambu Lab A1', tags: ['solo','home','pc','print3d','long','craft','think'] },
    { t: 'Откалибруй зазоры тестовым кубиком или петлёй с допуском 0.2 мм', tags: ['solo','home','print3d','short','think'] },
    { t: 'Поставь на печать компактную подставку под телефон', tags: ['solo','home','print3d','short','relax'] },
    { t: 'Почисти сопло и протри стол спиртом/водой с мылом перед новой серией', tags: ['solo','home','noscr','print3d','short','relax'] },
    { t: 'Напечатай карманную антистресс-игрушку с шестернями print-in-place', tags: ['solo','home','print3d','craft','long','relax'] },
    { t: 'Собери кабель-канал или клипсы для проводов на рабочем месте', tags: ['solo','home','print3d','noscr','short','craft'] },
    { t: 'Разбери старый запас катушек и запиши остатки/цены в «Калькулятор 3D»', tags: ['solo','home','print3d','short','think'] },
    { t: 'Спроектируй мини-брелок или значок в подарок другу', tags: ['solo','home','print3d','craft','long','think'] },
    { t: 'Собери идею для модульной коробки под мелочи и винты', tags: ['solo','home','print3d','craft','long','think'] },
    { t: 'Сделай зарисовку нового проекта на бумаге с размерами и допусками', tags: ['solo','home','noscr','print3d','craft','short','think'] },
    { t: 'Напечатай держатель для наушников на край полки', tags: ['solo','home','print3d','short','relax'] },
    { t: 'Поэкспериментируй с высотой слоя и заполнением на маленькой детали', tags: ['solo','home','print3d','think','short'] },
    { t: 'Собери простую настольную головоломку из 3–4 печатных деталей', tags: ['solo','home','print3d','noscr','craft','long'] },
    { t: 'Устрой ревизию инструментов: пинцет, кусачки, штангенциркуль на свои места', tags: ['solo','home','noscr','print3d','short','relax'] },

    // Кино / сериал / отдых (16)
    { t: 'Выбери фильм из подборки «Для души» в разделе «Полка» и смотри без телефона', tags: ['solo','home','movie','long','relax','low'] },
    { t: 'Пересмотри любимую серию «Шерлока» с чаем и пледом', tags: ['solo','home','movie','long','relax','cold','low'] },
    { t: 'Устрой киновечер с другом: каждый выбирает по 1 фильму в «Колесе»', tags: ['friends','home','movie','long','relax'] },
    { t: 'Посмотри научно-популярную документалку о космосе или инженерии', tags: ['solo','home','movie','long','think','relax','low'] },
    { t: 'Запусти короткий мультфильм или аниме-серию на 20 минут', tags: ['solo','home','movie','short','relax','low'] },
    { t: 'Устрой мини-марафон из 2 фантастических фильмов подряд', tags: ['solo','home','movie','long','cold','relax'] },
    { t: 'Посмотри напряжённый детектив и попробуй угадать финал к середине', tags: ['solo','home','movie','long','think'] },
    { t: 'Оцени 5 просмотренных фильмов на «Полке» и оставь короткие заметки', tags: ['solo','home','movie','short','relax','low'] },
    { t: 'Выбери комедию на вечер, чтобы просто отдохнуть после учёбы', tags: ['solo','home','movie','long','relax','low'] },
    { t: 'Устрой просмотр исторического или военного фильма с разбором фактов после', tags: ['solo','home','movie','long','think'] },
    { t: 'Собери топ-5 фильмов на выходные в личной «Полке»', tags: ['solo','home','movie','short','relax'] },
    { t: 'Посмотри хороший мультфильм с тёплой атмосферой («Душа» или «Тайна Коко»)', tags: ['solo','home','movie','long','relax','low','cold'] },
    { t: 'Включи старую классику с высоким рейтингом, которую всё откладывал', tags: ['solo','home','movie','long','think','relax'] },
    { t: 'Устрой вечер трейлеров: открой 5 новинок и добавь лучшие в «В планах»', tags: ['solo','home','movie','short','low','relax'] },
    { t: 'Посмотри фильм про скорость и инженерию («Ford против Ferrari»)', tags: ['solo','home','movie','long','high','relax'] },
    { t: 'Совместный просмотр с обсуждением самых сильных сцен после титров', tags: ['friends','home','movie','long','think','relax'] },

    // Музыка / творчество (16)
    { t: 'Сделай полный разбор нового альбома в наушниках с закрытыми глазами', tags: ['solo','home','noscr','music','long','relax','low'] },
    { t: 'Собери тематический плейлист на 10 треков под зимнюю прогулку', tags: ['solo','home','music','craft','short','cold','relax'] },
    { t: 'Нарисуй скетч или схему комнаты/базы мечты на обычном листе', tags: ['solo','home','noscr','craft','long','relax','music'] },
    { t: 'Найди 5 свежих ремиксов или инструменталов для учёбы', tags: ['solo','home','music','short','low','relax'] },
    { t: 'Попробуй набросать простой бит или мелодию в браузерном секвенсоре', tags: ['solo','home','pc','music','craft','long'] },
    { t: 'Устрой тихий час с чаем и винилом/лоу-фай без единого чата', tags: ['solo','home','noscr','music','long','relax','low','cold'] },
    { t: 'Запиши 10 идей для будущих проектов или видео в заметки', tags: ['solo','home','craft','think','short'] },
    { t: 'Собери мудборд или референсы для следующего 3D-проекта', tags: ['solo','home','pc','craft','short','print3d'] },
    { t: 'Устрой домашний «радио-вечер» с другом: кидайте друг другу по треку', tags: ['friends','home','music','long','relax'] },
    { t: 'Наведи порядок в плейлистах и удали треки, которые уже пропускаешь', tags: ['solo','home','music','short','low','relax'] },
    { t: 'Сделай 3 быстрые фотографии фактур/света дома или из окна', tags: ['solo','home','craft','short','relax'] },
    { t: 'Попробуй написать короткий рассказ или сцену в 15 предложений', tags: ['solo','home','craft','think','short','music'] },
    { t: 'Выучи 5 полезных английских фраз из любимых песен или фильмов', tags: ['solo','home','music','short','think'] },
    { t: 'Сделай аккуратную кастомную обложку для своего плейлиста', tags: ['solo','home','pc','craft','short'] },
    { t: 'Собери короткий ролик/нарезку лучших игровых моментов за месяц', tags: ['solo','home','pc','craft','music','long'] },
    { t: 'Послушай саундтрек из «Интерстеллар» или «Бегущего по лезвию 2049»', tags: ['solo','home','noscr','music','short','relax','low'] },

    // Спорт / движ / прогулка (18)
    { t: 'Сделай быструю разминку и 3 круга ОФП на 20 минут дома', tags: ['solo','home','noscr','sport','short','high'] },
    { t: 'Выйди на бодрую 30-минутную прогулку с музыкой без цели', tags: ['solo','out','noscr','sport','music','short','warm'] },
    { t: 'Устрой вечернюю пробежку или быструю ходьбу на новом маршруте', tags: ['solo','out','noscr','sport','long','high','warm'] },
    { t: 'Потренируй волейбольный верхний и нижний приём у стены 15 минут', tags: ['solo','out','noscr','sport','short','high','warm'] },
    { t: 'Собери друзей поиграть в волейбол, баскетбол или футбол во дворе', tags: ['friends','out','noscr','sport','long','high','warm'] },
    { t: 'Сделай хорошую растяжку спины и плеч после дня за столом', tags: ['solo','home','noscr','sport','short','relax','low'] },
    { t: 'Выйди на короткую прогулку по морозному воздуху с горячим чаем', tags: ['solo','out','noscr','short','cold','relax','music'] },
    { t: 'Пройди 5000 шагов с другом и обсудите планы на неделю', tags: ['friends','out','noscr','sport','long','warm'] },
    { t: 'Сделай челлендж на планку и отжимания, запиши результат в трекер', tags: ['solo','home','noscr','sport','short','high'] },
    { t: 'Потренируй реакцию и координацию жонглированием двумя/тремя мячами', tags: ['solo','home','noscr','sport','short','craft'] },
    { t: 'Сгоняй на турники во дворе: подтягивания и пресс на свежем воздухе', tags: ['solo','out','noscr','sport','short','high','warm'] },
    { t: 'Устрой пеший квест: дойди до точки, где давно не был, и сделай фото', tags: ['solo','out','noscr','long','warm','craft'] },
    { t: 'Зимний вечер на катке или в снежки с друзьями', tags: ['friends','out','noscr','sport','long','cold','high'] },
    { t: 'Проветри комнату и сделай 10 минут лёгкой зарядки под бодрый трек', tags: ['solo','home','noscr','sport','music','short','high'] },
    { t: 'Прогулка по парку в сумерках под саундтрек из любимой игры', tags: ['solo','out','noscr','music','long','cold','relax'] },
    { t: 'Сделай лёгкую тренировку кистей и предплечий перед сном', tags: ['solo','home','noscr','sport','short','low'] },
    { t: 'Сходи с другом в ближайшую кофейню или за горячим напитком пешком', tags: ['friends','out','noscr','short','cold','relax'] },
    { t: 'Прокатись на велосипеде или самокате в тёплую погоду', tags: ['solo','out','noscr','sport','long','high','warm'] },

    // Игры / друзья / хаб (18)
    { t: 'Попробуй побить свой рекорд в «Бесконечном» режиме TD этого хаба', tags: ['solo','home','short','think','high'] },
    { t: 'Устрой дуэль в «Аэрохоккей» на «Сложном» уровне до 7 голов', tags: ['solo','home','short','high'] },
    { t: 'Собери красивую и эффективную линию в 2D-фабрике «Create»', tags: ['solo','home','long','think','craft'] },
    { t: 'Запусти «Выживание» и попробуй продержаться дольше прошлого рекорда', tags: ['solo','home','short','high'] },
    { t: 'Собери отряд из 5 новых башен в TD и протестируй против босса', tags: ['solo','home','short','think'] },
    { t: 'Зайди с друзьями в кооперативный матч (Minecraft, CS2 или Roblox)', tags: ['friends','home','pc','long','high'] },
    { t: 'Начни новый мир выживания с простым челленджем на один вечер', tags: ['solo','home','pc','long','craft'] },
    { t: 'Сыграйте в настольную игру, шахматы или быстрые карты с друзьями', tags: ['friends','home','noscr','long','think','relax'] },
    { t: 'Реши 3 шахматные задачи или судоку без подсказок', tags: ['solo','home','noscr','short','think','low'] },
    { t: 'Устрой мини-турнир в «PvP против бота» в TD на скорость победы', tags: ['solo','home','short','think','high'] },
    { t: 'Построй компактную ферму ресурсов в любимой песочнице', tags: ['solo','home','pc','long','think','craft'] },
    { t: 'Собери друзей в голосовом чате на вечер без напряга', tags: ['friends','home','pc','long','relax'] },
    { t: 'Сыграй одну короткую катку в стратегию и разбери, где можно было лучше', tags: ['solo','home','pc','short','think'] },
    { t: 'Пройди один сложный уровень в головоломке (Portal / The Witness вайб)', tags: ['solo','home','pc','long','think'] },
    { t: 'Устрой вечер старой доброй инди-игры с классным саундтреком', tags: ['solo','home','pc','music','long','relax'] },
    { t: 'Созвонись с другом и пройдите один тест/викторину в «Вики» хаба', tags: ['friends','home','short','think'] },
    { t: 'Наведи порядок в инвентаре и постройках в своём главном сохранении', tags: ['solo','home','pc','short','relax','low'] },
    { t: 'Выбери случайную игру через «Колесо» и проведи в ней ровно 30 минут', tags: ['solo','home','pc','short','relax'] },

    // Уют / без экрана / порядок / перезагрузка (25)
    { t: 'Сделай 15-минутную уборку стола — сразу легче дышится и думается', tags: ['solo','home','noscr','short','low'] },
    { t: 'Завари вкусный чай или какао и посиди 20 минут вообще без телефона', tags: ['solo','home','noscr','short','relax','low','cold'] },
    { t: 'Прочти 15–20 страниц интересной книги (фантастика или научпоп)', tags: ['solo','home','noscr','short','relax','think','low'] },
    { t: 'Приготовь себе что-то вкусное: тосты, пасту или горячие бутерброды', tags: ['solo','home','noscr','short','craft','relax'] },
    { t: 'Сделай быстрый план на завтра: ровно 3 главные задачи, не больше', tags: ['solo','home','noscr','short','think','low'] },
    { t: 'Подыши по квадрату 4-4-4-4 в разделе «Утилиты → Дыхание» 5 минут', tags: ['solo','home','short','relax','low'] },
    { t: 'Запиши все мысли, которые крутятся в голове, в «Черновик» и закрой день', tags: ['solo','home','short','relax','low','think'] },
    { t: 'Разбери рюкзак к школе и собери всё заранее с вечера', tags: ['solo','home','noscr','short','low'] },
    { t: 'Сделай горячий душ и ляг пораньше, чтобы выспаться на 100%', tags: ['solo','home','noscr','short','relax','low','cold'] },
    { t: 'Посмотри на звёзды или ночной город с балкона/окна 10 минут', tags: ['solo','out','noscr','short','relax','low','cold'] },
    { t: 'Сделай резервный JSON-бэкап Личного хаба', tags: ['solo','home','short','think'] },
    { t: 'Посиди в тишине с настольной лампой и подумай над новым проектом', tags: ['solo','home','noscr','short','think','relax','cold'] },
    { t: 'Приготовь попкорн или снеки вместе с другом перед фильмом', tags: ['friends','home','noscr','movie','short','craft','relax'] },
    { t: 'Разложи книги, тетради и кабели по категориям на полке', tags: ['solo','home','noscr','short','low'] },
    { t: 'Протри экран, клавиатуру и мышь — приятное обновление рабочего места', tags: ['solo','home','noscr','short','low','relax'] },
    { t: 'Поиграй с домашним питомцем или просто поваляйся рядом под музыку', tags: ['solo','home','noscr','music','short','relax','low'] },
    { t: 'Посмотри старые фото из поездок (например, из Питера) и вспомни лучшие моменты', tags: ['solo','home','short','relax','low'] },
    { t: 'Сделай 5 карточек самопроверки по любимой теме в «Вики»', tags: ['solo','home','short','think'] },
    { t: 'Напиши другу просто так, как дела, и предложи встретиться на выходных', tags: ['friends','home','short','relax','low'] },
    { t: 'Сделай себе личный челлендж: вечер полностью без соцсетей', tags: ['solo','home','noscr','long','relax','think'] },
    { t: 'Собери маленькую идею подарка для близкого на ближайший праздник', tags: ['solo','home','noscr','short','craft','think'] },
    { t: 'Понаблюдай за дождём или снегом за окном под спокойный инструментал', tags: ['solo','home','noscr','music','short','relax','low','cold'] },
    { t: 'Прогуляйся по тихим дворам в тёплый вечер без наушников', tags: ['solo','out','noscr','short','relax','warm','low'] },
    { t: 'Сделай вкусный лимонад или холодный чай в жаркий вечер', tags: ['solo','home','noscr','short','craft','warm','relax'] },
    { t: 'Поставь будильник, проветри комнату и заверши день с чистой головой', tags: ['solo','home','noscr','short','relax','low'] }
  ];

  // Format: [title, year, genre, vibe, note]
  // Genres: Детектив, Фантастика, Триллер, Драма, Экшен, Комедия, Анимация, История / Война, Приключения, Документальное
  // Vibes: Для души, Гении и расчёт, Тёплое, Мрачное / Метро-вайб, Драйв, На подумать, Лёгкое
  const LS_MOVIES_RAW = window.__PH_V49_MOVIES = [
    // === ДЛЯ ДУШИ (ПОД ТЕБЯ) — 30 iconic real movies & series ===
    ['Шоу Трумана', 1998, 'Драма', 'Для души', 'Человек узнаёт, что вся его жизнь — декорация и телешоу. Эталонное послевкусие и честная логика мира.'],
    ['Шерлок (сериал)', 2010, 'Детектив', 'Гении и расчёт', 'Современный Лондон, блестящая дедукция и химия дуэта.'],
    ['Игры разума', 2001, 'Драма', 'Тёплое', 'Гениальный математик Джон Нэш борется с иллюзиями.'],
    ['Интерстеллар', 2014, 'Фантастика', 'Для души', 'Полёт за горизонт событий ради спасения человечества. Жёсткая наука и мощный эмоциональный финал.'],
    ['Дюнкерк', 2017, 'История / Война', 'Для души', 'Три пересекающиеся линии времени, снятые с холодной точностью и сильным финальным ощущением.'],
    ['Престиж', 2006, 'Детектив', 'Для души', 'Соперничество иллюзионистов, где каждый намёк честно заложен с первых минут.'],
    ['Начало', 2010, 'Фантастика', 'Для души', 'Архитектура снов с железными правилами и открытым финалом о том, что считать реальностью.'],
    ['Достать ножи', 2019, 'Детектив', 'Гении и расчёт', 'Ироничный классический детектив в особняке с запутанной семьёй.'],
    ['Марсианин', 2015, 'Фантастика', 'На подумать', 'Ботаник выживает на Марсе с помощью науки и юмора.'],
    ['Ford против Ferrari', 2019, 'Драма', 'Тёплое', 'Инженер и гонщик строят машину, чтобы победить Ferrari в Ле-Мане.'],
    ['Охота', 2012, 'Драма', 'Тёплое', 'Тонкая, честная и напряжённая драма о ложном обвинении.'],
    ['Поймай меня, если сможешь', 2002, 'Триллер', 'Мрачное / Метро-вайб', 'Юный аферист годами ускользает от агента ФБР.'],
    ['Исходный код', 2011, 'Фантастика', 'Для души', 'Восемь минут на поиск правды — и вопрос, что делает жизнь настоящей.'],
    ['Зелёная книга', 2018, 'Драма', 'Тёплое', 'Неожиданная дружба в поездке по Америке 1960-х.'],
    ['1+1', 2011, 'Драма', 'Тёплое', 'Тёплая история дружбы двух совершенно разных людей.'],
    ['Собачья жизнь', 2017, 'Драма', 'Тёплое', 'Трогательное путешествие собаки сквозь несколько жизней.'],
    ['Человек-паук: Через вселенные', 2018, 'Анимация', 'Для души', 'Мультивселенная с драйвом, смыслом и честным взрослением героя.'],
    ['Бегущий по лезвию 2049', 2017, 'Фантастика', 'Для души', 'Тихий поиск собственной реальности и смысла в безупречно выстроенном мире будущего.'],
    ['1917', 2019, 'История / Война', 'Для души', 'Непрерывное путешествие через разрушенный мир, где каждое решение имеет вес.'],
    ['Ярость', 2014, 'История / Война', 'На подумать', 'Один экипаж танка Шерман в суровых боях весны 1945 года.'],
    ['Игра в имитацию', 2014, 'История / Война', 'На подумать', 'Алан Тьюринг взламывает код «Энигмы» в гонке со временем.'],
    ['Остров проклятых', 2010, 'Триллер', 'Для души', 'Расследование в закрытой клинике, после которого хочется молча посидеть и переосмыслить финал.'],
    ['Семь', 1995, 'Детектив', 'Гении и расчёт', 'Эталонный нуар-детектив под бесконечным дождём.'],
    ['Пленницы', 2013, 'Триллер', 'Мрачное / Метро-вайб', 'Атмосферное расследование пропажи детей в сером осеннем городке.'],
    ['Тайна Коко', 2017, 'Анимация', 'Тёплое', 'Яркое и доброе путешествие ради семьи и музыки.'],
    ['Душа', 2020, 'Анимация', 'Тёплое', 'Джаз, Нью-Йорк и тёплый разговор о смысле каждого дня.'],
    ['Матрица', 1999, 'Фантастика', 'На подумать', 'Культовый киберпанк о выборе между иллюзией и реальностью.'],
    ['Тёмный рыцарь', 2008, 'Экшен', 'Драйв', 'Мрачная схватка Бэтмена и Джокера за душу Готэма.'],
    ['Прибытие', 2016, 'Фантастика', 'Для души', 'Лингвистика и нелинейное время как ключ к пониманию себя и своего выбора.'],
    ['Отель «Гранд Будапешт»', 2014, 'Комедия', 'Лёгкое', 'Стильная, остроумная и визуально безупречная история.'],

    // === ДЕТЕКТИВЫ ===
    ['Зодиак', 2007, 'Детектив', 'Мрачное / Метро-вайб', 'Журналисты десятилетиями ищут неуловимого убийцу.'],
    ['Девушка с татуировкой дракона', 2011, 'Детектив', 'Мрачное / Метро-вайб', 'Холодный скандинавский детектив о пропаже наследницы.'],
    ['Стеклянная луковица', 2022, 'Детектив', 'Лёгкое', 'Бенуа Бланк расследует игру с убийством на греческом острове.'],
    ['Убийство в Восточном экспрессе', 2017, 'Детектив', 'На подумать', 'Классическое дело Эркюля Пуаро в заснеженном поезде.'],
    ['Смерть на Ниле', 2022, 'Детектив', 'На подумать', 'Роскошный круиз, ревность и загадочное преступление.'],
    ['Призраки в Венеции', 2023, 'Детектив', 'Мрачное / Метро-вайб', 'Мрачный особняк и спиритический сеанс под контролем Пуаро.'],
    ['Шерлок Холмс', 2009, 'Детектив', 'Драйв', 'Динамичный викторианский Лондон с Робертом Дауни-младшим.'],
    ['Шерлок Холмс: Игра теней', 2011, 'Детектив', 'Гении и расчёт', 'Дуэль умов между Холмсом и профессором Мориарти.'],
    ['Помни', 2000, 'Триллер', 'Для души', 'Обратная хронология, которая позволяет буквально прочувствовать, как память строит личность.'],
    ['Секреты Лос-Анджелеса', 1997, 'Детектив', 'Мрачное / Метро-вайб', 'Трое непохожих детективов в коррумпированном Голливуде 50-х.'],
    ['Китайский квартал', 1974, 'Детектив', 'Мрачное / Метро-вайб', 'Частный сыщик вязнет в тайнах Лос-Анджелеса 30-х.'],
    ['Ветреная река', 2017, 'Детектив', 'Мрачное / Метро-вайб', 'Суровое расследование в заснеженной резервации.'],
    ['Подозрительные лица', 1995, 'Детектив', 'Гении и расчёт', 'Легендарный допрос выжившего в портовой перестрелке.'],
    ['Бэтмен', 2022, 'Детектив', 'Мрачное / Метро-вайб', 'Нуарный Готэм и охота на Загадочника под дождём.'],
    ['Таинственная река', 2003, 'Детектив', 'На подумать', 'Трагедия сталкивает троих друзей детства спустя годы.'],
    ['Невидимый гость', 2016, 'Детектив', 'Гении и расчёт', 'Юрист и бизнесмен восстанавливают ночь преступления.'],
    ['Воспоминания об убийстве', 2003, 'Детектив', 'Мрачное / Метро-вайб', 'Сильный корейский детектив по реальным событиям.'],
    ['Тело', 2012, 'Детектив', 'На подумать', 'Из морга исчезает тело, и ночь превращается в головоломку.'],
    ['Девушка в тумане', 2017, 'Детектив', 'Мрачное / Метро-вайб', 'Альпийский городок и инспектор, расследующий исчезновение.'],
    ['Исчезнувшая', 2014, 'Детектив', 'Гении и расчёт', 'Идеальная на вид семья рушится после загадочного исчезновения.'],
    ['Клуб «Чёрный кот»', 2019, 'Детектив', 'На подумать', 'Загадки закрытого общества и хитрые ловушки.'],
    ['Лютер (сериал)', 2010, 'Детектив', 'Мрачное / Метро-вайб', 'Британский детектив на грани с гениальным антагонистом.'],
    ['Настоящий детектив (1 сезон)', 2014, 'Детектив', 'Мрачное / Метро-вайб', 'Философский дуэт детективов в глуши Луизианы.'],
    ['Мост (сериал)', 2011, 'Детектив', 'Мрачное / Метро-вайб', 'Северный нуар на границе Швеции и Дании.'],
    ['Пуаро Агаты Кристи (сериал)', 1989, 'Детектив', 'Тёплое', 'Уютная классика английских детективов с Дэвидом Суше.'],
    ['Охотник за разумом (сериал)', 2017, 'Детектив', 'Гении и расчёт', 'Как в ФБР создавали психологическое профилирование.'],
    ['Декстер (сериал)', 2006, 'Детектив', 'Мрачное / Метро-вайб', 'Судмедэксперт полиции Майами с двойной жизнью.'],
    ['Энола Холмс', 2020, 'Детектив', 'Лёгкое', 'Бодрая детективная история младшей сестры Шерлока.'],
    ['Окно во двор', 1954, 'Детектив', 'На подумать', 'Фотограф следит за соседями и замечает следы преступления.'],
    ['Свидетель обвинения', 1957, 'Детектив', 'Гении и расчёт', 'Остроумная судебная драма с двойным поворотом.'],

    // === ФАНТАСТИКА ===
    ['Дюна', 2021, 'Фантастика', 'Мрачное / Метро-вайб', 'Масштабная сага о пустынной планете Арракис.'],
    ['Дюна: Часть вторая', 2024, 'Фантастика', 'Драйв', 'Эпическая война, пустыня и мощнейший звук.'],
    ['Грань будущего', 2014, 'Фантастика', 'Драйв', 'Солдат проживает один день битвы с пришельцами снова и снова.'],
    ['Из машины', 2014, 'Фантастика', 'Для души', 'Психологическая дуэль о сознании и границах человеческого внутри одной лаборатории.'],
    ['Бегущий по лезвию', 1982, 'Фантастика', 'Мрачное / Метро-вайб', 'Основа всего киберпанка: дождь, неон и философия.'],
    ['Чужой', 1979, 'Фантастика', 'Мрачное / Метро-вайб', 'Идеальный космический триллер в тесных коридорах «Ностромо».'],
    ['Чужие', 1986, 'Фантастика', 'Драйв', 'Динамичный боевой сиквел с морпехами.'],
    ['Район №9', 2009, 'Фантастика', 'Мрачное / Метро-вайб', 'Необычная псевдодокументальная фантастика о пришельцах.'],
    ['Петля времени', 2012, 'Фантастика', 'Драйв', 'Киллер из будущего встречает самого себя.'],
    ['Особое мнение', 2002, 'Фантастика', 'На подумать', 'Полиция арестовывает людей до совершения преступления.'],
    ['Гаттака', 1997, 'Фантастика', 'Гении и расчёт', 'Борьба за мечту в мире генетического отбора.'],
    ['Контакт', 1997, 'Фантастика', 'На подумать', 'Первый реальный радиосигнал из глубокого космоса.'],
    ['Луна 2112', 2009, 'Фантастика', 'Для души', 'Камерная научная фантастика об одиночестве и подлинной памяти без лишнего пафоса.'],
    ['Пекло', 2007, 'Фантастика', 'Мрачное / Метро-вайб', 'Экспедиция летит перезапустить угасающее Солнце.'],
    ['Обливион', 2013, 'Фантастика', 'Мрачное / Метро-вайб', 'Минималистичная Земля после войны и загадка памяти.'],
    ['Пассажиры', 2016, 'Фантастика', 'Тёплое', 'Двое просыпаются на корабле за 90 лет до прибытия.'],
    ['Гравитация', 2013, 'Фантастика', 'Драйв', 'Борьба за выживание в открытом космосе.'],
    ['Терминатор 2: Судный день', 1991, 'Фантастика', 'Драйв', 'Легендарный экшен и эталон спецэффектов.'],
    ['Назад в будущее', 1985, 'Фантастика', 'Тёплое', 'Путешествие во времени на DeLorean и море позитива.'],
    ['Назад в будущее 2', 1989, 'Фантастика', 'Лёгкое', 'Ховерборды, будущее и временные парадоксы.'],
    ['Первому игроку приготовиться', 2018, 'Фантастика', 'Драйв', 'Гик-квест внутри огромной VR-вселенной OASIS.'],
    ['Апгрейд', 2018, 'Фантастика', 'Драйв', 'Стильный киберпанк-триллер с чипом в позвоночнике.'],
    ['Эффект бабочки', 2004, 'Фантастика', 'На подумать', 'Мелкие правки прошлого ломают настоящее.'],
    ['Вечное сияние чистого разума', 2004, 'Драма', 'Для души', 'Стоит ли стирать память о боли, если она сделала тебя тем, кто ты есть.'],
    ['Она', 2013, 'Драма', 'Для души', 'Интимная история об одиночестве, привязанности и взрослении рядом с живым ИИ.'],
    ['Аватар', 2009, 'Фантастика', 'Драйв', 'Мир Пандоры и противостояние корпорации.'],
    ['Пятый элемент', 1997, 'Фантастика', 'Лёгкое', 'Яркая и весёлая космоопера с Брюсом Уиллисом.'],
    ['Дежа вю', 2006, 'Фантастика', 'Драйв', 'Камера, позволяющая заглянуть на 4 дня назад.'],
    ['Я, робот', 2004, 'Фантастика', 'Драйв', 'Загадка убийства среди тысяч домашних андроидов.'],
    ['Живое', 2017, 'Фантастика', 'Мрачное / Метро-вайб', 'Находка с Марса быстро выходит из-под контроля на МКС.'],
    ['Аннигиляция', 2018, 'Фантастика', 'Мрачное / Метро-вайб', 'Экспедиция в аномальную зону со странной природой.'],
    ['Довод', 2020, 'Фантастика', 'На подумать', 'Шпионский экшен с инверсией времени.'],
    ['Патруль времени', 2014, 'Фантастика', 'На подумать', 'Лихой временной парадокс агента-путешественника.'],
    ['Связь', 2013, 'Триллер', 'Для души', 'Ужин с друзьями во время пролёта кометы превращается в чистую головоломку реальностей.'],
    ['Сквозь снег', 2013, 'Фантастика', 'Мрачное / Метро-вайб', 'Весь мир замёрз, и человечество едет в одном поезде.'],
    ['Черное зеркало (сериал)', 2011, 'Фантастика', 'На подумать', 'Острые истории о технологиях и людях.'],
    ['Разделение (сериал)', 2022, 'Фантастика', 'На подумать', 'Рабочая и личная память сотрудников полностью разделены.'],
    ['Тьма (сериал)', 2017, 'Фантастика', 'Мрачное / Метро-вайб', 'Головоломка о времени и трёх поколениях в немецком городке.'],
    ['Светлячок (сериал)', 2002, 'Фантастика', 'Тёплое', 'Культовый космический вестерн про команду «Серенити».'],
    ['Экспансия (сериал)', 2015, 'Фантастика', 'На подумать', 'Реалистичная политика и физика космоса.'],

    // === ТРИЛЛЕР ===
    ['Бойцовский клуб', 1999, 'Триллер', 'На подумать', 'Дерзкий вызов обществу потребления с культовым твистом.'],
    ['Побег из Шоушенка', 1994, 'Драма', 'Тёплое', 'История надежды, ума и терпения длиною в 20 лет.'],
    ['Молчание ягнят', 1991, 'Триллер', 'Мрачное / Метро-вайб', 'Интеллектуальная дуэль стажёра ФБР и Ганнибала Лектера.'],
    ['Отступники', 2006, 'Триллер', 'Драйв', 'Крот в полиции и крот в мафии ищут друг друга.'],
    ['Схватка', 1995, 'Триллер', 'Драйв', 'Эпичное противостояние Аль Пачино и Роберта Де Ниро.'],
    ['Старикам тут не место', 2007, 'Триллер', 'Мрачное / Метро-вайб', 'Чемодан с деньгами и неумолимый преследователь в Техасе.'],
    ['Стрингер', 2014, 'Триллер', 'Мрачное / Метро-вайб', 'Оператор ночных хроник переходит все границы ради кадра.'],
    ['Игра', 1997, 'Триллер', 'Гении и расчёт', 'Миллионер получает подарок, который ломает его реальность.'],
    ['Иллюзия обмана', 2013, 'Триллер', 'Гении и расчёт', 'Фокусники грабят банки прямо на глазах у публики.'],
    ['Иллюзия обмана 2', 2016, 'Триллер', 'Лёгкое', 'Новые трюки, погони и обман восприятия.'],
    ['Одиннадцать друзей Оушена', 2001, 'Триллер', 'Гении и расчёт', 'Стильное ограбление трёх казино Лас-Вегаса.'],
    ['Двенадцать друзей Оушена', 2004, 'Триллер', 'Лёгкое', 'Продолжение авантюры в Европе.'],
    ['Тринадцать друзей Оушена', 2007, 'Триллер', 'Лёгкое', 'Филигранная месть владельцу нового казино.'],
    ['Соучастник', 2004, 'Триллер', 'Мрачное / Метро-вайб', 'Одна ночь таксиста в Лос-Анджелесе с опасным пассажиром.'],
    ['Шпионский мост', 2015, 'Триллер', 'Гении и расчёт', 'Адвокат ведёт сложнейшие переговоры холодной войны.'],
    ['Операция «Арго»', 2012, 'Триллер', 'На подумать', 'Вывоз дипломатов под прикрытием съёмок фантастики.'],
    ['Убийца', 2015, 'Триллер', 'Мрачное / Метро-вайб', 'Жёсткая спецоперация на границе США и Мексики.'],
    ['Телефонная будка', 2002, 'Триллер', 'Драйв', 'Один звонок держит героя под прицелом весь фильм.'],
    ['Драйв', 2011, 'Триллер', 'Мрачное / Метро-вайб', 'Ночной Лос-Анджелес, неон, синтвейв и минимум слов.'],
    ['Малыш на драйве', 2017, 'Триллер', 'Драйв', 'Ограбления и погони, идеально смонтированные под музыку.'],
    ['Сплит', 2016, 'Триллер', 'На подумать', 'Множественные личности и напряжённая борьба за выход.'],
    ['Паразиты', 2019, 'Триллер', 'На подумать', 'Острая сатира и идеальная режиссура Пон Джун Хо.'],
    ['Олдбой', 2003, 'Триллер', 'Мрачное / Метро-вайб', '15 лет заточения без объяснений и путь к правде.'],
    ['Нефть', 2007, 'Драма', 'Мрачное / Метро-вайб', 'Мощная история амбиций и жадности.'],
    ['Семь жизней', 2008, 'Драма', 'На подумать', 'Непростая история искупления.'],
    ['Во все тяжкие (сериал)', 2008, 'Триллер', 'Гении и расчёт', 'Учитель химии строит империю на расчёте и риске.'],
    ['Лучше звоните Солу (сериал)', 2015, 'Драма', 'Гении и расчёт', 'Медленная, ювелирно снятая трансформация юриста.'],
    ['Мистер Робот (сериал)', 2015, 'Триллер', 'Мрачное / Метро-вайб', 'Хакер, паранойя и реалистичный взгляд на ИБ.'],
    ['Бумажный дом (сериал)', 2017, 'Триллер', 'Гении и расчёт', 'Ограбление монетного двора по гениальному плану Профессора.'],
    ['Озарк (сериал)', 2017, 'Триллер', 'Мрачное / Метро-вайб', 'Финансовый консультант выживает на грани краха.'],

    // === ДРАМА ===
    ['Форрест Гамп', 1994, 'Драма', 'Тёплое', 'Простой парень проходит сквозь ключевые события эпохи.'],
    ['Зелёная миля', 1999, 'Драма', 'Тёплое', 'Глубокая история о доброте и чуде в суровом месте.'],
    ['Социальная сеть', 2010, 'Драма', 'Гении и расчёт', 'Как в общаге Гарварда создавали главную соцсеть мира.'],
    ['Оппенгеймер', 2023, 'Драма', 'На подумать', 'Цена научного прорыва и тяжёлого морального выбора.'],
    ['Человек, который изменил всё', 2011, 'Драма', 'Гении и расчёт', 'Как статистика и математика перевернули спорт.'],
    ['Игра на понижение', 2015, 'Драма', 'Гении и расчёт', 'Трое финансистов первыми увидели кризис 2008 года.'],
    ['Одержимость', 2014, 'Драма', 'Драйв', 'Барабанщик и жестокий наставник в гонке за идеалом.'],
    ['Волк с Уолл-стрит', 2013, 'Драма', 'Драйв', 'Бешеный темп, амбиции и падение брокера.'],
    ['Список Шиндлера', 1993, 'Драма', 'На подумать', 'Мощнейшее кино о человечности во время катастрофы.'],
    ['Погоня за счастьем', 2006, 'Драма', 'Тёплое', 'Отец и сын упорно пробиваются наверх с нуля.'],
    ['Авиатор', 2004, 'Драма', 'На подумать', 'Амбиции инженера и киномагната Говарда Хьюза.'],
    ['Основатель', 2016, 'Драма', 'Гении и расчёт', 'История превращения маленького кафе в глобальную сеть.'],
    ['Стив Джобс', 2015, 'Драма', 'Гении и расчёт', 'Три презентации, раскрывающие характер создателя Apple.'],
    ['Чудо', 2017, 'Драма', 'Тёплое', 'Светлый фильм о принятии и дружбе в школе.'],
    ['Общество мёртвых поэтов', 1989, 'Драма', 'Тёплое', 'Учитель учит учеников думать и чувствовать свободно.'],
    ['Умница Уилл Хантинг', 1997, 'Драма', 'Тёплое', 'Гениальный самоучка боится сделать первый шаг в жизнь.'],
    ['Последний самурай', 2003, 'Драма', 'На подумать', 'Честь, традиции и перемены в Японии XIX века.'],
    ['Жизнь Пи', 2012, 'Приключения', 'На подумать', 'Удивительная история выживания в океане с тигром.'],
    ['Рокки', 1976, 'Драма', 'Драйв', 'Символ упорства и честной работы над собой.'],
    ['Крид: Наследие Рокки', 2015, 'Драма', 'Драйв', 'Новая глава культовой боксёрской истории.'],
    ['Воин', 2011, 'Драма', 'Драйв', 'Два брата встречаются в финале турнира.'],
    ['Несломленный', 2014, 'Драма', 'На подумать', 'История несгибаемой воли олимпийца.'],
    ['Эдди «Орёл»', 2015, 'Драма', 'Тёплое', 'Лёгкая, вдохновляющая история прыгуна с трамплина.'],
    ['Тоня против всех', 2017, 'Драма', 'Драйв', 'Дерзкая спортивная история без прикрас.'],
    ['Три билборда на границе Эббинга', 2017, 'Драма', 'На подумать', 'Острый характер, чёрный юмор и правда.'],
    ['Легенда', 2015, 'Драма', 'Мрачное / Метро-вайб', 'История лондонских близнецов Крэй.'],
    ['Код да Винчи', 2006, 'Детектив', 'На подумать', 'Криптография, искусство и тайны в Лувре.'],
    ['Ангелы и демоны', 2009, 'Триллер', 'Драйв', 'Гонка по Риму ради спасения Ватикана.'],
    ['Кремниевая долина (сериал)', 2014, 'Комедия', 'Гении и расчёт', 'Смешной и точный сериал о стартапе программистов.'],
    ['Чернобыль (мини-сериал)', 2019, 'Драма', 'Мрачное / Метро-вайб', 'Сильнейшая хроника аварии 1986 года и цены лжи.'],

    // === ИСТОРИЯ / ВОЙНА ===
    ['Спасти рядового Райана', 1998, 'История / Война', 'Драйв', 'Эталонное военное кино о миссии в Нормандии.'],
    ['По соображениям совести', 2016, 'История / Война', 'Тёплое', 'Медик без оружия спасает десятки солдат на Окинаве.'],
    ['Бесславные ублюдки', 2009, 'История / Война', 'Драйв', 'Остроумная альтернативная история от Тарантино.'],
    ['Гладиатор', 2000, 'История / Война', 'Драйв', 'Легендарная история римского полководца.'],
    ['Храброе сердце', 1995, 'История / Война', 'Драйв', 'Борьба Шотландии за свободу.'],
    ['Враг у ворот', 2001, 'История / Война', 'Мрачное / Метро-вайб', 'Снайперская дуэль в разрушенном Сталинграде.'],
    ['В бой идут одни «старики»', 1973, 'История / Война', 'Тёплое', 'Бессмертная классика о лётчиках и музыке.'],
    ['Они сражались за Родину', 1975, 'История / Война', 'На подумать', 'Сильный и честный фильм о людях на фронте.'],
    ['А зори здесь тихие', 1972, 'История / Война', 'На подумать', 'Пронзительная классическая история о мужестве.'],
    ['28 панфиловцев', 2016, 'История / Война', 'Мрачное / Метро-вайб', 'Суровый и приземлённый бой под Москвой.'],
    ['Брестская крепость', 2010, 'История / Война', 'Мрачное / Метро-вайб', 'Первые дни обороны крепости глазами защитников.'],
    ['Т-34', 2018, 'История / Война', 'Драйв', 'Зрелищный танковый побег с полигона.'],
    ['Битва за Севастополь', 2015, 'История / Война', 'На подумать', 'История снайпера Людмилы Павличенко.'],
    ['Братья по оружию (сериал)', 2001, 'История / Война', 'Мрачное / Метро-вайб', 'Один из лучших военных мини-сериалов в истории.'],
    ['На Западном фронте без перемен', 2022, 'История / Война', 'Мрачное / Метро-вайб', 'Тяжёлый и реалистичный взгляд на Первую мировую.'],
    ['Пианист', 2002, 'История / Война', 'На подумать', 'Музыкант выживает в оккупированной Варшаве.'],
    ['Тёмные времена', 2017, 'История / Война', 'На подумать', 'Решающие недели Черчилля в 1940 году.'],
    ['Мидуэй', 2019, 'История / Война', 'Драйв', 'Масштабное морское и воздушное сражение на Тихом океане.'],
    ['Грейхаунд', 2020, 'История / Война', 'Драйв', 'Капитан эсминца ведёт конвой через «чёрную яму» Атлантики.'],
    ['Цельнометаллическая оболочка', 1987, 'История / Война', 'Мрачное / Метро-вайб', 'Культовая работа Стэнли Кубрика.'],
    ['Падение Чёрного ястреба', 2001, 'История / Война', 'Драйв', 'Непрерывная спасательная операция в Могадишо.'],
    ['Хозяин морей', 2003, 'История / Война', 'Драйв', 'Парусники, морские сражения и дружба капитана и врача.'],
    ['Троя', 2004, 'История / Война', 'Драйв', 'Масштабный античный эпос.'],
    ['Царство небесное', 2005, 'История / Война', 'На подумать', 'Режиссёрская версия — настоящий исторический шедевр.'],
    ['Отец солдата', 1964, 'История / Война', 'Тёплое', 'Светлый и очень сильный фильм о любви к сыну.'],

    // === ЭКШЕН ===
    ['Джон Уик', 2014, 'Экшен', 'Драйв', 'Стильная хореография и неоновый мир наёмников.'],
    ['Джон Уик 2', 2017, 'Экшен', 'Драйв', 'Мир отеля «Континенталь» становится ещё шире.'],
    ['Джон Уик 3', 2019, 'Экшен', 'Драйв', 'Безостановочный марафон экшена.'],
    ['Джон Уик 4', 2023, 'Экшен', 'Драйв', 'Кульминация в Париже с невероятным кадром сверху.'],
    ['Безумный Макс: Дорога ярости', 2015, 'Экшен', 'Драйв', 'Два часа чистого адреналина в пустыне.'],
    ['Миссия невыполнима: Последствия', 2018, 'Экшен', 'Драйв', 'Настоящие трюки Тома Круза без страха.'],
    ['Миссия невыполнима: Смертельная расплата', 2023, 'Экшен', 'Драйв', 'Погоня в Риме, прыжок на мотоцикле и поезд.'],
    ['Топ Ган: Мэверик', 2022, 'Экшен', 'Драйв', 'Невероятные воздушные съёмки и чистый восторг.'],
    ['Казино «Рояль»', 2006, 'Экшен', 'Драйв', 'Лучший перезапуск Джеймса Бонда.'],
    ['007: Координаты «Скайфолл»', 2012, 'Экшен', 'Мрачное / Метро-вайб', 'Стильный Бонд с потрясающей операторской работой.'],
    ['Идентификация Борна', 2002, 'Экшен', 'Драйв', 'Быстрый и реалистичный шпионский боевик.'],
    ['Превосходство Борна', 2004, 'Экшен', 'Драйв', 'Погони по Берлину и Москве.'],
    ['Ультиматум Борна', 2007, 'Экшен', 'Драйв', 'Эталонный темп трилогии о Борне.'],
    ['Джентльмены', 2019, 'Экшен', 'Гении и расчёт', 'Стильный криминальный фильм Гая Ричи с юмором.'],
    ['Гнев человеческий', 2021, 'Экшен', 'Мрачное / Метро-вайб', 'Холодная история мести среди инкассаторов.'],
    ['Большой куш', 2000, 'Экшен', 'Лёгкое', 'Культовая криминальная комедия Гая Ричи.'],
    ['Карты, деньги, два ствола', 1998, 'Экшен', 'Лёгкое', 'Лихой дебют Гая Ричи с путаницей и юмором.'],
    ['Kingsman: Секретная служба', 2014, 'Экшен', 'Драйв', 'Ироничные джентльмены-шпионы и крутые сцены.'],
    ['Никто', 2021, 'Экшен', 'Драйв', 'Тихий семьянин внезапно раскрывает прошлое.'],
    ['Великий уравнитель', 2014, 'Экшен', 'Мрачное / Метро-вайб', 'Спокойный мастер с идеальным таймингом.'],
    ['Заложница', 2008, 'Экшен', 'Драйв', 'Короткий и сверхдинамичный спасательный рейд.'],
    ['Быстрее пули', 2022, 'Экшен', 'Лёгкое', 'Весёлая потасовка киллеров в японском экспрессе.'],
    ['Крепкий орешек', 1988, 'Экшен', 'Драйв', 'Рождественская классика боевика на все времена.'],
    ['Скорость', 1994, 'Экшен', 'Драйв', 'Автобус не может ехать медленнее 50 миль в час.'],
    ['Скала', 1996, 'Экшен', 'Драйв', 'Захват и проникновение в неприступный Алькатрас.'],
    ['Железный человек', 2008, 'Экшен', 'Драйв', 'Тони Старк собирает броню в пещере и запускает MCU.'],
    ['Мстители: Война бесконечности', 2018, 'Экшен', 'Драйв', 'Масштабная битва с Таносом.'],
    ['Мстители: Финал', 2019, 'Экшен', 'Драйв', 'Грандиозная развязка саги.'],
    ['Первый мститель: Другая война', 2014, 'Экшен', 'Драйв', 'Отличный шпионский триллер внутри супергероики.'],
    ['Стражи Галактики', 2014, 'Экшен', 'Лёгкое', 'Крутой ретро-саундтрек и весёлая команда.'],

    // === КОМЕДИЯ ===
    ['Маска', 1994, 'Комедия', 'Лёгкое', 'Безумная и вечная комедия с Джимом Керри.'],
    ['Всегда говори «Да»', 2008, 'Комедия', 'Лёгкое', 'Герой решает соглашаться на каждое предложение.'],
    ['Брюс Всемогущий', 2003, 'Комедия', 'Лёгкое', 'Сила Бога на одну неделю в обычном городе.'],
    ['Один дома', 1990, 'Комедия', 'Тёплое', 'Новогодняя классика с ловушками Кевина.'],
    ['Один дома 2', 1992, 'Комедия', 'Тёплое', 'Нью-Йорк, отель «Плаза» и новые ловушки.'],
    ['Охотники за привидениями', 1984, 'Комедия', 'Лёгкое', 'Классика с юмором и душевной музыкой.'],
    ['Мальчишник в Вегасе', 2009, 'Комедия', 'Лёгкое', 'Комедийное расследование самой дикой ночи.'],
    ['Главный герой', 2021, 'Комедия', 'Лёгкое', 'NPC внутри видеоигры осознаёт себя и меняет мир.'],
    ['Дэдпул', 2016, 'Комедия', 'Драйв', 'Дерзкая пародия на супергероику.'],
    ['Дэдпул и Росомаха', 2024, 'Комедия', 'Драйв', 'Безумный дуэт и море отсылок.'],
    ['Мы — Миллеры', 2013, 'Комедия', 'Лёгкое', 'Фальшивая семья едет через границу.'],
    ['Копы в глубоком запасе', 2010, 'Комедия', 'Лёгкое', 'Неожиданно смешная пародия на боевики.'],
    ['Типа крутые легавые', 2007, 'Комедия', 'Лёгкое', 'Британская суперкомедия с молниеносным монтажом.'],
    ['Зомби по имени Шон', 2004, 'Комедия', 'Лёгкое', 'Умная комедия про зомби-апокалипсис в пабе.'],
    ['Армагеддец', 2013, 'Комедия', 'Лёгкое', 'Встреча старых друзей внезапно переходит в фантастику.'],
    ['Джуманджи: Зов джунглей', 2017, 'Комедия', 'Лёгкое', 'Подростки попадают внутрь старой видеоигры.'],
    ['Операция «Ы»', 1965, 'Комедия', 'Тёплое', 'Вечная классика Гайдая, разобранная на цитаты.'],
    ['Иван Васильевич меняет профессию', 1973, 'Комедия', 'Тёплое', 'Машина времени переносит царя в московскую квартиру.'],
    ['Бриллиантовая рука', 1969, 'Комедия', 'Тёплое', 'Золотой фонд советской комедии.'],
    ['Кавказская пленница', 1967, 'Комедия', 'Тёплое', 'Лёгкая классика с любимыми песнями.'],
    ['День сурка', 1993, 'Комедия', 'Тёплое', 'Один и тот же день учит героя стать лучше.'],
    ['Офис (сериал)', 2005, 'Комедия', 'Лёгкое', 'Уютный абсурд обычной офисной жизни.'],
    ['Бруклин 9-9 (сериал)', 2013, 'Комедия', 'Лёгкое', 'Быстрый и добрый юмор в полицейском участке.'],
    ['Тед Лассо (сериал)', 2020, 'Комедия', 'Тёплое', 'Тренер по американскому футболу меняет английский клуб добротой.'],
    ['Залечь на дно в Брюгге', 2008, 'Комедия', 'На подумать', 'Чёрная трагикомедия в сказочном бельгийском городе.'],

    // === АНИМАЦИЯ ===
    ['Человек-паук: Паутина вселенных', 2023, 'Анимация', 'Драйв', 'Ещё больше стилей анимации и мощный клиффхэнгер.'],
    ['ВАЛЛ·И', 2008, 'Анимация', 'Тёплое', 'Маленький робот наводит порядок на пустой Земле.'],
    ['Рататуй', 2007, 'Анимация', 'Тёплое', 'Париж и крысёнок, который мечтает готовить.'],
    ['Головоломка', 2015, 'Анимация', 'Тёплое', 'Как работают эмоции в нашей голове.'],
    ['Головоломка 2', 2024, 'Анимация', 'Тёплое', 'Взросление и новые эмоции: тревога, зависть, скука.'],
    ['Вверх', 2009, 'Анимация', 'Тёплое', 'Дом на тысячах шаров летит к водопаду.'],
    ['Как приручить дракона', 2010, 'Анимация', 'Тёплое', 'Дружба викинга и Беззубика с шикарной музыкой.'],
    ['Как приручить дракона 2', 2014, 'Анимация', 'Драйв', 'Больше полётов, мира и масштаба.'],
    ['Кунг-фу Панда', 2008, 'Анимация', 'Лёгкое', 'Весёлая и мудрая история о вере в себя.'],
    ['Зверополис', 2016, 'Анимация', 'Лёгкое', 'Крутой детектив в городе животных.'],
    ['Город героев', 2014, 'Анимация', 'Тёплое', 'Юный изобретатель и добрый робот Бэймакс.'],
    ['Суперсемейка', 2004, 'Анимация', 'Драйв', 'Стильная ретро-супергероика от Pixar.'],
    ['Шрек', 2001, 'Анимация', 'Лёгкое', 'Остроумная сказка наоборот.'],
    ['Шрек 2', 2004, 'Анимация', 'Лёгкое', 'Один из лучших сиквелов в истории анимации.'],
    ['Кот в сапогах: Последнее желание', 2022, 'Анимация', 'Драйв', 'Неожиданно стильный и глубокий мультфильм.'],
    ['Дикий робот', 2024, 'Анимация', 'Тёплое', 'Робот учится жить и заботиться на диком острове.'],
    ['Клаус', 2019, 'Анимация', 'Тёплое', 'Волшебная 2D-анимация о том, откуда появился Санта.'],
    ['Твоё имя', 2016, 'Аниме', 'Для души', 'Нить времени и памяти между двумя незнакомцами, оставляющая светлую пустоту после титров.'],
    ['Унесённые призраками', 2001, 'Аниме', 'Тёплое', 'Классика Хаяо Миядзаки о взрослении и силе доброты.'],
    ['Ходячий замок', 2004, 'Аниме', 'Тёплое', 'Волшебный дом на ножках и тёплая история про принятие себя.'],
    ['Мой сосед Тоторо', 1988, 'Анимация', 'Тёплое', 'Самый спокойный и светлый мультфильм на свете.'],
    ['Принцесса Мононоке', 1997, 'Аниме', 'На подумать', 'Красивая и честная история о конфликте природы и людей без простых злодеев.'],
    ['Атака титанов (аниме)', 2013, 'Анимация', 'Мрачное / Метро-вайб', 'Стены, гиганты и огромная тайна мира.'],
    ['Тетрадь смерти (аниме)', 2006, 'Анимация', 'Гении и расчёт', 'Интеллектуальная битва Лайта и L.'],
    ['Аркейн (сериал)', 2021, 'Анимация', 'Драйв', 'Потрясающий арт-дизайн и сильная драма.'],
    ['Стальной гигант', 1999, 'Анимация', 'Тёплое', 'Мальчик находит огромного доброго робота.'],
    ['Корпорация монстров', 2001, 'Анимация', 'Лёгкое', 'Фабрика смеха вместо страха.'],
    ['Тачки', 2006, 'Анимация', 'Тёплое', 'Скорость, дорога и настоящий маленький городок.'],
    ['Митчеллы против машин', 2021, 'Анимация', 'Лёгкое', 'Очень смешное спасение мира семьёй.'],
    ['Лего. Фильм', 2014, 'Анимация', 'Лёгкое', 'Удивительно остроумная история о творчестве и сборке.'],

    // === ПРИКЛЮЧЕНИЯ ===
    ['Властелин колец: Братство Кольца', 2001, 'Приключения', 'Тёплое', 'Начало великого похода по Средиземью.'],
    ['Властелин колец: Две крепости', 2002, 'Приключения', 'Драйв', 'Битва при Хельмовой Пади и путь к Мордору.'],
    ['Властелин колец: Возвращение короля', 2003, 'Приключения', 'Драйв', 'Эпичный финал трилогии.'],
    ['Хоббит: Нежданное путешествие', 2012, 'Приключения', 'Тёплое', 'Уютное возвращение в Шир и поход гномов.'],
    ['Пираты Карибского моря: Проклятие Чёрной жемчужины', 2003, 'Приключения', 'Драйв', 'Легендарный Джек Воробей и море приключений.'],
    ['Пираты Карибского моря: Сундук мертвеца', 2006, 'Приключения', 'Драйв', 'Дейви Джонс и Кракен.'],
    ['Индиана Джонс: В поисках утраченного ковчега', 1981, 'Приключения', 'Драйв', 'Эталон приключенческого кино.'],
    ['Индиана Джонс и последний крестовый поход', 1989, 'Приключения', 'Тёплое', 'Лучший дуэт отца и сына в поисках артефакта.'],
    ['Сокровище нации', 2004, 'Приключения', 'Гении и расчёт', 'Шифры, история и охота за тайным кладом.'],
    ['Мумия', 1999, 'Приключения', 'Лёгкое', 'Весёлое и атмосферное приключение в Египте.'],
    ['Невероятная жизнь Уолтера Митти', 2013, 'Приключения', 'Тёплое', 'Обычный редактор решается на настоящее путешествие.'],
    ['В диких условиях', 2007, 'Приключения', 'На подумать', 'Поездка к свободе и дикой Аляске.'],
    ['Выживший', 2015, 'Приключения', 'Мрачное / Метро-вайб', 'Жёсткая борьба за жизнь в зимней глуши.'],
    ['Изгой', 2000, 'Приключения', 'На подумать', 'Четыре года на необитаемом острове.'],
    ['Гарри Поттер и философский камень', 2001, 'Приключения', 'Тёплое', 'Первый год в Хогвартсе и чистая магия.'],
    ['Гарри Поттер и узник Азкабана', 2004, 'Приключения', 'Мрачное / Метро-вайб', 'Самая атмосферная часть саги о времени.'],
    ['Гарри Поттер и Кубок огня', 2005, 'Приключения', 'Драйв', 'Турнир Трёх Волшебников.'],
    ['Гарри Поттер и Дары Смерти: Часть 2', 2011, 'Приключения', 'Драйв', 'Финальная битва за Хогвартс.'],
    ['Анчартед: На картах не значится', 2022, 'Приключения', 'Лёгкое', 'Лёгкий поиск сокровищ по мотивам игры.'],
    ['Парк юрского периода', 1993, 'Приключения', 'Драйв', 'Динозавры оживают на далёком острове.'],
    ['Кинг-Конг', 2005, 'Приключения', 'Драйв', 'Экспедиция на затерянный Остров Черепа.'],
    ['Два капитана', 1976, 'Приключения', 'Тёплое', 'Бороться и искать, найти и не сдаваться.'],
    ['Терминал', 2004, 'Приключения', 'Тёплое', 'Человек застревает жить прямо в аэропорту.'],
    ['Убийства в одном здании (сериал)', 2021, 'Детектив', 'Тёплое', 'Трое соседей делают подкаст и ловят убийцу.'],
    ['Ведьмак (1 сезон)', 2019, 'Приключения', 'Мрачное / Метро-вайб', 'Мрачное фэнтези и чудовища на Континенте.'],

    // === ДОКУМЕНТАЛЬНОЕ ===
    ['Планета Земля II', 2016, 'Документальное', 'Тёплое', 'Невероятная съёмка дикой природы в 4K.'],
    ['Наш космос: Пространство и время', 2014, 'Документальное', 'На подумать', 'Красивый рассказ о Вселенной и науке.'],
    ['Фри-соло', 2018, 'Документальное', 'Драйв', 'Восхождение на Эль-Капитан вообще без страховки.'],
    ['Последний танец', 2020, 'Документальное', 'Драйв', 'Легендарный сезон Майкла Джордана и Chicago Bulls.'],
    ['Внутри разума Билла Гейтса', 2019, 'Документальное', 'Гении и расчёт', 'Как устроено мышление и привычки создателя Microsoft.'],
    ['АльфаГо', 2017, 'Документальное', 'Гении и расчёт', 'ИИ впервые обыгрывает чемпиона мира в го.'],
    ['Космическая одиссея: Высадка на Луну', 2019, 'Документальное', 'На подумать', 'Архивные кадры миссии Аполлон-11.'],
    ['Человек на канате', 2008, 'Документальное', 'На подумать', 'Невероятная история прогулки по канату между небоскрёбами.'],
    ['Мой учитель-осьминог', 2020, 'Документальное', 'Тёплое', 'Неожиданная дружба дайвера с осьминогом в океане.'],
    ['Formula 1: Драйв выживать', 2019, 'Документальное', 'Драйв', 'Закулисье команд и инженеров Формулы-1.'],
    ['Социальная дилемма', 2020, 'Документальное', 'На подумать', 'Как алгоритмы соцсетей удерживают внимание.'],
    ['Афера века: История Atari', 2014, 'Документальное', 'Лёгкое', 'Как искали закопанные картриджи E.T. в пустыне.'],
    ['Покорители гор: 14 вершин', 2021, 'Документальное', 'Драйв', 'Все 14 восьмитысячников мира за 6 месяцев.'],
    ['Рассветная стена', 2017, 'Документальное', 'На подумать', 'Шесть лет подготовки к самому сложному маршруту в мире.'],
    ['Сенна', 2010, 'Документальное', 'Драйв', 'Трогательный портрет великого гонщика Айртона Сенны.'],
    ['Гражданин четыре', 2014, 'Документальное', 'Мрачное / Метро-вайб', 'Документальный триллер о приватности и данных.'],
    ['Битва за интернет', 2014, 'Документальное', 'На подумать', 'История открытого веба и Аарона Шварца.'],
    ['Мир будущего: ИИ', 2021, 'Документальное', 'На подумать', 'Как работают современные нейросети и роботы.'],
    ['Джиро мечтает о суши', 2011, 'Документальное', 'Тёплое', 'Спокойное кино о бесконечном мастерстве и фокусе.'],
    ['Выход через сувенирную лавку', 2010, 'Документальное', 'Лёгкое', 'Ироничный фильм об уличном искусстве и Бэнкси.'],
    ['Хроники Марса: Роверы', 2022, 'Документальное', 'На подумать', 'Инженеры NASA оживляют марсоходы Spirit и Opportunity.'],
    ['Путешествие к краю Вселенной', 2008, 'Документальное', 'На подумать', 'Полет от Земли до самой границы видимого космоса.'],
    ['Птицы', 2001, 'Документальное', 'Тёплое', 'Удивительная съёмка полёта над всеми континентами.'],
    ['Тайны океана', 2003, 'Документальное', 'Тёплое', 'Погружение к глубоководным экосистемам.'],
    ['Кошки: Большие охотники', 2018, 'Документальное', 'Лёгкое', 'Красивый мини-сериал о диких кошках планеты.'],

    // Extra iconic real picks to cleanly exceed 310 unique titles
    ['Доктор Стрэндж', 2016, 'Фантастика', 'Драйв', 'Хирург открывает магию пространства и времени.'],
    ['Человек-паук: Нет пути домой', 2021, 'Экшен', 'Драйв', 'Встреча трёх поколений Человека-паука.'],
    ['Человек-паук (2002)', 2002, 'Экшен', 'Тёплое', 'Классический Питер Паркер Сэма Рэйми.'],
    ['Человек-паук 2', 2004, 'Экшен', 'Тёплое', 'Культовая битва с Доктором Осьминогом на поезде.'],
    ['Логан', 2017, 'Экшен', 'Мрачное / Метро-вайб', 'Суровое и очень человечное прощание с Росомахой.'],
    ['Джокер', 2019, 'Драма', 'Мрачное / Метро-вайб', 'Тяжёлый портрет одиночества в сером Готэме.'],
    ['Бэтмен: Начало', 2005, 'Экшен', 'Мрачное / Метро-вайб', 'Как Брюс Уэйн стал Тёмным рыцарем.'],
    ['Тёмный рыцарь: Возрождение легенды', 2012, 'Экшен', 'Драйв', 'Финал трилогии Нолана с Бэйном.'],
    ['Мир Дикого Запада (1 сезон)', 2016, 'Фантастика', 'На подумать', 'Парк развлечений с андроидами и тайнами сознания.'],
    ['Пираты Силиконовой долины', 1999, 'Драма', 'Гении и расчёт', 'Классика о соперничестве Джобса и Гейтса.'],
    ['12 обезьян', 1995, 'Фантастика', 'Мрачное / Метро-вайб', 'Путешественник из будущего ищет источник вируса.'],
    ['Мгла', 2007, 'Триллер', 'Мрачное / Метро-вайб', 'Туман за окном супермаркета и жёсткий финал по Кингу.'],
    ['Нечто', 1982, 'Триллер', 'Мрачное / Метро-вайб', 'Идеальная паранойя на антарктической станции.'],
    ['21 грамм', 2003, 'Драма', 'На подумать', 'Три судьбы переплетаются после одной аварии.'],
    ['Фокус', 2015, 'Комедия', 'Гении и расчёт', 'Лёгкий и стильный фильм о мастерах обмана.'],
    ['Законопослушный гражданин', 2009, 'Триллер', 'Гении и расчёт', 'Инженер ведёт шахматную партию прямо из камеры.'],
    ['Трасса 60', 2002, 'Приключения', 'Тёплое', 'Дорожное приключение по шоссе, которого нет на карте.'],
    ['Далласский клуб покупателей', 2013, 'Драма', 'На подумать', 'Упорство одного человека против системы.'],
    ['Отель Мумбаи', 2018, 'Триллер', 'Драйв', 'Напряжённая история стойкости по реальным событиям.'],
    ['Чудо на Гудзоне', 2016, 'Драма', 'На подумать', '208 секунд, которые спасли всех пассажиров рейса.'],
    ['Капитан Филлипс', 2013, 'Триллер', 'Драйв', 'Операция по освобождению захваченного судна.'],
    ['Скрытые фигуры', 2016, 'Драма', 'Тёплое', 'Математики NASA, которые вручную считали орбиты.'],
    ['Октябрьское небо', 1999, 'Драма', 'Тёплое', 'Школьники из шахтёрского городка строят настоящие ракеты.'],
    ['Эверест', 2015, 'Приключения', 'Мрачное / Метро-вайб', 'Реальная экспедиция, попавшая в буран на вершине.'],
    ['Глубоководный горизонт', 2016, 'Триллер', 'Драйв', 'Напряжённая катастрофа на нефтяной платформе.'],
    ['Аполлон-13', 1995, 'Драма', 'Гении и расчёт', '«Хьюстон, у нас проблема» — триумф инженеров NASA.'],
    ['Тринадцать дней', 2000, 'История / Война', 'На подумать', 'Карибский кризис глазами советников президента.'],
    ['Шпион, выйди вон!', 2011, 'Детектив', 'Гении и расчёт', 'Тихий, умный шпионский детектив в стиле шахмат.'],
    ['Король говорит!', 2010, 'Драма', 'Тёплое', 'Тёплая история преодоления страха перед речью.'],
    ['Ип Ман', 2008, 'Экшен', 'Драйв', 'Чистая хореография боевых искусств и достоинство.'],
    ['Рейд', 2011, 'Экшен', 'Драйв', 'Штурм небоскрёба с эталонной постановкой драк.'],
    ['Тихоокеанский рубеж', 2013, 'Экшен', 'Драйв', 'Гигантские роботы против кайдзю под мощный бас.'],
    ['Живая сталь', 2011, 'Фантастика', 'Тёплое', 'Отец, сын и старый боксёрский робот Атом.'],
    ['Трансформеры', 2007, 'Экшен', 'Драйв', 'Первый фильм о противостоянии автоботов и десептиконов.'],
    ['Гонка', 2013, 'Драма', 'Драйв', 'Реальная дуэль Ники Лауды и Джеймса Ханта в Ф1.'],
    ['Господин Никто', 2009, 'Фантастика', 'Для души', 'Все возможные развилки одной жизни складываются в тихое размышление о выборе.'],
    ['Тёмный город', 1998, 'Фантастика', 'Для души', 'Город, который перестраивается каждую ночь, и герой, ищущий настоящую реальность.'],
    ['Тринадцатый этаж', 1999, 'Фантастика', 'Для души', 'Симуляция внутри симуляции с чёткими правилами и сильным философским осадком.'],
    ['Сталкер', 1979, 'Фантастика', 'Для души', 'Медленный путь через Зону к комнате, где сбываются самые сокровенные желания.'],
    ['Солярис', 1972, 'Фантастика', 'Для души', 'Океан-разум возвращает воспоминания, заставляя честно посмотреть на самого себя.'],
    ['Донни Дарко', 2001, 'Триллер', 'Для души', 'Странная и стройная петля времени о цене одного правильного решения.'],
    ['Форма голоса', 2016, 'Аниме', 'Для души', 'Тихая и честная история о вине, прощении и умении заново услышать людей.'],
    ['Врата Штейна', 2011, 'Аниме', 'Для души', 'Эталонный сериал о временных петлях, где каждая мелочь идеально сходится к финалу.'],
    ['Тьма', 2017, 'Фантастика', 'Для души', 'Немецкий сериал с математически выверенным сюжетом о времени, причинности и принятии.'],
    ['Шерлок', 2010, 'Детектив', 'Для души', 'Эталонная дедукция, темп и расчёт, где разгадки вытекают из деталей.'],
    ['Мистер Робот', 2015, 'Триллер', 'Для души', 'Сериал о восприятии реальности, одиночестве и системе с продуманным до мелочей финалом.'],
    ['Разделение', 2022, 'Триллер', 'Для души', 'Офис, разделяющий память на «рабочую» и «личную» — сильная идея и тихая тревога за кадром.'],
    ['Песнь ночных сов', 2022, 'Аниме', 'Для души', 'Ночной Токио, неон, свобода и тихий разговор о том, кто ты на самом деле (Yofukashi no Uta).'],
    ['Вайолет Эвергарден', 2018, 'Аниме', 'Для души', 'История о письмах и попытке понять человеческие чувства. Чистое, светлое послевкусие.'],
    ['Фрирен, провожающая в последний путь', 2023, 'Аниме', 'Для души', 'Что происходит после победы над главным злом — тихое осмысление времени и памяти.'],
    ['Город, в котором меня нет', 2016, 'Аниме', 'Для души', 'Возвращение в детство ради спасения одноклассницы с чёткой детективной логикой.'],
    ['Летнее время', 2022, 'Аниме', 'Для души', 'Островная временная петля и детективный триллер с жёсткой внутренней логикой.'],
    ['Эхо террора', 2014, 'Аниме', 'Для души', 'Стильный триллер о двух гениях-подростках и загадках для полиции Токио.'],
    ['Мастер Муси', 2005, 'Аниме', 'Для души', 'Созерцательные истории о природе и странных существах, которые успокаивают и заставляют думать.'],
    ['Монстр', 2004, 'Аниме', 'Для души', 'Безупречный психологический детектив о цене одной спасённой жизни.'],
    ['Ковбой Бибоп', 1998, 'Аниме', 'Для души', 'Джаз, космос и команда одиночек, оставляющих после финала то самое послевкусие.'],
    ['Евангелион', 1995, 'Аниме', 'Для души', 'Глубокий разговор о страхе близости и поиске собственного смысла под оболочкой мехи.'],
    ['Дитя погоды', 2019, 'Аниме', 'Для души', 'Дождливый Токио, выбор между миром и близким человеком и музыкальная атмосфера.'],
    ['Укрась прощальное утро цветами обещания', 2018, 'Аниме', 'Для души', 'Пронзительная притча о времени, взрослении и прощании с теми, кого любишь.'],
    ['Тетрадь смерти', 2006, 'Аниме', 'Гении и расчёт', 'Шахматная дуэль двух гениев с железными правилами мира.'],
    ['Код Гиасс', 2006, 'Аниме', 'Гении и расчёт', 'Стратегия, политика и один из самых выверенных финалов в истории аниме.'],
    ['Психопаспорт', 2012, 'Аниме', 'Мрачное / Метро-вайб', 'Киберпанк-детектив о системе, которая измеряет намерения людей.'],
    ['Стальной алхимик: Братство', 2009, 'Аниме', 'На подумать', 'Эталонная история о равноценном обмене и безупречной целостности мира.'],
    ['Атака титанов', 2013, 'Аниме', 'На подумать', 'Масштабный сюжет, где каждая ранняя деталь обретает смысл к финалу.'],
    ['Паразит', 2014, 'Аниме', 'Мрачное / Метро-вайб', 'Философский триллер о человечности и выживании с чётким темпом.'],
    ['Магическая битва', 2020, 'Аниме', 'Драйв', 'Динамичный экшен с продуманной системой техник и сильной анимацией.'],
    ['Человек-бензопила', 2022, 'Аниме', 'Драйв', 'Кинематографичный темп, мрачный юмор и честные желания героев.'],
    ['Обещанный Неверленд', 2019, 'Аниме', 'Гении и расчёт', 'Первый сезон — напряжённая интеллектуальная игра в кошки-мышки.'],
    ['Пинг-понг', 2014, 'Аниме', 'Тёплое', 'Короткая и мудрая история о таланте, дружбе и удовольствии от процесса.'],
  ];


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
  if (typeof currentView !== 'undefined' && currentView === 'leisure') {
    window._v32OnLeisureEnter('wheel');
  }
})();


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
  if (typeof currentView !== 'undefined' && currentView === 'pcb3d') window._v34OnPcbEnter();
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

/* === v36 FEATURES: Wiki of the Day, Utilities Quick Bar, Moved Algorithms, Foldable Panels, QR iPhone Note === */
(function initV36Features() {
  // 1. ГЛАВНАЯ: тихая компактная карточка «Статья дня»
  const homeSec = document.getElementById('view-home');
  if (homeSec && typeof WIKI_DB !== 'undefined' && Array.isArray(WIKI_DB) && WIKI_DB.length && !document.getElementById('v36WdayCard')) {
    const now = new Date();
    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let hash = 0;
    for (let i = 0; i < dayKey.length; i++) hash = ((hash << 5) - hash + dayKey.charCodeAt(i)) | 0;
    let currentIdx = Math.abs(hash) % WIKI_DB.length;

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
          window.dispatchEvent(new Event('resize'));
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
