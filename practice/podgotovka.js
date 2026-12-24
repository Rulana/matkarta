(function () {
'use strict';
/*
Copyright 2018 The Manrope Project Authors (https://github.com/googlefonts/manrope)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
function createPracticeEngine(){
  'use strict';
  const skills = [
    {id:'rules-2510',title:'Признаки делимости на 2, 5, 10',label:'Делимость на 2, 5, 10',question:'На что делится это число?',mode:'rules',checks:[2,5,10]},
    {id:'rules-39',title:'Признаки делимости на 3, 9',label:'Делимость на 3, 9',question:'На что делится это число?',mode:'rules',checks:[3,9]},
    {id:'primes',title:'Простые и составные числа',label:'Простые и составные числа',question:'Какое это число?',mode:'kind'},
    {id:'factors',title:'Разложение на простые множители',label:'Простые множители',question:'Разложи число на простые множители',mode:'product'},
    {id:'gcd',title:'НОД',subtitle:'Наибольший общий делитель',label:'НОД',question:'Найди наибольший общий делитель',mode:'number'},
    {id:'lcm',title:'НОК',subtitle:'Наименьшее общее кратное',label:'НОК',question:'Найди наименьшее общее кратное',mode:'number'}
  ];
  const mix={id:'mix',title:'Микс заданий',label:'Микс заданий'};
  const byId=Object.fromEntries([...skills,mix].map(s=>[s.id,s]));
  const primes=[2,3,5,7,11,13];
  const kindLabels=['Ни простое, ни составное','Простое','Составное'];
  const seq=(lo,hi)=>Array.from({length:Math.max(0,hi-lo+1)},(_,i)=>lo+i);
  const sort=a=>a.slice().sort((x,y)=>x-y);
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  function shuffle(xs){
    const a=xs.slice();
    for(let i=a.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]];
    }
    return a;
  }
  const prod=xs=>xs.reduce((a,b)=>a*b,1);
  function factors(n){
    const f=[];
    for(let p=2;p*p<=n;p++){while(n%p===0){f.push(p);n/=p;}}
    if(n>1) f.push(n);
    return f;
  }
  function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
  const lcm=(a,b)=>a/gcd(a,b)*b;
  const kind=n=>n===1?0:factors(n).length===1?1:2;
  const key=t=>`${t.id}/${t.a}/${t.b||0}`;
  const sum=n=>[...String(n)].reduce((acc,d)=>acc+Number(d),0);
  // All solutions are calculated from the prompt, never accepted from storage.
  function solution(t){
    switch(t.id){
      case 'rules-2510':
      case 'rules-39':{
        const d=byId[t.id].checks.filter(n=>t.a%n===0);
        return d.length?d:[0];
      }
      case 'primes':return [kind(t.a)];
      case 'factors':return factors(t.a);
      case 'gcd':return [gcd(t.a,t.b)];
      case 'lcm':return [lcm(t.a,t.b)];
      default:throw new Error('Неизвестный тип задания');
    }
  }
  function correct(t,ans){
    const s=solution(t);
    return Array.isArray(ans)&&s.length===ans.length&&sort(ans).every((n,i)=>n===s[i]);
  }
  // Even positions are divisors, odd positions are the quotients written below.
  // Validate against the last left-hand number, without imposing a factor order.
  function columnStep(a,steps,n){
    const right=steps.length%2===0;
    const dividend=steps[steps.length-(right?1:2)]??a;
    const divisor=right?n:steps[steps.length-1];
    let reason='';
    if(dividend===1)reason='finished';
    else if(!Number.isInteger(n)||n<0||n>999)reason='format';
    else if(!right){if(n*divisor!==dividend)reason='quotient'}
    else if(n===0)reason='zero';
    else if(n===1)reason='unit';
    else if(kind(n)!==1)reason='composite';
    else if(dividend%n!==0)reason='remainder';
    return {right,dividend,divisor,reason,ok:!reason};
  }
  function validColumn(a,steps){
    return Array.isArray(steps)&&steps.length<=12&&
      steps.every((n,i)=>columnStep(a,steps.slice(0,i),n).ok);
  }
  // For a worked example only. Keep the child's own choices and their order.
  function completeColumn(a,steps){
    const out=steps.slice();
    while(out.at(-1)!==1){
      const {right,dividend,divisor}=columnStep(a,out);
      out.push(right?factors(dividend)[0]:dividend/divisor);
    }
    return out;
  }
  function readProduct(raw){
    // Parse products only. Keep the two rows independent and never evaluate arbitrary text.
    if(typeof raw!=='string'||!raw.trim())return {status:'empty'};
    if(raw.length>48)return {status:'format'};
    const text=raw.trim()
      .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]+/gu,s=>'^'+Array.from(s,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
      .replace(/\s*[·⋅×✕*xхXХ.]\s*/gu,'·')
      .replace(/\s*\^\s*/gu,'^').replace(/\s+/gu,'·');
    const parts=text.split('·'),values=[];
    for(const entry of parts){
      const token=/^(\d{1,4})(?:\^([1-9]))?$/.exec(entry);
      if(!token)return {status:'format'};
      const value=Number(token[1]), power=Number(token[2]||1);
      for(let i=0;i<power;i++)values.push(value);
    }
    return {status:'parsed',values};
  }
  function inspectProduct(n,raw){
    const row=readProduct(raw);
    if(row.status!=='parsed')return row;
    let left=n;
    for(const x of row.values){
      if(x<2)return {status:'unit',x};
      if(kind(x)!==1)return {status:'composite',x};
      if(left%x!==0)return {status:'excess',x};
      left/=x;
    }
    return {status:left===1?'ok':'missing',values:row.values};
  }
  function checkWork(t,rows,ans){
    if(!['gcd','lcm'].includes(t.id))return {complete:!!ans.length,ok:correct(t,ans)};
    const results=[t.a,t.b].map((n,i)=>inspectProduct(n,rows?.[i]));
    const incomplete=results.findIndex(row=>row.status==='empty'||row.status==='format');
    if(incomplete!==-1)return {complete:false,index:incomplete,reason:results[incomplete].status,ok:false};
    if(!ans.length)return {complete:false,index:2,reason:'answer',ok:false};
    const bad=results.findIndex(row=>row.status!=='ok');
    if(bad!==-1)return {complete:true,index:bad,reason:results[bad].status,x:results[bad].x,ok:false};
    const ok=correct(t,ans);
    return {complete:true,index:ok?-1:2,reason:ok?'ok':'result',ok};
  }
  function choices(t){
    const skill=byId[t.id];
    if(skill.mode==='rules')return [...skill.checks,0];
    return t.id==='primes'?[1,2,0]:t.id==='factors'?[...primes]:[];
  }
  const pools=new Map();
  function candidates(id,lev){
    const k=id+'-'+lev;if(pools.has(k))return pools.get(k);
    let list=[];
    function single(lo,hi,ok=()=>true){
      list=seq(lo,hi).filter(ok).map(a=>({a}));
    }
    if(byId[id].mode==='rules'){
      single([12,101,1001][lev],[99,999,9999][lev]);
    }else if(id==='primes'){
      single([1,20,50][lev],[19,49,99][lev]);
    }else if(id==='factors'){
      single([4,21,51][lev],[20,50,180][lev],n=>{
        const f=factors(n);return f.length>= (lev===2?3:2)&&f.length<= [3,4,6][lev]&&f.every(p=>primes.includes(p));
      });
    }else{
      const isD=id==='gcd', high=(isD?[16,34,72]:[10,16,30])[lev];
      const low=(isD?[5,12,18]:[3,5,7])[lev];
      for(let a=2;a<high;a++)for(let b=Math.max(a+1,low);b<=high;b++){
        const d=gcd(a,b), m=lcm(a,b);
        if(isD){
          if(d===1&&lev===0)continue;
          if(lev===2&&d!==1&&d<4)continue;
        }else if(m> [24,60,180][lev])continue;
        if(!isD&&lev===2&&m<18)continue;
        list.push({a,b});
      }
    }
    pools.set(k,list);return list;
  }
  function makeTask(id,level,used,index,avoid){
    const matches=candidates(id,level).filter(t=>!used.has(key({id,...t})));
    const filters=[];
    if(id==='primes'){
      if(level===0&&index===4)filters.push(t=>t.a===1);
      else if(level===0&&index===1)filters.push(t=>t.a===2);
      else if(level===2&&index===4)filters.push(t=>[77,91].includes(t.a));
      else filters.push(t=>kind(t.a)===(index%2===0?2:1));
    }else if(id==='rules-2510'){
      // In each block include 2 alone, 5 alone, all three and none.
      const endings=[[2,5,0,1,2],[5,0,1,2,5],[0,1,2,5,0]][level];
      const category=n=>n%10===0?0:n%5===0?5:n%2===0?2:1;
      filters.push(t=>category(t.a)===endings[index]);
    }else if(id==='rules-39'){
      // Possible answers are 3, both, or neither. Divisibility by 9 implies 3.
      const types=[[3,9,1,3,9],[9,1,3,9,1],[1,3,9,1,3]][level];
      const category=n=>n%9===0?9:n%3===0?3:1;
      filters.push(t=>category(t.a)===types[index]);
    }else if(id==='factors'){
      if(index===1)filters.push(t=>new Set(factors(t.a)).size===1);
      if(index===3)filters.push(t=>factors(t.a).length>new Set(factors(t.a)).size);
    }else if(['gcd','lcm'].includes(id)){
      if(index===4&&level>0)filters.push(t=>gcd(t.a,t.b)===1);
      else if(index===2)filters.push(t=>t.b%t.a===0);
      else filters.push(t=>gcd(t.a,t.b)>1&&t.b%t.a!==0);
    }
    const fit=matches.filter(t=>filters.every(f=>f(t)));
    let pool=fit.length?fit:matches;
    const fresh=pool.filter(t=>!avoid.has(key({id,...t})));
    if(fresh.length)pool=fresh;
    if(!pool.length)throw Error('Пустой набор '+id);
    const t={id,level,...pick(pool)};
    t.options=choices(t);used.add(key(t));return t;
  }
  function mixSchedule(difficult){
    // Each skill appears two or three times, at most once in each block.
    const all=skills.map(s=>s.id);
    const priority=[...new Set([...difficult.filter(x=>all.includes(x)),...shuffle(all)])].slice(0,3);
    const skip=shuffle(all.filter(id=>!priority.includes(id)));
    const schedule=[];
    for(const omitted of skip){
      const block=shuffle(all.filter(id=>id!==omitted));
      if(block[0]===schedule[schedule.length-1])block.reverse();
      schedule.push(...block);
    }
    return schedule;
  }
  function series(id,difficult=[],previous=[]){
    if(!Object.hasOwn(byId,id))throw Error('Неизвестный тренажёр');
    const out=[],used=new Set(),avoid=new Set(previous);
    const schedule=id==='mix'?mixSchedule(difficult):null;
    for(let level=0;level<3;level++){
      const group=[];
      for(let i=0;i<5;i++){
        const topic=schedule?schedule[5*level+i]:id;
        group.push(makeTask(topic,level,used,schedule?pick([0,1,2,3,4]):i,avoid));
      }
      out.push(...(schedule?group:shuffle(group)));
    }
    return out;
  }
  function valid(t){
    if(!t||!Number.isInteger(t.a)||!Array.isArray(t.options)||![0,1,2].includes(t.level)||!skills.some(s=>s.id===t.id))return false;
    if(!candidates(t.id,t.level).some(p=>p.a===t.a&&p.b===t.b))return false;
    if(!t.options.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=9999)||new Set(t.options).size!==t.options.length)return false;
    return JSON.stringify(choices(t))===JSON.stringify(t.options);
  }
  return {columnStep,validColumn,completeColumn,readProduct,inspectProduct,checkWork,skills,mix,byId,primes,kindLabels,seq,sort,prod,factors,gcd,lcm,kind,key,sum,solution,correct,series,valid};
}

