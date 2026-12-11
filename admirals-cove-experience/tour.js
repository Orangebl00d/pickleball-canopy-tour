(() => {
  'use strict';
  const views = [
    {id:'club-life',title:'The walk to the courts.',description:'The glass keeps the games on both sides of the path in view.',label:'Club life',photo:'members',comparison:'walkway',alt:'An evening view along the walkway between courts'},
    {id:'walkway',title:'Along the glass.',description:'Low glass panels along the walkway keep stray balls off the path.',label:'Walkway',photo:'walkway',comparison:'walkway',alt:'Glass court surrounds along a walkway at sunset'},
    {id:'canopy',title:'Under the canopy.',description:'A single canopy spans four pickleball courts. Explore the shade as the sun moves.',label:'Canopy',photo:'canopy',comparison:'canopy',alt:'Pickleball courts beneath a canopy'},
    {id:'aerial',title:'Above Admirals Cove.',description:'The covered courts sit alongside the outdoor courts near the marina.',label:'Aerial',photo:'hero',comparison:'hero',alt:'An aerial view of the proposed courts'},
    {id:'entry',title:'At the entrance.',description:'The club’s mark is etched into the glass door.',label:'Entry',photo:'door',comparison:'door',alt:'A glass entrance to the courts'},
    {id:'baseline',title:'On court, looking out.',description:'Ten feet of glass frame the view from the baseline.',label:'Baseline',photo:'court',comparison:'court',alt:'A baseline view through the glass'},
    {id:'gate-detail',title:'A closer look.',description:'Black steel frames the glass door, with a clear view through to the courts.',label:'Gate detail',photo:'entrance.png',comparison:'door',alt:'A modeled view of the court entrance'}
  ];
  const $ = id => document.getElementById(id);
  const app=$('experience'), stage=$('stage'), range=$('compareRange');
  let changeId=0;
  let index=Math.max(0,views.findIndex(v=>'#'+v.id===location.hash)),timer=null,comparing=false,startX=0,startY=0;
  function photo(v){return './images/'+v.photo+(v.photo.endsWith('.png')?'':'.jpg')}
  function stop(){if(timer){clearInterval(timer);timer=null}$('playLabel').textContent='Play the tour';$('playIcon').textContent='▶';$('play').setAttribute('aria-pressed','false')}
  function split(){app.style.setProperty('--split',range.value+'%')}
  function show(){
    const v=views[index],src=photo(v);
    const current=$('heroImage'),version=++changeId;
    const outgoing=current.getAttribute('src')!==src&&current.complete&&current.naturalWidth&&!comparing&&!matchMedia('(prefers-reduced-motion: reduce)').matches?current.cloneNode(false):null;
    if(outgoing){
      outgoing.removeAttribute('id');outgoing.setAttribute('aria-hidden','true');outgoing.alt='';outgoing.classList.add('outgoing');
      stage.querySelector('.outgoing')?.remove();current.after(outgoing);
    }else stage.querySelector('.outgoing')?.remove();
    current.src=src;current.alt=v.alt;$('background').src=src;
    if(outgoing)current.decode().catch(()=>{}).then(()=>{
      if(version!==changeId)return outgoing.remove();
      const a=outgoing.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'});
      a.onfinish=()=>outgoing.remove();
    });
    $('title').textContent=v.title;$('description').textContent=v.description;
    $('viewNumber').innerHTML=String(index+1).padStart(2,'0')+' <span>/</span> '+String(views.length).padStart(2,'0');
    $('glassImage').src='../data/walk/stills/'+v.comparison+'.jpg';
    $('fenceImage').src='../data/walk/stills/'+v.comparison+'__fence.jpg';
    document.querySelectorAll('.thumb').forEach((b,i)=>{b.setAttribute('aria-current',String(i===index));if(i===index)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})});
    const path=location.pathname+location.search+'#'+v.id;
    history.replaceState(null,'',path);
    $('shadeLink').href='./shade.html#'+encodeURIComponent(v.id);
  }
  function setCompare(on){
    comparing=on;app.classList.toggle('comparing',on);$('compareLayer').hidden=!on;$('compareHelp').hidden=!on;
    $('compare').setAttribute('aria-pressed',String(on));$('compareLabel').textContent=on?'Close comparison':'Compare glass & fence';
    $('shortCompare').textContent=on?'Close':'Compare';
    $('compare').setAttribute('aria-label',on?'Close comparison':'Compare glass with chain link and windscreen');
    if(on){stop();range.value=50;split()}
  }
  function step(n){index=(index+n+views.length)%views.length;show()}
  const strip=$('filmstrip');
  views.forEach((v,i)=>{
    const b=document.createElement('button'),im=document.createElement('img'),label=document.createElement('span');
    b.className='thumb';b.type='button';b.setAttribute('aria-label','Show '+v.label);b.setAttribute('aria-current','false');
    im.src=photo(v);im.alt='';im.loading=i===0?'eager':'lazy';label.textContent=v.label;b.append(im,label);
    b.addEventListener('click',()=>{stop();index=i;show()});strip.append(b)
  });
  $('previous').addEventListener('click',()=>{stop();step(-1)});
  $('next').addEventListener('click',()=>{stop();step(1)});
  $('play').addEventListener('click',()=>{
    if(timer)return stop();
    if(comparing)setCompare(false);
    $('playLabel').textContent='Pause the tour';$('playIcon').textContent='Ⅱ';$('play').setAttribute('aria-pressed','true');
    step(1);timer=setInterval(()=>step(1),6200)
  });
  $('compare').addEventListener('click',()=>setCompare(!comparing));
  range.addEventListener('input',split);
  $('present').addEventListener('click',()=>{
    const on=app.classList.toggle('presenting');
    $('present').setAttribute('aria-pressed',String(on));
    $('present').setAttribute('aria-label',on?'Exit presentation mode':'Enter presentation mode');
    $('presentLabel').textContent=on?'Exit presentation':'Present';
    if(on){setCompare(false)}
  });
  stage.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(comparing)return;
    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4){stop();step(dx<0?1:-1)}
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.target.matches('input')&&e.key!=='Escape')return;
    if(e.key==='ArrowRight'){stop();step(1)}
    if(e.key==='ArrowLeft'){stop();step(-1)}
    if(e.key==='Escape'){if(comparing)setCompare(false);else if(app.classList.contains('presenting'))$('present').click()}
  });
  window.addEventListener('hashchange',()=>{const i=views.findIndex(v=>'#'+v.id===location.hash);if(i>=0){index=i;show()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  split();show()
})();
