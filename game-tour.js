// Display each hint against a real order, card or lane in the current game.
(() => {
  const game = document.currentScript.dataset.game;
  const delivery = game === 'sluzhba-dostavki';
  const key = 'matkarta.tour.' + game;
  const sessionSeen = new Set();
  function seen(id) {
    try { return sessionSeen.has(id) || localStorage.getItem(id) === '1'; }
    catch { return sessionSeen.has(id); }
  }
  function remember(id) {
    sessionSeen.add(id);
    try { localStorage.setItem(id, '1'); } catch {}
  }

  const launch = document.querySelector('#tourStart');
  const box = document.createElement('section');
  box.className = 'tour-tip';
  box.hidden = true;
  box.innerHTML = '<p id="tourText" aria-live="polite"></p><button class="step" type="button"></button> <button type="button" class="skip">Пропустить</button>';
  document.body.append(box);
  const caption = box.querySelector('p'), button = box.querySelector('.step');
  let anchor, plan, mode, action;
  function detach() {
    anchor?.classList.remove('tour-focus');
    if(anchor?.getAttribute('aria-describedby') === caption.id) anchor.removeAttribute('aria-describedby');
    anchor = null;
  }
  function close() {
    detach();
    box.hidden = true;
    mode = plan = action = null;
  }
  function position() {
    if (!anchor?.isConnected || box.hidden) return;
    const r = anchor.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    const clamp = (v, min, max) => Math.max(min, Math.min(v,max));
    const x = clamp(r.left+r.width/2-w/2, 10, innerWidth-w-10);
    const above = innerHeight-r.bottom < h+14 && r.top >= h+14;
    box.classList.toggle('above',above);
    box.style.left = x+'px';
    box.style.top = clamp(above ? r.top-h-12 : r.bottom+12,8,innerHeight-h-8)+'px';
    box.style.setProperty('--arrow',clamp(r.left+r.width/2-x-7,12,w-26)+'px');
  }
  function show(el, text, label, onClick) {
    if (!el) { close(); return; }
    detach();
    anchor = el;
    el.classList.add('tour-focus');
    el.setAttribute('aria-describedby',caption.id);
    caption.textContent = text;
    button.textContent = label;
    action = onClick;
    box.hidden = false;
    el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    position();
  }
  button.onclick = () => action?.();
  box.querySelector('.skip').onclick = close;
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});

  const qty = order => delivery ? order.total : order.n;
  function choose() {
    const player=S.players[0];
    for (const card of player.hand) {
      if(card.kind!=='goods') continue;
      for(const [lane,stack] of player.lanes.entries()){
        if(!canPlant(card,stack)) continue;
        const now=laneTotal(stack), unit=laneTotal([...stack,card])-now;
        const order=S.orders.find(o=>o && (!delivery || o.type===card.type) &&
          qty(o)>now && (qty(o)-now)%unit===0);
        if(order) return {type:card.type,lane,order,coins:player.coins};
      }
    }
    return null;
  }
  function note(el,text) { mode='note'; show(el,text,'Понятно',close); }
  function start() {
    close(); remember(key);
    if(S.finished || S.phase!=='main'){
      note(document.querySelector(delivery?'#turnText':'#turnName'),'Здесь показано, чей сейчас ход. Подсказки к заказу можно открыть во время своего хода.');
      return;
    }
    plan=choose();
    if(!plan) {
      note(document.querySelector('#market [data-order]') || launch,'Число в заказе показывает, сколько изделий нужно собрать. За точное количество получишь монеты.');
      return;
    }
    mode='order';
    update();
  }
  function update() {
    if(!plan || S.finished || S.phase!=='main'){close();return;}
    const player=S.players[0], {lane,type,order}=plan;
    const idx=S.orders.indexOf(order);
    if(idx<0) {
      if(player.coins>plan.coins) {
        const unit=goodsOf(type).n;
        if(delivery){
          const extra=type==='books'&&order.total===6?' А если нужно доставить 9 книг по 3, сколько коробок понадобится?':'';
          note(document.querySelector('#pcoins'),order.total+' : '+unit+' = '+order.boxes+'. Получено '+qtyWord(order.coins,'coin')+'.'+extra);
        } else {
          const explain=type==='bread'&&order.n===8&&plan.simple?'2 карты по 4 булочки — это 8. ':'';
          note(document.querySelector('#pCoins'),explain+'Получено '+coins(order.coins)+'. Есть ещё заказ? Можешь собрать его сейчас. Когда закончишь, открой две новые карты.');
        }
      }
      else close();
      return;
    }
    const market=document.querySelector('[data-order="'+idx+'"]');
    const table=document.querySelector('#board [data-lane="'+lane+'"]');
    const goods=goodsOf(type), count=laneTotal(player.lanes[lane]), goal=qty(order);
    const books=delivery && type==='books', bread=!delivery && type==='bread';
    if(mode==='order'){
      const text=delivery?'Вот заказ на '+qtyWord(goal,type)+'. За него получишь '+qtyWord(order.coins,'coin')+'. В коробке '+qtyWord(goods.n,type)+'. Сколько коробок понадобится?':'Это заказ на '+goal+'. За него получишь '+coins(order.coins)+'.';
      show(market,text,'Показать карту',()=>{mode='play';update();});
    } else if(mode==='think' && !selection){
      show(table,'В заказе 8 булочек. В мастерской уже 4. Сколько ещё нужно?','Покажи',()=>{mode='hint';update();});
    } else if(count===goal && !selection){
      plan.simple=player.lanes[lane].every(c=>c.kind==='goods');
      if(selectedLane!==lane) show(table,'Здесь ровно столько, сколько нужно. Выбери это место.','Выбрать',()=>table.click());
      else show(market,'Всё собрано! Нажми на заказ и забери монеты.','Выполнить заказ',()=>market.click());
    } else if(selectionCard()?.kind==='goods' && selectionCard().type===type && canPlant(selectionCard(),player.lanes[lane])){
      show(table,delivery?(count?'Поставь её на тот же стол.':'Нажми на выделенный стол, чтобы поставить коробку.'):(count?'Положи ещё одну карту в эту мастерскую.':'Здесь будет мастерская. Нажми на участок, чтобы положить карту.'),delivery?'На стол':'На участок',()=>table.click());
    } else {
      const i=player.hand.findIndex(c=>c.kind==='goods' && c.type===type);
      if(i<0 || count>=goal || !canPlant(player.hand[i],player.lanes[lane])){
        note(table,'Здесь собрано '+count+'. Для заказа нужно '+goal+'. Продолжай собирать подходящие карты.'); return;
      }
      const el=document.querySelector('[data-source="hand"][data-idx="'+i+'"]');
      if(mode==='play' && bread && count===4 && goal===8){mode='think';update();return;}
      const portion=books?'В коробке 3 книги.':bread?'На карте 4 булочки.':goods.name+' — '+goods.n+' шт. на карте.';
      show(el,(count?'Уже собрано '+count+'. ':'')+portion+' Нажми на карту.','Выбрать карту',()=>el.click());
    }
  }
  // Existing game handlers own every move and save. Follow their completed redraws.
  new MutationObserver(()=>{
    if(['order','play','think','hint'].includes(mode)) update();
    else if(anchor && !anchor.isConnected) close();
  }).observe(document.querySelector('#board'),{childList:true});
  launch.onclick=start;
  document.addEventListener('click',e=>{
    if(box.contains(e.target) || launch.contains(e.target)) return;
    if(!box.hidden){
      if(mode==='order' && anchor?.contains(e.target)){
        e.stopImmediatePropagation();
        action();
      } else if(!anchor?.contains(e.target)) close();
      return;
    }
    const el=e.target.closest('.game-card.special[data-source]');
    if(!el || S.finished) return;
    const source=el.dataset.source, i=Number(el.dataset.idx);
    const cards=source==='hand' && S.phase==='main' ? S.players[0].hand :
      source==='seed' && S.phase==='seed' ? S.seed : [];
    const card=cards[i];
    if(!card || !SPECIALS[card.kind]) return;
    const id=key+'.special.'+card.kind;
    if(seen(id)) return;
    e.stopImmediatePropagation();
    remember(id);
    const info=SPECIALS[card.kind];
    show(el,info.name+'. '+info.text+'.','Сыграть карту',()=>{close();el.click();});
  },true);
  if(!seen(key) && !S.finished) start();
})();
