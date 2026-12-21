'use strict'
// A short first voyage. "Открыть всё сразу" always bypasses gradual disclosure.
function voyageStage(){
 if(data.allPlaces||data.lessonState!=='done')return 3
 return Math.min(3,Math.max(world().victories,totalLegs()))
}
function chapterDock(action){
 const dock=document.createElement('nav')
 dock.className='chapterDock'
 dock.innerHTML=button('focusQuest',sigil('deck')+'<small></small>','questName')+action
 app.classList.add('portPage')
 app.append(dock)
 if(voyageStage()<3){
  const n=voyageStage()
  const map=app.querySelector('.fieldMap')
  map.classList.add('firstPort','step'+n)
  const guide=['После первой победы откроются три городские истории.','Ещё одна победа откроет ярмарку.','Ещё одна победа откроет подземелье и дуэль.'][n]
  map.insertAdjacentHTML('beforeend','<div class="portGuide">'+guide+button('allPlaces','Открыть всё сразу')+'</div>')
 }
}
// Preserve only navigation between panels. Mutating actions always rebuild the affected panel.
const panelHistory=[]
const nestedPanels=new Set(['stock','discard','curve','build','welcome','prizes','illustration','examPage','wishes','view','stack','realmFilter','readLetter','blueprint','schoolCraft','medalWorld','guide','lessonSkip','fieldGuide','backs','journal','menagerie','trophyHall','secretTracks','letters','gearList','young','stories','notes','craftRoom','postbook','captain','levels'])
let openingPanel=''
function keepPanel(){
 if(!modal.open)panelHistory.length=0
 else if(nestedPanels.has(openingPanel)){
  panelHistory.push({nodes:[...modal.childNodes],kind:modal.className,y:modal.scrollTop})
  if(panelHistory.length>6)panelHistory.shift()
 }
 openingPanel=''
}
function closePanel(){
 const parent=panelHistory.pop()
 if(!parent){modal.close();return}
 modal.className=parent.kind
 modal.replaceChildren(...parent.nodes)
 modal.scrollTop=parent.y
}
let townBack='home'
function logAction(a,i){
 openingPanel=a
 if(a==='illustration'&&modal.open&&cards[i]){
  pop('<div class="folioArt">'+art(i)+'</div><h2>'+cards[i].name+'</h2>'+button('close','К карте','artLink'),'artViewer')
  return true
 }
 if(a==='guild'&&!modal.open)townBack=screen==='map'?'map':'home'
 if(a==='close'&&modal.open){closePanel();return true}
 if(['kit','stacks','tactics','vows','workshop','atFire','fireplace','construct','fitRoom','writeStack','forgeWild','tradeHere','replyVisit'].includes(a))panelHistory.length=0
 if(a==='captain'){captainPage();return true}
 if(a==='avatar'&&portraitsToChoose.includes(i)){
  cabinLog().face=i;save();captainPage();return true
 }
 if(a==='allPlaces'){
  if(screen==='saga'){data.allPlaces=true;save();island(chronicle().at);portDetails(true)}
  else pop('<h2>За дверью</h2>'+button('chest','Трофеи')+button('beyond','Особые рейсы')+button('modes','Кубок и испытания')+'<p>Новые места появляются после побед. Можно открыть все указатели на карте уже сейчас.</p>'+button('openSigns','Показать все места','gold'),'places')
  return true
 }
 if(a==='openSigns'){
  data.allPlaces=true;save();home();act('quarters')
  return true
 }
 if(a==='focusQuest'){
  portDetails(!app.classList.contains('exploring'))
  return true
 }
 if(a==='resumeRoute'){island(i);return true}
 if(a==='gift'&&screen==='library'&&!world().gift){
  const w=world()
  w.owned.push(...familyIds(i).filter(id=>!limit(id)));w.gift=true;save()
  library()
  pop('<small>Подарок Бруно</small><h2>'+schools[i]+'</h2><p>Карты в альбоме. В твоей колоде осталось '+draft.length+'/30 карт.</p>'+button('close','К черновику','gold')+button('sort:'+i,'Посмотреть подарок'))
  return true
 }
 if(screen==='library'&&['reset','loadStack','clearDraft','cheap','assemble'].includes(a)&&draft.join()!==data.deck.join()&&draft.length){
  pendingDeckAction=[a,i]
  pop('<h2>Заменить черновик?</h2><p>В нём '+draft.length+' карт. Несохранённые изменения пропадут.</p>'+button('close','Оставить как есть','gold')+button('replaceDraft','Заменить'))
  return true
 }
 if(a==='replaceDraft'){
  const action=pendingDeckAction;pendingDeckAction=null
  if(action&&screen==='library'){
   const [key,value]=action
   if(key==='reset'){resetBook();draft=startDeck();filter=-2;library()}
   else if(!bookAction(key,value))campaignAction(key,value)
  }
  return true
 }
 return cabinAction(a,i)
}
let pendingDeckAction=null

