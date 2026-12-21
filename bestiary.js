'use strict'
// Each row corresponds to one illustrated plate. Scripts fire only on play.
// The same identity is retained by both path variants of a traveller.
const scripts=[
 'mark peek|shoal sprint|shell reserve|net hook|dive coin|beacon wall|spark venom|hunt rear|repair shell|coin flight|snare pair|ferry draw|bite hunt|loot spare|bless tide',
 'thorns seed|steal fruit|spring fruit|bones shell|song twig|bite grove|venom seed|root spring|egg flight|carve bones|dig twig|forest fruit|venom hunt|grave mark|snack sprint',
 'heat dodge|sprint shade|water coin|repair sun|hide spare|venom heat|sting shade|bite sun|weave heat|carve repair|flight mark|shield heat|dig coin|flare bless|supply water',
 'cloud ink|dive flight|shell coin|heal tide|flight gale|sprint hook|shock tide|steal coin|heal reserve|egg tide|spare shell|claw wall|shock venom|hunt hook|bite tide',
 'shell slow|leap drop|sprint coin|lamp flight|letter|wall pair|leap mark|venom drop|slow root|song camp|twig pack|heat drop|shell bless|flight leap|steal spare',
 'spark spare|forge fire|dig repair|shock flight|forge wall|shock sprint|climb hook|bite repair|storm flight|egg repair|fire pack|storm hammer|shade mark|heat loot|smelt forge',
 'hide twig|weave seed|mend pair|thread slow|play spare|pack thread|wall mend|thread draw|carve thread|flight cut|shell weave|weave grave|steal thread|repair mend|lamp cut',
 'spirit flight|peek shade|copy draw|hide spirit|wall spirit|grave bless|bones sprint|grave coin|story spirit|peek grave|bite bones|stone spirit|grove spirit|dig bones|mask copy',
 'twig spare|moon leap|mill draw|egg sun|net moon|moon pack|spring moon|mill spare|snack moon|cut sun|dance moon|hammer moon|shade flight|cut hunt|steal moon',
 'repair venom|hide drop|seed spirit|brew shell|egg heat|bite root|lamp seed|bones flight|dig mark|shell root|sting flight|wall grove|venom brew|shell dodge|forest brew',
 'gale peek|hide snack|climb draw|supply wall|snow flight|climb sprint|flight pair|ibex|snow carve|stone leap|snow wall|gale claw|hide snow|hunt flight|climb wall',
 'dig spare|claw shell|dive draw|ferry spirit|heal flight|beacon fire|mark gale|hook wall|dive mark|hunt draw|sprint pack|mask coin|shade loot|tide wall|ferry gale'
]
const actions={
 mark:[4,'пометь сильнейшего врага',(b,u,t)=>{if(t)t.mark=true}],
 peek:[4,'если враг отмечен, возьми карту',b=>{if(foes(b).some(v=>v.mark))draw(b)}],
 shoal:[0,'+1 к атаке за бойца в твоём ряду',(b,u,t,i)=>u.a+=b.team.slice(i&4,(i&4)+4).filter(Boolean).length-1],
 sprint:[0,'в одиночку атакует сразу',(b,u)=>{if(allies(b).length===1)u.ready=true}],
 shell:[10,'получи 2 брони',b=>b.armor+=2],
 reserve:[10,'при 2 брони получи +0/+2',(b,u)=>{if(b.armor>=2)buff(u,0,2)}],
 net:[4,'поставь сеть на первую атаку врага',b=>b.trap='net'],
 hook:[11,'вытяни первого врага из тыла на свободный фронт',b=>{const i=b.enemy.findIndex((v,j)=>v&&j>=4),j=b.enemy.indexOf(null);if(i>=4&&j>=0&&j<4){b.enemy[j]=b.enemy[i];b.enemy[i]=null}}],
 dive:[11,'из тыла добери карту',(b,u,t,i)=>{if(i>3)draw(b)}],
 coin:[11,'возьми дублон',b=>give(b,80)],
 beacon:[3,'исцели всех союзников на 2',b=>allies(b).forEach(v=>heal(v,2))],
 wall:[10,'+0/+2 всему твоему фронту',b=>b.team.slice(0,4).forEach(v=>{if(v)buff(v,0,2)})],
 spark:[8,'1 урон сильнейшему врагу',(b,u,t)=>{if(t)t.h--}],
 venom:[2,'наложи 1 яд на сильнейшего врага',(b,u,t)=>{if(t)t.poison=(t.poison||0)+1}],
 hunt:[4,'3 урона отмеченным врагам',b=>foes(b).forEach(v=>{if(v.mark)v.h-=3})],
 rear:[4,'из тыла удвой свою атаку',(b,u,t,i)=>{if(i>3)u.a*=2}],
 repair:[7,'получи 2 детали',b=>b.parts+=2],
 flight:[4,'если впереди союзник, дай ему +2 к атаке',(b,u,t,i)=>{if(i>3&&b.team[i-4])b.team[i-4].a+=2}],
 snare:[1,'заморозь самого сильного врага',(b,u,t)=>{if(t)t.ice=1}],
 pair:[13,'бойцу в парной клетке +1/+2',(b,u,t,i)=>{const a=b.team[i^4];if(a)buff(a,1,2)}],
 ferry:[11,'поменяй местами ряды в своей линии',(b,u,t,i)=>{if(!b.blocks[i^4])[b.team[i],b.team[i^4]]=[b.team[i^4],u]}],
 draw:[14,'возьми карту',b=>draw(b)],
 bite:[0,'нанеси 2 урона слабейшему врагу',b=>{const v=weakest(b.enemy);if(v)v.h-=2}],
 loot:[11,'за каждого павшего врага получи дублон, до 2',b=>{for(let i=0;i<Math.min(2,b.kills);i++)give(b,80)}],
 spare:[11,'если осталась энергия, +1 к атаке',(b,u)=>{if(b.mana)u.a++}],
 bless:[13,'следующему бойцу +1/+2',b=>{b.inherit[0]++;b.inherit[1]+=2}],
 tide:[1,'врагам на фронте 1 урон',b=>b.enemy.slice(0,4).forEach(x=>{if(x)x.h--})],
 thorns:[5,'поставь шипы на первую атаку',b=>b.trap='thorn'],
 seed:[5,'получи Побег в руку',b=>give(b,3)],
 steal:[11,'за сыгранный дублон возьми карту',b=>{if(b.gold)draw(b)}],
 fruit:[3,'исцели героя на 3',b=>restore(b,3)],
 spring:[5,'другим бойцам Чащи +1/+1',(b,u)=>allies(b).filter(x=>x!==u&&family(x,5)).forEach(x=>buff(x,1,1))],
 bones:[6,'+1/+1 за павшего бойца в сбросе, до трёх',(b,u)=>{const n=Math.min(3,b.discard.filter(id=>cards[id].h).length);buff(u,n,n)}],
 song:[3,'при трёх союзниках возьми карту',b=>{if(allies(b).length>=3)draw(b)}],
 twig:[5,'первому союзнику с ростом +1/+1',b=>{const v=allies(b).find(x=>cards[x.id].trait==='grow');if(v)buff(v,1,1)}],
 grove:[5,'если есть другой боец Чащи, призови Побег',(b,u)=>{if(allies(b).some(x=>x!==u&&family(x,5)))summon(b,3)}],
 root:[5,'сильнейший враг теряет 2 атаки',(b,u,t)=>{if(t)t.a=Math.max(0,t.a-2)}],
 egg:[12,'ускорь спящих на ход или призови Яйцо',b=>{const a=allies(b).filter(x=>x.sleep);if(a.length)a.forEach(x=>advance(b,x));else summon(b,82)}],
 carve:[7,'потрать до 2 деталей на +1/+1 за каждую',(b,u)=>{const n=Math.min(2,b.parts);b.parts-=n;buff(u,n,n)}],
 dig:[11,'если в руке не больше двух карт, добери одну',b=>{if(b.hand.length<=2)draw(b)}],
 forest:[5,'призови Побег',b=>summon(b,3)],
 grave:[6,'верни павшего в руку',b=>revive(b,54)],
 snack:[3,'получи Липовый мёд',b=>give(b,40)],
 heat:[8,'добавь 1 огонь',b=>b.fire++],
 dodge:[14,'при полном здоровье героя +0/+2',(b,u)=>{if(b.hp===30)buff(u,0,2)}],
 shade:[13,'если в руке есть чары, +1/+1',(b,u)=>{if(b.hand.some(id=>!cards[id].h))buff(u,1,1)}],
 water:[9,'получи Живицу',b=>give(b,10)],
 sun:[8,'при пустом запасе энергии нанеси 2 вожаку',b=>{if(!b.mana)b.boss-=2}],
 hide:[0,'из тыла получи +0/+2',(b,u,t,i)=>{if(i>=4)buff(u,0,2)}],
 sting:[2,'1 яд всем врагам',b=>foes(b).forEach(x=>x.poison=(x.poison||0)+1)],
 weave:[13,'добавь наследнику половину своей атаки с округлением вверх',(b,u)=>b.inherit[0]+=Math.ceil(u.a/2)],
 shield:[10,'нанеси вожаку до 4 урона по своей броне',b=>b.boss-=Math.min(4,b.armor)],
 flare:[8,'удвой огонь до 6, сохрани больший запас',b=>b.fire+=Math.min(b.fire,Math.max(0,6-b.fire))],
 supply:[11,'добери две карты при пустой руке',b=>{if(!b.hand.length)draw(b,2)}],
 cloud:[2,'если врагов больше, оглуши сильнейшего',(b,u,t)=>{if(foes(b).length>allies(b).length)t.ice=1}],
 ink:[2,'отравленные враги теряют 1 атаки',b=>foes(b).forEach(x=>{if(x.poison)x.a=Math.max(0,x.a-1)})],
 heal:[3,'если у героя меньше 20 ♥, вылечи 4',b=>{if(b.hp<20)restore(b,4)}],
 gale:[1,'+1 к атаке за каждого врага в тылу',(b,u)=>u.a+=b.enemy.slice(4).filter(Boolean).length],
 shock:[1,'сильнейший враг замёрзнет или получит 3 урона, если уже во льду',(b,u,t)=>{if(t){if(t.ice)t.h-=3;t.ice=1}}],
 claw:[10,'+1 к атаке за каждые 2 брони, до +3',(b,u)=>u.a+=Math.min(3,Math.floor(b.armor/2))],
 slow:[1,'слабейший враг пропускает ход',b=>{const v=weakest(b.enemy);if(v)v.ice=1}],
 leap:[14,'после другой карты атакуй сразу',(b,u)=>{if(b.played)u.ready=true}],
 drop:[9,'получи 1 реагент',b=>reagent(b,1)],
 lamp:[8,'горящему вожаку нанеси ещё 2',b=>{if(b.fire)b.boss-=2}],
 letter:[11,'через два утра получи самую дорогую карту из колоды бесплатно на один розыгрыш',b=>{(b.mail??=[]).push(b.turn+2)}],
 camp:[3,'отряд лечится на 1 в конце хода',b=>b.camp++],
 pack:[0,'если рядом есть другой боец Стаи, позови щенка',(b,u)=>{if(allies(b).some(x=>x!==u&&family(x,0)))summon(b,22)}],
 fire:[8,'добавь 2 огня',b=>b.fire+=2],
 forge:[7,'дай каждому механизму +1 к атаке',b=>allies(b).filter(x=>family(x,7)).forEach(x=>x.a++)],
 climb:[4,'на фронте получи +2 к атаке',(b,u,t,i)=>{if(i<4)u.a+=2}],
 storm:[8,'2 урона всем врагам во льду или под меткой',b=>foes(b).forEach(v=>{if(v.ice||v.mark)v.h-=2})],
 hammer:[10,'3 урона каждому вражескому стражу',b=>foes(b).forEach(v=>{if(cards[v.id].trait==='guard')v.h-=3})],
 smelt:[7,'преврати до 2 деталей в огонь',b=>{const n=Math.min(2,b.parts);b.parts-=n;b.fire+=n}],
 mend:[3,'полностью исцели слабейшего другого союзника',(b,u)=>{const x=weakest(allies(b).filter(x=>x!==u));if(x)x.h=x.max}],
 thread:[13,'следующему бойцу +0/+3',b=>b.inherit[1]+=3],
 play:[14,'верни в руку последние чары',b=>{if(b.lastSpell!=null)give(b,b.lastSpell)}],
 cut:[4,'добей самого слабого врага с 2 ♥ или меньше',b=>{const x=weakest(foes(b).filter(x=>x.h<=2));if(x)x.h=0}],
 spirit:[13,'следующему бойцу +2 к атаке',b=>b.inherit[0]+=2],
 copy:[14,'получи копию слабейшего другого союзника в руку',(b,u)=>{const v=weakest(allies(b).filter(x=>x!==u));if(v)give(b,v.id)}],
 story:[6,'подними павшего с 1 ♥',b=>revive(b,55)],
 stone:[10,'дай герою 4 брони',b=>b.armor+=4],
 mask:[14,'скопируй атаку сильнейшего врага',(b,u,t)=>{if(t)u.a=t.a}],
 moon:[13,'нечётный ход даёт 2 брони, чётный — 1 энергию',b=>{if(b.turn%2)b.armor+=2;else b.mana++}],
 mill:[9,'если в этот ход сыграны чары, получи 2 реагента',b=>{if(b.cast)reagent(b,2)}],
 dance:[14,'пробуди для атаки слабейшего другого бодрствующего союзника',(b,u)=>{const v=weakest(allies(b).filter(x=>x!==u&&!x.ice&&!x.sleep));if(v)v.ready=true}],
 brew:[9,'получи 2 реагента',b=>reagent(b,2)],
 snow:[1,'получи Стужу',b=>give(b,9)],
 ibex:[0,'после убийства прячется от атак до утра и удваивает атаку для следующего удара',(_,u)=>u.stalk=true]
}
const relicsWild=[
 [11,6,5,7,'Переносит каждого свободного от пары союзника в другой ряд. На старых местах оставляет Барсуков.',(b,u)=>{
  for(let i=0;i<4;i++){const j=b.team[i]?i:i+4,v=b.team[j];if(v&&v!==u&&!b.team[j^4]&&!b.blocks[j^4]){b.team[j^4]=v;b.team[j]=null;deploy(b,0,j,true)}}
 }],
 [6,7,5,5,'Поднимает двух павших с 1 ♥ и даёт всем союзникам +0/+2.',b=>{revive(b,55);revive(b,55);allies(b).forEach(x=>buff(x,0,2))}],
 [8,6,6,5,'Сжигает оставшуюся энергию. За каждую единицу добавляет 2 огня, до 6.',b=>{b.fire+=Math.min(6,b.mana*2);b.mana=0}],
 [1,7,5,9,'Меняет ряды врагов местами и замораживает их новый фронт.',b=>{b.enemy=b.enemy.slice(4).concat(b.enemy.slice(0,4));b.enemy.slice(0,4).forEach(x=>{if(x)x.ice=1})}],
 [10,6,3,10,'Страж. Превращает пустоты в переднем ряду в 3 брони за каждую.',b=>b.armor+=3*b.team.slice(0,4).filter(x=>!x).length,'guard'],
 [7,7,7,6,'Натиск. Тратит до 4 деталей, нанося столько же урона всем врагам.',b=>{const n=Math.min(4,b.parts);b.parts-=n;foes(b).forEach(x=>x.h-=n)},'rush'],
 [13,6,4,8,'Связывает двух сильнейших врагов. Гибель любого из них утянет второго.',b=>weaveFate(b)],
 [14,6,4,6,'Призывает зеркальную копию сильнейшего врага с 1 ♥.',b=>duplicate(b,strongest(b.enemy),true)],
 [12,7,6,6,'Будит всех спящих и даёт отряду ещё одну атаку.',b=>allies(b).forEach(x=>{while(x.sleep)advance(b,x);x.ready=true})],
 [5,7,5,8,'Сохраняет в янтаре отряд. При следующей гибели в этом бою каждый из них вернётся в руку.',b=>allies(b).forEach(x=>x.amber=true)],
 [4,6,4,7,'Стрелок. Все вражеские бойцы в тылу получают метку и 3 урона.',b=>b.enemy.slice(4).forEach(x=>{if(x){x.mark=true;x.h-=3}}),'bow'],
 [13,8,7,8,'Каждый павший союзник в сбросе зажигает звезду. Каждая звезда наносит вожаку 1 урон и даёт герою 1 броню, до 9.',b=>{const n=Math.min(9,b.discard.filter(id=>cards[id].h).length);b.boss-=n;b.armor+=n}]
]
function weaveFate(b){
 const pair=foes(b).sort((a,v)=>v.a-a.a).slice(0,2)
 if(pair.length===2)b.fates=[...(b.fates||[]),pair.map(x=>x.key)]
}
function fateLosses(b){
 if(!b.fates?.length)return
 for(let j=0;j<b.fates.length;j++)for(const p of b.fates){
  const pair=foes(b).filter(x=>p.includes(x.key))
  if(pair.some(x=>x.h<=0))pair.forEach(x=>x.h=0)
 }
 b.fates=b.fates.filter(p=>foes(b).filter(x=>p.includes(x.key)&&x.h>0).length===2)
}
function mailCall(b){
 for(const t of [...(b.mail||[])]){
  if(t>b.turn||!b.deck.length||b.hand.length>=9)continue
  const id=b.deck.reduce((x,v)=>cards[x].cost>cards[v].cost?x:v)
  b.deck.splice(b.deck.indexOf(id),1);give(b,id)
  b.free??={};b.free[id]=(b.free[id]||0)+1
  b.mail.splice(b.mail.indexOf(t),1)
 }
}
function traveller(b,u,i){
 const c=cards[u.id]
 if(c.royal)return relicsWild[c.realm][5](b,u)
 for(const a of c.acts)actions[a][2](b,u,strongest(b.enemy),i)
 if(c.path===1)echoes[c.realm][1](b,u,b.team.indexOf(u))
 if(c.path===2)u.legacy=true
}
function addRoyals(){for(const {r,cast} of realms){
 const [family,cost,a,h,desc,,trait='']=relicsWild[r]
 cards.push({id:cards.length,name:cast[15],royal:true,realm:r,face:15,desc,family,cost,a,h,trait})
}
}
// Columns represent the two local guardians and the legendary beast.
// This is an interrupted attack, so the roster is snapshotted before the next wave.
const ambushes=[
 [['Гасит маяк и закрывает тыл', 'fog'],['Переправляет твой фронт в тыл','rows'],['Смывает всю броню, но приносит 2 дублона','surge']],
 [['Засада двух садовых щенков','pair'],['Лечит свиту на 3','herbs'],['Отдаёт павшему врагу вторую жизнь','rebirth']],
 [['Забирает до двух свободных единиц энергии','sand'],['Расплавляет до 5 брони','melt'],['Солнечный ожог наносит по 1 всем бойцам','noon']],
 [['На один ход сковывает последнюю карту','catch'],['Сбрасывает задний ряд врага на фронт и укрепляет его','dive'],['Зовёт двух скатов с 1 ♥','shoal']],
 [['Поёт дозору и усиливает слабейшего на +2/+2','song'],['Обжигает на 2 за каждый полный столбец, до 6','burn'],['Удар колокола усыпляет твою самую сильную пару','bell']],
 [['Глушит самого сильного бойца','frost'],['Каждый враг получает +1 к атаке','iron'],['Заземляет детали и наносит до 5 урона за них','smelt']],
 [['Призывает ветошника с 2 ♥','rag'],['Сшивает раны врагов, исцелив половину утраченных жизней','patch'],['Затягивает 3 пустых места нитями на два хода','silk']],
 [['Снимает метки, яд и лёд со свиты','veil'],['Крадёт одну копию из твоего сброса','echo'],['Заимствует силу твоего лучшего бойца для слабейшего врага','mask']],
 [['Кусает на 3, если нет стража','fang'],['Бьёт по фронту на 2','flail'],['Даёт свите +2 ♥ и будит её ото льда','dawn']],
 [['Окаменяет до двух бойцов с атакой 2 или ниже','sap'],['Обрушивает 3 урона на отряд в тылу','stomp'],['За каждую разыгранную карту лечится на 1, до 6','resin']],
 [['Роняет камни в свободные клетки фронта','stone'],['Удар крылом меняет местами крайние линии','drift'],['Сносит слабейшего бойца в руку и оставляет перо — карту','gust']],
 [['Манит сильнейшего в туман, снижая атаку на 2','mist'],['Поднимает двух утонувших с 1 ♥','wake'],['Гасит огонь и призывает тень твоего сильнейшего бойца','night']]
]
function signal(m){
 if(!m.titan)return null
 return ambushes[m.r][m.k===5?0:m.k===11?1:2]
}
function turningPoint(b){
 const m=missions[b.m],phase=signal(m)
 if(!phase)return
 const vs=foes(b),row=allies(b),lead=strongest(row),small=weakest(vs)
 const call=(id,h)=>{
  const j=b.enemy.indexOf(null)
  if(j<0||id==null)return
  const v=b.enemy[j]=unit(b,id);v.ice=1
  if(h)v.h=v.max=h
 }
 const swap=(i,j)=>{if(!b.blocks[i]&&!b.blocks[j])[b.team[i],b.team[j]]=[b.team[j],b.team[i]]}
 const block=(i,n)=>{if(i>=0&&!b.team[i]&&!b.blocks[i])b.blocks[i]=n}
 b.log='II · '+phase[0]
 switch(phase[1]){
  case 'fog':for(let i=4;i<8;i++)block(i,2);break
  case 'rows':for(let i=0;i<4;i++)swap(i,i+4);break
  case 'surge':b.armor=0;give(b,80);give(b,80);break
  case 'pair':call(22);call(22);break
  case 'herbs':vs.forEach(x=>heal(x,3));break
  case 'rebirth':call(b.grave.pop()??kinId(1,1));break
  case 'sand':b.mana=Math.max(0,b.mana-2);break
  case 'melt':b.armor=Math.max(0,b.armor-5);break
  case 'noon':row.forEach(x=>x.h--);break
  case 'catch':b.chill=b.hand.length-1;break
  case 'dive':b.enemy=b.enemy.slice(4).concat(b.enemy.slice(0,4));b.enemy.slice(0,4).forEach(x=>{if(x)buff(x,0,2)});break
  case 'shoal':call(kinId(3,6),1);call(kinId(3,6),1);break
  case 'song':if(small)buff(small,2,2);break
  case 'burn':damage(b,Math.min(6,b.team.slice(0,4).filter((x,j)=>x&&b.team[j+4]).length*2));break
  case 'bell':if(lead){lead.ice=1;const v=b.team[b.team.indexOf(lead)^4];if(v)v.ice=1}break
  case 'frost':if(lead)lead.ice=1;break
  case 'iron':vs.forEach(x=>x.a++);break
  case 'smelt':damage(b,Math.min(5,b.parts));b.parts=0;break
  case 'rag':call(kinId(6,5),2);break
  case 'patch':vs.forEach(x=>heal(x,Math.ceil((x.max-x.h)/2)));break
  case 'silk':for(let i=0;i<3;i++)block(openSlot(b),2);break
  case 'veil':vs.forEach(x=>{x.ice=x.poison=0;x.mark=false});break
  case 'echo':call([...b.discard].reverse().find(id=>cards[id].h));break
  case 'mask':if(small&&lead)small.a=Math.max(small.a,lead.a);break
  case 'fang':if(!row.some(x=>cards[x.id].trait==='guard'))damage(b,3);break
  case 'flail':b.team.slice(0,4).forEach(x=>{if(x)x.h-=2});break
  case 'dawn':vs.forEach(x=>{buff(x,0,2);x.ice=0});break
  case 'sap':row.filter(x=>x.a<=2).slice(0,2).forEach(x=>x.ice=1);break
  case 'stomp':b.team.slice(4).forEach(x=>{if(x)x.h-=3});break
  case 'resin':b.boss+=Math.min(6,Object.values(b.playedCards).reduce((a,v)=>a+v,0));break
  case 'stone':for(let i=0;i<4;i++)block(i,2);break
  case 'drift':swap(0,3);swap(4,7);break
  case 'gust':if(row.length){const v=weakest(row);give(b,v.id);b.team[b.team.indexOf(v)]=null}draw(b);break
  case 'mist':if(lead)lead.a=Math.max(0,lead.a-2);break
  case 'wake':call(b.grave.pop(),1);call(b.grave.pop(),1);break
  case 'night':b.fire=0;if(lead)call(lead.id,2);break
 }
 losses(b)
 if(b.boss<=0)b.result='win'
 else if(b.hp<=0)b.result='loss'
}
