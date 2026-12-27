// Страницы локальной демоверсии. Все пользовательские действия остаются на этом устройстве.
(() => {
'use strict'
if (!document.documentElement.hasAttribute('data-wex-demo')) return
const root=document.documentElement, $=(s,base=document)=>base.querySelector(s), $$=(s,base=document)=>Array.from(base.querySelectorAll(s))
const get=(key,alt,store=localStorage)=>{try{return JSON.parse(store.getItem('wex.local.'+key))??alt}catch{return alt}}
const set=(key,val,store=localStorage)=>{try{store.setItem('wex.local.'+key,JSON.stringify(val))}catch{}}
const e=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rates={EUR:1,USD:1.10,GBP:.86}
const symbols={EUR:'€',USD:'$',GBP:'£'}
let currency=get('currency','EUR')
if(!Object.hasOwn(rates,currency))currency='EUR'
const here=location.pathname, feed=here==='/lenta', profile=/^\/g\//.test(here),slug=here.slice(3)
const favoriteLinks='a[href*="fav%3D1"],a.ui-heart,a.lk[href*="/login"]'
let favorites=get('saved',{}), group,custom
const notify=t=>window.wexCabinet.notify(t)
function theme(t,push=false){
 if(!['ascii','poly'].includes(t))return
 root.dataset.wex=t
 try{sessionStorage.setItem('wx-theme',t);localStorage.setItem('wx-theme',t)}catch{}
 if(push){const u=new URL(location);u.searchParams.set('style',t);history.replaceState(history.state,'',u)}
 for(const el of $$('[data-wx-theme]'))el.setAttribute('aria-pressed',String(el.dataset.wxTheme===t))
}
theme(root.dataset.wex)
const moon=`<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 22 7v10l-10 5L2 17V7zM2 7l10 5 10-5m-10 5v10M7 4.5l10 5"/></svg>`
function controls(){
 const host=feed?$('.lf-top'):profile?$('.wex-full [class$="_bar"]'):$('.nv-b')
 if(!host||$('#wx-settings'))return
 group=document.createElement('div')
 group.id='wx-settings';group.className=feed?'ws-feed':profile?'ws-person':'ws-home'
 group.innerHTML=`<button title="Оформление, валюта и кабинет" aria-label="Оформление, валюта и кабинет" type="button" class="ws-toggle" data-wx="settings">${moon}</button>
 <div class="ws-pair"><button type="button" data-wx-theme="ascii">ASCII</button><button type="button" data-wx-theme="poly">Low Poly</button></div>
 <button type="button" class="ws-cur" data-wx="settings" title="Валюта и оформление">${currency} ﹀</button>`
 if(feed)host.append(group)
 else if(profile)host.insertBefore(group,$('[class$="_heart"]',host))
 else host.insertBefore(group,$('.nv-lb',host))
 theme(root.dataset.wex)
}
const dialog=(title,body)=>{
 if(!custom){
  custom=document.createElement('dialog');custom.id='wx-options'
  custom.setAttribute('aria-labelledby','wx-dialog-title')
  document.body.append(custom)
  custom.addEventListener('click',ev=>{if(ev.target===custom){let r=custom.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)custom.close()}})
 }
 custom.innerHTML=`<header><h2 id="wx-dialog-title">${title}</h2><button type="button" class="ws-close" data-wx="close" aria-label="Закрыть">×</button></header>${body}`
 if(!custom.open)custom.showModal()
}
function settings(){
 dialog('Оформление Wex',`<div class="ws-row"><button type="button" data-wx-theme="ascii">[ ASCII ]</button><button type="button" data-wx-theme="poly">◆ Low Poly</button></div>
 <h3>Валюта цен</h3><div class="ws-row">${Object.keys(rates).map(x=>`<button type="button" data-wx="currency" data-code="${x}" aria-pressed="${currency===x}">${x} ${symbols[x]}</button>`).join('')}</div>
 <p>Курсы примерные. При подтверждении заказа можно выбрать USDT.</p>
 <div class="ws-quick"><button data-wx="favorites">Избранное <b>${Object.keys(favorites).length}</b></button><button data-wx="orders">Мои заказы</button><button data-wx="chats">Чаты</button><button data-wx="me">Кабинет</button></div>
 <button class="ws-done" data-wx="close">Готово</button>`)
 theme(root.dataset.wex)
}
function showFavs(){
 const list=Object.entries(favorites).reverse()
 dialog('Избранное',list.length?`<div class="ws-list">${list.map(([key,f])=>`<div class="ws-line"><a href="/g/${e(key)}"><img src="${e(f.photo)}" alt=""><span><b>${e(f.name)}</b><small>${e(f.tag)}</small></span></a><button data-wx="remove" data-slug="${e(key)}" title="Убрать из избранного" aria-label="Убрать из избранного">♥</button></div>`).join('')}</div><a class="ws-done" href="/lenta">В ленту →</a>`:`<p>Нажимай на сердце в ленте или в профиле. Сохранённые анкеты появятся здесь.</p><a class="ws-done" href="/lenta">Листать ленту →</a>`)
}
function parseKey(a){
 try{return new URL(new URL(a.href).searchParams.get('next'),location.href).pathname.split('/g/')[1]?.split('/')[0]||slug}catch{return slug}
}
function hearts(){
 for(const a of $$(favoriteLinks)){
  const key=parseKey(a),on=!!favorites[key]
  if(a.dataset.wxSaved===String(on)&&a.dataset.wxId===key)continue
  a.dataset.wxId=key;a.dataset.wxSaved=String(on)
  a.setAttribute('aria-label',on?'Убрать из избранного':'В избранное')
  a.title=on?'Убрать из избранного':'В избранное'
  for(const t of a.childNodes)if(t.nodeType===3&&/избранно/i.test(t.nodeValue))t.nodeValue=on?'Сохранено':'В избранное'
 }
}
function saveFavorite(a){
 const key=parseKey(a),old=favorites[key]
 if(!key||!/^[a-z0-9-]+$/.test(key))return
 const parent=a.closest('.lf-it,.stage,.wex-full')||document
 const read=s=>$(s,parent)?.firstChild?.textContent.trim()
 if(old)delete favorites[key]
 else favorites[key]={name:read('h1,.nm,.li-n')||key,tag:read('[class$="_tag"],.cap .st,.li-t,.lf-ab')||'Открыть профиль',photo:$('.sl.on img,[class$="_phS"] img,.ph img',parent)?.src||''}
 set('saved',favorites);hearts();notify(old?'Удалено из избранного':'Анкета в избранном')
}
const converted=new WeakMap()
function format(t){
 return currency==='EUR'?t:t.replace(/(\d+(?:[.,]\d{1,2})?)\s*€/g,(_,n)=>(Number(n.replace(',','.'))*rates[currency]).toFixed(2).replace('.',',')+'\u00a0'+symbols[currency])
}
function money(n){
 if(n.nodeType!==3||(!converted.has(n)&&!n.nodeValue.includes('€')))return
 if(n.parentElement?.closest('style,script,textarea,#wx-cabinet,#wx-options,#wx-settings,[contenteditable]'))return
 const prev=converted.get(n),orig=prev&&prev.shown===n.nodeValue?prev.orig:n.nodeValue,shown=format(orig)
 converted.set(n,{orig,shown})
 if(shown!==n.nodeValue)n.nodeValue=shown
}
function translate(parent){
 if(parent.nodeType===3){money(parent);return}
 if(parent.nodeType!==1||parent.matches('script,style,svg,textarea'))return
 const walk=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT)
 while(walk.nextNode())money(walk.currentNode)
}
function checkout(){
 const root=$('.wex-full')
 if(!root)return
 const info=$('[class$="_tot"]',root)
 if(!info||info.getAttribute('aria-busy')==='true')return notify('Выбери время в расписании')
 const summary=$('small',info),date=summary?.lastChild?.textContent
 const name=$('h1',root)?.firstChild?.textContent,photo=$('[class$="_phS"] img',root)?.src
 const service=summary?.firstChild?.textContent,total=$('b',info)?.textContent
 if(!total||!date)return notify('Сначала выбери занятие и время')
 window.wexCabinet.book({name,slug,service,when:date,total:format(total),photo})
}
function remember(){
 const row=$('.lf-it[data-on=true]'), key=$('a.lf-go,.nm',row||document)?.getAttribute('href')?.slice(3)
 if(!key)return
 const photo=Math.max(0,$$('.ph .sl',row).findIndex(x=>x.classList.contains('on')))
 set('return',{key,photo},sessionStorage)
}
function returnToFeed(){
 const at=get('return',null,sessionStorage)
 if(at?.key){
  sessionStorage.setItem('wex-feed-at',at.key)
  sessionStorage.setItem('wex-from-lenta','/g/'+at.key)
 }
 location.assign('/lenta')
}
function go(url,trigger){
 const dest=url.pathname
 if(dest===here&&url.hash){
  const el=document.getElementById(url.hash.slice(1));if(el){el.scrollIntoView({behavior:'smooth',block:'start'});return}
 }
 if(here==='/')set('homeY',window.scrollY,sessionStorage)
 if(feed&&dest.startsWith('/g/')){
   remember();sessionStorage.setItem('wex-from-lenta',dest);sessionStorage.setItem('wex-feed-at',dest.slice(3))
   set('origin','feed',sessionStorage)
 }else if(dest.startsWith('/g/')){
   if(custom?.open||!profile)set('origin',custom?.open?'favorites':'home',sessionStorage)
   if(!profile)sessionStorage.removeItem('wex-from-lenta')
 }
 if(dest==='/lenta'&&profile)return returnToFeed()
 if(dest==='/lenta'&&!feed){
   sessionStorage.removeItem('wex-feed-at');set('return',null,sessionStorage)
 }
 if(dest.startsWith('/g/')&&url.hash==='#order'){
   const i=trigger?.closest('.lf-pr')?$$('a',trigger.closest('.lf-pr')).indexOf(trigger):0
   set('pick',{slug:dest.slice(3),i:Math.max(0,i)},sessionStorage)
 }
 location.assign(dest+url.search+url.hash)
}
function cabinet(path){
 custom?.close()
 for(const node of $$('dialog[open].nv-more'))node.close()
 window.wexCabinet.open(path)
}
function back(){
 const origin=get('origin','',sessionStorage)
 if(origin==='feed'&&get('return',null,sessionStorage))return returnToFeed()
 if(origin==='favorites')return location.assign('/#saved')
 if(origin==='home')return location.assign('/#showcase')
 if(document.referrer.startsWith(location.origin+'/'))return history.back()
 location.assign('/lenta')
}
function intercept(ev){
 const el=ev.target.closest('a[href],button')
 if(!el||el.closest('#wx-cabinet')||ev.button>0)return
 const stop=()=>{ev.preventDefault();ev.stopImmediatePropagation()}
 if(el.dataset.wxTheme){
  stop();theme(el.dataset.wxTheme,true);return
 }
 if(el.dataset.wx){
  stop()
  switch(el.dataset.wx){
   case 'settings':return settings()
   case 'close':return custom.close()
   case 'remove':delete favorites[el.dataset.slug];set('saved',favorites);hearts();return showFavs()
   case 'favorites':return showFavs()
   case 'currency':
    currency=el.dataset.code;set('currency',currency);translate(document.body)
    if($('.ws-cur'))$('.ws-cur').textContent=currency+' ﹀'
    return settings()
   default:return cabinet('/'+el.dataset.wx)
  }
 }
 if(el.matches('button.nv-i')){stop();return cabinet('/notifications')}
 if(el.matches('button[class$="_back"]')&&profile){stop();return back()}
 if(el.matches('button[class$="_dele"]')&&profile){
  stop()
  const url=location.origin+here+'?style='+root.dataset.wex
  return navigator.clipboard?.writeText(url).then(()=>notify('Локальная ссылка скопирована')).catch(()=>dialog('Ссылка на профиль','<input readonly value="'+e(url)+'">'))
 }
 if(el.matches('button')&&el.textContent.trim()==='Выйти'){stop();return cabinet('/logout')}
 if(el.matches(favoriteLinks)){stop();return saveFavorite(el)}
 if(!el.matches('a[href]'))return
 const url=new URL(el.href),path=url.pathname
 if(url.origin!==location.origin){stop();return cabinet('/contacts')}
 if(ev.ctrlKey||ev.metaKey||ev.shiftKey)return
 stop()
 if(el.closest('#wx-options')&&path!=='/lenta')set('origin','favorites',sessionStorage)
 if(path==='/favorites'){for(const d of $$('dialog.nv-more[open]'))d.close();return showFavs()}
 if(path==='/how'||path.startsWith('/how/'))return go(new URL('/#how',location.href))
 if(path==='/login'&&el.matches('[class*="_cta"]'))return checkout()
 if(path==='/login'&&el.textContent.includes('Пожаловаться'))return cabinet('/contacts')
 if(path==='/'||path==='/lenta'||path.startsWith('/g/'))return go(url,el)
 cabinet(path)
}
window.addEventListener('click',intercept,true)
window.addEventListener('keydown',event=>{
 if(event.altKey&&['Digit1','Digit2'].includes(event.code)){event.preventDefault();return theme(event.code==='Digit1'?'ascii':'poly',true)}
 if(!feed||!['Escape','Enter'].includes(event.key))return
 if($('dialog[open]')||event.target.closest('input,textarea,a,button,[role=button]'))return
 if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();location.assign('/')}
 if(event.key==='Enter'){const a=$('.lf-it[data-on=true] .lf-go');if(a){event.preventDefault();event.stopImmediatePropagation();go(new URL(a.href),a)}}
},true)
function accountBadge(state){
 if(!state)return
 const nick=state.signed?state.user:'Войти'
 for(const el of $$('.nv-me,.nv .ui-menu__head')){
   const av=$('.ui-av',el)
   if(av)av.textContent=state.signed?Array.from(nick)[0].toUpperCase():'→'
   if(el.matches('.nv-me'))el.setAttribute('aria-label',state.signed?'Аккаунт · '+nick:'Войти в демо')
   else if($('b',el))$('b',el).textContent=nick
 }
}
window.addEventListener('wex:account',ev=>accountBadge(ev.detail))
function tracks(){
 if(!Array.isArray(window.wexLocalTracks))return
 const allowed=new Set(window.wexLocalTracks)
 for(const row of $$('.lf-it:has(.pl-d),.wex-full:has([class$="_tq"])')){
  const key=profile?slug:$('a.lf-go',row)?.getAttribute('href')?.slice(3)
  if(key&&!allowed.has(key))row.classList.add('wx-no-track')
 }
}
function activate(){
 controls();hearts();translate(document.body);tracks()
 try{accountBadge(JSON.parse(localStorage.getItem('wex.showcase.cabinet.2')))}catch{}
 let update
 new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='characterData')money(r.target)
   else if(r.type==='childList')for(const n of r.addedNodes)translate(n)
   if(r.type==='attributes'||r.addedNodes.length&&[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches('svg,path,i,b,span')))update=true
  }
  if(update){update=false;hearts();if(!group?.isConnected)controls();if(feed)tracks()}
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['href']})
}
function restore(){
 const origin=get('origin','',sessionStorage),target=get('return',null,sessionStorage)
 if(feed&&target){
  const scroller=$('.lf-fd'),row=$$('.lf-it').find(r=>r.querySelector('a[href="/g/'+target.key+'"]'))
  if(scroller&&row){
   scroller.scrollTo(0,row.offsetTop)
   let i=0
   const restorePhoto=()=>{
    if(i++>15)return
    const here=$$('.sl',row).findIndex(p=>p.classList.contains('on'))
    if(here<target.photo&&here>=0)row.querySelector('.lf-arr.r')?.click()
    if(here!==target.photo)setTimeout(restorePhoto,300)
   }
   setTimeout(restorePhoto,270)
  }
 }
 if(profile){
  if(origin==='feed'&&target){
   const b=$('.wex-full [class$="_back"] span')
   if(b&&b.textContent!=='К ленте')b.textContent='К ленте'
   if(slug===target.key&&target.photo>0){
    const imgs=$$('[class$="_phM"] button,.wex-full [class$="_phM"] [role=button]')
    imgs[target.photo]?.click()
   }
  }
  if(location.hash==='#order'){
   const pick=get('pick',null,sessionStorage)
   const options=$$('button[class$="_svc"]')
   const chosen=options[pick?.slug===slug?pick.i:0]||options[0]
   if(chosen&&chosen.getAttribute('aria-pressed')!=='true')chosen.click()
   set('pick',null,sessionStorage)
  }
 }
 if(here==='/'){
  const query=new URLSearchParams(location.search),section=query.get('panel')
  if(section){
   query.delete('panel')
   history.replaceState(history.state,'','/'+(query.size?'?'+query:''))
   if(section==='/favorites')showFavs()
   else cabinet(section)
  }
 }
 if(here==='/'&&location.hash==='#saved')showFavs()
 if(here==='/'&&location.hash==='#showcase')window.scrollTo({top:get('homeY',0,sessionStorage),behavior:'instant'})
 if(here==='/'&&location.hash==='#how')$('#how')?.scrollIntoView({behavior:'instant'})
}
let running=false
function startLocal(){
 if(running)return
 running=true
 // Next монтирует отдельные границы страницы параллельно с обработчиками формы.
 const afterLoad=()=>setTimeout(()=>requestAnimationFrame(()=>{activate();setTimeout(restore,120)}),400)
 if(document.readyState==='complete')afterLoad()
 else addEventListener('load',afterLoad,{once:true})
}
if(window.__wexReady)startLocal()
else window.addEventListener('wex:hydrated',startLocal,{once:true})
window.addEventListener('load',()=>setTimeout(startLocal,2200),{once:true})
})()
