'use strict'
// Use the same board, input, animation and combat as a regular match. The
// checkpoint is the committed game state. Transient selections need not persist.
function firstLesson(){
 return !data.lessonState&&!data.wins.length&&!totalLegs()&&world().day===1&&!world().run&&!world().gift
}
function startLesson(picked=null){
 if(data.fight&&!data.fight.lesson)return
 const b=newFight(0,startDeck(),{lesson:true,practice:true,boss:7,bonusHp:-10})
 b.hand=[3,8,1,5]
 b.deck=[2,4,0,6]
 data.fight=b;data.intro=2;sel=null
 save();board(b,false,picked)
}
function lessonCue(b){
 if(b.turn===1){
  if(b.team[2])return [['end'],'Бойцу нужен ход, чтобы освоиться. Нажми «Конец хода».']
  if(sel?.kind==='hand')return [['ally:2'],'Перетащи Побег в светлый круг или коснись круга.']
  return [['hand:0'],'У Бруно 7 ♥. Выбери «Побег» за 1 энергию.']
 }
 if(b.turn===2){
  if(b.enemy[2])return sel?.kind==='ally'?
   [['enemy:2'],'Нажми на бойца врага. Твой Побег ударит на 2 и получит 1 в ответ.']:
   [['ally:2'],'Побег вырос. Зелёный ободок значит, что он готов. Выбери его.']
  if(b.spells)return [['end'],'У вожака осталось 3 здоровья. Заверши ход, чтобы пополнить энергию.']
  if(sel?.kind==='hand')return [['enemy:-1'],'Нажми на портрет вожака вверху. Стрела снимет 4 здоровья.']
  return [['hand:0'],'Линия свободна. Потрать 2 энергии на чары «Огненная стрела».']
 }
 if(sel?.kind==='hand')return [['ally:1'],'Поставь волка рядом с Побегом. Натиск позволяет атаковать сразу.']
 if(sel?.kind==='ally')return [['enemy:-1'],'Линия свободна. Ударь по портрету вожака, чтобы победить.']
 if(b.team[1])return [['ally:1','ally:2'],'Натиск! Оба бойца готовы. Выбери любого для последнего удара.']
 return [['ally:2','hand:0'],'Добей вожака выросшим Побегом или вызови волка с натиском.']
}
function coach(b,moving){
 app.classList.add('learning')
 const [actions,tip]=lessonCue(b)
 const hintBox=app.querySelector('.hint')
 hintBox.setAttribute('aria-live','polite')
 if(!moving)hintBox.querySelector('span').textContent=tip
 const divider=app.querySelector('.tact')
 divider.innerHTML=cookPortrait()+'<span>Бруно · урок '+Math.min(3,b.turn)+'/3</span>'
 divider.dataset.do='lessonHelp'
 app.querySelector('.end small').textContent=''
 for(const node of app.querySelectorAll('.slot,.hand .card,.skill,.end,.boss,.piles button,.edgeProp')){
  const wanted=!moving&&actions.includes(node.dataset.do)
  if(wanted)node.classList.add('teachHere')
  else if(!moving&&!node.classList.contains('lift')){
   node.classList.remove('target')
   node.classList.add('waiting')
  }
 }
}
function lessonHelp(){
 const b=data.fight
 pop('<small>Бруно · урок '+b.turn+'/3</small><h2>'+['Первый боец','Обмен ударами','Последний удар'][b.turn-1]+'</h2><p>'+lessonCue(b)[1]+'</p><p>'+
 ['Чтобы победить, снизь здоровье вожака до нуля. Твоя половина поля внизу. Клетки у середины — передний ряд. Бойцы закрывают путь к твоему портрету. Карты берутся из колоды автоматически.',
 'Жёлтая цифра на бойце показывает силу, красная — здоровье. В ближнем бою удар получают оба. Заклинания срабатывают сразу.',
 'Чтобы победить, снизь здоровье вожака до нуля. По свободной линии можно бить прямо в портрет. Стрелки могут делать это и из тыла.'][b.turn-1]+'</p>'+
 button('close','Продолжить','gold')+button('lessonSkip','Пропустить обучение'))
}
function lessonAction(command){
 if(command==='lessonStart'){startLesson();return true}
 const b=data.fight
 if(!b?.lesson||screen==='result'&&(command==='captain'||command.startsWith('avatar:')))return false
 if(command==='lessonHelp'){lessonHelp();return true}
 if(command==='lessonSkip'){
  pop('<h2>Пропустить обучение?</h2><p>Повторить урок можно в настройках каюты.</p>'+button('close','Продолжить урок','gold')+button('lessonHome','Пропустить'))
  return true
 }
 if(command==='lessonHome'||command==='lessonHunt'){
  data.lessonState=data.lessonState||'skipped';data.fight=null;save()
  if(command==='lessonHunt')island(0)
  else home()
  return true
 }
 if(['pause','close','sound','music','ambient','speed','cancel','guide'].includes(command)||lessonCue(b)[0].includes(command))return false
 const tip=app.querySelector('.hint')
 if(tip&&!reduced())motion(tip,[{filter:'brightness(1.28)',scale:1.04},{}],240)
 return true
}
function lessonWon(){
 data.lessonState='done';save()
 show('cinema dialogue lessonLaurel','<div class="openingArt">'+scenePlate('flight',0)+fireflies(10)+'</div>'+
  '<div class="stageNav"><small>Первая победа</small></div><section class="subtitle"><h1>Бруно</h1><p>Сдаюсь! Гляди на крышу — у зимородка в клюве номерок из моей булочной! Я помню, кому его выдал…</p><div class="replies">'+
  button('lessonHunt','Догнать Зимородка'+sigil('arrow'),'answer')+button('lessonHome','В каюту'+sigil('arrow'),'answer')+'</div></section>')
 screen='result'
 tone(330,494,660,830)
}
