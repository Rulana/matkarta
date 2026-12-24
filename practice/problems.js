/* Генератор заданий. Все сравнения и вычисления в целых числах. */
function createProblems(plan,cards){
 const list=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.floor(Math.random()*a.length)],r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
 const reduce=(p,q)=>[p/gcd(p,q),q/gcd(p,q)];
 const fraction=(p,q)=>q===1?String(p):p+'/'+q;
 function fmt(p,q,m=false){
  const [a,b]=reduce(p,q);
  return m&&a>b&&b>1?Math.floor(a/b)+' '+fraction(a%b,b):fraction(a,b);
 }
 const week=w=>plan.items.filter(t=>t.w===w).map(t=>t.id);
 const ids=plan.items.map(x=>x.id);
 const situations=[
 ['В рулоне','м ткани','На костюмы взяли','ткани','в рулоне','взяли','м'],
 ['В баке','л воды','Для полива использовали','воды','в баке','использовали','л'],
 ['На складе','кг риса','В столовую отправили','риса','на складе','отправили','кг'],
 ['В коробке','м ленты','На украшения взяли','ленты','в коробке','взяли','м'],
 ['В бидоне','л молока','Для выпечки использовали','молока','в бидоне','использовали','л'],
 ['В мешке','кг муки','Для теста взяли','муки','в мешке','взяли','кг']
 ];
 function example(id,i){
  const level=i<4?0:i<10?1:2;
  let d=r(3,[6,9,12][level]),a=r(1,d-1),b=r(1,d-1),k=r(2,level+4),e=r(2,5+2*level);
  let t={id,i,hint:cards[id]?.[1]||'',expr:'',desc:'',why:'',form:'int',answer:[]};
  function num(q,expr,correct,why,hint){
   Object.assign(t,{q,expr,answer:[correct],why});if(hint)t.hint=hint;return t
  }
  function options(q,expr,answer,opts,why,hint,order=false){
   const choices=[...new Set(opts.map(String))];
   t.options=order?choices:shuffled(choices);t.form='choice';
   return num(q,expr,t.options.indexOf(String(answer)),why,hint)
  }
  function ratio(q,expr,p,s,why,form='fraction'){
   const [u,v]=reduce(p,s);
   t.q=q;t.expr=expr;t.why=why;t.form=form;t.answer=[u,v];
   if(form==='mixed'){
    t.answer=[Math.floor(u/v),u%v,v];
    if(u%v===0){t.form='int';t.answer=[u]}
    else if(u<v){t.form='fraction';t.answer=[u,v]}
   }
   if(form==='fixed')t.answer=[p,s];
   return t
  }
  const ops=['<','=','>'];
  const proper=den=>pick(list(den-1).map(j=>j+1).filter(n=>gcd(n,den)===1));
  switch(id){
   case '2.1':case '2.2':{
    const j=id==='2.1'?pick([2,5,10]):pick([3,9]),n=r(10,110)*j+pick([0,r(1,j-1)]),z=n%j===0;
    return options('Делится ли число на '+j+' без остатка?',String(n),z?'Да':'Нет',['Да','Нет'],n+' = '+j+' × '+Math.floor(n/j)+(z?'':' + '+n%j)+'.',j===3||j===9?'Проверь сумму цифр.':'Посмотри на последнюю цифру.',true)}
   case '2.3':{
    const n=r(4,55),f=list(n).map(j=>j+1).find(x=>x>1&&n%x===0);
    return options('Какое это число?',String(n),n===f?'Простое':'Составное',['Простое','Составное'],n===f?'Только два делителя, 1 и '+n+'.':n+' = '+f+' × '+n/f+'.','У простого числа ровно два натуральных делителя.',true)}
   case '2.4':{
    const p=pick([2,3,5]),q=pick([2,3,5,7]),s=pick([2,3,5,7]),n=p*q*s;
    return options('Где разложение на простые множители?',String(n),`${p} × ${q} × ${s}`,[`${p} × ${q} × ${s}`,`${p*q} × ${s}`,`${p} × ${q} × ${s+2}`],`${n} = ${p} × ${q} × ${s}. Все множители простые.`,'Проверь произведение и каждый множитель.')}
   case '2.5':case '2.6':{
    const x=r(2,6)*k,y=pick([3,5,7,8].filter(n=>n*k!==x))*k,g=id==='2.5',v=g?gcd(x,y):lcm(x,y);
    return num(g?'Найди НОД':'Найди НОК',x+' и '+y,v,g?`${x} = ${v} × ${x/v}, ${y} = ${v} × ${y/v}. Наибольший общий делитель равен ${v}.`:`${x} × ${v/x} = ${y} × ${v/y} = ${v}. Это первое общее кратное.`,g?'Найди наибольшее число, на которое делятся оба числа.':'Ищи первое общее число среди кратных этих чисел.')}
   case '3.1':t.bars=[d,1];return ratio('Какую долю выделили?','',1,d,`Одна из ${d} равных частей — 1/${d}.`);
   case '3.2':return num('Назови числитель',fraction(a,d),a,'Над чертой записано число '+a+'.');
   case '3.4':t.axis=[d,a];return ratio('Запиши координату точки','',a,d,`От 0 до 1 число шагов равно ${d}. До точки — ${a}. Координата ${a}/${d}.`);
   case '3.8':{
    a=pick([a,d,d+a]);const arr=['Правильная','Неправильная'];
    return options('Определи вид дроби',fraction(a,d),arr[+(a>=d)],arr,a+' '+ops[Math.sign(a-d)+1]+' '+d+'. Дробь '+arr[+(a>=d)].toLowerCase()+'.',null,true)}
   case '3.9': t.bars=[d,d*k+a];return ratio('Запиши смешанное число','',d*k+a,d,`Целых — ${k}, ещё ${a}/${d}.`,'mixed');
   case '3.10':return ratio('Выдели целую часть',fraction(k*d+a,d),k*d+a,d,`${k*d+a} = ${k} × ${d} + ${a}.`,'mixed');
   case '3.11':return ratio('Запиши неправильную дробь',k+' '+fraction(a,d),k*d+a,d,`${k} × ${d} + ${a} = ${k*d+a}. Знаменатель равен ${d}.`,'fixed');
   case '4.2':{
    const f=fraction(a,d),g=fraction(a*k,d*k);
    if(i%3===0)return options('Найди равную дробь',f,g,[g,fraction(a*k,d),fraction(a,d*k)],`Оба числа умножили на ${k}. Получили ${g}.`);
    const top=i%3===1;
    return num(top?'Найди пропущенный числитель':'Найди пропущенный знаменатель',i%2?`${f} = ${top?'?/'+(d*k):(a*k)+'/?'}`:`${g} = ${top?'?/'+d:a+'/?'}`,i%2?(top?a*k:d*k):(top?a:d),`${f} = ${g}. Числитель и знаменатель изменились в ${k} раз.`)}
   case '4.3':{
    const D=d*k;
    if(i<3)return num('На какое число умножить числитель и знаменатель?',`${a}/${d} = ?/${D}`,k,`${D} : ${d} = ${k}.`);
    return num('Запиши недостающий числитель',`${a}/${d} = ?/${D}`,a*k,`${D} : ${d} = ${k}. Числитель равен ${a} × ${k} = ${a*k}.`)}
   case '4.4':a=proper(d);return ratio('Сократи дробь до конца',fraction(a*k,d*k),a,d,`Делим оба числа на ${k}. Получаем ${a}/${d}.`,'reduced');
   case '4.5':{
    a=proper(d);const z=pick([1,k]),p=a*z,q=d*z;
    if(i%3===2)return options('Выбери несократимую дробь','',fraction(a,d),[fraction(a,d),fraction(a*k,d*k),fraction((a+1)*2,(d+1)*2)],`НОД(${a}, ${d}) = 1.`);
    return options('Можно ли сократить дробь?',fraction(p,q),z>1?'Да':'Нет',['Да','Нет'],`НОД(${p}, ${q}) = ${z}. `+(z>1?'Раздели оба числа на него.':'Дробь несократимая.'),null,true)}
  }
  const pair=(multiple=false)=>{
   const pool=multiple?[[2,4],[3,6],[4,8],[3,9],[5,10],[4,12],[2,6]]:[[3,4],[4,6],[6,9],[5,6],[4,10],[6,8],[3,5],[8,12],[5,8],[9,12],[7,4],[6,10]];
   [d,e]=pick(pool);if(Math.random()<.5)[d,e]=[e,d];a=proper(d);b=proper(e)
  };
  if(['4.6','4.7','4.8','5.5','5.6','5.9'].includes(id)){
   pair(i<4&&id!=='5.9');
   if(id==='4.8'&&i%5===3){e=2*d;b=2*a}
   let L=lcm(d,e),u=a*L/d,v=b*L/e;
   if(id==='5.9'&&u>v||id==='5.5'&&i%2===1&&u<v){[d,e,a,b,u,v]=[e,d,b,a,v,u]}
   let x=fraction(a,d),y=fraction(b,e);
   const detail=`Общий знаменатель ${L}. ${x} = ${u}/${L}, ${y} = ${v}/${L}.`;
   if(id==='4.6')return num('Найди наименьший общий знаменатель',x+' и '+y,L,`${d} × ${L/d} = ${e} × ${L/e} = ${L}.`);
   if(id==='4.7'){
    t.q='Приведи обе дроби к наименьшему общему знаменателю';t.expr=x+' и '+y;t.form='pair';t.answer=[u,L,v,L];t.why=detail;return t
   }
   if(id==='4.8')return options('Выбери знак сравнения',x+' ? '+y,ops[Math.sign(u-v)+1],ops,detail+' '+u+' '+ops[Math.sign(u-v)+1]+' '+v+'.',null,true);
   const sub=id==='5.9'||id==='5.5'&&i%2===1;
   let A=id==='5.5'?0:r(2,6),B=A?r(1,A-1):0;
   const val=(A+(sub?-B:B))*L+u+(sub?-v:v),ans=fmt(val,L,true);
   let why=detail+' ';
   if(id==='5.9')why+=`Занимаем единицу. ${A} ${u}/${L} = ${A-1} + ${L+u}/${L}. `;
   if(id==='5.6'&&u+v>=L)why+='В дробной части получилась ещё одна единица. ';
   const expr=(A?A+' ':'')+x+(sub?' − ':' + ')+(B?B+' ':'')+y;
   return ratio(sub?'Вычти':'Сложи',expr,val,L,why+expr+' = '+ans+'.',A?'mixed':'fraction')
  }
  if(id==='5.1'||id==='5.2'){
   const sub=id==='5.2';
   if(sub){a=r(2,d-1);b=r(1,a-1)}else if(i<6){a=r(1,d-2);b=r(1,d-1-a)}
   const p=sub?a-b:a+b,op=sub?'−':'+';
   return ratio(sub?'Вычти дроби':'Сложи дроби',`${a}/${d} ${op} ${b}/${d}`,p,d,`${a} ${op} ${b} = ${p}. Получаем ${p}/${d}.`)
  }
  if(id==='5.3'){
   const w=i<4?1:r(2,9);
   return ratio('Вычти дробь',`${w} − ${a}/${d}`,w*d-a,d,`Единица равна ${d}/${d}. После вычитания останется ${d-a}/${d} и ещё целых — ${w-1}.`,'mixed')
  }
  if(id.startsWith('6.')){
   d=r(2,level+5);e=r(2,level+5);a=proper(d);b=proper(e);
   if(id==='6.4'){
    const [p,q,h,j]=pick([[2,3,5,7],[3,5,2,7],[2,7,3,5],[3,4,5,7],[5,6,7,11],[3,5,7,8],[2,5,3,7],[4,7,3,5]]);
    const m=pick([2,3,4,5].filter(x=>gcd(x,p*j)===1));
    const x=fraction(p,q*m),y=fraction(h*m,j),first=`${x} × ${y}`,reduced=`${p}/${q} × ${h}/${j}`;
    if(i<5)return num('На какое наибольшее число можно сократить '+q*m+' и '+h*m+'?',first,m,`НОД(${q*m}, ${h*m}) = ${m}. После сокращения получаем ${reduced}.`);
    return ratio('Сократи множители и вычисли',first,p*h,q*j,`Делим ${q*m} и ${h*m} на ${m}. ${reduced} = ${fmt(p*h,q*j)}.`)
   }
   if(id==='6.6'){
    if(i%4===0){a=r(2,18);d=1}else if(i>7&&i%2)a+=d*r(1,4);
    return ratio('Запиши обратное число',fmt(a,d,true),d,a,`${fraction(a,d)} × ${fraction(d,a)} = 1.`)
   }
   const div=id==='6.9'||id==='6.10';
   if(id==='6.3'&&i<4){e=1;b=r(2,8)}
   if(id==='6.5'){a+=d*r(1,3);if(i>2)b+=e*r(1,3)}
   if(id==='6.10'){a+=d*r(1,4);b+=e*r(1,4);if(i%3===0){a=r(2,10);d=1}else if(i%3===1){b=r(2,9);e=1}}
   const x=fmt(a,d,true),y=fmt(b,e,true),p=a*(div?e:b),q=d*(div?b:e);
   const product=`${fraction(a,d)} × ${fraction(div?e:b,div?b:e)}`;
   const exp=`${x} ${div?':':'×'} ${y}`;
   return ratio(div?'Выполни деление':'Выполни умножение',exp,p,q,(div?'Переворачиваем только делитель. ':'')+product+` = ${p}/${q}`+(gcd(p,q)>1?' = '+fmt(p,q):'')+'.')
  }
  if(id.startsWith('7.')){
   const [where,unit,act,what,place,verb,short]=pick(situations);
   const n=id==='7.4'?(i%3):Number(id[2])-1;
   const m=r(2,10),whole=d*m; a=proper(d);const part=a*m,f=fraction(a,d);
   const W=n===1?'?':whole,P=n===0?'?':part,F=n===2?'?':f;
   const story=[`${where} было ${whole} ${unit}. ${act} ${f} всего запаса. Сколько ${what} ${verb}?`,
    `${act} ${part} ${unit}. Это ${f} всего запаса. Сколько ${what} было ${place} сначала?`,
    `${where} было ${whole} ${unit}. ${act} ${part} ${unit}. Какую часть всего запаса ${verb}?`];
   if(n<3){
    t.desc=story[n];t.scheme=[`Всего · ${W} ${short}`,`Взяли · ${P} ${short}`,`Доля · ${F}`];
    const why=[`${whole} × ${f} = ${part} ${short}.`,`${part} : ${f} = ${whole} ${short}.`,`${part} : ${whole} = ${part}/${whole} = ${f}.`][n];
    if(id==='7.4'){
     const styles=['Найти часть','Найти целое','Найти долю в виде дроби'];
     return options('Определи тип задачи','',styles[n],styles,styles[n]+'. '+why,null,true)
    }
    if(n===2)return ratio('Запиши ответ несократимой дробью','',part,whole,why,'reduced');
    t.unit=short;return num('Реши задачу','',n===0?part:whole,why)
   }
   const z=r(2,5),base=d*z*r(2,5),taken=base*a/d,left=base-taken;
   const second=proper(z),h=second+'/'+z;
   const fromRest=i%3!==1,amount=fromRest?left*second/z:r(1,left-1);
   const end=left-amount;
   t.scheme=[`Было · ${base} ${short}`,`Сначала · ${f} запаса`,`Потом · ${fromRest?h+' остатка':amount+' '+short}`,`Осталось · ? ${short}`];
   t.desc=`${where} было ${base} ${unit}. Сначала ${verb} ${f} всего запаса, затем ещё ${fromRest?h+' остатка':amount+' '+unit}. Сколько ${what} осталось?`;
   t.unit=short;
   return num('Реши задачу в несколько действий','',end,`Сначала ${base} × ${f} = ${taken}. Осталось ${base} − ${taken} = ${left}. `+(fromRest?`Затем ${left} × ${h} = ${amount}. `:'')+`В конце ${left} − ${amount} = ${end} ${short}.`)
  }
  throw Error('Нет темы '+id)
 }

 const diagnostics='start',final='mix5',allowed=[diagnostics,...ids.filter(x=>+x[0]>=4),'mix2','mix3','mix4',final];
 function fresh(id,i,existing){
  let t;
  for(let n=0;n<40;n++){
   t=example(id,i);
   if(!existing.some(u=>u.id===id&&u.expr===t.expr&&u.desc===t.desc&&u.q===t.q&&JSON.stringify(u.options)===JSON.stringify(t.options)))break
  }
  return t
 }
 function tasks(unit){
  const out=[],add=(id,i)=>out.push(fresh(id,i,out));
  if(unit===diagnostics){for(let j of [1,9])shuffled(week(0)).forEach(id=>add(id,j))}
  else if(unit===final){
   // По три задания из каждой из пяти недель. Состав меняется при новом запуске.
   const bank=[[],...list(5).map(j=>shuffled(week(j+1)))];
   for(let j=0;j<3;j++)for(const w of shuffled([1,2,3,4,5]))add(bank[w].pop(),r(4,14))
  }else if(unit.startsWith('mix')){
   const pool=week(Number(unit.slice(-1)));
   while(out.length<15){
    const block=shuffled(pool);
    if(out.length&&block[0]===out.at(-1).id)[block[0],block[1]]=[block[1],block[0]];
    for(const id of block)if(out.length<15)add(id,r(3,14))
   }
  }else list(15).forEach(i=>add(unit,i));
  return out
 }
 function validate(t,fields){
  if(fields.length!==t.answer.length||fields.some(x=>x===''||x===null||!/^\d{1,5}$/.test(String(x))))return {warn:t.options?'Выбери ответ.':'Заполни все поля.'};
  const v=fields.map(Number),[u,d,n]=t.answer;
  if((['fraction','fixed','reduced','pair'].includes(t.form)&&(!v[1]||t.form==='pair'&&!v[3]))||t.form==='mixed'&&!v[2])return {warn:'Знаменатель не может равняться нулю.'};
  if(t.form==='fraction')return {ok:v[0]*d===u*v[1]};
  if(t.form==='mixed'){
   const same=(v[0]*v[2]+v[1])*n===(u*n+d)*v[2];
   if(same&&v[1]>=v[2])return {warn:'Значение верное. Выдели все целые. Попытка сохранена.'};
   return {ok:same};
  }
  if(t.form==='reduced'&&v[0]*d===u*v[1]&&gcd(v[0],v[1])>1)return {ok:false,detail:'Дробь равна исходной, но её ещё можно сократить. Найди общий делитель больше единицы.'};
  if(t.form==='pair'&&v[0]*d===u*v[1]&&v[2]*d===n*v[3]&&v[1]===v[3]&&v[1]!==d)return {ok:false,detail:'Оба значения верны. Найди наименьший общий знаменатель.'};
  return {ok:t.answer.every((x,j)=>x===v[j])}
 }
 const score=run=>run.marks.filter(x=>x==='first').length;
 function newRun(unit,review=null){
  return {unit,items:review||tasks(unit),i:0,marks:[],fields:[],help:false,review:!!review,attempt:null,message:''}
 }
 function check(s){
  if(s.marks[s.i]||s.i>=s.items.length)return;
  const t=s.items[s.i],z=validate(t,s.fields);
  if(z.warn)return z.warn;
  const sig=JSON.stringify(s.fields.map(Number));
  if(sig===s.attempt)return 'Этот ответ уже был. Измени его и проверь ещё раз.';
  if(z.ok)s.marks.push(s.help?'help':'first');
  else if(s.attempt||s.unit===diagnostics){
   s.marks.push('shown');s.fields=t.answer.map(String)
  }else{
   s.attempt=sig;s.help=true;s.message=z.detail||t.hint;
   if(t.options)s.fields=[];
   return
  }
  if(!s.review&&s.i===13&&s.unit!==final){
   const missed=s.marks.map((m,i)=>m==='first'?null:s.items[i]).filter(Boolean);
   if(missed.length){
    const x=pick(missed);
    s.items[14]=fresh(x.id,x.i,s.items)
   }
  }
 }
 function advance(s){
  if(!s.marks[s.i])return;
  s.i++;s.help=false;s.attempt=null;s.message='';s.fields=[]
 }
 return {example,validate,newRun,check,advance,score,week,allowed,gcd,fmt,tasks,ids}
}

