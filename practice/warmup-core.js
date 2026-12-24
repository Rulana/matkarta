'use strict';
/* Содержание и переходы разминки. Модуль не обращается к DOM и хранилищу. */
window.createWarmup = function createWarmup(plan, cards, problems, days = [1, 3, 7, 14, 30]) {
  // Для каждой темы: необходимые навыки в порядке приоритета, затем полезное повторение.
  // В отличие от refs только первая группа может задержать вход в новый урок.
  const map = {
    '2.1': [['div'], ['mul', 'add']],
    '2.2': [['add', 'div'], ['2.1', 'mul']],
    '2.3': [['div'], ['2.1', '2.2', 'mul']],
    '2.4': [['2.3', 'div'], ['2.1', '2.2', 'mul']],
    '2.5': [['2.4'], ['2.3', '2.1', '2.2']],
    '2.6': [['2.4', 'mul'], ['2.5', '2.1', '2.2']],
    '3.1': [['count'], ['div', 'mul']],
    '3.2': [['3.1'], ['count', 'div']],
    '3.4': [['3.2'], ['3.1', 'count']],
    '3.8': [['3.2', 'compare'], ['3.1', '3.4']],
    '3.9': [['3.8', '3.2'], ['3.1', '3.4']],
    '3.10': [['3.9', 'div'], ['3.8', 'mul']],
    '3.11': [['3.9', 'mul', 'add'], ['3.10', '3.8']],
    '4.2': [['3.2', 'mul', 'div'], ['3.4', '3.1']],
    '4.3': [['4.2', 'div'], ['3.2', 'mul']],
    '4.4': [['4.2', 'div'], ['2.5', '2.1', '2.2']],
    '4.5': [['4.4'], ['2.5', '2.3']],
    '4.6': [['2.6', '3.2'], ['4.3', '2.4']],
    '4.7': [['4.3', '4.6'], ['4.2', '2.6']],
    '4.8': [['4.7', 'compare'], ['4.6', '3.8']],
    '5.1': [['3.2', 'add'], ['4.4', '3.10']],
    '5.2': [['3.2', 'sub'], ['5.1', '4.4']],
    '5.3': [['5.2', '3.9'], ['3.11', '3.10']],
    '5.5': [['4.7', '5.1', '5.2'], ['4.6', '4.4']],
    '5.6': [['5.5', '3.9', '3.10'], ['3.11', '4.7']],
    '5.9': [['5.3', '5.5', '3.9'], ['5.6', '3.11']],
    '6.3': [['3.2', 'mul'], ['4.4', '3.11']],
    '6.4': [['4.4', '6.3'], ['4.5', '2.5']],
    '6.5': [['3.11', '6.3'], ['6.4', '3.10']],
    '6.6': [['3.2', '3.11'], ['6.3', '3.8']],
    '6.9': [['6.6', '6.3'], ['6.4', '4.4']],
    '6.10': [['6.9', '3.11'], ['6.5', '6.6']],
    '7.1': [['6.3'], ['3.1', 'div']],
    '7.2': [['6.9', '7.1'], ['6.6', 'div']],
    '7.3': [['3.2', '4.4'], ['4.5', '7.1']],
    '7.4': [['7.1', '7.2', '7.3'], ['6.9', '6.3']],
    '7.5': [['7.1', '7.4', 'sub'], ['7.2', '7.3', '5.9']]
  };
  const basics = {
    count: ['Счёт', 'Считай точки слева направо, по одной.', '● ● ● ●  — всего 4.'],
    compare: ['Сравнение чисел', 'Острый угол знака смотрит на меньшее число.', '7 < 9'],
    add: ['Сложение', 'Прибавляй по частям. Сначала дополни до десяти.', '8 + 5 = 8 + 2 + 3 = 13'],
    sub: ['Вычитание', 'Проверь себя сложением.', '13 − 5 = 8, ведь 8 + 5 = 13.'],
    mul: ['Таблица умножения', 'Сложи несколько одинаковых чисел.', '4 × 3 = 4 + 4 + 4 = 12'],
    div: ['Деление', 'Подбери число, которое при умножении на делитель даёт делимое.', '12 : 3 = 4, ведь 4 × 3 = 12.']
  };
  const prep = {
    '2.1': ['Для деления на 2 нужна чётная последняя цифра, на 5 — 0 или 5, на 10 — 0.', '40 делится на 2, 5 и 10.'],
    '2.2': ['Проверь, делится ли сумма цифр на нужное число.', '126 → 1 + 2 + 6 = 9. Значит, 126 делится на 3 и на 9.'],
    '2.3': ['У простого числа ровно два натуральных делителя.', 'У 7 это 1 и 7. У 8 есть ещё 2 и 4.'],
    '2.4': ['Разделяй составные множители, пока не останутся только простые.', '18 = 2 × 9 = 2 × 3 × 3'],
    '2.5': ['Умножь общие простые множители, по одному из каждой пары.', '12 = 2 × 2 × 3, 18 = 2 × 3 × 3. НОД равен 2 × 3 = 6.'],
    '2.6': ['Найди первое положительное число, кратное обоим числам.', 'Кратные 4 — 4, 8, 12… Кратные 6 — 6, 12… НОК равен 12.']
  };
  const ids = plan.items.map(l => l.id);
  const title = id => basics[id]?.[0] || plan.items.find(l => l.id === id).title;
  const rule = id => prep[id] || (basics[id] || cards[id]).slice(1, 3);
  const rand = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const day = ms => {
    const d = new Date(ms);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  };

  function basic(id) {
    const a = rand(2, 9), b = rand(2, 9);
    const t = {id, form:'int', q:'Вычисли', hint:rule(id)[0]};
    if (id === 'compare') {
      const n = rand(1, 20), m = rand(1, 20);
      return {...t, form:'choice', q:'Выбери знак', expr:n+' ? '+m, options:['<','=','>'], answer:[Math.sign(n-m)+1]};
    }
    const [expr, result] = {
      count: [null, a],
      add: [a+' + '+b, a+b], sub: [a+b+' − '+b, a],
      mul: [a+' × '+b, a*b], div: [a*b+' : '+b, a]
    }[id];
    if (id === 'count') Object.assign(t, {q:'Сколько точек?', dots:a});
    return {...t, expr, answer:[result]};
  }

  // Сравниваем сами числа и рисунки, а не случайный порядок вариантов.
  function signature(t) {
    return JSON.stringify([t.expr, t.bars || t.axis || t.dots || t.scheme]);
  }
  function fresh(id, previous = [], simple = false, similar = null) {
    let task;
    for (let i=0; i<80; i++) {
      if (basics[id]) task = basic(id);
      else {
        const level = similar?.i ?? (simple ? 0 : rand(0, 5));
        task = problems.example(id, level);
        // В первом уроке важна именно одна доля, до равных дробей ещё далеко.
        if (id === '3.1') {
          const d = rand(2, 10);
          task.bars = [d, 1]; task.form = 'fixed'; task.answer = [1, d];
          task.q = 'Какая доля выделена?';
          task.guide = 'Внизу запиши число всех частей.';
        }
        if (id === '3.2' && (similar ? similar.q.endsWith('знаменатель') : Math.random() < .5)) {
          task.q = 'Назови знаменатель';
          task.answer = [Number(task.expr.split('/')[1])];
        }
        if (id === '4.5' && !task.expr) continue;
        // Контроль общего знаменателя не сводим к угадыванию.
        if (id === '4.3' && level < 3) {
          task.q = 'Запиши недостающий числитель';
          task.answer[0] *= Number(task.expr.split('/')[0]);
        }
        if (id === '6.3') task = problems.example(id, 4);
        delete task.why;
        if (i<55 && similar && task.form!==similar.form) continue;
        if (i<55 && similar && ['2.1','2.2'].includes(id) && task.q!==similar.q) continue;
      }
      if (!previous.slice(-3).includes(signature(task))) return task;
    }
    return task;
  }

  function priority(stat, now) {
    if (!stat) return 1;
    const overdue = day(now) - stat.due;
    return (stat.gap ? 100 : stat.review ? 20 : 0) +
      (overdue >= 0 ? 2 + overdue / days[stat.level] : overdue) +
      Math.min(3, stat.misses || 0);
  }
  function select(id, known, state, now) {
    const [required, extra] = map[id];
    const earlier = ids.slice(0, ids.indexOf(id)).filter(k => known.includes(k));
    const fallback = id[0]==='5' ? ['add','sub','mul','div','compare','count']
      : +id[0]>=4 ? ['mul','div','compare','add','sub','count'] : Object.keys(basics);
    const foundation = +id[0] >= 4 ? fallback.filter(k => k!=='count') : fallback;
    const pool = [...earlier, ...foundation];
    const selected = [];
    const best = (keys, weight = () => 0) => {
      const possible = keys.filter(k => pool.includes(k) && !selected.includes(k));
      // До первой разминки берём слабый сигнал из отчёта тренажёра.
      const score = k => priority(state.skills[k], now) + weight(k)
        + (!state.skills[k] && state.practiceErrors?.[k] ? 3 : 0);
      return possible.sort((a, b) => score(b) - score(a)
        || (state.skills[a]?.last || 0) - (state.skills[b]?.last || 0))[0];
    };
    // Старые тренажёры не всегда записывали дату. При равенстве берём ближайший урок плана.
    const recent = earlier.slice().reverse().sort((a,b) => (state.studied[b] || 0) - (state.studied[a] || 0));
    const support = () => best(required, k => (basics[k] ? 0 : 6) - required.indexOf(k)*.25);
    selected.push(recent[0] || best(pool.filter(k => !required.includes(k))) || best(pool));
    // Для разных знаменателей в первую очередь проверяем сам переход к общим долям.
    const common = id==='5.5' && best(['4.7']);
    selected.push(common || support() || best(extra) || best(fallback) || best(pool));
    // При нескольких уроках подряд не отдаём третье место одной и той же уверенной теме.
    const recentChecks = Object.keys(state.skills).sort((a,b) => state.skills[b].last-state.skills[a].last).slice(0,3);
    selected.push(best(pool, k => {
      const stat = state.skills[k];
      const rested = stat && !stat.review && stat.due > day(now);
      const penalty = rested ? (recentChecks.includes(k) ? 4 : 0) +
        Math.min(5, stat.history.filter(h => day(h.at)===day(now)).length) : 0;
      return (earlier.includes(k) ? 5 : 0) + (extra.includes(k) ? 2 : 0) - penalty;
    }));
    return selected;
  }

  function problem(state, run, skill, mode) {
    const prev = state.skills[skill]?.recent || [];
    const similar = mode === 'assisted' ? run.task : null;
    run.task = fresh(skill, prev, mode === 'retest', similar);
    run.mode = mode;
    run.fields = [];
    delete run.detail;
    run.hint = mode === 'assisted';
  }
  function advance(state, run, now) {
    run.index++;
    if (run.index === run.list.length) {
      run.completed = now;
      run.mode = 'done';
      delete run.task;
      delete run.fields;
    } else problem(state, run, run.list[run.index], 'first');
  }
  function gap(state, id, mastered) {
    return !mastered.includes(id) && map[id][0].find(k => state.skills[k]?.gap);
  }
  function start(state, id, known, mastered, now) {
    let run = state.runs[id];
    const missing = gap(state, id, mastered);
    if (!run || (run.completed && day(run.completed) !== day(now))) {
      run = state.runs[id] = {id, list:select(id, known, state, now), index:0, started:now};
      problem(state, run, run.list[0], 'first');
    }
    // Пробел мог появиться или закрыться в другой разминке.
    if (run.block && (!state.skills[run.block]?.gap || mastered.includes(id))) resume(state, run, now);
    if (missing && !run.block) {
      // Если навык стоит дальше в тройке, проверим его сейчас и только один раз.
      const pos = run.list.indexOf(missing,run.index);
      if (pos > run.index) [run.list[pos],run.list[run.index]] = [run.list[run.index],missing];
      run.block = missing;
      run.mode = 'recover';
    }
    return run;
  }
  function resume(state, run, now) {
    const skill = run.block;
    delete run.block;
    // Повторная проверка заменяет то же задание, но не другое.
    if (run.completed) run.mode = 'done';
    else if (run.list[run.index] === skill) advance(state, run, now);
    else problem(state, run, run.list[run.index], 'first');
  }
  function retry(state, run) {
    problem(state, run, run.block || run.list[run.index], run.block ? 'retest' : 'independent');
  }
  function submit(state, run, mastered, now) {
    const t = run.task, key = t.id;
    const result = problems.validate(t, run.fields);
    if (result.warn) return result;
    const stat = state.skills[key] ||= {level:0, errors:0, helps:0, misses:0, history:[], recent:[]};
    const {ok} = result;
    const independent = !run.hint;
    stat.last = now;
    stat.recent = [...stat.recent.slice(-2), signature(t)];
    stat.history.push({at:now, lesson:run.id, mode:run.mode, ok, hint:run.hint,
      question:t.q, problem:t.expr || t.desc || t.bars || t.axis || t.dots,
      response:t.options ? t.options[Number(run.fields[0])] : run.fields.join(' ')});
    if (run.hint) stat.helps++;
    if (ok && independent) {
      if (stat.review) stat.level = Math.max(0, stat.level-1);
      else if (stat.due && day(now) >= stat.due) stat.level = Math.min(days.length-1, stat.level+1);
      stat.review = stat.gap = false;
      stat.misses = 0;
      stat.due = day(now) + days[stat.level];
    } else {
      if (!ok) { stat.errors++; stat.misses++; }
      stat.review = true;
      stat.due = day(now) + days[0];
    }
    if (ok) {
      if (run.block) resume(state, run, now);
      else advance(state, run, now);
    } else if (run.mode === 'first') {
      problem(state, run, key, 'assisted');
      run.detail = result.detail || '';
    } else if (run.mode === 'assisted') {
      run.mode = 'rule';
    } else {
      stat.gap = true;
      stat.level = 0;
      if (map[run.id][0].includes(key) && !mastered.includes(run.id)) {
        run.block = key;
        run.mode = 'recover';
      } else run.mode = 'optional';
    }
    return {ok, independent};
  }
  return {map, ids, basics, rule, title, days, day, fresh, signature, select, start, submit, retry, advance, gap};
};
