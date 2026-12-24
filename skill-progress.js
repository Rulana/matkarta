/* Shared by the app and the trainers on the same GitHub Pages origin. */
(() => {
  'use strict';
  const prefix = 'matkarta.skills.';
  const currentKey = prefix + 'current';

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Practice also works without storage. */ }
  }

  function profile(name) {
    return name.trim().replace(/\s+/g, ' ').normalize('NFC').toLocaleLowerCase('ru');
  }

  function skillKey(learner, lesson) {
    // Храним результат по прежнему ключу навыка, даже после обмена уроков 4 и 5.
    const skill = lesson === 4 ? 'mul2x2' : lesson;
    return prefix + JSON.stringify([learner, skill]);
  }

  window.MatKartaProgress = {
    begin(name) {
      write(currentKey, profile(name));
    },
    complete(name, lesson) {
      write(skillKey(profile(name), lesson), '1');
    },
    current() { return read(currentKey); },
    mastered(learner, lesson) {
      return Boolean(learner) && read(skillKey(learner, lesson)) === '1';
    },
    isProgressKey(key) { return key === null || key.startsWith(prefix); }
  };
})();

// Единая проверка входа для каталога и прямых ссылок на отдельные страницы.
// Ключи результатов старых тренажёров доступны здесь только для чтения.
(() => {
  'use strict';
  const pages = {
    'ravnye-chasti-i-doli':'3.1', 'chislitel-i-znamenatel':'3.2',
    'drob-na-chislovoy-pryamoy':'3.4', 'pravilnye-i-nepravilnye-drobi':'3.8',
    'smeshannye-chisla':'3.9', 'vydelyaem-tseluyu-chast':'3.10',
    'iz-smeshannogo-v-nepravilnuyu-drob':'3.11'
  };
  const names = ['matkarta.fractions.equal.v1.name','matkarta.prepare.v1.name'];
  const prefix = 'matkarta.warmup.v1.';
  const memory = new Map();
  function read(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  }
  function learner() {
    const n = read(names[0]) ?? read(names[1]);
    return typeof n === 'string' ? n.normalize('NFC').trim().replace(/\s+/g,' ').slice(0,40).toLocaleLowerCase('ru') : '';
  }
  const key = name => prefix + JSON.stringify([name]);
  const stores = name => name ? ['localStorage','sessionStorage'] : ['sessionStorage'];
  function load(name) {
    const k = key(name);
    let latest = memory.get(k);
    for (const storage of stores(name)) {
      try {
        const s = JSON.parse(window[storage].getItem(k));
        if (s?.skills && s.runs && s.studied && (!latest || s.rev > latest.rev)) latest = s;
      } catch { /* В приватном режиме доступ может быть запрещён. */ }
    }
    return latest || {rev:0, skills:{}, runs:{}, studied:{}, locked:[]};
  }
  function save(name, state) {
    const k = key(name);
    state.rev++;
    for (const storage of stores(name)) {
      try {
        window[storage].setItem(k, JSON.stringify(state));
        memory.delete(k);
        return storage;
      } catch { /* При переполнении сохраняем прежние данные и пробуем вкладку. */ }
    }
    memory.set(k, state);
    return 'memory';
  }
  function storageFor(name, state) {
    for (const storage of stores(name)) {
      try {
        if (JSON.parse(window[storage].getItem(key(name)))?.rev === state.rev) return storage;
      } catch { /* Хранилище недоступно. */ }
    }
    return 'memory';
  }
  // Маршруты каталога и прямые ссылки используют один критерий «Пройдено».
  const prep = ['rules-2510','rules-39','primes','factors','gcd','lcm'];
  const first = ['equal','numbers','axis','types','mixed','extract','improper'];
  const weekOne = Object.values(pages);
  const early = [...prep.map((_,i)=>'2.'+(i+1)), ...weekOne];
  function evidence(state, name) {
    const ids = window.MKPlan?.items.map(l=>l.id) || early;
    const mastered = [], errors = {}, seen = {};
    let baseline;
    if (!name) {
      try { baseline = JSON.parse(sessionStorage.getItem(prefix+'guestStart')); } catch {}
    }
    for (const id of ids) {
      const field = id.startsWith('2.') ? 'matkarta.prepare.v1.'+JSON.stringify([name,prep[Number(id[2])-1]])
        : id.startsWith('3.') ? 'matkarta.fractions.'+first[weekOne.indexOf(id)]+'.v1.'+JSON.stringify([name])
        : 'matkarta.course.v1.'+JSON.stringify([name,id]);
      const data = read(field);
      if (!data?.mastered) continue;
      const score = data.last?.score ?? data.last?.first;
      seen[id] = [data.mastered, data.last?.day, score].join('|');
      if (!name && !state.studied[id] && (!baseline || baseline[id]===seen[id])) continue;
      mastered.push(id);
      if (score < 15) errors[id] = 15-score;
    }
    if (!name && !baseline) {
      try { sessionStorage.setItem(prefix+'guestStart',JSON.stringify(seen)); } catch {}
    }
    return {ids,mastered,errors,seen};
  }
  function ready(state, id) {
    const {ids,mastered} = evidence(state, learner());
    if (!ids.slice(0,ids.indexOf(id)).some(k=>mastered.includes(k))) return true;
    const end = state.runs[id]?.completed;
    return !!end && new Date(end).toDateString() === new Date().toDateString() && !state.locked.includes(id);
  }
  function recovery(id) {
    try { return parent !== window && parent.MKWarmup?.practising(id, learner()); }
    catch { return false; }
  }
  const exercise = window.frameElement?.warmup;
  window.MKWarmStorage = {learner, load, save, storageFor, ready, recovery, key, names, evidence, exercise};
  if (exercise) return;

  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const id = page === 'course-trainer' ? new URLSearchParams(location.search).get('unit') : pages[page];
  if (!/^\d\.\d{1,2}$/.test(id)) return; // Миксы, диагностика и раздел вычислений.
  let current = learner();
  function guard() {
    current = learner();
    if (recovery(id) || ready(load(current), id)) return;
    try {
      // Если оба хранилища недоступны, не отправляем ребёнка по кругу.
      sessionStorage.setItem(prefix + 'probe', '1');
    } catch { return; }
    document.documentElement.hidden = true;
    location.replace('../#warmup/' + id + '/trainer');
  }
  guard();
  addEventListener('pageshow', e => { if (e.persisted) guard(); });
  addEventListener('storage', e => {
    if (!e.key || names.includes(e.key) || e.key === key(current)) guard();
  });
  // Смена имени внутри уже открытого тренажёра также требует своей разминки.
  const profile = document.getElementById('profile');
  if (profile) new MutationObserver(() => {
    if (current !== learner()) guard();
  }).observe(profile, {childList:true});
})();
