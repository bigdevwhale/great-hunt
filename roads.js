'use strict'
// A roll belongs to a port, not to the render cycle. It survives leaving a chapter.
const detours=[
 [78,'Лавка под парусом','Выдры разложили товар прямо на якоре. Торгуют до следующего порыва ветра.','Купить набор · 18 <i class="coin" role="img" aria-label="монет"></i>','Взять образец · дублон в следующие два боя',18,1],
 [14,'Гостевой дом','Бруно нашёл родню. В камине пекут пироги, за домом начинается охотничья тропа.','Остаться на ужин · лечение отряда','Пойти за следами · первый враг под меткой',0,2],
 [93,'Таможня теней','Инспектор снимает мерки с наших теней и предлагает одну вернуть.','Взять двойника · копия первого бойца','Оставить тень · 24 монеты',0,3],
 [33,'Болотный доктор','Зелье в котелке меняет цвет от каждого слова. На краю стола пузырёк без этикетки.','Испить отвар · 5 брони','Забрать пузырёк · Живица и два реагента',0,4],
 [57,'Сломанный маяк','По часам маяка до рассвета осталось три минуты. Стрелка стоит здесь шестой год.','Починить · 3 детали и карта','Снять линзу · первые чары хода бесплатны',0,5],
 [19,'Короткая дорога','Эйра нашла путь мимо дозора. Если пойти через перевал, преследователи останутся позади.','Обойти дозор · получить карту без боя','Пройти через засаду · +6 ♥ врагу и набор за победу',0,6],
 [40,'Пасека на облаке','Из корзины поднимается рой. Старушка просит довезти его до весеннего луга.','Подвезти рой · пасека','Выбрать соты · две карты мёда',0,7],
 [52,'Ночной обоз','Молчаливые извозчики зовут присоединиться. Кто-то в телеге отстукивает знакомую мелодию.','Сесть рядом · месть за павших','Отдать фонарь · 30 монет',0,8],
 [91,'Разбойники в тумане','В зарослях засада. Драка с контрабандистами может принести редкую добычу.','Идти на риск · +6 ♥ врагу и набор','Подкрасться · заморозить первого врага',0,9]
]
const boons={
 coin:['Дублон',b=>give(b,80)],camp:['Костёр',b=>b.camp++],mark:['Метка',b=>b.enemy[2].mark=true],
 twin:['Двойник',b=>b.relic=1],armor:['5 брони',b=>b.armor+=5],doctor:['Зельевар',b=>{give(b,10);b.brew=2}],
 parts:['3 детали и карта',b=>{b.parts+=3;draw(b)}],spell:['Первые чары бесплатны',b=>b.relic=0],
 ambush:['Засада · +6 ♥ врагу, награда за победу',b=>b.boss+=6],
 hive:['Пасека',b=>b.hive++],honey:['Мёд',b=>{give(b,40);give(b,40)}],
 anger:['Месть',b=>b.relic=3],cold:['Засада во льду',b=>b.enemy[2].ice=1]
}
function roadPlan(r){
 const x=port(r)
 if(x.guide==null)x.guide=Math.floor(Math.random()*guides.length)
 if(!x.road){
  const first=shuffle([0,1,2,3,4,6,7,8])
  x.road=[1,7,12].map((k,j)=>[k+Math.floor(Math.random()*(j===2?3:4)),j===1?5:first.pop(),null])
  const [,spot,start,n]=itineraries[r]
  // Keep the side stop outside the shortcut, so taking it does not erase the next encounter.
  for(const a of x.road){
   const segment=Math.floor(a[0]/6)
   const slots=[1,2,3,4,7,8,9,10,12,13,14].filter(k=>k!==start&&k!==spot&&Math.floor(k/6)===segment)
   const available=slots.filter(k=>k<start||k>=start+n)
   if(!available.includes(a[0]))a[0]=available[0]??slots[0]
  }
  save()
 }
 // A side stop is only offered on the main route. This also moves the unused stops of older saves.
 for(const a of x.road)if(a[2]==null&&!onRoute(r,a[0])){
  const free=routes[r].filter(k=>k>=x.step&&k>0&&k<15&&![5,6,11].includes(k)&&k!==itineraries[r][1]&&k!==itineraries[r][2]&&!x.road.some(b=>b[0]===k))
  if(free.length)a[0]=free.sort((p,q)=>Math.abs(p-a[0])-Math.abs(q-a[0]))[0]
 }
 return x.road
}
const roadAt=r=>roadPlan(r).find(a=>a[0]===port(r).step&&a[2]==null)
function byway(r){
 const x=port(r),event=roadAt(r)
 let body=x.boon?'<p class="routeBonus">✧ '+boons[x.boon][0]+' · '+x.rest+'</p>':''
 if(x.step>0&&x.step<=5)body+=x.side?'<p class="routeBonus">'+paths[r]+' · '+(x.side===1?'Сопровождение · +2 брони':'Охота · вторая угроза')+'</p>':tile('journeyPath',kinId(r,5),paths[r],'Выбрать дорогу до первого стража')
 if(event&&x.step!==itineraries[r][2]&&(x.choice!=null||x.step!==6)){
  const e=detours[event[1]]
  body+=tile('fork',e[0],e[1],'Развилка · выбрать тропу или пройти мимо')
 }
 if(x.step>=8&&!x.outlaw)body+=tile('outlaw',outlaws[r][0],'След в сумерках','Тайный зверь · два набора и реликвия')
 return body
}
function forkPage(r){
 const ev=roadAt(r)
 if(!ev)return
 const [face,title,story,a,b,cost]=detours[ev[1]]
 pop('<small>Побочная тропа</small><h2>'+title+'</h2><p>'+story+'</p>'+tile('way:0',face,a,'Первый путь',data.coins<cost)+tile('way:1',kinId(r,10),b,'Второй путь')+button('close','К маршруту'))
}
function chooseWay(r,j){
 const ev=roadAt(r)
 if(!ev||![0,1].includes(j))return
 const x=port(r),type=ev[1],cost=j?0:detours[type][5]
 if(data.coins<cost)return
 ev[2]=j;data.coins-=cost
 const effect=[['pack','coin'],['camp','mark'],['twin',24],['armor','doctor'],['parts','spell'],['skip','ambush'],['hive','honey'],['anger',30],['ambush','cold']][type][j]
 if(typeof effect==='number')data.coins+=effect
 else if(effect==='pack')lodge().packs++
 else if(effect==='skip'){
  x.step=stopFrom(r,x.step+1);x.miss=0;x.assist=false
  learnPath(r,0);learnPath(r,x.choice+1);if(x.proof)learnPath(r,2-x.choice)
  memories(r)
 }else{x.boon=effect;x.rest=effect==='ambush'?1:2}
 save();island(r);sfx('bell')
 say(effect==='skip'?'Дозор позади · '+cards[kinId(r,x.step-1)].name:effect==='pack'?'Набор в альбоме':typeof effect==='number'?'Монеты · +'+effect:'Привал · '+boons[effect][0])
}
const outlaws=[
 [34,'Омутник','В конце хода наносит 1 урон сильнейшему.',(b,v)=>{if(v)v.h--}],
 [56,'Костяной садовник','За павшего врага лечится на 1, до 3 за ход.',b=>b.boss+=Math.min(3,b.grave.length)],
 [63,'Гончий полдня','Обжигает на 2 за каждый ход без чар.',b=>{if(!b.cast)damage(b,2)}],
 [77,'Рыбак облаков','Если в тылу никого, наносит 2 герою.',b=>{if(!b.team.slice(4).some(Boolean))damage(b,2)}],
 [39,'Царица раковин','Призывает двух пчёл каждый третий ход.',(b,v,spawn)=>{if(b.turn%3===0){spawn(37);spawn(37)}}],
 [61,'Заклёпка','В чётный ход получает 3 ♥, если нет огня.',b=>{if(!(b.turn%2)&&!b.fire)b.boss+=3}],
 [94,'Шёлковая тень','Зеркалит первого бойца в нечётный ход.',(b,v,spawn)=>{if(b.turn%2&&v)spawn(allies(b)[0].id,1)}],
 [88,'Пусторог','В конце хода сильнейший боец теряет 1 атаку.',(b,v)=>{if(v)v.a=Math.max(0,v.a-1)}],
 [31,'Госпожа ночи','В чётный ход замораживает сильнейшего.',(b,v)=>{if(v&&!(b.turn%2))v.ice=1}],
 [86,'Смоляной дракон','Каждые 4 хода призывает спящего ящера.',(b,v,spawn)=>{if(!(b.turn%4)){const x=spawn(84);if(x)x.sleep=2}}],
 [49,'Утёс','Каждый третий ход закрывает две клетки.',(b,v,spawn,block)=>{if(!(b.turn%3)){block(2);block(2)}}],
 [96,'Режиссёр прилива','Наносит по 1 урону каждому полному столбцу.',b=>b.team.slice(0,4).forEach((v,j)=>{if(v&&b.team[j+4]){v.h--;b.team[j+4].h--}})]
]
const underworld=r=>226+r
for(const {r,name:zone} of realms){
 const [id,name,effect]=outlaws[r],pool=[kinId(r,0),12,kinId(r,6),kinId(r,2),kinId(r,9),id]
 missions.push({r,k:17,id,name,pool,hp:31+r,zone,danger:effect,rule:tides[r]+' '+effect,story:effect,end:'На месте схватки осталась печать контрабандистов. Бруно снимает её с камня и кладёт в альбом.'})
}
function outlawPage(r){
 const m=missions[underworld(r)]
 pop('<small>Тайная охота · '+m.zone+'</small><h2>'+m.name+'</h2><p>'+m.rule+'</p><p>Победа принесёт два набора и откроет дополнительную рубашку карт. Отступление сохранит прогресс главы.</p>'+button('shadow','В бой · '+m.hp+' ♥','gold')+button('close','Назад'))
}
function extraLaunch(m,deck,kind,stage=0){
 const b=newFight(m,deck,{...(kind==='draft'?{}:kit()),saga:true,extra:kind,companion:world().crew,evo:world().evo})
 if(kind==='tower'){
  b.boss+=stage*2;b.bonusHp=(b.bonusHp||0)+stage*2
  if(stage>=2)buff(b.enemy[2],Math.floor(stage/3),Math.floor(stage/2))
 }else if(kind==='draft')b.armor+=5
 data.fight=b;sel=null;save();board()
}
function season(){
 return data.season??={tower:0,best:0,wins:0}
}
function triple(deck){
 const pool=shuffle(cards.filter(c=>!c.heirloom&&!c.charter&&!c.secret&&!c.path&&c.id!==80&&!deck.includes(c.id)))
 const pick=(test)=>{const j=pool.findIndex(test);return pool.splice(Math.max(0,j),1)[0].id}
 return Array.from({length:3},()=>[pick(c=>c.h&&c.cost<=2),pick(c=>!c.h),pick(c=>c.h&&c.cost>=3&&c.cost<=6)])
}
function extraAward(b){
 if(b.schoolTest!=null)return examAward(b)
 const s=season(),r=missions[b.m].r,win=b.result==='win'
 b.prize=win?20:0;b.news=[]
 if(b.extra==='shadow'&&win&&!port(r).outlaw){
  port(r).outlaw=true;lodge().packs+=2;world().back=r+1
  b.news.push('Рубашка · '+realms[r].name,'Два набора в альбоме')
 }
 if(b.extra==='trial'&&win&&!hearth().medals.includes(r)){
  hearth().medals.push(r);lodge().packs++;b.news.push('Зарубка · '+hearth().medals.length+'/12 · набор')
 }
 if(b.extra==='tower'){
  if(win){s.tower++;s.best=Math.max(s.best,s.tower);b.news.push('Высота · '+s.tower)
   if(s.tower%3===0){lodge().packs++;b.news.push('Набор в альбоме')}
  }else s.tower=0
 }
 if(b.extra==='draft'){
  if(win)s.at++
  if(!win||s.at>=3){
   if(win){s.wins++;lodge().packs+=3;b.news.push('Три победы · 3 набора')}
   delete s.deck;delete s.offers
  }else b.news.push('До кубка · '+(3-s.at))
 }
 if(win&&b.extra==='salt')saltAward(b)
 if(win){world().victories++;progressAfterWin(b);checkBadges(b)}
}
function modes(){
 const s=season(),open=chronicle().ends.length
 const tower=missions[questId((s.tower*5)%12,16)]
 const draft=s.deck&&s.deck.length===30?missions[questId(s.route[s.at],[5,11,16][s.at])]:null
 const other=tile('trials',19,'Двенадцать зарубок · '+hearth().medals.length+'/12','10 ходов на испытание · набор за первую победу')+
 (!open?'<p>Башня маяка откроется после первой концовки.</p>':
 '<h2>Башня маяка</h2><p>Один бой на этаж. За три этажа получишь набор. Поражение вернёт к подножию.</p><small>Рекорд · '+s.best+'</small>'+
 tile('ascend',tower.id,'Этаж '+(s.tower+1)+' · '+tower.name,(tower.hp+s.tower*2)+' ♥ · '+missionText(tower)+' '+tower.danger))
 if(readyCup()&&!s.deck&&!s.preview){s.preview=triple([]);save()}
 const offer=ids=>'<div class="offer">'+ids.map(id=>card(id,'view:'+id)).join('')+'</div>'
 const body=!readyCup()?'<p>Победи первого стража в первой главе, чтобы открыть кубок и испытания. Башня откроется после первой концовки.</p>':
 '<h2>Кубок трёх портов</h2><small>3 победы подряд · 3 набора</small>'+
 (!s.deck?'<p>Первая из трёх троек на выбор</p>'+offer(s.preview[0])+button('draftNew','Собрать колоду кубка','gold')+'<p>Выбери пять троек. Каждую карту получишь в двух копиях на время кубка.</p>':
 draft?tile('cup',draft.id,draft.name+' · '+(s.at+1)+'/3',draft.rule):
 '<p>Выбор '+(s.deck.length/6+1)+' из 5 · по две копии</p>'+s.offers.map((ids,i)=>offer(ids)+button('draftPick:'+i,'Забрать тройку '+(i+1),'gold')).join(''))+
 (s.deck?button('cupDeck','Карты · '+s.deck.length+'/30')+button('abandonCup','Отказаться от кубка'):'')+
 '<p>Выиграно кубков · '+s.wins+'</p>'+other
 atlasPage('Кубок и испытания',body+plusLink(),'atlas')
}
function extraAction(a,i){
 const s=season(),r=chronicle().at,open=chronicle().ends.length
 switch(a){
  case 'journeyPath':pickTrail(r);break
  case 'takeTrail':if(!port(r).side&&port(r).step<=5){port(r).side=i;save();island(r)}break
  case 'fork':forkPage(r);break
  case 'way':chooseWay(r,i);break
  case 'outlaw':outlawPage(r);break
  case 'shadow':if(port(r).step>=8&&!port(r).outlaw)extraLaunch(underworld(r),data.deck,'shadow');break
  case 'extraNext':{const b=data.fight;data.fight=null;save();if(b.extra==='exam'){shelfSchool=b.schoolTest;album()}else if(b.extra==='trial')trials();else if(['shadow','salt'].includes(b.extra))island(missions[b.m].r);else modes();break}
  case 'modes':modes();break
  case 'ascend':if(open)extraLaunch(questId((s.tower*5)%12,16),data.deck,'tower',s.tower);break
  case 'draftNew':if(readyCup()&&!s.deck){s.deck=[];s.at=0;s.route=shuffle(realms.map(v=>v.r)).slice(0,3);s.offers=s.preview||triple([]);delete s.preview;save();modes()}break
  case 'draftPick':if(s.offers?.[i]){
   s.deck.push(...s.offers[i],...s.offers[i]);delete s.offers
   if(s.deck.length<30)s.offers=triple(s.deck)
   save();modes()
  }break
  case 'cupDeck':pop('<h2>Колода кубка</h2>'+[...new Set(s.deck)].map(id=>tile('view:'+id,id,cards[id].name+' × 2',cards[id].desc)).join(''));break
  case 'abandonCup':pop('<p>Завершить поход без награды?</p>'+button('close','Остаться')+button('leaveCup','Завершить'));break
  case 'leaveCup':delete s.deck;delete s.offers;save();modes();break
  case 'cup':if(readyCup()&&s.deck?.length===30)extraLaunch(questId(s.route[s.at],[5,11,16][s.at]),s.deck,'draft');break
  default:return false
 }
 return true
}
const paths=['Затонувший квартал','Птичья роща','Бархан теней','Глубокая отмель','Стеклянный мост','Угольный перевал','Складка метели','Переулок без имени','Лунная стерня','Смоляная пойма','Карниз над тучей','Чёрный мол']
function pickTrail(r){
 pop('<small>До первого стража</small><h2>'+paths[r]+'</h2><p>За поворотом два пути. Выбор действует до конца шестой встречи этой главы.</p>'+
 tile('takeTrail:1',14,'Сопроводить обоз','Каждый бой начнётся с 2 брони. За доставку получишь 20 монет.')+
 tile('takeTrail:2',outlaws[r][0],'Преследовать зверя','В каждом бою действует ещё одно правило. '+outlaws[r][2]+' За стража — набор и выбор одной из трёх карт.')+button('close','Решить позже'))
}
function haul(b){
 const pool=shuffle(cards.slice(22,97).filter(c=>!limit(c.id)).map(c=>c.id))
 if(pool.length){
  world().rewards.push(pool.slice(0,3))
  b.news.push('Выбор карты в гильдии')
 }else{b.prize+=20;b.news.push('Собранный набор · +20 <i class="coin" role="img" aria-label="монет"></i>')}
}
