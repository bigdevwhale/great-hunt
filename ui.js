'use strict'
const app=document.querySelector('#app'),modal=document.querySelector('#modal')
const key='hunt.save.1'
let data={intro:0,coins:20,wins:[],deck:startDeck(),fight:null,coffee:false,sound:true}
try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{}
world()
if(data.fight)upgradeFight(data.fight)
let screen='',sel=null,draft=[],timer,audio,locked=false
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{say('Не удалось сохранить игру на устройстве.')}}
function say(s){let t=document.querySelector('#toast');t.textContent=s;t.className='up';clearTimeout(timer);timer=setTimeout(()=>t.className='',2700)}
const labels={settings:'Настройки',guide:'Правила',pause:'Пауза',stock:'Колода',discard:'Сброс',scenery:'Коснуться фонаря',bruno:'Поговорить с Бруно',unwrap:'Открыть сундук','hot-journal':'Журнал','hot-map':'Карта','hot-chest':'Трофеи','hot-deck':'Колода',cancel:'Снять выбор',close:'Закрыть'}
function button(a,title,cl='',off=false){
 const name=labels[a]
 return '<button data-do="'+a+'" class="'+cl+'" '+(name?'title="'+name+'" aria-label="'+name+'" ':'')+(off?'disabled':'')+'>'+title+'</button>'
}
// The original three studies share one sheet. Preserve the gameplay IDs of the old edition.
const portraits={
 1:['legends',0,3,1],16:['legends',1,3,1],14:['legends',2,3,1],1102:['legends',2,3,1],
 12:['kin',0,2,3],13:['kin',1,2,3],18:['kin',2,2,3],19:['kin',3,2,3],21:['kin',4,2,3],1101:['kin',5,2,3],
 15:['wild',12,4,4],17:['wild',13,4,4],20:['wild',14,4,4],1099:['wild',15,4,4],
 1103:['epilogue',0,2,1],1104:['epilogue',1,2,1]
}
// These portraits have individually drawn backgrounds. Keep card IDs and their mastery art.
const guildFaces=[2,5,6,19,20,31,38,43,46,48,54,59,67,68,69,74,77,78,81,83,89,92,93,94,96]
guildFaces.forEach((id,i)=>portraits[id]=['guildmates',i,5,5])
portraits[1101]=portraits[81]
function art(id){
 if(cards[id]?.charter||cards[id]?.heirloom)id=cards[id].portrait
 if(cards[id]?.secret)id=1197+id-649
 const alt=skin(id)
 if(alt>=0)return '<i class="art extra" style="background-size:400% 400%;background-position:'+alt%4*100/3+'% '+Math.floor(alt/4)*100/3+'%"></i>'
 const pos=id>=1197?id-1122:id-22
 const kin=cards[id]?.royal?['royal'+Math.floor(cards[id].realm/6),cards[id].realm%6,2,3]:cards[id]?.realm!=null?['realm'+cards[id].realm,cards[id].face,4,4]:id>=700&&id<712?['realm'+(id-700),15,4,4]:null
 const [sheet,i,n,r]=kin||portraits[id]||(id<12?['wild',id,4,4]:['set'+Math.floor(pos/16),pos%16,4,4])
 // Inset slightly to keep a neighboring panel out of the picture at fractional pixel sizes.
 const zoom=1.032
 const x=100*((i%n+.5)*zoom-.5)/(n*zoom-1)
 const y=100*((Math.floor(i/n)+.5)*zoom-.5)/(r*zoom-1)
 return '<i class="art '+sheet+'" style="background-size:'+n*zoom*100+'% '+r*zoom*100+'%;background-position:'+x+'% '+y+'%"></i>'
}
function stats(a,h){return '<i class="attack" title="Атака">'+a+'</i><i class="life" title="Здоровье">'+h+'</i>'}
function meter(value,total,kind='health'){
 const title=kind==='health'?'Здоровье':'Энергия'
 const ratio=Math.max(0,Math.min(1,value/total))
 return '<div class="meter '+kind+(ratio<.26?' low':'')+'" role="meter" aria-label="'+title+'" aria-valuenow="'+value+'" aria-valuemin="0" aria-valuemax="'+total+'" style="--pct:'+ratio+'"><i></i><b>'+value+' / '+total+'</b></div>'
}
function crest(who){
 return '<i class="crest '+who+'" aria-hidden="true"></i>'
}
function card(id,act='',state=''){
 const c=cards[id],frame=id>=22?c.family%3:[5,9,12,17,18,19].includes(id)?1:[6,8,11,13,14].includes(id)?2:0
 if(c.charter)state+=' charter'
 if(c.heirloom)state+=' heirloom'
 if(mastered(id))state+=' etched'
 if(lodge().progress[id]>=7)state+=' inlaid'
 if(lodge().progress[id]>=12)state+=' gilded'
 state+=' guild'+c.family
 state+=' tier'+grade(c)+(grade(c)===3?' legend':grade(c)>0?' rare':'')+(c.royal?' crown crest'+c.realm:'')
 if(c.path)state+=c.path===1?' windPath':' homePath'
 const grown=formOf(id,screen==='battle'?data.fight?.forms:hearth().forms)
 if(c.name.length>11)state+=' twoLines'
 const inn=art(id)+'<i aria-hidden="true" class="inlay">'+sigil(houseSigns[c.family])+'</i>'+(c.royal?'<i class="signet">'+['≋','❧','☼','☽','⟲','ϟ','❄','❖','✶','◈','▲','✦'][c.realm]+'</i>':'')+'<em class="keyword">'+(grown?'✦ '+grown[0]:smallRule(c))+'</em><b class="'+(c.name.length>13?'longName':'')+'" style="--cardTitle:'+Math.min(11.9,132/c.name.length)+'cqw">'+c.name+'</b><i class="cost">'+c.cost+'</i>'+(c.h?stats(c.a,c.h):'')
 return act?button(act,inn,'card f'+frame+' '+state):'<div class="card f'+frame+' '+state+'">'+inn+'</div>'
}
function show(where,html){panelHistory.length=0;modal.close();document.querySelectorAll('.banner,.float,.paintFx,.ghost').forEach(el=>el.remove());document.querySelector('#toast').className='';screen=where;app.className=where;app.innerHTML=html;app.scrollTop=0;sel=null}
function pop(content,kind=''){
 keepPanel()
 modal.className=kind||(content.includes('class="switches"')?'controls':content.includes('class="full"')?'specimen':content.includes('data-do="tradeHere:2"')?'drawer':'')
 modal.innerHTML=button('close','×','cross')+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function header(title,back='home'){return '<header class="hud">'+button(back,sigil('arrow'),'hudBack').replace('<button','<button aria-label="Назад"')+'<h2>'+title+'</h2><strong class="purse">'+data.coins+'</strong></header>'}
// Small lights drift independently of the painted scenery.
function fireflies(n=16){
 return '<div class="embers" aria-hidden="true">'+Array.from({length:n},(_,i)=>
  '<i style="left:'+(3+i*37%94)+'%;top:'+(6+i*29%85)+'%;animation-delay:-'+(i*.89).toFixed(2)+'s;animation-duration:'+(5+i%6)+'s"></i>').join('')+'</div>'
}
// The world, told before the prologue: what the doors, the Guild, the cards and the net are. Replayable from the story menu.
const worldPages=[
 ['Море дверей','Наш мир — море, а в нём двенадцать дверей. За каждой свой мир: крыши, где удят рыбу из окон, сады на птичьих костях, города улиток. Между дверями ходят корабли.'],
 ['Охотники Гильдии','В мирах живут звери-чудеса. Охотники Гильдии их не убивают, а уводят в карты. Карта помнит силу зверя, и в бою он выходит из неё снова.'],
 ['Сеть дорог','Но кто-то связал сеть из дорог. Она ловит целые миры, и двери одна за другой закрываются. Кто остался по ту сторону, тот уже не возвращается.'],
 ['Команда','Я капитан. Со мной Бруно — корабельный кок и лучший охотник на борту. Его кухня — наш штаб, а колода карт — наше оружие.'],
 ['Великая охота','Великая охота — путь через все двенадцать дверей. В каждом мире зверь-вожак стережёт дорогу дальше. А за последней дверью двенадцать лет назад осталась Лада.']
]
function worldIntro(i=0,revisit=false){
 const go=n=>(revisit?'worldAgain:':'world:')+n,last=i===worldPages.length-1
 const next=last?(revisit?'storyMenu:'+chronicle().at:'intro:0'):go(i+1),[title,line]=worldPages[i]
 show('cinema dialogue reel narration worldCut','<div class="stagePicture" data-turn="'+next+'"><i class="reelArt world'+i+'" aria-hidden="true"></i>'+fireflies(8)+'</div>'+
  '<div class="stageNav">'+(i?backCut(go(i-1)):'')+'<small>О мире · '+(i+1)+' / '+worldPages.length+'</small>'+button(revisit?'storyMenu:'+chronicle().at:'intro:0',revisit?'Закрыть':'Пропустить','skipCut')+'</div>'+
  '<section class="subtitle"><h2 class="reelTitle">'+title+'</h2><p>'+line+'</p>'+button(next,(last?(revisit?'К сюжету':'Двенадцать лет назад'):'Дальше')+sigil('arrow'),'cutAdvance')+'</section>')
 screen='intro'
 if(!i)chapterSound(0)
}
function titlePage(revisit=false){
 const returning=!revisit&&data.intro===2
 show('frontispiece',button(returning?'home':revisit?'readIntro:0':'world:0',
  '<div class="daybreak">'+fireflies(24)+'<i class="redLight"></i></div>'+
  '<span>'+(returning?'Вернуться на борт':'В путь')+'</span>','bookGate').replace('<button','<button aria-label="Великая охота. '+(returning?'Вернуться на борт':'В путь')+'"'))
}
const openingPages=[
 ['redSails','Двенадцать лет назад','Лада','Держи штурвал — я не дам воротам закрыться! Веди корабль домой!','Взяться за штурвал'],
 ['parcel','Верден · наши дни','Капитан','Лада пропала у ворот двенадцать лет назад… Но это её почерк: «Бруно. Лично в лапы».','Сломать печать'],
 ['singing','Корабельная кухня','Бруно','Тише! Внутри яйца кто-то стучит: дважды и ещё раз. Так Лада стучала в мою дверь.','Постучать в ответ'],
 ['oath','Корабельная кухня','Бруно','За дверью нас ждёт стража. Бери «Побег» — сейчас покажу, как выпустить его из карты.']
]
function scenePlate(sheet,i){
 return '<div class="scenePlate '+sheet+' shot'+i+'" aria-hidden="true"><i></i></div>'
}
function backCut(cmd){
 return button(cmd,sigil('arrow'),'cutBack').replace('<button','<button aria-label="Назад"')
}
function intro(i=0,revisit=false){
 const [scene,place,speaker,line,next]=openingPages[i]
 const go=n=>(revisit?'readIntro:':'intro:')+n
 const end=revisit?'home':'embark'
 const taking=i===3&&!revisit&&firstLesson()
 const cardsView=taking?'<div class="firstHand">'+[8,3,1].map(id=>card(id,taking?(id===3?'firstDraw':'view:'+id):'')).join('')+'</div>':''
 const words=i===3&&!taking?'Побег, за мной! Вот и дверь в мою булочную. А за ней… Слышишь плеск?':line
 const weather=i===0?'<div class="squall"></div>':fireflies(i===3?23:9)
 const cue=['wheel','seal','egg'][i]
 show('cinema prologueCut '+scene,
  '<div class="openingArt"'+(next?' data-turn="'+(i===2?'knockEgg':go(i+1))+'"':'')+'>'+scenePlate('cast',i)+weather+
   (next?'<i aria-hidden="true" class="cutCue '+cue+'"></i>':'')+'</div>'+
  '<div class="stageNav">'+(i?backCut(go(i-1)):'')+'<small>'+place+'</small>'+(i<3?button(end,revisit?'В каюту':'Пропустить','skipCut'):'')+'</div>'+
  '<section class="subtitle">'+cardsView+'<h1>'+speaker+'</h1><p>'+words+'</p>'+
   button(taking?'takeSprout':next?go(i+1):end,(next||(taking?'Взять Побег':'В каюту'))+sigil('arrow'),'cutAdvance')+'</section>')
 screen='intro'
 if(i===3){chapterSound(1);sfx('draw')}
 else if(i===2)chapterSound(1)
 else if(i===1){sfx('draw');tone(330,392)}
 else chapterSound(0)
}
// The text button plays the full reply. Touching the egg plays one knock.
function knockEgg(){
 const cue=app.querySelector('.cutCue.egg')
 if(!cue||screen!=='intro')return
 const count=Number(cue.dataset.count||0)+1
 cue.dataset.count=count
 if(data.ambient!==false&&soundReady()){
  note(178,.22,.21,0,'triangle',.48)
  hiss(600,.08,.14,0)
 }
 if(count===3){act(app.querySelector('.cutAdvance').dataset.do);return}
 burst(cue,'coins',8)
 cue.innerHTML='<span>'+('◆'.repeat(count)+'◇'.repeat(3-count))+'</span>'
 app.querySelector('.subtitle p').textContent=count===1?'Ещё разок!':'А теперь последний…'
}
function icon(i,label=''){return '<i class="token t'+i+'">'+label+'</i>'}
function home(){
 if(!data.seenDawn){data.seenDawn=true;save()}
 cabin()
}
function settings(){
 const row=(cmd,icon,title,note)=>button(cmd,'<em class="tuneIcon">'+sigil(icon)+'</em><span><b>'+title+'</b><small>'+note+'</small></span>'+sigil('arrow'),'tuneRow')
 pop('<h2>Настройки</h2><section class="tuneGroup"><small class="tuneHead">Игра</small>'+
  row('levels','shield','Сложность',levels[levelNow()])+row('captain','crown','Портрет охотника','Знак рядом с твоим здоровьем')+'</section>'+
  '<section class="tuneGroup"><small class="tuneHead">Звук и темп</small>'+soundChoices()+'</section>'+
  '<section class="tuneGroup"><small class="tuneHead">Помощь</small>'+
  row('guide','book','Правила охоты','Как играть картами')+row('lessonStart','paw','Обучение у Бруно','Пробный бой с подсказками')+
  row('worldAgain:0','map','О мире','Двери, Гильдия и сеть дорог')+row('cover','sails','Вступление','Титул, рассказ о мире и пролог')+'</section>','controls tuning')
 modal.querySelector('.cross').setAttribute('aria-label','Закрыть настройки')
}
function chest(){
 pop(icon(7)+'<h2>Трофеи капитана</h2>'+button('trophyHall','Стена трофеев')+'<p class="trophyCount">Побед в экспедициях · '+data.wins.length+' из 22</p><div class="trophyGrid">'+
 missions.slice(0,22).map((m,i)=>'<div class="trophy '+(data.wins.includes(i)?'earned':'')+'">'+art(m.id)+'<span>'+m.name+'<small>'+(data.wins.includes(i)?'✦ '+titleOf(m.id):'Ещё не пройдено')+'</small></span></div>').join('')+'</div>'+button('map','К маршрутам','gold'),'trophyRoom')
}
function chart(){
 show('map',header('Вылазки')+compass()+'<section class="routes">'+missions.slice(0,4).map((m,i)=>{
 const done=data.wins.includes(i),blocked=i%2&&!data.wins.includes(i-1)
 return button('mission:'+i,'<span class="miniCrest">'+art(m.id)+crest(i<2?'oak':'silver')+'</span><div><small>'+m.zone+' · '+(i%2?'Колосс':'След')+'</small><h3>'+m.name+'</h3><span>'+(blocked?'Сначала пройдите след':done?'✓ Пройдено · повторить':cards[m.id].name+' · ♥ '+m.hp)+'</span></div>','place stop'+i,blocked)
 }).join('')+'</section>')
}
function pile(which){
 const b=data.fight,ids=which==='stock'?[...b.deck].sort((a,b)=>a-b):b.discard||[]
 pop('<h2>'+(which==='stock'?'Осталось в колоде':'Сброс')+'</h2><p>'+(!ids.length?'Пока пусто':which==='stock'?'Порядок карт скрыт.':'Сыгранные чары и павшие бойцы')+'</p><div class="list">'+[...new Set(ids)].map(id=>button('view:'+id,art(id)+cards[id].name+' × '+ids.filter(x=>x===id).length)).join('')+'</div>')
}
function mission(i,path=false){
 const m=missions[i]
 pop('<small>'+m.zone+' · '+(colossus(i)?'Колосс':'Встреча')+'</small><h2>'+m.name+'</h2><div class="portrait">'+art(m.id)+crest(i<2?'oak':'silver')+'</div><p>'+m.story+'</p><p>'+(m.rule||'')+(i===16?' '+rivalText():'')+'</p><small>'+(quests[world().contract]||'')+'</small><br>'+button((path?'go:':'start:')+i,'В бой · '+(m.hp-(path&&i===1?world().run.clues*3:0)+(i===16?Math.min(world().duels,4):0))+' ♥','gold'))
}
function aimLesson(right=false){
 return '<div class="exampleRows"><div>Фронт</div>'+art(0)+'<i>·</i><div>Тыл</div>'+(right?art(4):'<i class="demoSpot">?</i>')+'<i>·</i></div>'
}
function guide(){
 const rules=[
  ['Как сыграть карту','Выбери карту в руке и нажми на подсвеченную клетку или цель — карту можно и перетащить, а удержание открывает осмотр. Синее число — цена, жёлтое — атака, красное — здоровье. Запас энергии растёт до 10.'],
  ['Как добраться до вожака','Новые бойцы ждут один ход; готовые светятся зелёным. Сначала одолей стражей на фронте и освободи линию перед бойцом, затем нажми на портрет врага. Стрелки бьют из тыла без ответа, а заклинания и выстрел обходят защиту.'],
  ['Движение и приёмы','Выбери бойца и соседнее место со стрелкой — шаг стоит '+(data.fight?.gear===0?'0':'1')+' энергии. Красное и зелёное числа показывают здоровье цели и твоего бойца после удара. Между рядами можно поставить ловушку, усилить строй или раз за ход превратить чары в лечение и броню.'],
  ['Рука и колода','Проведи вдоль карт для просмотра. Стопка справа открывает руку, колоду и сброс. Когда карты кончились или наступил 27-й ход, теряешь 1, 2, 3 ♥ и далее по нарастающей — броня не спасает.'],
  ['Легенды','Каждый третий ход легенда атакует отмеченную линию; способ сорвать приём показан над рукой. Потеряв половину здоровья, враг усиливает отряд. Костёр лечит твоих бойцов в конце хода.']
 ]
 pop((data.fight?'<details open><summary>Текущий противник</summary>'+battleInfo(data.fight)+'</details>':'')+
  '<h2>Правила охоты</h2><p>Снизь здоровье вожака до нуля.</p>'+aimLesson(true)+
  '<p>Барсук держит фронт. Сокол за его спиной может ударить по любой цели.</p>'+
  rules.map(([title,text])=>'<details><summary>'+title+'</summary><p>'+text+'</p></details>').join('')+button('close','К игре','gold'),'rulesPage')
}
function journal(){
 pop('<small>Бортовой журнал · '+data.coins+' монет</small><h2>'+([0,1,2,3].every(i=>data.wins.includes(i))?'Обе печати сняты':'Тайна двух печатей')+'</h2>'+missions.slice(0,22).map((m,i)=>'<p class="note">'+(data.wins.includes(i)?'✦ '+m.name+'<br>'+m.end:'◇ '+m.zone+' · '+m.name)+'</p>').join('')+button('replay','Перечитать вступление'))
}
function coffee(){
 if(!data.coffee)return pop('<div class="portrait">'+art(1099)+crest('mariner')+'</div><h2>Латунная кружка</h2><p>У вас '+data.coins+' монет. После покупки можно заваривать кофе в каюте сколько угодно раз.</p>'+button('buy','Купить · 30 монет','gold',data.coins<30),'cupWin')
 modal.close();const cup=app.querySelector('.drink,.steamCup');cup.classList.remove('hot');void cup.offsetWidth;cup.classList.add('hot')
 sfx('cup');say('Бруно добавил корицу и щепотку кардамона.')
}
function limit(id){
 if(cards[id]?.charter||cards[id]?.heirloom)return world().owned.includes(id)?1:0
 if(cards[id]?.secret)return world().owned.includes(id)?1:0
 if(cards[id]?.royal)return port(cards[id].realm).step===17?1:0
 if(id>=22)return world().owned.includes(id)?2:0
 if(id<15)return 2
 if(id===21)return data.wins.includes(1)?1:0
 if(id===19)return data.wins.includes(2)?1:0
 if(id===20)return data.wins.includes(0)?1:0
 return data.wins.includes(id-15)?copyLimit(id):0
}
const count=id=>draft.filter(x=>x===id).length
function library(){buildBook()}
function detail(id){
 const inspect='illustration:'+id,c=cards[id]
 const extra=id===1&&world().evo?(world().evo===1?' Форма Клыкастого · +1/+1.':' Форма Вожака · зовёт щенка.'):''
 const edit=screen==='library'
 const album=['library','album','result','travel','saga'].includes(screen)
 const actions=edit?'<div class="editCopies">'+button('pin:'+id,'Сравнить')+
  (count(id)?button('minus:'+id,'Убрать одну'):'')+
  (count(id)<limit(id)?button('plus:'+id,draft.length===30?'Заменить карту':'Добавить в колоду','gold'):'')+'</div>':''
 const notes=album?'<details class="cardNotes"><summary>История и мастерство</summary>'+wishCard(id)+memory(id)+'</details>':''
 pop('<div class="full">'+card(id,inspect)+'</div>'+button(inspect,sigil('eye')+'Рассмотреть рисунок','artLink')+
  '<small>'+schools[c.family]+' · '+rarityName(c)+'</small><p>'+c.desc+extra+'</p>'+formNote(id)+actions+
  (edit&&count(id)<limit(id)?deckForecast(id,draft).html:'')+notes,'specimen singleCard')
}
function exitDeck(){
 if(draft.join()!==data.deck.join())pop('<h2>Выйти из колоды?</h2><p>Несохранённые изменения пропадут.</p>'+button('fromdeck','Выйти без сохранения')+button('close','Остаться','gold'))
 else leaveLibrary()
}

function aim(b,i){
 if(!sel)return false
 if(sel.kind==='hand')return !cards[b.hand[sel.i]].h&&['fire','ice','chain'].includes(cards[b.hand[sel.i]].trait)&&canPlay(b,sel.i,i)
 if(sel.kind==='ally')return targets(b.team,sel.i,b.enemy).includes(i)
 return sel.kind==='skill'&&(b.gear!==3||i!==-1)
}
function slot(b,i,foe){
 const u=(foe?b.enemy:b.team)[i],warn=intent(b)
 let cl='slot '+(foe?'foe':'friend')+(u?' occupied':' hollow')+(i<4?' front':' rear')
 if(!foe&&b.goal===-1&&trailLane(b)===i%4&&(![1,3].includes(missions[b.m].r)||b.turn>=3))cl+=' escort'
 if(!foe&&jobLane(b,i))cl+=' escort'
 if(!foe&&b.zone?.lane===i%4)cl+=' tideZone zone'+b.zone.id
 if(!foe&&warn.heavy&&warn.n&&i%4===warn.lane)cl+=' danger'
 if(foe&&u&&aim(b,i)||!foe&&!u&&sel?.kind==='hand'&&cards[b.hand[sel.i]].h&&canPlay(b,sel.i,i))cl+=' target'
 if(!foe&&u&&targets(b.team,i,b.enemy).length)cl+=' ready'
 if(!foe&&sel?.kind==='ally'&&sel.i===i)cl+=' chosen'
 if(!foe&&b.chain&&i===6)return button('ally:6',objectArt(12)+'<b>Цепь '+b.chain+'</b>',cl+' anchor')
 if(!foe&&!u&&sel?.kind==='ally'&&movable(b,sel.i,i))cl+=' target moveHere'
 if(!foe&&b.blocks[i])return button('ally:'+i,art(b.m===19?1199:49)+'<b>'+(b.goal===-1&&missions[b.m].r===9&&b.blocks[i]>100?'Янтарь':(b.m===19?'Вода':'Корни')+'<br>'+b.blocks[i])+'</b>',cl+' rooted')
 if(foe&&u?.spines)cl+=' spiny'
 if(!foe&&u&&b.plan?.mark===u.key)cl+=' spellMark'
 if(u?.ice)cl+=' frozen'
 if(u){
  cl+=' school'+cards[u.id].family
  if(u.h<u.max)cl+=' wounded'
  if(u.h*2<=u.max)cl+=' cracked'
  if(grade(cards[u.id])===3)cl+=' titan'
  if(u.poison)cl+=' tainted'
 }
 const tag=u?(u.huntBoost?'×2':b.fates?.some(p=>p.includes(u.key))?'∞':u.amber?'◈':u.ice?'❄':u.sleep?'⌛'+u.sleep:u.poison?'☠'+u.poison:u.mark?'◎':!foe&&aid(b,i)?'+2':({guard:'◆',bow:'➹',grow:'↑'})[cards[u.id].trait]||''):''
 return button((foe?'enemy:':'ally:')+i,u?art(u.id)+stats(u.a,u.h)+'<small>'+tag+'</small>'+(foe?previewHit(b,i):''):cl.includes('moveHere')?'<i class="placeMark">↔</i>':cl.includes('target')?'<i class="placeMark">✧</i>':cl.includes('danger')?'<i class="warning">!</i>':'',cl)
}
function hint(b){
 if(!sel&&b.schoolTest!=null)return examHint(b)
 if(!sel&&b.shelter)return callHint(b)
 if(!sel&&b.fatigue)return 'Истощение · утром потеряешь '+(b.fatigue+1)+' ♥. Заверши бой скорее.'
 if(!sel&&b.storyId!=null)return talesWild[b.storyId][2]
 if(!sel&&canTame(b))return 'Зверь ослаб. Оставь его в живых и приручи.'
 if(!sel&&b.chapter&&b.chain)return chapterRule(b)+' Нажми на цепь.'
 if(!sel&&b.chapter===2)return 'Ход '+b.turn+'/12 · одолей вожака до извержения.'
 if(!sel&&b.chapter===1)return 'Защита кита · ход '+b.turn+'/8.'
 if(!sel&&b.chapter===3)return 'Освобождено теней · '+Math.min(7,b.kills)+'/7.'
 if(!sel&&b.chill>=0)return 'Лёд · '+cards[b.hand[b.chill]].name
 if(!sel&&b.contract===2&&b.boss<=5)return 'Вожак ранен!'
 if(!sel&&b.contract===1)return 'Продержись до начала 11-го хода.'
 if(!sel&&b.side===2&&b.turn===1)return outlaws[missions[b.m].r][2]
 if(!sel&&b.saga&&missions[b.m].k===legend&&b.turn%3===0)return (canDeflect(b)?'✓ ':'Сорви шквал · ')+counterWays[missions[b.m].r][0]+'.'
 if(!sel&&b.job)return watchHint(b)
 if(!sel&&b.longWatch&&b.turn>1)return trailStatus(b)+' · '+missionText(missions[b.m])
 if(!sel&&b.turn===1&&b.saltTitle)return b.saltRule
 if(!sel&&b.zone)return zoneHint(b)
 if(!sel&&b.saga&&b.goal===-1)return (b.extra==='trial'?b.turn+'/10 · ':'')+trailPrompt(b)
 if(!sel&&b.saga&&!b.extra&&b.m===questId(0,0)&&b.turn===1&&!b.played){
  const first=b.hand.find(id=>cards[id].h&&price(b,id)<=b.mana)
  if(first!=null)return cards[first].name+' · выбери свободную линию, чтобы добраться до вожака.'
 }
 if(!sel&&b.turn===1&&b.saga)return battleGoal(b)
 if(!sel&&b.turn===1&&missions[b.m].rule)return missions[b.m].rule
 if(!sel)return b.turn===1&&b.hand.length===4&&b.mana===1?'Выбери карту. Удерживай, чтобы рассмотреть.':b.log
 if(sel.kind==='skill')return b.gear===3?'Выбери существо для '+shotDamage(b)+' урона.':'Точный выстрел · выбери противника для 2 урона.'
 if(sel.kind==='ally')return 'После удара · красное — враг, зелёное — ты. ✕ — гибель.'
 const c=cards[b.hand[sel.i]]
 if(sel.i===b.chill)return 'Карта во льду до следующего хода.'
 if(bloodCost(b,c.id))return b.hp<=2?'Для чар нужно больше 2 ♥.':'Цена · '+price(b,c.id)+' энергии и 2 ♥. '+c.desc
 if(price(b,c.id)>b.mana)return c.name+' · нужно '+price(b,c.id)+' энергии. '+c.desc
 if(c.trait==='call'&&!allies(b).length)return 'Зов стаи · сначала призови хотя бы одного бойца.'
 if(['chain','ice'].includes(c.trait)&&!b.enemy.some(Boolean))return c.name+' · на поле нет целей.'
 return c.name+' · '+c.desc+' '+(formOf(c.id,b.forms)?.[1]||'')
}
function board(b=data.fight,enemyMoving=false,firstDraw=null){
 const m=missions[b.m],start=screen!=='battle'
 if(b.result){if(b.saga&&m.k===legend&&b.result==='win'&&!b.fell&&!start)legendFall(b);else finish();return}
 if(start){modal.close();screen='battle';sel=firstDraw?{kind:'hand',i:0}:null}
 const theme=backdrop(b)
 app.className='battle mat '+theme+feltClass(b)+(world().back?' reverse'+(world().back-1):'')+(theme==='hrim'?' snow':' forest')+(b.phase===3?' fury lastStand':b.phase===2?' fury':'')+(locked?' resolving':'')
 const row=(indices,foe)=>'<div class="row">'+indices.map(i=>slot(b,i,foe)).join('')+'</div>'
 const c=sel?.kind==='hand'?cards[b.hand[sel.i]]:null,cast=c&&!c.h&&!['fire','ice','chain'].includes(c.trait)
 const canRite=c&&!c.h&&b.hp>bloodCost(b,c.id)&&b.ritualTurn!==b.turn&&price(b,c.id)<=b.mana
 const boss=button('enemy:-1','<div class="cameo">'+(b.lesson?cookPortrait():art(b.saltArt??(b.zone?637+m.r:m.id)))+'<i class="breath"></i>'+crest(!cold(b.m)?'oak':'silver')+'</div><div class="enemyName"><div class="ribbon">'+(b.lesson?'Бруно':b.saga?battleTitle(b):titleOf(m.id))+'</div>'+
 meter(b.boss,m.hp+(b.bonusHp||0))+'<small>'+(b.phase===3?'III · ':b.phase===2?'II · ':'')+intent(b).label+'</small></div>'+previewHit(b,-1),'boss '+(aim(b,-1)?'target':''))
 const visible=handWindow(b,start)
 const hand=visible.map((id,j)=>{
  const i=j+handFirst,d=j-(visible.length-1)/2
  return handFace(id,'hand:'+i,(sel?.kind==='hand'&&i===sel.i?'lift ': '')+(b.chill===i?'chilled':price(b,id)>b.mana?'tired':'')).replace('class="cost">'+cards[id].cost,'class="cost">'+price(b,id)).replace('<button','<button style="--angle:'+d*(b.hand.length>4?1.85:3.1)+'deg;--arc:'+d*d*(b.hand.length>4?.6:1.25)+'px"')
 }).join('')
 const pileCards=button('spread','<b>'+b.deck.length+'</b>','stock').replace('<button','<button aria-label="Рука, колода и сброс"')
 const hero='<div class="hero">'+art(cabinLog().face??1101)+crest('captain')+icon(0,b.hp)+meter(b.hp,30)+'</div>'
 const mana=icon(1,b.mana)+meter(b.mana,Math.max(b.mana,Math.min(10,b.turn)),'energy')+'<div class="gauge">'+Array.from({length:Math.min(b.turn,10)},(_,i)=>'<i class="'+(i<b.mana?'lit':'')+'"></i>').join('')+'</div>'
 if(start)app.innerHTML=button('scenery',world().ship.includes(3)?'✿':'✦','edgeProp'+(world().ship.includes(3)?' honey':''))+'<div class="effects"></div><div class="arena"></div>'
 const effects=app.querySelector('.effects')
 if(effects.dataset.theme!==theme||effects.dataset.props!==lodge().sockets.join()){
  effects.dataset.theme=theme;effects.dataset.props=lodge().sockets.join();effects.innerHTML=trinkets()
 }
 app.querySelector('.arena').innerHTML='<div class="enemyBar">'+button('pause',icon(4),'round')+boss+(b.lesson?button('lessonSkip','Пропуск','lessonExit'):button('guide',icon(5),'round'))+'</div>'+
 (b.saga&&m.k===legend?'<div class="battleVista" aria-hidden="true">'+panorama(m.r,true)+'</div>':'')+
 '<div class="field">'+row([4,5,6,7],true)+row([0,1,2,3],true)+'<div class="divider"><i></i>'+button(canRite?'rites':'tactics',canRite?'Ритуал':b.trap?(b.trap==='net'?'Сеть':'Шипы'):b.stance?'Строй':'Приёмы','tact')+'<i></i></div>'+row([0,1,2,3],false)+row([4,5,6,7],false)+'</div>'+
 '<div class="player">'+hero+'<div class="supply">'+mana+'</div>'+button('skill',icon(2)+'<span>'+(reloading(b)?'Перезарядка':'Выстрел · '+shotCost(b))+'</span>','skill '+(sel?.kind==='skill'?'target':''),(reloading(b)||b.mana<shotCost(b)||b.gear===3&&!foes(b).length)||b.skill)+button('end',icon(3)+'<span>Конец хода</span><small>'+pendingActions(b)+'</small>','end')+'</div>'+
 '<div class="hint"><span>'+(enemyMoving?'Ход противника':hint(b))+'</span>'+(cast?button('cast','Сыграть','gold',!canPlay(b,sel.i)):sel?button('cancel','×'):enemyMoving?'':battleTools(b))+'</div>'+
 '<div class="piles">'+pileCards+'</div><section class="hand'+(b.hand.length>5?' paging':'')+'" style="--n:'+visible.length+'">'+hand+(b.hand.length>5?button('nextHand',handFirst?'‹<small>1–5</small>':'›<small>6'+(b.hand.length>6?'–'+b.hand.length:'')+'</small>','handPage'):'')+'</section>'
 app.classList.toggle('choosingCard',!!c&&!b.lesson)
 if(c&&!b.lesson){
  const copy=app.querySelector('.hint span')
  copy.insertAdjacentHTML('beforebegin','<div class="choiceArt" aria-hidden="true">'+art(c.id)+'</div>')
 }
 fitNames()
 presentWorld(b,m,start)
 patrolUI(b,enemyMoving)
 windBoard(b,enemyMoving)
 if(b.lesson)coach(b,enemyMoving)
 else if(!sel&&!enemyMoving){
  const line=app.querySelector('.hint span')
  if(['Победи вожака.','Победи вожака','Выбери карту. Удерживай, чтобы рассмотреть.'].includes(line.textContent))line.textContent=''
 }
 if(start){
  if(!app.querySelector('.lordEntrance'))deal(b.hand.length,firstDraw)
  if(colossus(b.m)&&b.turn===1&&!b.played)sfx(b.m===3?'bell':'boss')
 }
}
function openChest(){
 const b=data.fight
 if(!b?.result||b.opened)return
 b.opened=true;save();sfx('bell')
 const chest=find('unwrap')
 if(cards[b.gift]?.royal){sfx('bell');flourish(chest,'fire')}
 chest.innerHTML=icon(7)+'<span>Открыть сундук</span>';flourish(chest,'coins');burst(chest,'coins',24)
 timed(chest,[pose(0,'none'),pose(.26,travel(0,3,.9,-6)),pose(.6,travel(0,-6,1.15,3)),pose(1,'none')],400)
 setTimeout(()=>{if(data.fight===b&&screen==='result'){finish();tone(392,523,659,784)}},reduced()?0:460)
}
function prizeTable(b){
 const m=missions[b.m],c=cards[b.gift]
 const fitted=countIn(data.deck,b.gift)
 const swap=fitted<limit(b.gift)?button('giftSwap:'+b.gift,fitted?'Добавить вторую копию':'Взять в колоду','prizeSwap'):''
 const chest=[5,11].includes(m.k)&&world().rewards.length?button('prizes','Карта из сундука ›','prizeSwap'):''
 const news=(b.news||[]).length?button('battleNews','Итоги боя','prizeNews'):''
 const prize=b.prize?'<span class="findCoins">'+icon(8)+' +'+b.prize+'</span>':''
 const onward=button(b.extra?'extraNext':'sagaNext',b.extra?'К маршруту':'Дальше'+sigil('arrow'),'sunButton')
 show('result','<section class="prizeStage">'+fireflies(24)+
  '<div class="laurelHeading"><small>'+m.zone+'</small><h1>'+(b.tamed?'Зверь приручён':'Победа')+'</h1>'+prize+'</div>'+
  '<section class="loot">'+card(b.gift,'view:'+b.gift)+'</section>'+
  '<div class="prizeWords"><small>'+(fitted?'В колоде · '+fitted:schools[c.family]+' · '+rarityName(c))+'</small><p>'+c.desc+'</p>'+chest+swap+'</div>'+ 
  '<footer>'+button('dock','В каюту','prizeHome')+onward+'</footer>'+news+'</section>')
 app.classList.add('plunder')
 celebrateLoot(b)
}
function finish(){
 if(data.fight?.lesson)return lessonWon()
 const b=data.fight,win=b.result==='win',m=missions[b.m]
 if(!b.paid){
  award(b)
  if(b.saga)wildAward(b)
  b.paid=true;data.coins+=b.prize;save()
  tone(...(win?[330,494,660,830]:[294,220,147]))
 }
 if(winningScene(b))return storyLeaf(b)
 if(win&&!b.practice&&!b.opened){
  show('result','<article>'+(b.voyage&&b.m===1?vignette(7):[1,3].includes(b.m)?art(b.m===1?1103:1104):art(b.saltArt??m.id))+'<div><small>'+m.zone+' · Победа</small><h2>'+battleTitle(b)+'</h2><p>'+(b.voyage&&b.m===1?'Вместе с нитью лопается скорлупа. Из яйца вырываются похищенные тени и бегут к пяти лунам. «А я-то грел его три недели!», — вздыхает Бруно. В бестиарии открылись разломы.':b.extra?extraStory(b,m):b.saga?afterword(m):m.end)+'</p>'+(b.saga?roadNote(b):'')+(b.auto?'<small class="autoNote">Команда справилась сама · ход '+b.turn+'</small>':'')+button('unwrap',icon(6)+'<span>Открыть сундук</span>','unwrap')+'</div></article>')
  app.classList.add('ending')
  if(b.saga)sceneAfter(m)
  return
 }
 if(win&&b.saga&&b.first&&cards[b.gift]&&!b.practice&&!b.discoveries?.length)return prizeTable(b)
 const bonus=b.m===0?[20]:b.m===2?[19]:b.m===1?[21]:[]
 const loot=b.saga&&!b.first?[]:b.gift?[b.gift]:b.first&&b.m<4?[m.id,...bonus]:m.id<97?[m.id]:[]
 const showNews=win&&!b.practice&&!loot.length&&!b.discoveries?.length&&!b.learned?.length
 show('result','<article><small>'+m.zone+' · Ход '+b.turn+'</small><h1>'+(win?(b.tamed?'Зверь приручён!':b.captured?'Пойман!':'Победа!'):'Отступление')+'</h1>'+(b.practice?'<p>Пробная арена · без наград</p>':win?(showNews?victoryNote(b):''):'<p>'+(b.schoolTest!=null?examHint(b):b.saga?chapterRule(b)+' '+(b.storyId!=null?tides[m.r]:m.danger):b.chapter?chapterRule(b):m.rule||'Поставь стража впереди, а стрелка за его спиной.')+'</p>')+
 (!win&&b.schoolTest!=null?button('exam:'+b.schoolTest,'Попробовать ещё раз','gold'):!win&&b.saga?lossAdvice(b):'')+(win&&!b.practice&&b.prize?'<strong class="purse">'+sigil('chest')+'+'+b.prize+' монет</strong>':'')+
 '<section class="loot">'+(b.learned?.length&&!b.saga?b.learned.slice(0,2):loot).map(id=>card(id,'view:'+id)).join('')+'</section>'+(win&&b.gift?reveal(b.gift):'')+(b.discoveries||[]).map(id=>tile('view:'+id,id,cards[id].name,'Тайная карта · добавлена в коллекцию')+reveal(id)).join('')+'<div>'+
 (win&&!b.practice&&(!b.saga||[5,11].includes(m.k))&&world().rewards.length?button('prizes','Карта из сундука ›'):'')+button('dock','В каюту')+button(b.extra?'extraNext':b.saga?'sagaNext':win?(b.chapter?'beyond':b.voyage&&world().run?'onward':'continue'):'retry',b.schoolTest!=null?'В альбом':b.extra?'К маршруту':b.saga?(win?'Дальше':'К подготовке'):win?(b.chapter||b.voyage&&world().run?'Дальше':'К карте'):'Ещё раз','gold')+'</div>'+(win&&!b.practice&&!showNews&&b.news?.length?button('battleNews','Итоги боя · '+b.news.length):'')+'</article>')
 if(win&&!b.practice)celebrateLoot(b)
}
function pause(){
 pop('<small>Ход '+data.fight.turn+' · В колоде '+data.fight.deck.length+'</small><h2>Привал</h2><p>Ход сохранён</p>'+button('close','Продолжить','gold')+(data.fight.wind?levelButton():'')+soundChoices()+(data.fight.lesson?button('lessonSkip','Пропустить обучение'):button('quit','Прервать бой')),'controls tuning atPause')
}
function changes(b,old){
 if(b.result)return
 // Pass 9: in a legend fight every blow to the hunter shakes the table and flashes the omen colour.
 if(app.classList.contains('lordBattle')&&b.hp<old.hp&&!reduced()){app.classList.remove('legendHit');void app.offsetWidth;app.classList.add('legendHit');setTimeout(()=>app.classList.remove('legendHit'),520)}
 for(const [selector,was,value,max] of [['.boss .health',old.boss,b.boss,missions[b.m].hp+(b.bonusHp||0)],['.hero .health',old.hp,b.hp,30],['.energy',old.mana,b.mana,Math.min(10,b.turn)]]){
  if(was===value)continue
  const fill=app.querySelector(selector+' i')
  if(fill)motion(fill,[{clipPath:'inset(0 '+(89-78*Math.min(1,was/max))+'% 0 0)'},{}],380)
 }
 function floatAt(target,value){
  if(!value||!target)return
  const rect=target.getBoundingClientRect(),el=document.createElement('span')
  el.className='float '+(value>0?'plus':'')+(Math.abs(value)>=4?' heavy':'')
  el.textContent=(value>0?'+':'')+value
  el.style.left=rect.left+rect.width/2+'px'
  el.style.top=rect.top+rect.height*.5+'px'
  document.body.append(el)
  setTimeout(()=>el.remove(),920)
 }
 floatAt(app.querySelector('.cameo'),b.boss-old.boss)
 floatAt(app.querySelector('.hero'),b.hp-old.hp)
 for(const side of ['team','enemy']){
  const prefix=side==='team'?'ally:':'enemy:'
  let added=0
  b[side].forEach((v,i)=>{
   const target=find(prefix+i),before=old[side][i]
   if(before&&!b[side].some(unit=>unit?.key===before.key))floatAt(target,-before.h)
   if(!v||!target)return
   const j=old[side].findIndex(x=>x?.key===v.key)
   if(j===-1){
    arrive(target,Math.min(4,added++)*39)
    return
   }
   if(i!==j)slideUnit(target,center(find(prefix+j)))
   const u=old[side][j]
   floatAt(target,v.h-u.h)
   if(v.h>u.h||v.a>u.a){
    flourish(target,'heal')
    motion(target.querySelector(v.a>u.a?'.attack':'.life'),[{scale:1.55},{}],260)
   }
   if(!u.ice&&v.ice)flourish(target,'ice')
  })
 }
}
function turnAction(a,i){
 const b=data.fight
 if(!b||b.result)return
 const prev=handPositions()
 if(a==='hand'&&b.chill===i)return say('Потрать 1 энергию, чтобы отогреть карту.')
 if(a==='hand')sel=sel?.kind===a&&sel.i===i?null:{kind:a,i}
 if(a==='cancel')sel=null
 if(a==='skill')sel=sel?.kind==='skill'?null:{kind:'skill'}
 if(a==='ally'){
  if(b.chain&&i===6)return chainInfo(b)
  if(sel?.kind==='ally'&&movable(b,sel.i,i)){
   atom(b,()=>shiftUnit(b,sel.i,i))
   return
  }
  if(b.blocks[i]>100)return say('Янтарь · сыграй чары трижды.')
  if(b.blocks[i])return say('Клетка закрыта. Осталось ходов · '+b.blocks[i])
  if(!b.team[i]){
   if(sel?.kind==='hand'&&cards[b.hand[sel.i]].h)return perform(b,a,i)
   say('Выбери бойца в руке.')
  }else if(targets(b.team,i,b.enemy).length||b.team.some((u,j)=>movable(b,i,j)))sel=sel?.kind===a&&sel.i===i?null:{kind:a,i}
  else return inspectUnit(b,'team',i)
 }
 if(a==='enemy'){
  if(aim(b,i))return perform(b,a,i)
  if(sel)say('Выбери подсвеченную цель.')
  else if(i===-1)pop(battleInfo(b)+button('close','Закрыть'))
  else if(b.enemy[i])inspectUnit(b,'enemy',i)
  return
 }
 if(a==='cast'&&sel?.kind==='hand')return perform(b,a,i)
 if(a==='end')return enemyTurn(b)
 board();fan(prev)
}
function begin(i){launch(i)}
function act(command){
 if(locked)return
 const [a,k]=command.replace(/^hot-/,'').split(':'),i=Number(k)
 if(screen==='frontispiece'){
  if(soundReady()&&data.music!==false)[146.83,220,293.66,440,493.88,587.33].forEach((f,j)=>note(f,.093,1.9,j*.118,'sine',1,.065))
 }else sfx('button')
 if(a==='world'||a==='worldAgain'){worldIntro(i,a==='worldAgain');return}
 if(reelAction(a)||watchAction(a,i)||inkAction(a,i)||lessonAction(command)||logAction(a,i)||windAction(a,i)||saltAction(a,i)||wildAction(a,i)||hearthAction(a,i)||trailAction(a,i)||roomAction(a,i)||bookAction(a,i)||extraAction(a,i)||sagaAction(a,i)||lodgeAction(a,i)||campaignAction(a,i))return
 switch(a){
  case 'scenery':{
   if(data.fight.saga&&!world().ship.includes(3)){worldTouch(data.fight);break}
   const ice=world().table?world().table===2:cold(data.fight.m)
   if(world().ship.includes(3)){swarm();burst(find('scenery'),'coins',29);say('На мёд слетелись золотые пчёлы.')}
   sfx(ice?'bell':'heal')
   burst(find('scenery'),ice?'ice':'leaf',26)
   find('scenery').classList.toggle('glowing')
   break
  }
  case 'battleNews':{
   const b=data.fight
   pop('<small>Ходов · '+b.turn+'</small><h2>'+battleTitle(b)+'</h2>'+b.news.map(n=>'<p>'+n+'</p>').join('')+button('close','К награде','gold'))
   break
  }
  case 'unwrap':openChest();break
  case 'chest':chest();break
  case 'cover':titlePage(true);break
  case 'settings':settings();break
  case 'speed':data.still=!data.still;save();document.body.classList.toggle('still',data.still);screen==='battle'?pause():settings();break
  case 'stock':case 'discard':pile(a);break
  case 'close':modal.close();break
  case 'sound':data.sound=!data.sound;save();data.sound?tone(392,523):quiet();if(screen==='battle')pause();else settings();break
  case 'firstDraw':case 'takeSprout':
   if(screen==='intro'&&firstLesson()&&find('firstDraw')){
    const picked=center(find('firstDraw'))
    delete data.openingPage
    startLesson(picked)
   }
   break
  case 'knockEgg':knockEgg();break
  case 'intro':data.seenDawn=true;data.openingPage=i;save();intro(i);break
  case 'readIntro':intro(i,true);break
  case 'embark':delete data.openingPage;data.intro=2;save();if(firstLesson())startLesson();else home();break
  case 'replay':case 'chapterReplay':replayScene(i,a==='chapterReplay');break
  case 'chapterStory':storyMenu(i,true);break
  case 'storyMenu':storyMenu(Number.isInteger(i)?i:chronicle().at);break
  case 'replay':intro(0,true);break
  case 'home':home();break
  case 'map':chart();break
  case 'guide':guide();break
  case 'journal':journal();break
  case 'coffee':modal.close();coffee();break
  case 'buy':if(data.coins>=30&&!data.coffee){data.coins-=30;data.coffee=true;save();if(screen!=='watch')home();coffee()}break
  case 'mission':mission(i);break
  case 'start':begin(i);break
  case 'pause':pause();break
  case 'retry':revisit(data.fight);break
  case 'quit':pop('<h2>Покинуть поле?</h2><p>Текущая партия завершится без награды.</p>'+button('close','Остаться')+button('dock','Отступить','gold'));break
  case 'dock':case 'continue':data.fight=null;save();a==='dock'?home():chart();break
  case 'fromdeck':leaveLibrary();break
  case 'deck':returnToRoute=!!find('retreat');filter=-3;draft=[...data.deck];app.scrollTop=0;library();break
  case 'exitdeck':exitDeck();break
  case 'view':detail(i);break
  case 'minus':if(count(i))draft.splice(draft.indexOf(i),1);library();say('Убрано · '+cards[i].name+' · '+draft.length+'/30');break
  case 'plus':if(draft.length<30&&count(i)<limit(i)){draft.push(i);library();say('Добавлено · '+cards[i].name+' · '+draft.length+'/30')}break
  case 'reset':draft=startDeck();library();break
  case 'save':if(draft.length===30){data.deck=[...draft];save();leaveLibrary();say('Колода сохранена.')}break
  default:turnAction(a,i)
 }
}
document.addEventListener('input',e=>{
 if(e.target.id!=='bagFind')return
 for(const tile of modal.querySelectorAll('.trailCard'))tile.hidden=!cleanText(tile.textContent).includes(cleanText(e.target.value.trim()))
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do],[data-turn]')
 if(target)act(target.dataset.do||target.dataset.turn)
})
function huntBack(){
 if(locked)return true
 if(modal.open)closePanel()
 else if(screen==='frontispiece'&&data.intro===2)home()
 else if(screen==='home'&&app.classList.contains('aboard'))act('table')
 else if(screen==='intro'){
  const prev=app.querySelector('.cutBack')
  if(prev)act(prev.dataset.do)
  else if(data.intro===2)home()
  else titlePage()
 }
 else if(screen==='lastGate')act('atlas')
 else if(screen==='epilogue')act('finals')
 else if(screen==='replay')act(app.querySelector('.cutBack,.skipCut').dataset.do)
 else if(screen==='reel')act(reelAt?.n?'reelBack':'reelDone')
 else if(screen==='battle'){if(sel){sel=null;board()}else pause()}
 else if(screen==='library')exitDeck()
 else if(screen==='map'||screen==='album'||screen==='watch')home()
 else if(screen==='saga')act(app.querySelector('header button').dataset.do)
 else if(screen==='travel')act(app.querySelector('header button')?.dataset.do||'home')
 else if(screen==='result'&&winningScene(data.fight)&&data.fight.leaf)act('leafBack')
 else if(screen==='result'&&winningScene(data.fight)&&!missions[data.fight.m].k&&port(missions[data.fight.m].r).reply==null)say('Выбери ответ или нажми «Пропустить выбор».')
 else if(screen==='result'&&data.fight.lesson)act('lessonHome')
 else if(screen==='result')act(data.fight.result==='win'&&!data.fight.opened?'unwrap':'dock')
 else return false
 return true
}
function huntPause(){quiet();save();if(screen==='battle'&&!modal.open&&!locked)pause()}
function huntResume(){soundReady()}
modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();huntBack()}})
document.body.classList.toggle('still',!!data.still)
if(data.fight)board()
else if(!data.intro&&data.openingPage==null)titlePage()
else if(data.intro<2)intro(data.openingPage??data.intro)
else if(firstLesson())startLesson()
else if(!data.seenDawn)titlePage()
else home()
