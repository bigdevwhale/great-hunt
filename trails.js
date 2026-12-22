'use strict'
// Encounter positions are independent of card, chapter and save IDs.
// [featured encounter, optional stretch, length, alternate goals in travel order]
const itineraries=[
 ['Крыши под водой',3,7,2,[2,10,13]],
 ['Украденное яйцо',7,2,2,[13,2,10]],
 ['Стеклянный караван',4,8,3,[10,13,2]],
 ['Охота в трёх водах',9,3,2,[2,13,10]],
 ['Письмо на рассвете',2,12,2,[10,2,13]],
 ['Неугасимый горн',12,6,3,[13,10,2]],
 ['Шов за швом',6,1,3,[2,10,13]],
 ['Твой двойник',10,7,2,[13,2,10]],
 ['Лунный обмолот',8,3,1,[10,2,13]],
 ['Янтарная тюрьма',13,8,2,[2,13,10]],
 ['Переход по гребню',1,12,3,[13,10,2]],
 ['Последний паром',14,6,2,[10,13,2]]
]
const tasks=[
 'Трижды закончи ход с бойцами на двух разных крышах (в тылу).',
 'На 3-м ходу яйцо появится на линии 2. Чтобы подхватить его, закончи ход с бойцом там. На следующем или более позднем ходу прикрой линию 4 для побега.',
 'Прикрой повозку бойцом на указанной линии в конце хода четыре раза. Каждое утро повозка движется вправо по кругу.',
 'Начиная с 3-го хода зверь меняет линию каждое утро. Дважды встреть его парой бойцов на одной линии.',
 'Дважды закончи ход, сделав шаг. Каждый шаг приносит карту. Без шага вожак лечится на 2.',
 'Пока горят три угля, вожак бессмертен. В конце хода погаси один уголь, оставив 2 энергии. Затем добей вожака.',
 'Трижды закончи ход, выставив соседей в одном ряду и применив «Строй». Без строя вожак лечится на 2.',
 'Противник набирает свиту из существ твоей колоды и копирует самого сильного бойца каждые три хода с запасом до 2 ♥. Победи его.',
 'В трёх разных ходах сыграй и чары, и бойца.',
 'В начале боя две клетки скованы янтарём. Трижды закончи ход с чарами и запасом минимум 1 энергии, чтобы освободить пленников. При пустом запасе теряешь 2 ♥.',
 'Трижды оставь отряд на указанном краю поля и полностью освободи противоположный край. Края меняются после успеха.',
 'Отправь трёх пассажиров. В конце хода паром забирает одного бойца из тыла, если на той же линии впереди есть провожатый.'
]
const counterWays=[
 ['оставь весь фронт пустым',b=>!b.team.slice(0,4).some(Boolean)],
 ['заморозь врага или поставь сеть',b=>b.trap==='net'||foes(b).some(u=>u.ice)],
 ['оставь ровно 2 энергии',b=>b.mana===2],
 ['сделай шаг',b=>b.stepUsed],
 ['разыграй три карты за ход',b=>b.played>=3],
 ['расставь отряд без соседей по вертикали',b=>allies(b).length>=2&&!b.team.slice(0,4).some((u,i)=>u&&b.team[i+4])],
 ['собери пару и включи строй',b=>b.stance&&b.team.some((u,i)=>u&&aid(b,i))],
 ['оставь в руке не больше двух карт',b=>b.hand.length<=2],
 ['проведи ритуал',b=>b.ritualTurn===b.turn],
 ['поставь шипы',b=>b.trap==='thorn'],
 ['удержи обе крайние линии',b=>lined(b,0)&&lined(b,3)],
 ['разыграй бойца и чары',b=>b.cast&&b.unitTurn===b.turn]
]
const lined=(b,i)=>!!(b.team[i]||b.team[i+4])
const canDeflect=b=>b.saga&&missions[b.m].k===legend&&b.turn%3===0&&counterWays[missions[b.m].r][1](b)
function goalAt({r,k}){
 if(k>=15||[5,11].includes(k))return 0
 const [,spot,,,order]=itineraries[r]
 if(k===spot)return -1
 const stops=[[2,8,13],[1,6,12],[4,9,14],[3,7,10]][r%4]
 const slots=stops.includes(spot)?stops.map(s=>s===spot?[1,3,7,9,12].find(t=>!stops.includes(t)):s):stops
 return order[slots.indexOf(k)]||0
}
function missionText(m){
 if(m.k===legend)return 'Сорви шквал и особый приём в каждый третий ход — '+counterWays[m.r][0]+'.'
 const job=operationAt(m)
 if(job!=null)return operations[job][1]+' Можно победить вожака раньше.'
 const goal=goalAt(m)
 if(m.r>=6&&[2,10,13].includes(goal))return ({2:'Два утра подряд удерживай троих в тылу или победи вожака.',10:'Сыграй шесть заклинаний и уцелей до утра или победи вожака.',13:'Два утра подряд удерживай все линии или победи вожака.'})[goal]
 if(goal===-1)return tasks[m.r]+([5,7].includes(m.r)?'':' Можно также победить вожака.')
 return targetsLog[goal]||'Победи вожака.'
}
function routeRole(m){
 const goal=goalAt(m),op=operationAt(m)
 if(op!=null)return operations[op][0]
 return goal===-1?itineraries[m.r][0]:goal?tideRoles[goal]:targetsLog[m.k]?'Схватка':tideRoles[m.k]
}
function setupTrail(b,deck){
 const m=missions[b.m]
 b.goal=goalAt(m)
 preparePatrol(b)
 if(b.goal!==-1)return
 b.task=0
 if(m.r===7){
  b.mirrors=[...new Set(deck.filter(id=>cards[id].h))]
  if(!b.mirrors.length)b.mirrors=[3]
  b.enemy[2]=unit(b,b.mirrors.reduce((a,id)=>cards[id].cost<cards[a].cost?id:a))
 }
 if(m.r===9)b.blocks[3]=b.blocks[7]=999
}
const trailCounts=[3,2,4,2,2,3,3,0,3,3,3,3]
function trailLane(b){
 switch(missions[b.m].r){
  case 1:return b.task?3:1
  case 2:return (b.turn-1)%4
  case 3:return (b.turn+2)%4
  case 10:return b.task%2?3:0
 }
}
function trailStatus(b){
 if(b.storyId!=null)return b.task+'/'+talesWild[b.storyId][3]+' · ход '+b.turn+'/12'
 const {r,k}=missions[b.m],g=b.goal??k
 if(k===legend&&b.turn%3===0)return canDeflect(b)?'Шквал сорван':'Шквал · ?'
 if(b.longWatch)return g===10?'Чары '+b.spells+'/6':(g===2?'Тыл':'Линии')+' · утро '+(b.held||0)+'/2'
 if(g!==-1)return ({2:'Тыл '+b.team.slice(4).filter(Boolean).length+'/3',4:'Погоня '+b.kills+'/6',8:'Охрана '+b.turn+'/8',10:'Чары '+b.spells+'/5',13:'Костры '+[0,1,2,3].filter(i=>lined(b,i)).length+'/4'})[g]||''
 if(r===7)return 'Двойник'
 if([1,3].includes(r)&&b.turn<3)return 'С 3-го хода'
 const lane=trailLane(b)
 return (lane!=null?'Линия '+(lane+1):r===5?'Угли':'Цель')+' · '+b.task+'/'+trailCounts[r]
}
// Evaluate positions before weather changes rows, grant the win only after surviving the night.
function checkTrail(b){
 nightlyWatch(b)
 zoneEffect(b)
 if(b.patrol===3&&b.turn%4===0&&!b.cast)damage(b,2)
 if(b.storyId!=null){const t=talesWild[b.storyId];if(t[4](b))b.task++;return}
 if(b.goal!==-1)return
 const {r}=missions[b.m],lane=trailLane(b),rear=b.team.slice(4)
 let ok=false
 switch(r){
  case 0:ok=rear.filter(Boolean).length>=2;break
  case 1:ok=b.turn>=3&&lined(b,lane);break
  case 2:ok=lined(b,lane);break
  case 3:ok=b.turn>=3&&b.team[lane]&&rear[lane];break
  case 4:if(b.stepUsed){ok=true;draw(b)}break
  case 5:ok=b.task<3&&b.mana>=2;break
  case 6:ok=b.team.some((u,i)=>u&&aid(b,i));break
  case 7:if(b.turn%3===0)copyFoe(b);break
  case 8:ok=b.cast&&b.unitTurn===b.turn;break
  case 9:ok=b.cast&&b.mana>=1;if(!b.mana)damage(b,2);break
  case 10:ok=lined(b,lane)&&!lined(b,3-lane);break
  case 11:{
   const j=rear.findIndex((u,i)=>u&&b.team[i])
   if(j>=0){ok=true;b.team[j+4]=null}
  }
 }
 if(ok)b.task++
 else if(r===4||r===6)b.boss=Math.min(missions[b.m].hp+(b.bonusHp||0),b.boss+2)
}
function copyFoe(b,hp=2){
 const u=strongest(b.team),i=b.enemy.indexOf(null)
 if(u&&i!==-1)b.enemy[i]={...unit(b,u.id),a:u.a,h:Math.min(u.h,hp),max:u.max,ice:1}
}
function dawnGoal(b){
 if(b.job){
  const j=b.job
  if(j.wood<=0)b.result='loss'
  else if(j.count>=operations[j.id][2]){b.rescued=true;b.result='win'}
  else if(j.id===2&&b.turn>10)b.result='loss'
  return
 }
 const {r,k}=missions[b.m],g=b.goal??k
 if(g===-1){
  if(r!==5&&r!==7&&b.task>=trailCounts[r])b.result='win'
  return
 }
 if(b.longWatch){
  if(g===10){if(b.spells>=6)b.result='win';return}
  const holds=g===2?b.team.slice(4).filter(Boolean).length>=3:[0,1,2,3].every(i=>lined(b,i))
  b.held=holds?(b.held||0)+1:0
  if(b.held===2)b.result='win'
  return
 }
 if(g===2&&b.team.slice(4).filter(Boolean).length>=3||g===4&&b.kills>=6||g===8&&b.turn>=9||g===10&&b.spells>=5||g===13&&[0,1,2,3].every(i=>lined(b,i)))b.result='win'
 else if(g===4&&b.turn>12)b.result='loss'
}

