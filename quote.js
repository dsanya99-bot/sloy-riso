// Один расчёт, проверка даты и выгрузка TXT для всех локальных досок.
window.sloyHomeQuote = function (root, show) {
  'use strict';
  const {copy:C,states:S} = window.sloyHomeData;
  const {price,deadline,options} = window.SloyOrder;
  const one = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const byId = id => one('#sloy-home-'+id);
  const button = (text,attr='',cls='') => `<button type="button" ${attr} class="sloy-home-${cls || 'btn'}">${text}</button>`;
  const pressed = (el,active) => el.setAttribute('aria-pressed',String(active));
  const format = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const money = n => format.format(n)+'\u00a0₽';
  const dateString = iso => iso ? new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T00:00Z')) : S.empty;
  const estimate=one('.sloy-home-estimate');
  const request=one('.sloy-home-request');
  const presets=Object.keys(options);
  const inkLabels={blue:'Только синяя',orange:'Только оранжевая',both:'Синяя и оранжевая'};
  const paperLabels={white:'Белая',cream:'Кремовая'};
  const fieldNames={size:'Размер листа',inks:'Краски',stock:'Бумага',qty:'Количество экземпляров'};
  const control=(name,items)=>`<label>${fieldNames[name]}<select id="sloy-home-${name}">${Object.entries(items).map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>`;
  estimate.innerHTML=`<div class="sloy-home-config">
    <h3>${C['estimate-h']}</h3>
    <div class="sloy-home-presets" role="group" aria-label="Взять параметры постера">${presets.map(k=>button(C['prints-'+k],`data-sloy-home-preset="${k}"`)).join('')}</div>
    <div class="sloy-home-fields">
      ${control('size',{A3:C['estimate-a3'],A4:C['estimate-a4']})}
      <label>${C['estimate-amount']}<input type="text" id="sloy-home-qty" inputmode="numeric" value="50" aria-describedby="sloy-home-qerr" autocomplete="off"></label>
      ${control('inks',inkLabels)}${control('stock',paperLabels)}
    </div>
    <p id="sloy-home-qerr" role="alert"></p>
    <output id="sloy-home-quick" aria-live="polite"></output>
    <p id="sloy-home-custom"></p>
    <p>${C['estimate-stock-note']} ${C['estimate-terms']}</p>
    ${button(S.reset,'data-sloy-home-preset="river"','text')}
  </div>
  <div class="sloy-home-bill">
    <div class="sloy-home-tiers" role="group" aria-label="Сравнить три тиража"></div>
    <div class="sloy-home-breakdown" aria-live="polite"></div>
    <p>${C['estimate-why']}</p>
    ${button(C['estimate-next']+' →','data-sloy-home-next="request"','action')}
  </div>`;
  const formKeys=['size','qty','inks','stock','setup','print','total','unit','approval','rush'];
  request.innerHTML=`<form novalidate autocomplete="off">
    ${formKeys.map(k=>`<input type="hidden" name="${k}">`).join('')}
    <div class="sloy-home-write">
      <h3>${C['request-h']}</h3>
      <label>${C['date-ask']}<input type="date" name="pickup" required aria-describedby="sloy-home-date-error"></label>
      <p id="sloy-home-date-error"></p>
      <fieldset><legend>${C['request-format']}</legend>
        <label><input type="radio" name="fileStatus" value="ready" required> ${C['request-ready']}</label>
        <label><input type="radio" name="fileStatus" value="help"> ${C['request-help']}</label>
      </fieldset>
      <label>${C['request-email']}<input type="email" required name="email" placeholder="artist@example.com" aria-describedby="sloy-home-mail-hint"></label>
      <small id="sloy-home-mail-hint">Для пробы используйте вымышленную почту.</small>
      <label>${C['request-note']}<textarea rows="2" name="comment" placeholder="Необязательно"></textarea></label>
    </div>
    <div class="sloy-home-review">
      <div class="sloy-home-summary" aria-live="polite"></div>
      <div class="sloy-home-edit">${button(C['request-edit'],'data-sloy-home-next="estimate"','text')}${button(C['request-date'],'data-sloy-home-focus="pickup"','text')}</div>
      <p>${C['request-demo']}</p>
      <p id="sloy-home-error" role="alert"></p>
      <button type="submit" class="sloy-home-action">${C['request-submit']}</button>
      <div id="sloy-home-result" hidden>
        <strong tabindex="-1">${S.done}</strong><p>${S.saved}</p>
        ${button(S.download+' ↓','id="sloy-home-txt"','action')}${button(S.fix,'id="sloy-home-fix"','text')}
      </div>
    </div>
  </form>`;
  const form=one('.sloy-home-request form'), f=form.elements;
  const field=k=>f.namedItem(k);
  const keys=['size','qty','inks','stock'];
  const getParams=()=>Object.fromEntries(keys.map(k=>[k,byId(k).value]));
  let selected='river', quote, schedule;
  const display=(t,v)=>`<div><span>${t}</span><strong>${v}</strong></div>`;
  function setPreset(key){
    for(const k of keys)byId(k).value=options[key][k];
    selected=key;
    refreshQuote();
  }
  function refreshQuote(){
    const params=getParams();
    quote=null;
    try {quote=price(params)} catch(err){if(err.message!=='qtyError')throw err}
    byId('qty').setAttribute('aria-invalid',String(!quote));
    byId('qerr').textContent=quote?'':S.qtyError;
    byId('quick').textContent=quote?money(quote.total)+' за тираж · '+money(quote.unit)+' за лист':'';
    byId('custom').textContent=selected?'«'+C['prints-'+selected]+'» · '+C['prints-'+selected+'-data']:S.custom;
    all('.sloy-home-presets button').forEach(b=>pressed(b,b.dataset.sloyHomePreset===selected));
    one('[data-sloy-home-next="request"]').disabled=!quote;
    one('.sloy-home-breakdown').innerHTML=quote?`
      <div class="sloy-home-lines">
        ${display(C['estimate-setup']+' · '+quote.count+' × 900 ₽',money(quote.setup))}
        ${display(C['estimate-run']+' · '+quote.qty+' × '+money(quote.rate),money(quote.print))}
      </div>
      <div class="sloy-home-totals">
        ${display(C['estimate-total'],money(quote.total))}${display(C['estimate-unit'],money(quote.unit))}
      </div>`:'<p>'+S.qtyError+'</p>';
    const tiers=one('.sloy-home-tiers');
    if(!tiers.children.length){
      tiers.innerHTML=[30,50,100].map(q=>button('',`data-sloy-home-qty="${q}"`)).join('');
    }
    for(const b of tiers.children){
      const p=price({...params,qty:b.dataset.sloyHomeQty});
      b.innerHTML=`<span>${p.qty} шт.</span><b>${money(p.unit)}</b><span>за лист</span>`;
      pressed(b,quote?.qty===p.qty);
    }
    refreshRequest();
  }
  function resetResult(){
    byId('result').hidden=true;
    one('.sloy-home-review [type="submit"]').hidden=false;
    byId('error').textContent='';
    for(const el of form.querySelectorAll('[aria-invalid]'))el.removeAttribute('aria-invalid');
  }
  function refreshRequest(){
    resetResult();
    schedule=deadline(field('pickup').value);
    const status=field('fileStatus').value;
    for(const k of formKeys){
      const value=k==='approval'||k==='rush'?schedule[k]:quote?.[k];
      field(k).value=value??'';
    }
    const err=byId('date-error');
    err.textContent=schedule.error?S[schedule.error]:S.dateHint;
    one('.sloy-home-review [type="submit"]').disabled=!quote;
    one('.sloy-home-summary').innerHTML=(quote?`
      <strong>${quote.qty} шт. · ${quote.size.replace('A','А')}</strong>
      <p>${inkLabels[quote.inks]}. ${paperLabels[quote.stock]} бумага, 160 г/м².</p>
      <div class="sloy-home-lines">
        ${display(C['estimate-setup'],money(quote.setup))}
        ${display(C['estimate-run'],money(quote.print))}
        ${display(C['estimate-unit'],money(quote.unit))}
      </div>
      <div class="sloy-home-grand">${display(C['estimate-total'],money(quote.total))}</div>
    `:`<p>${S.qtyError}</p>`)+`
      <div class="sloy-home-lines">
        ${display('Самовывоз',schedule.error?S.empty:dateString(schedule.pickup))}
        ${display('Утвердить пробу до',schedule.error?'—':dateString(schedule.approval)+', 16:00')}
        ${display('Подготовка',schedule.error?'—':dateString(schedule.prepare))}
      </div>
      <p>Время Екатеринбурга. График подтверждает мастер.</p>
      ${schedule.rush?'<p><b>'+S.rush+'</b></p>':''}
      <p><b>${status==='ready'?C['file-cost']:status==='help'?S.fileExtra:S.fileError}</b></p>`;
  }
  function fail(el,message){
    byId('error').textContent=message;
    el.setAttribute('aria-invalid','true');
    el.focus();
  }
  function validate(){
    refreshRequest();
    if(!quote){show('estimate');byId('qty').focus();return false}
    if(schedule.error){fail(field('pickup'),S[schedule.error]);return false}
    if(!field('fileStatus').value){fail(field('fileStatus')[0],S.fileError);return false}
    const mail=field('email');
    if(!mail.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/u.test(mail.value.trim())){
      fail(mail,S.emailError);return false;
    }
    return true;
  }
  const download=(file,type,text)=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));
    a.download=file;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  };
  function draft(){
    const v=Object.fromEntries(new FormData(form));
    return ['Слой · Черновик заявки на печать','Один рисунок, односторонняя печать',
      v.qty+' шт. · '+C['estimate-'+v.size.toLowerCase()],
      paperLabels[v.stock]+' бумага, 160 г/м²', 'Краски — '+inkLabels[v.inks].toLowerCase(),'',
      C['estimate-setup']+' — '+money(v.setup),C['estimate-run']+' — '+money(v.print),
      C['estimate-total']+' — '+money(v.total),C['estimate-unit']+' — '+money(v.unit),
      'Один пробный лист включён. Печать после согласования.','',
      'Желаемая дата самовывоза — '+dateString(v.pickup),
      'Утвердить пробу до 16:00 — '+dateString(v.approval),
      'День подготовки — '+dateString(schedule.prepare),
      'Время Екатеринбурга. '+S.dateHint,
      ...(v.rush==='true'?[S.rush]:[]),
      C['request-'+v.fileStatus],v.fileStatus==='help'?S.fileExtra:C['file-cost'],'',
      C['request-email']+' — '+v.email.trim(),C['request-note']+' — '+(v.comment.trim()||S.noComment),
      '',C['request-demo']].join('\r\n');
  }
  estimate.addEventListener('input',()=>{selected='';refreshQuote()});
  form.addEventListener('input',refreshRequest);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!validate())return;
    one('.sloy-home-review [type="submit"]').hidden=true;
    byId('result').hidden=false;
    one('#sloy-home-result strong').focus();
  });
  byId('txt').onclick=()=>{
    if(byId('result').hidden)return;
    const text=draft();
    download('sloy-draft.txt','text/plain','\ufeff'+text);
  };
  byId('fix').onclick=()=>{resetResult();field('pickup').focus()};
  function handle(d){
    if(d.sloyHomeFocus)field(d.sloyHomeFocus).focus();
    if(d.sloyHomePreset)setPreset(d.sloyHomePreset);
    if(d.sloyHomeQty){byId('qty').value=d.sloyHomeQty;selected='';refreshQuote()}
  }
  setPreset('river');
  return {handle,download,setPreset};
};
