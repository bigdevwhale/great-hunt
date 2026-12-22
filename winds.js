'use strict'
// Wind rules are captured once when dealing. Existing fights keep their patrol and difficulty.
const playedFromHand=b=>b.played>Number(b.ritualTurn===b.turn)
const levels=['Путешественник','Охотник','Легенда']
const levelNow=()=>data.difficulty??1
const incantations=[
 ['Иней','Заморозит сильнейшего бойца. На следующем ходу ударит его на 3, если он ещё на поле.'],
 ['Капкан','Следующий боец, который атакует, получит 2 урона до удара. Капкан можно обойти чарами.'],
 ['Уголь','Подожжёт самого сильного бойца. Если к следующему ходу он останется на поле, получишь 3 урона.'],
 ['Барабан','Двое врагов или больше получат +1 к атаке. Если останется один, он получит +1 ♥.']
]
const eliteTraits=[
 ['Колючки','В твой ход гибель отмеченного шипом врага наносит тебе 2 урона.'],
 ['Каменная кожа','Первый новобранец чётного хода получает +2 ♥.'],
 ['Месть','Если в твой ход пали два врага, вожак в ответ наносит тебе 3 урона.'],
 ['Кровопийца','Каждый третий ход вожак восстанавливает 3 ♥, если в строю есть враг.']
]
function enemyPlan(m){
 const {r,k}=m
 // Enemy magic joins in from the third chapter. A legend fights with its own attack only.
 if(k>16||r<2||k===legend)return null
 const elite=k===10||k===14||r>=3&&k===4
 const traits=elite?[[0,1],[2,3],[0,3],[1,2]][(r+(k===4?0:k===10?1:2))%4]:
   k%5===1&&!m.titan?[0]:[]
 return {elite,traits,spell:(r+k)%4}
}
function dealCharter(b,deck){
 b.charters=deck.filter(id=>cards[id].charter&&deck.filter(i=>cards[i].family===cards[id].family).length>=10)
 for(const id of b.charters){
  // Move one qualifying charter to hand, exchanging a card rather than creating an extra copy.
  const j=b.deck.indexOf(id)
  if(j>=0){
   let k=b.hand.findIndex(i=>cards[i].cost>1&&!cards[i].charter)
   if(k<0)k=b.hand.findIndex(i=>!cards[i].charter)
   if(k>=0)[b.deck[j],b.hand[k]]=[b.hand[k],b.deck[j]]
  }
 }
}
function windStart(b,deck){
 const m=missions[b.m]
 dealCharter(b,deck)
 if(b.extra&&b.extra!=='salt'&&b.extra!=='plus')return
 b.difficulty??=1
 b.wind=true
 const d=b.difficulty,r=m.r
 b.plan=b.help>=3?null:enemyPlan(m)
 if(m.calm)b.reinforceLate=true
 if(b.plan){
  b.plan.period=d===0?5:d===2?3:r<5?5:4
  b.plan.next=b.plan.period
  if(b.plan.traits.includes(0))b.enemy[2].spines=true
 }
 // Help after defeat stays separate from the ceiling on starting protection.
 const help=b.help||0
 b.armor=Math.min(b.armor,6+3*help)
 if(!d){b.armor+=6;draw(b)}
 if(d===2&&r>=4)buff(b.enemy[2],0,1)
 if(!d)b.enemy[2].ice=1
 if(m.titan||m.k===duel||r>=2){
  const n=windHealth(m,d)
  b.boss+=n;b.bonusHp=(b.bonusHp||0)+n
 }
}
function windHealth(m,d){
 if(!m.titan&&m.k!==duel&&m.r<2)return 0
 return Math.floor(m.r/4)*2+(m.k===legend?3:0)+(d===2?5:d===0?-3:0)
}
function windRecruit(b,u,p){
 if(!b.wind||p)return
 const {r,k,titan}=missions[b.m],t=b.turn
 if(b.plan?.traits.includes(0)&&t%2)u.spines=true
 if(b.plan?.traits.includes(1)&&t%2===0)buff(u,0,2)
 if(b.difficulty===2&&t%3===1&&t>1)buff(u,1,1)
 if(b.difficulty===0||b.rested||b.help>=3)return
 if((r>=5||titan||k===duel)&&t%4===1&&t>1)buff(u,1,1)
 if(r>=8&&t%3===2)buff(u,0,1)
}
const lastCalls=[
 ['Стеной','Прикрой обе крайние линии.',b=>lined(b,0)&&lined(b,3)],
 ['Последняя искра','Оставь 2 энергии.',b=>b.mana>=2],
 ['Стая','Сыграй две карты за ход.',b=>b.played>=2],
 ['Гонец','Поставь бойца в тыл.',b=>b.team.slice(4).some(Boolean)]
]
function finalStand(b){
 const m=missions[b.m]
 if(!m.titan||m.r===0&&m.k===5)return // the very first guardian has two phases
 const gate=Math.max(1,Math.floor((m.hp+(b.bonusHp||0))/4))
 if(b.phase===1&&b.boss<=0)b.boss=1
 if(b.phase===2&&b.boss<=gate){
  b.phase=3
  b.call=(m.r+(m.k===5?1:m.k===11?2:0))%4
  b.shelter=true
  b.callTurn=b.turn+(b.moving?1:0)
  b.log=lastCalls[b.call][1]
 }
 if(b.shelter)b.boss=Math.max(1,b.boss)
}
function callHint(b){
 const [name,rule,done]=lastCalls[b.call]
 return name+' · '+(done(b)?'приём сорван':rule+' Иначе −'+callDamage(b)+' ♥.')+' Щит до утра.'
}
function callDamage(b){
 return [3,5,7][b.difficulty]+(missions[b.m].k===legend?2:0)
}
function enemyMagic(b){
 if(b.shelter&&b.turn>=b.callTurn){
  if(!b.callMet)damage(b,callDamage(b))
  b.shelter=false
 }
 const plan=b.plan
 if(!plan)return
 if(plan.traits.includes(2)&&b.kills-(b.nightKills||0)>=2)damage(b,3)
 if(plan.traits.includes(3)&&b.turn%3===0&&foes(b).length)b.boss=Math.min(b.boss+3,missions[b.m].hp+(b.bonusHp||0))
 const target=allies(b).find(u=>u.key===plan.mark)
 if(target){
  if(plan.spell===0)target.h-=3
  if(plan.spell===2)damage(b,3)
 }
 delete plan.mark
 if(b.turn!==plan.next)return
 plan.next+=plan.period
 if(b.deflected)return
 const x=strongest(b.team),en=foes(b)
 if(plan.spell===1)b.snare=true
 else if(plan.spell===3)en.forEach(v=>buff(v,Number(en.length>1),Number(en.length===1)))
 else if(x){
  if(!plan.spell)x.ice=1
  plan.mark=x.key
 }
 b.magicTurn=b.turn
}