// Try each legal one-card substitution against the same deck bonuses as combat.
function deckForecast(id,ids){
 const c=cards[id],peers=[...new Set(ids)].filter(j=>j!==id)
 const match=peers.map(j=>cards[j]).find(d=>
  (d.trait==='guard'&&['grow','bow','pack'].includes(c.trait))||
  (c.trait==='guard'&&['grow','bow','pack'].includes(d.trait))||
  (c.h&&d.trait==='call')||(c.trait==='call'&&d.h))
 const familyCount=ids.filter(j=>cards[j].family===c.family).length
 const tips=[]
 if(match){
  const guard=c.h&&match.h&&[c,match].find(v=>v.trait==='guard')
  tips.push(guard?'Поставь «'+guard.name+'» на фронт, а «'+(guard===c?match:c).name+'» за ним.':'Связка с картой «'+(c.h?c:match).name+'». «Зов стаи» даёт ей +2/+1.')
 }
 const faces=arr=>new Set(arr.filter(j=>cards[j].realm===c.realm&&cards[j].face!=null).map(j=>cards[j].face))
 if(c.realm!=null&&c.face!=null&&faces(ids).size<3&&!faces(ids).has(c.face)){
  const n=faces(ids).size+1
  tips.unshift(n===3?'Третий местный боец даст 3 брони и карту в мире «'+realms[c.realm].name+'».':'«'+realms[c.realm].name+'» · с этой картой '+n+' из 3 разных местных бойцов.')
 }
 if(familyCount===9)tips.unshift('Десятая карта школы «'+schools[c.family]+'» даст дублон в начале боя кампании.')
 function score(deck){
  const f=schools.map(()=>0),places=realms.map(()=>new Set())
  for(const j of deck){
   const v=cards[j];f[v.family]++
   if(v.realm!=null&&v.face!=null)places[v.realm].add(v.face)
  }
  return (fieldKit(deck).vow?70:0)+(Math.max(...f)>=10?45:0)+places.reduce((n,set,r)=>n+(set.size>=3?(r===chronicle().at?30:10):0),0)
 }
 const before=score(ids),pool=peers.map(j=>{
  const d=cards[j],after=ids.slice()
  after[ids.indexOf(j)]=id
  const bonus=score(after)-before
  const diff=Math.abs(c.cost-d.cost)
  const spare=countIn(ids,j)>1
  const weight=bonus*10+(spare?4:0)-(d===match?7:0)-diff*3-(!!d.h!==!!c.h?4:0)
  return {j,bonus,diff,spare,weight}
 }).sort((a,b)=>b.weight-a.weight)
 const first=pool[0]
 if(ids.length===30&&first){
  const reason=first.bonus<0?'может пропасть бонус колоды':first.spare&&!first.diff?'та же цена, останется копия':!first.diff?'та же цена':first.spare?'останется вторая копия':'близкая стоимость'
  tips.push((first.bonus<0?'Осторожно с заменой «':'Можно заменить «')+cards[first.j].name+'» — '+reason+'.')
 }
 return {pool,html:tips.length?'<aside class="deckAdvice"><small>Бруно · совет по колоде</small>'+tips.slice(0,1).concat(tips.length>1?[tips.at(-1)]:[]).map(t=>'<p>'+t+'</p>').join('')+'</aside>':''}
}
function collectionItem(c,have,qty){
 const id=c.id
 const minus=qty?button('minus:'+id,'<span>−</span>×'+qty,'pullCopy').replace('<button','<button aria-label="Убрать одну · '+c.name+' · в колоде '+qty+'"'):''
 const add=qty<have?button('plus:'+id,draft.length===30?'Замена':'+ Взять','takeCopy').replace('<button','<button aria-label="Добавить · '+c.name+'"'):''
 return '<div class="entry '+(!have?'unseen':'')+'">'+card(id,'view:'+id)+
  (!have?'<i class="lockedCard">'+sigil('lock')+'</i>':compareId!==null?'':'<footer class="copyBar">'+minus+add+'</footer>')+'</div>'
}
function handFace(id,action,state){
 const c=cards[id],face=card(id,action,state)
 if(!c.path)return face
 const name=c.name.slice(0,-ranks[c.path].length)
 return face.replace('>'+c.name+'</b>','>'+name+'</b><i class="pathTag">'+(c.path===1?'Ветер':'Дом')+'</i>').replace('<button','<button aria-label="'+c.name+'"')
}
function fitNames(){
 for(const label of app.querySelectorAll('.hand .card b')){
  label.style.removeProperty('overflow-wrap')
  label.style.removeProperty('font-size')
  if(label.scrollWidth>label.clientWidth+1&&label.innerText.length>9&&!label.innerText.includes(' ')){
   label.style.overflowWrap='anywhere'
   label.style.textWrap='balance'
  }
  if(label.scrollHeight<=label.clientHeight+1&&label.scrollWidth<=label.clientWidth+1)continue
  let size=parseFloat(getComputedStyle(label).fontSize)
  while(size>8&&(label.scrollHeight>label.clientHeight+1||label.scrollWidth>label.clientWidth+1)){
   if(size<9)label.style.overflowWrap='anywhere'
   size-=.25;label.style.setProperty('font-size',size+'px','important')
  }
 }
}
window.addEventListener('resize',()=>{if(screen==='battle')requestAnimationFrame(fitNames)})


