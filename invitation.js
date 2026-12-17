(() => {
  const $ = selector => document.querySelector(selector);
  const html=document.documentElement, invitation=$('#invitation'), tools=$('.tools');
  const original=$('#cover').cloneNode(true), media=matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton=$('#motion'), menu=$('#menu'), links=$('#links');
  let cover, opening, complete, openJob, cardJob, manualOff=false, observer;
  const once = new Set();
  const moving=()=>!media.matches&&!manualOff;
  const anim=(el,frames,ms,delay=0,easing='cubic-bezier(.22,.77,.23,1)')=>{
    if (!moving() || !el.animate) return;
    return el.animate(frames,{duration:ms,delay,easing,fill:'backwards'});
  };
  const stop=(el)=>el.getAnimations?.({subtree:true}).forEach(a=>{if(!a.animationName)a.cancel()});
  const appear=(el,delay,dy=12)=>anim(el,[{opacity:0,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],560,delay);
  if ('scrollRestoration' in history) history.scrollRestoration='manual';
  const heart=$('.heart'), medal=$('.medallion'), fan=$('.fan');
  const pleats=Array.from({length:17},(_,n)=>{
    const leaf=document.createElementNS('http://www.w3.org/2000/svg','use');
    leaf.setAttribute('href','#leaf');
    leaf.style.transform='rotate('+((n-8)*10)+'deg)';
    $('.pleats').append(leaf);
    return leaf
  });
  function fanOpen(){
    if(!moving())return;
    stop(fan);
    pleats.forEach((leaf,k)=>anim(leaf,[
      {transform:'rotate(-16deg)'},{transform:'rotate('+((k-8)*10.5)+'deg)',offset:.79},
      {transform:leaf.style.transform}],1150,Math.abs(8-k)*18,'cubic-bezier(.25,.69,.29,1)'));
    anim($('.tassel'),[-9,28,-23,13,-6,0].map(a=>({transform:'rotate('+a+'deg)'})),1980,150,'ease-in-out');
    anim($('.fan .stamp'),[{transform:'translate(-50%,-50%) rotate(-25deg)'},{transform:'translate(-50%,-50%) rotate(0deg)'}],1150);
    appear($('.place-details'),350);
  }
  function calendarShow(){
    if(!moving())return;
    stop($('.calendar'));
    anim($('.medallion .stamp'),[{transform:'rotateY(-540deg)'},{transform:'rotateY(15deg)',offset:.83},{transform:'rotateY(0)'}],1500);
    const rows=[...document.querySelectorAll('tbody tr')];
    rows.forEach((el,n)=>appear(el,100+n*105,8));
    // The heart takes a curved path across the actual date cells and finishes on Friday 1.
    const pos=heart.parentElement.getBoundingClientRect();
    const points=[[-4.8,4.7,-12,0],[-4.9,4,3,1],[-3.4,2.52,22,1],[-1,3.8,10,1],[.9,3,-12,1],[-.35,1.55,-18,1],[-2.3,1.2,-9,1],[-1.2,-.08,13,1],[0,0,0,1]];
    anim(heart,points.map(([x,y,angle,opacity],i)=>({transform:'translate('+x*pos.width+'px,'+y*pos.height+'px) rotate('+angle+'deg)',opacity,easing:i===0?'ease-out':'ease-in-out'})),3020,640,'linear');
    anim($('.first time'),[{opacity:.75},{opacity:1}],180,3440);
    appear($('#event'),3250,6);
  }
  medal.addEventListener('click',calendarShow);
  fan.addEventListener('click',fanOpen);
  const fold=$('.fold'),front=$('.card-front'),refold=$('.refold');
  function changeCard(open,focus=false){
    clearTimeout(cardJob);
    fold.classList.toggle('unfolded',open);
    front.setAttribute('aria-expanded',String(open));
    front.tabIndex=open?-1:0;
    front.inert=open;
    if(focus)observer?.unobserve(fold);
    if(focus || (open && document.activeElement===front)) (open?refold:front).focus({preventScroll:true});
    if(open && moving() && !cover) burst();
  }
  front.addEventListener('click',()=>changeCard(true,true));
  refold.addEventListener('click',()=>changeCard(false,true));
  const petals=$('.petals');
  for(let i=0;i<10;i++){
    const petal=document.createElement('i');
    petal.style.cssText='--x:'+((i*37+4)%99)+'%;--width:'+(5+i%4)+'px;--speed:'+(10+i%5)+'s;--delay:-'+(i*1.74)+'s';
    petals.append(petal)
  }
  function burst(){
    if(!moving() || !petals.animate)return;
    for(let i=0;i<13;i++){
      const p=document.createElement('i');
      p.style.cssText='--x:'+(19+(17*i)%65)+'%;top:48%;--width:'+(5+i%5)+'px;animation:none';
      petals.append(p);
      const x=(i%2?1:-1)*(30+i*5);
      const a=anim(p,[{opacity:0,transform:'translate(0,0)'},{offset:.25,opacity:.8,transform:'translate('+x+'px,-'+(28+5*i)+'px) rotate(80deg)'},{opacity:0,transform:'translate('+x*.8+'px,34vh) rotate(315deg)'}],1750+i*36,i*22,'ease-out');
      if(a) a.onfinish=a.oncancel=()=>p.remove();else p.remove();
    }
  }
  function menuOpen(open){
    links.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
    if(!open) setControls()
  }
  function setControls(){
    const onTop=window.scrollY < Math.min(145,innerHeight*.2) && links.hidden;
    $('#again').hidden=!onTop;
    menu.hidden=onTop
  }
  function observe(){
    observer?.disconnect();
    once.clear();
    const blocks=[...document.querySelectorAll('.reveal')];
    if(!moving()||!('IntersectionObserver'in window)){
      changeCard(true); return
    }
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const el=entry.target;
        const enough = el===fold ? .67 : (el===fan ? .55 : .32);
        const visible = entry.intersectionRect.height / Math.min(entry.boundingClientRect.height, innerHeight);
        if(!entry.isIntersecting || visible < enough-.005){
          if(!entry.isIntersecting)once.delete(el);
          if(el===fold && !el.classList.contains('unfolded')){
            clearTimeout(cardJob);
            once.delete(el);
          }
          continue;
        }
        if(once.has(el))continue;
        once.add(el);
        if(el!==fan&&el!==fold&&!el.matches('.calendar')) observer.unobserve(el);
        if(el===fold){
          cardJob=setTimeout(()=>{observer?.unobserve(el); if(!el.classList.contains('unfolded'))changeCard(true)},970)
        }else if(el.matches('.calendar')) calendarShow();
        else if(el===fan)fanOpen();
        else appear(el,0,19)
      }
    },{threshold:[0,.1,.15,.2,.25,.32,.4,.45,.5,.55,.6,.67,.75,.9]});
    [...blocks,fold,$('.calendar'),fan].forEach(el=>observer.observe(el));
  }
  function unseal(skip=false){
    if(opening){
      if(skip){invitation.classList.remove("enter");complete()}
      return;
    }
    if(!cover)return;
    opening=true;
    tools.hidden=false;
    if (!musicPaused) playMusic();
    window.scrollTo(0,0);
    complete=()=>{
      if(!cover)return;
      clearTimeout(openJob);
      html.classList.remove('sealed','opening');
      cover.remove();cover=null;opening=false;
      invitation.inert=false;
      invitation.focus({preventScroll:true});
      tools.hidden=false;
      setControls();
      if(!skip&&moving())burst();
      observe()
    }
    if(skip||!moving()){complete();return}
    html.classList.add('opening');
    openJob=setTimeout(complete,2550);
    invitation.classList.add('enter')
  }
  function bindCover(node){
    cover=node;opening=false;
    invitation.inert=true;
    html.classList.add('sealed');
    const button=$('#open');
    let startY=null,dragged=false,pulled=false;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||opening)return;
      dragged=false;pulled=false;
      const rect=button.getBoundingClientRect();
      if(e.clientY<rect.top+rect.height*.56)return;
      startY=e.clientY;
      button.setPointerCapture?.(e.pointerId);
      button.classList.add('pulling')
    });
    button.addEventListener('pointermove',e=>{
      if(startY===null||!e.isPrimary||opening)return;
      const distance=Math.max(0,e.clientY-startY);
      if(distance>8)dragged=true;
      button.style.setProperty('--pull',Math.min(58,distance*.76)+'px');
      if(distance>47) pulled=true
    });
    const reset=()=>{startY=null;button.classList.remove('pulling');if(!opening)button.style.removeProperty('--pull')};
    // Start sound on release so a touch gesture also activates playback on mobile.
    button.addEventListener('pointerup',e=>{
      if (!e.isPrimary) return;
      if (startY!==null && (pulled || e.clientY-startY>47)) unseal();
      reset();
    });
    button.addEventListener('pointercancel',reset);
    button.addEventListener('click',e=>{if(!dragged||!e.detail)unseal()});
    $('#skip').addEventListener('click',()=>unseal(true));
  }
  function replay(){
    if(cover)return;
    menuOpen(false);
    song.pause();
    if (song.readyState) song.currentTime=0;
    observer?.disconnect();
    clearTimeout(cardJob);
    stop(invitation);
    tools.hidden=true;
    invitation.classList.remove('enter');
    window.scrollTo({top:0,behavior:'instant'});
    const nextCover=original.cloneNode(true);
    document.body.prepend(nextCover);
    bindCover(nextCover);changeCard(!moving());
    $('#open').focus({preventScroll:true});
  }
  $('#again').addEventListener('click',replay);
  $('#replay').addEventListener('click',replay);
  menu.addEventListener('click',()=>menuOpen(links.hidden));
  document.addEventListener('click',e=>{
    if(!tools.contains(e.target)&&!links.hidden)menuOpen(false);
    const link=e.target.closest('a[href^="#"]');
    if(!link)return;
    e.preventDefault();
    const destination=$(link.getAttribute('href'));
    menuOpen(false);
    destination.tabIndex=-1;
    destination.focus({preventScroll:true});
    destination.scrollIntoView({behavior:moving()?'smooth':'instant',block:'start'});
    if(destination.id==='letter'&&!moving())changeCard(true)
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!links.hidden){menuOpen(false);menu.focus()}
  });
  const topWatch='IntersectionObserver'in window?new IntersectionObserver(setControls,{threshold:[0,.35,.5,.65,1]}):null;
  topWatch?.observe($('.hero'));
  window.addEventListener('scroll',setControls,{passive:true});
  function motionChanged(){
    html.classList.toggle('no-motion',!moving());
    motionButton.disabled=media.matches;
    motionButton.textContent=media.matches?'Motion reduced':manualOff?'Resume motion':'Pause motion';
    motionButton.setAttribute('aria-pressed',String(!moving()));
    if(!moving()){
      if(opening)complete();
      stop(invitation);stop(petals);
      changeCard(true);
    }
    if(!cover)observe();
  }
  motionButton.addEventListener('click',()=>{manualOff=!manualOff;motionChanged()});
  media.addEventListener?.('change',motionChanged);
  bindCover($('#cover'));motionChanged();
  if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  const music=$('#music');
  const song=new Audio();
  let musicPaused=false;
  song.loop=true; song.preload='none';
  function musicState(){
    music.setAttribute('aria-pressed',String(!song.paused));
    music.setAttribute('aria-label',song.paused?'Play music':'Pause music');
  }
  async function playMusic(){
    if(!song.src)song.src='assets/garden-soft.mp3';
    try{await song.play()}catch{
      musicState();
      if(song.paused&&!musicPaused) music.setAttribute('aria-label','Play music');
    }
  }
  music.addEventListener('click',()=>{
    musicPaused=!song.paused;
    if(musicPaused) song.pause(); else playMusic();
  });
  song.addEventListener('play',musicState);
  song.addEventListener('pause',musicState);
  window.addEventListener('pagehide',()=>song.pause());


  const target = Date.parse($('#event').dateTime);
  const units = document.querySelectorAll('.countdown b');
  let next;
  function tick() {
    clearTimeout(next);
    const left = Math.max(0, target - Date.now());
    const seconds = Math.ceil(left / 1000);
    const values = [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
    units.forEach((el,i) => {
      const value = String(values[i]).padStart(2,'0');
      if (el.textContent !== value) {
        el.textContent = value;
        if (!cover && el.closest('.countdown').matches('.ticking')) anim(el,[{transform:'translateY(-4px)',opacity:.4},{transform:'none',opacity:1}],265);
      }
    });
    if (left > 0) next = setTimeout(tick, (left % 1000 || 1000) + 6);
  }
  if('IntersectionObserver'in window) new IntersectionObserver(([item])=>item.target.classList.toggle('ticking',item.isIntersecting)).observe($('.countdown'));
  tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('pageshow', tick);
  const result = $('#result'), manual = $('#link');
  $('#share').addEventListener('click', async () => {
    const url = $('link[rel=canonical]').href;
    result.textContent = '';
    manual.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({title:document.title, text:'Shahnawaj & Ishrat — Wedding Reception, 01 January 2027', url});
        return;
      } catch(err) {
        if (err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      result.textContent = 'Invitation link copied';
    } catch {
      manual.value = url;
      manual.hidden = false;
      manual.focus();
      manual.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      manual.hidden = copied;
      result.textContent = copied ? 'Invitation link copied' : 'Select and copy the link below';
      if (copied) $('#share').focus({preventScroll:true});
    }
  });
})();
