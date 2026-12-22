'use strict'
// A side story tied to the existing ports. Older saves can visit completed ports.
function saltLog(){
 return chronicle().salt??={wins:[],bought:[],marks:[],wishes:[]}
}
const fugitive=[
 [2,29,'Рысь без тени','Её выдаёт только тёплая вмятина на снегу.','На ошейнике три буквы; Грета прячет его в карман: «Это почерк моей сестры».'],
 [6,86,'Змей из кружева','Между мачтами кто-то натянул сеть тоньше волоса. Она дышит.','Змей распускается на нитки. Последняя ведёт к борту судна, пропавшего семь лет назад.'],
 [10,91,'Белый лев','На мокрых досках появляются следы лап, хотя палуба пуста.','Лев отпускает из пасти канат. На том конце, за последней дверью, кто-то дважды дёргает в ответ.']
]
const meetings={
 0:['Чужой компас','Грета протягивает ладонь — внутри ракушки крутится крошечная стрелка: «Показывает на того, кто ждёт тебя дома. Я семь лет боюсь посмотреть».'],
 3:['Шлюпка вверх дном','Грета подныривает под перевёрнутую лодку: «Угадаешь, чья тень внутри? Давай на спор».','Под лодкой сидит тень девочки и вяжет сеть. Грета молча отдаёт ей свои рукавицы.'],
 7:['Старая ставка','В театре кукол Грета играет сразу за двоих — один голос принадлежит её сестре: «Выиграй и забирай мою роль».','Теперь у куклы твоя походка, а за кулисами скрипит настоящая дверь.'],
 11:['На том берегу','Грета раздаёт карты на пустой пристани: «Одна последняя партия, пока паром не пришёл».','Паром задевает носом причал, и из рубки выходит седая женщина в детских рукавицах. Грета впервые за весь путь забывает собрать карты.']
}
const markets=[1,5,9]
function saltScene(r){
 const x=saltLog(),step=port(r).step
 if(!accessible(r))return
 if((!r&&step>=1||r>0&&meetings[r])&&x.pact==null)return 'pact'
 if(markets.includes(r)&&step>=3&&!x.bought.includes(r))return 'shop'
 if(x.pact==null||x.wins.includes(r))return
 if(meetings[r]&&r&&step>=2)return 'duel'
 if(fugitive.some(a=>a[0]===r)&&step>=5)return port(r).proof||x.marks.includes(r)?'beast':'trace'
}
function saltLink(r){
 const kind=saltScene(r)
 if(!kind)return ''
 const title=({pact:'Грета ждёт у борта',duel:'Грета зовёт на реванш',shop:'Лавка под парусом',trace:'Следы без хозяина',beast:'Тайная легенда'})[kind]
 return button('saltVisit',sigil(kind==='trace'?'paw':'sails')+'<span>'+title+'</span> ›','saltVisit')
}
function saltVisit(r){
 const x=saltLog(),kind=saltScene(r),beast=fugitive.find(a=>a[0]===r)
 const portrait=id=>'<div class="fieldGuest">'+panorama(r,true)+art(id)+'</div>'
 if(kind==='pact')pop(portrait(missions[questId(0,15)].id)+'<h2>'+meetings[0][0]+'</h2><p>'+meetings[0][1]+'</p><small>Выбор останется с тобой в следующих мирах.</small>'+button('pact:0','Вернуть компас · +3 брони в реваншах')+button('pact:1','Вести поиски · карта в начале реванша')+button('close','Решу позже'))
 if(kind==='shop'){
  const offers=saltOffers(r)
  pop(portrait(78)+'<small>Одна сделка в этой гавани · '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>Эдна, продавщица дождя</h2><p>«Капли закончились. Остались карты. Одну отдам за двенадцать монет».</p>'+offers.map(id=>tile('saltBuy:'+id,id,cards[id].name,schools[cards[id].family]+' · '+cards[id].desc,data.coins<12)).join('')+button('saltBuy:-1','Взять набор · 18 <i class="coin" role="img" aria-label="монет"></i>','gold',data.coins<18))
 }
 if(kind==='trace')pop('<h2>Следы без хозяина</h2><p>'+beast[3]+'</p><p>Разгадай тайну мира или оставь в следах два осколка.</p>'+button('bait','Выложить приманку · 2','gold',frontier().shards<2))
 if(kind==='duel'||kind==='beast'){
  const duelHere=kind==='duel'
  const scene=duelHere?meetings[r]:beast.slice(2)
  const line=x.pact?'Стрелка в твоей руке указывает на Грету. Возьми карту.':'На шее Греты знакомая ракушка. Она прикрывает твой борт. +3 брони.'
  pop(portrait(duelHere?missions[questId(0,15)].id:beast[1])+'<small>'+(duelHere?'Реванш · Грета Соль':'Тайная легенда')+'</small><h2>'+scene[0]+'</h2><p>'+scene[1]+'</p><p>'+(duelHere?line+' '+saltDuelRule(r):lords[r]+' При половине здоровья появится вторая стая.')+'</p><small>Награда · '+(duelHere?'набор':'два набора и знак для каюты')+'</small>'+button('saltStart','Принять вызов','gold'))
 }
}
function saltOffers(r){
 const pool=cards.slice(22,97).filter(c=>!limit(c.id))
 const x=saltLog()
 return pool.sort((a,b)=>Number(x.wishes.includes(b.id))-Number(x.wishes.includes(a.id))||grade(b)-grade(a)||(a.id*31+r*13)%79-(b.id*31+r*13)%79).slice(0,3).map(c=>c.id)
}
function saltDuelRule(r){
 return 'Каждый третий ход Грета усиливает стрелка. '+['','','','Налёт на капитана.','','','','Связка бойцов.','','','','Измор.'][r]
}
function startSalt(r){
 const kind=saltScene(r)
 if(data.fight||!['duel','beast'].includes(kind))return
 const duelHere=kind==='duel',x=saltLog(),beast=fugitive.find(a=>a[0]===r)
 const m=questId(r,duelHere?duel:legend)
 const b=newFight(m,data.deck,{...kit(),saga:true,extra:'salt',companion:world().crew,evo:world().evo})
 if(duelHere){
  setRival(b,0)
  b.saltTitle='Грета Соль'
  b.saltArt=missions[questId(0,15)].id
  b.saltRule=saltDuelRule(r)
  b.saltEnd=meetings[r][2]+(r===11?(x.pact?' Стрелка у тебя на ладони замирает.':' Грета вешает ракушку на шею сестре.'):'')
  b.patrol=r===3?0:r===7?2:3
  if(x.pact)draw(b);else b.armor+=3
 }else{
  b.saltTitle=beast[2];b.saltArt=beast[1];b.saltEnd=beast[4]
  b.saltRule='Каждый третий ход · '+counterWays[r][0]+'. При половине здоровья придёт стая.'
  b.boss+=4;b.bonusHp=(b.bonusHp||0)+4
 }
 data.fight=b;sel=null;save();board()
}
function saltAward(b){
 const r=missions[b.m].r,x=saltLog()
 if(x.wins.includes(r))return
 x.wins.push(r)
 const beast=fugitive.find(a=>a[0]===r)
 lodge().packs+=beast?2:1
 b.news.push(beast?'Два набора · знак в каюте':'Реванш · набор в альбоме')
}
function patrolNote(m,visible){
 if(!visible)return ''
 const p=patrolAt(m),zone=m.k===legend?wildZones[m.r%4]:null
 return (p==null?'':'<p class="patrolNote"><b>'+patrols[p][0]+'</b> · '+patrols[p][1]+'</p>')+
 (operationAt(m)!=null?'<small>Выполни задачу вместо победы над вожаком и получи набор при первом прохождении.</small>':'')+
 (m.calm?'<p>Подкрепления врага придут только с 3-го хода.</p>':'')+
 (zone?'<p>Во второй фазе каждую ночь меняется линия. '+zone[1]+'</p>':'')
}
function zoneHint(b){
 const z=b.zone
 return wildZones[z.id][0]+' · линия '+(z.lane+1)+'. '+wildZones[z.id][1]
}
function patrolUI(b,enemyMoving){
 const field=app.querySelector('.field')
 if(b.patrol!=null&&b.turn===1)app.querySelector('.enemyName small').append(' · '+patrols[b.patrol][0])
 if(b.zone)app.querySelector('.enemyName small').prepend(b.phase===3?'III · ':'II · ')
 if(!b.zone)return
 field.classList.add('awakened')
 if(b.phase===2&&!enemyMoving&&!b.zone.shown){
  b.zone.shown=true
  if(!reduced()){
   banner(wildZones[b.zone.id][0]+' · фаза II')
   sfx('boss')
   motion(app.querySelector('.cameo'),[{transform:'scale(.82)'},{transform:'scale(1.19)'},{transform:'scale(1)'}],720)
  }
 }
}

const heirNotes=[
 'Жестянщик Лев каждую весну стучал ложкой по трубе. Карп приплывал и поднимал его дом над водой.',
 'У садовницы Ии карта зимовала под подушкой. В апреле там проклёвывался сад из белых косточек.',
 'Часовщик Рем отдал льву собственную тень в обмен на лишнюю минуту прощания с отцом.',
 'У штурмана Омо на обороте остались следы якоря. Он бросил его вверх и впервые услышал, как поют киты.',
 'Почтальонша Лика носила город в нагрудном кармане. После её смерти в стенах ещё неделю билось сердце.',
 'У литейщика Яра было два молота. Первый ковал подковы, вторым он отбивал ритм бычьего бега по небу.',
 'Белошвейка Дора подшила край карты ниткой из собственной косы. Теперь по ней можно нащупать дорогу домой.',
 'Билетёр Тис менял лицо перед каждым спектаклем. Сова сохранила для него самое первое.',
 'Мельничиха Лея заворачивала карту в чёрный платок. Иначе рассвет будил детей ещё до полуночи.',
 'Лесник Эрик соскоблил с края смолу. Из неё вылетела пчела и села ему на руку, как сто лет назад.',
 'Пастух Рин записал на обороте высоту всех вершин. К утру горы выстроились по росту.',
 'На карте смотрителя маяка нет краски. Силуэт оленя проступает, когда в доме гасят последнюю свечу.',
 'Кукловод Нис потерял сон о море. С тех пор из складок его подушки высыпается соль.',
 'Медник Ют спрятал гром в латунный колокольчик. Звенит он лишь под водой.',
 'Ныряльщица Мара вернулась на берег с двумя тенями. Вторую она отправила за погибшим братом.',
 'Эту карту кузнец Орт клал под ученический молот. На железе оставались слова ободрения.',
 'Врач Сона уснула под крылом змея. Он ждал тысячу лет и разбудил её к завтраку.',
 'Кровельщик Мей чинил ею последнюю сухую крышу. Под ней теперь шумит целая пристань.',
 'Садовник Лоу дул в рог перед сбором яблок. Первыми на зов прибегали маленькие скелеты.',
 'Слепая Рута хранила полдень в рукавице. Хватало на три зимних вечера.',
 'Повар Тиль добавил щепоть в похлёбку. Ложки всплыли к потолку.',
 'Почтальонша Нора наклеила марку на собственный рукав и проснулась на пороге детской комнаты.',
 'Кузнец Дым оставил внутри одну искру. По звуку она похожа на смех его дочери.',
 'Лиза зашила иглой прореху в небе. Осталась одна звезда, совсем крохотная.',
 'На поминках актёр Ив вернул имя его хозяйке. Она открыла глаза и попросила чаю.',
 'Пекарь Ола испёк из неё хлеб. Каждую ночь откушенный ломоть вырастал заново.',
 'Пчеловод Ной запечатал в капле июль. В сильный мороз он греет о неё руки.',
 'Мальчишка Кай привязал к лапке записку. Через год птица принесла ему карту гор, которых ещё не было.',
 'Паромщица Пелла зажгла огонь на пустой пристани. Из воды вышли те, кого давно перестали ждать.',
 'В конюшне Тайи единорог занимал два стойла. Во втором жила его неуклюжая тень.',
 'Садовник Эль зарыл корону под сосной. Осенью с ветвей посыпались маленькие медные монеты.',
 'Дровосек Ун отложил топор, когда услышал храп. До рассвета они спали рядом.',
 'Звонарь Яс продел в карту красную нить. В первую оттепель лёд растаял, а узел остался.',
 'У вдовы охотника клык служил застёжкой. Ни один волк не тронул её стадо.',
 'Крот Морт выточил ключ для двери, которую ещё только собирались построить.',
 'Ювелир Бим сделал из зуба свисток. На первый звук откликнулась целая гора.',
 'Архивариус Фен перевернул часы единственный раз. Ему хватило времени исправить подпись под письмом.'
]
const collectors=['лесничий Авель','полярница Сима','грибница Луми','пасечник Осип','следопыт Лис','садовница Зоя','лекарь Савва','кукольница Дина','кочегар Ян','травница Мята','оружейник Тор','шкипер Барт','смотритель Рой','сказительница Аша','канатоходец Кип']
const margins=[
 'На углу отпечатался крошечный след. Он всегда свежий.', 'Сгиб пахнет дегтем и мокрой верёвкой.', 'В щель между листами заправлено перо с надломленным кончиком.',
 'С оборота соскоблили карту побега. Осталось только слово «жди».','В складке застряла косточка яблока. По весне она зеленеет.',
 'На полях семь зарубок. Восьмую кто-то старательно залил воском.','Карта долго служила закладкой в книге о приручении гроз.',
 'Под сургучом сохранилось первое молочное пятнышко луны.','Пятно от чернил складывается в силуэт парусника.',
 'На просвет виден чертёж лодки с двумя носами.','Тонкая медная нить ведёт от края к сердцу рисунка.',
 'Половину карты выловили в море. Вторую принёс пёс через неделю.','Сверху пришит крошечный карман с запиской «на удачу».',
 'Изображение раз в год исчезало. На следующий день рисунок возвращался в дорожной пыли.','Бруно узнал на обороте рецепт любимого пирога.'
]
function provenance(c){
 if(c.charter)return charters[c.family][6]
 if(c.id>=637)return heirNotes[c.id-637]
 if(c.id===16)return 'Бруно принял эту карту за кусок коры и подложил под ножку стола. К утру стол пустил корни.'
 if(c.id===18)return 'Эйра нашла карту под тонким льдом. Снег на ней шёл снизу вверх.'
 const owner=collectors[c.family],where=c.realm!=null?' · '+realms[c.realm].name:''
 return 'Первый владелец · '+owner+where+'. '+(c.realm==null?schoolNotes[c.id]||margins[c.id%15]:portNotes[c.realm]+' '+margins[c.face])+(['',' На ветру сгиб расправляется сам.',' У очага проступает печать дома.'][c.path||0])
}
function huntingTip(id){
 const c=cards[id]
 if(c.charter)return 'Альбом · '+schools[c.family]+' · выиграй испытание школы.'
 if(c.royal)return 'Глава '+(c.realm+1)+' · победи в последнем бою мира «'+realms[c.realm].name+'».'
 if(c.heirloom)return relicBook[id-654][5]+' Мастерская · 4 осколка.'
 if(c.secret)return secrets[id-649][6]
 if(c.realm!=null)return 'Глава '+(c.realm+1)+' · '+realms[c.realm].name+', бой '+(c.face+1)+'.'+(c.path?' Выбери путь «'+(c.path===1?'Ветер':'Дом')+'» или разгадай тайну мира.':'')
 if(id>=22)return 'Мастерская · '+schools[c.family]+' за 3 осколка. Эдна ищет отмеченные карты для своей лавки.'
 if(id<15)return 'Стартовая колода.'
 return 'Охоты · победи в бою «'+missions[({19:2,20:0,21:1})[id]??id-15].name+'».'
}
function wishCard(id){
 const x=saltLog(),has=x.wishes.includes(id),c=cards[id]
 return '<div class="wishCard"><p>'+huntingTip(id)+'</p>'+button('wish:'+id,has?'✓ Убрать из списка':'☆ В список охоты',has?'':'gold')+
  (grade(c)?'<details><summary>Прежний владелец</summary><p>'+provenance(c)+'</p></details>':'')+'</div>'
}
function wishes(){
 const list=saltLog().wishes
 pop('<small>Следы на карте</small><h2>Список охоты</h2>'+(list.length?list.map(id=>tile('view:'+id,id,(limit(id)?'✓ ':'')+cards[id].name,limit(id)?'Найдена · '+schools[cards[id].family]:huntingTip(id))).join(''):'<p>Открой карту в альбоме и нажми «В список охоты». Эдна может привезти отмеченные карты школ в главы 2, 6 и 10.</p>')+button('close','Закрыть','gold'))
}
function saltAction(a,i){
 const r=chronicle().at
 switch(a){
  case 'wishes':wishes();break
  case 'wish':{
   if(!cards[i])break
   const x=saltLog(),remove=x.wishes.includes(i)
   if(remove)x.wishes=x.wishes.filter(n=>n!==i)
   else x.wishes.push(i)
   save()
   const fromList=panelHistory.at(-1)?.nodes.some(el=>el.textContent==='Список охоты')
   if(fromList){panelHistory.pop();wishes()}
   else{detail(i);say(remove?'Убрано из списка':'Записано в альбом')}
   break
  }
  case 'saltVisit':saltVisit(r);break
  case 'pact':if(saltScene(r)==='pact'&&[0,1].includes(i)){
   saltLog().pact=i;save();island(r);say('Грета вернётся в четвёртой главе.')
  }break
  case 'bait':if(saltScene(r)==='trace'&&frontier().shards>=2){
   frontier().shards-=2;saltLog().marks.push(r);save();saltVisit(r)
  }break
  case 'saltStart':startSalt(r);break
  case 'saltBuy':{
   const cost=i===-1?18:12
   if(saltScene(r)!=='shop'||data.coins<cost||i!==-1&&!saltOffers(r).includes(i))break
   if(i===-1)lodge().packs++
   else world().owned.push(i)
   data.coins-=cost;saltLog().bought.push(r);save();island(r);sfx('bell')
   if(i===-1)say('Новый набор в альбоме')
   else detail(i)
   break
  }
  case 'keepsake':touchKeepsake(i);break
  default:return false
 }
 return true
}

function dressShelf(l){
 const signs=saltLog().wins.map(r=>fugitive.find(a=>a[0]===r)).filter(Boolean)
 if(signs.length||l.shown.some(i=>i>=4)){
  const props=[4,5,6].filter(i=>l.shown.includes(i)).map(i=>button('keepsake:'+i,objectArt(i+1),'souvenir').replace('<button','<button aria-label="'+fittings[i][0]+'"')).join('')
  app.insertAdjacentHTML('beforeend','<aside class="curios">'+props+(signs.length?button('keepsake:7',art(signs.at(-1)[1]),'souvenir sealBeast'):'')+'</aside>')
 }
 app.classList.toggle('warmRoom',!!l.lit&&l.shown.includes(6))
}
function touchKeepsake(i){
 const l=cabinLog()
 if(i===7){
  pop('<h2>Тайные легенды</h2>'+fugitive.map(([r,id,name,,end])=>saltLog().wins.includes(r)?tile('close',id,name,end):'<p>Едва заметный след · глава '+(r+1)+'</p>').join(''))
  return
 }
 if(!l.shown.includes(i))return
 const el=find('keepsake:'+i)
 if(!reduced())motion(el,[{rotate:'-8deg'},{rotate:'9deg'},{rotate:'0deg'}],530)
 if(i===4){
  const n=l.tune=((l.tune??-1)+1)%3
  tone(...[[294,349,440,523,440,349],[392,494,587,784,740,587],[330,392,494,440,392,330]][n])
  say(['Вальс якорей','Три крыши над морем','После дождя'][n])
 }else if(i===5){
  const n=l.echo=((l.echo??-1)+1)%3
  if(soundReady()){hiss(560,1.8,.12);note(196,.1,1.5,.42,'sine',1,.08)}
  say(['Мальчик на крыше сматывает удочку.','Слышишь? За стеной моря звонят к обеду.','На другом берегу кто-то разливает чай.'][n])
 }else if(i===6){l.lit=!l.lit;app.classList.toggle('warmRoom',l.lit);sfx('bell')}
 save()
}
function celebrateLoot(b){
 const id=[...(b.discoveries||[]),b.gift,...(b.learned||[])].filter(i=>cards[i]).sort((a,c)=>grade(cards[c])-grade(cards[a]))[0]
 if(id==null||!grade(cards[id]))return
 const tier=grade(cards[id])
 const face=app.querySelector('.result .card[data-do="view:'+id+'"]')||app.querySelector('.loot .card')
 if(!face){
  const emblem=app.querySelector('.trailCard[data-do="view:'+id+'"]')
  if(emblem)emblem.classList.add('discoverLegend')
  return
 }
 face.parentElement.classList.add('laurels','prize'+tier)
 face.insertAdjacentHTML('beforebegin','<span class="accolade">'+(tier===3?'Легенда на борту':tier===2?'Эпическая находка':'Редкая находка')+'</span>')
 if(b.fanfare)return
 b.fanfare=true;save()
 if(!reduced())motion(face,[{transform:'perspective(650px) rotateY(-100deg) scale(.8)',opacity:.1},{transform:'perspective(650px) rotateY(8deg) scale(1.09)',opacity:1,offset:.72},{transform:'none'}],450+tier*150)
 if(tier===3)tone(196,294,392,494,587,784)
 else if(tier===2)tone(330,440,554,660)
}

function victoryNote(b){
 const news=b.news||[]
 return news.length<4?'<p>'+(news.join(' · ')||'Охота завершена.')+'</p>':'<details class="newsRoll"><summary>Записи и достижения · '+news.length+'</summary><p>'+news.join(' · ')+'</p></details>'
}

const portNotes=[
 'После прилива карточку нашли в трубе единственной сухой печки.',
 'Скелет садовой птицы уволок карту из кармана и выстлал ею гнездо.',
 'На медном рынке за неё дали целую корзину теней.',
 'При отливе карта прибилась к потолку каюты.',
 'Город спал, когда из-под его раковины выскользнул этот листок.',
 'Карту передавали по кругу, пока в кузне ждали первого грома.',
 'Подкладка старой фуражки оказалась сшита из карт. Эту отпороли последней.',
 'Владелец забыл своё имя, но почерк на рубашке сразу узнал.',
 'До нас она дошла в мешке лунной муки.',
 'На ярмарке эту карту пришлось выменять у застывшей во времени пчелы.',
 'Её обнаружили у самой вершины после весеннего перелёта гор.',
 'На последнем пароме карта служила проездным.'
]
const schoolNotes={
 5:'В центре щита до сих пор видна вмятина от шальной поварёшки Бруно.',
 7:'На обороте отпечатались колючки. По этой дорожке вепрь дважды возвращался в колоду.',
 13:'В метель одной этой карты хватило, чтобы вскипятить котелок.',
 14:'Бруно ставил на эту карту пирог, который ещё не испёк. Его ни разу не попросили показать ставку.',
 15:'Корнеед прогрыз в альбоме ход. Карточку нашли тремя страницами дальше.',
 17:'Барс оставил следы за рамкой и вернулся только в первый снег.',
 19:'Вместо подписи Эйра начертила путь через лёд. Карта вывела на берег целый караван.',
 20:'Друид отдал карточку на хранение дубу. За одну зиму дерево вырастило ещё две.',
 21:'На одной стороне обгорела кромка. Другой конец удара нашёлся на чужом игровом столе.',
 26:'По краю выбит ритм погони. Дважды отстучи его костяшками, и стая повернёт обратно.',
 31:'Вьюжница спрятала здесь самое короткое лето. На просвет видна одна незабудка.',
 36:'Карта была частью колоды, разложенной ещё под землёй. Остальные листы пустили корни.',
 41:'Пчёлы заделали прореху воском. Бруно каждый год просит соскрести хоть немного.',
 46:'Грета выиграла у Ловчей компас и тут же предложила реванш. Они играли до первого прилива.',
 51:'Великан держал листок под языком. Так он запомнил первую песню на людском языке.',
 56:'Список имён на рубашке покороче, чем вчера. Ещё кто-то вернулся к своим.',
 61:'Между двумя слоями бумаги шуршит маховик размером с хлебную крошку.',
 66:'Одна капля лавы застыла в углу. При свете лампы в ней виден город до извержения.',
 71:'Котелок отказывался варить зелья без этой карточки под крышкой. Бульон у него выходил и так.',
 76:'Гарнизон разыграл карту за миг до падения стены. Утром из стены уже росли груши.',
 81:'На полях капитан вёл счёт долгам. Все суммы вычеркнуты одним росчерком.',
 86:'Переплёт обгорел, когда вылупился первый дракон. Скорлупу оставили в кармашке на обороте.',
 91:'Лев охранял карточку целых три поколения. Теперь кто-то должен охранять его сон.',
 96:'Директор однажды разрезал карту на сцене. К поклону обе половинки стали целыми.'
}
