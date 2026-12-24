(()=>{
'use strict';
const E=createProblems(window.MKPlan,window.MKCards),$=s=>document.querySelector(s),paper=$('#paper'),dialog=$('#dialog');
const unit=new URLSearchParams(location.search).get('unit');
if(!E.allowed.includes(unit)){location.replace('../#home');return}
const info=id=>MKPlan.items.find(t=>t.id===id);
const diagnostic=unit==='start',mix=unit.startsWith('mix'),w=diagnostic?0:mix?Number(unit[3]):info(unit).w;
const menu=w=>w===0?'#preparation':w===1?'#fractions':'#week/'+w;
const urls=['rules-2510','rules-39','primes','factors','gcd','lcm'];
const lesson=x=>x.w===0?'#preparation/'+urls[x.n-1]+'/lesson':x.w===1?'#fractions/lesson/'+x.n:'#unit/'+x.id;
const back=diagnostic?'#home':mix?menu(w):lesson(info(unit));
const title=diagnostic?'Входная диагностика':mix?w===5?'Итоговый микс курса':'Микс раздела':info(unit).title;
$('h1').textContent=title;document.title=title+' · МатКарта';$('.eyebrow').textContent=diagnostic||unit==='mix5'?'Обыкновенные дроби за 5 недель':MKPlan.weeks[w];
$('.course').href='../'+back;$('.course').textContent=diagnostic?'К курсу':mix?'К разделу':'К уроку';
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>typeof v==='string'?v.normalize('NFC').trim().replace(/\s+/g,' ').slice(0,40):'';
const cache=new Map(),profileKey='matkarta.fractions.equal.v1.name';
function read(key){try{return cache.has(key)?cache.get(key):JSON.parse(localStorage.getItem(key))}catch{$('#storage').hidden=false;return null}}
function write(key,value){cache.set(key,value);try{localStorage.setItem(key,JSON.stringify(value))}catch{$('#storage').hidden=false}}
let student,record,s,key;
const answer=()=>s.items[s.i];
const warm=window.MKWarmStorage?.exercise;
const save=()=>{if(warm)return warm.save(s);record.run=s;write(key,record)};
const frac=(a,b)=>`<span class="fraction" role="img" aria-label="Дробь ${a} на ${b}"><span>${a}</span><span>${b}</span></span>`;
const math=str=>escape(str).replace(/([0-9?]+)\/([0-9?]+)/g,(_,p,q)=>frac(p,q));
function openProfile(){
 if(warm){s=warm.start(()=>E.tasks(unit),t=>E.newRun(unit,[t]));render();return}
 student=clean(read(profileKey)??read('matkarta.prepare.v1.name'));
 $('#profile').innerHTML=`<span>${escape(student||'Гость')}</span>⌄`;
 $('#profile').setAttribute('aria-label','Сменить имя. Сейчас '+(student||'Гость'));
 key='matkarta.course.v1.'+JSON.stringify([student.toLocaleLowerCase('ru'),unit]);
 record=read(key)||{};const r=record.run;
 s=r&&r.unit===unit&&Array.isArray(r.items)&&r.items.length&&Array.isArray(r.fields)&&r.i>=0&&r.i<=r.items.length?r:E.newRun(unit);
 save();render()
}
function start(repeat){
 if(repeat&&!s.review)record.main=s;
 if(!repeat)delete record.main;
 s=E.newRun(unit,repeat);save();render(true)
}
function popup(head,content){
 dialog.innerHTML=`<button type="button" class="close" aria-label="Закрыть">×</button><h2 id="modalHeading">${head}</h2>${content}`;
 $('.close').onclick=()=>dialog.close();dialog.showModal()
}
$('#profile').onclick=()=>{
 popup('Как тебя зовут?','<p>Прогресс сохраняется для каждого имени в этом браузере.</p><form><input type="text" aria-label="Имя ученика" maxlength="40" required autocomplete="off"><button type="submit" class="primary">Сохранить</button><button type="button" class="plain" id="guest">Заниматься как гость</button></form>');
 const field=$('dialog input');field.value=student;field.select();
 function change(v){write(profileKey,v);if(v)window.MatKartaProgress?.begin(v);dialog.close();openProfile()}
 $('dialog form').onsubmit=e=>{e.preventDefault();if(clean(field.value))change(clean(field.value))};
 $('#guest').onclick=()=>change('')
};
$('#reset').innerHTML='↻ <span>Начать заново</span>';
$('#reset').onclick=()=>{
 popup('Начать заново?','<p>Текущая серия прервётся. Ты получишь новые задания.</p><button class="primary" id="fresh">Начать заново</button><button class="plain" id="stay">Продолжить эту серию</button>');
 $('#fresh').onclick=()=>{dialog.close();start()};$('#stay').onclick=()=>dialog.close()
};
function diagram(t){
 if(t.scheme)return `<p class="story">${math(t.desc)}</p><div class="scheme">${t.scheme.map(x=>`<span>${math(x)}</span>`).join('')}</div>`;
 if(t.axis){
  const [d,n]=t.axis;
  return `<svg class="number-line" viewBox="0 0 510 97" role="img" aria-label="Между нулём и единицей ${d} промежутков. До точки — ${n}."><g stroke="#49318c" stroke-width="3.5" stroke-linecap="round"><path d="M8 37H502l-11-8m11 8-11 8"/>${Array.from({length:d+1},(_,i)=>`<path d="M${24+448*i/d} 25V49"/>`).join('')}<circle cx="${24+448*n/d}" cy="37" r="11" fill="#ffcf42"/></g><g font-size="27" text-anchor="middle" fill="#49318c"><text x="24" y="84">0</text><text x="472" y="84">1</text></g></svg>`
 }
 if(!t.bars)return '';
 const [d,n]=t.bars;
 return `<div class="bars">${Array.from({length:Math.ceil(n/d)},(_,i)=>`<div class="strip" role="img" aria-label="Выделено ${Math.min(d,n-i*d)} из ${d}">${Array.from({length:d},(_,j)=>`<i class="piece ${i*d+j<n?'lit':''}"></i>`).join('')}</div>`).join('')}</div>`
}
const guide={choice:'Выбери один ответ.',int:'Впиши число.',fraction:'Запиши ответ дробью. Целое можно записать со знаменателем 1.',fixed:'Сохрани знаменатель исходного числа.',reduced:'Запиши несократимую дробь.',mixed:'Запиши ответ смешанным числом.',pair:'Заполни обе дроби в том же порядке.'};
function fields(t,mark){
 function part(n,label){
  return mark?`<span class="digit fixed">${Number(s.fields[n])}</span>`:`<input type="text" inputmode="numeric" autocomplete="off" class="digit" maxlength="5" data-i="${n}" aria-label="${label}" value="${escape(s.fields[n]||'')}" placeholder="?">`
 }
 const stack=(i,p='')=>`<span class="stack">${part(i,p+'Числитель')}<span class="rule"></span>${part(i+1,p+'Знаменатель')}</span>`;
 const a=t.form==='mixed'?part(0,'Целая часть')+stack(1):t.form==='int'?part(0,'Ответ'):t.form==='pair'?stack(0,'Первая дробь. ')+' и '+stack(2,'Вторая дробь. '):stack(0);
 return `<div class="answer">${a}${t.unit?' '+t.unit:''}</div>`
}
function render(focus=false){
 const t=answer(),mark=s.marks[s.i],N=s.items.length;$('#reset').hidden=!t;
 if(!t){summary();return}
 const done=!!mark,shown=mark==='shown',feedback=done?t.why:s.message||t.hint;
 const choice=t.options?`<div class="options run-options" style="--count:${t.options.length}">${t.options.map((x,j)=>`<button class="option ${x.length>7?'long':''} ${s.fields[0]===String(j)?'on':''}" type="button" data-choice="${j}" aria-pressed="${s.fields[0]===String(j)}" ${done?'disabled':''}>${math(x)}</button>`).join('')}</div>`:'';
 let expr=t.expr?`<div class="problem">${math(t.expr)}</div>`:'';
 const work=diagram(t)+expr+(t.options?'':fields(t,mark));
 paper.innerHTML=`<div class="numbers"><span>${s.review?'Повторение':'Задание'} <b>${s.i+1} из ${N}</b></span><span class="right">${diagnostic?'Выполнено':'Верно сразу'} <b>${diagnostic?s.marks.length:E.score(s)}</b></span></div>
 <div class="track" aria-hidden="true">${s.items.map((_,j)=>`<span class="${s.marks[j]||(j===s.i?'now':'')}"></span>`).join('')}</div>
 <section class="task"><h2 tabindex="-1" id="question">${escape(t.q)}</h2><p class="instruction">${guide[t.form]}</p>
 <div id="work">${work?`<div class="stage workshop">${work}</div>`:''}${choice}</div></section>
 <div role="status" id="feedback">${done||s.help?`<div class="feedback ${done&&!shown?'good':'tip'}"><div><strong>${done?(shown?'Разберём ответ':s.help?'Теперь верно!':'Верно!'):s.attempt?'Попробуй ещё раз':'Подсказка'}</strong> ${math(feedback)}</div></div>`:''}</div>
 <p class="warn" hidden role="alert"></p>
 <div class="actions">${!diagnostic&&!done&&!s.help?'<button type="button" id="hint">Подсказка</button>':'<span></span>'}<button type="button" id="check" class="primary">${done?(s.i+1===N?'Итоги':'Дальше'):'Проверить'}</button></div>`;
 $('#goal').textContent=diagnostic?'Два задания на каждый навык. Одна попытка без подсказок.':s.review?'Повторение не меняет результат основной серии.':'Для зачёта реши все 15 заданий с первой попытки без подсказок.';
 if(focus){window.scrollTo(0,0);$('#question').focus({preventScroll:true})}
}
function summary(){
 const n=s.items.length,total=E.score(s),ok=total===n;
 const rows=MKPlan.items.map(x=>{
  const numbers=s.items.map((t,i)=>t.id===x.id?s.marks[i]:null).filter(Boolean);
  if(!numbers.length)return '';
  const count=numbers.filter(m=>m==='first').length;
  return `<li><a href="../${lesson(x)}"><span class="rank">${x.n}</span><span>${unit==='mix5'?'Неделя '+x.w+' · ':''}${x.title}</span><b class="${count===numbers.length?'pass':'again'}">${count} из ${numbers.length}</b>→</a></li>`
 }).join('');
 const text=diagnostic?ok?'Можно сразу перейти к первой неделе.':'Начни с подготовки. Ниже видно, какие темы стоит повторить.':s.review?'Первоначальный результат сохранён.':ok?'Все задания решены самостоятельно.':'Для зачёта реши 15 заданий с первой попытки без подсказок.';
 const target=diagnostic?ok?'#fractions':'#preparation':back;
 $('#goal').textContent='';
 paper.innerHTML=`<section class="summary"><div class="summary-head">${escape(student||'Гость')}</div>
 <h2 tabindex="-1" id="question">${diagnostic?'Результат диагностики':s.review?'Повторение завершено':ok?'Зачёт получен!':'Серия завершена'}</h2>
 <div class="score">${total}<small> из ${n}</small></div><strong>Верно с первой попытки без подсказок</strong><p>${text}</p>
 ${mix||diagnostic?`<div class="breakdown"><h3>Результаты по темам</h3><p>Нажми на тему, чтобы открыть урок.</p><ol>${rows}</ol></div>`:''}
 <div class="summary-btns">${!ok&&!diagnostic?'<button class="primary" id="repeat">Повторить трудные</button>':''}<button id="new" class="plain">Новая серия</button></div>
 ${s.review&&record.main?'<button id="mainRun">Итоги основной серии</button>':''}
 <a class="summary-back" href="../${target}">${diagnostic?ok?'Начать первую неделю':'К подготовке':mix?'К разделу':'К уроку'}</a></section>`;
 window.scrollTo(0,0);$('#question').focus({preventScroll:true})
}
function check(){
 if(!answer())return;
 if(s.marks[s.i]){E.advance(s);save();render(true);return}
 const message=E.check(s);
 if(message){
  const el=$('.warn');el.hidden=false;el.textContent=message;
  const empty=[...paper.querySelectorAll('input')].find(x=>!x.value);empty?.focus();return
 }
 if(!s.review&&s.marks.length===s.items.length){
  record.last={score:E.score(s)};
  if(record.last.score===s.items.length){
   record.mastered=true;
   if(student&&!diagnostic)window.MatKartaProgress?.complete(student,'course.'+unit)
  }
 }
 save();render();if(s.marks[s.i])$('#check').focus({preventScroll:true});
 $('#check').scrollIntoView({block:'nearest'})
}
paper.addEventListener('input',e=>{
 const el=e.target;if(el.dataset.i===undefined||s.marks[s.i])return;
 el.value=el.value.replace(/\D/g,'').slice(0,5);
 while(s.fields.length<answer().answer.length)s.fields.push('');
 s.fields[+el.dataset.i]=el.value;$('.warn').hidden=true;save()
});
paper.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('input')){
  e.preventDefault();const next=paper.querySelector('[data-i="'+(+e.target.dataset.i+1)+'"]');
  if(next)next.focus();else check()
 }
});
paper.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='check')return check();
 if(b.id==='new')return start();
 if(b.id==='mainRun'){s=record.main;save();render(true);return}
 if(b.id==='repeat')return start(s.items.filter((_,i)=>s.marks[i]!=='first'));
 if(b.id==='hint'){s.help=true;save();render();$('#check').scrollIntoView({block:'nearest'});return}
 if(b.dataset.choice!==undefined){
  s.fields=[b.dataset.choice];save();$('.warn').hidden=true;
  for(const x of paper.querySelectorAll('[data-choice]')){x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('on',x===b)}
 }
});
openProfile();
window.addEventListener('pageshow',e=>{if(e.persisted&&$('#storage').hidden){cache.clear();openProfile()}})
})();