function createCoach(E){
  'use strict';
  const join=xs=>xs.join(', ');
  const times=xs=>xs.join(' · ');
  function displayAnswer(t){
    const s=E.solution(t);
    if(E.byId[t.id].mode==='rules'&&s[0]===0)return 'Ни на одно из этих чисел';
    if(t.id==='primes')return E.kindLabels[s[0]];
    if(t.id==='factors')return `${t.a} = ${times(s)}`;
    if(t.id==='gcd'||t.id==='lcm')return `${E.byId[t.id].label}(${t.a}, ${t.b}) = ${s[0]}`;
    return join(s);
  }
  function factorRows(t,highlight){
    const common=E.factors(E.gcd(t.a,t.b));
    function row(n){
      const singles=E.factors(n);
      for(const p of common) singles.splice(singles.indexOf(p),1);
      const html=(highlight?[...common,...singles]:E.factors(n))
        .map((x,i)=>`<span class="factor ${highlight&&i<common.length?'match':''}">${x}</span>`).join('<i>·</i>');
      return `<div class="factorline"><b>${n}</b><i>=</i>${html}</div>`;
    }
    const note=common.length===1?'Выделена пара одинаковых множителей.':common.length?'Пары одинаковых множителей выделены.':'Общих простых множителей нет.';
    return `<div class="factorrows"><div>${row(t.a)}${row(t.b)}</div>${highlight?`<small>${note}</small>`:''}</div>`;
  }
  function digits(n){
    return `${[...String(n)].join(' + ')} = ${E.sum(n)}`;
  }
  function ruleHint(t,n){
    if(n===2)return 'На 2 делятся числа, у которых последняя цифра чётная.';
    if(n===5)return 'На 5 делятся числа, которые оканчиваются на 0 или 5.';
    if(n===10)return 'Проверь последнюю цифру. Для деления на 10 нужен ноль в конце.';
    return `Проверь, делится ли сумма цифр на ${n}. Сложи цифры числа ${t.a}.`;
  }
  function hint(t,ans=[]){
    const {id,a,b}=t,s=E.solution(t);
    const wrong=ans.find(x=>!s.includes(x)), missing=s.find(x=>!ans.includes(x));
    const some=ans.length>0;
    if(E.byId[id].mode==='rules'){
      if(!some)return id==='rules-2510'
        ?'Посмотри на последнюю цифру. Для 2 подходит чётная цифра, для 5 — ноль или пятёрка, для 10 — только ноль.'
        :'Сложи цифры числа. Если сумма делится на 3, отметь 3. Если делится на 9, отметь и 3, и 9.';
      if(wrong)return ruleHint(t,wrong);
      return missing?ruleHint(t,missing):'Проверь каждое число. Если ни одно не подходит, выбери последний вариант.';
    }
    if(id==='primes'){
      if(a===1)return 'У единицы только один делитель. У простого числа их два, у составного больше двух.';
      if(a===2)return 'Выпиши все делители двойки. У простого числа ровно два делителя.';
      if(E.kind(a)===2){
        const d=E.factors(a)[0];
        return `Проверь ${a} : ${d}. Найдётся ли делитель, кроме 1 и ${a}?`;
      }
      const ds=[2,3,5,7].filter(n=>n*n<=a);
      return ds.length?`Проверь деление на ${join(ds)}. Для числа ${a} этого достаточно. У простого числа ровно два делителя.`:`Посчитай делители числа ${a}. У простого числа их ровно два.`;
    }
    const n=ans[0],isD=id==='gcd';
    if(n===0)return isD?'На ноль делить нельзя. Ищи общий делитель, начиная с 1.':'Ищи самое маленькое общее кратное, которое больше нуля.';
    if(n!==undefined){
      if(isD&&(a%n||b%n))return `${a%n?a:b} не делится на ${n} без остатка. Нужен делитель обоих чисел.`;
      if(isD)return `${n} делит оба числа. Поищи общий делитель побольше.`;
      if(n%a||n%b)return `${n} не делится на ${n%a?a:b} без остатка. Ответ должен делиться на оба числа.`;
      return `${n} подходит обоим числам. Поищи общее кратное поменьше.`;
    }
    return 'Дели каждое число на простые числа, пока не получишь 1. Если число уже простое, запиши его как есть. '+factorTip(t);
  }
  function workHint(t,checked){
    const n=checked.index===0?t.a:t.b;
    switch(checked.reason){
      case 'empty':return `Впиши простые множители числа ${n}.`;
      case 'format':return `Проверь запись для ${n}. Между множителями ставь знак «·».`;
      case 'answer':return `Впиши ${E.byId[t.id].label} двух чисел.`;
      case 'unit':return `Проверь строку для ${n}. ${checked.x} не является простым числом.`;
      case 'composite':return `В строке для ${n} число ${checked.x} составное. Разложи его дальше.`;
      case 'excess':return `Проверь множитель ${checked.x} в строке для ${n}. Делится ли ${n} на все записанные множители по очереди без остатка?`;
      case 'missing':return `В строке для ${n} не хватает множителей. Раздели ${n} на то, что уже получилось.`;
      default:return '';
    }
  }
  function factorTip(t){
    return t.id==='gcd'
      ?'Составь пары одинаковых множителей из двух строк. Возьми по одному из каждой пары и перемножь. Если пар нет, НОД равен 1.'
      :'Составь пары одинаковых множителей из двух строк. Перемножь все множители первой строки и те из второй, которые остались без пары.';
  }
  function explain(t){
    const {id,a,b}=t, s=E.solution(t);
    if(id==='rules-2510'){
      const last=a%10;
      if(last===0)return 'Последняя цифра 0. Число делится на 2, на 5 и на 10.';
      if(last===5)return 'Последняя цифра 5. Из этих трёх чисел подходит только 5.';
      if(last%2===0)return 'Последняя цифра '+last+' чётная. Подходит только 2.';
      return 'Последняя цифра '+last+'. Число не делится ни на 2, ни на 5, ни на 10.';
    }
    if(id==='rules-39'){
      const result=a%9===0?'Сумма делится и на 3, и на 9.':a%3===0?'Сумма делится на 3, но не на 9.':'Сумма не делится ни на 3, ни на 9.';
      return digits(a)+'. '+result;
    }
    if(id==='primes'){
      if(a===1)return 'У единицы всего один делитель — сама единица.';
      if(s[0]===1)return `У числа ${a} ровно два делителя — 1 и ${a}.`;
      return `${a} = ${E.factors(a)[0]} · ${a/E.factors(a)[0]}. Есть делитель, кроме 1 и ${a}.`;
    }
    if(id==='factors'){
      let n=a;return s.map(x=>`${n} : ${x} = ${n/=x}`).join(', ')+'.';
    }
    if(id==='gcd'){
      if(s[0]===1)return 'Общих простых множителей нет. Единственный общий делитель — 1.';
      const f=E.factors(s[0]);
      return f.length===1?`Общий простой множитель только один — ${s[0]}.`:`Берём по одному множителю из каждой пары. ${times(f)} = ${s[0]}.`;
    }
    const more=E.factors(s[0]/a);
    if(b%a===0)return `${b} уже делится на ${a}. Общее кратное не может быть меньше ${b}.`;
    return `Дополняем разложение числа ${a} недостающими множителями. ${a} · ${times(more)} = ${s[0]}.`;
  }
  return {workHint,hint,displayAnswer,factorRows,factorTip,explain};
}

function createProgress(E,host){
  'use strict';
  const prefix='matkarta.prepare.v1.';
  const cached=new Map();
  let temporary=false;
  function read(k){
    if(cached.has(k))return cached.get(k);
    let value=null;
    try{value=JSON.parse(host.localStorage.getItem(prefix+k))}catch{temporary=true}
    cached.set(k,value);return value;
  }
  function write(k,x){
    cached.set(k,x);
    try{host.localStorage.setItem(prefix+k,JSON.stringify(x))}catch{temporary=true}
  }
  const clean=name=>typeof name==='string'?name.normalize('NFC').replace(/\s+/g,' ').trim().slice(0,40):'';
  const ident=n=>clean(n).toLocaleLowerCase('ru');
  const sharedName='matkarta.fractions.equal.v1.name';
  let name=clean(read('name'));
  function syncName(){
    if(temporary)return;
    try{
      const current=JSON.parse(host.localStorage.getItem(sharedName));
      if(typeof current==='string')name=clean(current);
    }catch{temporary=true}
  }
  function choose(n){
    name=clean(n);write('name',name);
    try{host.localStorage.setItem(sharedName,JSON.stringify(name))}catch{temporary=true}
    if(name)host.MatKartaProgress?.begin(name);
  }
  // A nine-topic mix and a six-topic mix have different results.
  const storedId=id=>id==='mix'?'mix-six':id;
  function key(id){return JSON.stringify([ident(name),storedId(id)])}
  const warm=host.MKWarmStorage?.exercise;
  const record=id=>warm?{}:read(key(id))||{};
  const save=(id,data)=>warm?warm.save(data.run):write(key(id),data);
  function openColumn(t,r){
    const c=r.column;
    const done=r.marks[r.i];
    if(c&&E.validColumn(t.a,c.steps)&&
       (done==='shown'||(c.steps.at(-1)===1)===!!done)){
      if(typeof c.draft!=='string'||!/^\d{0,3}$/.test(c.draft))c.draft='';
      if(!Number.isInteger(c.missed)||c.missed<0||c.missed>999)delete c.missed;
      return;
    }
    // A previous version saved only the factors. Restore a finished example in its
    // original order. In unfinished work the pupil still supplies each quotient.
    r.column={steps:[],draft:''};
    if(done&&E.correct(t,r.ans)){
      let left=t.a;
      for(const d of r.ans)r.column.steps.push(d,left/=d);
    }else if(!done&&r.ans.length){
      r.column.draft=String(r.ans[0]).slice(0,3);
      r.ans=[];
    }
  }
  function openRun(id){
    if(warm)return warm.start(()=>E.series(id),t=>newRun([t],true));
    const r=record(id).run;
    if(!r||!Array.isArray(r.tasks)||r.tasks.length<1||r.tasks.length>15||(!r.review&&r.tasks.length!==15))return null;
    if(!r.tasks.every(t=>E.valid(t)&&(id==='mix'||t.id===id)))return null;
    if(!Number.isInteger(r.i)||r.i<0||r.i>r.tasks.length||!Array.isArray(r.marks)||![r.i,r.i+1].includes(r.marks.length)||r.marks.length>r.tasks.length)return null;
    if(!r.marks.every(x=>['first','help','shown'].includes(x)))return null;
    if(!Array.isArray(r.ans)||r.ans.length>12||!r.ans.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=9999))return null;
    if(!Array.isArray(r.tried)||!r.tried.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=9999)||![0,1,2].includes(r.errors))return null;
    // Earlier runs had just the final numerical answer.
    if(!Array.isArray(r.rows)||r.rows.length!==2||!r.rows.every(x=>typeof x==='string'&&x.length<=48))r.rows=['',''];
    if(!Array.isArray(r.sentRows)||r.sentRows.length!==2||!r.sentRows.every(x=>typeof x==='string'&&x.length<=48))r.sentRows=null;
    if(r.tasks[r.i]?.id==='factors')openColumn(r.tasks[r.i],r);
    return r;
  }
  const first=r=>r.marks.filter(m=>m==='first').length;
  function difficult(){
    const stats=E.skills.map(s=>({id:s.id,errors:record(s.id).last?.mistakes||0}));
    const prev=record('mix').last?.topics||[];
    return stats.map(x=>({...x,errors:x.errors+prev.filter(t=>t===x.id).length})).filter(x=>x.errors>0)
      .sort((a,b)=>b.errors-a.errors).map(x=>x.id);
  }
  function newRun(tasks,repeat){
    const run={tasks,review:repeat,marks:[],i:0,ans:[],rows:['',''],sentRows:null,errors:0,help:false,tried:[],day:new Date().toLocaleDateString('ru-RU')};
    if(tasks[0].id==='factors')openColumn(tasks[0],run);
    return run;
  }
  function begin(id,repeat=false){
    const data=record(id),previous=data.run?.tasks||[];
    const tasks=repeat?previous.filter((_,i)=>data.run.marks[i]!=='first'):E.series(id,difficult(),previous.map(E.key));
    if(!tasks||tasks.length===0||!tasks.every(E.valid))return null;
    const run=newRun(tasks,repeat);
    data.run=run;save(id,data);
    if(name)host.MatKartaProgress?.begin(name);
    return run;
  }
  function keep(id,r){
    const data=record(id);data.run=r;save(id,data);
  }
  function check(id,r){
    if(r.i>=r.tasks.length||r.marks.length>r.i)return;
    const t=r.tasks[r.i];
    let verdict;
    if(t.id==='factors'){
      const c=r.column;
      if(!c||!/^\d{1,3}$/.test(c.draft))return;
      const n=Number(c.draft);
      verdict=E.columnStep(t.a,c.steps,n);
      if(verdict.ok){
        c.steps.push(n);
        c.draft='';delete c.missed;delete c.hint;
        if(verdict.right||n!==1){keep(id,r);return}
        r.ans=c.steps.filter((_,i)=>i%2===0);
      }else{
        c.missed=n;delete c.hint;
        c.draft='';
      }
    }else{
      if(!r.ans.length)return;
      verdict=E.checkWork(t,r.rows,r.ans);
      if(!verdict.complete)return;
    }
    if(verdict.ok)r.marks.push(r.help?'help':'first');
    else{
      r.errors++;r.help=true;r.tried=[...r.ans];
      if(r.errors===2)r.marks.push('shown');
      if(E.byId[t.id].mode==='number'){
        r.sentRows=[...r.rows];
        if(verdict.index===2&&r.errors===1)r.ans=[];
      }
    }
    const data=record(id);
    if(!r.review&&r.marks.length===15){
      const repeat=r.tasks.filter((_,i)=>r.marks[i]!=='first');
      data.last={first:first(r),mistakes:repeat.length,repeat,topics:repeat.map(t=>t.id),day:new Date().toLocaleDateString('ru-RU')};
      if(first(r)===15){
        data.mastered=data.last.day;
        if(name)host.MatKartaProgress?.complete(name,'preparation.'+storedId(id));
      }
    }
    data.run=r;save(id,data);
  }
  function advance(id,r){
    if(r.marks.length!==r.i+1)return;
    r.i++;r.ans=[];r.rows=['',''];r.sentRows=null;r.tried=[];r.errors=0;r.help=false;
    delete r.column;
    if(r.tasks[r.i]?.id==='factors')openColumn(r.tasks[r.i],r);
    keep(id,r);
  }
  return {choose,syncName,first,openRun,record,begin,keep,check,advance,get name(){return name},get temporary(){return temporary}};
}

