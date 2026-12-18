(() => {
  'use strict';
  const root=document.querySelector('[data-sloy-home-page]');
  const select=s=>root.querySelector(s);
  const by=k=>select('#sloy-home-'+k);
  const {copy,states}=window.sloyHomeData;
  const {deadline}=window.SloyOrder;
  const form=select('form');
  const F=form.elements;
  const mirror=by('pickdate'),pickup=F.namedItem('pickup');
  const fmt=new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  const day=d=>fmt.format(new Date(d+'T00:00Z'));
  function timeline(){
    const s=deadline(pickup.value);
    const example=!pickup.value;
    const bad=!example&&!!s.error;
    mirror.value=pickup.value;
    mirror.setAttribute('aria-invalid',String(bad));
    by('prep').textContent=example?'Понедельник':bad?'—':day(s.prepare);
    by('approve').textContent=example?'Вт, 16:00':bad?'—':day(s.approval)+' · 16:00';
    by('collect').textContent=example?'Пт, с 16:00':bad?'—':day(s.pickup)+' · с 16:00';
    by('timing').textContent=example?'Пример для самовывоза в пятницу':s.error?states[s.error]:s.rush?states.rush:states.dateHint;
    by('timing').classList.toggle('sloy-home-warn',bad||!!s.rush);
    select('[data-sloy-home-copy="date-example"]').hidden=!example;
  }
  mirror.addEventListener('input',()=>{
    pickup.value=mirror.value;
    pickup.dispatchEvent(new Event('input',{bubbles:true}));
  });
  pickup.addEventListener('input',timeline);
  function fileState(){
    const choice=F.namedItem('fileStatus').value;
    for(const button of root.querySelectorAll('[data-sloy-home-file]')){
      button.setAttribute('aria-pressed',String(choice===button.dataset.sloyHomeFile));
    }
    by('status-file').textContent=choice?copy['request-'+choice]+'. '+(choice==='help'?states.fileExtra:copy['file-cost']):'Формат можно выбрать сейчас или в заявке.';
  }
  for(const button of root.querySelectorAll('[data-sloy-home-file]')){
    button.onclick=()=>{
      const radio=select('[name=fileStatus][value="'+button.dataset.sloyHomeFile+'"]');
      radio.checked=true;
      radio.dispatchEvent(new Event('input',{bubbles:true}));
    };
  }
  for(const radio of root.querySelectorAll('input[name=fileStatus]'))radio.addEventListener('input',fileState);
  timeline();
  fileState();
  select('textarea').insertAdjacentHTML('afterend','<small id="sloy-home-comment">'+copy['request-optional']+'</small>');
  select('textarea').setAttribute('aria-describedby','sloy-home-comment');
  select('.sloy-home-bill p').insertAdjacentHTML('afterend','<p class="sloy-home-rate-example">'+copy['estimate-compare']+'</p>');
  // Present all the available papers, inks and sizes beside the unit prices.
  // The select values remain the single input source for the shared quote.
  const options=[];
  for(const name of ['size','inks','stock']){
    const source=by(name);
    const row=source.closest('label');
    const group=document.createElement('fieldset');
    group.className='sloy-home-alternatives';
    group.innerHTML='<legend>'+row.firstChild.textContent+'</legend>';
    row.after(group);
    row.hidden=true;
    for(const item of source.options){
      const label=document.createElement('label');
      const radio=document.createElement('input');
      radio.name='sloy-home-'+name;
      radio.type='radio';
      radio.value=item.value;
      radio.onchange=()=>{
        source.value=radio.value;
        source.dispatchEvent(new Event('input',{bubbles:true}));
      };
      options.push({radio,source});
      label.append(radio,document.createTextNode(item.text));
      group.append(label);
    }
  }
  function syncChoices(){
    for(const {source,radio} of options)radio.checked=source.value===radio.value;
  }
  syncChoices();
  root.addEventListener('sloy-home-change',syncChoices);
  select('.sloy-home-estimate').addEventListener('input',syncChoices);
  // Keep source labels on the visible text, independent of live prices and dates.
  const canon=s=>s.trim().replace(/\s+/g,' ');
  for(const key of ['estimate','request']){
    const panel=by(key), expected=Object.entries(copy).filter(([id])=>id.startsWith(key+'-'));
    for(const [id,text] of expected){
      const walk=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);
      for(let n=walk.nextNode();n;n=walk.nextNode()){
        if(n.parentElement.closest('[hidden]'))continue;
        const start=canon(n.nodeValue).indexOf(canon(text));
        if(start<0)continue;
        const pos=n.nodeValue.indexOf(text);
        if(pos<0)continue;
        const found=n.splitText(pos);
        found.splitText(text.length);
        const span=document.createElement('span');
        span.dataset.sloyHomeCopy=id;
        found.replaceWith(span);span.append(found);
        break;
      }
    }
  }
})();