// Cabin keepsakes belong to the same local save as furniture and expedition progress.
const fittings=[
 ['Тёплый плед','Шерстяной плед на кресле у окна.',12,'tent'],
 ['Зимний сад','Папоротник у правого края окна.',18,'leaf'],
 ['Витраж','Цветное стекло и латунный переплёт.',22,'moon'],
 ['Ковёр морехода','Тканая дорожка на стол.',15,'map'],
 ['Медная шарманка','Нажми на шкатулку у окна, чтобы сменить мелодию.',20,'wheel'],
 ['Морское ухо','Приложи ракушку к уху. Каждый раз слышно другой берег.',16,'moon'],
 ['Янтарный светляк','Коснись крыльев, чтобы согреть каюту мягким светом.',24,'flame']
]
const cabinVisits=[
 [27,'Письмо с севера','Сова протягивает мокрый конверт. Внутри всего два слова: «У нас зацвело». К бумаге прилип крошечный синий лепесток.','Подсушить у огня','В тепле лепесток расправился, и Бруно вклеил его в судовой журнал.'],
 [1102,'Пирог на двоих','У Бруно осталось тесто, и он вырезал из него два маленьких корабля: «Куда поплывёт твой?»','К первой звезде','На твоём кораблике теперь мачта из корицы.'],
 [1101,'Песенка из ящика','Три тихие ноты, пауза, ещё три. На крышке ящика в такт подскакивает старая монетка.','Подхватить мелодию','На последней ноте изнутри кто-то тихонько хлопнул.'],
 [78,'Ночной гость','За окном торчит нос выдры. В обмен на чашку горячей воды она предлагает показать секретный морской узел.','Поставить чайник','Теперь из верёвочки на кружке можно за секунду связать крошечного кита.'],
 [19,'Нитка от паруса','Нитка из старого паруса зацепилась за пуговицу. На ней качается целая флотилия бумажных кораблей.','Распахнуть окно','Последний кораблик дважды поклонился, прежде чем исчезнуть в облаках.'],
 [1099,'Чашка с секретом','В кофейной гуще виден крошечный остров. Бруно бережно ставит на берег крошку сахара.','Подождать немного','Из-за сахарной горы поднимается парус. Остров сегодня обитаем.'],
 [4,'Отставшая тень','На столе лежит птичья тень. Её хозяйка уже скрылась за горизонтом.','Посветить фонарём','Тень соскользнула с края стола и догнала стаю.'],
 [12,'Чужие следы','На полу мука и цепочка крохотных лап. Следы ведут к банке с вареньем.','Оставить ложку','К утру ложка вымыта. На ней красуется узелок из травы.']
]
function cabinLog(){
 const h=hearth()
 return h.logbook??={owned:[],shown:[],name:'Великая охота',history:[]}
}
function cabinVisit(){
 const l=cabinLog(),w=world()
 if(!w.victories&&!totalLegs())return null
 if(l.visit&&!l.visit.read)return l.visit
 if(l.visit?.day!==w.day){
  const pool=cabinVisits.map((_,i)=>i).filter(i=>i!==l.visit?.id)
  l.visit={day:w.day,id:pool[Math.floor(Math.random()*pool.length)]}
  save()
 }
 return l.visit
}
function dressCabin(){
 const l=cabinLog(),v=cabinVisit()
 const titles=app.querySelector('.galleyTitle')
 titles.querySelector('h1').textContent=l.name


 const decor=l.shown.filter(i=>i<4)
 if(hearth().built.includes(1)&&!decor.includes(1))decor.push(1)
 app.querySelector('.galleyPlate').innerHTML=decor.map(i=>'<i class="swatch furnish'+i+'"></i>').join('')
 if(v&&!v.read)app.insertAdjacentHTML('beforeend',button('visitor','<i></i><span>Весточка</span>','post'))
 app.querySelector('.pet')?.classList.add('nest')
 dressShelf(l)
 const view=app.querySelector('.cabinView')
 for(const el of app.querySelectorAll('.post,.fern,.curios,.quilt'))view.append(el)

}
function furnishings(i=0){
 const l=cabinLog(),[title,text,price]=fittings[i],owned=l.owned.includes(i),placed=l.shown.includes(i)
 const next=dir=>'roomBrowse:'+((i+dir+fittings.length)%fittings.length)
 const mock=l.shown.filter(j=>j!==i).concat(i)
 const item=j=>j<4?'<i class="swatch furnish'+j+'"></i>':'<i class="collectible furnish'+j+'">'+objectArt(j+1)+'</i>'
 pop('<div class="roomStage"><div class="roomImage inspect'+i+'">'+mock.map(item).join('')+fireflies(7)+'</div></div>'+
  '<div class="roomControls"><small>Интерьер · '+(i+1)+' / '+fittings.length+' · '+data.coins+' монет</small>'+
  '<div class="roomCarousel">'+button(next(-1),'‹','roomPrev')+'<h2>'+title+'</h2>'+button(next(1),'›','roomNext')+'</div>'+
  '<p>'+text+'</p>'+button('fitRoom:'+i,owned?(placed?'Убрать':'Поставить'):'Купить за '+price+' <i class="coin" role="img" aria-label="монет"></i>','gold',!owned&&data.coins<price)+
  '<div class="roomIndex">'+fittings.map((row,k)=>button('roomBrowse:'+k,sigil(row[3]),k===i?'wearing':'roomOption').replace('<button','<button aria-label="'+row[0]+'"')).join('')+'</div>'+
  '<details><summary>Имя корабля и обустройство</summary><label>Имя корабля<input id="boatName" maxlength="18"></label>'+button('renameShip','Сохранить имя')+
  button('workshop','Стол и питомцы')+button('atFire','Постройки')+button('postbook','Памятные дни')+'</details></div>','room tailor')
 document.querySelector('#boatName').value=l.name
}
function cabinAction(a,i){
 switch(a){
  case 'furnish':furnishings();break
  case 'roomBrowse':if(fittings[i])furnishings(i);break
  case 'renameShip':{
   const name=safeName(document.querySelector('#boatName').value.trim()).slice(0,18)
   if(!name)return true
   cabinLog().name=name;save();home();sfx('bell');break
  }
  case 'fitRoom':{
   if(!fittings[i])break
   const l=cabinLog(),price=fittings[i][2]
   if(!l.owned.includes(i)){
    if(data.coins<price)break
    data.coins-=price;l.owned.push(i)
   }
   if(l.shown.includes(i))l.shown=l.shown.filter(j=>j!==i)
   else l.shown.push(i)
   save();home();act('quarters');sfx('place');break
  }
  case 'visitor':{
   const v=cabinVisit()
   if(!v||v.read)break
   const [id,title,text,label]=cabinVisits[v.id]
   pop('<div class="portrait">'+art(id)+crest('mariner')+'</div><small>На борту · день '+v.day+'</small><h2>'+title+'</h2><p>'+text+'</p>'+button('replyVisit',label,'gold')+button('close','Позже'));break
  }
  case 'replyVisit':{
   const v=cabinVisit()
   if(!v||v.read)break
   const [id,title,,,ending]=cabinVisits[v.id]
   v.read=true;data.coins+=3
   const l=cabinLog()
   l.history=[{id:v.id,day:v.day},...l.history.filter(x=>x.id!==v.id)]
   save();home();tone(392,523,659)
   pop('<small>В журнале · +3 монеты</small><h2>'+title+'</h2><p>'+ending+'</p>'+button('close','В каюту','gold'));break
  }
  case 'postbook':{
   const h=cabinLog().history
   pop('<h2>Памятные дни</h2><p>Истории на борту · '+h.length+' / '+cabinVisits.length+'</p>'+
    (h.length?h.map(({id,day})=>'<section class="pageNote"><small>День '+day+'</small><h3>'+cabinVisits[id][1]+'</h3><p>'+cabinVisits[id][2]+'</p><p>'+cabinVisits[id][4]+'</p></section>').join(''):'<p>После первой победы проверь почту у окна.</p>')+button('close','Закрыть'));break
  }
  default:return false
 }
 return true
}
function trophyShelf(){
 const trophies=realms.filter(w=>port(w.r).step===17)
 if(!trophies.length)return ''
 const ids=trophies.slice(-3).map(w=>w.r)
 return '<aside class="keepsakes">'+ids.map(r=>button('medalWorld:'+r,art(700+r)+'<i></i>','plinth').replace('<button','<button aria-label="Трофей · '+realms[r].name+'"')).join('')+'</aside>'
}


