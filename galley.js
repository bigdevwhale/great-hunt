'use strict'
// Enamel and brass marks for the ship's destinations.
const shipMarks=[
 ['M4 10Q14 5 24 13Q34 5 44 10V39Q35 35 24 42Q13 35 4 39Z','M24 13V42M8 14V33L20 36M40 14V33L28 36','M15 16L19 23L15 29L11 23Z'],
 ['M7 9L29 4L37 36L14 41Z','M19 11L41 14L37 44L15 41Z','M30 18L35 28L27 36L23 26Z'],
 ['M14 23L7 20Q8 26 15 28L20 41L24 44L28 41L33 28Q40 26 41 20L34 23L29 20H19Z','M18 21C10 15 17 10 14 4M14 17Q4 17 4 6M10 15L9 8M30 21C38 15 31 10 34 4M34 17Q44 17 44 6M38 15L39 8M16 28L20 31M32 28L28 31','M21 37H27L24 40Z'],
 ['M3 32Q24 35 45 30L36 39H11ZM24 6V29H6Q20 21 24 6Z','M28 11V28L41 26ZM6 43Q13 40 20 43T34 43L42 42','M24 4L37 7L24 10Z'],
 ['M4 23Q3 10 13 10H35Q45 10 44 23V39H4Z','M5 22H43M11 39V20Q11 12 16 10M37 39V20Q37 12 32 10M8 34H40','M19 20H29V27L24 31L19 27Z'],
 ['M23 43C6 42 3 28 14 15C13 20 15 22 17 23C23 17 26 12 23 4C35 11 36 18 34 23L39 18C47 35 35 43 23 43Z','','M24 42Q13 38 21 30L23 35Q27 30 27 25Q36 38 24 42Z'],
 ['M5 16L15 6L20 9L24 6L37 19L33 23L40 30L35 35L27 28L24 30L12 18Z','M17 25L4 39L9 44L23 30M29 9L38 4L44 10L39 17','M14 10L24 20L20 24L10 14Z'],
 ['M4 24L24 6L44 24L40 25V41H8V25Z','M4 24L24 14L44 24M11 17V8H16V13M21 41V29Q26 23 31 29V41','M12 27H17V34H12Z'],
 ['M24 7A17 17 0 1 1 23.99 7Z','M24 3V11M24 37V45M3 24H11M37 24H45M14 34L19 19L34 14L29 29Z','M14 34L19 19L29 29Z']
]
function galleyArt(i){
 const [shape,lines,inlay]=shipMarks[i]
 return '<svg class="shipMark" viewBox="0 0 48 48" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="#204743" aria-hidden="true"><path d="'+shape+'"/><path d="'+lines+'"/><path fill="#d4572c" stroke="#ffd28c" d="'+inlay+'"/></svg>'
}
function cookPortrait(){return '<i class="art newCook"></i>'}
function hearthButton(cmd,i,name){
 return button(cmd,galleyArt(i)+'<span>'+name+'</span>','portButton object'+i)
}
function cabin(){
 const w=world(),s=chronicle(),next=port(s.at).step<17?s.at:realms.findIndex(x=>accessible(x.r)&&port(x.r).step<17)
 const rank=1+Math.floor(w.victories/5),stage=voyageStage()
 const action=next<0?'Выбрать финал':totalLegs()?'Продолжить':'Начать путь'
 const chapter=next<0?'Двенадцать дверей':'Глава '+(next+1)+' &nbsp;·&nbsp; '+Math.min(legs,legsDone(next)+1)+' / '+legs
 const nav=hearthButton('atlas',8,'Миры')+hearthButton('album',0,'Альбом'+(lodge().packs?' · '+lodge().packs:''))+hearthButton('map',2,'Вылазки')+
  hearthButton('workshop',6,'Мой стол')+hearthButton('fireplace',5,'У очага')+hearthButton('furnish',7,'Интерьер')+
  (stage>=2?hearthButton('beyond',3,'Рейсы'):'')+(stage>=1?hearthButton('chest',4,'Трофеи'):'')+
  (stage<3?hearthButton('allPlaces',1,'Показать все места'):'')
 const draw=[...new Set(data.deck)].slice(0,3)
 const deck=button('deck','<div class="fanPreview" aria-hidden="true">'+draw.map(id=>card(id)).join('')+'</div><span>Моя колода</span>','drawDeck')
 const voyage='<div class="passage"><small>'+chapter+'</small>'+
  (next<0?'':'<h2>'+realms[next].name+'</h2>')+
  button(next>=0?'resumeRoute:'+next:'finals',action,'toSea ember')+'</div>'
 const corners=button('quarters',sigil('wheel')+'<span>Меню</span>','corner')+
  button('storyMenu','<span>Сюжет</span>','logObject')+button('worlds','<span>Миры</span>','compassObject')
 const painting='<div class="galleyPlate"></div><div class="hearthGlow"></div>'
 const heading='<div class="galleyMast">'+
  button('guild',captainMedal()+'<b>'+rank+(w.gift&&!w.rewards.length?'':' ✦')+'</b>','guildFace').replace('<button','<button aria-label="Гильдия · уровень '+rank+'"')+
  '<div class="galleyTitle"><small>День '+w.day+' в пути</small><h1>Великая охота</h1></div>'+
  button('settings',sigil('wheel'),'rimButton')+'</div><div class="shipCoins">'+icon(8)+data.coins+'</div>'
 const cup=button('coffee',art(1099)+'<i></i><i></i><i></i>','steamCup').replace('<button','<button aria-label="Кофе Бруно"')
 const speak=button('bruno','<span>'+cookPortrait()+'</span><i>•••</i>','talkBear').replace('<button','<button aria-label="Вечер у Бруно"')
 show('home galley'+night(),'<div class="cabinView">'+painting+heading+cup+speak+
  '<div class="cabinShelf">'+homeDisplay()+trophyShelf()+'</div>'+
  '<div class="cabinProps">'+trinkets()+'</div>'+objectButton(lodge().pet,'pet')+'</div>'+
  '<div class="departure"><div class="seaDesk">'+fireflies()+'<i class="lanternLight"></i></div>'+corners+voyage+deck+'</div>'+
  '<div class="shipMenu"><div class="ports">'+nav+'</div>'+button('table','Вернуться к столу','leaveMenu')+'</div>')
 screen='home'
 for(const i of hearth().built)app.classList.add('project'+i)
 dressCabin()
 if(app.querySelector('.post'))app.querySelector('.corner').classList.add('newMail')
}
const watchCards=[0,1,2]
const watchAnswers=[
 'Барсук встал у трапа. Слышишь скрип? Уже подпирает дверь бочкой.',
 'Волк взял след прямо с палубы. Видишь, как он смотрит на маяк?',
 'Лучница поднялась на мачту. Говорит, на маяке нам кто-то машет.'
]
let berth=1
function watchStart(){
 const log=cabinLog()
 berth=log.watchDay===world().day&&watchCards.includes(log.watch)?log.watch:1
 show('galley watchScene','<div class="cabinView"><div class="galleyPlate">'+scenePlate('flight',3)+'</div>'+
  '<div class="galleyMast">'+button('home',sigil('arrow'),'rimButton returnShip').replace('<button','<button aria-label="В каюту"')+
  '<div class="galleyTitle"><small>День '+world().day+' в пути</small><h1>Вечер у Бруно</h1></div>'+
  button('watchLog',sigil('book'),'rimButton').replace('<button','<button aria-label="Разговор с Бруно"')+'</div>'+
  button('coffee','<div class="drink"><i></i><i></i><i></i></div>','paintedCup').replace('<button','<button aria-label="Кофе"')+'</div>'+
  '<div class="cabinDesk"><div class="watchTalk"><small>Бруно</small><p aria-live="polite"></p></div>'+
  '<div class="watchHand">'+watchCards.map(id=>card(id,'watchPick:'+id)).join('')+'</div>'+
  '<div class="watchRule" aria-live="polite"></div>'+button('watchKeep','','ember')+'</div>')
 screen='watch'
 watchUpdate()
}
function watchUpdate(){
 const l=cabinLog(),posted=l.watchDay===world().day&&watchCards.includes(l.watch)
 app.classList.toggle('posted',posted)
 app.querySelector('.watchTalk p').textContent=posted?watchAnswers[berth]:
  totalLegs()?'Скоро стемнеет. Кого оставим на вахте, пока команда ужинает?':'До маяка дойдём к ночи. Кого поставим на первую вахту?'
 app.querySelectorAll('.watchHand .card').forEach((el,i)=>{
  el.setAttribute('aria-pressed',String(i===berth))
  el.disabled=posted&&i!==berth
 })
 app.querySelector('.watchRule').textContent=posted?cards[berth].name+' на вахте':cards[berth].desc
 find('watchKeep').innerHTML=(posted?'Выбрать заново':'Поставить на вахту')+sigil('arrow')
}
function watchAction(a,i){
 if((a==='quarters'||a==='table')&&screen==='home'){
  const open=app.classList.toggle('aboard',a==='quarters')
  if(document.activeElement.matches(':focus-visible'))app.querySelector(open?'.leaveMenu':'.corner').focus({preventScroll:true})
  return true
 }
 if(a==='worlds'){atlas();return true}
 if(a==='bruno'){watchStart();return true}
 if(screen!=='watch')return false
 const l=cabinLog()
 switch(a){
  case 'watchLog':
   pop('<small>Бруно · день '+world().day+'</small><p>«'+cabinLine()+'»</p>'+button('close','К вахте'+sigil('arrow'),'watchClose'),'watchWords');modal.querySelector('.cross').remove();break
  case 'watchPick':
   if(!watchCards.includes(i))break
   if(berth===i){
    const c=cards[i]
    pop('<small>Вечер у Бруно</small><h2>'+c.name+'</h2><div class="full">'+card(i)+'</div><p>'+c.desc+'</p><small>Энергия '+c.cost+' · Атака '+c.a+' · Жизнь '+c.h+'</small>'+button('close','К столу','gold'),'watchSpec')
   }else if(!app.classList.contains('posted')){berth=i;watchUpdate()}
   break
  case 'watchKeep':
   if(app.classList.contains('posted')){delete l.watchDay;delete l.watch}
   else{l.watchDay=world().day;l.watch=berth;sfx('bell')}
   save();watchUpdate();break
  default:return false
 }
 return true
}
