(() => {
  'use strict';
  const root=document.querySelector('[data-sloy-home-page]');
  const el=key=>root.querySelector('.sloy-home-'+key);
  const id=key=>root.querySelector('#sloy-home-'+key);
  const moving=()=>root.classList.contains('sloy-home-moving');
  const menu=el('index'),launch=el('menu'),nav=id('nav'),header=el('top');
  const poster=el('indexpaper'),preview=poster.querySelector('img');
  const pages=Array.from(nav.querySelectorAll('a'));
  const ease='cubic-bezier(.18,.77,.21,1)';
  function play(target,frames,ms=480,delay=0){
    if(!moving())return;
    target.getAnimations().filter(a=>a.id==='sloy-home-state').forEach(a=>a.cancel());
    return target.animate(frames,{id:'sloy-home-state',duration:ms,delay,easing:ease,fill:'backwards'});
  }
  let current,origin,Y=0,departing=null;
  function leaf(a){
    if(!a||a===current)return;
    current=a;
    for(const link of pages)link.removeAttribute('aria-current');
    a.setAttribute('aria-current','location');
    const file=a.dataset.sloyHomeImage;
    preview.src='prints/'+file+'.svg';
    poster.toggleAttribute('data-sloy-home-wide',file==='edition-3');
    el('indexart').querySelector('p').textContent=a.dataset.sloyHomeLabel;
    play(poster,[{translate:'15% 16%',rotate:'13deg',opacity:.12},{translate:'0 0',rotate:'0deg',opacity:1}],430);
  }
  const previousTarget=()=>{
    const center=innerHeight*.38;
    return pages.reduce((last,a)=>{
      const node=root.querySelector(a.hash);
      return node.getBoundingClientRect().top<=center?a:last;
    },pages[0]);
  };
  function open(){
    if(menu.open)return;
    Y=scrollY;
    origin=document.activeElement;
    menu.showModal();
    menu.scrollTop=0;
    launch.setAttribute('aria-expanded','true');
    leaf(previousTarget());
    play(menu,[{clipPath:'circle(0 at 96% 4%)'},{clipPath:'circle(150% at 96% 4%)'}],640);
    pages.forEach((a,i)=>play(a,[{translate:'-30px 38px',opacity:0},{translate:'0 0',opacity:1}],440,68+31*i));
  }
  async function close(where){
    if(!menu.open)return;
    if(departing){
      if(where)return;
      departing.cancel();
      departing=null;
    }
    const node=where&&root.querySelector(where.hash);
    if(node&&moving()){
      node.scrollIntoView({block:'start',behavior:'instant'});
      departing=play(menu,[{clipPath:'circle(150% at 96% 4%)'},{clipPath:'circle(0 at 96% 4%)'}],475);
      try{await departing.finished}catch{return}
      departing=null;
    }
    menu.close();
    launch.setAttribute('aria-expanded','false');
    if(node){
      if(location.hash!==where.hash)location.hash=where.hash;
      node.tabIndex=-1;
      node.focus({preventScroll:true});
      node.scrollIntoView({block:'start',behavior:'instant'});
    }else{
      window.scrollTo({top:Y,behavior:'instant'});
      origin?.focus({preventScroll:true});
    }
  }
  launch.onclick=open;
  el('exit').onclick=()=>close();
  menu.addEventListener('cancel',e=>{e.preventDefault();close()});
  menu.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a){e.preventDefault();close(a)}
  });
  menu.addEventListener('keydown',e=>{
    const i=pages.indexOf(document.activeElement);
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      const next=e.key==='ArrowDown'?(i+1)%pages.length:(i<1?pages.length-1:i-1);
      pages[next].focus();
    }
  });
  for(const a of pages){
    a.onpointerenter=()=>leaf(a);
    a.onfocus=()=>leaf(a);
  }
  el('pile').onpointermove=e=>{
    if(!moving())return;
    const r=e.currentTarget.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    e.currentTarget.style.transform='perspective(950px) rotate(-6deg) rotateY('+x*22+'deg) rotateX('+(-y*20)+'deg)';
  };
  el('pile').onpointerleave=e=>e.currentTarget.style.removeProperty('transform');
  // Keep the same plate, the slider and its accessible labels while reflowing the proof.
  const legend=el('explain'),title=legend.querySelector('h3');
  const art=el('artwork'),tabs=el('arttabs'),coins=el('merge');
  const legendCopy=legend.querySelector('.sloy-home-about').parentElement;
  const note=el('formcost');
  art.prepend(tabs);
  function inking(){
    if(title.contains(coins))return;
    const single=note.hidden;
    const text=title.textContent;
    const split=text.indexOf(single?' на ':' по ');
    if(split<0)return;
    const first=document.createElement('span');
    const second=document.createElement('span');
    first.textContent=text.slice(0,split);
    second.textContent=text.slice(split+1);
    title.replaceChildren(first,' ',coins,second);
    title.toggleAttribute('data-sloy-home-single',single);
  }
  inking();
  new MutationObserver(inking).observe(title,{childList:true});
  const rail=document.createElement('div');
  rail.className='sloy-home-inktable';
  rail.append(legendCopy,note);
  legend.after(rail);
  legend.classList.add('sloy-home-subject');
  // The loupe uses coordinates on the sheet, including its current rotation.
  for(const sheet of root.querySelectorAll('.sloy-home-print')){
    const lens=document.createElement('i');
    lens.className='sloy-home-lens';
    lens.setAttribute('aria-hidden','true');
    lens.style.backgroundImage='url("'+sheet.querySelector('img').getAttribute('src')+'")';
    sheet.append(lens);
    function inspect(e){
      if(e.pointerType==='touch'||!moving())return;
      const x=e.offsetX/sheet.offsetWidth*100, y=e.offsetY/sheet.offsetHeight*100;
      lens.style.setProperty('--x',x+'%');
      lens.style.setProperty('--y',y+'%');
      lens.style.opacity='1';
    }
    sheet.addEventListener('pointermove',inspect);
    sheet.addEventListener('pointerleave',()=>lens.style.opacity='0');
    sheet.addEventListener('click',()=>lens.style.opacity='0');
  }
  // A slanted cover and the same registration mark as in the header.
  // The three fixed quantities have different depths, independent of the current order.
  const tiers=el('tiers');
  function volume(count){
    const paper=id('stock').value==='cream'?'#ffe7b0':'#fffdf6';
    const blue=id('inks').value!=='orange',orange=id('inks').value!=='blue';
    const thickness=count/10;
    const leaf='<path stroke="#16161b" stroke-width="1.3" stroke-linejoin="round" fill="'+paper+'" d="M5 56 78 18 132 44 59 82Z"/>';
    let sheets='';
    for(let n=0;n<thickness;n++){
      sheets+='<g transform="translate(0,'+(23-n*2.45)+')">'+leaf+'</g>';
    }
    const face='<g transform="translate(0,'+(23-thickness*2.45)+')">'+leaf
      +'<g transform="matrix(.75 .36 -.76 .396 78 18)"><path d="M9 85l5-12m0 12 5-12m0 12 5-12m0 12 5-12m0 12 5-12" stroke="'+(blue?'#153db7':'#ff5729')+'" stroke-width="2.8"/>'
      +(blue?'<circle cx="'+(orange?27:36)+'" cy="39" r="19" fill="#153db7"/>':'')
      +(orange?'<circle cx="'+(blue?45:36)+'" cy="39" r="19" fill="#ff5729" style="mix-blend-mode:multiply"/>':'')
      +'</g></g>';
    return '<svg aria-hidden="true" class="sloy-home-stack" viewBox="0 0 137 111">'+sheets+'<g class="sloy-home-cover">'+face+'</g></svg>';
  }
  function refreshVolumes(){
    for(const option of tiers.children){
      if(option.querySelector('svg'))continue;
      option.insertAdjacentHTML('afterbegin',volume(Number(option.dataset.sloyHomeQty)));
    }
  }
  refreshVolumes();
  new MutationObserver(refreshVolumes).observe(el('breakdown'),{childList:true});
  // Keep the quoted amount exact throughout the motion.
  const appear=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      appear.unobserve(entry.target);
      if(entry.target===tiers){
        tiers.querySelectorAll('.sloy-home-stack').forEach((sheet,n)=>{
          play(sheet,[{translate:'0 -48%',rotate:'-13deg',opacity:0},{translate:'0 0',rotate:'0deg',opacity:1}],620,105*n);
        });
      }else{
        const headline=entry.target;
        const onBlue=headline.closest('#sloy-home-proof');
        const hot=onBlue?'#ff9e80':'#ff5729',cold=onBlue?'#ffe99a':'#153db7';
        play(headline,[
          {textShadow:'-.09em .04em '+cold+',.1em -.03em '+hot,translate:'0 16px'},
          {textShadow:'.018em -.01em '+cold+',-.025em .025em '+hot,translate:'0 -2px',offset:.6},
          {textShadow:'0 0 transparent,0 0 transparent',translate:'0 0'}
        ],780);
      }
    }
  },{threshold:.22});
  [tiers,el('captions').querySelector('h2'),id('file').querySelector('h2'),id('proof').querySelector('h2'),el('write').querySelector('h3')].forEach(node=>appear.observe(node));
  // A close look at the same physical sample, from the proof checklist.
  const light=el('lightbox'),pan=el('pan'),jump=el('colour');
  for(const button of root.querySelectorAll('[data-sloy-home-colourview]')){
    button.addEventListener('click',()=>{
      const k=button.dataset.sloyHomeColourview;
      root.querySelector('.sloy-home-print[data-sloy-home-view="'+k+'"]').click();
      jump.textContent='К пробному листу ↑';
      jump.onclick=()=>light.close();
      light.addEventListener('close',()=>{
        jump.textContent='Разобрать по краскам ↓';jump.onclick=jumpOriginal;
        button.focus({preventScroll:true});
      },{once:true});
      el('enlarge').click();
      const center={garden:[.21,.24],noon:[.48,.42],river:[.5,.35]}[k];
      pan.scrollLeft=pan.scrollWidth*center[0]-pan.clientWidth/2;
      pan.scrollTop=pan.scrollHeight*center[1]-pan.clientHeight/2;
    });
  }
  const jumpOriginal=jump.onclick;
  const page=el('bigday'),form=root.querySelector('form'),pickup=form.elements.namedItem('pickup');
  // Blue and orange proofs and the example PDF all use the exact same paths.
  const separations=el('separations'),thread=el('thread');
  const plateButtons=Array.from(root.querySelectorAll('[data-sloy-home-viewplate]'));
  function setPlate(mode){
    const split=mode==='pdf';
    separations.dataset.sloyHomeSet=mode;
    separations.style.setProperty('--mono',split?1:0);
    separations.style.setProperty('--split',split?1:0);
    separations.setAttribute('aria-pressed',String(split));
    separations.setAttribute('aria-label',split?'Совместить две краски на одном листе':'Показать две страницы PDF для печати');
    plateButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sloyHomeViewplate===mode)));
  }
  separations.onclick=()=>setPlate(separations.dataset.sloyHomeSet==='pdf'?'print':'pdf');
  plateButtons.forEach(button=>button.onclick=()=>setPlate(button.dataset.sloyHomeViewplate));
  const useStatus=()=>setPlate(form.elements.namedItem('fileStatus').value==='ready'?'pdf':'print');
  root.querySelectorAll('[name=fileStatus]').forEach(input=>input.addEventListener('input',useStatus));
  el('pdf').onclick=()=>{
    if(!window.sloyHomePDF)return downloadFile('prints/garden-a4.pdf','sloy-garden-a4.pdf');
    const bytes=Uint8Array.from(atob(window.sloyHomePDF),ch=>ch.charCodeAt(0));
    download(new Blob([bytes],{type:'application/pdf'}),'sloy-garden-a4.pdf');
  };
  function downloadFile(url,name){
    const a=document.createElement('a');
    a.href=url;
    a.download=name;
    a.click();
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob);
    downloadFile(url,name);
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  }
  const summary=el('summary');
  function orderStamp(){
    const qty=Number(form.elements.namedItem('qty').value);
    if(!qty||summary.querySelector('.sloy-home-stack'))return;
    const sheetCount=Math.max(3,Math.min(13,Math.round(qty/10)));
    summary.insertAdjacentHTML('afterbegin',volume(10*sheetCount));
  }
  new MutationObserver(orderStamp).observe(summary,{childList:true});
  orderStamp();
  for(let n=0;n<9;n++)el('rings').append(document.createElement('i'));
  const dformat=new Intl.DateTimeFormat('ru-RU',{month:'long',day:'numeric',timeZone:'UTC'});
  function flipDate(){
    const {approval}=window.SloyOrder.deadline(pickup.value);
    let num='Вт',caption='Вторник';
    if(approval){
      const parts=dformat.formatToParts(new Date(approval+'T00:00Z'));
      num=parts.find(a=>a.type==='day').value;
      caption=parts.find(a=>a.type==='month').value;
    }else if(pickup.value){num='—';caption='Уточните дату'}
    page.querySelector('b').textContent=num;
    page.querySelector('span').textContent=caption;
    play(page.querySelector('b'),[{transform:'rotateX(-79deg)'},{transform:'rotateX(0)'}],630);
    play(el('pen').querySelector('path'),[{strokeDashoffset:1},{strokeDashoffset:0}],660,130);
  }
  pickup.addEventListener('input',flipDate);
  for(const question of root.querySelectorAll('details')){
    question.ontoggle=()=>{if(question.open && scrollY>0)play(el('book').lastElementChild,[{rotate:'-12deg'},{rotate:'12deg'},{rotate:'0deg'}],620)};
  }
  // The print head masks a full-size sheet. Each new impression is a separate
  // local vector file. No request fields are transferred into a souvenir.
  const press=el('press'),out=el('output'),counter=el('counter'),img=out.querySelector('img');
  let edition=0,printed=false,cycle=0;
  const titles=['Течение','Полдень','Дикий сад'];
  function refresh(){
    img.src='prints/edition-'+(edition+1)+'.svg';
    img.alt='Слой · '+titles[edition]+'. Коллекционный оттиск '+(edition+1)+' из трёх.';
    counter.textContent='0'+(edition+1)+' / 03  ·  '+titles[edition];
    el('saveprint').setAttribute('aria-label','Скачать постер «'+titles[edition]+'» в SVG');
  }
  refresh();
  function printAgain(){
    const code=++cycle;
    const prev=img.cloneNode();
    prev.removeAttribute('alt');
    prev.setAttribute('aria-hidden','true');
    edition=(edition+1)%3;printed=true;
    out.style.setProperty('--feed',1);
    refresh();
    if(!moving())return;
    prev.className='sloy-home-previous';
    el('stamp').append(prev);
    const fly=play(prev,[{transform:'translateY(0) rotate(0deg)',opacity:1},{transform:'translate(15%,25%) rotate(11deg)',opacity:0}],530);
    fly.finished.then(()=>prev.remove(),()=>prev.remove());
    play(img,[{transform:'translateY(-100%)'},{transform:'translateY(-48%)',offset:.49},{transform:'translateY(-46%)',offset:.56},{transform:'translateY(0)'}],1230,90);
    play(el('drums'),[{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],680);
    if(code===cycle)el('again').focus({preventScroll:true});
  }
  el('again').onclick=printAgain;
  el('saveprint').onclick=()=>{
    const name='sloy-0'+(edition+1)+'-'+['river','noon','garden'][edition]+'.svg';
    if(!window.sloyHomeEditions)return downloadFile(img.src,name);
    download(new Blob([window.sloyHomeEditions[edition]],{type:'image/svg+xml;charset=utf-8'}),name);
  };
  const merge=el('merge'),cal=el('calendar'),book=el('book');
  const smooth=v=>{const x=Math.min(1,Math.max(0,v));return x*x*(3-2*x)};
  const scene=(top,a,b)=>smooth((a-top/innerHeight)/(a-b));
  const put=(e,p,n)=>e.style.setProperty(p,n.toFixed(4));
  let waiting=false;
  function layout(){
    waiting=false;
    const full=moving(),top=merge.getBoundingClientRect().top;
    const date=cal.getBoundingClientRect().top,faq=book.getBoundingClientRect().top;
    const bottom=out.getBoundingClientRect();
    const plateTop=separations.getBoundingClientRect().top,lineTop=thread.getBoundingClientRect().top;
    const h=innerHeight;
    header.classList.toggle('sloy-home-away',scrollY>Math.max(160,h*.92));
    put(merge,'--gap',full?1-scene(top,1.03,.51):0);
    put(cal,'--swing',full?1-scene(date,1,.17):0);
    put(cal,'--swipe',full?1-scene(date,.83,.18):0);
    put(book,'--flip',full?scene(faq,.89,.05):0);
    put(thread,'--lead-in',full?1-scene(lineTop,1.04,.42):0);
    if(!separations.dataset.sloyHomeSet)put(separations,'--split',full?.9*(1-scene(plateTop,.91,.3)):0);
    if(!printed){
      const rest=document.documentElement.scrollHeight-scrollY-h;
      let extent=Math.min(bottom.height,h*.74);
      const feed=full?smooth((h-bottom.top)/(extent*.8+12)):1;
      put(out,'--feed',rest<12?1:feed);
    }
  }
  const queue=()=>{if(!waiting){waiting=true;requestAnimationFrame(layout)}};
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  new ResizeObserver(queue).observe(root);
  new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['class']});
  layout();
})();