// The legend's sign, counter and attack are all driven by the current world.
const omens=[
 ['Большая вода','sails','#7ad1e8','ice',196],['Корни предков','bone','#cddeb0','thorn',165],
 ['Медный жар','flame','#ffb46f','fire',220],['Обратная волна','moon','#8acde9','ice',174],
 ['Клич каравана','shield','#e4bf88','coins',247],['Громовой молот','wheel','#a1bfff','ice',131],
 ['Узел судеб','leaf','#9ae3cc','leaf',294],['Зеркало имён','eye','#d1b3ff','ice',185],
 ['Жатва луны','moon','#ffe397','heal',262],['Янтарный зов','paw','#ffbc65','fire',156],
 ['Горный шквал','wing','#d2eefc','ice',233],['Последний отлив','book','#d7cdeb','heal',147]
]
function presentWorld(b,m,start){
 const label=app.querySelector('.enemyName small')
 const legendary=b.saga&&m.k===legend
 const major=colossus(b.m)
 app.classList.toggle('guardianBattle',major&&!legendary)
 if(!b.saga){
  app.style.removeProperty('--omen')
  if(start&&major)bossEntrance(b,m)
  return
 }
 const [name,sign,color]=omens[m.r]
 app.style.setProperty('--omen',color)
 app.classList.toggle('lordBattle',legendary)
 // Pass 9: the legend looms over the whole field, not only in the cameo.
 if(legendary&&start&&!app.querySelector('.legendShadow'))app.querySelector('.arena')?.insertAdjacentHTML('beforebegin','<div class="legendShadow" aria-hidden="true">'+art(b.saltArt??m.id)+'</div>')
 if(!legendary)app.querySelector('.legendShadow')?.remove()
 if(legendary){
  const n=3-b.turn%3
  label.innerHTML=sigil(sign)+(n===3?intent(b).label:intent(b).label+' · '+name+' через '+n+(n===1?' ход':' хода'))
  label.title=lords[m.r]+' Сорви приём · '+counterWays[m.r][0]
 }
 if(!start)return
 const prop=app.querySelector('.edgeProp')
 if(!world().ship.includes(3))prop.innerHTML=sigil(sign)
 if(major)bossEntrance(b,m)
}
function bossEntrance(b,m){
 if(reduced()||b.turn!==1||b.played)return
 const legendFight=b.saga&&m.k===legend
 const [name,sign,color,,pitch]=b.saga?omens[m.r]:omens[cold(b.m)?10:1]
 const clue=legendFight?name+' · '+counterWays[m.r][0]:b.saga?'Вторая фаза · '+signal(m)[0]:m.rule
 const el=document.createElement('aside'),ms=legendFight?2400:b.saga?1850:1300
 el.className='lordEntrance'
 el.style.setProperty('--omen',color)
 el.innerHTML='<div class="lordView">'+(b.saga?panorama(m.r,true):'')+'</div>'+
  '<div class="sealPortrait">'+art(b.saltArt??m.id)+sigil(sign)+'</div>'+
  '<div class="proclamation"><small>'+(b.saga?m.zone:m.name)+'</small><h2>'+(b.saga?battleTitle(b):titleOf(m.id))+'</h2><p>'+clue+'</p></div>'
 app.append(el)
 // The medallion lands on the actual boss position in either orientation.
 const seal=el.querySelector('.sealPortrait'),at=center(seal),to=center(app.querySelector('.boss .cameo'))
 const angle=(m.r??b.m)%2?1:-1
 timed(seal,[pose(0,travel(0,26,.55,angle*18)),pose(.19,travel(0,0,1.04)),pose(.72,'none',dashEase),
  pose(.95,travel(to.x-at.x,to.y-at.y,to.w/at.w)),pose(1,travel(to.x-at.x,to.y-at.y,to.w/at.w),liftEase,0)],ms)
 timed(el.querySelector('.lordView'),[{transform:'scale(1.13)'},{transform:'scale(1)'}],ms)
 timed(el,[{opacity:0},{offset:.1,opacity:1},{offset:.72,opacity:1},{opacity:0}],ms,0,true)
 el.addEventListener('click',()=>el.remove())
 if(soundReady())for(const [j,x] of [1,1.5,2].entries())note(pitch*x,.13,1.4,j*.17,'triangle',.98,.08)
}
function chapterSound(i){
 if(data.ambient===false||!soundReady())return
 if(i===1){
  for(const t of [0,.24,.64]){note(153,.23,.17,t,'triangle',.47);hiss(600,.08,.2,t)}
  note(510,.045,1.1,.8,'sine',1.45,.12)
 }else{
  hiss(350,1.8,.18)
  note(168,.055,1.4,.15,'triangle',.72,.23)
 }
}


