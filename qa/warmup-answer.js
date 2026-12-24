// Runs in the trainer frame. Use its controls and submit button, never write its state.
({task:t,wrong=false}) => {
  const root=document.querySelector('#mk-prep')?.shadowRoot || document;
  const click=sel=>root.querySelector(sel).dispatchEvent(new MouseEvent('click',{bubbles:true}));
  const fill=(sel,v)=>{
    const el=root.querySelector(sel);
    el.value=String(v);
    el.dispatchEvent(new Event('input',{bubbles:true}));
  };
  const button=(key,i)=>click('[data-'+key+'="'+i+'"]');
  if (root!==document) {
    const factors=n=>{
      const list=[];
      for(let d=2;n>1;d++)while(n%d===0){list.push(d);n/=d}
      return list;
    };
    const confirm=()=>click('[data-do=confirm]');
    if (t.id==='factors') {
      let n=t.a;
      for(const d of factors(n)){
        fill('#column-entry',d);confirm();
        fill('#column-entry',n/=d);confirm();
      }
      return;
    }
    if (t.id==='gcd'||t.id==='lcm') {
      const gcd=(a,b)=>b?gcd(b,a%b):a;
      const g=gcd(t.a,t.b);
      [t.a,t.b].forEach((n,i)=>fill('[data-row="'+i+'"]',factors(n).join('*')));
      fill('.number-entry input',t.id==='gcd'?g:t.a*t.b/g);
    } else {
      const keys=t.id==='primes'?[t.a===1?0:factors(t.a).length===1?1:2]:
        (t.id==='rules-39'?[3,9]:[2,5,10]).filter(d=>t.a%d===0);
      (keys.length?keys:[0]).forEach(n=>button('value',n));
    }
    confirm();
    return;
  }
  if (typeof createLesson==='function') {
    const e=createLesson();
    if(e.answer){
      if(t.opts)button('choice',e.answer(t));
      else {
        e.answer(t).forEach(n=>button('line',n));
        if(t.kind==='paint')button('piece',0);
      }
    }else if(e.F){
      const a=e.run([t],true).a;
      e.solve(t,a);
      if(t.form==='sort')a.sort.forEach((v,i)=>click('[data-sort="'+i+'"][data-val="'+v+'"]'));
      else if(t.form==='multi')a.painted.forEach(i=>button('paint',i));
      else if(t.form==='input')e.F.indices(t).forEach(i=>fill('[data-field="'+i+'"]',a.fields[i]));
      else button('choice',a.choice);
    }else if(e.mode(t)==='input'){
      const v=e.triple?e.triple(t):e.pair?e.pair(t):[t.n,t.d];
      e.fieldIndices(t).forEach(i=>fill('[data-field="'+i+'"]',v[i]));
    }else if(['group','paint'].includes(e.mode(t))){
      for(let i=0;i<(t.kind==='group'?t.d:t.n);i++)button('cell',i+(t.w&&t.kind!=='group'?3:0));
      if(t.w&&t.kind!=='group')for(let i=0;i<t.w;i++)button('cell',i);
    }else button('choice',e.target(t));
  }else if(t.options)button('choice',(Number(t.answer[0])+Number(wrong))%t.options.length);
  else root.querySelectorAll('[data-i]').forEach((el,i)=>
    fill('[data-i="'+i+'"]',Number(t.answer[i])+Number(wrong&&i===0)));
  click('#check');
}