// Name, engraving, challenge, goal, charter rule, effect, archive note.
const charters=[
 ['След вожака',25,'Собери троих бойцов Стаи',b=>allies(b).filter(x=>family(x,0)).length>=3,'Зови двух щенков. Каждому бойцу Стаи дай +1 к атаке.',b=>{summon(b,22);summon(b,22);allies(b).filter(x=>family(x,0)).forEach(x=>x.a++)},'Зимой следы на снегу складываются в слова. Первое слово всегда «вместе».'],
 ['Хрустальный рог',27,'Заморозь врага, пока у тебя есть боец Стужи',b=>foes(b).some(x=>x.ice)&&allies(b).some(x=>family(x,1)),'Заморозь двух сильнейших врагов. За каждого уже замёрзшего получи 2 брони.',b=>{b.armor+=2*foes(b).filter(x=>x.ice).length;foes(b).sort((a,c)=>c.a-a.a).slice(0,2).forEach(x=>x.ice=1)},'Совы выточили рог из льда. Он отзывается только на шёпот.'],
 ['Подземный дождь',36,'Отрави двух врагов одновременно',b=>foes(b).filter(x=>x.poison).length>=2,'Добавь каждому врагу 2 яда. За уже отравленных возьми до двух карт.',b=>{draw(b,Math.min(2,foes(b).filter(x=>x.poison).length));foes(b).forEach(x=>x.poison=(x.poison||0)+2)},'Три капли дождя просочились в подземный сад. Этого хватило на весну.'],
 ['Первый мёд',39,'Открой пасеку и выведи пчелу',b=>b.hive>0&&allies(b).some(x=>x.id===37),'Поставь пасеку. Исцелись на 3. Пчёлы получат +1/+1.',b=>{b.hive++;restore(b,3);allies(b).filter(x=>x.id===37).forEach(x=>buff(x,1,1))},'Восковая крышечка хранит голос хозяйки улья.'],
 ['Звёздный дозор',44,'Собери стрелка и отмеченного врага',b=>archers(b)&&foes(b).some(x=>x.mark),'Пометь всех врагов. Нанеси каждому по 1 урону за стрелка, до 3.',b=>foes(b).forEach(x=>{x.mark=true;x.h-=Math.min(3,archers(b))}),'Этот беркут выслеживает падающие звёзды.'],
 ['Старый корень',49,'Удержи двух бойцов Чащи, один из них с атакой от 3',b=>{const a=allies(b).filter(x=>family(x,5));return a.length>=2&&a.some(x=>x.a>=3)},'Призови Росток. За каждого бойца Чащи восстанови 2 ♥, до 8.',b=>{summon(b,47);restore(b,Math.min(8,2*allies(b).filter(x=>family(x,5)).length))},'Сначала на месте ратуши рос дуб. Теперь дуб растёт прямо в ратуше.'],
 ['Тихий звон',53,'Положи двух бойцов в сброс',b=>b.discard.filter(i=>cards[i].h).length>=2,'Верни на поле двух последних павших с 1 ♥. Дай им +1 к атаке.',b=>{for(let n=0;n<2;n++){const j=openSlot(b);if(j>=0&&revive(b,55))b.team[j].a++}},'У звонаря две верёвки. Одна уходит в небо, другая под землю.'],
 ['Часовой мост',59,'Накопи две детали и поставь механизм',b=>b.parts>=2&&allies(b).some(x=>family(x,7)),'Собери 2 детали. Призови Медного стража и дай ему +1 ♥ за деталь, до 5.',b=>{b.parts+=2;const x=summon(b,58);if(x)buff(x,0,Math.min(5,b.parts))},'Мост сводят ровно на один удар сердца.'],
 ['Жаркое лето',64,'Разожги огонь до 2 или больше',b=>b.fire>=2,'Нанеси всем врагам столько урона, сколько огня у вожака, до 4. Добавь 1 огонь.',b=>{foes(b).forEach(x=>x.h-=Math.min(4,b.fire));b.fire++},'Через месяц после пожара на пепле выросли земляничные поля.'],
 ['Живая роса',69,'Свари зелье и сыграй чары в тот же ход',b=>b.potions>(b.oldPotions||0)&&b.cast,'Свари зелье из 3 реагентов. Восстанови 3 ♥ за каждое сваренное зелье, до 9.',b=>{reagent(b,3);restore(b,Math.min(9,3*b.potions))},'Под утро в каждой склянке отражается своё солнце.'],
 ['Круг щитов',76,'Собери 5 брони и выведи стража',b=>b.armor>=5&&allies(b).some(x=>cards[x.id].trait==='guard'),'Получи 4 брони. Дай стражам +2 к атаке и +2 ♥.',b=>{b.armor+=4;allies(b).filter(x=>cards[x.id].trait==='guard').forEach(x=>buff(x,2,2))},'Пять щитов превращались в крышу всякий раз, когда шёл дождь.'],
 ['Каперский патент',81,'Потрать два дублона',b=>b.gold>=2,'Два дублона в руку. Возьми карту за каждый уже потраченный дублон, до трёх.',b=>{give(b,80);give(b,80);draw(b,Math.min(3,b.gold))},'Вместо печати здесь след солёной кружки.'],
 ['Колыбель скал',83,'Разбуди дракона с атакой от 6',b=>allies(b).some(x=>family(x,12)&&!x.sleep&&x.a>=6),'Призови яйцо. Приблизь пробуждение спящих дважды. Бодрствующим драконам +1/+1.',b=>{summon(b,82);allies(b).forEach(x=>{advance(b,x);advance(b,x);if(!x.sleep&&family(x,12))buff(x,1,1)})},'В горе спит целая кладка. Весной хребет поднимается на пару локтей.'],
 ['Слово предка',88,'Передай наследство бойцу с атакой от 5',b=>allies(b).some(x=>x.bequest&&x.a>=5),'Передай следующему бойцу +2/+2 и ещё +1/+1 за каждого павшего духа, до +5/+5.',b=>{const n=2+Math.min(3,b.discard.filter(i=>cards[i].h&&cards[i].family===13).length);b.inherit[0]+=n;b.inherit[1]+=n},'Дед завещал внукам своё последнее слово. Им оказалось «беги».'],
 ['Второй поклон',96,'Сыграй три карты за ход, среди них бойца Цирка',b=>b.played>=3&&b.circusTurn===b.turn,'Сделай копию сильнейшего союзника. Если это третья карта хода или позже, создай ещё одну с 1 ♥.',b=>{const x=strongest(b.team);duplicate(b,x);if(b.played>=2)duplicate(b,x,true)},'Второй поклон публика делает вместе с артистами.']
]
charters.forEach(([name,portrait,,,rule],family)=>cards.push({name,portrait,family,id:674+family,charter:true,trait:'charter',cost:3,h:0,a:0,desc:'При 10 картах школы в колоде попадает в первую руку. '+rule+' Иначе только возьми карту.'}))
function castCharter(b,c){
 if(b.charters?.includes(c.id))charters[c.family][5](b)
 else draw(b)
}
function examFight(f){
 // Five pairs of school cards and ten pairs of starter cards. One copy of each school card is dealt first.
 const ids=familyIds(f),deck=ids.concat([0,1,2,3,4,5,6,8,10,12]).flatMap(id=>[id,id])
 const b=newFight(questId(0,0),deck,{saga:true,extra:'exam',schoolTest:f,goal:0,armor:4})
 b.deck=shuffle([...b.deck,...b.hand])
 b.hand=ids.map(id=>b.deck.splice(b.deck.indexOf(id),1)[0])
 b.boss=26;b.bonusHp=b.boss-missions[b.m].hp;b.mana=3
 b.enemy[2]=unit(b,0)
 b.enemy[0]=unit(b,12)
 b.saltTitle='Испытание · '+schools[f];b.saltArt=charters[f][1]
 b.saltRule=examHint(b)
 return b
}
function examHint(b){
 return (b.passed?'Цель выполнена':charters[b.schoolTest][2])+'. '+(b.kills>=4||b.boss<=12?'Уцелей до утра':'Победи врагов '+b.kills+'/4 или снизь ♥ вожака до 12')+' · '+Math.min(9,b.turn)+'/9'
}
function examDawn(b){
 if(b.passed&&(b.kills>=4||b.boss<=12))b.result='win'
 else if(b.turn>9)b.result='loss'
}
function examAward(b){
 const won=b.result==='win',id=674+b.schoolTest
 b.news=[];b.prize=0
 b.first=won&&!world().owned.includes(id)
 if(!b.first)return
 world().owned.push(id)
 b.gift=id;b.news.push('Печать школы · '+schools[b.schoolTest])
}

