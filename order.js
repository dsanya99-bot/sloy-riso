/* Локальная модель учебной мастерской. Все суммы в рублях. */
(function (root) {
  'use strict';
  const options = Object.freeze({
    river: Object.freeze({size:'A3', inks:'both', stock:'white', qty:50}),
    noon: Object.freeze({size:'A4', inks:'blue', stock:'cream', qty:30}),
    garden: Object.freeze({size:'A4', inks:'both', stock:'white', qty:100})
  });
  function price({size,inks,stock,qty}) {
    if (!['A3','A4'].includes(size) || !['blue','orange','both'].includes(inks) || !['white','cream'].includes(stock)) throw new RangeError('options');
    if (typeof qty === 'string' && /^[0-9]+$/.test(qty)) qty=Number(qty);
    if (!Number.isInteger(qty) || qty<30 || qty>300) throw new RangeError('qtyError');
    const count=inks==='both'?2:1;
    const setup=900*count;
    const rate={A3:[37,54],A4:[22,34]}[size][count-1];
    const print=rate*qty, total=setup+print;
    return {size,inks,stock,qty,count,rate,setup,print,total,unit:Math.round(total*100/qty)/100};
  }
  function day(d) {return d.toISOString().slice(0,10);}
  function weekday(d) {return ![0,6].includes(d.getUTCDay());}
  function previous(d) {
    const one = new Date(d);
    do {one.setUTCDate(one.getUTCDate()-1);} while (!weekday(one));
    return one;
  }
  function deadline(iso,now=new Date()) {
    if (!iso) return {error:'dateMissing'};
    if (!/^\d{4}-\d\d-\d\d$/.test(iso)) return {error:'dateError'};
    const d=new Date(iso+'T00:00:00Z');
    if (!Number.isFinite(d.valueOf()) || day(d)!==iso || !weekday(d)) return {error:'dateError'};
    const local = new Date(now.getTime()+5*3600000);
    if(iso<day(local)) return {error:'past'};
    const proof=previous(previous(previous(d)));
    const prepare=previous(proof);
    const rush=day(local)>day(prepare) || (day(local)===day(prepare) && local.getUTCHours()>=16);
    return {pickup:iso,approval:day(proof),prepare:day(prepare),rush};
  }
  const api=Object.freeze({options,price,deadline});
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.SloyOrder=api;
})(globalThis);