function battleGoal(b){
 if(b.storyId!=null)return storyText(b.storyId)
 if(b.saltTitle)return b.saltRule
 const m=missions[b.m]
 if(b.extra==='trial')return 'Испытание · 10 ходов. '+tasks[m.r]
 if(b.extra&&b.goal===0&&m.k<15)return 'Победи вожака.'
 return b.goal==null?targetsLog[m.k]||'Победи вожака.':missionText(m)
}
function trailPrompt(b){
 const {r}=missions[b.m]
 return ['Закончи ход с двумя бойцами в тылу.',b.task?'Прикрой линию 4 для побега.':'С 3-го хода прикрой линию 2, чтобы забрать яйцо.',
 'Прикрой повозку на указанной линии.','С 3-го хода собери пару на указанной линии.','Сделай шаг за 1 энергию.',
 b.task===3?'Горн погас. Добей вожака.':'Оставь 2 энергии, чтобы погасить уголь.','Поставь соседей и примени строй.',
 'Каждый 3-й ход двойник копирует лучшего бойца.','Сыграй чары и бойца за ход.','Сыграй чары и оставь 1 энергию.',
 'Займи край. Освободи другой.','Поставь пару по вертикали. Задний уедет.'][r]
}

// Five former expedition bosses can now be recruited, one copy apiece.
const secrets=[
 ['Пожиратель снов',4,3,4,14,'Копирует атаку сильнейшего врага и замораживает его.', 'Победи двойника на Острове забытых имён или выиграй испытание «Твой двойник».',b=>b.goal===-1&&missions[b.m].r===7],
 ['Король бурь',5,4,4,4,'Стрелок. Отмечает всех врагов и бьёт каждого на 1.', 'Сорви шквал главного зверя и победи его.',b=>b.parries>0],
 ['Мать глубин',6,4,6,6,'Возвращает из сброса двух бойцов с 1 ♥.', 'Победи, оставив в сбросе пять существ.',b=>b.discard.filter(id=>cards[id].h).length>=5],
 ['Великая наковальня',5,3,7,7,'Страж. Превращает до 5 деталей в удвоенную броню.', 'Собери 4 детали к победе или пройди Неугасимый горн.',b=>b.parts>=4||b.goal===-1&&missions[b.m].r===5],
 ['Тысячелетний змей',6,5,6,12,'Будит всех спящих союзников. За каждого добавляет 2 огня.', 'Выиграй с драконом и существом другой школы на столе.',b=>allies(b).some(u=>family(u,12))&&allies(b).some(u=>!family(u,12))]
]
secrets.forEach(([name,cost,a,h,family,desc],i)=>cards.push({name,cost,a,h,family,desc,id:649+i,secret:true,trait:['','bow','','guard',''][i]}))
function secretPlay(b,u,x){
 switch(u.id){
  case 649:if(x){u.a=x.a;x.ice=1}break
  case 650:foes(b).forEach(u=>{u.mark=true;u.h--});break
  case 651:revive(b,55);revive(b,55);break
  case 652:{const n=Math.min(5,b.parts);b.parts-=n;b.armor+=2*n;break}
  case 653:for(const u of allies(b))if(u.sleep){b.fire+=2;u.sleep=1;advance(b,u)}break
 }
}
const keepsakes=[
 [6,'Компас лоцмана','Первый шаг каждого хода бесплатен.',()=>port(0).step>=3,'Первые три встречи в главе 1'],
 [13,'Обугленный фитиль','Заклинания ценой от 3 стоят на 1 меньше. Бойцы ценой от 5 стоят на 1 больше.',()=>port(0).step>=6,'Первый страж'],
 [39,'Восковая печать','Второй сыгранный за ход боец призывает пчелу.',()=>chronicle().ports.some(x=>x.outlaw),'Тайная охота'],
 [19,'Тетива Эйры','Только по существам. 2 урона за 2 энергии. На ходах 1, 4, 7 и далее каждые три хода — 3 за 1. После выстрела пропусти ход стрельбы.',()=>port(0).step===17,'Заверши первую главу'],
 [55,'Вечная свеча','Третий и шестой павшие союзники возвращаются в руку.',()=>solved()>=2,'Две разгадки'],
 [70,'Колба с росой','После ритуала возьми карту и получи реагент.',()=>hearth().built.includes(1),'Построй оранжерею']
]
const growthStories=[
 [12,'У старого волка он подсмотрел, как обходить костёр с подветренной стороны. Теперь ведёт за собой даже взрослых.',
 ['Вожатый','Зовёт щенка.',b=>summon(b,22)],['Одиночка','На пустом поле выходит с +2/+1 и готов к атаке.',(b,u)=>{if(allies(b).length===1){buff(u,2,1);u.ready=true}}]],
 [4,'Сокол принёс из тумана чужой свисток. Два коротких звука — он ищет след. Один длинный — возвращается к мачте.',
 ['Ищейка','Помечает сильнейшего врага.',b=>{const x=strongest(b.enemy);if(x)x.mark=true}],['Дозорный','В тылу берёт карту.',(b,u,i)=>{if(i>3)draw(b)}]],
 [0,'У порога вырос вал из гладких камешков. Каждую ночь барсук приносит ещё один, даже когда до берега неделя пути.',
 ['Каменщик','Даёт 3 брони.',b=>b.armor+=3],['Сосед','Бойцу на той же линии даёт +2/+2.',(b,u,i)=>{if(b.team[i^4])buff(b.team[i^4],2,2)}]],
 [6,'У юнги в блокноте две карты. На одной отмечены все кабаки, на второй — все дороги домой.',
 ['Контрабандист','Добавляет дублон.',b=>give(b,80)],['Картограф','На краю поля получает +1/+2.',(b,u,i)=>{if([0,3].includes(i%4))buff(u,1,2)}]],
 [42,'Рыжий хвост исчез за пригорком. Лис уже давно знает дорогу. Он просто проверяет, не отстали ли мы.',
 ['Гончий','Бьёт отмеченных врагов на 1.',b=>foes(b).forEach(x=>{if(x.mark)x.h--})],['Норник','Скрыт от атак до утра.',(b,u)=>u.hidden=true]]
]
function hearth(){
 return data.hearth??={forms:{},bonds:{},built:[],medals:[],gear:-1}
}
function kit(deck=data.deck){
 const h=hearth()
 return {forms:{...h.forms},gear:h.gear,difficulty:levelNow(),...fieldKit(deck)}
}
function formOf(id,forms){
 const row=growthStories.find(t=>t[0]===id)
 return row&&forms?.[id]?row[forms[id]+1]:undefined
}
function onEntry(b,u,i){
 const form=formOf(u.id,b.forms)
 if(form)form[2](b,u,i)
 if(b.gear===2){
  if(b.unitRound!==b.turn){b.unitRound=b.turn;b.unitCount=0}
  if(++b.unitCount===2)summon(b,37)
 }
}
function huntSpoils(b){
 if(!b.saga||b.extra==='draft')return
 for(const [j,item] of secrets.entries()){
  const id=649+j
  if(!limit(id)&&item[7](b)){
   world().owned.push(id);(b.discoveries??=[]).push(id)
   b.news.push('Тайная карта · '+cards[id].name)
  }
 }
 if(b.companion){
  const h=hearth(),id=b.companion,n=h.bonds[id]||0
  if(n<3&&(n===0||letters[id-1][3](b))){
   h.bonds[id]=n+1
   if(n===0||n===2){
    h.unread=[id,...(h.unread||[]).filter(j=>j!==id)]
    b.news.push('Письмо у огня · '+mateNames[id-1])
   }
   if(n===2){lodge().packs++;b.news.push('Подарок спутника · набор')}
  }
 }
 if(hearth().built.includes(2)&&b.first&&missions[b.m].titan){b.prize+=10;b.news.push('Зал трофеев · +10 <i class="coin" role="img" aria-label="монет"></i>')}
}

