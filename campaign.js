'use strict'
// Permanent logbook and the current voyage live in the same save as the active battle.
let filter=-1,returnToRoute=false
function leaveLibrary(){
 if(typeof plusDeckReturn!=='undefined'&&plusDeckReturn){plusDeckReturn=false;sagaReturn=false;secondBook();return}
 if(typeof sagaReturn!=='undefined'&&sagaReturn){sagaReturn=false;island(chronicle().at);return}
 if(returnToRoute&&world().run)route()
 else home()
 returnToRoute=false
}
function vignette(i){
 const row=Math.floor(i/2)
 return '<div class="vignette" style="--x:'+(i%2*100)+'%;--y:'+(row*100/3)+'%"></div>'
}
function swarm(){
 if(reduced())return
 for(let i=0;i<6;i++){
  const bee=document.createElement('span')
  bee.className='littleBee'
  const {x,y}=center(find('scenery'))
  bee.style.left=x+'px';bee.style.top=y+'px'
  document.body.append(bee)
  const dx=innerWidth*(.2+.65*Math.random()),dy=innerHeight*(Math.random()-.45)
  const a=bee.animate([{transform:'scale(0)'},{transform:'translate('+dx*.45+'px,'+(dy-60)+'px) scale(1.4)'},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0}],{duration:1380+i*80,delay:i*65,fill:'both'})
  a.onfinish=()=>bee.remove()
 }
}
function world(){
 data.world??={day:1,owned:[],seen:[...data.wins],rewards:[],victories:data.wins.length,contract:-1,done:[],badges:[],crew:0,ship:[],wolf:0,evo:0,rival:'',duels:0}
 return data.world
}
const found=()=>cards.filter(c=>limit(c.id)).length
const familyIds=f=>Array.from({length:5},(_,i)=>22+5*f+i)
function copyLimit(id){return [16,18,19,20,21].includes(id)||id>=637?1:2}
function preset(f,owned=true,other=-1){
 const ids=[...familyIds(f),...familyIds(other).filter(()=>other>=0),...cards.filter(c=>c.family===f&&c.id<22).map(c=>c.id),0,3,6,10,12,1,2,4,8,9,11,14,5,7,13]
 return [...new Set(ids)].flatMap(id=>Array(owned?limit(id):copyLimit(id)).fill(id)).slice(0,30)
}
function award(b){
 if(b.saga)return sagaAward(b)
 const w=world(),m=b.m,win=b.result==='win'
 b.first=win&&!b.practice&&!data.wins.includes(m)
 if(b.first)data.wins.push(m)
 b.prize=win&&!b.practice?(b.first?35:10):0
 b.news=[]
 if(b.practice)return
 if(win&&wanted()===m){b.prize+=12;b.news.push('Розыск · +12')}
 w.day++;w.wolf+=b.wolves
 if(!win){checkBadges(b);return}
 w.victories++
 progressAfterWin(b)
 if(m===16){w.duels++;w.rival=b.spells>=b.units?'magic':'army'}
 if(b.contract>=0&&objective(b)){
  b.prize+=25;b.news.push('Контракт выполнен · +25')
  if(!w.done.includes(b.contract))w.done.push(b.contract)
  w.contract=-1
 }
 if(b.voyage&&w.run){
  const r=w.run
  if(m===1){
   w.hunts=(w.hunts||0)+1;b.prize+=r.purse+30;w.run=null
   b.news.push('Верден спасён · +'+(30+r.purse))
  }else{
   r.step++;r.path.push(m)
   if([0,5,7,9,11,13].includes(m))r.clues=Math.min(2,r.clues+1)
   else r.purse+=15
   r.hp=Math.min(30,b.hp+8)
   b.news.push('Привал · '+r.hp+' ♥ к следующему бою')
  }
 }
 const unseen=shuffle(cards.slice(22,97).filter(c=>!limit(c.id)&&(m<4||m>15||c.id!==missions[m].id)).map(c=>c.id))
 const primary=cards[missions[m].id]?.family??(m-7)
 unseen.sort((a,b)=>Number(cards[b].family===primary)-Number(cards[a].family===primary))
 if(unseen.length)w.rewards.push(unseen.slice(0,3))
 else b.prize+=10
 if(b.first&&m>=4&&m<=15&&!limit(missions[m].id)){
  w.owned.push(missions[m].id);b.gift=missions[m].id
 }
 checkBadges(b)
}
function achievements(){
 const w=world()
 return [['Первые следы',w.victories>=1],['По обе стороны льда',[0,1,2,3].every(i=>data.wins.includes(i))],['Друзья леса',w.wolf>=3],['Хранитель Вердена',!!w.hunts],['Тайная тропа',w.secret],['Охотник по найму',w.done.length===5],['Заклятые друзья',w.duels>=3],['За краем карты',[17,18,19,20,21].every(i=>data.wins.includes(i))],['Полный альбом',found()===cards.length]]
}
function checkBadges(b){
 const w=world()
 achievements().forEach(([name,ok],i)=>{
  if(ok&&!w.badges.includes(i)){w.badges.push(i);if(b)b.news.push('✦ '+name)}
 })
}
function launch(m,mode=''){
 const w=world(),practice=mode==='trial',r=mode==='path'?w.run:null
 if(!w.seen.includes(m)&&!practice)w.seen.push(m)
 const chapter=mode==='chapter'
 const opt={chapter:chapter?1+Math.floor(lodge().stage/2):0,stage:chapter?lodge().stage:-1,boon:chapter?lodge().boon:0,practice,voyage:!!r,clues:r?.clues||0,relic:r?.relic??-1,hp:r?.hp||30,companion:practice?0:w.crew,
  evo:practice?0:w.evo,contract:practice||chapter?-1:w.contract,rival:w.rival}
 data.fight=newFight(m,practice?preset(w.trial,false,w.partner??-1):data.deck,opt)
 if(m===16){data.fight.bonusHp=Math.min(w.duels,4);data.fight.boss+=data.fight.bonusHp}
 if(!practice&&w.ship.includes(2))data.fight.armor++
 sel=null;save();board()
}
function revisit(b){
 if(b.saga)return sagaStart(b.m)
 if(b.chapter)launch(b.m,'chapter')
 else if(b.practice)launch(b.m,'trial')
 else launch(b.m,b.voyage?'path':'')
}
function compass(){
 const w=world()
 return '<div class="compass">'+button('route',w.run?'Продолжить путь':'Поход по Вердену','gold')+button('guild','Гильдия'+(w.rewards.length?' ✦':''))+button('codex','Бестиарий')+'</div>'
}
function tile(cmd,id,name,note,off=false){
 return button(cmd,art(id)+'<span><b>'+name+'</b><small>'+note+'</small></span>','trailCard',off)
}
function panel(title,body,back='map'){
 show('travel',header(title,back)+'<section class="trail">'+body+'</section>')
}
const wanted=()=>[4,5,7,9,10,12,13,14,11,6,8][(world().day-1)%11]
function rumor(){
 const m=wanted()
 return tile('visit:'+m,missions[m].id,'Розыск · '+missions[m].name,'Только сегодня · премия 12 <i class="coin" role="img" aria-label="монет"></i> за победу')
}
function guild(page=0){
 const w=world(),tabs=['Гавань','Походы','Арена']
 // Pass 9: the guild opens gradually, like the city map. «Открыть всё сразу» lifts every lock.
 const wins=Math.max(w.victories,totalLegs()),open=n=>data.allPlaces||wins>=n
 const gate=(n,cmd,id,name,note)=>open(n)?tile(cmd,id,name,note):tile(cmd,id,name,'Откроется после '+n+(n===1?' победы':' побед'),true)
 const spots=[
  (!w.gift?tile('welcome',14,'Подарок Бруно','Выбери первые пять карт'):'')+
  (w.rewards.length?tile('prizes',79,'Добыча · '+w.rewards.length,'Выбери карту из каждой тройки'):'')+
  gate(1,'market',78,'Лавка выдр','Сегодня в продаже')+
  gate(2,'crew',6,'Корабль и команда','Спутники и улучшения')+
  tile('badges',1103,'Достижения',w.badges.length+' из '+achievements().length),
  tile('atlas',700,'Двенадцать дверей','Основной сюжет · '+voyageLegs()+' / '+allLegs)+
  gate(1,'beyond',1198,'Особые рейсы','Дополнительно · семь рейсов в новые земли')+
  gate(2,'jobs',46,'Доска контрактов',quests[w.contract]||'Побочное задание · премия 25 <i class="coin" role="img" aria-label="монет"></i>')+(open(3)?rumor():tile('visit:'+wanted(),missions[wanted()].id,'Розыск','Откроется после 3 побед',true)),
  gate(4,'arena',96,'Пробная арена','Выбери две школы · доступно 75 карт')+
  gate(3,'visit:16',19,'Реванш Эйры','Побед над Эйрой · '+w.duels)+
  gate(3,'evolve',1,'Путь волка',w.evo?'Сменить форму':'Убийства бойцами Стаи · '+Math.min(3,w.wolf)+'/3')
 ]
 const locked=!data.allPlaces&&wins<4
 panel('Гильдия','<div class="guildVista">'+vignette([0,2,5][page])+
  '<h2>'+['Порт охотников','В дальний путь','Испытания'][page]+'</h2>'+
  '<small>Уровень '+(1+Math.floor(w.victories/5))+' · Победы '+(w.victories%5)+' / 5'+'</small></div>'+
  '<div class="guildTabs">'+tabs.map((name,i)=>button('portTab:'+i,name,page===i?'currentTab':'placeTab')).join('')+'</div>'+
  '<div class="guildStops">'+spots[page]+'</div>'+(locked?'<p class="guildHint">Новые места открываются после побед.</p>'+button('openGuild','Открыть всё сразу','guildOpenAll'):''),townBack)
}
const forks=[
 [0,4,6],[5,7,12],[8,9,10],[11,13,14],[1]
]
function route(){
 const w=world(),r=w.run
 if(!r)return panel('Верден',vignette(6)+'<h2>По следу великого оленя</h2><div class="stagPath">'+[1,2,3,4].map(n=>'<b>'+n+'</b>').join('')+art(16)+'</div><p>Четыре стоянки и встреча с Праотцем. Бруно лечит на 8 после победы. Добычу в трюме получишь в конце пути. Каждый след снимает 3 ♥ у оленя. Два следа останавливают корни.</p><small>Выбери реликвию до конца похода</small>'+
 [0,1,2,3,4].map(i=>tile('sail:'+i,[30,25,40,64,94][i],['Синий иней','Парные клыки','Соты','Перо феникса','Лунное зеркало'][i],perks[i])).join(''))
 const options=[...forks[r.step]]
 if(r.step===3&&r.path.includes(6))options.push(15)
 const event=r.step===1&&!r.stop
 const camp=r.step===3&&!r.rest
 panel('Верден',vignette(event?2:camp?4:[1,2,3,5,6][r.step])+'<small>День '+w.day+' · '+r.hp+' ♥ · Следы '+r.clues+'/2 · Трюм '+r.purse+' <i class="coin" role="img" aria-label="монет"></i></small>'+
 '<div class="steps">'+[...r.path, ...Array(5-r.path.length).fill(null)].map((m,i)=>'<div class="'+(i===r.step?'now':'')+'">'+(m!==null?art(missions[m].id):i===4?art(16):i+1)+'</div>').join('')+'</div>'+
 '<h2>'+['У развилки','Чёрный воск','За перевалом','Погасшие маяки','Шаги над лесом'][r.step]+'</h2><p>'+perks[r.relic]+'</p>'+
 (event?'<p>На берегу застрял почтовый плот. Под письмами виден двойной пол.</p>'+tile('rescue',6,'Помочь почтальону','Восстанови здоровье до 30')+tile('search',79,'Обыскать тайник','+1 след · потеряешь 3 ♥',r.hp<=3):
 camp?'<p>В сумерках у костра появляется торговец. На плече у него спит птенец.</p>'+tile('rest',14,'Остаться на ужин','Восстанови здоровье до 30')+tile('bargain',78,'Купить карту пути','+1 след · 10 <i class="coin" role="img" aria-label="монет"></i>',data.coins<10||r.clues>=2):
 options.map(m=>tile('path:'+m,missions[m].id,missions[m].name,(missions[m].hp-(m===1?3*r.clues:0))+' ♥ · '+(m===1?'Последний бой':m===15?'Тайная тропа · 15 <i class="coin" role="img" aria-label="монет"></i> в трюм':[0,5,7,9,11,13].includes(m)?'+1 след':'15 <i class="coin" role="img" aria-label="монет"></i> в трюм'))).join(''))+
 '<p>'+button('market','Лавка')+button('jobs','Контракт')+button('deck','Колода')+(w.rewards.length?button('prizes','Добыча · '+w.rewards.length,'gold'):'')+'</p>'+button('retreat','Закончить поход'))
}
function jobs(){
 const w=world()
 pop('<h2>Контракты</h2><p>Действует в каждой охоте до выполнения или замены. Награда 25 <i class="coin" role="img" aria-label="монет"></i>. Защищая караван, продержись до начала 11-го хода. Для поимки появится кнопка у раненого вожака.</p>'+quests.map((q,i)=>button('sign:'+i,(w.done.includes(i)?'✦ ':'')+q,w.contract===i?'gold':'',i===3&&data.deck.some(id=>cards[id].cost>3))).join('')+button('sign:-1','Без контракта'))
}
function market(){
 const w=world(),cost=w.ship.includes(1)?12:16
 const ids=Array.from({length:6},(_,i)=>22+(w.day*7+i)%75)
 pop('<small>День '+w.day+' · В кошельке '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>Лавка выдр</h2><p>Одна покупка открывает обе копии. Завтра привезут другие карты.</p>'+ids.map(id=>tile('shop:'+id,id,cards[id].name+' · '+(limit(id)?'Куплено':cost+' <i class="coin" role="img" aria-label="монет"></i>'),cards[id].desc,limit(id)>0||data.coins<cost)).join(''))
}
function prizes(){
 const w=world()
 while(w.rewards.length){
  const ids=w.rewards[0].filter(id=>!limit(id))
  if(ids.length)return pop('<small>Осталось сундуков · '+w.rewards.length+'</small><h2>Выбери одну карту</h2><p>Обе копии останутся в коллекции.</p>'+ids.map(id=>tile('take:'+id,id,cards[id].name+' · '+schools[cards[id].family],cards[id].desc)).join(''))
  w.rewards.shift();data.coins+=10
 }
 savedPage()
}
function savedPage(){
 checkBadges();save();modal.close()
 if(screen==='result')finish()
 else if(screen==='library')library()
 else if(screen==='home')home()
 else if(screen==='map')chart()
 else if(screen==='travel'&&find('retreat'))route()
 else guild()
}
function codex(){
 const w=world()
 panel('Бестиарий',vignette(7)+'<h2>Следы в журнале · '+w.seen.length+'/'+22+'</h2><p>Встреченного противника можно вызвать на повторный бой. Разломы открываются после похода по Вердену.</p>'+missions.slice(0,22).map((m,i)=>{
  const seen=w.seen.includes(i),open=seen||i===16||(i<4&&(!(i%2)||data.wins.includes(i-1)))||(i>=17&&w.hunts)
  const note=i<4?'Карта охоты':i===15?'За восковыми садами ищи тайную тропу на четвёртой стоянке':i===16?'Гильдия':i>=17?'Заверши поход по Вердену':'Верден · стоянка '+(1+forks.findIndex(row=>row.includes(i)))
  return '<div class="'+(open?'':'veil')+'">'+tile('visit:'+i,m.id,(data.wins.includes(i)?'✦ ':'')+(open?m.name:'Неизвестный след'),open?m.rule||m.story:note,!open)+'</div>'
 }).join(''))
}
function crew(){
 const w=world()
 pop('<small>В кошельке '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>Команда и корабль</h2><p>В поход берём одного спутника.</p>'+
 [1,2].map(i=>tile('mate:'+i,i===1?1102:19,(w.crew===i?'✦ ':'')+(i===1?'Бруно':'Эйра'),i===1?'3 брони · победи Корнееда':'Ещё одна карта на старте · победи барса',!data.wins.includes(i===1?0:2))).join('')+
 [[1,78,'Торговый флаг','Карты стоят на 4 <i class="coin" role="img" aria-label="монет"></i> дешевле'],[2,75,'Обшивка','Дополнительная броня в начале боя · 1'],[3,40,'Медовый фонарь','Коснись огонька на поле, чтобы позвать пчёл']].map(([i,id,name,note])=>tile('fit:'+i,id,name+(w.ship.includes(i)?' · ✓':' · 40 <i class="coin" role="img" aria-label="монет"></i>'),note,w.ship.includes(i)||data.coins<40)).join('')+
 '<p>Игровой стол</p><div class="choices">'+boardNames.map((name,i)=>button('table:'+i,name,(w.table||0)===i?'gold':'')).join('')+'</div>')
}
function schoolChoice(cmd,selected=-1){
 return '<div class="schools">'+schools.map((name,i)=>button(cmd+':'+i,art(22+5*i)+name,selected===i?'gold':'')).join('')+'</div>'
}
function battleInfo(b){
 const m=missions[b.m]
 return '<h2>'+battleTitle(b)+'</h2>'+windDetails(b)+'<p>'+chapterRule(b)+'</p><p>'+(b.storyId!=null?tides[m.r]:b.chapter&&b.m===20?'Пока цепь цела, Наковальня каждые два хода возвращает павшего врага.':m.rule||m.story)+'</p>'+
 (b.side===2?'<p>Преследование · '+outlaws[m.r][2]+'</p>':'')+
 (b.saltTitle?'<p>'+b.saltRule+'</p>':b.saga?patrolNote(m,!b.extra):'')+wildInfo(b)+(b.gear>=0?'<p>'+keepsakes[b.gear][1]+' · '+keepsakes[b.gear][2]+'</p>':'')+
 (b.saga?'<p>'+duelNote(b.counter)+'</p>':'')+
 (b.rival&&b.m===16?'<p>'+rivalText()+'</p>':'')+
 (b.contract>=0?'<p>Контракт · '+quests[b.contract]+'</p>':'')+
 (b.relic>=0?'<p>Реликвия · '+perks[b.relic]+'</p>':'')+
 stockLine(b)+'<p>☠ Яд срабатывает перед атакой. ◎ Метка усиливает урон атак на 2. Цифра у песочных часов показывает срок пробуждения. На закрытую клетку нельзя ставить бойцов.</p>'
}
// Only the resources that are actually in play: a list of zeros teaches nothing.
function stockLine(b){
 const inherit=(b.inherit||[]).some(Boolean)
 const parts=[b.armor?'Броня '+b.armor:'',b.fire?'Огонь '+b.fire:'',b.hive?'Пасеки '+b.hive:'',b.parts?'Детали '+b.parts:'',b.brew?'Реагенты '+b.brew+'/3':'',b.potions?'Зелья '+b.potions:'',b.gold?'Дублоны '+b.gold:'',inherit?'Наследство +'+b.inherit.join('/+'):'',b.spells?'Сыграно чар '+b.spells:''].filter(Boolean)
 return parts.length?'<p>'+parts.join(' · ')+'</p>':''
}
function rivalText(){return world().rival==='army'?'Эйра охотится на сильнейшего бойца. Каждые два хода он получает 2 урона.':world().rival==='magic'?'Эйра отвечает на чары ударом на 2 в конце хода.':''}
function battleTools(b){
 if(canTame(b))return button('befriend','Приручить','gold')
 if(b.contract===2&&b.boss<=5)return button('catch','Поймать','gold')
 if(b.chill>=0)return button('warm','Отогреть · 1','gold',b.mana<1)
 const marks=[b.saga&&missions[b.m].k!==legend?trailStatus(b):'',b.armor?'◆'+b.armor:'',b.fire?'♨'+b.fire:'',b.hive?'Улей ×'+b.hive:'',b.parts?'⚙'+b.parts:'',b.brew?'Зелье '+b.brew+'/3':'',b.contract===1?'Защита '+b.turn+'/10':''].filter(Boolean)
 return marks.length?button('guide',marks.slice(0,2).join(' · '),'counter'):''
}
function campaignAction(a,i){
 const w=world(),r=w.run,b=data.fight
 switch(a){
  case 'openGuild':data.allPlaces=true;save();guild(0);break
  case 'guild':guild();break
  case 'portTab':guild(i);break
  case 'codex':codex();break
  case 'route':route();break
  case 'sail':w.run={step:0,path:[],hp:30,relic:i,clues:0,purse:0};save();route();break
  case 'rescue':case 'search':r.stop=true
   if(a==='rescue')r.hp=30;else{r.hp-=3;r.clues=Math.min(2,r.clues+1)}save();route();break
  case 'rest':case 'bargain':r.rest=true
   if(a==='rest')r.hp=30;else{r.clues++;data.coins-=10}save();route();break
  case 'retreat':pop('<h2>Вернуться в порт?</h2><p>Карты и монеты за победы останутся. Следы, трюм и реликвия пропадут.</p>'+button('close','Остаться')+button('leave','Вернуться'));break
  case 'leave':w.run=null;save();chart();break
  case 'jobs':jobs();break
  case 'sign':w.contract=i;save();modal.close();say(quests[i]||'Контракт снят');break
  case 'market':market();break
  case 'shop':{
   const cost=w.ship.includes(1)?12:16
   if(!limit(i)&&data.coins>=cost){w.owned.push(i);data.coins-=cost;checkBadges();save();if(screen==='travel'&&find('retreat'))route();else guild();market();tone(392,523)}
   break
  }
  case 'prizes':prizes();break
  case 'take':if(w.rewards[0]?.includes(i)){w.owned.push(i);w.rewards.shift();savedPage();tone(392,523,659);say(cards[i].name+' × 2 в коллекции')}break
  case 'welcome':pop('<h2>Сундук Бруно</h2><p>Выбери школу. Откроется комплект из пяти карт по две копии. Остальные можно собрать в пути. '+(screen==='library'?'Твой черновик останется без изменений.':'Бруно подготовит колоду для этой школы.')+'</p>'+schoolChoice('gift'));break
  case 'gift':if(!w.gift){w.owned.push(...familyIds(i).filter(id=>!limit(id)));w.gift=true;save()
   draft=preset(i);filter=-2;library();say('Колода собрана. Сохрани её или измени состав.')}break
  case 'filters':pop('<h2>Карты и формы · '+found()+'/'+cards.length+'</h2>'+button('sort:-4','Все')+button('sort:-1','Базовые')+button('realmFilter','Миры')+button('sort:-2','В колоде')+button('sort:-3','Открытые')+schoolTabs('sort',filter),'drawer');break
  case 'realmFilter':pop('<h2>Карты миров</h2>'+realms.map(v=>button('sort:'+(-10-v.r),v.name)).join(''));break
  case 'sort':filter=i;app.scrollTop=0;library();break
  case 'build':pop('<h2>Автосборка</h2><p>Собрать 30 карт из коллекции с упором на школу. Черновик будет заменён.</p>'+schoolChoice('assemble')+button('cheap','Цена до 3'));break
  case 'cheap':{
   const ids=cards.filter(c=>c.cost<=3).flatMap(c=>Array(limit(c.id)).fill(c.id))
   if(ids.length<30){pop('<p>Открой ещё '+Math.ceil((30-ids.length)/2)+' недорогих карт в лавке или в бою.</p>'+button('close','Понятно'));break}
   draft=ids.slice(0,30);filter=-2;library();break
  }
  case 'assemble':draft=preset(i);filter=-2;app.scrollTop=0;library();break
  case 'crew':crew();break
  case 'mate':w.crew=w.crew===i?0:i;save();crew();break
  case 'fit':if(!w.ship.includes(i)&&data.coins>=40){data.coins-=40;w.ship.push(i);save();guild();crew()}break
  case 'table':w.table=i;save();crew();break
  case 'arena':pop('<h2>Пробная арена</h2><p>Собери колоду из двух школ для боя с Эйрой. Карты выдаются на один бой. Без наград и контрактов.</p>'+schoolChoice('trial'));break
  case 'trial':w.trial=i;pop('<h2>'+schools[i]+'</h2><p>Выбери вторую школу или повтори первую, чтобы взять больше базовых карт.</p>'+schoolChoice('partner',i));break
  case 'partner':w.partner=i;launch(16,'trial');break
  case 'badges':checkBadges();pop('<h2>Достижения</h2><p>Получено '+w.badges.length+' из '+achievements().length+'</p>'+achievements().map(([n,ok],j)=>'<div class="honour '+(ok?'earned':'')+'"><i>'+sigil(['bow','map','paw','leaf','tent','book','swords','moon','deck'][j])+'</i><div>'+n+'<small>'+['Выиграй бой','Пройди четыре боя на карте','Добей Стаей трёх врагов','Заверши поход','Найди балаган зеркал','Выполни пять разных контрактов','Трижды победи Эйру','Закрой все пять разломов','Открой все карты'][j]+'</small></div>'+(ok?sigil('mark'):'')+'</div>').join(''),'honours');break
  case 'evolve':pop('<h2>Серый волк</h2><p>Победи бойцами Стаи трёх существ. Прогресс '+Math.min(3,w.wolf)+'/3. Форму можно менять между боями.</p>'+tile('form:1',23,'Клыкастый'+(w.evo===1?' ✓':''),'Натиск · получает +1/+1',w.wolf<3)+tile('form:2',25,'Вожак'+(w.evo===2?' ✓':''),'Натиск · зовёт щенка 1/2',w.wolf<3));break
  case 'form':w.evo=i;save();modal.close();say('Волк изменил форму');break
  case 'path':case 'visit':mission(i,a==='path');break
  case 'go':if(i===15)w.secret=true;launch(i,'path');break
  case 'onward':data.fight=null;save();route();break
  case 'catch':if(capture(b)){save();finish()}break
  case 'warm':if(b.chill>=0&&b.mana){b.chill=-1;b.mana--;sel=null;save();board();sfx('fire')}break
  default:return false
 }
 return true
}