function createDrawings(){
  const ink='#482e8c',violet='#7857cb',lilac='#d9ccfc',light='#ede7ff',sun='#ffce43',white='#fff';
  const svg=shapes=>`<svg class="art" viewBox="0 0 164 122" aria-hidden="true" focusable="false">${shapes}</svg>`;
  const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const txt=(x,y,t,c=ink,size=16)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-weight="700" font-size="${size}">${t}</text>`;
  const line=(d,c=ink,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function ending(){
    let g=line('M127 53v12H36v14M82 65v14M127 65v14','#b89ae9',3);
    [2,4,0].forEach((n,i)=>{
      const x=36+i*46;
      g+=rect(x-19,9,38,44,10,i===2?sun:light)+txt(x,40,n,ink,26);
    });
    [2,5,10].forEach((n,i)=>{
      const x=36+i*46;
      g+=dot(x,94,18.5,sun)+txt(x,100,n,ink,18);
    });
    return svg(g);
  }
  function sumOfDigits(){
    let g=line('M27 58L82 89M137 58L82 89M82 58V89',lilac,3.2);
    [1,3,5].forEach((n,i)=>{
      const x=27+i*55;
      g+=rect(x-18,12,36,44,10,light)+txt(x,43,n,ink,25);
      if(i<2)g+=txt(x+27.5,41,'+',violet,18);
    });
    return svg(g+dot(82,91,21,sun)+txt(82,99,9,ink,23));
  }
  function prime(){
    let g=txt(22,39,5,ink,18)+txt(22,91,6,ink,18)+line('M16 57H149',light,2);
    for(let i=0;i<5;i++)g+=dot(48+22*i,33,8.5,violet);
    for(let i=0;i<6;i++)g+=dot(48+(i%3)*22,75+21*Math.floor(i/3),8.5,sun);
    return svg(g);
  }
  function tree(){
    let g=line('M72 26L44 62M72 26L108 62M108 62L84 99M108 62L132 99','#bba8eb',3.5);
    for(const [x,y,t,c] of [[72,23,12,ink],[44,62,3,sun],[108,62,4,lilac],[84,99,2,sun],[132,99,2,sun]]){
      g+=dot(x,y,17,c)+txt(x,y+6,t,c===ink?white:ink,17);
    }
    return svg(g);
  }
  function bars(minimum){
    let g='';
    for(const [i,n] of (minimum?[4,3]:[2,3]).entries()){
      const w=minimum?132/n:44;
      const y=minimum?30+i*34:17+i*34;
      for(let j=0;j<n;j++){
        g+=rect(16+j*w,y,w-3,29,6,(minimum?i===0:j===0)?sun:(i?ink:violet))+
           txt(16+j*w+(w-3)/2,y+20,minimum?12/n:4,(minimum?i===0:j===0)?ink:white,15);
      }
    }
    return svg(g+(minimum?line('M16 22v-6h129v6M16 101v6h129v-6',violet,2.5):
      line('M17 86v5h40v-5',violet,2.5)+txt(37,111,4,ink,15)));
  }
  const pictures=[ending(),sumOfDigits(),prime(),tree(),bars(false),bars(true)];
  const paths={
    user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21v-1a7.5 6 0 0 1 15 0v1"/>',
    edit:'<path d="M3 21l5-1 13-13-4-4L4 16zM14 6l4 4"/>',
    done:'<path d="m5 12 4 4 10-10"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    hint:'<path d="M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4"/>',
    del:'<path d="M8 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-6-7zM11 9l6 6m0-6-6 6"/>',
    close:'<path d="M6 6l12 12M6 18 18 6"/>',
    again:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2.5 7"/>',
    play:'<path d="M8 5L19 12 8 19Z" fill="currentColor"/>',
    mix:'<rect x="2" y="2" width="8" height="8" rx="2" fill="currentColor"/><circle cx="18" cy="6" r="4"/><path d="M1 21l5-8 5 8z"/><rect x="15" y="15" width="6" height="6" rx=".8" fill="currentColor" transform="rotate(45 18 18)"/>'
  };
  const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  return {pictures,icon};
}

function startTrainers(mount,styles,logoSrc){
  'use strict';
  if(!mount)return;
  const E=createPracticeEngine(), C=createCoach(E), P=createProgress(E,window);
  const {pictures,icon}=createDrawings();
  const solo=mount.hasAttribute('data-standalone');
  const root=mount.attachShadow({mode:'open'});
  root.innerHTML=`<style>${styles}
.column-task .board{margin-top:24px}
.squared-paper{
  --square:27px;
  max-width:540px;margin:20px auto 0;padding:var(--square) 0;
  background-color:#fdfcff;
  background-image:linear-gradient(to right,#7655bc19 1px,transparent 1px),
                   linear-gradient(to bottom,#7655bc19 1px,transparent 1px);
  background-size:var(--square) var(--square);
  background-position:calc(50% + var(--square) / 2) 0;
  border:1px solid #e8e2f5;border-radius:18px
}
.division-column{
  display:grid;grid-template-columns:repeat(2,calc(4 * var(--square)));justify-content:center;
  grid-auto-rows:calc(2 * var(--square));position:relative;
  font:700 calc(1.13 * var(--square))/1 'MK Manrope',system-ui,sans-serif;
  font-variant-numeric:tabular-nums
}
.division-column:before{content:'';position:absolute;inset:0 auto 0 calc(50% - 1.5px);width:3px;border-radius:2px;background:#28213d}
.division-column > *{
  align-self:center;justify-self:center;min-width:0;width:calc(3 * var(--square) - 2px);
  height:calc(2 * var(--square) - 6px);display:grid;place-items:center;
  padding:0;text-align:center;letter-spacing:.015em
}
.division-column .divisor{color:var(--violet)}
.division-column .explained{background:#fff2c6;border-radius:10px}
.division-column input{
  font:inherit;border:2px solid #6b50af;color:var(--violet);border-radius:11px;
  outline:none;background:#fff7d9;caret-color:#49318c;box-shadow:0 2px 4px #3019450b
}
.division-column input:focus{border-color:var(--violet);box-shadow:0 0 0 3px #ffd3548a}
.division-column input[aria-invalid=true]{border-color:#a86008}
.column-guide{margin:14px auto 0;font-size:1.04rem;line-height:1.42;text-wrap:balance;color:#534869}
.column-guide b{color:var(--violet);white-space:nowrap}
.column-task .actions{margin-top:20px}
.column-task .hint-btn:disabled{opacity:.55;background:var(--soft)}
.column-task .response:not(:empty){margin-top:14px}
.column-task .column-product{color:inherit;font-size:1.34rem;letter-spacing:.01em}
@media(max-width:600px),(max-height:740px){
 .column-task .board{margin-top:17px}
 .squared-paper{--square:23px;margin-top:15px;border-radius:14px}
 .column-guide{font-size:.98rem;margin-top:12px}
 .column-task .actions{margin-top:15px}
 .column-task .restart{flex:none}
}
.material h1{text-align:center;font-size:clamp(1.4rem,4vw,2rem);line-height:1.2;text-wrap:balance}
.material .summary-actions{margin-top:22px}
.prep-tools{display:flex;align-items:center;gap:20px;margin:0 0 30px}
.prep-tools .meter{flex:1;margin:0}
.prep-tools .profile{border-radius:13px;font-size:14px;min-height:42px}
@media(max-width:600px){
  .prep-tools{gap:12px}
  .prep-tools .profile{max-width:48%;padding-inline:9px}
  .prep-tools .profile span{min-width:0}
}
.sheet{display:block;width:min(100%,440px);margin:auto;border-radius:16px}
.rule{margin-top:18px;border-top:1px solid var(--line);padding-top:16px}
.rule h2{color:var(--violet);font-size:1.25rem}
.rule strong{display:block;margin-top:8px;background:#fff6da;padding:9px 14px;border-radius:12px}
.circles{text-align:center}
.circles .switch{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:20px auto 8px}
.circles button{background:var(--soft);color:var(--violet);border-radius:14px;min-height:44px;padding:9px 18px;font-weight:700}
.circles button[aria-pressed=true]{background:var(--violet);color:#fff}
.circles svg{display:block;width:min(100%,520px);margin:16px auto;text-anchor:middle;fill:var(--ink);font:700 33px system-ui,sans-serif}
.circles .ring{fill:var(--violet);fill-opacity:.06;stroke:var(--violet);stroke-width:2.5}
.circles .chip circle{fill:white;stroke:#a59aba;stroke-width:2}
.circles.joined .pair circle,.circles.joined.all .chip circle{fill:#ffe18a;stroke:#f5ca45;stroke-width:3}
.circles.joined .copy{visibility:hidden}
.circles .reading{display:grid;align-content:center;gap:5px;min-height:4.7rem;color:var(--muted)}
.circles .reading strong{color:var(--ink);font-size:clamp(1.09rem,4vw,1.4rem);font-variant-numeric:tabular-nums}
.circles .products{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 24px}
@media(prefers-reduced-motion:no-preference){
 .circles svg g{transition:transform .55s ease-in-out}
 .circles .chip circle{transition:fill .26s,stroke .26s}
 .circles.joined .copy{transition:transform .55s ease-in-out,visibility 0s .55s}
}
</style><div class="page ${solo?'solo':'inside'}"></div><dialog aria-labelledby="modalHeading"></dialog>`;
  const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
  const page=$('.page'), dialog=$('dialog');
  // Эти же стили и значки используют другие разделы курса.
  mount.catalog={css:root.querySelector('style').textContent,icon};
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const name=()=>esc(P.name||'Гость');
  const back=`<a href="#preparation" class="back">${icon('grid',17)}Все уроки</a>`;
  const user=()=>`<button class="profile" data-do="profile" aria-label="Сменить имя. Сейчас ${name()}">${icon('user',19)}<span>${name()}</span>${icon('edit',14)}</button>`;
  const brand=()=>`<div class="brand"><img width="44" height="44" src="${logoSrc}" alt="">МатКарта</div>`;
  const note=()=>P.temporary?'<p class="storage">Браузер не сохраняет результаты. Они доступны, пока открыта эта страница.</p>':'';
  const address=id=>`#preparation/${id}`;
  let id='', r=null;
  function info(s){
    const data=P.record(s.id), tr=data.run;
    const pending=tr&&tr.i<tr.tasks?.length;
    const solved=!!data.mastered;
    const status=pending?(tr.review?'Повторение':`Продолжить · ${tr.i+1}/15`):solved?'Пройдено':data.last?`Сразу ${data.last.first}/15`:'';
    return {pending,solved,status};
  }
  const sheets={
    'rules-39':[
      ['3','Сложи цифры числа. Если сумма делится на 3, то и число делится на 3.','123 → 1 + 2 + 3 = 6'],
      ['9','Если сумма цифр делится на 9, то и число делится на 9.','234 → 2 + 3 + 4 = 9']],
    primes:[
      ['Простое число','Если число делится только на 1 и на себя, то оно простое.','У 7 делители 1 и 7.'],
      ['Составное число','Если у числа больше двух натуральных делителей, то оно составное.','У 6 делители 1, 2, 3 и 6.'],
      ['Единица','1 не относится ни к простым, ни к составным числам.']],
    factors:[
      ['Раздели','Выбери простой делитель числа и запиши его.','60 : 2 = 30'],
      ['Продолжай до 1','Каждый раз дели полученное число на простой делитель.','30 : 2 = 15 → 15 : 3 = 5 → 5 : 5 = 1'],
      ['Запиши произведение','Используй все записанные делители, включая повторы.','60 = 2 · 2 · 3 · 5']],
    gcd:[
      ['Разложи оба числа','Запиши каждое число в виде произведения простых множителей.','12 = 2 · 2 · 3<br>18 = 2 · 3 · 3'],
      ['Найди пары','Соедини одинаковые множители из разных строк. Каждый используй один раз.','Пары есть у одной двойки и одной тройки.'],
      ['Перемножь','Возьми по одному множителю из каждой пары. Если пар нет, НОД равен 1.','НОД(12, 18) = 2 · 3 = 6']],
    lcm:[
      ['Разложи оба числа','Запиши каждое число в виде произведения простых множителей.','12 = 2 · 2 · 3<br>18 = 2 · 3 · 3'],
      ['Найди пары','Соедини одинаковые множители из разных строк. Каждый используй один раз.','Во второй строке без пары осталась одна тройка.'],
      ['Перемножь','Возьми всю первую строку и добавь к произведению множители без пары из второй строки.','НОК(12, 18) = 2 · 2 · 3 · 3 = 36']]
  };
  // The host document supplies the same welcome panel and button grid as version 1.4.1.
  const examples={
    'rules-2510':'На какие из чисел 2, 5 и 10 делится 240?',
    'rules-39':'Делится ли 135 на 9? Проверь по сумме цифр.',
    primes:'Число 17 простое или составное?',
    factors:'Запиши 60 в виде произведения простых чисел.',
    gcd:'Какое самое большое число делит и 12, и 18?',
    lcm:'Какое наименьшее общее кратное у 6 и 8?'
  };
  const cardDescriptions={
    'rules-2510':'Как проверить делимость по последней цифре.',
    'rules-39':'Как проверить делимость по сумме цифр.',
    primes:'Как отличить простое число от составного и что делать с единицей.',
    factors:'Как разложить число на простые множители по шагам.',
    gcd:'Как найти общие множители и вычислить НОД.',
    lcm:'Как выбрать множители для вычисления НОК.'
  };
  // Каждому уроку доступны только разложения и его собственный результат.
  const illustrations={
    gcd:{description:'Какие множители у 12 и 18 общие?',area:'Общая часть',result:'2 × 3 = 6',
      alt:'В пересечении выделены одна двойка и одна тройка. Слева осталась двойка, справа тройка.'},
    lcm:{description:'Какие множители нужны, чтобы число делилось и на 12, и на 18?',area:'Оба круга',result:'2 × 2 × 3 × 3 = 36',
      alt:'Выделены все четыре множителя. Двойку и тройку в пересечении берём по одному разу.'}
  };
  function showCircles(s){
    const data=illustrations[s.id], label=s.title;
    document.title=label+' чисел 12 и 18 · МатКарта';
    const ring=(side,n)=>`<g data-side="${side}" data-start="146" data-end="76">
      <text y="-161">${n}</text><circle class="ring" r="133"/></g>`;
    const chip=(side,n,y,paired)=>`<g class="chip${paired?' pair':''}${paired&&side===1?' copy':''}"
        data-side="${side}" data-start="${paired?98:198}" data-end="${paired?0:129}" data-y="${y}">
        <circle r="32"/><text y="12">${n}</text></g>`;
    page.innerHTML=`<div class="lesson">
      <header class="task-head"><a class="back" href="${address(s.id)}/lesson">← К уроку</a></header>
      <article class="surface material circles${s.id==='lcm'?' all':''}">
        <h1>${label} чисел 12 и 18</h1>
        <div class="switch" role="group" aria-label="Что показать">
          <button type="button" aria-pressed="true">Разложения</button>
          <button type="button" aria-pressed="false">${label}</button>
        </div>
        <svg role="img" viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg">
          ${ring(-1,12)}${ring(1,18)}
          ${chip(-1,2,0,false)}${chip(1,3,0,false)}
          ${[-1,1].map(side=>chip(side,2,-45,true)+chip(side,3,45,true)).join('')}
        </svg>
        <div class="reading" aria-live="polite" aria-atomic="true"></div>
      </article></div>`;
    const figure=$('.circles'), buttons=$$('.circles button');
    function display(joined){
      figure.classList.toggle('joined',joined);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(joined))));
      for(const el of $$('.circles [data-side]')){
        const {side,start,end,y=0}=el.dataset;
        const x=300+side*(joined?end:start);
        el.style.transform=`translate(${x}px,${193+Number(y)}px)`;
      }
      $('.circles svg').setAttribute('aria-label',joined?data.alt:
        'В левом круге две двойки и одна тройка. В правом одна двойка и две тройки.');
      $('.circles .reading').innerHTML=joined
        ?`<span>${data.area}</span><strong>${label}(12, 18) = ${data.result}</strong>`
        :'<span>Простые множители</span><div class="products"><strong>12 = 2 × 2 × 3</strong><strong>18 = 2 × 3 × 3</strong></div>';
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>display(i===1)));
    display(false);
  }
  function lessonPage(s){
    const number=E.skills.indexOf(s)+1;
    const title=s.subtitle?s.title+' — '+s.subtitle.toLowerCase():s.title;
    document.title=title+' · МатКарта';
    const run=P.openRun(id);
    const total=run?.tasks.length||15, count=run?.marks.length||0;
    const pending=run&&run.i<total;
    const action=pending?'Продолжить тренажёр':'Тренажёр';
    const label=P.record(id).mastered?'Тренажёр пройден':'Обязательно для зачёта';
    const game=mount.lessonGames?.get(id);
    const panel=document.createElement('div');
    panel.slot='materials';
    panel.className='lesson-panel material';
    panel.innerHTML=`
      <a class="detail-back back" href="#preparation">← Все уроки</a>
      <div class="welcome">
        <div>
          <p class="overline">НЕДЕЛЯ 0 · ПОДГОТОВКА К ДРОБЯМ</p>
          <h1>${esc(title)}</h1>
          <p>${esc(examples[id])}</p>
        </div>
        <div class="welcome-mark" aria-hidden="true">÷</div>
      </div>
      ${window.MKWarmup?.badge('2.'+number) || ''}
      <section class="lesson-section" aria-labelledby="materialsTitle">
        <div class="section-heading"><h2 id="materialsTitle">Материалы урока</h2><small>Урок ${number} из ${E.skills.length}</small></div>
        <div class="lesson-grid">
          <a class="lesson-card primary" href="${address(id)}">
            <span class="lesson-number" aria-hidden="true">01</span>
            <span class="lesson-info"><strong>${action}</strong>
              <small>Реши 15 заданий с первой попытки без подсказок.</small>
              <small class="required">${label}</small>
            </span>
            <span class="chevron" aria-hidden="true">→</span>
          </a>
          <a class="lesson-card secondary" href="${address(id)}/lesson/card">
            <span class="lesson-number" aria-hidden="true">02</span>
            <span class="lesson-info"><strong>Карточка</strong>
              <small>${esc(cardDescriptions[id])}</small>
              <small>По желанию</small>
            </span>
            <span class="chevron" aria-hidden="true">→</span>
          </a>
        </div>
      </section>`;
    mount.append(panel);
    if(game){
      const extra=document.createElement('section');
      extra.slot='game';
      extra.className='lesson-panel lesson-section';
      extra.setAttribute('aria-labelledby','lessonGameTitle');
      const detail=game.detail || (id==='factors'?'Разложи число на простые множители, чтобы выпустить светлячков.':
        'Составь расписание и узнай, когда автобусы снова приедут вместе.');
      const illustration=illustrations[id];
      extra.innerHTML=`<div class="section-heading"><h2 id="lessonGameTitle">${illustration?'Игра и иллюстрация':'Игра'}</h2><small>По желанию</small></div>
        <a class="lesson-card lesson-game" href="${esc(game.href)}">
          <img class="lesson-number" alt="">
          <span class="lesson-info"><strong>${esc(game.title)}</strong><small>${esc(detail)}</small></span>
          <span class="chevron" aria-hidden="true">→</span>
        </a>`;
      extra.querySelector('img').src=game.thumbnail;
      if(illustration){
        const grid=document.createElement('div');
        grid.className='lesson-grid';
        grid.append(extra.querySelector('.lesson-game'));
        grid.insertAdjacentHTML('beforeend',`<a class="lesson-card lesson-circles" href="${address(id)}/lesson/circles">
          <span class="lesson-number" aria-hidden="true">
            <svg viewBox="0 0 60 60" width="100%" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="21" cy="30" r="15"/><circle cx="39" cy="30" r="15"/>
              <g fill="#ffd354" stroke-width="1.2"><circle cx="30" cy="25" r="3.3"/><circle cx="30" cy="35" r="3.3"/>
                ${id==='lcm'?'<circle cx="15" cy="30" r="3.3"/><circle cx="45" cy="30" r="3.3"/>':''}
              </g>
            </svg>
          </span>
          <span class="lesson-info"><strong>Как это работает?</strong><small>${illustration.description}</small></span>
          <span class="chevron" aria-hidden="true">→</span>
        </a>`);
        extra.append(grid);
      }
      mount.append(extra);
    }
    const progress=`<div class="meter">
      <div>${run?.review?'Повторение':'Выполнено'} <strong>${count} из ${total}</strong></div>
      <div class="meter-track" aria-hidden="true">${Array.from({length:total},(_,i)=>`<span class="${i<count?'filled':''}"></span>`).join('')}</div>
    </div>`;
    page.innerHTML=`<slot name="materials"></slot>
      <div class="prep-tools">${user()}${progress}</div>
      ${game?'<slot name="game"></slot>':''}${note()}`;
  }
  function lesson(s,card){
    if(!card&&!solo)return lessonPage(s);
    const n=String(E.skills.indexOf(s)+1).padStart(2,'0');
    const title=s.subtitle?s.title+' — '+s.subtitle:s.title;
    const url=address(id)+'/lesson';
    const {pending,solved}=info(s);
    document.title=(card?'Карточка · ':'')+title+' · МатКарта';
    const practice=`<a class="primary" href="${address(id)}">${icon('play',17)}${pending?'Продолжить тренажёр':solved?'Пройти тренажёр ещё раз':'Тренажёр'}</a>`;
    const content=card?(id==='rules-2510'?`<img class="sheet" src="./practice/rules-2510.png" alt="Число делится на 2, если последняя цифра чётная, на 5 — если в конце 0 или 5, на 10 — если в конце 0."><a class="text-btn" download href="./practice/rules-2510.pdf">Скачать PDF</a>`:
      `<h1>${title}</h1>`+sheets[id].map(([key,rule,example])=>`<section class="rule"><h2>${key}</h2><p>${rule}</p>${example?'<strong>'+example+'</strong>':''}</section>`).join('')):
      `<h1>${title}</h1><p class="foot">Для зачёта реши все 15 заданий с первой попытки без подсказок.</p>`;
    page.innerHTML=`<div class="lesson"><header class="task-head">${card?'<a class="back" href="'+url+'">← К уроку</a>':back}${user()}</header>
    <article class="surface material"><div class="caption">Урок ${n} · ${card?'Карточка':'Подготовка к дробям'}</div>
    ${content}<div class="summary-actions">${practice}${card?'':'<a class="secondary" href="'+url+'/card">Карточка</a>'}</div></article></div>`;
  }
  function menu(){
    const count=E.skills.filter(s=>P.record(s.id).mastered).length;
    const selected=E.skills.find(s=>!P.record(s.id).mastered)?.id;
    const map=E.skills.map((s,i)=>{
      const {pending,solved,status}=info(s);
      return `<a class="topic ${s.id===selected?'featured':''} ${solved?'mastered':''}" href="${address(s.id)}/lesson">
        <div class="step">${solved?`<span class="tick">${icon('done',16)}</span>`:`<span>${String(i+1).padStart(2,'0')}</span>`}${status?`<small>${status}</small>`:''}</div>
        <div class="topic-name"><h2>${s.mode==='rules'?'Признаки делимости <span class="by-what">на '+s.checks.join(', ')+'</span>':s.title}</h2>${s.subtitle?`<p>${s.subtitle}</p>`:''}</div>
        ${pictures[i]}
      </a>`;
    }).join('');
    const ms=info(E.mix);
    const meter=`<div class="meter"><div>Пройдено <strong>${count} из ${E.skills.length}</strong></div><div class="meter-track" aria-hidden="true">${E.skills.map((s,i)=>`<span class="${i<count?'filled':''}"></span>`).join('')}</div></div>`;
    page.innerHTML=`
      ${solo?`<header>${brand()}${user()}</header>`:''}
      <div class="menu-head">
        <div>${solo?'<h1>Подготовка к дробям</h1>':'<h2 class="inner-title">Уроки</h2>'}
        <p>В каждом уроке есть карточка с правилами и тренажёр.</p></div>
        <div class="head-controls">${solo?'':user()}${meter}</div>
      </div>
      <nav class="topics" aria-label="Выбери урок">${map}</nav>
      <a class="mix" href="${address('mix')}">
        <span class="mix-icon">${icon('mix',26)}</span>
        <div><h2>Микс заданий</h2><p>Все шесть тем в одной серии</p></div>
        <span class="mix-action">${ms.status||'Начать'}${icon(ms.solved&&!ms.pending?'done':'play',16)}</span>
      </a>${note()}`;
  }
  function setFocus(el){if(el)el.focus({preventScroll:true})}
  function top(){
    if(!solo&&location.hash!=='#preparation'&&!id)return;
    window.scrollTo({top:0,behavior:'instant'});
  }
  function route(){
    const parts=location.hash.slice(1).split('/');
    const onPage=parts[0]==='preparation';
    if(onPage)P.syncName();
    const skill=onPage?E.byId[parts[1]]:null;
    id=skill&&Object.hasOwn(E.byId,parts[1])?skill.id:'';
    const section=mount.closest('#preparationView');
    const circles=parts[3]==='circles'&&!!illustrations[id];
    const overview=!!id&&id!=='mix'&&parts[2]==='lesson'&&parts[3]!=='card'&&!circles&&!solo;
    mount.querySelectorAll(':scope > .lesson-panel').forEach(el=>el.remove());
    section?.classList.toggle('practice-active',!!id);
    section?.classList.toggle('lesson-open',overview);
    document.body.classList.toggle('preparation-training',!!id&&!overview);
    if(dialog.open)dialog.close();
    if(!solo&&(!onPage||parts[1]==='dva-mosta'||parts[1]==='vstrecha-na-ostanovke'||parts[1]==='sad-svetlyachkov'))return;
    if(!solo && id && id!=='mix' && window.MKWarmup){
      const unit=window.MKPlan.items.find(l=>l.w===0&&l.n===E.skills.indexOf(skill)+1)?.id;
      if(unit && !MKWarmStorage.recovery(unit) && !MKWarmup.ready(unit)){
        document.body.classList.remove('preparation-training');return;
      }
    }
    if(id && id!=='mix' && parts[2]==='lesson'){
      r=null;
      if(circles)showCircles(skill);
      else lesson(skill,parts[3]==='card');
    }else if(id){
      document.title=`${E.byId[id].title} · МатКарта`;
      r=P.openRun(id)||P.begin(id);
      task();
    }else{
      document.title='Подготовка к дробям · МатКарта';
      r=null;menu();
    }
    top();
  }
  function showDialog(html,ready){
    dialog.innerHTML=`<button class="close" type="button" aria-label="Закрыть">${icon('close')}</button>${html}`;
    $('.close').onclick=()=>dialog.close();
    dialog.showModal();if(ready)ready();
  }
  function profile(){
    showDialog(`<h2 id="modalHeading">Как тебя зовут?</h2>
      <p>У каждого имени свой прогресс в этом браузере. Чтобы вернуться к своим заданиям, введи то же имя.</p>
      <form class="profile-form"><input aria-label="Имя ученика" type="text" autocomplete="off" maxlength="40" placeholder="Твоё имя" value="${esc(P.name)}" required>
      <button class="primary" type="submit">Сохранить</button>
      <button class="text-btn" type="button">Заниматься как гость</button></form>`,()=>{
        const input=$('.profile-form input');input.focus();input.select();
        const use=v=>{P.choose(v);dialog.close();route();window.dispatchEvent(new Event('mk-profile'));setFocus($('.profile'))};
        $('.profile-form').onsubmit=e=>{e.preventDefault();if(input.value.trim())use(input.value);else{input.value='';input.reportValidity()}};
        $('.profile-form .text-btn').onclick=()=>use('');
      });
  }
  function fresh(review=false){
    r=P.begin(id,review);task();top();
  }
  function confirmNew(){
    showDialog(`<h2 id="modalHeading">Начать заново?</h2>
      <p>Текущая серия прервётся. Пройденные тренажёры останутся отмеченными.</p>
      <button class="primary" data-reset>Новая серия</button><button class="text-btn" data-cancel>Продолжить эту</button>`,()=>{
      $('[data-reset]').onclick=()=>{dialog.close();fresh()};
      $('[data-cancel]').onclick=()=>dialog.close();setFocus($('[data-cancel]'));
    });
  }
  function trainerHead(){
    return `<header class="task-head">${id==='mix'?back:'<a class="back" href="'+address(id)+'/lesson">← К уроку</a>'}<div class="meta"><span>${name()}</span> <time>${esc(r.day)}</time></div></header>`;
  }
  function summary(){
    const data=P.record(id), clean=P.first(r), success=clean===r.tasks.length;
    const after=r.marks.filter(x=>x==='help').length, showed=r.marks.filter(x=>x==='shown').length;
    const fullClean=!r.review&&success;
    const ordered=[...E.skills,E.mix];
    const current=ordered.findIndex(s=>s.id===id);
    const next=[...ordered.slice(current+1),...ordered.slice(0,current)].find(s=>!P.record(s.id).mastered);
    const title=r.review?'Повторение завершено':success?'Тренажёр пройден!':'Серия завершена';
    const noteText=r.review?`Повторение помогает разобраться. Результат основной серии остался прежним — ${data.last.first} из 15.`:
      success?'Все задания решены с первой попытки без подсказок.':'Для зачёта нужно решить 15 заданий с первой попытки без подсказок.';
    const difficult=r.tasks.filter((_,i)=>r.marks[i]!=='first');
    const reviewSet=difficult;
    page.innerHTML=`<div class="lesson">${trainerHead()}<section class="summary surface">
      <div class="caption">${E.byId[id].title}</div>
      <h1 tabindex="-1">${title}</h1>
      <div class="score">${clean}<span> из ${r.tasks.length}</span></div>
      <strong>Верно с первой попытки</strong>
      <p>${noteText}</p>
      ${after||showed?`<div class="breakdown">${after?`<span>С подсказкой <b>${after}</b></span>`:''}${showed?`<span>С разбором <b>${showed}</b></span>`:''}</div>`:''}
      ${!r.review&&difficult.length?`<details><summary>Что повторить</summary><ul>${difficult.map(t=>`<li><span>${E.byId[t.id].label}</span> <b>${t.a}${t.b?' и '+t.b:''}</b></li>`).join('')}</ul></details>`:''}
      <div class="summary-actions">
      ${fullClean&&next?`<a class="primary" href="${address(next.id)}${next.id==='mix'?'':'/lesson'}">${next.id==='mix'?'Перейти к миксу':'Дальше · '+next.label}</a>`:''}
      ${reviewSet.length&&(!r.review||!success)?`<button class="${r.review?'secondary':'primary'}" data-do="review">Повторить трудные (${reviewSet.length})</button>`:''}
      <button class="${r.review||(success&&!next)?'primary':'secondary'}" data-do="new">Новая серия</button>
      <a class="text-btn" href="#preparation">Все уроки</a></div>
    </section>${note()}</div>`;
    setFocus($('.summary h1'));
  }
  function timeline(){
    const length=r.tasks.length;
    return `<div class="progress-label"><span>${r.review?'Повторение':'Задание'} <b>${r.i+1} из ${length}</b></span><span>Верно сразу <b>${P.first(r)}</b></span></div>
      <div class="timeline" aria-hidden="true">${E.seq(0,length-1).map(i=>`<span class="${r.marks[i]|| (i===r.i?'now':'')} ${i>0&&i%5===0?'block':''}"></span>`).join('')}</div>`;
  }
  function pairWork(t){
    const fixed=!!r.marks[r.i];
    if(r.marks[r.i]==='shown'||(fixed&&r.rows.some(x=>!x)))return C.factorRows(t,true);
    const rows=[t.a,t.b].map((n,i)=>`<div class="work-row">
      <label for="work-${i}"><strong>${n}</strong> <span>=</span></label>
      <input id="work-${i}" data-row="${i}" type="text" inputmode="numeric" enterkeyhint="next" maxlength="48"
        aria-label="Разложение числа ${n}" autocomplete="off" autocorrect="off" spellcheck="false"
        ${fixed?'readonly':''} value="${esc(r.rows[i])}">
      ${fixed?'':`<button class="multiply" type="button" data-insert="${i}" title="Знак умножения" aria-label="Вставить знак умножения в строку для ${n}">·</button>`}
    </div>`).join('');
    return `<div class="pair-work ${fixed?'checked':''}">
      ${fixed?'':`<p class="work-instruction">Разложи оба числа на простые множители.</p>`}
      ${rows}
      ${fixed?'':`<p class="input-tip">Кнопка «·» ставит знак умножения.</p>`}
    </div>`;
  }
  function previousCheck(t){
    if(!r.sentRows||!r.errors||r.marks[r.i])return null;
    return E.checkWork(t,r.sentRows,r.tried);
  }
  function focusEntry(index){
    const el=index===2?$('.number-entry input'):$(`#work-${index}`);
    if(el){el.focus({preventScroll:true});if(el.value)el.select()}
  }
  function addSymbol(index){
    const input=$(`#work-${index}`);
    if(!input||input.readOnly)return;
    const pos=input.selectionStart??input.value.length;
    const end=input.selectionEnd??pos;
    input.focus({preventScroll:true});
    if(!pos||!/[0-9¹²³⁴⁵⁶⁷⁸⁹⁰]$/.test(input.value.slice(0,pos).trimEnd())){
      warn('Сначала напиши множитель.');return;
    }
    if(input.value.length-(end-pos)>=input.maxLength)return;
    input.setRangeText('·',pos,end,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function columnHint(t){
    const c=r.column, n=c.missed;
    const {right,dividend:a,divisor:d,reason}=E.columnStep(t.a,c.steps,n);
    if(n!==undefined&&!c.hint){
      if(reason==='zero')return 'На ноль делить нельзя. Выбери простой делитель.';
      if(reason==='unit')return 'У единицы всего один делитель. Справа нужно простое число.';
      if(reason==='composite'){
        const f=E.factors(n)[0];
        return `${n} = ${f} · ${n/f}. Это составное число. Справа нужен простой делитель числа ${a}.`;
      }
      if(reason==='remainder')return `${a} на ${n} без остатка не делится. Выбери другой простой делитель.`;
      return `Проверим умножением. ${n} · ${d} = ${n*d}, а должно получиться ${a}. Попробуй ещё раз.`;
    }
    if(!right)return `Какое число нужно умножить на ${d}, чтобы получилось ${a}?`;
    if(E.kind(a)===1)return `${a} — простое число. Оно делится на 1 и на себя. Какой из этих делителей простой?`;
    if(a%2===0)return `Число ${a} чётное. На какое простое число делятся все чётные числа?`;
    if(a%3===0)return `Сумма цифр числа ${a} равна ${E.sum(a)}. Проверь делимость на 3.`;
    if(a%5===0)return `Число ${a} оканчивается на 5. Вспомни признак делимости на 5.`;
    return `Попробуй разделить ${a} на ${E.factors(a)[0]}. Если остатка нет, этот делитель подходит.`;
  }
  function columnFeedback(t){
    const mark=r.marks[r.i], c=r.column;
    if(mark){
      const shown=mark==='shown', values=shown?E.completeColumn(t.a,c.steps):c.steps;
      const product=values.filter((_,i)=>i%2===0).join(' · ');
      const heading=shown?'Разберём решение':mark==='first'?'Верно!':'Теперь верно!';
      let detail='';
      if(shown){
        const {right,dividend:a,divisor:d}=E.columnStep(t.a,c.steps);
        const next=values[c.steps.length];
        detail=right?`Число ${a} делится на ${next} без остатка. Запишем ${next} справа.`:
          `${a} : ${d} = ${next}. Запишем ${next} слева под числом ${a}.`;
      }
      return `<div class="feedback ${shown?'shown':'correct'}"><b>${shown?'':icon('done',18)}${heading}</b>
        ${detail?`<span>${detail}</span>`:''}<strong class="column-product">${t.a} = ${product}</strong></div>`;
    }
    if(!c.hint&&c.missed===undefined)return '';
    return `<div class="feedback hint"><b>${icon('hint',18)}${c.missed!==undefined&&!c.hint?'Проверь этот шаг':'Подсказка'}</b>
      <span>${columnHint(t)}</span></div>`;
  }
  function columnBoard(){
    return `<div class="squared-paper">
      <div class="division-column" role="group" aria-label="Разложение в столбик">
        <input id="column-entry" inputmode="numeric" enterkeyhint="done" type="text"
          autocomplete="off" spellcheck="false" aria-describedby="column-guide">
      </div>
    </div><p class="column-guide" id="column-guide" aria-live="polite"></p>`;
  }
  function drawColumn(t){
    const c=r.column, mark=r.marks[r.i];
    const grid=$('.division-column'), field=$('#column-entry'), guide=$('#column-guide');
    const values=mark==='shown'?E.completeColumn(t.a,c.steps):c.steps;
    grid.querySelectorAll('span').forEach(cell=>cell.remove());
    [t.a,...values].forEach((value,i)=>{
      const cell=document.createElement('span');
      cell.textContent=String(value);
      cell.className=i%2?'divisor':'dividend';
      if(mark==='shown'&&i>c.steps.length)cell.classList.add('explained');
      grid.insertBefore(cell,field);
    });
    if(mark){field.remove();guide.remove();return}
    const {right,dividend:a,divisor:d}=E.columnStep(t.a,c.steps);
    const label=right?`Простой делитель числа ${a}`:`Частное ${a} и ${d}`;
    field.className=right?'divisor':'dividend';
    field.setAttribute('aria-label',label);
    field.value=c.draft;
    $('.column-task .hint-btn').disabled=!!c.hint;
    field.setAttribute('aria-invalid',String(c.missed!==undefined&&!c.draft));
    guide.innerHTML=right?`Справа впиши ${c.steps.length?"":"любой "}простой делитель числа <b>${a}</b>.`:
      `Слева под числом <b>${a}</b> впиши результат деления <b>${a} : ${d}</b>.`;
  }
  function showColumnStep(t){
    // Retain the same input so the on-screen keyboard stays open between steps.
    clearWarn();
    drawColumn(t);
    $('.response').innerHTML=columnFeedback(t);
    if(!r.review&&r.help)$('.column-task .foot').textContent='Задание с подсказкой можно повторить в конце серии.';
    const field=$('#column-entry');
    setFocus(field);
    if(field.value)field.select();
    const viewport=window.visualViewport;
    const bottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
    const dy=$('.actions').getBoundingClientRect().bottom+12-bottom;
    if(dy>0)window.scrollBy({top:Math.max(0,Math.min(dy,field.getBoundingClientRect().top-64)),behavior:'instant'});
  }
  function confirmColumn(t){
    if(!r.column.draft){
      setFocus($('#column-entry'));
      warn(E.columnStep(t.a,r.column.steps).right?'Впиши простой делитель справа.':'Впиши частное слева.');
      return;
    }
    P.check(id,r);
    if(r.marks[r.i]){task();scrollFeedback()}
    else showColumnStep(t);
  }
  function formula(t){
    if(t.id==='factors')return columnBoard();
    if(t.id==='gcd'||t.id==='lcm')return pairWork(t);
    return `<div class="target">${t.a}${t.b?` <span>и</span> ${t.b}`:''}</div>`;
  }
  function describe(t){
    const mode=E.byId[t.id].mode;
    if(mode==='rules')return 'Отметь все подходящие варианты.';
    return '';
  }
  function choices(t,solved){
    if(t.id==='factors')return '';
    const mode=E.byId[t.id].mode,disabled=solved?'disabled':'';
    if(mode==='number'){
      return `<label class="number-entry"><span>${E.byId[t.id].label} (${t.a}, ${t.b}) =</span>
      <input maxlength="4" type="text" pattern="[0-9]*" inputmode="numeric" enterkeyhint="done" autocomplete="off" aria-label="${solved?'Правильный ответ':'Твой ответ'}" placeholder="?" value="${solved?E.solution(t)[0]:r.ans[0]??''}" ${disabled}></label>`;
    }
    const s=E.solution(t);
    const buttons=t.options.map(x=>{
      const label=mode==='rules'&&x===0?'Ни на одно':mode==='kind'?E.kindLabels[x]:String(x);
      const selected=r.ans.includes(x);
      const state=solved?(s.includes(x)?'right':selected?'wrong':''):selected?'selected':'';
      const attr=`aria-pressed="${selected}"`;
      return `<button type="button" class="option ${state} ${x===0?'special':''}" data-value="${x}" ${attr} ${disabled}>${label}</button>`;
    }).join('');
    return `<div class="choices ${mode} ${t.id}">${buttons}</div>`;
  }
  function feedback(t){
    if(t.id==='factors')return columnFeedback(t);
    const mark=r.marks[r.i];
    if(mark==='first'||mark==='help'){
      const detail=mark==='help'||E.byId[t.id].mode==='rules'||['primes','gcd','lcm'].includes(t.id);
      return `<div class="feedback correct"><b>${icon('done',18)}${mark==='first'?'Верно!':'Теперь верно!'}</b>${detail?`<span>${C.explain(t)}</span>`:''}</div>`;
    }
    if(mark==='shown'){
      let prior='';
      if(t.id==='gcd'||t.id==='lcm'){
        const v=E.checkWork(t,r.sentRows,r.ans);
        prior=v.index<2&&r.sentRows
          ?(E.correct(t,r.ans)?'Ответ верный. ':'')+`Проверь разложение числа ${v.index===0?t.a:t.b}.`
          :`Твой ответ — ${r.ans[0]}.`;
      }
      return `<div class="feedback shown"><b>Разберём ответ</b>${prior?`<span>${prior}</span>`:''}<strong>${C.displayAnswer(t)}</strong><span>${C.explain(t)}</span></div>`;
    }
    if(r.help){
      const verdict=previousCheck(t);
      const rowHint=verdict&&verdict.index<2?C.workHint(t,verdict):'';
      const specific=rowHint||C.hint(t,r.tried);
      const extra=!rowHint&&verdict?.index===2?C.factorTip(t):'';
      return `<div class="feedback hint"><b>${icon('hint',18)}${r.errors?'Попробуй ещё раз':'Подсказка'}</b><span>${specific}${extra?' '+extra:''}</span></div>`;
    }
    return '';
  }
  function task(){
    if(r.i===r.tasks.length){summary();return}
    const t=r.tasks[r.i],s=E.byId[t.id], solved=!!r.marks[r.i];
    const label=id==='mix'?'Микс · '+s.label:s.title;
    const hintText=solved?'':describe(t);
    const column=t.id==='factors';
    const prompt=column?`Разложи ${t.a} на простые множители`:s.question;
    const action=solved?(r.i===r.tasks.length-1?'Итоги':'Дальше'):'Проверить';
    page.innerHTML=`<div class="lesson${column?' column-task':''}">${trainerHead()}
      <div class="surface">
        <div class="lesson-bar"><span>${label}</span><button class="restart" title="Начать заново" aria-label="Начать заново" data-do="reset">${icon('again',18)}</button></div>
        ${timeline()}
        <section class="board">
          <h1 tabindex="-1">${prompt}</h1>
          ${formula(t)}
          ${hintText?`<p class="instruction">${hintText}</p>`:''}
          ${choices(t,solved)}
        </section>
        <div role="status" aria-live="polite" class="response">${feedback(t)}</div>
        <p class="warn" role="alert" hidden></p>
        <div class="actions">
          ${!solved&&(column||!r.help)?`<button class="hint-btn" data-do="hint">${icon('hint',20)}Подсказка</button>`:'<span></span>'}
          <button class="primary" data-do="confirm">${action}</button>
        </div>
      </div>
      <p class="foot">${r.review?'Повторение не меняет результат основной серии.':r.help?'Задание с подсказкой можно повторить в конце серии.':'Для зачёта реши все 15 заданий с первой попытки без подсказок.'}</p>${note()}</div>`;
    if(column)drawColumn(t);
    if(solved)setFocus($('[data-do="confirm"]'));
    else if(column&&matchMedia('(pointer:fine)').matches)setFocus($('#column-entry'));
    else if(s.mode==='number'){
      const v=previousCheck(t);
      const position=v?.index??(r.rows[0]?r.rows[1]?2:1:0);
      if(v&&v.index<2&&r.rows[v.index]===r.sentRows[v.index])$('#work-'+v.index).setAttribute('aria-invalid','true');
      if(matchMedia('(pointer:fine)').matches)focusEntry(position);
      else setFocus($('.board h1'));
    }
    else setFocus($('.board h1'));
  }
  function scrollFeedback(){
    const el=$('.response');
    const buttons=$('.actions');
    if(!el||!buttons)return;
    const bottom=buttons.getBoundingClientRect().bottom;
    if(bottom>window.innerHeight-12){
      window.scrollBy({top:Math.max(0,Math.min(el.getBoundingClientRect().top-15,bottom-window.innerHeight+20)),behavior:'instant'});
    }
  }
  function clearWarn(){const w=$('.warn');if(w){w.hidden=true;w.textContent=''}}
  function warn(text){const w=$('.warn');if(w){w.hidden=false;w.textContent=text;scrollFeedback()}}
  function modify(next){
    clearWarn();r.ans=next;P.keep(id,r);
    for(const b of $$('[data-value]')){
      const on=next.includes(Number(b.dataset.value));b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
    }
  }
  function select(n){
    if(!r||r.marks[r.i])return;
    const t=r.tasks[r.i],a=r.ans,mode=E.byId[t.id].mode;
    if(!t.options.includes(n))return;
    if(mode==='kind')modify([n]);
    else if(a.includes(n))modify(a.filter(x=>x!==n));
    else if(mode==='rules')modify(n===0?[0]:[...a.filter(x=>x!==0),n]);
    else modify([...a,n]);
  }
  function confirm(){
    if(r.i>=r.tasks.length)return;
    if(r.marks[r.i]){P.advance(id,r);task();top();return}
    const current=r.tasks[r.i];
    if(current.id==='factors'){confirmColumn(current);return}
    if(E.byId[current.id].mode==='number'){
      const v=E.checkWork(current,r.rows,r.ans);
      if(!v.complete){focusEntry(v.index);warn(C.workHint(current,v));return}
    }
    if(!r.ans.length){
      const input=$('.number-entry input');if(input)setFocus(input);
      warn(input?'Впиши ответ.':'Сначала выбери ответ.');return;
    }
    P.check(id,r);task();scrollFeedback();
  }
  root.addEventListener('input',e=>{
    if(!r||r.marks[r.i])return;
    const el=e.target;
    if(el.matches('#column-entry')){
      clearWarn();
      if(!/^\d{0,3}$/.test(el.value)){
        el.value=r.column.draft;
        warn('Введи одно число, не больше трёх цифр.');return;
      }
      el.removeAttribute('aria-invalid');
      r.column.draft=el.value;
      P.keep(id,r);return;
    }
    if(el.matches('[data-row]')){
      const index=Number(el.dataset.row),raw=el.value;
      const clean=raw.replace(/[×⋅✕*xхXХ.]/gu,'·');
      if(clean!==raw){
        const p=el.selectionStart;el.value=clean;el.setSelectionRange(p,p);
      }
      el.removeAttribute('aria-invalid');clearWarn();
      r.rows[index]=clean;P.keep(id,r);return;
    }
    if(!el.matches('.number-entry input'))return;
    if(!/^[0-9]{0,4}$/.test(el.value)){
      el.value='';r.ans=[];P.keep(id,r);warn('Введи целое число цифрами от 0 до 9.');return;
    }
    clearWarn();r.ans=el.value?[Number(el.value)]:[];P.keep(id,r);
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('[data-row]')){
      e.preventDefault();
      if(!e.repeat&&!e.target.readOnly)focusEntry(Number(e.target.dataset.row)+1);
      return;
    }
    if(e.key==='Enter'&&e.target.matches('.number-entry input, #column-entry')){e.preventDefault();if(!e.repeat)confirm()}
    else if(e.key==='Enter'&&e.repeat)e.preventDefault();
  });
  page.addEventListener('mousedown',e=>{
    if(e.target.closest('[data-insert]')||($('#column-entry')&&e.target.closest('.actions button')))e.preventDefault();
  });
  page.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled||dialog.open)return;
    const cmd=button.dataset.do;
    if(cmd==='profile'){profile();return}
    if(!r)return;
    if(cmd==='reset'){confirmNew();return}
    if(cmd==='review'){fresh(true);return}
    if(cmd==='new'){fresh();return}
    if(cmd==='confirm'){confirm();return}
    if(r.marks[r.i]||r.i>=r.tasks.length)return;
    if(button.dataset.insert!==undefined){addSymbol(Number(button.dataset.insert));return}
    if(cmd==='hint'){
      r.help=true;
      const t=r.tasks[r.i];
      if(t.id==='factors'){
        r.column.hint=true;P.keep(id,r);showColumnStep(t);
      }else{P.keep(id,r);task();scrollFeedback()}
      return;
    }
    if(button.dataset.value!==undefined)select(Number(button.dataset.value));
  });
  mount.refresh=route;
  window.addEventListener('hashchange',route);
  route();
}

const fontStyle=document.createElement('style');
fontStyle.textContent="@font-face{font-family:'MK Manrope';font-display:swap;font-style:normal;font-weight:400;src:url('data:font/woff;base64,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') format('woff')}\n@font-face{font-family:'MK Manrope';font-display:swap;font-style:normal;font-weight:700;src:url('data:font/woff;base64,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') format('woff')}";
document.head.append(fontStyle);
const mount=document.getElementById('mk-prep');
startTrainers(mount, ":host{\n  --paper:#f8f7f3;--ink:#271e41;--violet:#49318c;--muted:#6b637d;--soft:#f1edfc;--line:#e4dfec;\n  --gold:#ffd354;--green:#14664e;--shadow:0 2px 3px #31215103,0 6px 16px #30194504;\n  display:block;font:400 1rem/1.45 'MK Manrope',system-ui,sans-serif;color:var(--ink);\n  text-align:left;-webkit-tap-highlight-color:transparent;text-size-adjust:100%;-webkit-text-size-adjust:100%;\n}\n*{box-sizing:border-box}\n[hidden]{display:none!important}\nh1,h2,p{margin:0}\na,button,input{font:inherit;color:inherit;line-height:inherit}\nbutton,a{cursor:pointer;touch-action:manipulation;text-decoration:none}\nbutton{border:0;background:none;padding:0}\nbutton:disabled{cursor:default;opacity:1}\ninput,button,dialog{border-radius:0}\n:focus-visible{outline:3px solid #a36900;outline-offset:3px}\nh1:focus{outline:none}\nsvg{display:block;flex-shrink:0}\nbutton,a,input{transition:background .16s ease, box-shadow .16s ease, border-color .16s ease, transform .16s ease}\nbutton:active:not(:disabled),a:active{transform:translateY(1px)}\n.page{width:100%;max-width:1080px;margin:auto}\n.solo{padding:24px 24px 34px;padding-top:max(24px,env(safe-area-inset-top));padding-bottom:max(34px,env(safe-area-inset-bottom))}\nheader,.brand,.profile,.menu-head,.step,.mix,.mix-action,.meter>div,.back,.meta,.lesson-bar,.progress-label,.actions,.primary,.secondary,.hint-btn,.number-entry,.caption,.summary-actions,.feedback b,.breakdown,.head-controls,.factorline,.expression,.formula-answer{display:flex;align-items:center}\nheader,.menu-head,.meter>div,.lesson-bar,.progress-label,.actions{justify-content:space-between}\n.brand{font-size:1.45rem;font-weight:700;letter-spacing:-.05em;gap:12px}\n.brand img{border-radius:13px;width:44px;height:44px}\n.profile,.back{border-radius:24px;background:white;border:1px solid var(--line);font-size:.925rem;color:var(--violet);font-weight:700;gap:10px;justify-content:center;min-height:44px;padding:8px 17px}\n.profile span{max-width:15ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.profile svg:last-child{opacity:.64;margin-left:4px}\n.menu-head{margin:34px 0 25px;align-items:flex-end;gap:24px}\n.menu-head h1{font-size:clamp(2rem,4.4vw,3rem);letter-spacing:-.052em;line-height:1.13}\n.menu-head p,.mix p{font-size:1rem;color:#615971;margin-top:12px;line-height:1.45}\n.head-controls{gap:20px;align-items:flex-end}\n.meter{flex-shrink:0;min-width:175px;margin-bottom:4px}\n.meter>div:first-child{font-size:.9rem;font-weight:700;gap:16px}\n.meter strong{color:var(--violet);font-size:1.025rem}\n.meter-track{gap:4px;margin-top:8px}\n.meter-track span{height:8px;background:#e1dbed;border-radius:4px;flex:1}\n.meter-track .filled{background:var(--violet)}\n.topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}\n.topic{position:relative;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;gap:12px;isolation:isolate;overflow:hidden;background:white;\n  border:1px solid var(--line);border-radius:22px;min-height:155px;padding:19px 21px 22px;box-shadow:var(--shadow)}\n.step{gap:9px;color:#78619c;line-height:1.1;font-size:.925rem;font-weight:700;min-height:23px}\n.step small{font-size:.805rem;letter-spacing:-.01em;line-height:1.15;background:#f2ecff;color:#4b3483;padding:4px 8px;border-radius:8px}\n.topic-name{max-width:65%}\n.topic h2,.mix h2{font-size:clamp(1.15rem,1.9vw,1.345rem);font-weight:700;line-height:1.18;letter-spacing:-.035em;text-wrap:pretty}\n.topic p{margin-top:5px;color:var(--muted);font-size:.935rem;line-height:1.25;font-weight:400}\n.art{position:absolute;width:37%;right:3.5%;bottom:16%;z-index:-1;overflow:visible}\n.featured{color:white;background:var(--violet);border-color:var(--violet);box-shadow:0 6px 16px #49318c14}\n.featured .step{color:var(--gold)}\n.featured .step small{background:#ffda69;color:#341f66}\n.featured:not(:first-child) .art{background:#fcfbff;border-radius:17px;width:34%;padding:5px}\n.featured p{color:#f3eefc}\n.tick{display:grid;place-items:center;background:var(--green);width:23px;height:23px;border-radius:50%;color:white}\n.mastered .step small{background:#e5f6ef;color:var(--green)}\n.mix{margin-top:15px;padding:16px 21px;gap:16px;border:1px solid #e1d8f5;border-radius:21px;color:#3b266e;background:#eee8fb}\n.mix-icon,.restart,.close,.undo{display:grid;place-items:center;flex-shrink:0}\n.mix-icon{width:48px;height:48px;border-radius:15px;background:#fff;color:var(--violet)}\n.mix p{font-size:.94rem;margin-top:3px;color:#574977}\n.mix-action{margin-left:auto;justify-content:center;gap:9px;background:var(--gold);color:#322052;border-radius:14px;min-height:44px;min-width:127px;padding:9px 16px;font-weight:700}\n.inner-title{font-size:1.6rem;letter-spacing:-.04em}\n.inside .menu-head{margin-top:4px}\n.inside .head-controls{align-items:center}\n.inside .menu-head p{margin-top:6px;max-width:54ch}\n.inside .mix{margin-bottom:26px}\n.storage{text-align:center;color:#8d4600;background:#fff2ca;font-size:.94rem;border-radius:14px;margin:12px auto;padding:10px}\n.lesson{max-width:720px;margin:auto}\n.task-head{margin:0 0 17px;gap:10px}\n.meta{gap:16px;font-size:.9rem;font-weight:700;color:var(--muted)}\n.meta span{max-width:24ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.meta time{font-weight:400}\n.surface{background:#fff;box-shadow:0 5px 25px #42236108;border-radius:26px;border:1px solid var(--line);padding:22px 34px 28px}\n.lesson-bar{font-size:1.18rem;line-height:1.25;gap:12px;color:var(--violet);font-weight:700;letter-spacing:-.025em}\n.restart,.close,.undo{width:42px;height:42px;border-radius:50%;color:var(--violet);background:#f4f1fb}\n.progress-label{font-size:.93rem;color:var(--muted);gap:10px;margin-top:12px}\n.progress-label b{color:var(--ink);margin-left:3px}\n.timeline{display:flex;gap:4px;margin-top:9px}\n.timeline span{flex:1;max-width:58px;height:7px;background:#ede9f4;border-radius:4px}\n.timeline span.block{margin-left:8px}\n.timeline .first{background:var(--violet)}\n.timeline .now{background:var(--gold)}\n.timeline .help{background:#ae98e9}\n.timeline .shown{background:repeating-linear-gradient(130deg,#d49945 0 4px,#ffdb8d 4px 7px)}\n.board{text-align:center;margin:32px auto 0}\n.board h1,.summary h1{font-size:clamp(1.35rem,3.8vw,1.8rem);line-height:1.24;letter-spacing:-.037em;text-wrap:balance}\n.target,.expression{color:var(--violet);font-weight:700;font-size:clamp(3.2rem,7vw,4.3rem);line-height:1.1;letter-spacing:-.04em;margin:12px auto 25px}\n.target span{font-size:.65em;color:#7864ad;margin:0 3px}\n.instruction,.factorrows small{font-size:.98rem;color:#625775;line-height:1.4;margin:0 auto 15px;max-width:46ch;text-wrap:balance}\n.target+.instruction{margin-top:-11px}\n.choices{display:grid;gap:12px;max-width:490px;margin:0 auto}\n.by-what{white-space:nowrap}\n.choices.kind{grid-template-columns:repeat(2,1fr)}\n.choices.rules{grid-template-columns:repeat(3,1fr);max-width:415px}\n.choices.rules-39{grid-template-columns:repeat(2,1fr)}\n.choices.product{grid-template-columns:repeat(6,1fr)}\n.choices .special{grid-column:1/-1}\n.option{position:relative;font-size:1.5rem;line-height:1.2;font-weight:700;color:#392664;border:1.5px solid #ded5ee;border-radius:15px;min-width:0;min-height:59px;background:#faf9fe;padding:8px}\n.kind .option,.rules .special{font-size:1.1rem}\n.option.selected{background:var(--violet);border-color:var(--violet);color:white;box-shadow:0 2px 0 #291961}\n.option.right{background:#e4f7ef;border:2px solid #53a98a;color:#125a46}\n.option.wrong{background:#fff4e5;border:2px dashed #ca793d;color:#904319;text-decoration:line-through}\n.expression{font-size:2rem;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;min-height:65px;margin:22px auto 19px}\n.expression>b{font-size:2.6rem}\n.formula-answer{gap:6px;justify-content:center;flex-wrap:wrap}\n.formula-answer button:not(.undo),.final-factor,.empty-answer{display:grid;place-items:center;min-width:37px;min-height:46px;background:#ede6fd;border-radius:11px;font-size:1.35rem;line-height:1;padding:4px 7px}\n.empty-answer{background:#faf9fc;border:2px dashed #b5a2dd;min-width:75px}\n.undo{background:none;margin-left:2px}\n.undo:disabled{opacity:.45}\n.factorrows{margin:18px auto 20px;display:grid;justify-items:center;gap:12px}\n.factorline{gap:7px;font-size:1.3rem;font-weight:700;color:var(--violet);margin:5px 0}\n.factorline b{width:2.2ch;text-align:right}\n.factorline i{font-style:normal;color:#7a669e}\n.factor{border-radius:9px;min-width:34px;min-height:38px;line-height:38px;background:#ede8fa;padding:0 5px}\n.factor.match{background:#ffdd7b;color:#382069}\n.factorrows small{margin:0;font-size:.9rem}\n.number-entry{font-weight:700;justify-content:center;gap:12px;font-size:1.55rem;letter-spacing:-.025em}\ninput{display:block;color:var(--ink);background:#fbfaff;border:2px solid #dcd1f2;border-radius:14px;min-width:0;padding:13px 15px;outline:none}\ninput:focus{background:white;border-color:#785abb;outline:none;box-shadow:0 0 0 3px #7455ca1c}\n.number-entry input{max-width:115px;text-align:center;padding:9px 5px;font-weight:700;line-height:1.35;font-size:1.6rem}\n.actions{gap:14px;margin-top:28px}\n.primary,.secondary,.hint-btn,.text-btn{justify-content:center;font-size:1.04rem;gap:9px;font-weight:700;border-radius:15px;min-height:52px;padding:12px 22px;line-height:1.3;letter-spacing:-.01em}\n.primary{background:var(--gold);color:#301d56}\n.secondary,.hint-btn{background:var(--soft);color:var(--violet)}\n.text-btn{color:var(--violet);display:block;text-align:center}\n.actions .primary{min-width:174px}\n.foot{font-size:.94rem;color:var(--muted);text-align:center;line-height:1.42;margin:16px auto;text-wrap:balance}\n.response:not(:empty){margin-top:21px}\n.feedback{border-radius:15px;font-size:1rem;line-height:1.45;padding:14px 18px;display:grid;gap:4px;overflow-wrap:anywhere}\n.feedback b{gap:7px;font-size:1.06rem}\n.feedback.correct{background:#e7f7ef;color:#13583f}\n.feedback.hint,.feedback.shown{background:#fff6d8;color:#654414}\n.feedback strong{font-size:1.16rem;color:#422e13}\n.warn{font-weight:700;color:#914601;margin-top:16px;text-align:center}\n.summary{text-align:center;padding:38px 28px 25px}\n.summary h1{font-size:2rem}\n.summary p{margin:14px auto;max-width:42ch}\n.caption{justify-content:center;color:var(--violet);font-weight:700;margin-bottom:14px}\n.score{color:var(--violet);font-size:4rem;font-weight:700;line-height:1.1;letter-spacing:-.05em;margin:20px auto 8px}\n.score span{font-size:2rem;letter-spacing:-.025em}\n.breakdown{align-items:center;justify-content:center;gap:9px;flex-wrap:wrap;margin-top:20px}\n.breakdown span{background:var(--soft);color:var(--violet);padding:8px 14px;border-radius:12px}\n.summary-actions{max-width:350px;flex-direction:column;align-items:stretch;gap:10px;margin:27px auto 0}\ndetails{margin:16px auto;max-width:410px;border-radius:15px;text-align:left;background:#f9f8fc}\nsummary{cursor:pointer;font-weight:700;color:var(--violet);padding:12px 16px}\nul{list-style:none;padding:0 16px 10px;margin:0}\nli{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line);padding:9px 0}\nli b{flex-shrink:0}\ndialog{background:white;border:none;max-height:90dvh;color:var(--ink);border-radius:24px;padding:30px;max-width:min(420px,94%);box-shadow:0 16px 50px #20104d25}\ndialog::backdrop{background:#1b102d66}\ndialog h2{margin:5px 33px 16px 0;letter-spacing:-.03em;line-height:1.2;font-size:1.45rem}\ndialog p{margin-bottom:18px;color:var(--muted)}\n.close{position:absolute;top:17px;right:17px;width:35px;height:35px}\ndialog button:not(.close),dialog input{width:100%;margin-top:12px}\ndialog .text-btn{margin:6px 0 0}\ndialog input{font-size:1.12rem}\n@media(hover:hover){\n  .topic:hover{transform:translateY(-3px);border-color:#b6a3dc;box-shadow:0 7px 19px #3e236412}\n  .mix:hover,.hint-btn:hover,.secondary:hover,.close:hover,.restart:hover,.profile:hover,.back:hover{background:#e7dffa;border-color:#c3b4df}\n  .option:hover:not(:disabled):not(.selected){background:#eee8fc;border-color:#987bd8}\n  .primary:hover,.mix:hover .mix-action{background:#ffdf72}\n  .text-btn:hover{text-decoration:underline}\n}\n@media(max-width:940px){\n  .topic{padding:16px;min-height:146px}\n  .topic-name{max-width:68%}\n  .topic h2{font-size:1.13rem}\n  .art{width:34%;right:2.5%}\n  .topic p{font-size:.87rem}\n  .inside .head-controls{flex-direction:column;gap:8px;align-items:flex-end}\n  .menu-head p{max-width:51ch}\n}\n@media(max-width:800px){\n  .solo{padding:20px 16px 26px}\n  .topics{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n  .topic{min-height:132px}\n  .topic h2{font-size:1.24rem}\n  .art{bottom:12%;width:35%;right:3.5%}\n  .menu-head{margin:22px 0 19px;gap:14px}\n  .meter{min-width:136px}\n  .meta span{max-width:17ch}\n  .mix{margin-top:12px}\n}\n@media(max-width:600px){\n  .solo{padding:16px 14px 24px;padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom))}\n  .brand{gap:9px;font-size:1.2rem}\n  .brand img{width:38px;height:38px;border-radius:11px}\n  .profile{font-size:.88rem;min-height:42px;gap:7px;padding:7px 12px}\n  .profile span{max-width:10ch}\n  .profile svg:last-child{margin-left:0}\n  .menu-head{align-items:stretch;flex-direction:column;gap:14px;margin:24px 0 15px}\n  .menu-head h1{font-size:clamp(1.63rem,7.35vw,2.1rem)}\n  .menu-head p{font-size:.92rem;line-height:1.42;margin-top:8px}\n  .head-controls,.inside .head-controls{flex-direction:row;align-items:center;gap:16px}\n  .meter{display:flex;flex:1;align-items:center;margin-bottom:0;gap:14px;min-width:0}\n  .meter>div:first-child{font-weight:400;font-size:.86rem;gap:5px}\n  .meter strong{font-size:.9rem}\n  .meter-track{flex:1;margin:0;gap:3px}\n  .meter-track span{height:6px}\n  .inside .meter{display:block}\n  .inside .meter-track{margin-top:6px}\n  .topics{grid-template-columns:1fr;gap:10px}\n  .topic{padding:13px 15px 14px 17px;min-height:89px;border-radius:18px;gap:6px;justify-content:center}\n  .topic-name{max-width:68%}\n  .topic h2,.mix h2{font-size:1.13rem;line-height:1.18}\n  .topic p{margin-top:2px;max-width:21ch}\n  .step{font-size:.8rem;min-height:17px}\n  .tick{width:19px;height:19px}\n  .step small{font-size:.78rem;padding:3px 7px}\n  .topic .art,.topic.featured:not(:first-child) .art{width:min(28%,106px);right:4%;bottom:50%;transform:translateY(50%)}\n  .mix{padding:16px;gap:12px;margin-top:11px;border-radius:18px}\n  .mix-icon{width:40px;height:40px;border-radius:11px}\n  .mix p{font-size:.84rem;line-height:1.25}\n  .mix-action{font-size:.84rem;width:auto;min-width:42px;max-width:38%;padding:8px 11px;text-align:center;line-height:1.25}\n  .mix-action svg{display:none}\n  .meta{flex-direction:column;align-items:flex-end;line-height:1.3;gap:2px;font-size:.83rem}\n  .meta span{max-width:13ch}\n  .back{padding:8px 12px;font-size:.875rem;gap:7px}\n  .task-head{margin-bottom:13px}\n  .surface{border-radius:21px;padding:14px 16px 18px}\n  .lesson-bar{font-size:1.04rem}\n  .progress-label{font-size:.84rem;margin-top:9px}\n  .timeline{gap:3px}\n  .timeline span{height:6px}\n  .timeline span.block{margin-left:5px}\n  .board{margin-top:23px}\n  .board h1{font-size:1.3rem}\n  .target{margin:10px auto 20px}\n  .instruction{font-size:.91rem;line-height:1.4;margin-bottom:12px}\n  .choices{gap:8px}\n  .option{min-height:52px;border-radius:13px;padding:7px 3px;font-size:1.3rem}\n  .kind .option,.rules .special{font-size:.995rem}\n  .choices.product{grid-template-columns:repeat(3,1fr)}\n  .expression{gap:7px;font-size:1.52rem;margin:14px auto;min-height:48px}\n  .expression>b{font-size:2rem}\n  .formula-answer{gap:4px;font-size:1.14rem}\n  .formula-answer button:not(.undo),.final-factor{min-width:30px;min-height:40px;font-size:1.15rem}\n  .undo{width:35px}\n  .actions{margin-top:20px;gap:10px}\n  .actions button,.primary,.secondary,.text-btn{font-size:.97rem;min-height:49px;min-width:0;padding:11px 12px}\n  .actions .primary{flex:1;min-width:0}\n  .actions span:empty{display:none}\n  .number-entry{font-size:1.2rem;gap:9px}\n  .number-entry input{font-size:1.34rem;max-width:86px}\n  .factorline{gap:5px;font-size:1.15rem}\n  .factor{min-width:28px;min-height:34px;line-height:34px}\n  .factorrows{margin:12px auto;gap:5px}\n  .feedback{font-size:.95rem;line-height:1.4;padding:11px 14px}\n  .feedback b{font-size:.99rem}\n  .foot{font-size:.87rem;margin:13px auto 0}\n  .summary{padding-top:27px}\n  .summary h1{font-size:1.65rem}\n  .summary-actions{margin-top:18px}\n  .score{font-size:3.4rem}\n  dialog{padding:22px}\n}\n@media(max-width:365px){\n  .solo{padding-inline:10px}\n  .surface{padding-inline:12px}\n  .topic-name{max-width:71%}\n  .topic h2{font-size:1.03rem}\n  .profile span{max-width:8ch}\n  .profile{padding:7px 9px}\n  .mix{padding:14px 11px;gap:9px}\n  .mix-icon{display:none}\n  .menu-head h1{font-size:1.49rem}\n  .meter>div:first-child{font-size:.8rem}\n  .hint-btn{gap:5px}\n  .actions button{font-size:.93rem;padding:10px 8px}\n  .actions .primary{min-width:0}\n  .meta span{max-width:11ch}\n  .progress-label{font-size:.8rem}\n  .choices{gap:6px}\n  .factorline{gap:4px}\n  .factor{min-width:25px;padding:0 3px}\n  .option{font-size:1.18rem}\n}\n@media(prefers-reduced-motion:reduce){\n  *{transition:none!important}\n}\n.final-factor{background:#e4f7ef;color:#13583f}\n.number-entry input:disabled{color:#281d45;-webkit-text-fill-color:#281d45;opacity:1}\n\n/* Equal-width blank rows give no clues about how many factors are required. */\n.pair-work{width:min(100%,400px);margin:13px auto 18px;display:grid;gap:12px}\n.work-instruction{line-height:1.38;color:#53496b;font-size:1.03rem;text-wrap:balance;margin:0 0 7px}\n.work-row{display:grid;grid-template-columns:3.75rem minmax(0,1fr) 3.25rem;align-items:center;gap:10px}\n.work-row label{display:flex;align-items:center;justify-content:end;gap:9px;font-size:1.46rem;color:var(--violet);font-weight:700}\n.work-row label span{color:#82749c}\n.work-row input{width:100%;height:52px;padding:8px 11px;text-align:center;letter-spacing:.025em;font-size:1.36rem;font-weight:700;font-variant-numeric:tabular-nums}\n.work-row input[aria-invalid=true]{border-color:#c7842e;background:#fff9ed}\n.multiply{display:grid;place-items:center;min-height:52px;color:var(--violet);border-radius:14px;\n font-size:2.1rem;line-height:1;font-weight:700;border:1px solid #dcd1f2;background:#eee8fb}\n.multiply:hover{background:#e5dbff}\n.input-tip{font-size:.92rem;color:var(--muted);line-height:1.35}\n.checked .work-row{grid-template-columns:3.75rem minmax(0,1fr)}\n.checked .work-row input{background:#edfaf4;border-color:#c7e9db;color:var(--green)}\n.checked{margin-top:22px}\n.board:has(.pair-work) .number-entry{max-width:400px;margin-inline:auto;border-top:1px solid var(--line);padding-top:18px}\n@media(max-width:600px){\n  .pair-work{gap:9px;margin:12px auto 15px}\n  .work-instruction{font-size:.96rem;margin-bottom:5px}\n  .work-row{grid-template-columns:2.75rem minmax(0,1fr) 46px;gap:7px}\n  .checked .work-row{grid-template-columns:2.75rem minmax(0,1fr)}\n  .work-row label{gap:5px;font-size:1.24rem}\n  .work-row input{font-size:1.18rem;letter-spacing:0;padding:7px;height:48px}\n  .multiply{min-height:46px;font-size:1.9rem}\n  .input-tip{font-size:.87rem}\n  .board:has(.pair-work) .number-entry{padding-top:14px}\n}\n", mount?.dataset.logo||'./icons/matkarta-192.png');
})();
