'use strict';
/* Содержание и переходы разминки. Модуль не обращается к DOM и хранилищу. */
window.createWarmup = function createWarmup(plan, cards, days = [1, 3, 7, 14, 30]) {
  // Для каждой темы: необходимые навыки в порядке приоритета, затем полезное повторение.
  // В отличие от refs только первая группа может задержать вход в новый урок.
  const map = {
    '2.1': [[], []],
    '2.2': [[], ['2.1']],
    '2.3': [[], ['2.1', '2.2']],
    '2.4': [['2.3'], ['2.1', '2.2']],
    '2.5': [['2.4'], ['2.3', '2.1', '2.2']],
    '2.6': [['2.4'], ['2.5', '2.1', '2.2']],
    '3.1': [[], []],
    '3.2': [['3.1'], []],
    '3.4': [['3.2'], ['3.1']],
    '3.8': [['3.2'], ['3.1', '3.4']],
    '3.9': [['3.8', '3.2'], ['3.1', '3.4']],
    '3.10': [['3.9'], ['3.8']],
    '3.11': [['3.9'], ['3.10', '3.8']],
    '4.2': [['3.2'], ['3.4', '3.1']],
    '4.3': [['4.2'], ['3.2']],
    '4.4': [['4.2'], ['2.5', '2.1', '2.2']],
    '4.5': [['4.4'], ['2.5', '2.3']],
    '4.6': [['2.6', '3.2'], ['4.3', '2.4']],
    '4.7': [['4.3', '4.6'], ['4.2', '2.6']],
    '4.8': [['4.7'], ['4.6', '3.8']],
    '5.1': [['3.2'], ['4.4', '3.10']],
    '5.2': [['3.2'], ['5.1', '4.4']],
    '5.3': [['5.2', '3.9'], ['3.11', '3.10']],
    '5.5': [['4.7', '5.1', '5.2'], ['4.6', '4.4']],
    '5.6': [['5.5', '3.9', '3.10'], ['3.11', '4.7']],
    '5.9': [['5.3', '5.5', '3.9'], ['5.6', '3.11']],
    '6.3': [['3.2'], ['4.4', '3.11']],
    '6.4': [['4.4', '6.3'], ['4.5', '2.5']],
    '6.5': [['3.11', '6.3'], ['6.4', '3.10']],
    '6.6': [['3.2', '3.11'], ['6.3', '3.8']],
    '6.9': [['6.6', '6.3'], ['6.4', '4.4']],
    '6.10': [['6.9', '3.11'], ['6.5', '6.6']],
    '7.1': [['6.3'], ['3.1']],
    '7.2': [['6.9', '7.1'], ['6.6']],
    '7.3': [['3.2', '4.4'], ['4.5', '7.1']],
    '7.4': [['7.1', '7.2', '7.3'], ['6.9', '6.3']],
    '7.5': [['7.1', '7.4'], ['7.2', '7.3', '5.9']]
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
  const title = id => plan.items.find(l => l.id === id).title;
  const rule = id => prep[id] || cards[id].slice(1, 3);
  const day = ms => {
    const d = new Date(ms);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  };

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
    if (!earlier.length) return [];
    const selected = [];
    const best = (keys, weight = () => 0) => {
      const possible = keys.filter(k => earlier.includes(k) && !selected.includes(k));
      // До первой разминки берём слабый сигнал из отчёта тренажёра.
      const score = k => priority(state.skills[k], now) + weight(k)
        + (!state.skills[k] && state.practiceErrors?.[k] ? 3 : 0);
      return possible.sort((a, b) => score(b) - score(a)
        || (state.skills[a]?.last || 0) - (state.skills[b]?.last || 0))[0];
    };
    // Старые тренажёры не всегда записывали дату. При равенстве берём ближайший урок плана.
    const recent = earlier.slice().reverse().sort((a,b) => (state.studied[b] || 0) - (state.studied[a] || 0));
    selected.push(recent[0]);
    // Не повторяем предыдущую тему, если есть ещё одна подходящая опора.
    const support = best(required, k => -required.indexOf(k)*.25);
    const common = id==='5.5' && best(['4.7']);
    const repeatSupport = [...required,...extra].includes(recent[0]) && recent[0];
    selected.push(common || support || best(extra) || repeatSupport || best(earlier) || recent[0]);
    // При нескольких уроках подряд не отдаём третье место одной и той же уверенной теме.
    const recentChecks = Object.keys(state.skills).sort((a,b) => state.skills[b].last-state.skills[a].last).slice(0,3);
    selected.push(best(earlier, k => {
      const stat = state.skills[k];
      const rested = stat && !stat.review && stat.due > day(now);
      const penalty = rested ? (recentChecks.includes(k) ? 4 : 0) +
        Math.min(5, stat.history.filter(h => day(h.at)===day(now)).length) : 0;
      return (extra.includes(k) ? 2 : 0) - penalty;
    }) || recent[1] || recent[0]);
    return selected;
  }

  // Один шаг использует объект серии исходного тренажёра. Содержимое заданий
  // и правильные ответы определяет только сам тренажёр.
  function signature(t) {
    if (t.expr || t.desc) return JSON.stringify([t.expr, t.desc]);
    if (t.level !== undefined) return JSON.stringify([t.a,t.b]);
    return JSON.stringify(t);
  }
  function choose(series, run, state) {
    const key = run.block || run.list[run.index];
    const recent = state.skills[key]?.recent || [];
    const previous = run.similar;
    let fallback;
    for (let i=0; i<3; i++) {
      const tasks = series();
      const available = tasks.filter(t => !recent.includes(signature(t)));
      const pick = group => group[Math.floor(Math.random()*group.length)];
      if (!previous && available.length) return pick(available);
      if (previous) {
        const same = available.filter(t => t.kind === previous.kind && t.form === previous.form);
        // В некоторых вопросах числа входят прямо в текст.
        const pattern = t => t.q?.replace(/\d+/g, '#');
        const matching = same.filter(t => pattern(t) === pattern(previous));
        if (matching.length) return pick(matching);
        if (same.length) fallback = pick(same);
      }
      fallback ||= pick(available) || pick(tasks);
    }
    return fallback;
  }
  function problem(run, mode) {
    delete run.native;
    if (mode!=='assisted') delete run.similar;
    run.mode = mode;
    run.hint = mode === 'assisted';
  }
  function advance(state, run, now) {
    run.index++;
    if (run.index === run.list.length) {
      run.completed = now;
      run.mode = 'done';
      delete run.native;
      delete run.similar;
    } else problem(run, 'first');
  }
  function gap(state, id, mastered) {
    return !mastered.includes(id) && map[id][0].find(k => mastered.includes(k) && state.skills[k]?.gap);
  }
  function start(state, id, mastered, now) {
    let run = state.runs[id];
    const missing = gap(state, id, mastered);
    const expired = run?.completed && day(run.completed)!==day(now);
    if (!run || expired || !run.fromTrainer || !run.list.every(k=>mastered.includes(k))) {
      const list = select(id,mastered,state,now);
      if (!list.length) return null;
      // Оставляем историю и черновик старой версии, но не показываем её задания.
      if (run && !run.fromTrainer) (state.legacyRuns ||= {})[id] = run;
      const completed = !expired && run?.completed;
      run = state.runs[id] = {id, list, index:0, started:now, fromTrainer:true};
      if (completed) {
        run.completed = completed;
        run.index = list.length;
      }
      problem(run, completed?'done':'first');
    }
    // Пробел мог появиться или закрыться в другой разминке.
    if (run.block && (!state.skills[run.block]?.gap || !mastered.includes(run.block) || mastered.includes(id))) resume(state, run, now);
    if (missing && !run.block) {
      // Если навык стоит дальше в тройке, проверим его сейчас и только один раз.
      const pos = run.list.indexOf(missing,run.index);
      if (pos > run.index) [run.list[pos],run.list[run.index]] = [run.list[run.index],missing];
      run.block = missing;
      problem(run, 'recover');
    }
    return run;
  }
  function resume(state, run, now) {
    const skill = run.block;
    delete run.block;
    // Повторная проверка заменяет то же задание, но не другое.
    if (run.completed) run.mode = 'done';
    else if (run.list[run.index] === skill) advance(state, run, now);
    else problem(run, 'first');
  }
  function retry(state, run) {
    problem(run, run.block ? 'retest' : 'independent');
  }
  function submit(state, run, mastered, now, t, response, ok) {
    const key = run.block || run.list[run.index];
    const stat = state.skills[key] ||= {level:0, errors:0, helps:0, misses:0, history:[], recent:[]};
    const independent = !run.hint;
    stat.last = now;
    stat.recent = [...stat.recent.slice(-2), signature(t)];
    stat.history.push({at:now, lesson:run.id, mode:run.mode, ok, hint:run.hint,
      question:t.q || t.kind || key, problem:t.expr || t.desc || signature(t), response});
    delete run.native;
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
      run.similar = t;
      problem(run, 'assisted');
    } else if (run.mode === 'assisted') {
      problem(run, 'rule');
    } else {
      stat.gap = true;
      stat.level = 0;
      if (map[run.id][0].includes(key) && !mastered.includes(run.id)) {
        run.block = key;
        problem(run, 'recover');
      } else run.mode = 'optional';
    }
    return {ok, independent};
  }
  return {map, ids, rule, title, days, day, choose, signature, select, start, submit, retry, advance, gap};
};