const mateNames=['Бруно','Эйра',...crewNames]
const letters=[
 ['Я в детстве прятал пироги на окне. Думал, что по ночам их ест месяц.','Оставь 20 ♥','Поставил сегодня у окна две тарелки. Во второй утром нашёл крошечный серебряный зуб.',b=>b.hp>=20],
 ['Я вырезала на луке зарубки за каждый промах. Места скоро не останется.','Победи четырёх врагов','Сосчитала зарубки. Из них вышла карта созвездия. По нему мы и выйдем домой.',b=>b.kills>=4],
 ['Отцовская лодка на крыше всё ещё на привязи. Боюсь отвязать.','Сохрани бойца в тылу','Перерезала верёвку. Лодка осталась ждать у нашего борта.',b=>b.team.slice(4).some(Boolean)],
 ['Я посадил в кармане яблочную косточку. Ночью она шуршит под ухом.','Собери троих на поле','Проснулся в цвету. Бруно полдня вытряхивал из куртки пчёл.',b=>allies(b).length>=3],
 ['В медном городе моя тень осталась работать вместо меня.','Подожги вожака','В полдень у меня оказалось две тени. Одна из них хромает от долгой дороги.',b=>b.fire>0],
 ['Вижу дно над головой даже во сне. Разучился спать на спине.','Победи за 10 ходов','Подвесил гамак под самым килем. Наконец приснилось небо.',b=>b.turn<=10],
 ['Везу письмо без адреса. На конверте круглый след от чашки.','Сыграй восемь карт','Приложил к конверту кружку капитана. След сошёлся. Письмо тебе.',b=>Object.values(b.playedCards).reduce((a,v)=>a+v,0)>=8],
 ['В кузне остался молот деда. Мне пока не поднять его.','Сохрани три детали','Перелил молот в маленькие колокольчики. Теперь дед стучит на каждой мачте.',b=>b.parts>=3],
 ['На летнем пальто осталось четыре дырки от звёзд.','Поставь пару на линии','Пришила под каждую синий лоскут. Сквозь них теперь виден день.',b=>b.team.slice(4).some((u,i)=>u&&b.team[i])],
 ['Своего первого имени я не помню. Зато помню, как меня звали ужинать.','Оставь три карты в сбросе','Бруно крикнул из камбуза, и я вспомнил. Можешь по-прежнему звать меня Седым.',b=>b.discard.length>=3],
 ['Мне досталась последняя горсть лунной муки. Берегла её на чёрный день.','Сыграй три заклинания','Испекли лепёшки в новолуние. К утру на небе появилась первая корочка.',b=>b.spells>=3],
 ['В янтаре застряла пчела. Иногда она поворачивается к солнцу.','Оставь 15 ♥','Согрел камешек в ладони. Сквозь трещину потянуло мёдом.',b=>b.hp>=15],
 ['Каждую осень горы улетают на юг. Я всегда отстаю.','Победи за 9 ходов','Одна гора вернулась. На вершине я нашёл своё детское гнездо.',b=>b.turn<=9],
 ['На берегу стоит фонарь с разбитым стеклом. Я обещала вернуться до темноты.','Сохрани двух бойцов','Сегодня мы зажгли фонарь с борта. На берегу зажёгся второй.',b=>allies(b).length>=2],
 ['Есть ключ, на котором я никогда не делал насечек.','Победи стража или легенду','Он подошёл к двери каюты. Оказывается, я всё это время носил запасной.',b=>missions[b.m].titan]
]
const projects=[
 [13,'Камин с изразцами',35,'Раз в три дня возьми у огня дублон на два следующих боя кампании.'],
 [47,'Оранжерея',65,'Откроет артефакт «Колба с росой» для ритуалов.'],
 [16,'Зал трофеев',100,'Каждая первая победа над стражем или легендой приносит ещё 10 монет.']
]
function atFire(){
 const h=hearth(),w=world(),day=w.day,ready=day>=(h.next||0)
 const mounts=realms.filter(x=>port(x.r).step===17)
 pop('<small>День '+day+' · '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>Охотничий дом</h2>'+
 '<div class="mantel">'+(mounts.map(x=>button('view:'+(637+x.r),art(637+x.r))).join('')||'<small>Здесь появятся трофеи главных охот</small>')+'</div>'+
 (h.built.includes(0)?button('cocoa',h.warm?'В термосе · '+h.warm+(h.warm===1?' бой':' боя'):ready?'Заварить какао':'Какао · день '+h.next,'gold',!ready||!!h.warm):'')+
 projects.map(([id,n,c,d],j)=>tile('construct:'+j,id,(h.built.includes(j)?'✓ ':c+' <i class="coin" role="img" aria-label="монет"></i> · ')+n,d,h.built.includes(j)||data.coins<c)).join('')+
 button('trophyHall','Стена трофеев')+button('menagerie','Приручённые звери')+button('fireplace','У огня')+button('kit','Снаряжение'))
}
function prepLink(){
 const h=hearth(),fresh=growthStories.filter(([id])=>mastered(id)&&!h.forms[id]).length
 return button('kit',(fresh?'✦ Взросление · '+fresh+' · ':'')+(keepsakes[h.gear]?.[1]||'Снаряжение и истории'),'kitLink')
}
function kitPage(){
 const h=hearth(),read=Object.keys(h.bonds).length
 pop('<small>Подготовка к охоте</small><h2>У очага</h2><section class="kitGrid">'+
 tile('craftRoom',59,'Мастерская · '+shardCount(frontier().shards),'Реликтовые карты и создание карт школ')+tile('vows',90,'Правила колоды',vowName(data.deck))+tile('menagerie',700,'Приручённые звери · '+frontier().pets.length+'/12','Выбери помощника')+tile('fieldGuide',6,'Полевые уроки','Открывай новые приёмы в пути')+
 tile('gearList',keepsakes[h.gear]?.[0]??6,'Артефакты · '+keepsakes.filter(x=>x[3]()).length+'/6',keepsakes[h.gear]?.[1]||'Выбери один предмет в дорогу')+
 tile('young',12,'Взросление · '+Object.keys(h.forms).length+'/'+growthStories.length,'Выбери новую способность для мастера')+
 tile('letters',14,(h.unread?.length?'✦ ':'')+'Письма · '+read+'/15','Истории спутников и личные задания')+
 tile('secretTracks',649,'Тайные карты · '+secrets.filter((_,i)=>limit(649+i)).length+'/5','Ищи следы в боях кампании')+
 tile('atFire',13,'Охотничий дом · '+h.built.length+'/3','Трофеи и улучшения каюты')+'</section>'+button('close','Готово','gold'),'hearthKit')
}
function gearList(){
 const h=hearth()
 pop('<small>Кампания и испытания · кроме кубка</small><h2>Артефакты</h2><p>Один за раз. Нажми ещё раз, чтобы снять.</p>'+
 keepsakes.map(([id,n,d,ok,goal],i)=>tile('equip:'+i,id,(h.gear===i?'✦ ':'')+n,(ok()?'':goal+' · ')+d,!ok())).join('')+button('kit','У очага'))
}
function young(){
 pop('<h2>Взросление</h2><p>Для мастерства выполни задание в трёх победных боях. Способность действует при розыгрыше из руки в кампании и испытаниях. Выбор можно менять.</p>'+
 growthStories.slice().sort(([a],[b])=>Number(mastered(b))-Number(mastered(a))||(lodge().progress[b]||0)-(lodge().progress[a]||0)).map(([id])=>tile('grow:'+id,id,cards[id].name,formOf(id,hearth().forms)?.[0]||(mastered(id)?'Выбрать способность':'Мастерство · '+(lodge().progress[id]||0)+'/3'))).join('')+button('kit','У очага'))
}
function growthPage(id){
 const h=hearth(),[,story,...choices]=growthStories.find(x=>x[0]===id)
 pop('<div class="full">'+card(id)+'</div><p>'+(mastered(id)?story:masteryQuest(id)[0]+' · '+(lodge().progress[id]||0)+'/3')+'</p>'+
 choices.map(([n,d],j)=>button('growForm:'+(id*10+j+1),n+' · '+d,h.forms[id]===j+1?'gold':'',!mastered(id))).join('')+button('young','Взросление'))
}
function lettersPage(){
 const h=hearth(),fresh=h.unread||[]
 const ids=mateNames.map((_,j)=>j+1).filter(id=>!fresh.includes(id)).sort((a,b)=>(h.bonds[b]||0)-(h.bonds[a]||0))
 pop('<h2>Письма</h2>'+[...fresh,...ids].map(id=>{
  const j=id-1,n=h.bonds[id]||0
  return tile('readLetter:'+id,j<2?[14,19][j]:mateFace(j-2),(fresh.includes(id)?'✦ Новое · ':'')+mateNames[j],n+'/3 · '+(n===3?'История завершена':n?letters[j][1]:'Первая победа вместе'))
 }).join('')+button('kit','У очага'))
}
function readLetter(i){
 const h=hearth()
 if(h.unread?.includes(i)){h.unread=h.unread.filter(id=>id!==i);save()}
 const [first,goal,last]=letters[i-1],n=hearth().bonds[i]||0
 pop('<small>Письма · '+n+'/3</small><h2>'+mateNames[i-1]+'</h2><p>'+(n?first:'Возьми спутника в поход и выиграй бой кампании.')+'</p>'+
 (n?'<p>'+goal+' в двух победных боях со спутником · '+(n-1)+'/2</p>':'')+(n===3?'<p>✦ '+last+'</p><small>Подарок в альбоме</small>':'')+button('letters','К письмам')+button('shipmates','Спутники'))
}
function refreshKit(){
 save()
 if(screen==='saga'&&app.querySelector('[data-do="sagaDeck"]'))island(chronicle().at)
 else if(screen==='saga'&&app.querySelector('[data-do="nightDeck"]'))secondBook()
 else if(screen==='home')home()
}
function hearthAction(a,i){
 const h=hearth()
 switch(a){
  case 'kit':kitPage();break
  case 'gearList':gearList();break
  case 'equip':if(keepsakes[i]?.[3]()){h.gear=h.gear===i?-1:i;refreshKit();gearList()}break
  case 'young':young();break
  case 'grow':growthPage(i);break
  case 'growForm':{
   const id=Math.floor(i/10),n=i%10
   if(mastered(id)&&formOf(id,{[id]:n})){h.forms[id]=n;refreshKit();growthPage(id);sfx('bell')}
   break
  }
  case 'letters':lettersPage();break
  case 'readLetter':readLetter(i);break
  case 'secretTracks':pop('<h2>Следы легенд</h2>'+secrets.map((x,j)=>tile('view:'+(649+j),649+j,limit(649+j)?'✦ '+x[0]:'Неизвестный след',x[6])).join('')+button('kit','У очага'));break
  case 'atFire':atFire();break
  case 'construct':if(projects[i]&&!h.built.includes(i)&&data.coins>=projects[i][2]){
   data.coins-=projects[i][2];h.built.push(i);refreshKit();atFire();sfx('bell')
  }break
  case 'cocoa':if(h.built.includes(0)&&!h.warm&&world().day>=(h.next||0)){
   h.next=world().day+3;h.warm=2;save();atFire();sfx('heal')
  }break
  default:return false
 }
 return true
}


