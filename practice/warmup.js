(() => {
  'use strict';
  const store = window.MKWarmStorage;
  const engine = createWarmup(MKPlan, MKCards);
  const content = document.getElementById('warmContent');
  const badge = id => engine.day(store.load(store.learner()).runs[id]?.completed) === engine.day(Date.now()) ? '<div class="wu-badge"><span aria-hidden="true">✓</span> Разминка пройдена сегодня</div>' : '';
  const lesson = id => MKPlan.items.find(l => l.id === id);
  const ready = id => store.ready(store.load(store.learner()), id);
  let frameSkill, frameOwner, observer;
  function leave() {
    observer?.disconnect();
    frameSkill = frameOwner = null;
    content.replaceChildren();
    content.onclick = null;
  }

  function open(l, helpers) {
    const {route, training, esc} = helpers;
    const name = store.learner(), state = store.load(name);
    const snapshot = JSON.stringify(state);
    const {mastered, errors, seen} = store.evidence(state,name);
    // В старых данных подготовка и первая неделя хранят дату, остальные — только флаг.
    const dated = mastered.every(k=>!seen[k].startsWith('true|'));
    for (const k of mastered) {
      const before = state.seen?.[k]?.split('|')[0];
      const current = seen[k].split('|')[0];
      if (state.seen && before !== current) state.studied[k] = Date.now();
      else if (!state.studied[k] && dated && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(current)) {
        const [day,month,year] = current.split('.').map(Number);
        state.studied[k] = new Date(year,month-1,day).getTime();
      }
    }
    state.seen = seen;
    state.practiceErrors = errors;
    const run = engine.start(state, l.id, mastered, Date.now());
    if (!run) return route();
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
    // Отображение, ввод и проверка остаются в родном тренажёре. В режиме
    // разминки он получает собственную серию из одного задания и не пишет в зачёт.
    function exercise(key) {
      const url = training(lesson(key));
      const frame = document.createElement('iframe');
      frame.className = 'wu-exercise';
      frame.title = 'Задание · '+engine.title(key);
      const independent = ['independent','retest'].includes(run.mode);
      let submitted = false;
      frame.warmup = {
        start(series, create) {
          if (!run.native) {
            const task = engine.choose(series,run,state);
            const draft = create(task);
            if (run.hint) {
              (draft.a || draft).help = true;
              if (draft.column) draft.column.hint = true;
            }
            run.native = structuredClone(draft);
            save();
          }
          return structuredClone(run.native);
        },
        save(draft) {
          if (!frame.isConnected || submitted) return;
          if (stale()) return queueMicrotask(route);
          const input = draft.a || draft;
          const mark = draft.marks[0];
          if (!mark && !input.errors && !draft.attempt) {
            run.hint = !!input.help;
            run.native = structuredClone(draft);
            save();
            return;
          }
          submitted = true;
          const task = (draft.tasks || draft.items)[0];
          const response = draft.a || draft.column || draft.fields ||
            {rows:draft.sentRows || draft.rows,answer:draft.tried?.length?draft.tried:draft.ans};
          const result = engine.submit(state,run,mastered,Date.now(),task,
            structuredClone(response),mark==='first'||mark==='help');
          save();
          // Сначала тренажёр завершает собственную обработку нажатия.
          queueMicrotask(()=>{
            if (frame.isConnected) render(result.ok ? result.independent?'Верно!':'Теперь получилось!' : '',true);
          });
        }
      };
      frame.onload = () => {
        if (!frame.isConnected) return;
        const doc = frame.contentDocument;
        const root = doc.getElementById('mk-prep')?.shadowRoot;
        const style = doc.createElement('style');
        style.textContent = root ? `
          .task-head,.lesson-bar,.progress-label,.timeline,.foot { display:none!important }
          .page,.lesson { margin:0!important;padding:0!important;width:100%!important;min-height:0!important }
          .surface { margin:0!important;box-shadow:none!important;border:none!important }
        ` : `
          header.top,.title-row,#goal,#storage,.numbers,.track {display:none!important}
          body,html {background:white!important;min-height:0!important;overflow:hidden}
          main {margin:0 auto!important;width:100%!important;padding:0!important}
          #paper {margin:0!important;border:none!important;box-shadow:none!important}
          .task {padding-top:0!important}
        `;
        if (independent) style.textContent += '#hint,[data-do="hint"] { display:none!important }';
        (root || doc.head).append(style);
        const area = root?.querySelector('.surface') || doc.getElementById('paper');
        if (!area) return;
        const resize = () => {
          if (frame.isConnected) frame.style.height = Math.ceil(area.getBoundingClientRect().bottom + frame.contentWindow.scrollY + 4)+'px';
        };
        observer = new ResizeObserver(resize);
        observer.observe(area);
        resize();
      };
      frame.src = url.startsWith('#')?'./practice/warmup-prep.html'+url:url;
      $('.wu-host').append(frame);
    }
    function coach(key) {
      const optional = run.mode === 'optional', rule = run.mode === 'rule';
      const [text, example] = engine.rule(key);

      return `<h2 tabindex="-1">${rule?'Вспомним правило':optional?'К этому ещё вернёмся':'Сначала немного потренируемся'}</h2>
        ${rule?'':`<p class="wu-story">${optional?'Можно продолжить урок. Этот навык повторим ещё раз.':'Для этого урока нужен навык «'+esc(engine.title(key))+'». Разбери пример, затем реши один без подсказки.'}</p>`}
        <aside class="wu-rule"><b>${esc(engine.title(key))}</b><p>${math(text)}</p><strong>${example.split(/ {3,}/).map(line=>'<span class="wu-step">'+math(line)+'</span>').join(' ')}</strong></aside>
        <div class="wu-actions">
        ${!rule?button('practice','Открыть тренажёр',optional?'':'wu-primary'):''}
        ${button(optional?'next':'retry',optional?'Продолжить':'Решить без подсказки',optional||rule?'wu-primary':'')}</div>`;
    }
    function render(feedback='', focus=false) {
      observer?.disconnect();
      if (run.mode === 'done') return finish();
      const coaching = ['rule','recover','optional'].includes(run.mode);
      const key = run.block || run.list[run.index];
      const position = Math.min(3,run.index+1);
      const caption = run.block?'Восстановление навыка':run.mode==='first'?'Задание '+position+' из 3':'Задание '+position+' из 3 · Повторение';
      content.innerHTML = `
        <div class="wu-title"><div><p>${esc(l.title)}</p><h1>Разминка</h1></div>
        <div class="wu-progress"><b>${caption}</b><div aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<run.index?'past':i===run.index?'now':''}"></i>`).join('')}</div></div></div>
        <article class="wu-paper">
          <div role="status" class="wu-good">${esc(feedback)}</div>
          ${coaching ? coach(key) : `<div class="wu-host"><p class="wu-topic">${esc(engine.title(key))}</p>
          ${run.mode==='assisted'?'<p class="wu-solo">Попробуй ещё раз с подсказкой</p>':
            run.mode!=='first'?'<p class="wu-solo">Теперь реши самостоятельно</p>':''}</div>`}
        </article>
        <p class="wu-storage">${storage==='memory'?'Браузер не сохраняет ответы. Они доступны до закрытия страницы.':
          !name?'Гость · Разминка сохранится в этой вкладке. Для личной истории укажи имя.':
          storage!=='localStorage'?'Мало места. Новые ответы останутся только в этой вкладке.':''}</p>`;
      if (!coaching) exercise(key);
      if (focus) {
        $('h2')?.focus({preventScroll:true});
        if ($('.wu-title').getBoundingClientRect().top<0) $('.wu-title').scrollIntoView();
      }
    }
    function practice() {
      const skill = run.block || run.list[run.index];
      const source = lesson(skill);
      const url = training(source);
      frameOwner = name;
      frameSkill = skill;
      content.innerHTML = `<div class="wu-return"><strong>${esc(engine.title(skill))}</strong>
        ${button('return',run.block?'К самостоятельной проверке':'К разминке','wu-primary')}</div>
        <iframe title="Тренажёр для повторения" src="${url.startsWith('#')?'./'+url:url}"></iframe>`;
      $('.wu-return').scrollIntoView({block:'start'});
    }
    content.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (stale()) return route();
      switch (b.dataset.wu) {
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
    // Другая вкладка может обновить тот же профиль. Не пишем обратно её же снимок.
    if (JSON.stringify(state) !== snapshot) save();
    else storage = store.storageFor(name, state);
    render();
  }

  window.MKWarmup = {open, leave, ready, badge,
    practising:(id,name) => frameSkill === id && frameOwner === name,
    inPractice:() => !!frameSkill};
})();
