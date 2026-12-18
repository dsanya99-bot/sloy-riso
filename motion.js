(() => {
  'use strict';
  const root=document.querySelector('[data-sloy-home-page]');
  const get=s=>root.querySelector('.sloy-home-'+s);
  const group=s=>[...root.querySelectorAll(s)];
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=get('motion'),spread=get('spread'),view=get('visual'),range=get('slider').querySelector('input');
  const doors=get('yard'),sign=get('stamp');
  const pieces=group('.sloy-home-checks>div');
  const days=group('.sloy-home-days>div');
  const sheets=group('.sloy-home-print');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=x=>x*x*(3-2*x);
  const scrollPart=(top,enter,finish)=>ease(clamp((enter-top/innerHeight)/(enter-finish)));
  const prop=(el,key,n)=>el.style.setProperty(key,n.toFixed(4));
  let enabled,manual=false,queued=false,stampDone=false;
  function update(){
    queued=false;
    if(!enabled)return;
    const fan=spread.getBoundingClientRect();
    const sheet=view.getBoundingClientRect();
    const gate=doors.getBoundingClientRect().top;
    const bottom=sign.getBoundingClientRect().top;
    const dayTop=days[0].getBoundingClientRect().top;
    const images=pieces.map(el=>el.getBoundingClientRect().top);
    const phone=innerWidth<=660;
    if(pref.matches)prop(spread,'--manual-fold',1-ease(clamp(scrollY/(innerHeight*.55))));
    prop(doors,'--open',scrollPart(gate,1,.28));
    days.forEach((el,i)=>prop(el,'--seen',scrollPart(dayTop,.99-.065*i,.71-.07*i)));
    pieces.forEach((el,i)=>{
      const shift=phone?0:i*.08;
      prop(el,'--seen',scrollPart(images[i],1.07-shift,.52-shift));
    });
    const end=Math.max(.55,1-(sign.offsetHeight+110)/innerHeight);
    if(bottom<innerHeight && bottom>0)prop(sign,'--stamp',scrollPart(bottom,1.05,Math.min(end+.14,.96)));
    if(document.documentElement.scrollHeight-scrollY-innerHeight<20)prop(sign,'--stamp',1);
    if(fan.top<innerHeight*.57)spread.classList.remove('sloy-home-entrance');
    // Apply the actual spot-colour plate once. Touching any ink control takes priority.
    if(!manual&&!stampDone&&sheet.height>0&&sheet.top<innerHeight*.99){
      const part=scrollPart(sheet.top,.97,.27);
      range.value=String(Math.round(part*100));
      range.dispatchEvent(new Event('input',{bubbles:true}));
      if(part===1)stampDone=true;
    }
  }
  function enqueue(){if(enabled&&!queued){queued=true;requestAnimationFrame(update)}}
  const stopAuto=()=>{manual=true};
  for(const type of ['pointerdown','keydown','click']){
    get('layer').addEventListener(type,stopAuto,true);
  }
  root.addEventListener('click',e=>{
    if(e.target.closest('[data-sloy-home-sample],.sloy-home-colour'))stopAuto();
  },true);
  range.addEventListener('input',e=>{if(e.isTrusted)stopAuto()});
  function resetLift(){
    sheets.forEach(el=>el.getAnimations().filter(a=>a.id==='sloy-home-drift').forEach(a=>a.cancel()));
  }
  function change(active){
    enabled=active;
    root.classList.toggle('sloy-home-moving',active);
    root.classList.toggle('sloy-home-still',!active);
    spread.classList.toggle('sloy-home-entrance',active&&scrollY<50);
    toggle.title=active?'Приостановить движение':'Включить движение';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.setAttribute('aria-pressed',String(active));
    toggle.querySelector('svg').innerHTML=active?
      '<path d="M10 7v18m12-18v18" stroke="currentColor" stroke-width="5"/>':
      '<path d="M8 4 28 16 8 28Z" fill="currentColor"/>';
    resetLift();
    if(!enabled){
      if(!manual){range.value='100';range.dispatchEvent(new Event('input',{bubbles:true}))}
      for(const el of sheets)el.style.removeProperty('translate');
      return;
    }
    update();
  }
  toggle.onclick=()=>change(!enabled);
  pref.addEventListener('change',()=>change(!pref.matches));
  addEventListener('resize',enqueue);
  addEventListener('scroll',enqueue,{passive:true});
  document.fonts.ready.then(enqueue);
  new ResizeObserver(enqueue).observe(root);
  const lift=(el,up)=>{
    if(!enabled||matchMedia('(pointer:coarse)').matches)return;
    const previous=getComputedStyle(el).translate;
    const value=up?'0 -18px':'0 0';
    el.getAnimations().filter(a=>a.id==='sloy-home-drift').forEach(a=>a.cancel());
    el.style.translate=value;
    el.animate([{translate:previous},{translate:value}],{id:'sloy-home-drift',duration:320,easing:'cubic-bezier(.15,.75,.2,1)'});
  };
  sheets.forEach(el=>{
    el.addEventListener('pointerenter',()=>lift(el,true));
    el.addEventListener('pointerleave',()=>lift(el,false));
  });
  function jump(el){
    if(!enabled)return;
    el.classList.remove('sloy-home-count');
    void el.offsetWidth;
    el.classList.add('sloy-home-count');
  }
  const bill=get('breakdown');
  new MutationObserver(()=>jump(bill)).observe(bill,{childList:true});
  get('when').addEventListener('change',()=>jump(get('days')));
  change(!pref.matches);
})();