// An offer is rolled only once. The guide returns at the next guardian.
const guides=[
 [6,'Паромщик без лодки','Ставит на воду сапог и зовёт нас внутрь.','В бою со следующим стражем в руке появится Живица.',b=>give(b,10)],
 [42,'Рыжая проводница','За ней по воздуху тянется нитка сушёных грибов.','В бою со следующим стражем первый враг получит 2 яда.',b=>b.enemy[2].poison=2],
 [57,'Часовщик','Подкручивает на часах стрелку отлива.','В бою со следующим стражем первый враг замёрзнет на два хода.',b=>b.enemy[2].ice=2],
 [14,'Булочник с перевала','Выкатывает на тропу колесо горячего хлеба.','В бою со следующим стражем получишь 6 брони.',b=>b.armor+=6]
]
const skipped=r=>{const [,,start,n]=itineraries[r];return routes[r].filter(k=>k>=start&&k<start+n).length}
function crossing(r){
 const x=port(r),[,,start]=itineraries[r]
 if(x.crossed&&x.step<=x.crossed.until)return '<p class="routeBonus">'+(x.crossed.fast?guides[x.guide][3]:'За длинный путь · набор после стража')+'</p>'
 if(x.step!==start)return ''
 const n=skipped(r)
 return tile('cross',guides[x.guide][0],guides[x.guide][1],'Переправа · можно пропустить '+n+(n===1?' бой':' боя'))
}
function crossingPage(r){
 const x=port(r),[id,title,line,perk]=guides[x.guide],n=skipped(r)
 pop('<h2>'+title+'</h2><p>'+line+'</p>'+
 tile('shorten',id,'Срезать путь · '+n+(n===1?' бой':' боя'),perk+' Карты останутся у тебя. За пропуск монет нет.')+
 tile('close',kinId(r,x.step),'Идти пешком','Начни бой на маршруте. После следующего стража получишь ещё один набор.'))
}
function crossRoad(r,fast){
 const x=port(r),[,,start,n]=itineraries[r]
 if(x.step!==start||x.crossed||start>=6&&x.choice==null)return
 x.crossed={fast,until:[5,11,16].find(k=>k>start)}
 if(fast){
  x.step=stopFrom(r,start+n);x.miss=0;x.assist=false
  learnPath(r,0)
  if(x.choice!=null){learnPath(r,x.choice+1);if(x.proof)learnPath(r,2-x.choice)}
  memories(r);island(r);sfx('bell')
 }
}
function trailAward(b,r,k){
 const x=port(r)
 if(k===itineraries[r][2])crossRoad(r,false)
 if(x.crossed?.until===k){
  if(!x.crossed.fast){lodge().packs++;b.news.push('Пеший путь · набор')}
  else b.news.push(guides[x.guide][1]+' прощается с командой')
 }
 if(!r&&k===2)b.news.push('У очага · компас лоцмана')
 if(!r&&k===5)b.news.push('На карте открыты кубок и испытания')
}
function trailMap(r){
 const x=port(r)
 pop('<h2>'+realms[r].name+'</h2>'+routes[r].map((j,i)=>{
  const m=missions[questId(r,j)]
  return '<p class="milestone '+(j===x.step?'here':'')+'"><strong>'+(j<x.step?'✓ ':i+1+' · ')+routeRole(m)+'</strong><br>'+m.name+(j===itineraries[r][2]?' · переправа':'')+(goalAt(m)||j===16?'<br><small>'+missionText(m)+'</small>':'')+'</p>'
 }).join('')+button('close','К маршруту'))
}
function readyCup(){return port(0).step>=6||!!chronicle().ends.length}
function trials(){
 const h=hearth()
 atlasPage('Испытания',panorama(5,true)+'<h2>Двенадцать зарубок</h2><p>Десять ходов. Побеждай только по условию, указанному на печати. Первая победа в каждом испытании даёт набор и зарубку.</p>'+prepLink()+
 itineraries.map(([name,spot],r)=>tile('trialFight:'+r,kinId(r,spot),(h.medals.includes(r)?'✦ ':'')+name,tasks[r])).join(''),'modes')
}
function trailAction(a,i){
 const r=chronicle().at
 switch(a){
  case 'roadMap':trailMap(r);break
  case 'cross':crossingPage(r);break
  case 'shorten':crossRoad(r,true);break
  case 'trials':if(readyCup())trials();break
  case 'trialFight':if(readyCup()&&itineraries[i])extraLaunch(questId(i,itineraries[i][1]),data.deck,'trial');break
  default:return false
 }
 return true
}

