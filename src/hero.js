// The host keeps ownership of its React tree. A separate island reads its public
// carousel, then uses the original same-origin destinations for all navigation.
(() => {
  const doc = document, root = doc.documentElement;
  const modes = [
    ['Выбираешь', 'Кто нравится, по фото и голосу', 'поиграть вместе'],
    ['Играете', 'Во что угодно, на созвоне', 'поиграть вместе'],
    ['Смотрите кино', 'Вместе обсуждаете фильм', 'посмотреть кино']
  ];
  const icons = {
    arrow:'M4 12h16m-6-6 6 6-6 6',
    pause:'M9 6v12m6-12v12',
    play:'M7 5l11 7-11 7z',
    select:'M5 4h14v16H5zM9 16c0-4 6-4 6 0m-1-7a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    game:'M7 6h10c3 0 3.6 3 4.8 10 .4 3-2 4-4 2l-2-2H8.3l-2 2c-2 2-4.6 1-4-2C3.4 9 4 6 7 6zm0 3v4m-2-2h4m7 1h.1m2-2h.1',
    film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4'
  };
  const icon = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
  const fmt = i => String(i).padStart(2,'0');

  // The wave, gamepad and clapperboard are made of text characters, not bitmaps.
  function textArt(mode) {
    const tones = ' .:;=+*o#%@';
    const grid = [];
    for(let i=0;i<22;i++){
      let line = '';
      for(let j=0;j<59;j++){
        const x=j/58, y=i/21;
        let d=0;
        if(mode===0){
          for(let k=0;k<14;k++){
            const wave = .5 + (.32*Math.sin(x*6+k*.22)+.13*Math.sin(12*x-k*.19))*Math.sin(x*Math.PI);
            d+=Math.max(0,.09-Math.abs(wave-y))*3.35;
          }
        }else if(mode===1){
          const dx=Math.abs(x-.5), tilt=dx-(.19+y*.13);
          const inside=(y>.19 && y<.6 && dx<.22)||Math.hypot(tilt,(y-.39)*.78)<.156 ||(y>.3 && y<.8&&Math.abs(tilt)<.145)||Math.hypot(tilt,(y-.8)*.85)<.12;
          if(inside)d=.41+Math.cos(10*y-6*x)*.2+Math.sin(y*6)*.23;
          if(Math.abs(x-.26)<.078&&Math.abs(y-.42)<.052||Math.abs(x-.26)<.026&&Math.abs(y-.42)<.13)d=1;
          if(Math.hypot(x-.74,(y-.4)*.59)<.045||Math.hypot(x-.82,(y-.5)*.59)<.045)d=1;
        }else{
          if(x>.14&&x<.86&&y>.36&&y<.91)d=(x<.18||x>.82||y>.84||y<.52)?.9:.18;
          if((y>.34&&y<.52||y<.39-.31*x&&y>.24-.31*x)&&x>.14&&x<.86)d=((x+y*.28)*7)%1>.47?1:.32;
          if(x>.45&&x<.58&&Math.abs(y-.67)<.125-(x-.45))d=1;
        }
        line+=tones[Math.min(tones.length-1,Math.floor(Math.max(0,d)*(tones.length-1)))];
      }
      grid.push(line);
    }
    return grid.join('\n');
  }
  const glyphs = modes.map((_,i)=>textArt(i));
  function facets(mode=0){
    const shades = ['#493089','#5237a4','#3c2874','#9076e5','#6740c5','#ab95ff','#7762d0','#c2acff'];
    const shapes = [
      ['0,56 103,0 71,81',2],['103,0 177,24 71,81',3],['177,24 240,76 71,81',4],
      ['240,76 178,156 71,81',1],['0,56 0,156 71,81',0],['71,81 0,156 178,156',2],
      ['178,156 0,156 137,244',0],['137,244 178,156 224,188',2],['178,156 240,76 224,188',6],
      ['103,0 190,27 133,14',7],['240,76 178,156 227,118',3],
      ['10,200 14,255 54,226',4],['14,255 43,261 54,226',5],['10,200 54,226 68,193',6],
      ['211,27 219,51 260,27',5],['211,27 260,27 241,2',7],['226,222 218,260 268,236',6],
      ['226,222 268,236 249,196',3]
    ];
    const game=[
      ['13,199 48,72 80,137',2],['48,72 85,54 80,137',5],['85,54 135,76 80,137',6],
      ['80,137 135,76 135,167',4],['80,137 135,167 84,167',1],['13,199 80,137 84,167',0],
      ['13,199 84,167 45,213',3],['13,199 45,213 19,217',1]
    ];
    const pad=[...game,...game.map(([points,n])=>[points.split(' ').map(x=>{let [a,b]=x.split(',');return (270-Number(a))+','+b}).join(' '),n]),
      ['61,104 101,104 101,118 61,118',7],['74,91 88,91 88,131 74,131',7],
      ['186,91 198,103 186,115 174,103',7],['206,111 218,123 206,135 194,123',7]];
    const reel=[
      ['15,64 255,64 255,212',5],['15,64 255,212 15,212',2],
      ['34,82 236,82 236,194',0],['34,82 236,194 34,194',1],
      ['34,82 155,82 34,194',2],['236,194 175,194 236,142',4],
      ['106,96 181,138 106,179',7],['106,179 181,138 106,138',3],
      ['108,220 161,220 181,236',2],['108,220 181,236 88,236',4]
    ];
    const selected=[shapes,pad,reel][mode];
    return `<svg class="wxh-facet" data-art="${mode}" viewBox="0 0 270 270" aria-hidden="true">${selected.map(([points,i])=>`<polygon points="${points}" stroke="${shades[i]}" stroke-width=".9" fill="${shades[i]}"/>`).join('')}</svg>`;
  }
  function readProfiles(home){
    const all = [...home.querySelectorAll('.px-ryad button')];
    const photos = [...home.querySelectorAll('.feed .stage .sl img')];
    const info = [...home.querySelectorAll('.px-inf > div[data-i]')];
    return info.map((card,i)=>{
      const name=card.querySelector('b')?.textContent.trim();
      const index=all.findIndex(b=>b.querySelector('b')?.textContent.trim()===name);
      const small=all[index]?.querySelector('img')||home.querySelector('.px-lica [data-i="'+i+'"] img');
      const full=photos.find(e=>e.alt.split(',')[0].trim()===name)||photos[index]||small;
      if(!name||!full)return null;
      let href='';
      for(const image of [full,small]){
        if(!image)continue;
        const u=new URL(image.src,location.href);
        const path=u.searchParams.get('url')||u.pathname;
        const match=path.match(/\/anketa\/([a-zA-Z0-9_-]+)\//)||path.match(/\/demo\/([a-zA-Z0-9_-]+)\./);
        if(match){href='/g/'+match[1];break}
      }
      if(!href && index===0)href=home.querySelector('.stage .nm[href^="/g/"]')?.getAttribute('href');
      if(!href)return null;
      const span=card.querySelector('span')?.cloneNode(true);
      span?.querySelector('i')?.remove();
      return {name,href,price:span?.textContent.trim()||'',tag:card.querySelector('p')?.textContent.trim()||'',
        rating:card.querySelector('span i')?.textContent.trim(),image:full.src,srcset:full.srcset,small:small?.src||full.src};
    }).filter(Boolean);
  }

  function mount(host,profiles){
    const el=doc.createElement('div');
    el.className='wxh';
    const count=profiles.length;
    el.innerHTML=`
      <div class="wxh-top">
        <div class="wxh-tip">Одному скучно?</div>
        <h1>Позови e-girl <span class="wxh-swap"></span></h1>
        <p>На Wex девушки 18+ составят тебе компанию онлайн. Выбираешь, кто нравится, платишь за час и созваниваетесь.</p>
        <div class="wxh-main"><a href="/lenta">Выбрать девушку ${icon('arrow')}</a><span>Деньги спишутся только после сессии</span></div>
      </div>
      <div class="wxh-cards">
        <div class="wxh-scenery" aria-hidden="true"><pre class="wxh-art"></pre>${[0,1,2].map(facets).join('')}</div>
        <button class="wxh-pause" type="button"></button>
        <a class="wxh-photo"><img alt="" sizes="(max-width:610px) 42vw, 320px" decoding="async" draggable="false" fetchpriority="high"></a>
        <div class="wxh-center">
          <div class="wxh-state"><span></span></div>
          <div class="wxh-row"><a class="wxh-name"></a><span class="wxh-star"></span></div>
          <div class="wxh-price"></div>
          <p class="wxh-tag"></p>
          <div class="wxh-dialog" aria-label="Пример диалога"><span></span><span></span></div>
        </div>
        <a class="wxh-invite">Позвать ${icon('arrow')}</a>
        <div class="wxh-picks" role="group" aria-label="Кого позвать">${profiles.map((_,i)=>`<button type="button" data-pick="${i}"><img alt="" draggable="false"></button>`).join('')}</div>
      </div>
      <div class="wxh-tabs" role="group" aria-label="Сценки">${modes.map(([label,desc],i)=>`
       <button type="button" data-tab="${i}"><span class="wxh-type">${icon(['select','game','film'][i])}<span>[${fmt(i+1)}]</span></span><span class="wxh-text"><b>${label}</b><small>${desc}</small></span><i></i></button>`).join('')}</div>`;
    const $=q=>el.querySelector(q),img=$('.wxh-photo img'),pause=$('.wxh-pause');
    const picks=[...el.querySelectorAll('[data-pick]')],tabs=[...el.querySelectorAll('[data-tab]')];
    const pref=matchMedia('(prefers-reduced-motion: reduce)');
    let index=0,mode=0,paused=pref.matches,onscreen=true,manual=false;
    for(const [i,b] of picks.entries()){
      b.setAttribute('aria-label',profiles[i].name);
      b.querySelector('img').src=profiles[i].small;
    }
    function select(next){
      index=(next+count)%count;
      const p=profiles[index];
      picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      for(const a of el.querySelectorAll('.wxh-invite,.wxh-photo,.wxh-name'))a.href=p.href;
      $('.wxh-photo').setAttribute('aria-label','Открыть профиль · '+p.name);
      $('.wxh-name').textContent=p.name;
      $('.wxh-star').textContent=p.rating?'★ '+p.rating:'';
      $('.wxh-price').textContent=p.price;
      $('.wxh-tag').textContent=p.tag;
      $('.wxh-state span').textContent=mode===0?'Анкета '+fmt(index+1)+' / '+fmt(count):mode===1?'В игре · голосовой чат':'Кинозал · совместный просмотр';
      if(img.src!==p.image){
        img.srcset=p.srcset||'';
        img.src=p.image;
      }
    }
    function updateState(){
      el.dataset.paused=String(paused||doc.hidden||!onscreen);
      pause.setAttribute('aria-pressed',String(paused));
      pause.setAttribute('aria-label',paused?'Продолжить сценку':'Остановить сценку');
      pause.title=pause.getAttribute('aria-label');
      pause.innerHTML=icon(paused?'play':'pause');
    }
    function scene(next){
      mode=next;
      el.dataset.scene=String(mode);
      $('.wxh-swap').textContent=modes[mode][2];
      $('.wxh-art').textContent=glyphs[mode];
      const lines=mode===1?['Слышно меня?','Да, запускай игру!']:['Включаем на три?','Раз, два, три…'];
      el.querySelectorAll('.wxh-dialog span').forEach((span,i)=>span.textContent=lines[i]);
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
      select(index);
    }
    function pick(i){ manual=true; select(i); paused=true; updateState() }
    pause.onclick=()=>{paused=!paused;if(!paused)manual=false;updateState()};
    picks.forEach((b,i)=>{
      b.onclick=()=>pick(i);
      b.onkeydown=e=>{
        if(['ArrowLeft','ArrowRight'].includes(e.key)){
          e.preventDefault();pick(index+(e.key==='ArrowLeft'?-1:1));picks[index].focus();
        }
      };
    });
    tabs.forEach((b,i)=>{
      b.querySelector('i').onanimationiteration=()=>{
        if(mode===0&&i===0&&!paused&&!manual)select(index+1);
      };
      b.onclick=()=>scene(i);
      b.querySelector('i').onanimationend=()=>{
        if(mode!==i||paused||!el.isConnected)return;
        if(i===2&&!manual)select(index+1);
        scene((i+1)%modes.length);
      };
    });
    let touch;
    $('.wxh-cards').addEventListener('touchstart',e=>{touch=e.touches[0]}, {passive:true});
    $('.wxh-cards').addEventListener('touchend',e=>{
      if(!touch||!e.changedTouches[0])return;
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)pick(index+(dx<0?1:-1));
      touch=null;
    }, {passive:true});
    // Delegate to the host's own Next links so in-app transitions keep the current context.
    el.addEventListener('click',e=>{
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      const link=e.target.closest('a[href]');
      if(!link)return;
      const original=[...host.parentElement.querySelectorAll('a[href]')].find(a=>!el.contains(a)&&a.href===link.href);
      if(original){e.preventDefault();original.click()}
    });
    const onPref=()=>{paused=pref.matches||manual;updateState()};
    const io=new IntersectionObserver(items=>{onscreen=items.at(-1).isIntersecting;updateState()});
    pref.addEventListener('change',onPref);
    doc.addEventListener('visibilitychange',updateState);
    scene(0);
    updateState();
    host.append(el);
    io.observe(el);
    return {el,disconnect:()=>{
      io.disconnect();
      pref.removeEventListener('change',onPref);
      doc.removeEventListener('visibilitychange',updateState);
      el.remove();
    }};
  }
  let current;
  function connect(){
    if(current&&current.el.isConnected)return;
    if(current){current.disconnect();current=null}
    const host=doc.querySelector('.gl-home > .hero:not(.px-zhdet)');
    if(!host||!host.querySelector('.px-s[data-idet] .px-inf'))return;
    const profiles=readProfiles(host.parentElement);
    if(profiles.length)current=mount(host,profiles);
  }
  function start(){
    new MutationObserver(connect).observe(doc.body,{childList:true,subtree:true,attributeFilter:['data-idet']});
    connect();
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
