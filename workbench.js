'use strict'
const rarities=['Обычная','Редкая','Эпическая','Легендарная']
function grade(c){
 if(c.charter||c.heirloom||c.royal||c.secret||[16,18].includes(c.id))return 3
 if(c.path||c.id>=22&&c.id<97&&(c.id-22)%5===4||[5,11].includes(c.face))return 2
 return c.id>=14||c.cost>=4?1:0
}
const combos=[
 'Зови щенков перед Вожачкой, затем дай Стае вторую атаку.',
 'Заморозь несколько целей, затем разыграй тролля или Снежинку.',
 'Раздай яд до Мицелия. Паразит растёт после гибели отравленных.',
 'Ставь Пасеку перед лечением. Оставь место пчёлам.',
 'Метка усиливает атаки на 2. Сначала Лис, затем Беркут.',
 'Засели стол ростками, потом усили их Весной.',
 'Сохраняй сильных бойцов в сбросе для воскрешения.',
 'После гибели механизмов собери детали для Паровика.',
 'Подожги вожака до выхода Вулкана.',
 'Три реагента превращаются в Живицу и энергию.',
 'Копи броню до выхода Бастиона.',
 'Сыграй дублоны перед Капитаном.',
 'Выведи Яйцо, затем ускорь его пробуждение.',
 'Дай наследство бойцу с натиском.',
 'Играй дешёвые карты перед Акробатом.'
]
const cleanText=s=>s.toLowerCase().replaceAll('ё','е')
let searchOpen=false
let bookSearch='',bookCost=-1,bookGrade=-1,bookSort=0,bookPage=0,compareId=null,editSlot=0
function resetBook(){
 searchOpen=false;bookSearch='';bookCost=bookGrade=-1;bookSort=bookPage=0;compareId=null
}
function catalog(){
 const raw=filter===-2?[...new Set(draft)].map(i=>cards[i]):cards
 const q=cleanText(bookSearch.trim())
 const out=raw.filter(c=>(filter===-4||filter<=-10&&c.realm===-10-filter||filter===-1&&c.id<97||filter===-2||filter===-3&&limit(c.id)||c.family===filter)
  &&(bookCost<0||Math.min(7,c.cost)===bookCost)
  &&(bookGrade<0||grade(c)===bookGrade)
  &&(!q||cleanText([c.name,c.desc,schools[c.family]].join(' ')).includes(q)))
 if(bookSort===1)out.sort((a,b)=>a.cost-b.cost||b.a-a.a)
 if(bookSort===2)out.sort((a,b)=>grade(b)-grade(a))
 if(bookSort===3)out.sort((a,b)=>Number(!!limit(b.id))-Number(!!limit(a.id))||count(b.id)-count(a.id))
 return out
}
function gridContent(){
 const list=catalog(),pages=Math.max(1,Math.ceil(list.length/36))
 bookPage=Math.max(0,Math.min(pages-1,bookPage))
 const more=pages===1?'':'<div class="pageTurn">'+button('page:'+(bookPage-1),'‹','',!bookPage)+(bookPage+1)+' / '+pages+button('page:'+(bookPage+1),'›','',bookPage===pages-1)+'</div>'
 const tip=compareId!==null?'Выбери вторую карту':''
 return '<div class="bookCount">'+tip+more+'</div>'+
 (list.length?'<div class="grid">'+list.slice(bookPage*36,bookPage*36+36).map(c=>{
  const have=limit(c.id),qty=count(c.id)
  return collectionItem(c,have,qty)
 }).join('')+'</div>':'<p>'+(filter===-2&&!draft.length?'Колода пуста. Добавь карты из коллекции.':'По этим условиям карт нет.')+'</p>'+button('allCards','Все карты'))+more
}
function buildBook(){
 const y=app.scrollTop,inDeck=filter===-2
 const name=filter===-4?'Все карты':filter<=-10?realms[-10-filter].name:filter===-1?'Базовые':inDeck?'В колоде':filter===-3?'Открытые':schools[filter]
 const searching=searchOpen||bookSearch||bookGrade>=0||bookCost>=0||bookSort>0||![-2,-3].includes(filter)
 const tools=button('searchBook',sigil('lens'),'deckSlots').replace('<button','<button aria-label="Поиск и фильтры" aria-expanded="'+!!searching+'"')+
  button('editBook','•••','deckSlots').replace('<button','<button aria-label="Управление колодой"')
 show('library','<header class="hud">'+button('exitdeck',sigil('arrow'),'hudBack').replace('<button','<button aria-label="Назад"')+'<h2>Моя колода</h2>'+button('save','Сохранить','gold',draft.length!==30)+'</header>'+
 '<div class="binder"><div class="indexTabs">'+button('sort:-3','Карты',inDeck?'':'active')+button('sort:-2','Состав · '+draft.length+'/30',inDeck?'active':'')+tools+'</div>'+
 '<div class="searchbar"'+(searching?'':' hidden')+'><input id="findCard" autocomplete="off" type="search" aria-label="Поиск по картам" placeholder="Поиск карт">'+button('filters',name)+button('fine',sigil('filter')+(bookGrade>=0||bookCost>=0?' •':''),'openFilters').replace('<button','<button aria-label="Фильтры"')+'</div></div>'+
 '<section id="catalog">'+gridContent()+'</section>')
 document.querySelector('#findCard').value=bookSearch
 app.scrollTop=y
}
document.addEventListener('input',e=>{
 if(e.target.id!=='findCard')return
 bookSearch=e.target.value;bookPage=0
 if(filter===-1&&bookSearch){filter=-4;app.querySelector('[data-do=filters]').textContent='Все карты'}
 document.querySelector('#catalog').innerHTML=gridContent()
})
function bookTools(){
 const bars=Array(8).fill(0)
 for(const id of draft)bars[Math.min(7,cards[id].cost)]++
 const plot='<span class="smallPlot">'+bars.map(n=>'<i style="height:'+Math.max(2,23*n/Math.max(1,...bars))+'px"></i>').join('')+'</span>'
 pop('<h2>Моя колода</h2><p>'+draft.length+' / 30</p><div class="bookTools">'+button('stacks',sigil('deck')+' Мои колоды')+button('curve',plot+' Анализ')+
  button('build','Автосборка')+button('vows','Правило')+(world().gift?button('prizes','Добыча · '+world().rewards.length,'',!world().rewards.length):button('welcome','Подарок','gold'))+'</div>')
}
function fine(){
 
 const row=(title,labels,cmd,val,start=-1)=>'<p>'+title+'</p><div class="choices">'+labels.map((v,i)=>button(cmd+':'+(i+start),v,i+start===val?'gold':'')).join('')+'</div>'
 pop('<h2>Подбор карт</h2>'+row('Энергия',['Любая',0,1,2,3,4,5,6,'7+'],'costFilter',bookCost)+row('Редкость',['Любая',...rarities],'gradeFilter',bookGrade)+row('Порядок',['По альбому','По цене','По редкости','Сначала мои'],'bookSort',bookSort,0)+button('allCards','Сбросить')+button('applyBook','Показать · '+catalog().length,'gold'),'drawer')
}
function analysisBook(){
 const n=Array(8).fill(0),f=schools.map(()=>0)
 let spells=0
 for(const id of draft){const c=cards[id];n[Math.min(7,c.cost)]++;f[c.family]++;if(!c.h)spells++}
 const main=f.indexOf(Math.max(...f))
 const guide=n[0]+n[1]+n[2]<8?'Мало дешёвых карт. Попробуй довести число карт за 0–2 энергии до восьми.':n[6]+n[7]>6?'Много дорогих карт. Оставь больше вариантов для первых ходов.':'Есть карты для ранних ходов.'
 const top=cards.filter(c=>limit(c.id)>count(c.id)&&c.family===main).sort((a,b)=>grade(b)-grade(a)).slice(0,3)
 pop('<h2>Кривая энергии</h2><div class="histogram">'+n.map((v,i)=>'<div>'+v+'<i style="height:'+Math.max(2,80*v/Math.max(1,...n))+'px"></i>'+(i<7?i:'7+')+'</div>').join('')+'</div><p>Бойцы · '+(draft.length-spells)+' &nbsp; Чары · '+spells+'</p><p>'+guide+'</p>'+
 '<p>В кампании десять карт одной школы дают дублон в начале боя. Три разных местных бойца дают 3 брони и карту.</p>'+
 (draft.length?'<h2>'+schools[main]+' · '+f[main]+'</h2><p>'+combos[main]+'</p>'+top.map(c=>tile('view:'+c.id,c.id,c.name,c.desc)).join(''):'')+button('reset','Стартовая')+button('close','Закрыть'))
}
function quickSwap(id){
 if(!limit(id)||count(id)>=limit(id))return
 const {pool,html}=deckForecast(id,draft)
 const top=pool[0]?.j
 if(top==null)return
 const side=(j,label)=>'<div><small>'+label+'</small>'+card(j)+'<p>'+cards[j].desc+'</p></div>'
 pop('<small>Совет Бруно</small><h2>Замена в колоде</h2><div class="comparison">'+side(top,'Убрать')+side(id,'Добавить')+'</div>'+html+
  button('swapWith:'+top,'Заменить «'+cards[top].name+'»','gold')+
  '<details class="otherSwaps"><summary>Выбрать другую карту</summary>'+pool.slice(1).map(({j})=>tile('swapWith:'+j,j,cards[j].name+' · '+cards[j].cost+' ◆',cards[j].desc)).join('')+'</details>'+button('unpin','Отмена','cancelSwap'),'recommend')
}
let adding=null
function duelCards(id){
 const a=cards[compareId],b=cards[id]
 pop('<h2>Сравнение</h2><div class="comparison">'+[a,b].map(c=>'<div>'+card(c.id)+'<p>'+c.desc+'</p><small>'+schools[c.family]+' · '+rarities[grade(c)]+'</small></div>').join('')+'</div>'+
 (count(a.id)&&count(b.id)<limit(b.id)?button('exchangeCard:'+id,'Заменить первую второй','gold'):'')+button('unpin','Закончить'))
}
function stacks(){
 const slots=data.stacks??=[]
 pop('<h2>Мои колоды</h2><p>Сохрани набор из 30 карт в свободное место. Загруженную колоду можно изменить до сохранения.</p>'+
 Array.from({length:6},(_,i)=>tile('stack:'+i,slots[i]?.ids[0]??[1,19,14,3,20,16][i],slots[i]?safeName(slots[i].name):'Место '+(i+1),slots[i]?'Загрузить или обновить':'Записать текущую колоду')).join('')+
 button('reset','Стартовая')+button('clearDraft','Очистить черновик'))
}
const safeName=s=>String(s).replace(/[&<>"']/g,'').slice(0,26)
function bookAction(a,i){
 if(a==='deck'||a==='sagaDeck'||a==='gift')resetBook()
 if(a==='sort'||a==='assemble'||a==='cheap')resetBook()
 switch(a){
  case 'giftSwap':{
   if(!(data.fight?.gift===i||data.fight?.discoveries?.includes(i))||!limit(i)||countIn(data.deck,i)>=limit(i))break
   draft=[...data.deck];adding=i;quickSwap(i);break
  }
  case 'searchBook':{
   const bar=app.querySelector('.searchbar')
   searchOpen=bar.hidden
   bar.hidden=!searchOpen
   find('searchBook').setAttribute('aria-expanded',String(searchOpen))
   if(searchOpen)document.querySelector('#findCard').focus()
   break
  }
  case 'editBook':bookTools();break
  case 'fine':fine();break
  case 'applyBook':bookPage=0;app.scrollTop=0;library();break
  case 'gradeFilter':bookGrade=i;fine();break
  case 'costFilter':bookCost=i;fine();break
  case 'bookSort':bookSort=i;fine();break
  case 'page':bookPage=i;app.scrollTop=0;library();break
  case 'allCards':resetBook();filter=-4;library();break
  case 'curve':analysisBook();break
  case 'pin':compareId=i;modal.close();document.querySelector('#catalog').innerHTML=gridContent();say('Нажми другую карту для сравнения');break
  case 'unpin':compareId=null;if(screen==='result')modal.close();else library();break
  case 'view':if(screen==='library'&&compareId!==null){duelCards(i);return true}return false
  case 'exchangeCard':adding=i;i=compareId;compareId=null
  case 'swapWith':{
   const j=draft.indexOf(i)
   if(j>=0&&adding!=null&&count(adding)<limit(adding)){draft[j]=adding;adding=null
    if(screen==='result'){data.deck=[...draft];save();finish()}else library()
    say('Карта заменена')}
   break
  }
  case 'plus':if(draft.length===30){adding=i;quickSwap(i);break}return false
  case 'stacks':stacks();break
  case 'clearDraft':draft=[];resetBook();filter=-3;library();break
  case 'reset':resetBook();filter=-2;return false
  case 'stack':{
   editSlot=i
   const item=data.stacks[i]
   pop('<h2>Место '+(i+1)+'</h2><input id="stackName" maxlength="26" aria-label="Имя колоды">'+(item?button('loadStack','Загрузить в черновик','gold'):'')+button('writeStack',item?'Перезаписать текущими картами':'Записать текущую колоду','',draft.length!==30)+'<p>Сейчас в черновике '+draft.length+'/30</p>'+button('stacks','Назад'))
   document.querySelector('#stackName').value=item?.name||'Колода '+(i+1)
   break
  }
  case 'writeStack':if(draft.length===30){data.stacks[editSlot]={name:safeName(document.querySelector('#stackName').value.trim())||'Колода '+(editSlot+1),ids:[...draft]};save();stacks()}break
  case 'loadStack':resetBook();draft=[...data.stacks[editSlot].ids];filter=-2;app.scrollTop=0;library();break
  default:return false
 }
 return true
}

// Short original motifs, arranged for plucked strings, harmonics and bass.
// The scheduler follows the audio clock, leaving effects independently switchable.
const tunes=[
 [146.83,.48,'02475421','0479',840],[164.81,.53,'47024542','0547',1250],
 [130.81,.38,'03475230','0754',390],[123.47,.60,'74205420','0357',605],
 [174.61,.43,'04057432','0475',980],[110,.34,'00230735','0305',205],
 [164.81,.42,'42075472','0375',740],[138.59,.61,'03742032','0437',440],
 [196,.51,'74024574','0753',1700],[130.81,.46,'05742532','0574',560],
 [155.56,.54,'47975240','0473',1150],[110,.67,'04790247','0745',580],
 [146.83,.56,'04752420','0547',470]
]
let songKey=-1,beat=0,nextNote=0
function score(){
 if(!audio||audio.state!=='running'||!data.sound||document.hidden)return
 const b=data.fight,playing=screen==='battle',r=b?.saga&&playing?missions[b.m].r:screen==='saga'?chronicle().at:12
 const mark=r*3+(playing?b.phase:0)
 if(mark!==songKey){songKey=mark;beat=0;nextNote=audio.currentTime+.05}
 const [root,speed,melody,bass,environment]=tunes[r],step=speed*(playing&&b.phase===2?.76:1)
 if(nextNote<audio.currentTime-.3)nextNote=audio.currentTime+.04
 if(nextNote>audio.currentTime+.15)return
 const delay=Math.max(0,nextNote-audio.currentTime),n=beat%32,chord=Number(bass[Math.floor(n/8)])
 if(data.music!==false){
  const shift=[0,5,0,7][Math.floor(n/8)]
  const f=root*2**((Number(melody[(n+(n>=16?3:0))%8])+shift)/12)
  if(n%8!==7){
   note(f*2,.056,step*2.35,delay,'triangle',1,.022)
   note(f*4.008,.014,step*1.1,delay,'sine',1,.009)
  }
  if(n%4===0){
   note(root*2**(chord/12),.061,step*4,delay,'sine',1,.12)
   note(root*2**((chord+7)/12),.028,step*3.6,delay+.04,'sine',1,.16)
  }
  if(playing&&n%4===2)note(96,.08,.23,delay,'triangle',.56)
 }
 if(data.ambient!==false){
  if(n%8===0)hiss(environment,step*4,.051,delay)
  if([0,3,11].includes(r)&&n%8===5)hiss(620,1.3,.09,delay)
  if([1,4,6].includes(r)&&n===7){note(1440,.025,.32,delay,'sine',1.42);note(1610,.02,.28,delay+.18,'sine',1.13)}
  if((r===5||screen==='home')&&n%3===0)hiss(1600+Math.random()*1800,.058,.052,delay)
 }
 beat++;nextNote+=step
}
// Engraved symbols shared by the cabin, journal and school bookmarks.
const engravings={
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21M5 8L9 9M15 9L19 8M15 13L19 12M5 12L9 13',
 chest:'M2 10V8Q2 4 6 4H18Q22 4 22 8V10H2V20H22V10M6 4V20M18 4V20M10 10V14H14V10M12 14V16',
 deck:'M7 3H20V20H7ZM4 6L2 20L14 22M13.5 6L17 11L13.5 16L10 11Z',
 map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V9M9 15V19M15 5V11M15 17V22M5 15Q9 9 12 13T19 8',
 cup:'M3 9H17V14Q17 20 10 20T3 14ZM17 10H20Q24 14 17 16M2 22H19M7 6C3 3 10 4 7 1M13 6C9 3 16 4 13 1',
 flame:'M12 2C14 9 3 10 5 17Q7 22 12 22C20 22 23 14 17 8L16 13Q17 6 12 2ZM12 13Q5 21 12 22Q18 20 12 13Z',
 lens:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L22 22',
 wheel:'M12 1V6M12 18V23M1 12H6M18 12H23M4 4L8 8M16 16L20 20M4 20L8 16M16 8L20 4M12 4A8 8 0 1 1 11.99 4M12 9A3 3 0 1 1 11.99 9',
 sails:'M2 16L6 21H18L22 16ZM11 3L3 13H11ZM14 2V13H21ZM8 18H16',
 paw:'M5 18Q12 4 19 18C18 24 13 19 12 19S6 24 5 18ZM3 8Q0 9 4 13Q7 14 6 10ZM21 8Q24 9 20 13Q17 14 18 10ZM9 3Q5 2 8 8Q12 10 10 4ZM15 3Q19 2 16 8Q12 10 14 4Z',
 crown:'M3 7L8 12L12 3L16 12L21 7L18 17H6ZM6 20H18M12 12V14',
 filter:'M3 6H21M3 12H21M3 18H21M7 3V9M16 9V15M10 15V21',
 stairs:'M2 21V12Q2 2 12 2T22 12V21H2ZM7 20V16H11V12H15V8H19',
 shop:'M4 12V21H20V12M2 9L5 3H19L22 9Q20 15 15 10Q12 14 9 10Q4 14 2 9ZM9 15H15V21M10 3L9 9M14 3L15 9',
 swords:'M4 21L18 7M14 6L21 3L18 10M3 14L10 21M20 21L14 15M10 10L6 6M3 3L10 6M3 3L6 10M14 21L21 14',
 snow:'M12 1V23M3 6L21 18M3 18L21 6M9 3L12 6L15 3M9 21L12 18L15 21M4 10L7 9L6 5M18 19L17 15L21 14',
 cap:'M2 13Q12 -7 22 13Q12 16 2 13ZM10 15L8 21H16L14 15M9 9L10 8M14 10L15 11',
 bee:'M12 4L20 8V16L12 21L4 16V8ZM8 10H16M8 14H16M9 3L12 5L15 3',
 bow:'M3 3Q20 4 21 21ZM3 21L20 4M15 4H20V9M3 16V21H8',
 leaf:'M4 20Q1 6 21 2Q21 23 4 20ZM2 22L16 8M8 16L8 11M11 13H16',
 bone:'M8 20V15Q0 8 8 4Q12 2 16 4Q24 8 16 15V20ZM9 9V11M15 9V11M11 18V20M14 18V20',
 flask:'M8 3H16M10 3V10L3 20Q12 23 21 20L14 10V3M7 15H17M11 18H12',
 shield:'M12 2L21 5Q21 17 12 22Q3 17 3 5ZM12 6V17M8 10H16',
 wing:'M3 21Q6 6 22 2L18 8L11 10L20 9L16 14L9 15L16 16L12 20Z',
 moon:'M18 4A10 10 0 1 0 21 17Q7 17 18 4ZM19 7V13M16 10H22',
 tent:'M12 2V6L2 13L5 14V21H19V14L22 13L12 6M8 21L12 14L16 21M12 2H18L12 5',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM12 8A4 4 0 1 1 11.99 8',
 bell:'M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zM10 19q2 3 4 0M12 2v2M3 9Q3 6 5 4M21 9Q21 6 19 4',notes:'M9 17V6L20 3V15M9 9l11-3M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17',
 mark:'M4 13L9 18L20 5', arrow:'M4 12H20M14 5L21 12L14 19'
}
const houseSigns=['paw','snow','cap','bee','bow','leaf','bone','wheel','flame','flask','shield','sails','wing','moon','tent']
// Hand-inked icons (art/icons.png, 6×6). The SVG box keeps every existing size rule; the drawing is a mask in currentColor.
const inkIcons=['book','chest','deck','map','cup','flame','lens','wheel','sails','paw','crown','filter','stairs','shop','swords','snow','cap','bee','bow','leaf','bone','flask','shield','wing','moon','tent','eye','bell','notes','lock','mark','arrow','star','key','anchor','heart']
function sigil(name){
 const i=inkIcons.indexOf(name)
 if(i<0)return '<svg class="sigil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+engravings[name]+'"/></svg>'
 return '<svg class="sigil inked" viewBox="0 0 24 24" aria-hidden="true" style="--ix:'+(i%6)*20+'%;--iy:'+Math.floor(i/6)*20+'%"></svg>'
}
function schoolTabs(cmd,current){
 return '<div class="ribbons">'+schools.map((n,i)=>button(cmd+':'+i,sigil(houseSigns[i])+n,'bookmark'+(i===current?' chosen':''))).join('')+'</div>'
}
function centerTab(){
 const tab=app.querySelector('.ribbons .chosen')
 if(tab)tab.parentNode.scrollLeft=tab.offsetLeft-(tab.parentNode.clientWidth-tab.offsetWidth)/2
}
function soundChoices(){
 const toggle=(a,label,on,off=false)=>button(a,'<em class="tuneIcon">'+sigil(({sound:'bell',music:'notes',ambient:'leaf',speed:'wing'})[a])+'</em><span>'+label+'</span><i></i>','lever',off).replace('<button','<button role="switch" aria-checked="'+on+'"')
 return '<div class="switches">'+toggle('sound','Звук',!!data.sound)+toggle('music','Музыка',data.music!==false,!data.sound)+toggle('ambient','Звуки окружения',data.ambient!==false,!data.sound)+toggle('speed','Быстрые ходы',!!data.still)+'</div>'
}
function restByFire(){
 const stories=['Бруно разрезает пирог на три части, а последнюю заворачивает в салфетку и прячет для ночной вахты.','Кот устраивается на твоей куртке; в рукаве тихо позвякивает ключ — сегодня он может подождать.','За окном бегут облака. Подложи полено — на коре останется рисунок того ветра, который принёс тебя сюда.','На полке сохнет карта. Пока ты греешь руки, на бумаге проступает тропка размером с кошачий ус.']
 pop('<div class="firelight">'+fireflies(10)+'</div><small>У печки · день '+world().day+'</small><h2>Минутка тишины</h2><p>'+stories[world().day%stories.length]+'</p>'+button('logs','Подложить дрова','gold')+
  '<details><summary>Чем заняться у очага</summary>'+button('kit','Снаряжение и истории')+button('atFire','Улучшить дом')+button('furnish','Интерьер')+button('journal','Журнал')+button('backs','Рубашки карт')+'</details>','evening')
}
function backList(){
 pop('<h2>Рубашки</h2><p>Победи тайного зверя в главе, чтобы получить его рубашку.</p>'+button('wear:0','Портовая')+realms.map(w=>tile('wear:'+(1+w.r),637+w.r,w.name,port(w.r).outlaw?'Открыта':'След в сумерках',!port(w.r).outlaw)).join(''))
}
let handFirst=0
function handWindow(b,start){
 if(start||b.hand.length<=5)handFirst=0
 if(sel?.kind==='hand')handFirst=Math.floor(sel.i/5)*5
 if(handFirst>=b.hand.length)handFirst=0
 return b.hand.slice(handFirst,handFirst+5)
}
function roomAction(a,i){
 switch(a){
  case 'music':case 'ambient':data[a]=data[a]===false;save();soundReady();screen==='battle'?pause():settings();break
  case 'fireplace':restByFire();break
  case 'logs':modal.close();sfx('fire');burst(find('fireplace'),'fire');motion(app.querySelector('.hearthGlow'),[{opacity:1,scale:1.55},{opacity:.75}],1700);break
  case 'backs':backList();break
  case 'wear':if(!i||port(i-1).outlaw){world().back=i;save();modal.close();say('Рубашка выбрана')}break
  case 'nextHand':{
   sel=null;handFirst=handFirst?0:5;board()
   motion(app.querySelector('.hand'),[{translate:(handFirst?22:-22)+'px 0',opacity:.36},{}],210)
   break
  }
  case 'returnHand':spread(data.fight);break
  default:return false
 }
 return true
}
function rarityName(c){return rarities[grade(c)]}
function smallRule(c){
 if(c.charter)return 'Печать'
 if(c.heirloom)return 'Реликвия'
 if(c.secret)return 'Тайна'
 if(c.royal)return 'Легенда'
 return ({bow:'Стрелок',guard:'Страж',rush:'Натиск',grow:'Рост',pack:'Стая',draw:'Добор',pie:'Лечение',heal:'Лечение',camp:'Костёр',call:'Усиление',fire:'Стрела',ice:'Мороз',chain:'Цепь',forest:'Лес',winter:'Зима'})[c.trait]||(!c.h?'Чары':schools[c.family])
}
function feltClass(b){
 return b.saga&&!world().table?' felt mat'+missions[b.m].r:''
}
const countIn=(list,id)=>list.filter(v=>v===id).length
function reveal(id){
 const c=cards[id]
 return c?'<div class="revelation tier'+grade(c)+'"><small>'+rarityName(c)+' · '+schools[c.family]+'</small><p>'+c.desc+'</p>'+(countIn(data.deck,id)<limit(id)?button('giftSwap:'+id,'Взять в колоду'):'<small>Уже в колоде</small>')+'</div>':''
}
function expeditionBonus(r,deck=data.deck){
 const local=new Set(deck.filter(id=>cards[id].realm===r).map(id=>cards[id].face)).size
 const clan=Math.max(...schools.map((_,f)=>deck.filter(id=>cards[id].family===f).length))
 return '<details class="crewBoost"><summary>Подготовка · '+(local>=3?'✦ ':'')+'местные '+local+'/3 · '+(clan>=10?'✦ ':'')+'школа '+clan+'/10</summary><p>Три разных местных бойца в колоде дают 3 брони и одну карту в начале боя. Формы одного бойца считаются вместе. Десять карт одной школы дают один дублон.</p></details>'
}
function worldTouch(b){
 const r=missions[b.m].r,el=find('scenery')
 const reactions=['Из воды выпрыгнула серебряная рыбка.','Пахнет печёными яблоками.','Тень сдвинулась на одно деление.','Тихо поёт китёнок.','Дважды звякнул почтовый колокольчик.','В кузнице проснулась гроза.','С рукава слетела снежинка.','В тумане отозвалось эхо.','С мельницы сыплется лунная мука.','Под янтарём дрогнуло крыло.','Над перевалом кружит стая.','В воде зажглась ещё одна звезда.']
 const type=['ice','leaf','coins','ice','coins','fire','ice','leaf','coins','fire','ice','coins'][r]
 flourish(el,type);burst(el,type,17);say(reactions[r])
 if(soundReady()){const f=tunes[r][0];tone(f*2,f*3,f*4)}
}
