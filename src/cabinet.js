(() => {
  'use strict';
  if (window.wexCabinet) return;
  const key = 'wex.showcase.cabinet.2';
  const text = x => String(x ?? '');
  const h = x => text(x).replace(/[&<>"]/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const now = () => new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  const day = () => new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
  const when = () => day()+' · '+now();
  const priceText = x => typeof x==='number' ? x.toFixed(2).replace('.',',')+' €' : text(x);
  function imageSource(src) {
    if (!src || text(src).length>220000) return '';
    try {
      const url=new URL(src, location.href);
      if (url.protocol==='data:' && /^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) return src;
      if (['https:','http:','file:','blob:'].includes(url.protocol)) return url.href;
    } catch {}
    return '';
  }
  const state = {
    active:'Подтверждён', mod:'Ожидает модератора', hold:'Чат на проверке', refund:'Полный возврат', done:'Сеанс завершён'
  };
  const closed = o => ['refund','done'].includes(o.status);
  const stopped = o => o.status==='hold'||closed(o);
  function initial(){
    return {
      user:'Максим', signed:true, alerts:true, savedAt:null,
      orders:[{id:2184,name:'Лиза',slug:'liza',service:'Dota 2 вдвоём',when:day()+' · 20:00–21:00',total:'13,20 €',photo:'/storage/v1/object/public/media-public/anketa/liza/1.webp',pay:'card',status:'active',
        messages:[['guest','Привет! За кого хочешь играть?','18:42'],['me','Хочу потренироваться на керри. Поможешь разобраться с линией?','18:44'],['guest','Конечно! Я возьму поддержку. Созвонимся за пять минут до начала?','18:45'],['me','Да, тогда до встречи!','18:46']]}],
      events:[{at:when(),label:'Лиза приняла заказ №2184. Чат открыт.',id:2184,read:false}],
      tickets:[],application:null
    };
  }
  function load(){
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.orders?.length&&Array.isArray(saved.events)&&Array.isArray(saved.tickets))return saved;
    } catch {}
    return initial();
  }
  let db=load(),persisted=true;
  function save(){
    try {localStorage.setItem(key,JSON.stringify(db));persisted=true}
    catch {persisted=false}
    window.dispatchEvent(new CustomEvent('wex:account',{detail:{user:db.user,signed:db.signed}}))
  }
  const icons={
    left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',x:'M5 5l14 14M5 19 19 5',
    user:'M4 21a8 8 0 0 1 16 0M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    chat:'M20 16a3 3 0 0 1-3 3H9l-5 3v-4a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3zM7 10h8m-8 4h4',
    bell:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0',
    orders:'M5 22V3l3 2 4-2 4 2 3-2v19l-3-2-4 2-4-2zM9 10h6m-6 5h4',
    safe:'M12 2l9 4v5q-1 8-9 11Q4 19 3 11V6zM8 12l3 3 5-6',
    help:'M3 15v-3a9 9 0 1 1 18 0v3M3 12h4v6H5q-2 0-2-3zm18 0h-4v6h2q2 0 2-3zM19 18q0 4-6 4',
    send:'M3 3l19 9-19 9 3-9zM6 12h9',card:'M2 5h20v14H2zM2 10h20M6 15h4',
    coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 8h8m-4 0v9m-5-5h10',
    ok:'M4 12l5 5L20 6',exit:'M11 4H4v16h7M9 12h12m-5-5 5 5-5 5',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l5 2'
  };
  const icon=id=>`<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
  let dlg,toast,timer,route,stack=[],current=db.orders[0].id,draft=null,tab='active',person='me',chatDraft={},ticketDraft='',submitted=null;
  const selected=()=>db.orders.find(o=>o.id===current)||db.orders[0];
  const pending=()=>db.events.filter(e=>!e.read).length;
  const isAscii=()=>document.documentElement.dataset.wex==='ascii';
  const btn=(act,label,val='',style='',sym='',extra='')=>`<button type="button" data-ca="${act}" data-cv="${h(val)}" class="cb-btn ${style}" ${extra}>${sym?icon(sym):''}${label}</button>`;
  const go=(to,label,sym='',style='')=>btn('go',label,to,style,sym);
  const chip=(act,label,v,on)=>btn(act,label,v,'cb-chip','','aria-pressed="'+!!on+'"');
  const action=(act,label,val='',sym='')=>btn(act,label,val,'cb-primary',sym);
  const submit=(label,sym='ok')=>`<button type="submit" class="cb-btn cb-primary">${icon(sym)}${label}</button>`;
  const pill=(value)=>`<span class="cb-pill">${value}</span>`;
  const pane=(html,cls='')=>`<section class="cb-pane ${cls}">${html}</section>`;
  const aside=(html)=>`<div class="cb-stack">${html}</div>`;
  const two=(main,side)=>`<div class="cb-two">${main}${side}</div>`;
  const label=body=>`<div class="cb-label">${body}</div>`;
  const title=txt=>`<h3>${txt}</h3>`;
  const note=txt=>`<p class="cb-sub">${txt}</p>`;
  const info=(a,b)=>`<div class="cb-row"><span>${a}</span><strong>${b}</strong></div>`;
  const money=(o)=>`<div class="cb-total"><span>${o.status==='refund'?'Возвращено':'Итого'}</span><b>${h(o.total)}</b></div>`;
  const avatar=o=>`<span class="cb-avatar">${h(o.name?.slice(0,1))}${imageSource(o.photo)?`<img src="${h(imageSource(o.photo))}" alt="" referrerpolicy="no-referrer">`:''}</span>`;
  const who=o=>`<div class="cb-who">${avatar(o)}<div><strong>${h(o.name)}</strong><small>${h(o.service)}</small></div></div>`;
  const schedule=o=>`<div class="cb-date">${icon('clock')}${h(o.when)}</div>`;
  const orderBtns=o=>closed(o)?btn('chat','Переписка',o.id,'','chat'):
    action('chat','Открыть чат',o.id,'chat');
  const statusBtn=(kind,name)=>btn('ask',name,kind);
  const empty=(head,t)=>pane(title(head)+note(t));
  function notify(msg){
    if(!toast){
      toast=document.createElement('div');
      toast.id='wx-cb-notice';
      toast.setAttribute('role','status');
    }
    (dlg?.open?dlg:document.body).append(toast);
    toast.textContent=text(msg);
    clearTimeout(timer);
    timer=setTimeout(()=>toast.remove(),2900);
  }
  function event(label,id=0){
    db.events.unshift({label,id,at:when(),read:false});
    db.events=db.events.slice(0,100);
    save();
  }
  function markOrder(o){
    db.events.forEach(e=>{if(e.id===o.id)e.read=true});
    save();
  }
  const titles={
    me:'Аккаунт',orders:'Мои заказы',chats:'Чаты',chat:'Чат заказа',mod:'Панель команды',
    notifications:'Уведомления',help:'Поддержка',safety:'Безопасность',rules:'Правила общения',
    contacts:'Связаться с командой',become:'Стать исполнителем',checkout:'Подтвердить заказ',
    legal:'Документы',logout:'Выйти из демо?',login:'Демо-аккаунт',ask:'Подтвердить действие'
  };
  function instrument(){
    if(dlg?.isConnected)return;
    dlg=document.createElement('dialog');
    dlg.id='wx-cabinet';
    dlg.setAttribute('aria-labelledby','cb-heading');
    document.body.appendChild(dlg);
    dlg.addEventListener('click',onClick);
    dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.addEventListener('keyup',e=>e.stopPropagation());
    dlg.addEventListener('close',()=>{if(!dlg.open){dlg.replaceChildren();stack=[];person='me'}});
    dlg.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
    dlg.addEventListener('input',e=>{
      if(e.target.name==='msg')chatDraft[current+person]=e.target.value;
      if(e.target.name==='ticket')ticketDraft=e.target.value;
      if(e.target.name==='nickname')e.target.setCustomValidity('');
    });
    dlg.addEventListener('submit',onSubmit);
  }
  function dismiss(){if(dlg.open)dlg.close()}
  function back(){
    if(!stack.length){dismiss();return}
    const old=stack.pop();
    current=old.id;tab=old.tab;person=old.person;
    show(old.route,true);
    dlg.querySelector('.cb-main').scrollTop=old.scroll;
  }
  function show(next,replace=false){
    instrument();
    if(dlg.open&&!replace&&next!==route)stack.push({id:current,route,tab,person,scroll:dlg.querySelector('.cb-main')?.scrollTop||0});
    route=next;
    if(!db.signed&&!['login','safety','rules','legal','help','contacts','logout'].includes(next)){
      route='login';stack=[];
    }
    render();
    if(!dlg.open)dlg.showModal();
    focusHeading();
  }
  function focusHeading(){
    dlg.querySelector('#cb-heading')?.focus({preventScroll:true});
    const log=dlg.querySelector('.cb-log');
    if(log)log.scrollTop=log.scrollHeight;
  }
  function render(){
    const toolbar=[['me','Аккаунт','user'],['orders','Заказы','orders'],['chats','Чаты','chat'],['notifications','Уведомления','bell'],['mod','Команда','safe'],['help','Помощь','help']];
    const nav=toolbar.map(([id,name,sym])=>btn('go',name+(id==='notifications'&&pending()?`<span class="cb-ind">${pending()}</span>`:''),id,'cb-navbtn',sym,(id===route||(id==='chats'&&route==='chat'))?'aria-current="page"':'')).join('');
    dlg.dataset.route=route;
    const output=views[route]();
    dlg.innerHTML=`<div class="cb-frame">
      <header class="cb-header"><div class="cb-heading-row">
        ${stack.length?btn('back','','','cb-square','left','aria-label="Назад"'):''}
        <h2 tabindex="-1" id="cb-heading">${h(titles[route])}</h2>
        ${btn('close','','','cb-square','x','aria-label="Закрыть кабинет"')}
      </div>
      <p class="cb-local">${isAscii()?'[ DEMO ]':'◆'} Локальное демо · Сообщения и платежи никуда не отправляются${persisted?'':' · Изменения до перезагрузки'}</p></header>
      ${db.signed&&route!=='ask'&&route!=='checkout'?`<nav class="cb-nav" aria-label="Кабинет">${nav}</nav>`:''}
      <div class="cb-main">${output}</div></div>`;
    dlg.querySelector('.cb-navbtn[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function open(path){
    const clean=text(path).split(/[?#]/)[0].replace(/^\/+|\/+$/g,'');
    const first=clean.split('/')[0];
    const allowed=['me','orders','chats','mod','notifications','help','safety','rules','contacts','become','legal','logout','login'];
    const id=Number(clean.split('/')[1]);
    stack=[];person='me';tab='active';current=db.orders[0].id;
    if(first==='orders'&&text(path).includes('past'))tab='past';
    if(first==='chats'&&db.orders.some(o=>o.id===id)){current=id;return show('chat',true)}
    if(first==='legal')tab=clean.split('/')[1]||'client_terms';
    return show(allowed.includes(first)?first:'help',true);
  }
  function book(input={}){
    if(!db.signed){db.signed=true;save()}
    draft={name:text(input.name||'Участница'),slug:text(input.slug),service:text(input.service||'Онлайн-сессия'),when:text(input.when||'Время по договорённости'),total:priceText(input.total),photo:imageSource(input.photo),pay:'card'};
    stack=[];person='me';
    show('checkout',true);
  }
  function checkout(){
    if(!draft)return empty('Заказ закрыт','Вернись к анкете, чтобы выбрать время.');
    const o=draft;
    const payment=`<div class="cb-tabs">${btn('pay','Карта','card','cb-chip','card','aria-pressed="'+(o.pay==='card')+'"')}${btn('pay','USDT','usdt','cb-chip','coin','aria-pressed="'+(o.pay==='usdt')+'"')}</div>`;
    const n=Number.parseFloat(o.total.replace(/\s+/g,'').replace(',','.').replace(/[^0-9.]/g,''));
    const approx=o.pay==='usdt'&&Number.isFinite(n)?note('Примерно '+(n*(o.total.includes('£')?1.28:o.total.includes('$')?1:1.10)).toFixed(2).replace('.',',')+' USDT по демонстрационному курсу.'):'';
    return two(pane(label('01 / Сеанс')+who(o)+schedule(o)+note('Проверь занятие и время. Если нужно что-то изменить, вернись к анкете.')+btn('close','Изменить выбор','','','left')),
      pane(label('02 / Оплата')+payment+money(o)+approx+note('Подтверждение создаст заказ и откроет локальный чат. Списаний не будет.')+action('confirm','Подтвердить заказ','','ok')+go('rules','Правила общения','','cb-link')));
  }
  function orders(){
    const archived=tab==='past';
    const sorted=db.orders.filter(o=>closed(o)===archived);
    const count=db.orders.filter(o=>!closed(o)).length;
    const tabs=`<div class="cb-tabs">${chip('orders','Активные · '+count,'active',!archived)}${chip('orders','Прошедшие · '+(db.orders.length-count),'past',archived)}</div>`;
    return tabs+(sorted.length?sorted.map(o=>pane(aside(label('Заказ №'+o.id)+who(o)+schedule(o))+aside(pill(state[o.status])+money(o)+note(o.pay==='card'?'Карта':'USDT'))+aside(orderBtns(o)+(o.status==='done'&&!o.review?btn('review','Оставить отзыв',o.id):o.review?note('Мой отзыв · '+o.review.rating+' / 5'):!closed(o)?statusBtnOrder(o):'')),'cb-ticket')).join(''):
      empty(archived?'Завершённых заказов пока нет':'Нет активных заказов',archived?'После завершения встречи здесь можно оставить отзыв.':'Закрой кабинет, выбери анкету в ленте и укажи время.'));
  }
  const statusBtnOrder=o=>btn('askRefund','Полный возврат',o.id);
  function chats(){
    return aside(db.orders.map(o=>{
      const line=o.messages.at(-1);
      return `<button type="button" class="cb-pane cb-convo" data-ca="chat" data-cv="${o.id}">${who(o)}<span class="cb-preview">${h(line?.[1])}</span>${pill(state[o.status])}${icon('right')}</button>`;
    }).join(''));
  }
  function bubble(o,m){
    const [from,msg,t]=m;
    const mine=from===person;
    const speaker=from==='guest'?o.name:db.user;
    if(from==='sys')return `<div class="cb-event">${h(msg)}</div>`;
    return `<div class="cb-msg ${mine?'cb-mine':''}">
      ${isAscii()?`<span>${h(t)} &lt;${h(mine?'Вы':speaker)}&gt;</span>`:''}
      <div>${h(msg)}${isAscii()?'':`<time>${h(t)}</time>`}</div>
    </div>`;
  }
  function chat(){
    const o=selected(),live=!stopped(o);
    const other=person==='me'?o:{name:db.user,service:'Заказчик'};
    const role=`<div class="cb-tabs">${chip('role','Клиент','me',person==='me')}${chip('role','Исполнитель','guest',person==='guest')}</div>`;
    const head=`<div class="cb-talk-head">${who(other)}${live&&o.status==='active'?btn('ask','Позвать модератора','mod','cb-small','safe'):go('help','Помощь','help','cb-small')}</div>`;
    const compose=live?`<form class="cb-form" data-form="compose"><input name="msg" type="text" maxlength="700" autocomplete="off" aria-label="Новое сообщение" placeholder="Напиши сообщение…" value="${h(chatDraft[current+person])}" required><button type="submit" class="cb-btn cb-square cb-primary" aria-label="Отправить">${icon('send')}</button></form>`:`<div class="cb-lock">${o.status==='hold'?'Отправка приостановлена до решения модератора':'Переписка доступна для чтения'}</div>`;
    const log=`<div role="log" tabindex="0" aria-label="Переписка" class="cb-log">${o.messages.map(m=>bubble(o,m)).join('')}</div>`;
    let operations='';
    if(live) operations+=action('ask','Завершить сеанс','done','ok')+statusBtn('hold','Остановить чат на проверку');
    if(!closed(o))operations+=statusBtn('refund','Полный возврат');
    if(o.status==='mod'||o.status==='hold')operations+=go('mod','Решение модератора','safe');
    if(o.status==='done'&&!o.review)operations+=action('review','Оставить отзыв',o.id);
    if(o.review)operations+=note('Моя оценка · '+o.review.rating+' / 5')+(o.review.msg?note(h(o.review.msg)):'');
    return two(pane(head+log+compose,'cb-talk'),pane(label('Заказ №'+o.id)+pill(state[o.status])+title(h(o.service))+schedule(o)+money(o)+operations+label('Пишу как')+role+go('orders','Все заказы','orders','cb-link')));
  }

  function me(){
    return two(pane(label('Ник и вход')+who({name:db.user,service:'Локальный аккаунт'})+
      `<form data-form="nick" class="cb-stack"><label>Отображаемое имя<input name="nickname" value="${h(db.user)}" maxlength="25" minlength="2" autocomplete="off" required></label>${submit('Сохранить имя')}</form>`+
      info('Мои заказы',db.orders.length)+info('Новые уведомления',pending())+go('logout','Выйти из демо','exit')),
      pane(label('Мой кабинет')+go('orders','Мои заказы','orders')+go('chats','Чаты','chat')+go('notifications','Уведомления','bell')+go('become','Стать исполнителем','user')+go('mod','Панель команды','safe')+go('safety','Безопасность')+go('legal','Документы')+note('Данные кабинета сохранены только в этом браузере. Выход из демо их не удаляет.')));
  }
  function notifications(){
    const list=db.events.map((e,i)=>pane(`<div>${label((e.read?'Прочитано':'Новое')+' · '+h(e.at))}<p>${h(e.label)}</p></div><div class="cb-tabs">${!e.read?btn('read','Прочитано',i,'cb-small','ok'):''}${e.id?btn('chat','В чат',e.id,'cb-small','chat'):''}</div>`,'cb-alert')).join('');
    return aside(`<div class="cb-tabs">${pending()?btn('allread','Прочитать все','','','ok'):pill('Всё прочитано')}${btn('alerts',db.alerts?'Скрыть всплывающие':'Включить всплывающие','','','bell')}</div>`+list);
  }
  function team(){
    const rows=db.orders.filter(o=>['hold','mod'].includes(o.status));
    const tickets=db.tickets.filter(t=>!t.closed);
    const orders=rows.map(o=>pane(label('Заказ №'+o.id)+who(o)+pill(state[o.status])+o.messages.slice(-3).map(m=>note(h(m[1]))).join('')+btn('chat','Переписка',o.id,'','chat')+action('resolve','Разрешить переписку',o.id)+statusBtnOrder(o))).join('');
    const help=tickets.map(t=>pane(label('Обращение №'+t.id+' · '+h(t.at))+note(h(t.msg))+btn('resolveTicket','Закрыть обращение',t.id))).join('');
    const app=db.application;
    const form=app?.pending?pane(label('Заявка исполнителя')+title(h(app.service))+note(h(app.about))+note('Указана цена '+h(app.price)+' € за час.')+btn('approve','Принять в демо','','','ok')):'';
    return aside(note('Просмотр от лица модератора. Решения затрагивают только заказы этого браузера.')+two(aside(label('Проверка чатов · '+rows.length)+(orders||empty('Очередь пуста','В чате нажми «Позвать модератора» или останови переписку для проверки.'))),aside(label('Поддержка и заявки')+(form+help||empty('Нет новых обращений','Здесь появляются вопросы из поддержки и заявки исполнителей.')))));
  }
  const steps=items=>items.map(([name,description],i)=>`<article class="cb-guide">${pill('0'+(i+1))}<div>${title(name)}${note(description)}</div></article>`).join('');
  const policy=()=>pane(steps([
    ['Сервис 18+','Только онлайн-игры, разговор и совместный просмотр кино для взрослых участников.'],
    ['Без политики','Политические дискуссии, агитация, дискриминация и оскорбления запрещены.'],
    ['Личные границы','Не требуй личных фотографий и встреч. Запись разговора возможна с согласия обоих участников.'],
    ['Помощь в чате','Если собеседник нарушает правила, останови чат и запроси проверку.']
  ])+go('help','Поддержка','help'));
  const safety=()=>pane(steps([
    ['Личные данные','Не передавай пароли, платёжные данные и коды подтверждения.'],
    ['Заказ и возврат','Сверь занятие и время перед заказом. Запросить возврат можно через «Мои заказы».'],
    ['Спорная ситуация','Позови модератора в чате. Для немедленной остановки переписки выбери «Остановить чат на проверку».']
  ])+go('rules','Правила общения','safe')+go('help','Поддержка','help'));
  const docs={
    client_terms:['Клиенты','Выбери занятие, срок и стоимость в анкете. После подтверждения появится заказ с перепиской. В локальном демо средства не списываются.'],
    performer_terms:['Исполнители','Услуги доступны с 18 лет. Укажи занятие, расписание и цену за час в анкете. В демо данные заявки доступны только в этом браузере.'],
    privacy:['Данные','Здесь сохраняются ник, заказы, заявки и переписка. Чтобы удалить их, очисти данные сайта в своём браузере. Не указывай в заявках личную или платёжную информацию.'],
    ranking:['Лента','В ленте показывается одна анкета за раз. На сайте доступность зависит от расписания. Демонстрационные анкеты не участвуют в настоящем рейтинге.']
  };
  function legal(){
    const d=Object.hasOwn(docs,tab)?docs[tab]:docs.client_terms;
    return pane(`<div class="cb-tabs">${Object.entries(docs).map(([k,v])=>chip('doc',v[0],k,v===d)).join('')}</div>`+title(d[0])+note(d[1])+note('Краткое описание демонстрации. Здесь нет действующей оферты.')+go('contacts','Контакты','help'));
  }
  function help(){
    const faq=[['Как изменить время?','До подтверждения закрой окно и поменяй время в анкете. Для уже оформленного демо-заказа можно выбрать полный возврат и создать новый заказ.'],['Как остановить чат?','В чате выбери остановку на проверку. Отправка сообщений станет недоступной до решения в панели команды.'],['Где посмотреть возврат?','После подтверждения возврата открой «Мои заказы» и вкладку «Прошедшие». Сумма отмечается в истории заказа.']];
    return two(pane(label('Частые вопросы')+faq.map(([q,a])=>`<details><summary>${q}</summary>${note(a)}</details>`).join('')+go('rules','Правила общения','safe')+go('safety','Безопасность')),
      aside(pane(label('Обратная связь')+note('Можно проверить работу поддержки. Обращение останется в локальной панели команды. Не указывай личные данные.')+
        `<form data-form="help" class="cb-stack"><textarea required name="ticket" rows="4" maxlength="1000" aria-label="Обращение" placeholder="Опиши вопрос…">${h(ticketDraft)}</textarea>${submit('Создать демо-обращение','help')}</form>`)+
        db.tickets.map(t=>pane(label('Вопрос №'+t.id)+note(h(t.msg))+pill(t.closed?'Закрыт':'На рассмотрении'))).join('')));
  }
  function become(){
    const a=db.application;
    if(a)return pane(label('Заявка исполнителя')+title(h(a.service))+note(h(a.about))+info('Цена за час',h(a.price)+' €')+pill(a.pending?'На проверке':'Принято в демо')+note('Анкета не публикуется. Заявка доступна только в панели команды на этом устройстве.')+go('mod','Открыть панель команды','safe'));
    return two(pane(label('Как это работает')+steps([['Опиши занятие','Расскажи, во что любишь играть или какие фильмы предпочитаешь.'],['Выбери цену','Укажи стоимость часа в евро.'],['Проверь заявку','Открой панель команды и посмотри, как выглядит заявка у модератора.']])),
      pane(label('Демо-заявка · 18+')+`<form data-form="apply" class="cb-stack">
        <label>Занятие<input required name="service" maxlength="60" placeholder="Например, Minecraft"></label>
        <label>Цена за час, €<input name="rate" type="number" required min="3" max="100" step="0.5" value="10"></label>
        <label>Что будем делать<textarea name="about" required maxlength="500" rows="3" placeholder="Без контактных данных"></textarea></label>
        ${submit('Сохранить заявку')}</form>`));
  }
  function ask(){
    const o=selected();
    const copy={
      refund:['Полный возврат','Заказ закроется, а чат останется для чтения. Отметим возврат всей суммы в демо.','Вернуть '+h(o.total)],
      hold:['Остановить переписку?','Сообщения сохранятся. Разблокировать чат можно будет в панели команды.','Передать на проверку'],
      mod:['Позвать модератора?','Обращение появится в панели команды на этом устройстве. Чат останется открытым.','Позвать модератора'],
      done:['Завершить сеанс?','Чат закроется. После завершения можно оставить отзыв об этом заказе.','Подтвердить завершение'],
      active:['Снять ограничение?','Проверка завершится. Участники смогут продолжить переписку.','Продолжить общение']
    };
    if(submitted==='review')return pane(who(o)+`<form data-form="review" class="cb-stack"><label>Оценка<select name="rate">${[5,4,3,2,1].map(k=>`<option value="${k}">${k} из 5</option>`).join('')}</select></label><label>Комментарий<textarea rows="3" name="body" maxlength="600"></textarea></label>${note('Отзыв останется в этом заказе на устройстве.')}${submit('Сохранить отзыв')}</form>`);
    const [head,desc,cta]=copy[submitted];
    return pane(title(head)+who(o)+note(desc)+action('status',cta,submitted,'ok')+btn('back','Отмена'));
  }
  const views={
    me,orders,chats,chat,mod:team,notifications,help,contacts:help,rules:policy,safety,legal,become,checkout,ask,
    login:()=>pane(title('Продолжить как '+h(db.user)+'?')+note('Доступ к заказам и чатам на этом устройстве. Вводить данные не нужно.')+action('enter','Войти в демо','','user')),
    logout:()=>pane(note('Переписка и заказы сохранятся на этом устройстве.')+action('leave','Выйти','','exit')+btn('back','Отмена'))
  };
  function updateOrder(status){
    const o=selected();
    if(closed(o))return;
    o.status=status;
    const message={hold:'Чат остановлен. Началась проверка.',mod:'Запрошена помощь модератора.',active:'Проверка завершена. Можно продолжить переписку.',done:'Сеанс завершён.',refund:'Подтверждён демо-возврат '+o.total+'.'}[status];
    o.messages.push(['sys',message,now()]);
    event('Заказ №'+o.id+'. '+message,o.id);
    show('chat',true);
    if(db.alerts)notify(message);
  }
  function onClick(e){
    const button=e.target.closest('button[data-ca]');
    if(!button){
      if(e.target===dlg){
        const r=dlg.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
      }
      return;
    }
    e.stopPropagation();
    const a=button.dataset.ca,v=button.dataset.cv;
    const refresh=()=>{render();focusHeading()};
    if(a==='close')return dismiss();
    if(a==='back')return back();
    if(a==='go'){
      if(v===route)return;
      if(v==='orders')tab='active';
      if(v==='legal')tab='client_terms';
      return show(v);
    }
    if(a==='enter'){db.signed=true;save();stack=[];return show('me',true)}
    if(a==='leave'){db.signed=false;save();dismiss();return notify('Выход из демо выполнен')}
    if(a==='pay'&&draft){draft.pay=v;return refresh()}
    if(a==='confirm'&&draft){
      const o={...draft,id:db.orders[0].id+1,status:'active',messages:[['sys','Демо-заказ подтверждён',now()],['guest','Привет! Время подходит. Что обсудим перед встречей?',now()]]};
      db.orders.unshift(o);
      current=o.id;draft=null;stack=[];person='me';
      event('Открыт чат с '+o.name+' по заказу №'+o.id,o.id);
      return show('chat',true);
    }
    if(a==='orders'||a==='doc'){tab=v;return refresh()}
    if(a==='role'){person=v;return refresh()}
    if(a==='chat'){current=Number(v);person='me';markOrder(selected());return show('chat')}
    if(['askRefund','review','resolve','ask'].includes(a)){
      if(a!=='ask')current=Number(v);
      submitted=({askRefund:'refund',review:'review',resolve:'active'})[a]||v;
      return show('ask');
    }
    if(a==='status'&&v===submitted)return updateOrder(v);
    if(a==='read'){db.events[Number(v)].read=true;save();return refresh()}
    if(a==='allread'){db.events.forEach(item=>item.read=true);save();return refresh()}
    if(a==='alerts'){db.alerts=!db.alerts;save();return refresh()}
    if(a==='approve'){db.application.pending=false;event('Заявка исполнителя принята в демо.');refresh();return notify('Заявка принята')}
    if(a==='resolveTicket'){db.tickets.find(t=>t.id===Number(v)).closed=true;event('Вопрос №'+v+' закрыт.');refresh();return notify('Обращение закрыто')}
  }
  function onSubmit(e){
    e.preventDefault();e.stopPropagation();
    const field=new FormData(e.target);
    const get=key=>text(field.get(key)).trim();
    const action=e.target.dataset.form;
    if(action==='compose'){
      const o=selected(),message=get('msg');
      if(stopped(o)||!message)return;
      o.messages.push([person,message,now()]);
      delete chatDraft[current+person];
      save();
      const log=dlg.querySelector('.cb-log');
      log.insertAdjacentHTML('beforeend',bubble(o,o.messages.at(-1)));
      log.scrollTop=log.scrollHeight;
      e.target.reset();e.target.elements.msg.value='';e.target.elements.msg.focus();
      return;
    }
    if(action==='nick'){
      const name=get('nickname');
      if(name.length<2){const el=e.target.elements.nickname;el.setCustomValidity('Укажи минимум два символа');el.reportValidity();return}
      db.user=name;save();render();notify('Имя сохранено');
    }
    if(action==='help'&&get('ticket')){
      let id=db.tickets.length+1;
      db.tickets.unshift({id,msg:get('ticket'),at:when(),closed:false});ticketDraft='';
      event('Обращение №'+id+' появилось в панели команды.');
      render();notify('Вопрос сохранён в демо');
    }
    if(action==='apply'){
      if(!get('service')||!get('about'))return notify('Заполни занятие и описание');
      db.application={service:get('service'),about:get('about'),price:get('rate'),pending:true};
      event('Заявка исполнителя ожидает проверки.');render();notify('Заявка сохранена');
    }
    if(action==='review'){
      const o=selected();o.review={rating:get('rate'),msg:get('body')};
      event('Отзыв по заказу №'+o.id+' сохранён.',o.id);
      back();notify('Отзыв сохранён');
    }
  }
  window.wexCabinet={open,book,notify};
})();
