'use strict';
// node qa/warmup-test.js. No browser, test framework or network required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
global.window = global;
for (const file of ['plan','cards','problems','warmup-core']) {
  vm.runInThisContext(fs.readFileSync('practice/'+file+'.js','utf8'));
}
const problems = createProblems(MKPlan, MKCards);
const engine = createWarmup(MKPlan, MKCards, problems);
const {ids, map, basics, fresh, select, start, submit, retry, signature, day} = engine;
const base = Object.keys(basics);
const empty = () => ({studied:{}, skills:{}, runs:{}});
const now = new Date(2026, 1, 1, 12).getTime(), plus = d => now+d*86400000;
assert.equal(ids.length,37);
assert.deepEqual(Object.keys(map),ids);
for (const [j,id] of ids.entries()) {
  const prior = ids.slice(0,j);
  const links = map[id].flat();
  assert.ok(map[id][0].length);
  assert.equal(links.length,new Set(links).size);
  assert.ok(links.every(k=>base.includes(k)||prior.includes(k)));
  assert.ok(MKPlan.items[j].refs.every(k=>links.includes(k)),id);
  for (const known of [[], prior, prior.slice(0,2),prior.filter((_,i)=>i%3===0)]) {
    const list = select(id,known,empty(),now);
    assert.equal(new Set(list).size,3);
    assert.ok(list.every(k=>known.includes(k)||base.includes(k)));
    if (known.length) assert.equal(list[0],known.at(-1));
    const remaining = map[id][0].filter(k=>k!==list[0]&&(base.includes(k)||known.includes(k)));
    if(remaining.length) assert.ok(remaining.includes(list[1]));
  }
}
assert.deepEqual(select('5.5',ids,empty(),now).slice(0,2),['5.3','4.7']);
assert.equal(select('5.5',ids,{...empty(),skills:{'2.3':{review:true,due:day(now),level:0}}},now)[2],'2.3');
assert.equal(select('5.5',ids,{...empty(),skills:{'2.3':{due:day(now)-10,level:0}}},now)[2],'2.3');
assert.equal(select('5.5',ids,{...empty(),studied:{'4.4':now}},now)[0],'4.4');
console.log('37 prerequisite lists, prerequisites, old refs, chronological selection, interleaving and review OK');

