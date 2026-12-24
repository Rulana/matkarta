(() => {
  'use strict';
  const store = window.MKWarmStorage;
  const engine = createWarmup(MKPlan, MKCards, createProblems(MKPlan, MKCards));
  const content = document.getElementById('warmContent');
  const badge = '<div class="wu-badge"><span aria-hidden="true">✓</span> Разминка пройдена сегодня</div>';
  const lesson = id => MKPlan.items.find(l => l.id === id);
  const ready = id => store.ready(store.load(store.learner()), id);
  let frameSkill, frameOwner;
  function leave() {
    frameSkill = frameOwner = null;
    content.replaceChildren();
    content.onclick = content.oninput = content.onkeydown = content.onsubmit = null;
  }

  // Достаточное свидетельство знакомства с темой — зачёт, законченная серия
  // или оба самостоятельных ответа входной диагностики. Открытия страницы мало.
  function evidence(state, name, {read, prepIds, firstPrefixes}) {
    const known = [], mastered = [];
    const key = x => JSON.stringify([name, x]);
    const diagnostic = read('matkarta.course.v1.'+key('start')) || {};
    const previous = state.seen;
    state.seen ||= {};
    state.practiceErrors = {};
    function observe(id, fingerprint) {
      if (previous && state.seen[id] !== fingerprint && fingerprint) state.studied[id] = Date.now();
      state.seen[id] = fingerprint;
      // Не присваиваем новому гостю историю старого гостя этого браузера.
      return !!name || !!state.studied[id];
    }
    const test = diagnostic.run;
    const passed = diagnostic.last?.score === 12;
    const checked = observe('start', passed ? 'all' : test?.marks?.join(',') || '');
    for (const l of MKPlan.items) {
      const storageKey = l.w === 0 ? 'matkarta.prepare.v1.'+key(prepIds[l.n-1])
        : l.w === 1 ? 'matkarta.fractions.'+firstPrefixes[l.n-1]+'.v1.'+JSON.stringify([name])
        : 'matkarta.course.v1.'+key(l.id);
      const data = read(storageKey) || {};
      const {last, mastered:done} = data;
      const score = last?.score ?? last?.first;
      const finished = done || Number.isInteger(score);
      const relevant = observe(l.id, finished ? [done, last?.day, score].join('|') : '');
      const tested = l.w === 0 && checked && (passed ||
        test?.items?.filter((x,i) => x.id === l.id && test.marks?.[i] === 'first').length === 2);
      if ((finished && relevant) || tested) {
        known.push(l.id);
        if (relevant && score < 15) state.practiceErrors[l.id] = 15-score;
        if (done && relevant) mastered.push(l.id);
        state.studied[l.id] ??= 0;
      }
    }
    return {known, mastered};
  }

  function drawing(t) {
    if (t.dots) return '<div class="wu-dots">'+ '<i></i>'.repeat(t.dots) + '</div>';
    if (t.axis) {
      const [d,n] = t.axis;
      return `<svg class="wu-axis" viewBox="0 0 360 70" role="img" aria-label="От нуля до единицы ${d} шагов. До точки ${n}.">
        <path stroke="currentColor" stroke-width="2.5" fill="none" d="M5 24H350l-7-6m7 6-7 6 ${Array.from({length:d+1},(_,i)=>'M'+(20+300*i/d)+' 15v18').join(' ')}"/>
        <circle cx="${20+300*n/d}" cy="24" r="8" fill="#ffd354" stroke="currentColor" stroke-width="2"/>
        <g fill="currentColor" font-size="21" text-anchor="middle"><text x="20" y="58">0</text><text x="320" y="58">1</text></g></svg>`;
    }
    if (!t.bars) return '';
    const [d,n] = t.bars;
    return Array.from({length:Math.ceil(n/d)}, (_,i) =>
      `<div class="wu-strip" role="img" aria-label="Выделено ${Math.min(n-i*d,d)} из ${d} равных частей">`+
      Array.from({length:d}, (_,j) => `<i class="${i*d+j<n?'lit':''}"></i>`).join('')+'</div>').join('');
  }

  function open(l, helpers) {
    const {route, training, esc} = helpers;
    const name = store.learner(), state = store.load(name);
    const snapshot = JSON.stringify(state);
    const {known, mastered} = evidence(state, name, helpers);
    const run = engine.start(state, l.id, known, mastered, Date.now());
    const $ = sel => content.querySelector(sel);
    const math = text => esc(text).replace(/([0-9?]+|\([0-9 ×]+\))\/([0-9?]+|\([0-9 ×]+\))/g,
      '<span class="wu-frac"><span>$1</span><span>$2</span></span>');
    const button = (cmd, label, cls='') => `<button type="button" class="${cls}" data-wu="${cmd}">${label}</button>`;
    let storage;
    const stale = () => name !== store.learner() || store.load(name).rev !== state.rev;
    function save() {
      state.locked = engine.ids.filter(k => engine.gap(state,k,mastered));
      storage = store.save(name, state);
    }
    function finish() {
      document.getElementById('mk-prep').refresh();
      route();
    }
    function fields(t) {
      if (t.options) return '<div class="wu-options">'+t.options.map((o,i) =>
        `<button type="button" data-option="${i}" aria-pressed="${run.fields[0]===String(i)}">${math(o)}</button>`).join('')+'</div>';
      const digit = (i,label) => `<input type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="?" aria-label="${label}" data-digit="${i}" value="${esc(run.fields[i]||'')}">`;
      const frac = (i, label='') => `<span class="wu-frac">${digit(i,label+'Числитель')}${digit(i+1,label+'Знаменатель')}</span>`;
      return '<div class="wu-answer">'+(t.form==='int' ? digit(0,'Ответ') : t.form==='mixed' ? digit(0,'Целая часть')+frac(1)
        : t.form==='pair' ? frac(0,'Первая дробь. ')+' и '+frac(2,'Вторая дробь. ') : frac(0)) + (t.unit?' '+esc(t.unit):'')+'</div>';
    }
    function question(t) {
      const independent = ['independent','retest'].includes(run.mode);
      const guide = {mixed:'Запиши смешанное число.', fixed:t.id==='3.11'?'Сохрани знаменатель.':t.guide,
        fraction:'Запиши дробь. Для целого можно взять знаменатель 1.', pair:'Сохрани порядок дробей.'};
      return `<form novalidate>
        ${run.hint?`<aside class="wu-note"><b>${run.mode==='assisted'?'Попробуй с другими числами':'Подсказка'}</b> ${math(run.detail || t.hint)}</aside>`:''}
        ${independent?'<p class="wu-solo">Теперь реши самостоятельно</p>':''}
        <h2 tabindex="-1">${math(t.q)}</h2>
        ${t.desc?`<p class="wu-story">${math(t.desc)}</p>`:''}
        ${guide[t.form]?`<p class="wu-guide">${guide[t.form]}</p>`:''}
        <div class="wu-stage">${drawing(t)}${t.expr?`<div class="wu-expr">${math(t.expr)}</div>`:''}${fields(t)}</div>
        <p class="wu-warn" role="alert"></p>
        <div class="wu-actions">${!independent&&!run.hint?button('hint','Подсказка','wu-plain'):''}
        <button type="submit" class="wu-primary">Проверить <span aria-hidden="true">→</span></button></div>
      </form>`;
    }
    function worked(t) {
      const result = t.options ? t.options[t.answer[0]] : t.answer.join(' ');
      if (!t.expr || t.answer.length > 1 || t.form === 'choice') return '';
      return '<div class="wu-worked">'+math(t.expr)+' = '+math(result)+'</div>';
    }
    function coach(key) {
      const optional = run.mode === 'optional', rule = run.mode === 'rule';
      const [text, example] = engine.rule(key);
      const trainer = lesson(key) || ['mul','div'].includes(key);
      return `<h2 tabindex="-1">${rule?'Вспомним правило':optional?'К этому ещё вернёмся':'Сначала немного потренируемся'}</h2>
        ${rule?'':`<p class="wu-story">${optional?'Можно продолжить урок. Этот навык повторим ещё раз.':'Для этого урока нужен навык «'+esc(engine.title(key))+'». Разбери пример, затем реши один без подсказки.'}</p>`}
        <aside class="wu-rule"><b>${esc(engine.title(key))}</b><p>${math(text)}</p><strong>${example.split(/ {3,}/).map(line=>'<span class="wu-step">'+math(line)+'</span>').join(' ')}</strong></aside>
        ${!rule && !trainer && run.task?.id===key?worked(run.task):''}
        <div class="wu-actions">
        ${!rule&&trainer?button('practice','Открыть тренажёр',optional?'':'wu-primary'):''}
        ${button(optional?'next':'retry',optional?'Продолжить':'Решить без подсказки',optional||rule||!trainer?'wu-primary':'')}</div>`;
    }
    function render(feedback='', focus=false) {
      if (run.mode === 'done') return finish();
      const key = run.block || run.list[run.index];
      const position = Math.min(3,run.index+1);
      const caption = run.block?'Восстановление навыка':run.mode==='first'?'Задание '+position+' из 3':'Задание '+position+' из 3 · Повторение';
      content.innerHTML = `
        <div class="wu-title"><div><p>${esc(l.title)}</p><h1>Разминка</h1></div>
        <div class="wu-progress"><b>${caption}</b><div aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<run.index?'past':i===run.index?'now':''}"></i>`).join('')}</div></div></div>
        <article class="wu-paper">
          <div role="status" class="wu-good">${esc(feedback)}</div>
          ${['rule','recover','optional'].includes(run.mode)?coach(key):question(run.task)}
        </article>
        <p class="wu-storage">${storage==='memory'?'Браузер не сохраняет ответы. Они доступны до закрытия страницы.':
          !name?'Гость · Разминка сохранится в этой вкладке. Для личной истории укажи имя.':
          storage!=='localStorage'?'Мало места. Новые ответы останутся только в этой вкладке.':''}</p>`;
      if (focus) {
        $('h2').focus({preventScroll:true});
        $('.wu-paper').scrollIntoView({block:'nearest'});
      }
    }
    function practice() {
      const skill = run.block || run.list[run.index];
      const source = lesson(skill);
      const url = source ? training(source) : '#lesson/'+(skill==='mul'?1:6)+'/trainer';
      frameOwner = name;
      frameSkill = skill;
      content.innerHTML = `<div class="wu-return"><strong>${esc(engine.title(skill))}</strong>
        ${button('return',run.block?'К самостоятельной проверке':'К разминке','wu-primary')}</div>
        <iframe title="Тренажёр для повторения" src="${url.startsWith('#')?'./'+url:url}"></iframe>`;
      $('.wu-return').scrollIntoView({block:'start'});
    }
    function warn(message='') { $('.wu-warn').textContent = message; }
    content.oninput = e => {
      if (!e.target.matches('[data-digit]')) return;
      if (stale()) return route();
      e.target.value = e.target.value.replace(/\D/g,'').slice(0,5);
      run.fields = [...content.querySelectorAll('input')].map(el=>el.value);
      warn(); save();
    };
    content.onkeydown = e => {
      if (e.key !== 'Enter' || !e.target.matches('input')) return;
      e.preventDefault();
      if (e.repeat) return;
      const next = $('[data-digit="'+(+e.target.dataset.digit+1)+'"]');
      if (next) next.focus(); else $('form').requestSubmit();
    };
    content.onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.type==='submit') return;
      if (stale()) return route();
      if (b.dataset.option !== undefined) {
        run.fields = [b.dataset.option];
        content.querySelectorAll('[data-option]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        warn(); save(); return;
      }
      switch (b.dataset.wu) {
        case 'hint': run.hint = true; break;
        case 'retry': engine.retry(state,run); break;
        case 'next': engine.advance(state,run,Date.now()); break;
        case 'practice': return practice();
        case 'return':
          frameSkill = frameOwner = null;
          if (run.block) engine.retry(state,run);
          break;
        default: return;
      }
      save(); render('',true);
    };
    content.onsubmit = e => {
      e.preventDefault();
      if (stale()) return route();
      const result = engine.submit(state,run,mastered,Date.now());
      if (result.warn) {
        warn(result.warn);
        [...content.querySelectorAll('input')].find(x=>!x.value)?.focus();
        return;
      }
      save();
      render(result.ok ? result.independent?'Верно!':'Теперь получилось!' : '',true);
    };
    // Другая вкладка может обновить тот же профиль. Не пишем обратно её же снимок.
    if (JSON.stringify(state) !== snapshot) save();
    else storage = store.storageFor(name, state);
    render();
  }

  window.MKWarmup = {open, leave, ready, badge,
    practising:(id,name) => frameSkill === id && frameOwner === name,
    inPractice:() => !!frameSkill};
})();
