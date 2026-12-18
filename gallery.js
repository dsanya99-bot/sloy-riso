(() => {
  'use strict';
  const root = document.querySelector('.sloy-home-ab');
  const one = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const part = id => one('#sloy-home-'+id);
  const {copy:C}=window.sloyHomeData;
  const type=!!one('[data-sloy-home-style="type"]');
  const keys=['noon','river','garden'];
  const label=k=>C['prints-'+k];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const spread=one('.sloy-home-spread');
  const guide=one('.sloy-home-guide');
  const full=root.hasAttribute('data-sloy-home-page');
  const popup=one('dialog');
  const pan=one('.sloy-home-pan');
  const magnify=one('.sloy-home-enlarge');
  const layer=part('layers');
  function show(id){
    const place=part(id);
    place.setAttribute('tabindex','-1');
    place.focus({preventScroll:true});
    place.scrollIntoView({block:'start',behavior:'instant'});
  }
  const quote=window.sloyHomeQuote(root,show);
  one('.sloy-home-config h3').insertAdjacentHTML('afterend','<p>'+C['estimate-lead']+'</p>');
  if(!full)one('.sloy-home-bill p').insertAdjacentHTML('afterend',`
    <details><summary>${C['faq-q1']}</summary><p>${C['faq-a1']}</p></details>`);
  if(full)one('.sloy-home-write h3').insertAdjacentHTML('afterend','<p>'+C['request-lead']+'</p>');
  // The first state and final row share the same three buttons and tab order.
  let pending=false, top=0, travel=0;
  function frame(){
    pending=false;
    const u=motion.matches?1:Math.min(1,Math.max(0,(window.scrollY-top*.04)/travel));
    const v=u*u*(3-2*u);
    guide.style.transform=`translateY(${motion.matches?0:Math.min(1,scrollY/Math.max(1,top*.6))*7}px)`;
    spread.style.setProperty('--fold', (1-v).toFixed(4));
  }
  function measure(){
    top=spread.getBoundingClientRect().top+scrollY;
    travel=Math.max(1,Math.min(top*.84,innerHeight*.54));
    frame();
  }
  addEventListener('scroll',()=>{
    if(!pending){pending=true;requestAnimationFrame(frame)}
  },{passive:true});
  addEventListener('resize',measure);
  motion.addEventListener('change',measure);
  new ResizeObserver(measure).observe(one('.sloy-home-intro'));
  document.fonts.ready.then(measure);
  measure();
  one('.sloy-home-info').innerHTML=keys.map(k=>`
    <div class="sloy-home-entry">
      <button type="button" data-sloy-home-view="${k}" aria-label="Увеличить постер «${label(k)}»"><span data-sloy-home-copy="prints-${k}">${label(k)}</span> <span aria-hidden="true">↗</span></button>
      <p data-sloy-home-copy="prints-${k}-body">${C['prints-'+k+'-body']}</p>
      <p data-sloy-home-copy="prints-${k}-data">${C['prints-'+k+'-data']}</p>
      <strong data-sloy-home-copy="prints-${k}-sum">${C['prints-'+k+'-sum'].replace(/(\d) (\d{3})/,'$1 $2').replaceAll(' ₽',' ₽')}</strong>
      <div><button type="button" data-sloy-home-sample="${k}">Как печатаем ↓</button>
      <button type="button" data-sloy-home-apply="${k}" ${k==='river'?'data-sloy-home-copy="prints-cta"':''}>${C['prints-cta']}</button></div>
    </div>`).join('');
  let opened, enlarged=false;
  function zoom(value, x=.5, y=.5){
    enlarged=value;
    pan.classList.toggle('sloy-home-zoomed',value);
    magnify.setAttribute('aria-pressed',String(value));
    magnify.textContent=value?'1×':'2×';
    pan.scrollLeft=value?pan.scrollWidth*x-pan.clientWidth/2:0;
    pan.scrollTop=value?pan.scrollHeight*y-pan.clientHeight/2:0;
  }
  function inspect(k){
    opened=k;
    part('artname').textContent=label(k);
    const image=pan.querySelector('img');
    image.alt='Постер «'+label(k)+'»';
    image.src='prints/'+k+'-print.svg';
    if(!popup.open)popup.showModal();
    zoom(false);
  }
  const advance=delta=>inspect(keys[(keys.indexOf(opened)+delta+keys.length)%keys.length]);
  one('.sloy-home-close').onclick=()=>popup.close();
  one('.sloy-home-colour').onclick=()=>{popup.close();chooseArt(opened);show('layers')};
  popup.addEventListener('keydown',e=>{
    if(enlarged)return;
    if(e.key==='ArrowLeft')advance(-1);
    if(e.key==='ArrowRight')advance(1);
  });
  popup.addEventListener('click',e=>{
    if(e.target===popup)popup.close();
    if(e.target.dataset.sloyHomeStep)advance(Number(e.target.dataset.sloyHomeStep));
  });
  magnify.onclick=()=>zoom(!enlarged);
  pan.onclick=e=>{
    if(e.target.tagName!=='IMG'){popup.close();return}
    const b=e.target.getBoundingClientRect();
    zoom(!enlarged,(e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height);
  };
  let sample='river', ink='pair', wipe=100;
  const modes={base:C['layers-base'],spot:C['layers-spot'],pair:C['layers-pair']};
  const pic=(name,cls)=>`<img draggable="false" alt="" class="sloy-home-${cls}" src="prints/${name}.svg">`;
  const scene=k=>{
    if(k==='noon')return `<div class="sloy-home-pass">${pic('noon-print','noon')}</div>`;
    const pair=`<span class="sloy-home-sheet">${pic(k+'-blue','blue')}${pic(k+'-orange','orange')}</span>`;
    return type?`<div class="sloy-home-compare"><span class="sloy-home-crop">${pair}</span><span class="sloy-home-line" aria-hidden="true"></span></div>`:`<div class="sloy-home-pass">${pair}</div>`;
  };
  layer.innerHTML=`
    <div class="sloy-home-explain">
      <h3>Три оттенка по цене двух красок</h3>
      <div class="sloy-home-formcost">
        <span><i></i>Синяя форма <b>900 ₽</b></span>
        <span><i></i>Оранжевая форма <b>900 ₽</b></span>
        <span><i></i>На пересечении <b>без доплаты</b></span>
      </div>
      <div class="sloy-home-arttabs" role="group" aria-label="Посмотреть в красках">${['river','noon','garden'].map(k=>`<button type="button" data-sloy-home-art="${k}">${label(k)}</button>`).join('')}</div>
      <div><strong class="sloy-home-question" data-sloy-home-copy="layers-h">${C['layers-h']}</strong><p data-sloy-home-copy="layers-lead" class="sloy-home-about"></p></div>
    </div>
    <div class="sloy-home-artwork">
      <div class="sloy-home-visual" role="img"></div>
      <output class="sloy-home-status" aria-live="polite"></output>
      <label class="sloy-home-slider"><span></span><input type="range" min="0" max="100" step="1" value="100"></label>
      <div class="sloy-home-inks" role="group" aria-label="Посмотреть слой">${Object.keys(modes).map(k=>`<button type="button" data-sloy-home-ink="${k}" data-sloy-home-copy="layers-${k}">${modes[k]}</button>`).join('')}</div>
    </div>
    <div class="sloy-home-how">
      <p class="sloy-home-process" data-sloy-home-copy="layers-explain">${C['layers-explain']}</p>
      <p><span data-sloy-home-copy="layers-paper">${C['layers-paper']}</span> <span data-sloy-home-copy="layers-note">${C['layers-note']}</span></p>
      <button type="button" class="sloy-home-action" data-sloy-home-next="estimate"><span data-sloy-home-copy="layers-next">${C['layers-next']}</span> →</button>
    </div>`;
  const view=one('.sloy-home-visual');
  const slider=one('.sloy-home-slider');
  const range=slider.querySelector('input');
  function paint(){
    const current=wipe>0 && wipe<100?'partial':ink;
    view.dataset.sloyHomeInk=current;
    one('.sloy-home-status').textContent=sample==='noon'?'Светлые арки — это цвет бумаги. Одна форма стоит 900 ₽.':
      current==='base'?'Виден только синий слой. Добавьте оранжевый.':
      current==='spot'?'Виден только оранжевый слой. Добавьте синий.':
      sample==='garden'?'На стыке лепестков и стеблей виден тёмный тон.':
      'Тёмная полоса на мосту — место встречи двух красок. Две формы стоят 1 800 ₽.';
    view.setAttribute('aria-label',label(sample)+'. '+(modes[current]||'Оранжевый слой на '+wipe+'% ширины'));
    view.style.setProperty('--wipe',wipe+'%');
    for(const b of all('.sloy-home-inks button'))b.setAttribute('aria-pressed',String(b.dataset.sloyHomeInk===current));
    range.value=wipe;
    range.setAttribute('aria-valuetext',ink==='spot'?'Оранжевый слой отдельно':wipe+'% ширины листа');
  }
  function chooseArt(k){
    sample=k;
    const single=k==='noon';
    ink=single?'base':'pair';wipe=single?0:100;
    view.innerHTML=scene(k);
    slider.hidden=!type||single;
    slider.querySelector('span').textContent=k==='river'?'Провести второй краской по мосту':'Провести второй краской по цветам';
    one('.sloy-home-inks').hidden=single;
    one('.sloy-home-process').hidden=single;
    one('.sloy-home-about').textContent=k==='river'?C['layers-lead']:C['prints-'+k+'-body'];
    one('.sloy-home-formcost').hidden=single;
    one('.sloy-home-question').hidden=k!=='river';
    one('.sloy-home-explain h3').textContent=single?'Одна краска на тёплой бумаге':'Три оттенка по цене двух красок';
    all('[data-sloy-home-art]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sloyHomeArt===k)));
    paint();
  }
  chooseArt('river');
  function move(value){
    wipe=Math.min(100,Math.max(0,Math.round(value)));
    ink=wipe===0?'base':'pair';paint();
  }
  range.oninput=()=>move(Number(range.value));
  function drag(e){
    const box=one('.sloy-home-compare').getBoundingClientRect();
    move((e.clientX-box.left)*100/box.width);
  }
  view.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!e.target.closest('.sloy-home-compare'))return;
    view.setPointerCapture(e.pointerId);drag(e);
  };
  view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId)&&one('.sloy-home-compare'))drag(e)};
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.sloyHomeView)inspect(d.sloyHomeView);
    if(d.sloyHomeSample){chooseArt(d.sloyHomeSample);show('layers')}
    if(d.sloyHomeArt)chooseArt(d.sloyHomeArt);
    if(d.sloyHomeInk){
      ink=d.sloyHomeInk;wipe=ink==='base'?0:100;paint();
    }
    if(d.sloyHomeApply){quote.setPreset(d.sloyHomeApply);show('estimate')}
    if(d.sloyHomeNext)show(full&&d.sloyHomeNext==='request'?'date':d.sloyHomeNext);
    quote.handle(d);
    if(full)root.dispatchEvent(new Event('sloy-home-change'));
  });
})();