function levelButton(){return button('levels',sigil('shield')+' Сложность · '+levels[levelNow()],'modeDial')}
function chooseLevel(){
 pop('<small>Двенадцать дверей</small><h2>Сложность</h2><p>Действует со следующего сюжетного боя. Коллекция и награды одинаковы на всех уровнях.</p>'+
 levels.map((name,i)=>button('setLevel:'+i,'<b>'+(i===levelNow()?'✦ ':'')+name+'</b><span>'+[
 'Для путешествий. Начинаешь с дополнительной картой и 6 брони. Первый враг заморожен.',
 'Основной режим. В поздних главах прибывают опытные бойцы.',
 'Элита и боссы выносливее. Вражеские чары каждые три хода.'][i]+'</span>','choicePage'+(i===levelNow()?' current':''))).join('')+button('close','Назад'))
}
function examLink(f){
 const won=limit(674+f)
 return button('examPage:'+f,sigil(houseSigns[f])+'<span><b>'+(won?'Печать получена':'Испытание школы')+'</b><small>'+charters[f][0]+'</small></span>›','examLink')
}
function examPage(f){
 const c=cards[674+f],won=limit(c.id)
 pop('<small>'+schools[f]+' · девять ходов</small><h2>'+c.name+'</h2><div class="full">'+card(c.id)+'</div><p>'+charters[f][2]+'. Выполни это условие к концу любого хода. Ещё нужно победить четырёх врагов или снизить здоровье вожака до 12. Уцелей до утра.</p><p>Гильдия выдаст колоду на бой. Начни с 3 энергии и пяти карт школы. Здесь действует прилив первой главы.</p>'+
 '<p>'+(won?'Печать уже в альбоме.':'Первая победа даёт эту легендарную карту и герб школы.')+'</p>'+
 button('exam:'+f,'Начать испытание','gold')+button('view:'+c.id,'О карте')+(won?button('wearBadge:'+f,data.badge===f?'Снять герб':'Надеть герб'):''))
}
function windDetails(b){
 if(b.schoolTest!=null)return '<p>'+examHint(b)+' У вожака останется минимум 1 ♥. По чётным ходам фронт теряет 1 ♥, тыл лечится на 1.</p>'
 if(!b.wind)return ''
 const p=b.plan
 return '<small>'+levels[b.difficulty]+' · ход '+b.turn+'</small>'+
 (p?planText(p)+'<p>Следующие чары · ход '+p.next+'</p>':'')+
 (b.snare?'<p>Капкан заряжен.</p>':'')+
 (b.zone?'<p>'+zoneHint(b)+'</p>':'')+
 (b.shelter?'<p>'+callHint(b)+'</p>':missions[b.m].titan?'<p>На четверти здоровья вожак поднимает щит до утра. В третьей фазе он не лечится.</p>':'')+
 (b.fatigue?'<p>Истощение · утром −'+(b.fatigue+1)+' ♥.</p>':'')+
 (b.charters||[]).map(id=>'<p>Печать активна · '+cards[id].name+'</p>').join('')
}
function planText(p){
 return (p.elite?'<small>Элита · два свойства</small>':'')+p.traits.map(i=>'<p><b>'+eliteTraits[i][0]+'</b> · '+eliteTraits[i][1]+'</p>').join('')+
 '<p><b>'+incantations[p.spell][0]+'</b> · '+incantations[p.spell][1]+'</p>'
}
function windBoard(b,enemyMoving){
 if(b.lesson)return
 const p=b.plan
 if(data.badge!=null&&limit(674+data.badge))app.querySelector('.hero').insertAdjacentHTML('beforeend','<i class="guildMark">'+sigil(houseSigns[data.badge])+'</i>')
 if(b.schoolTest!=null)app.querySelector('.enemyName small').textContent='Ход '+b.turn+'/9 · удар 1'
 if(p){
  const n=p.next-b.turn
  const label=b.snare?'Капкан!':p.mark?'Метка!':incantations[p.spell][0]+(n>0?' · '+n:'!')
  const line=app.querySelector('.divider')
  // Only the threat of this turn or the next one deserves a plaque.
  if(n<=1||b.snare||p.mark)line.insertAdjacentHTML('afterbegin',button('guide',label,'windAlert'+(n<=0||b.snare||p.mark?' due':'')))
  if(!enemyMoving&&!sel&&b.turn>1&&!b.shelter&&!b.fatigue&&!b.zone&&!b.job&&!b.longWatch&&b.goal===0){
   const advice=b.snare?'Первый атакующий получит 2 урона до удара.':p.mark?(p.spell===0?'Отмеченный боец получит 3 урона.':'Если отмеченный останется на поле, получишь 3 урона.'):n===0?incantations[p.spell][1]:''
   if(advice)app.querySelector('.hint span').textContent=advice
  }
 }
}
function clearSatchel(){delete data.satchel}
function travelDeck(m){
 const s=data.satchel
 if(!s||s.m!==m||s.base!==data.deck.join()||s.deck.length!==30)return data.deck
 if(s.deck.some((id,i)=>!cards[id]||s.deck.filter(v=>v===id).length>limit(id))||changesFor(s.deck)>5)return data.deck
 return s.deck
}
const changesFor=deck=>deck.reduce((n,id,i)=>n+Number(id!==data.deck[i]),0)
function windMap(r,k,choose){
 if(k>=17||choose)return
 const m=questId(r,k),q=missions[m],deck=travelDeck(m),n=changesFor(deck),plan=enemyPlan(q)
 const chapter=app.querySelector('.nextEncounter')
 const extra=port(r).picnic
 chapter.insertAdjacentHTML('afterbegin','<div class="briefing">'+button('satchel:'+m,sigil('tent')+' Привал'+(n?' · '+n+'/5':''))+'</div>'+
 (extra?'<small>В дорогу · '+(extra==='card'?'добор карты':'дублон')+'</small>':'')+
 (plan?'<details class="crewBoost"><summary>'+(plan.elite?'Элита · ':'Чары · ')+incantations[plan.spell][0]+'</summary>'+planText(plan)+'</details>':''))
 if(plan?.elite)app.querySelector('.quarry small').prepend('Элита · ')
 app.querySelector('.sailing').prepend(chapter.querySelector('.briefing button'))
 const event=picnicLink(r)
 if(event)app.querySelector('.stitches').insertAdjacentHTML('afterend',event)
}
function satchel(m){
 const q=missions[m],plan=enemyPlan(q),deck=travelDeck(m)
 if(screen!=='saga'||q.r!==chronicle().at||q.k!==port(q.r).step)return
 const n=changesFor(deck),free=cards.some(c=>limit(c.id)>countIn(deck,c.id))
 const prep='<div class="campActions">'+button('sagaDeck','Колода')+button('shipmates','Спутник')+button('kit','Снаряжение')+button('levels',levels[levelNow()])+'</div>'
 const swaps=free?'<p>Замены на один бой · '+n+'/5</p><div class="swapGrid">'+deck.map((id,j)=>button('packSlot:'+j,art(id)+'<span>'+cards[id].name+'</span><b>'+cards[id].cost+'</b>',id!==data.deck[j]?'changed':'',n>=5&&id===data.deck[j])).join('')+'</div>':'<p>Свободных карт пока нет. Открой набор в альбоме, чтобы менять карты на один бой.</p>'
 pop('<div class="campView">'+fireflies(8)+'</div><small>Привал перед боем</small><h2>'+q.name+'</h2>'+prep+
  button('sailTo:'+m,'Начать бой','gold')+(n?button('undoBag','Вернуть все'):'')+swaps+
  '<details><summary>Противник и бонусы</summary><p>'+missionText(q)+' '+q.danger+'</p>'+(plan?planText(plan):'')+expeditionBonus(q.r,deck)+'</details>'+button('close','К карте'),'rucksack')
}
function activeLeg(){
 const r=chronicle().at,k=port(r).step
 return screen==='saga'&&k<17?questId(r,k):-1
}
let swapSlot=-1
function canPack(deck,j,id){
 return j>=0&&j<30&&deck[j]!==id&&limit(id)>countIn(deck,id)&&(deck[j]!==data.deck[j]||changesFor(deck)<5)
}
function packSlot(j){
 const m=activeLeg(),deck=travelDeck(m)
 if(m<0||deck[j]==null)return
 swapSlot=j
 const available=cards.filter(c=>canPack(deck,j,c.id)).sort((a,b)=>Number(b.id===data.deck[j])-Number(a.id===data.deck[j])||Number(b.realm===missions[m].r)-Number(a.realm===missions[m].r)||Math.abs(a.cost-cards[deck[j]].cost)-Math.abs(b.cost-cards[deck[j]].cost))
 pop('<small>Подготовка</small><h2>Вместо «'+cards[deck[j]].name+'»</h2>'+button('satchel:'+m,'‹ К составу')+
 (available.length?'<input id="bagFind" type="search" placeholder="Название или школа" aria-label="Поиск замены">'+available.map(c=>tile('packCard:'+c.id,c.id,c.name+' · '+c.cost+' ◆',schools[c.family]+' · '+c.desc)).join(''):'<p>Свободных копий пока нет. Открой набор в альбоме.</p>'),'rucksack')
}
function takeCard(id){
 const m=activeLeg(),deck=[...travelDeck(m)]
 if(m<0||!cards[id]||!canPack(deck,swapSlot,id))return
 deck[swapSlot]=id
 data.satchel={m,deck,base:data.deck.join()}
 swapSlot=-1;save();island(chronicle().at);satchel(m)
}

