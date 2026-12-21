'use strict'
// A ship profile belongs to the existing save. All shop purchases use earned coins.
const boardNames=['По миру','Верден','Хрим','Архипелаг','Кальдера','Духи']
const boardKeys=['','verden','hrim','sea','lava','spirit']
const prices=[30,0,0,12,16,30,18,22,0,30,55,25]
const items=['Кофе','Свеча','Компас','Кости','Эликсир','Шкатулка','Раковина','Янтарная моль','Лисёнок','Сова','Дракончик','Кот','Печать','Набор','Праотец','Альбом']
const variants=[1,27,32,37,42,47,52,57,62,67,72,77,82,87,92,14]
function lodge(){
 const w=world()
 return w.lodge??={owned:[1,2,8],sockets:[1,2],pet:8,time:0,opened:[],progress:{},skins:[],off:[],chapter:0,stage:0,boon:0,packs:1}
}
function backdrop(b){
 return boardKeys[world().table]||boardKeys[b.saga?[3,1,4,3,1,4,1,5,5,4,2,3][missions[b.m].r]:b.chapter?[0,3,4,5,5][b.chapter]:cold(b.m)?2:[13,18,19].includes(b.m)?3:[10,11,14,20].includes(b.m)?4:[9,15,17,21].includes(b.m)?5:1]
}
function objectArt(i){
 return '<i class="piece p'+i+'" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'
}
function objectButton(i,extra=''){
 return button('touch:'+i,objectArt(i),extra+' curio').replace('<button','<button aria-label="'+items[i]+'"')
}
function trinkets(){
 return lodge().sockets.map((i,n)=>i<0?'':objectButton(i,'prop side'+n)).join('')
}
function night(){
 const t=lodge().time
 if(t===4){const hour=new Date().getHours();return hour<6||hour>=19?' dusk':''}
 return (t===3?world().day%3:t)===2?' dusk':(t===3?world().day%3:t)===1?' rainy':''
}
function touchItem(i){
 const el=find('touch:'+i)
 if(!el)return
 el.classList.toggle('awaken')
 const lines=['Кофе с кардамоном','Огонёк колышется','Курс на север','Выпало '+(1+Math.floor(Math.random()*6))+' и '+(1+Math.floor(Math.random()*6)),'На дне заплясали искры','Песня старого порта','Слышишь прибой?','Моль греет крылья','Лисёнок свернулся клубком','Сова просит сухарик','Дракончик чихнул искрами','Кот замурлыкал']
 if(i===5)tone(392,493,587,784,659,587,493,440,392)
 else if(i===6&&soundReady())hiss(650,1.8,.15)
 else sfx(i===0?'cup':i===2?'bell':'heal')
 if(i===7&&find('scenery'))swarm()
 burst(el,i===1||i===10?'fire':i===3?'coins':'leaf',10)
 motion(el,[{scale:1},{scale:1.28,rotate:i===2?'340deg':'-9deg'},{scale:1,rotate:i===2?'360deg':'0deg'}],570)
 say(lines[i])
}
let mount=0
function workshop(){
 if(screen==='home'){app.classList.remove('rainy','dusk');app.classList.add(...night().split(' ').filter(Boolean));const props=app.querySelector('.cabinProps');if(props)props.innerHTML=trinkets();const pet=app.querySelector('.pet');if(pet)pet.outerHTML=objectButton(lodge().pet,'pet nest')}
 if(screen==='battle'){sel=null;board()}
 const l=lodge(),w=world()
 const pick=(key,choices,cur)=>'<div class="dial">'+
  button(key+':'+((cur+choices.length-1)%choices.length),'‹').replace('<button','<button aria-label="Предыдущий вариант"')+
  '<span>'+choices[cur]+'</span>'+button(key+':'+((cur+1)%choices.length),'›').replace('<button','<button aria-label="Следующий вариант"')+'</div>'
 const available=[...l.owned,...(data.coffee?[0]:[])]
 const costs=prices
 pop('<small>На борту · '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>Мой стол</h2>'+pick('boardtype',boardNames,w.table||0)+
 '<div class="sample mat '+boardKeys[w.table||1]+'">'+l.sockets.map((id,i)=>button('mount:'+i,id<0?'+':objectArt(id),'rack '+(mount===i?'active':''))).join('')+'</div>'+
 '<div class="mountLabel">'+(mount?'Справа':'Слева')+button('put:-1','Убрать','removeProp',l.sockets[mount]===-1)+'</div>'+
 '<details><summary>Свет и рубашки карт</summary>'+pick('daylight',['День','Дождь','Сумерки','По дням','По часам'],l.time)+button('backs','Рубашки')+'</details>'+
 '<p>Коснись места на столе, затем выбери предмет. Цена в монетах указана под ним.</p>'+
 '<div class="wares">'+items.slice(0,12).map((name,i)=>{
  const own=available.includes(i)
  return button('put:'+i,objectArt(i)+name+'<br>'+(own?i>=8?(l.pet===i?'Со мной':'Позвать'):l.sockets.includes(i)?'На столе':'Поставить':costs[i]+' <i class="coin" role="img" aria-label="монет"></i>'),'',!own&&data.coins<costs[i])
 }).join('')+'</div>'+button('doneRoom','Готово','gold'),'bench')
}
function installItem(i){
 const l=lodge(),cost=prices[i]
 if(i>=0&&!l.owned.includes(i)&&!(i===0&&data.coffee)){
  if(data.coins<cost)return
  data.coins-=cost
  if(i===0)data.coffee=true
  else l.owned.push(i)
  sfx('bell')
 }
 if(i>=8)l.pet=i
 else{
  const prev=l.sockets.indexOf(i)
  if(i>=0&&prev>=0)l.sockets[prev]=l.sockets[mount]
  l.sockets[mount]=i
 }
 save();workshop()
}
const tales=[
 'Волчья тропа тянется от печной трубы Бруно до самой кромки мира. Иногда по ней приходят гости.',
 'Северяне носят в карманах по кусочку льда. Пока он цел, дом помнит дорогу к хозяину.',
 'Подземный лес растёт шляпками вниз. Если приложить ухо к корням, можно услышать дождь завтрашнего дня.',
 'Первую каплю здешнего мёда всегда оставляют ветру. Иначе он забудет, куда нести пыльцу.',
 'У каждого следа есть тень. Опытный ловчий сперва смотрит, куда она спешит.',
 'В чащах Вердена деревья ходят во сне. Утром садовники разводят их по местам.',
 'На кургане писем последнее слово всегда оставляют тому, кто уже ушёл.',
 'Механики дали часам выходной. С тех пор по воскресеньям опаздывают только птицы.',
 'Когда жар-птица меняет перо, на перевале зажигают ещё один маяк.',
 'В портовой аптеке вместо сдачи дают крохотный флакон с запахом родного города.',
 'Кузнец оставляет на изнанке щита зарубку за каждое спасённое имя.',
 'Золотые дублоны капитана тонут в пресной воде и плывут домой в солёной.',
 'Внутри скорлупы слышно сердце вулкана. Бруно узнал этот звук ещё до первого рейса.',
 'Духи уходят только после того, как путник расскажет о них за ужином.',
 'Труппа выступает сразу в двух городах. В одном зрители, в другом их отражения.'
]
function masteryQuest(id){
 const c=cards[id]
 if(!c.h)return ['Сыграй чары и произнеси ещё одно заклинание',b=>b.spells>=2]
 if(c.trait==='guard')return ['Разыграй карту и сохрани 15 ♥',b=>b.hp>=15]
 if(c.trait==='bow')return ['Разыграй карту и победи двух существ',b=>b.kills>=2]
 if(c.cost>=5)return ['Сыграй карту и победи вожака',b=>b.boss<=0]
 return ['Разыграй карту и ещё двух бойцов',b=>b.units>=3]
}
function mastered(id){return (lodge().progress[id]||0)>=3}
function skin(id){
 const l=lodge(),i=variants.indexOf(id)
 return i>=0&&l.skins.includes(id)&&!l.off.includes(id)?i:-1
}
function memory(id){
 const l=lodge(),v=variants.includes(id)
 return '<div class="memory"><p>'+tales[cards[id].family]+'</p><small>'+('В победных боях · '+masteryQuest(id)[0]+' · '+(l.progress[id]||0)+' / '+([3,7,12].find(n=>n>(l.progress[id]||0))||12))+'</small>'+
 (mastered(id)?'<p>✦ Резная оправа · 3<br>Серебряная насечка · 7<br>Янтарная печать · 12</p>':'')+
 (v?(l.skins.includes(id)?button('skin:'+id,skin(id)>=0?'Обычный рисунок':'Особый рисунок'):'<p>За мастерство откроется особая иллюстрация.</p>'):'')+'</div>'
}
let shelfSchool=0,allPrints=false
function album(){
 const l=lodge(),f=shelfSchool
 const ids=cards.filter(c=>c.family===f),owned=ids.filter(c=>limit(c.id))
 const list=allPrints?ids:owned
 const fresh=new Set(l.opened||[])
 const order=allPrints?list:[...list].sort((a,b)=>Number(fresh.has(b.id))-Number(fresh.has(a.id)))
 const entry=c=>'<div class="'+(limit(c.id)?'':'unknown')+'">'+card(c.id,'view:'+c.id)+'<small>'+(limit(c.id)?fresh.has(c.id)?'Последний набор':mastered(c.id)?'✦ '+l.progress[c.id]+'/12':'◆ '+(l.progress[c.id]||0)+'/3':'Ещё не найдена')+'</small></div>'
 panel('Альбом',schoolTabs('shelf',f)+
  '<div class="albumActions">'+button('albumTools','Школа и наборы ›','albumMore')+(l.packs?button('unseal','Открыть набор · '+l.packs,'gold'):'')+'</div>'+
  '<div class="printRange">'+button('ownedPrints','Собрано · '+owned.length,allPrints?'':'active')+button('allPrints','Все · '+ids.length,allPrints?'active':'')+'</div>'+
  (list.length?'<div class="folios">'+order.map(entry).join('')+'</div>':'<p>В этой школе ещё нет карт.</p>')+
  (allPrints?'':examLink(f)),'home')
 screen='album';app.classList.add('albumBook');centerTab()
}
function albumTools(){
 const l=lodge(),f=shelfSchool
 pop('<small>Открыто '+found()+'/'+cards.length+' · Мастерство '+cards.filter(c=>mastered(c.id)).length+'</small>'+
  '<h2>'+schools[f]+'</h2><p>'+tales[f]+'</p>'+examLink(f)+button('wishes','Список охоты')+
  '<p>Каждые три победы приносят набор. В нём до трёх новых карт с двумя копиями каждой. Каждый третий набор даст эпическую карту, пока такие остались.</p>'+
  '<small>Открыто наборов · '+(l.boxes||0)+'</small>'+button('getpack','Купить набор · 32 <i class="coin" role="img" aria-label="монет"></i>','gold',data.coins<32||cards.slice(22,97).every(c=>limit(c.id))))
}
function unseal(){
 const l=lodge()
 if(!l.packs)return
 const pool=shuffle(cards.slice(22,97).filter(c=>!limit(c.id)).map(c=>c.id))
 l.packs--
 l.boxes=(l.boxes||0)+1
 if(l.boxes%3===0)pool.sort((a,b)=>grade(cards[b])-grade(cards[a]))
 l.opened=pool.slice(0,3).sort((a,b)=>grade(cards[a])-grade(cards[b]))
 world().owned.push(...l.opened)
 if(!pool.length)data.coins+=32
 checkBadges();save();album()
 tone(330,440,554,660)
 if(!pool.length){pop('<h2>Базовый набор собран</h2><p>Вместо повторов ты получил 32 монеты.</p>'+button('close','В альбом','gold'));return}
 const showpiece=l.opened.at(-1),c=cards[showpiece]
 pop('<small>'+rarityName(c)+' · '+schools[c.family]+'</small><div class="proudCard">'+card(showpiece,'view:'+showpiece)+'</div><p>'+c.desc+'</p>'+
  '<div class="sidePrints">'+l.opened.slice(0,-1).map(id=>button('view:'+id,art(id)+'<span>'+cards[id].name+'<small>'+rarityName(cards[id])+'</small></span>','alsoFound')).join('')+'</div>'+
  button('close','В альбом','gold'),'packPrize')
}
const passage=[
 [13,'Город на спине кита','Бруно выуживает из супа крошечный якорь. «У нас пассажир». За бортом медленно всплывает город. Жители просят снять с кита портовую цепь.'],
 [19,'Колокол под водой','Кит несёт нас над затонувшим кораблём. Внизу звонит тот же колокол, что в ущелье Пастыря. Восьмой удар позовёт кита на помощь.'],
 [11,'Дом без дыма','Портовые печи погасли. На дне вулкана кто-то крадёт огонь. Выдержат ли паруса двенадцать кругов над раскалённым озером?'],
 [20,'Цена искры','Из расселины встаёт кузнец величиной с гору. От каждого удара по наковальне рождается железная птица. Последняя несёт огонь для города.'],
 [17,'Праздник огней','За перевалом плывут бумажные фонарики. В каждом заперто имя моряка. Освободи семь теней, чтобы увидеть дорогу к рассвету.'],
 [21,'Часы на ветвях','Змей держит в кольцах последний день лета. Бруно узнаёт себя в старом окне порта. «Я ведь тогда так и не попрощался».'],
 [18,'Последний перелёт','Семь огней складываются в крыло. Гроза мчится к первому порту. Сними цепь с птицы, пока не сорвало парус.']
]
function chapterRule(b){
 if(b.saga)return battleGoal(b)
 return ['','Сними цепь и переживи 8 ходов либо добей вожака.','Сними цепь и победи до конца 12-го хода.','Сними цепь и победи семь существ либо вожака.','Разбей цепь и победи Короля бурь.'][b.chapter]||''
}
function voyagePage(){
 const l=lodge(),i=l.stage,p=passage[i]
 panel('Особые рейсы','<div class="vignette islands" style="--x:'+(i%2*100)+'%;--y:'+Math.floor(i/2)*100/3+'%"></div>'+
 (p?'<small>Рейс '+(i+1)+' из 7 · '+boardNames[[3,3,4,4,5,5,5][i]]+'</small><h2>'+p[1]+'</h2><p>'+p[2]+'</p><strong>'+chapterRule({chapter:1+Math.floor(i/2)})+'</strong>'+
 '<p>Цепь на заднем ряду отнимает 1 ♥ в конце хода и защищает вожака от гибели. Коснись цепи, чтобы ударить бойцом или потратить энергию.</p>'+
 (world().victories?'<small>Выбери снаряжение на этот бой</small>'+tile('expedition:1',75,'Запасная обшивка','5 брони на старте')+tile('expedition:2',65,'Горящая стрела','3 огня на вожаке')+'<p>'+missions[p[0]].name+' · '+(i===3?'Цепь питает кузницу. Сломай её, чтобы остановить воскрешение.':missions[p[0]].rule)+'</p>':button('map','Сначала выиграй любой бой','gold')):
 '<h2>Первый свет</h2><p>Бруно ставит на стол две чашки. С пристани машет лапой старый медведь в белом фартуке. На этот раз мы успели. Корабль ещё долго стоит у причала.</p><small>За завершение рейса ты получил особый рисунок Бруно и два набора.</small><p>'+button('home','В каюту','gold')+'</p>'),'home')
}
function progressAfterWin(b){
 if(b.saga)huntSpoils(b)
 const l=lodge()
 if(world().victories%3===0){l.packs++;b.news.push('Набор в альбоме')}
 const learned=[]
 for(const k of Object.keys(b.playedCards||{})){
  const id=+k
  if(!limit(id)||(l.progress[id]||0)>=12||!masteryQuest(id)[1](b))continue
  l.progress[id]=(l.progress[id]||0)+1
  if([7,12].includes(l.progress[id]))b.news.push(cards[id].name+' · '+(l.progress[id]===7?'серебряная насечка':'янтарная печать'))
  if(l.progress[id]===3){
   learned.push(id)
   if(variants.includes(id)&&!l.skins.includes(id))l.skins.push(id)
  }
 }
 if(learned.length){
  if(b.saga&&learned.some(id=>growthStories.some(t=>t[0]===id)))b.news.push('Доступно взросление у очага')
  b.news.push('Мастерство · '+learned.map(id=>cards[id].name).join(', '))
  b.learned=learned
 }
 if(b.chapter&&l.stage===b.stage){
  l.stage++
  if(l.stage===7){
   if(!l.skins.includes(14))l.skins.push(14)
   l.packs+=2
  }
  b.news.push('Рейс '+l.stage+'/7 · +15 <i class="coin" role="img" aria-label="монет"></i>');b.prize+=15
 }
}
function atom(b,action){
 const old=clone(b)
 if(!action())return
 modal.close();sel=null;save();board()
 if(!b.result){changes(b,old);sfx('hit')}
}
function riteMenu(b){
 const k=sel.i,c=cards[b.hand[k]]
 pop('<h2>'+c.name+'</h2><p>Раз за ход можно потратить чары и их стоимость на ритуал. Исходный эффект и задание карты не срабатывают.</p>'+
 tile('rite:0',75,'Защита · '+price(b,c.id)+' ед.','Получить '+(1+c.cost)+' брони')+
 tile('rite:1',10,'Исцеление · '+price(b,c.id)+' ед.','Восстановить '+(2+c.cost)+' ♥')+button('close','Оставить исходный эффект'))
}
function tactics(b){
 pop('<h2>Приёмы охотника</h2><p>Вместо выстрела потрать 2 энергии на один приём. Ловушка срабатывает на первую атаку существа.</p>'+
 tile('trick:0',30,'Ледяная сеть','Отмени атаку и заморозь нападающего ещё на ход.',!!b.trap||b.skill||b.mana<2)+
 tile('trick:1',7,'Шипы','4 урона нападающему перед его ударом.',!!b.trap||b.skill||b.mana<2)+
 tile('trick:2',25,'Плечом к плечу','До конца хода +2 к атаке, если есть союзник слева или справа.',b.skill||b.mana<2||!allies(b).length)+
 '<p>Перестроение · выбери союзника и соседнюю свободную позицию. Один раз за ход '+(b.gear===0?'бесплатно':'за 1 энергию')+'.</p>'+
 (b.chain?button('shatter','Разбить цепь · '+b.chain):'')+button('spread','Разложить руку')+button('workshop','Мой стол'))
}
function chainInfo(b){
 pop('<h2>Цепь · '+b.chain+' ♥</h2><p>'+chapterRule(b)+' Пока цепь цела, теряешь 1 ♥ в ход. Разрушение даёт карту и наносит 4 урона вожаку.</p>'+
 button('bash:-1','Ударить за 2 энергии · −2','gold',b.mana<2)+
 b.team.map((u,i)=>u?.ready&&u.a&&!u.sleep?tile('bash:'+i,u.id,cards[u.id].name,'Потратить атаку · −'+(u.a+aid(b,i))):'').join(''))
}
function spread(b){
 pop('<h2>Карты в руке</h2>'+button('stock','Колода · '+b.deck.length)+button('discard','Сброс · '+(b.discard?.length||0))+'<div class="spread">'+b.hand.map((id,i)=>'<div>'+card(id,'pickhand:'+i)+(b.chill===i?'❄ ':'')+button('view:'+id,'Осмотр')+'</div>').join('')+'</div>')
}
function pendingActions(b){
 const strikes=b.team.filter((u,i)=>u&&targets(b.team,i,b.enemy).length).length
 const available=b.hand.some((id,k)=>[-1,0,1,2,3,4,5,6,7].some(j=>canPlay(b,k,j)))
 return strikes?'Атак · '+strikes:available?'Есть карты':!b.skill&&!reloading(b)&&b.mana>=shotCost(b)&&(b.gear!==3||foes(b).length)?'Есть выстрел':''
}
function previewHit(b,j){
 if(!aim(b,j))return ''
 const trial=clone(b),i=sel.i
 const ok=sel.kind==='ally'?fight(trial,i,j):sel.kind==='skill'?skill(trial,j):play(trial,i,j)
 if(!ok)return ''
 const alive=(arr,key)=>arr.find(x=>x?.key===key)?.h||0
 const hp=j===-1?Math.max(0,trial.boss):alive(trial.enemy,b.enemy[j].key)
 const own=sel.kind==='ally'?alive(trial.team,b.team[i].key):null
 return '<span class="exchange"><b>'+(hp||'✕')+'</b>'+(own===null?'':'<em>'+(own||'✕')+'</em>')+'</span>'
}
function inspectUnit(b,side,i){
 const u=b[side][i],c=cards[u.id]
 pop('<div class="full">'+card(u.id)+'</div><strong>'+schools[c.family]+' · '+u.a+' ⚔ · '+u.h+'/'+u.max+' ♥</strong><p>'+c.desc+'</p>'+(side==='team'?formNote(u.id):'')+'<p>'+
 [u.huntBoost?'Следующая атака ×2':'',u.amber?'При гибели вернётся в руку':'',b.fates?.some(p=>p.includes(u.key))?'Связанные судьбы':'',u.mark?'Метка · +2 входящего урона':'',u.poison?'Яд · '+u.poison:'',u.ice?'Заморожен':'',u.sleep?'Пробуждение через '+u.sleep:'',side==='team'&&aid(b,i)?'Строй · +2 к атаке':''].filter(Boolean).join(' · ')+'</p>'+button('close','Закрыть'))
}
function lodgeAction(a,i){
 const b=data.fight,l=lodge()
 switch(a){
  case 'workshop':mount=0;workshop();break
  case 'touch':touchItem(i);break
  case 'mount':mount=i;workshop();break
  case 'put':installItem(i);break
  case 'boardtype':world().table=i;save();workshop();break
  case 'daylight':l.time=i;save();workshop();break
  case 'doneRoom':modal.close();if(screen==='home')home();break
  case 'album':allPrints=false;album();break
  case 'allPrints':case 'ownedPrints':allPrints=a==='allPrints';album();break
  case 'albumTools':albumTools();break
  case 'shelf':shelfSchool=i;album();break
  case 'unseal':unseal();break
  case 'getpack':if(data.coins>=32){data.coins-=32;l.packs++;save();album();sfx('bell')}break
  case 'skin':if(l.skins.includes(i)){l.off=skin(i)>=0?[...l.off,i]:l.off.filter(j=>j!==i);save();if(screen==='album')album();else if(screen==='library')library();else if(screen==='result')finish();detail(i)}break
  case 'beyond':data.fight=null;save();voyagePage();break
  case 'expedition':if(passage[l.stage]&&world().victories){l.boon=i;launch(passage[l.stage][0],'chapter')}break
  case 'tactics':tactics(b);break
  case 'rites':riteMenu(b);break
  case 'rite':atom(b,()=>ritual(b,sel.i,i===1));burst(app.querySelector('.hero'),'heal');break
  case 'trick':atom(b,()=>tactic(b,['net','thorn','rally'][i]));break
  case 'shatter':chainInfo(b);break
  case 'bash':atom(b,()=>breakChain(b,i));break
  case 'spread':spread(b);break
  case 'pickhand':modal.close();sel=null;turnAction('hand',i);break
  default:return false
 }
 return true
}