const portraitsToChoose=[1101,2,6,5,14,19]
function captainPage(){
 const id=cabinLog().face??1101
 pop('<small>Личный знак</small><h2>Портрет охотника</h2><p>Этот портрет появится у твоего здоровья в бою. Выбор можно поменять в настройках.</p>'+
 '<div class="faces">'+portraitsToChoose.map(j=>button('avatar:'+j,art(j)+(j===id?sigil('mark'):''),'face'+(j===id?' picked':'')).replace('<button','<button aria-label="'+(j===1101?'Капитан':cards[j].name)+'" aria-pressed="'+(j===id)+'"')).join('')+'</div>'+button('close','Готово','gold'))
}
function sceneAfter(m){
 const picture=app.querySelector('article > .art')
 if(!picture||m.r==null)return
 const scene=document.createElement('section')
 scene.className='harbourScene'
 scene.innerHTML=panorama(m.r,m.k>=12)
 picture.replaceWith(scene)
 scene.append(picture)
 if(data.ambient!==false&&soundReady()){
  const pitch=omens[m.r][4]
  note(pitch,.07,1.3,0,'triangle',1,.14)
  note(pitch*1.5,.06,1.6,.33,'sine',1,.15)
 }
}


// Pass 9: a legend's defeat is a moment. The seal cracks and fades before the scene or result opens; a tap skips it.
function legendFall(b){
 const m=missions[b.m]
 if(b.fell||reduced()||!b.saga||m.k!==legend||b.result!=='win'||!document.querySelector('#app .arena')){finish();return}
 b.fell=true
 const el=document.createElement('aside')
 el.className='legendFall'
 el.innerHTML='<div class="fallSeal">'+art(b.saltArt??m.id)+'<i class="crack"></i></div><div class="fallWords"><small>'+(m.zone||'')+'</small><h2>'+(b.tamed?'Легенда приручена':'Легенда повержена')+'</h2><p>'+battleTitle(b)+'</p></div>'
 app.append(el)
 let done=false
 const go=()=>{if(done)return;done=true;el.remove();finish()}
 el.addEventListener('click',go)
 setTimeout(go,2300)
}