const moorings=[
 ['Почта на воде','Над черепицей дрожат три поплавка. Один пахнет корицей. Бруно уверяет, что из булочной всегда пишут на тесте.','Потянуть за коричный','В письме целый завтрак. Бруно аккуратно отламывает твою половину.','Заглянуть под крышу','Там, в гнезде, сорока пересчитывает мелочь.'],
 ['Белые ветви','Садовница оставила загадку на корзине: «Семечко снаружи, яблоко внутри. Упаду в землю, а вырасту костью».','Расколоть косточку','Внутри косточки спит яблоня. Бруно укрывает её шарфом.','Посадить яблоко','Крот благодарит за обед и протягивает монетку.'],
 ['Полдень за углом','В конце улицы торгуют минутами. До закрытия осталась одна.','Подарить её Руте','Она успевает догнать отца и обнять на прощание.','Сторговаться','Сдачу дают секундами. Одна из них золотая.'],
 ['Чай на дне','Чайник закипел над головой. Чашки приходится держать за донышки.','Поставить блюдце сверху','Чай льётся в самый зенит. В паре видно завтрашнюю дорогу.','Поймать чаинку','Она оборачивается старинной монетой моряков.'],
 ['Две улицы','На развилке уснули два города. Из левой раковины доносится смех, из правой тянет дымом.','Найти рассказчика','Половина слушателей уже дома. Другая едет на крыше.','Проверить дым','За помощь с печкой выдают надраенный медяк.'],
 ['Выдох кузни','Подмастерье загадывает: «Чем больше ест, тем ярче живёт. Выпьет воды — и умрёт».','Огонь','Из горна высовывается крошечный язык пламени и кланяется.','Гром','Громогласно хохочет кузнец — из кармана выскакивает дублон.'],
 ['Наизнанку','Между деревьями сушится кусочек моря. В складке застрял бумажный корабль.','Отпустить кораблик','Он обходит три ствола и привозит весть с той стороны леса.','Распутать нитки','В шве спрятан узелок с монетой.'],
 ['Билет без имени','Билетёр просит вспомнить имя первой игрушки. Бруно задумался.','Подсказать «Мишка»','Тот самый Мишка выходит на сцену и машет обоим лапой.','Купить второй билет','Сдачу приносят в кукольном кошельке.'],
 ['Сито мельника','«Чем больше во мне дыр, тем лучше я храню звёзды». Мельник подмигивает.','Поднять сито к небу','По муке рассыпается Млечный Путь. Бруно заводит тесто.','Заштопать рукав','Мельник тоже рад и расплачивается лунным серебром.'],
 ['Застывшее лето','В янтарной капле застыл полёт шмеля. Сегодня у него дрогнуло крылышко.','Согреть в ладонях','Он выбирается наружу и чертит в воздухе короткую дорогу.','Отнести пасечнику','За редкую находку дают монету с пчелой.'],
 ['Время отлёта','Утёс никак не решится взлететь. На нём осталось одно гнездо.','Подсадить птенца','Гора облегчённо вздыхает и поднимается выше облаков.','Смастерить насест','Птица роняет на ладонь блестящую чешуйку.'],
 ['Две чашки','На пристани ждёт накрытый стол, а на салфетке почерк Греты: «Оставьте место у окна».','Подождать вместе','Из тумана доносится знакомый свист — чай ещё не успел остыть.','Заглянуть под блюдце','Монета с отверстием посередине. На счастье.']
]
function picnicLink(r){
 const x=port(r)
 if(x.step<3||x.visitChoice!=null)return ''
 return button('moor',sigil('cup')+'<span><small>Мирная стоянка</small>'+moorings[r][0]+'</span> ›','saltVisit restStop')
}
function usePicnic(b,x){
 if(!x.picnic||missions[b.m].k!==x.step)return
 if(x.picnic==='card')draw(b);else give(b,80)
 delete x.picnic
}
function moor(r){
 if(!picnicLink(r))return
 const row=moorings[r]
 pop('<div class="mooring">'+panorama(r,true)+'</div><small>Мирная стоянка · глава '+(r+1)+'</small><h2>'+row[0]+'</h2><p>'+row[1]+'</p>'+
 button('wander:0',row[2]+'<small>Взять карту в начале боя</small>','choicePage')+
 button('wander:1',row[4]+'<small>Дублон в начале боя</small>','choicePage'))
}
function windAction(a,i){
 const r=chronicle().at
 switch(a){
  case 'levels':chooseLevel();break
  case 'setLevel':
   if(!levels[i])break
   data.difficulty=i;save()
   if(screen==='saga')island(r)
   else if(screen==='battle')pause()
   else settings()
   say(levels[i]+' · со следующего боя');break
  case 'moor':moor(r);break
  case 'wander':{
   if(screen!=='saga'||!picnicLink(r)||![0,1].includes(i))break
   const x=port(r);x.visitChoice=i;x.picnic=i?'coin':'card'
   save();island(r)
   pop('<div class="mooring">'+panorama(r,true)+'</div><h2>'+moorings[r][0]+'</h2><p>'+moorings[r][3+2*i]+'</p>'+button('close','Поднять паруса','gold'))
   break
  }
  case 'satchel':if(i===activeLeg())satchel(i);break
  case 'packSlot':packSlot(i);break
  case 'packCard':takeCard(i);break
  case 'undoBag':clearSatchel();save();island(r);satchel(activeLeg());break
  case 'examPage':examPage(i);break
  case 'exam':
   if(!charters[i]||data.fight&&!data.fight.result)break
   data.fight=examFight(i);save();board();break
  case 'wearBadge':
   if(!charters[i]||!limit(674+i))break
   data.badge=data.badge===i?null:i;save();examPage(i);break
  case 'revisitIntro':intro(0,true);break
  default:return false
 }
 return true
}

function captainMedal(){
 return '<div class="pilot">'+art(cabinLog().face??1101)+crest('captain')+'</div>'
}
function filigree(){
 const branch='<path d="M3 19H60Q76 18 98 7C119 -3 129 25 113 22C104 20 112 11 115 16M50 19Q74 11 80 6Q70 5 61 11L54 13M74 16q17 8 25-2-12 9-14-1M16 19l9-4 9 4-9 4zM33 19h85"/><path d="M91 10q8-11 13-7-2 7-13 7M67 18q-9 10-17 5l9-5M101 8q5 14-9 17l-3-3"/>'
 return '<svg class="foliage" aria-hidden="true" viewBox="0 0 320 35" stroke="currentColor" fill="none" stroke-width="1.25">'+branch+'<g transform="translate(320 0) scale(-1 1)">'+branch+'</g><path d="M122 19h25l13-16 13 16h25m-56 0 18 12 18-12M152 19l8-8 8 8-8 7z"/><path fill="currentColor" d="M157 18l3-4 3 4-3 5z"/></svg>'
}