// Recompute the result using the numbers visible in each prompt.
const numbers = s => (s.match(/\d+/g)||[]).map(Number);
function value(s) {
  const n=numbers(s);
  return n.length===1?n[0]:n.length===2?n[0]/n[1]:n[0]+n[1]/n[2];
}
function gcd(a,b) {while (b) [a,b]=[b,a%b];return a}
function prime(n) {for(let j=2;j*j<=n;j++) if(n%j===0)return false;return n>1}
function calculate(t) {
  const ex=t.expr||'', [a,b,c,d]=numbers(ex), input=numbers(t.q);
  const ops=['<','=','>'];
  const yes=z=>z?'Да':'Нет';
  switch(t.id) {
    case 'count':return t.dots;
    case 'compare':return ops[Math.sign(a-b)+1];
    case 'add':return a+b;
    case 'sub':return a-b;
    case 'div':return a/b;
    case 'mul':return a*b;
    case '2.1':case '2.2':return yes(a%input[0]===0);
    case '2.3':return prime(a)?'Простое':'Составное';
    case '2.4':{
      const solutions=t.options.filter(o=>numbers(o).every(prime)&&numbers(o).reduce((x,y)=>x*y)===a);
      assert.equal(solutions.length,1);return solutions[0];
    }
    case '2.5':return gcd(a,b);
    case '2.6':return a*b/gcd(a,b);
    case '3.1':case '3.9':return t.bars[1]/t.bars[0];
    case '3.2':return t.q.endsWith('числитель')?a:b;
    case '3.4':return t.axis[1]/t.axis[0];
    case '3.8':return a<b?'Правильная':'Неправильная';
    case '3.10':case '3.11':case '4.4':return value(ex);
    case '4.2':case '4.3':
      if(t.options) return t.options.find(x=>Math.abs(value(x)-a/b)<1e-8);
      return ex.endsWith('?')?b*c/a:a*c/b;
    case '4.5':return yes(gcd(a,b)>1);
    case '4.6':return b*d/gcd(b,d);
    case '4.7':{
      const l=b*d/gcd(b,d);
      return [a*l/b,l,c*l/d,l];
    }
    case '4.8':return ops[Math.sign(a*d-b*c)+1];
    case '6.6':return 1/value(ex);
    case '6.4':if(t.form==='int')return gcd(b,c);
      // otherwise multiply
    case '5.1':case '5.2':case '5.3':case '5.5':case '5.6':case '5.9':
    case '6.3':case '6.5':case '6.9':case '6.10':{
      const [x,y]=ex.split(/ [−+×:] /).map(value);
      return ex.includes('+')?x+y:ex.includes('−')?x-y:ex.includes('×')?x*y:x/y;
    }
    case '7.1':return value(t.scheme[0])*value(t.scheme[2]);
    case '7.2':return value(t.scheme[1])/value(t.scheme[2]);
    case '7.3':return value(t.scheme[1])/value(t.scheme[0]);
    case '7.4':return ['Найти целое','Найти часть','Найти долю в виде дроби'][t.scheme.findIndex(x=>x.includes('?'))];
    case '7.5':{
      const left = value(t.scheme[0])*(1-value(t.scheme[1]));
      return left-value(t.scheme[2])*(t.scheme[2].includes('/')?left:1);
    }
    default:throw Error(t.id);
  }
}
for(const id of [...base,...ids]) {
  const previous=[];
  for(let i=0;i<500;i++){
    const t=fresh(id,previous,i%4===0);
    assert.ok(!previous.slice(-2).includes(signature(t)),JSON.stringify(t));
    previous.push(signature(t));
    assert.ok(t.answer.every(v=>Number.isSafeInteger(v)&&v>=0));
    assert.ok(problems.validate(t,t.answer.map(String)).ok);
    assert.ok(problems.validate(t,[]).warn);
    const wrong=t.answer.slice();
    wrong[0]=t.options?(wrong[0]+1)%t.options.length:wrong[0]+1;
    assert.ok(!problems.validate(t,wrong.map(String)).ok);
    const [a,b,c]=t.answer;
    const expected=calculate(t);
    if(t.options) assert.equal(t.options[a],expected,JSON.stringify(t));
    else if(t.form==='pair')assert.deepEqual(t.answer,expected);
    else {
      const actual=c?a+b/c:b?a/b:a;
      assert.ok(Math.abs(actual-expected)<1e-8,JSON.stringify(t));
      if(t.form==='mixed')assert.ok(b<c);
      if(t.form==='reduced')assert.equal(gcd(a,b),1);
    }
    assert.ok(engine.title(id)&&engine.rule(id).every(Boolean)&&t.hint);
  }
}
console.log('21 500 generated tasks independently recomputed, blank and wrong answers checked');
function respond(s,r,ok,time=now,mastered=[]) {
  r.fields=r.task.answer.map(String);
  if(!ok)r.fields[0]=String(+r.fields[0]+1);
  return submit(s,r,mastered,time);
}
const stable=empty();
for(const [i,d] of [0,1,4,11,25,55].entries()){
  const time=plus(d);
  const r=start(stable,'5.5',ids,[],time);
  for(let j=0;j<3;j++)respond(stable,r,true,time);
  assert.equal(stable.skills['5.3'].due-day(time),[1,3,7,14,30,30][i]);
}
const r=start(stable,'5.5',ids,[],plus(85));
respond(stable,r,false,plus(85));
assert.equal(stable.skills['5.3'].level,4);
assert.ok(!stable.skills['5.3'].gap);
respond(stable,r,true,plus(85));
assert.equal(stable.skills['5.3'].level,4);
assert.equal(stable.skills['5.3'].due-day(plus(85)),1);
assert.ok(stable.skills['5.3'].history.at(-1).hint);
for(const mastered of [[],['5.5']]) {
  const s=empty();
  const a=start(s,'5.5',ids,mastered,now);
  respond(s,a,true);
  respond(s,a,false);
  assert.equal(a.mode,'assisted');
  respond(s,a,false);
  assert.equal(a.mode,'rule');
  retry(s,a);
  respond(s,a,false,now,mastered);
  if(mastered.length) assert.equal(a.mode,'optional');
  else {
    assert.equal(a.mode,'recover');
    assert.equal(start(s,'4.8',ids,[],now).block,'4.7');
    retry(s,a);
    respond(s,a,true);
    assert.ok(!start(s,'4.8',ids,[],now).block);
    assert.equal(a.index,2);
  }
}
console.log('Adaptive intervals, independent answers, one-off mistakes, critical, non-critical and cross-lesson recovery OK');
for(const k of [...ids,...base]){
  for(let i=0;i<100;i++){
    const t=fresh(k),next=fresh(k,[signature(t)],false,t);
    assert.notEqual(signature(t),signature(next));
    assert.equal(t.form,next.form,JSON.stringify([t,next]));
  }
}
console.log('4300 analogous tasks with changed numbers OK');

assert.equal(select('5.5',ids,{...empty(), practiceErrors:{'3.10':4}},now)[2],'3.10');
for(const k of ids) {
  const prerequisite=map[k][0][0];
  const state=empty();
  state.skills[prerequisite]={gap:true,review:true,history:[],errors:3,helps:1,misses:3,due:day(now),recent:[],level:0};
  const r=start(state,k,ids,[],now);
  assert.equal(r.block,prerequisite);
  retry(state,r);
  respond(state,r,true);
  assert.ok(!r.block);
  assert.ok(!engine.gap(state,k,[]));
}
console.log('All 37 lead prerequisites recover independently');
const fair=empty();
for(const [i,k] of ids.entries()) fair.skills[k]={last:now+i,due:day(now)+1,level:0,history:[{at:now}]};
const recalled=select('5.5',ids,fair,now)[2];
fair.skills[recalled].history.push({at:now},{at:now},{at:now});
assert.notEqual(select('5.5',ids,fair,now)[2],recalled);