function formNote(id){
 const form=formOf(id,screen==='battle'?data.fight?.forms:hearth().forms)
 return form?'<p>✦ '+form[0]+' · '+form[1]+'</p>':''
}

// Only chapter fights use the new patrols. Challenges and saves in progress keep their rules.
const patrols=[
 ['Налёт','Ищет открытые линии и бьёт по капитану.'],
 ['Заслон','Перекрывает сильные линии. Каждый четвёртый ход новобранец получает +2 здоровья.'],
 ['Связка','Если перед набором в строю двое, первый новичок получает +1 к атаке.'],
 ['Измор','Бьёт по стрелкам. Каждый четвёртый ход без чар теряешь 2 здоровья.']
]
const operations=[
 ['Все на палубу','Удержи обе крайние линии трижды. За каждую открытую крайнюю линию корабль теряет 1 из 10 досок.',3],
 ['Зверёк в силке','Трижды оставь бойца на отмеченной линии и 1 энергию, чтобы распутать силок.',3],
 ['Бегство через туман','Трижды сыграй карту и оставь 1 энергию на паруса. Успей за 10 ходов.',3],
 ['След на воде','Накрой след бойцом четыре раза. После каждого хода след смещается на две линии, после попадания на одну.',4]
]
function operationAt(m){
 return m.k===7+m.r%2&&!goalAt(m)?m.r%4:null
}
// Orders for the enemy squad join in from the second chapter.
function patrolAt(m){return m.r===0||m.k>=15?null:(m.k+3*m.r)%4}
function preparePatrol(b){
 const m=missions[b.m],{r,k}=m
 if(b.extra||b.storyId!=null||k>16)return
 b.patrol=patrolAt(m)
 const job=operationAt(m)
 if(job!=null)b.job={id:job,lane:r%4,count:0,wood:10}
 // Taper reinforcements on the steepest early fights, then introduce veterans.
 const relief=[[1,5],[],[12,15],[0,1,15],[],[3,5,7,12,16],[3],[10,15],[3,6,14,15],[0,4,14,15,16],[0,3,5,12,16],[0,4,5,9,12,13,15]]
 b.rested=relief[r].includes(k)
 if(b.rested){b.enemy[2].ice=1;b.armor+=2}
 if(r>=6&&[2,10,13].includes(b.goal))b.longWatch=true
 b.rank=r===0?0:r<6?1:2
 if(r===1||r===4||r>=9)b.rank++
 if([1,4,7].includes(r)||r>=9)b.veterans=true
 if(b.rested)b.rank=Math.max(0,b.rank-1)
}
function recruitPatrol(b,u,p){
 if(p||b.rank==null)return
 if(b.veterans&&!b.rested&&b.turn%4===2)buff(u,0,1)
 if(b.rank===3&&!b.rested&&b.turn%4===0)buff(u,1,1)
 if(b.patrol===1&&b.turn%4===0)buff(u,0,2)
 if(b.patrol===2&&foes(b).length>=3)buff(u,1,0)
 if(b.rank>0&&b.turn%[0,5,4,3][b.rank]===0)buff(u,1,1)
}
function jobLane(b,i){
 const j=b.job
 return j&&(j.id===0?i%4===0||i%4===3:j.id!==2&&j.lane===i%4)
}
function nightlyWatch(b){
 const j=b.job
 if(!j)return
 const cover=lined(b,j.lane)
 if(j.id===0){
  const gaps=Number(!lined(b,0))+Number(!lined(b,3))
  j.wood-=gaps
  if(!gaps)j.count++
 }else if(j.id===1){if(cover&&b.mana>=1)j.count++}
 else if(j.id===2){if(playedFromHand(b)&&b.mana>=1)j.count++}
 else{
  if(cover)j.count++
  j.lane=(j.lane+(cover?1:2))%4
 }
}
function watchHint(b){
 const {id,lane,count,wood}=b.job
 return ['Прикрой края · обшивка '+wood+'/10','Линия '+(lane+1)+' и 1 энергия','Сыграй карту и оставь 1 ◆ · ход '+b.turn+'/10','Накрой след на линии '+(lane+1)][id]+' · '+count+'/'+operations[id][2]
}
const wildZones=[
 ['Омут','Бойцы в омуте теряют 2 ♥.'],
 ['Корни','За каждого бойца на корнях получаешь 1 брони.'],
 ['Гроза','Если линия пуста, получаешь 3 урона.'],
 ['Зеркало','Боец в тылу на этой линии получает +1 к атаке.']
]
function awakenZone(b){
 const {r,k}=missions[b.m]
 if(k!==legend)return
 b.zone={id:r%4,lane:(r+b.turn)%4,from:b.turn+(b.moving?1:0)}
}
function zoneEffect(b){
 const z=b.zone
 if(!z||b.turn<z.from)return
 const pair=[b.team[z.lane],b.team[z.lane+4]].filter(Boolean)
 if(z.id===0)pair.forEach(u=>u.h-=2)
 if(z.id===1)b.armor+=pair.length
 if(z.id===2&&!pair.length)damage(b,3)
 if(z.id===3&&b.team[z.lane+4])b.team[z.lane+4].a++
 z.lane=(z.lane+1)%4
}
