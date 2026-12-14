/* Общие подсказки для самостоятельной записи. Пустая клетка не считается ошибкой. */
const Steps=(()=>{
  const byId=id=>document.getElementById(id);
  const expr=p=>p.divisor?p.dividend+' : '+p.divisor:p.answer.split(' =')[0];
  const next=n=>{
    const route=n<9?'lesson/'+(n+1):n===9?'review':'home';
    const name=n<9?'К уроку '+(n+1):n===9?'К миксу':'К карте';
    const url=new URL((location.pathname.includes('/practice/')?'../':'./')+(location.protocol==='file:'?'index.html':'')+'#'+route,location.href);
    return '<p>Все 15 с первой попытки! '+(n<9?'Можешь перейти к следующему уроку.':'')+'</p><a class="stepNext" target="_top" href="'+url+'">'+name+'</a>';
  };
  function table(a,b,done=false){
    if (!done && a===3 && b===2) return 'Нарисуй три пары точек. В двух парах четыре точки. Сколько добавит ещё одна пара?';
    if (a===7 && b===6) return done?'Пять шестёрок — 30. Ещё две — 12. Вместе 30 + 12 = 42.':'Пять шестёрок — 30. Сколько добавят ещё две шестёрки?';
    if (a===3 && b===7 && !done) return 'Две семёрки — 14. Сколько получится, если добавить ещё одну?';
    const k=a>5?5:a-1;
    return done? a+' × '+b+' = '+(k*b)+' + '+((a-k)*b)+' = '+a*b+'.':
      'Сначала найди '+k+' × '+b+'. Сколько ещё надо прибавить, если осталось '+(a-k)+' × '+b+'?';
  }
  function multiply(answer,el,n){
    const [a,b,p]=answer.match(/\d+/g).map(Number);
    const row=el.dataset.r||el.closest('tr')?.rowIndex;
    if(n===1)return el.value!==String(p)&&el.value===String(p).split('').reverse().join('')?
      'Проверь, в каком порядке записаны цифры.':table(a,b);
    if(n===3){
      const u=a%10;
      return (el.dataset.r ? el.nextElementSibling?.tagName==='INPUT' : !!el.parentElement.nextElementSibling?.querySelector('input'))?
        'Сколько десятков получилось из '+u+' × '+b+'? Добавь их к результату '+Math.floor(a/10)+' × '+b+'.':
        'Сколько отдельных единиц в числе '+u*b+'?';
    }
    const d=Math.floor(b/10);
    if(n===4||n===5){
      // Опираемся на вид примера и в миксе, и в открытых до обновления вкладках.
      if(b%10===0 || +row===3){
        const right=el.dataset.r!==undefined ? el.nextElementSibling?.tagName!=='INPUT' : !el.parentElement.nextElementSibling?.querySelector('input');
        if(right)return 'В крайней правой клетке напиши 0.';
        const cell=el.closest('td');
        if(cell && cell.parentElement.cells.length-cell.cellIndex>String(a*d).length+1)
          return 'Эту клетку слева оставь пустой.';
        return 'Умножь '+a+' на '+d+'. Запиши результат слева от нуля.';
      }
      return +row===2?'Умножь '+a+' на '+(b%10)+'. Пиши справа налево.':'Сложи обе строки справа налево. Проверь перенос.';
    }
    return 'Умножь каждую цифру числа '+a+' на '+b+'. Начни с единиц.';
  }
  function order(map,exp,p){
    const n=String(p.dividend).length, result=[];
    for(let i=0;i<String(p.quotient).length;i++){
      result.push(map['1,'+(n+i)]);
      for(let r=1+2*i;r<=2+2*i;r++)for(let c=0;c<n;c++)
        if(exp[r+','+c])result.push(map[r+','+c]);
    }
    Object.values(map).forEach(e=>e.dataset.idx=-1);
    result.forEach((e,i)=>e.dataset.idx=i);
    return result;
  }
  function step(p,el,more=false){
    const [r,c]=el.dataset.pos.split(',').map(Number), digits=String(p.dividend),n=digits.length,d=p.divisor;
    const q=String(p.quotient),i=r===1&&c>=n?c-n:Math.floor((r-1)/2);
    const k=n-q.length+i,cur=Number(digits.slice(0,k+1))%(10*d);
    const x=i===0?cur:Number(digits.slice(0,k))%d*10+Number(digits[k]);
    const v=Number(q[i]);
    if(i>=q.length)return 'Эту клетку оставь пустой. Проверь место записи.';
    if(r===1&&c>=n){
      if(x===56&&d===7&&more)return 'Семь семёрок — 49. Сколько нужно добавить до 56? Сколько теперь семёрок?';
      if(more)return d+' × '+v+' = '+d*v+'. Хватит ли ещё на одну группу?';
      if(x<d)return 'В '+x+' нет целой группы из '+d+'. Какую цифру запишешь в частном?';
      const round=Math.round(d/10)*10;
      if(d>=10&&round!==d)return d+' близко к '+round+'. Сколько раз по '+round+' будет около '+x+'? Попробуй умножить '+d+' на это число.';
      return 'Сколько раз по '+d+' помещается в '+x+'? Запиши цифру частного справа под чертой.';
    }
    if(r%2)return 'Сколько будет '+v+' × '+d+'? Запиши под '+x+' и вычти.';
    if(c===k+1)return 'Снеси следующую цифру из числа '+digits+'.';
    return 'Вычти '+(v*d)+' из '+x+'. Запиши разность под чертой.';
  }
  function cue(el){document.querySelectorAll('.stepHere').forEach(e=>e.classList.remove('stepHere'));
    el.classList.add('stepHere');el.focus();el.select();el.addEventListener('input',()=>el.classList.remove('stepHere'),{once:true});}
  function button(label,fn){
    const b=document.createElement('button');b.type='button';b.className='stepHelp';b.textContent=label;b.onclick=fn;return b;
  }
  function prepare(p,list,n){
    byId('stepTools')?.remove();
    if(!p.divisor)return;
    const box=document.createElement('div');box.id='stepTools';byId('hint').after(box);
    box.append(button('Куда писать?',()=>{
      const el=list.find(e=>e.value==='');
      if(!el||el.disabled)return;
      byId('hint').textContent=step(p,el);cue(el);
    }));
    if(n===7&&index===5){
      const example=document.createElement('details');
      example.innerHTML='<summary>632 : 8. Шесть меньше восьми. А 63 уже хватит? Сколько восьмёрок в 63?</summary>7 × 8 = 56. Осталось 63 − 56 = 7. Сносим 2. Сколько восьмёрок в 72?';
      box.prepend(example);
    }
    if(n===7)list.forEach(el=>el.addEventListener('focus',()=>{
      if(!wrongInRow&&+el.dataset.idx>0&&index<5)byId('stepGuide').textContent=step(p,el);
    }));
  }
  function inspect(p,list,bad,n){
    const fb=byId('feedback'),hint=byId('hint');
    const invalid=bad.filter(el=>el.value!=='');
    const blank=list.find(el=>el.value==='');
    let el=invalid[0];
    fb.className='feedback soft';
    if(!el&&blank){
      fb.textContent='Начало верное.';
      hint.textContent=p.divisor?step(p,blank):'Заполни следующую выделенную клетку.';
      cue(blank);return true;
    }
    if(!el)return false;
    invalid.forEach(e=>e.classList.add('err'));
    fb.textContent='Проверь выделенную запись.';
    if(p.divisor){
      if(n===6&&el.value==='0'&&el.dataset.pos==='2,0'&&blank?.dataset.pos==='2,1'){
        hint.textContent='Ноль верный. Перенеси его на одну клетку вправо, под единицы.';el.value='';el.classList.remove('err');cue(blank);return true;
      }
      const qEl=list[0], row=+el.dataset.pos.split(',')[0];
      hint.textContent=!list.includes(el)?'Эту клетку оставь пустой. Проверь место записи.':
        (row===1&&el!==qEl&&qEl.value===String(p.quotient)[0]&&String(p.quotient).length===1?'Частное '+qEl.value+' подходит. Проверь число под '+p.dividend+'. ':'')+step(p,el);
      if(el.dataset.pos.split(',')[0]==='1'&&+el.dataset.pos.split(',')[1]>=String(p.dividend).length)
        hint.append(button('Ещё подсказка',()=>{hint.textContent=step(p,el,true);cue(el);}));
    }else hint.textContent=multiply(p.answer,el,({table:1,mul1:2,carry:3,col2:4,col3:5})[p.type]);
    cue(el);return false;
  }
  function finish(n,pass){
    const first=items.slice(0,TOTAL), review=first.filter(p=>p.afterHint||p.shown);
    const result=byId('doneText');
    if(pass){result.innerHTML=next(n);return}
    const line=(key,label)=>{const a=first.filter(p=>p[key]);if(a.length){const l=document.createElement('p');l.textContent=label+a.map(expr).join(', ')+'.';result.append(l);}};
    line('afterHint','С подсказкой получилось — ');line('shown','Смотрели решение. Попробуй ещё раз — ');
    if(review.length)result.append(button(review.length===2?'Разобрать эти два':'Разобрать примеры',()=>{
      items=first.concat(review.map(p=>({...p,repeat:MAX_REPEATS})));
      index=TOTAL;if(typeof consecutiveFails!=='undefined')consecutiveFails=0;
      byId('done').style.display='none';byId('game').style.display='block';showItem();updateTimerMode();
    }));
  }
  return {next,table,multiply,order,expr,inspect,prepare,finish,cue};
})();
