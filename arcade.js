(() => {
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const cards = all('.tile'), tabs=all('[data-view]'), filters=all('.filters button');
  const savedKey='jj-arcade:saved', recentKey='jj-arcade:recent';
  const valid = id => cards.some(card=>card.dataset.id===id);
  let storageOK = true;
  function read(key){
    try {
      const data=JSON.parse(localStorage.getItem(key)||'[]');
      return Array.isArray(data) ? [...new Set(data.filter(valid))] : [];
    } catch {return []}
  }
  function write(key, data){
    try{localStorage.setItem(key,JSON.stringify(data))}catch{storageOK=false}
  }
  let saved=read(savedKey), recent=read(recentKey), view='all', filter=0;
  const title = id => cards.find(card=>card.dataset.id===id).querySelector('h3').textContent;
  function refresh(){
    tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
    filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===filter));
    $('.filters').hidden=$('.hero').hidden=view!=='all';
    const label = view==='all' ? (filter ? filters[filter].textContent+'游戏' : '全部游戏') : view==='saved' ? '我的收藏':'最近玩过';
    $('h1 span').textContent=label;
    const list=view==='recent'?recent:view==='saved'?saved:cards.map(c=>c.dataset.id);
    let n=0;
    for(const card of cards){
      const id=card.dataset.id, active=saved.includes(id);
      card.hidden=!list.includes(id)||(filter>0&&filters[filter].textContent!==card.dataset.group);
      card.querySelector('.save').setAttribute('aria-pressed',String(active));
      card.querySelector('.save').setAttribute('aria-label',(active?'取消收藏':'收藏')+title(id));
      if(!card.hidden)n++;
    }
    for(const id of list) $('.grid').append(cards.find(c=>c.dataset.id===id));
    $('.empty').hidden=n>0;
    $('.empty p').textContent=view==='recent'?'玩过的游戏会出现在这里。':'点一下游戏封面上的爱心，就能把它收藏到这里。';
    $('[role=status]').textContent=label+'，共 '+n+' 款';
  }
  function go(v,f=0){
    view=v; filter=f;
    try{history.replaceState({v,f},'',v!=='all'?'#'+v:f?'#category-'+f:location.pathname+location.search)}catch{}
    refresh();
  }
  tabs.forEach(b=>b.onclick=()=>go(b.dataset.view));
  filters.forEach((b,i)=>b.onclick=()=>go('all',i));
  $('.empty button').onclick=()=>go('all');
  cards.forEach(card=>{
    const id=card.dataset.id;
    card.querySelector('.save').onclick=e=>{
      const active=!saved.includes(id);
      saved=active?[id,...saved]:saved.filter(k=>k!==id);
      write(savedKey,saved);
      refresh();
      if(card.hidden) ($('.tile:not([hidden]) .save')||$('.empty button')).focus();
      else e.currentTarget.focus({preventScroll:true});
      $('[role=status]').textContent=(active?'已收藏':'已移除')+title(id);
    }
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('a');
    const id=link?.closest('[data-id]')?.dataset.id;
    if(id&&valid(id)){
      recent=[id,...recent.filter(k=>k!==id)];
      write(recentKey,recent);
    }
  });
  function restore(){
    const h=location.hash.slice(1), f=Number(h.split('-')[1]);
    view=['recent','saved'].includes(h)?h:'all';
    filter=h.startsWith('category-')&&Number.isInteger(f)&&filters[f]?f:0;
    refresh();
  }
  restore();
  window.addEventListener('hashchange',restore);
  window.addEventListener('pageshow',e=>{if(e.persisted&&storageOK){saved=read(savedKey);recent=read(recentKey);restore()}});
  window.addEventListener('storage',e=>{
    if(e.key===savedKey||e.key===recentKey){saved=read(savedKey);recent=read(recentKey);refresh()}
  });
  const hero=$('.hero'), slides=all('.slide'), dots=all('.dots button');
  let activeSlide=0,start;
  function select(i){
    activeSlide=(i+slides.length)%slides.length;
    slides.forEach((slide,j)=>{slide.hidden=j!==activeSlide;dots[j].setAttribute('aria-current',j===activeSlide)});
    $('[role=status]').textContent=slides[activeSlide].querySelector('h2').textContent;
  }
  dots.forEach((button,i)=>button.onclick=()=>select(i));
  all('.switch button').forEach((button,i)=>button.onclick=()=>select(activeSlide+(i?1:-1)));
  hero.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();select(activeSlide+(e.key==='ArrowRight'?1:-1));dots[activeSlide].focus();
  });
  hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>1.3*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      select(activeSlide+(dx<0?1:-1));
    }
  },{passive:false});
  const log=$('dialog');
  $('#log').onclick=()=>log.showModal();
  log.querySelector('button').onclick=()=>log.close();
  log.addEventListener('click',e=>{if(e.target===log&&e.clientX!==0){
    const b=log.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)log.close();
  }});
})();
