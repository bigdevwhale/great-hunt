'use strict'
// Permanent discoveries are separate from the numbered campaign and from combat snapshots.
function frontier(){
 return data.frontier??={won:[],pets:[],active:-1,shards:0,recipes:[],rules:0,traded:[],lessons:[],plus:0,depths:[],rivals:[]}
}
const expeditionNames=['Звонница под водой','Сад под корнями','Засыпанная обсерватория','Китовый колодец','Архив почтовых раковин','Старая штольня','Дупло портного','Склеп безымянных','Ночная мельница','Янтарная жила','Лестница в облаках','Колодец маяка']
const beastGifts=[
 ['Домовой карп','Две брони и Живица',b=>{b.armor+=2;give(b,10)}],
 ['Лесной зов','Лесной щенок на поле',b=>summon(b,22)],
 ['Солнцеворот','Два дублона',b=>{give(b,80);give(b,80)}],
 ['Морская пена','Ледяная сеть',b=>b.trap='net'],
 ['Дальняя почта','Две карты',b=>draw(b,2)],
 ['Искры кузни','Две детали и огонь',b=>{b.parts+=2;b.fire++}],
 ['Крепкая нить','Первому бойцу +2/+1',b=>{b.inherit[0]+=2;b.inherit[1]++}],
 ['Память','Последняя свеча и дублон',b=>{give(b,55);give(b,80)}],
 ['Золотое зерно','Пасека',b=>b.hive++],
 ['Печать','Три брони и реагент',b=>{b.armor+=3;reagent(b,1)}],
 ['Перо','Шипы',b=>b.trap='thorn'],
 ['Свет маяка','Костёр на весь бой',b=>b.camp++]
]
const vows=[
 ['Свободная колода','Обычные правила.',()=>true],
 ['Запас на завтра','Переноси до 2 энергии на следующий ход. В колоде от 6 карт ценой 5 и выше.',d=>d.filter(i=>cards[i].cost>=5).length>=6],
 ['Кровь и чернила','Первые чары хода стоят на 2 меньше и требуют 2 ♥. Бесплатные копии не требуют здоровья. Нужно 10 заклинаний.',d=>d.filter(i=>!cards[i].h).length>=10],
 ['Сад памяти','После каждой третьей гибели союзника в руку приходит бесплатный Побег. Нужно 20 бойцов.',d=>d.filter(i=>cards[i].h).length>=20],
 ['Один след','Единственный союзник при розыгрыше получает +2/+2. Каждая карта в колоде уникальна.',d=>new Set(d).size===30]
]
function fieldKit(deck){
 const s=frontier()
 return {pet:s.active,vow:vows[s.rules][2](deck)?s.rules:0}
}
function freeGift(b,id){
 if(b.hand.length===9)return
 give(b,id);b.free??={};b.free[id]=(b.free[id]||0)+1
}
function dropSeed(b){
 b.buried=(b.buried||0)+1
 if(b.vow===3&&b.buried%3===0)freeGift(b,3)
}
function bloodCost(b,id){
 return b.vow===2&&!b.cast&&!cards[id].h&&cards[id].cost>0&&!b.free?.[id]&&b.relic!==0?2:0
}
function payFor(b,id){
 const n=price(b,id)
 b.hp-=bloodCost(b,id)
 b.mana-=n
}
const rivalCast=[
 ['Грета Соль','У причала одно правило: кто намочил перья, тот идёт пешком.',4,[42,43,44,6,47,48],'Усиливает стрелка на 1.',b=>{const x=foes(b).find(u=>cards[u.id].trait==='bow');if(x)x.a++}],
 ['Лис с дудкой','Я играю вступление. Припев подхватит стая.',0,[22,23,25,12,1,7],'Волки получают +1 ♥.',b=>foes(b).filter(u=>family(u,0)).forEach(u=>buff(u,0,1))],
 ['Медница','У нас на рынке тени продают по локтю.',10,[72,73,74,76,0,5],'За стража на фронте наносит тебе 2 урона.',b=>{if(b.enemy.slice(0,4).some(u=>u&&cards[u.id].trait==='guard'))damage(b,2)}],
 ['Старик Омо','Дай посмотреть монету. Вот эту, на дне.',11,[77,78,79,81,6,43],'Пробивает одну броню. Если брони нет, ранит на 1.',b=>damage(b,1)],
 ['Тётушка Воск','Накинь сетку. Сегодня они не в духе.',3,[37,38,39,14,47,48],'Пчёлы получают +1/+1.',b=>foes(b).filter(u=>u.id===37).forEach(u=>buff(u,1,1))],
 ['Клёпка','Слышишь, как часы спешат? Это я подкрутил.',7,[57,58,59,61,72,74],'Усиливает слабейшего врага на +1/+2.',b=>{const x=weakest(b.enemy);if(x)buff(x,1,2)}],
 ['Кружевница','Не дёргай узелок. Могу распустить всю дорогу.',1,[27,28,29,31,17,19],'Замораживает бойца с наименьшим здоровьем.',b=>{const x=weakest(b.team);if(x)x.ice=1}],
 ['Кукольник','Держу пари, что ты уже видел этот фокус.',14,[92,93,94,96,79,6],'Создаёт копию твоего сильнейшего бойца с 1 ♥.',b=>copyFoe(b,1)],
 ['Лунная знахарка','Последний глоток за тобой. Наливай.',9,[67,68,69,71,38,14],'Лечит всю свиту на 2.',b=>foes(b).forEach(x=>heal(x,2))],
 ['Мшистый лекарь','Грибница помнит каждый шаг.',2,[32,33,34,36,49,47],'Ранит каждого бойца на фронте на 1.',b=>b.team.slice(0,4).forEach(x=>{if(x)x.h--})],
 ['Крылатый пастух','Я всё ещё вижу с перевала свой первый дом.',12,[82,83,84,86,62,64],'Будит спящих на один ход раньше.',b=>foes(b).forEach(x=>advance(b,x))],
 ['Дочь смотрителя','Огонь погаснет, когда последний корабль войдёт в порт.',13,[87,88,89,91,52,53],'Усиливает сильнейшего на 1 за каждые два тела в своей могиле, до 3.',b=>{const x=strongest(b.enemy);if(x)x.a+=Math.min(3,Math.floor(b.grave.length/2))}]
]
function rivalRule(r){return 'Каждый третий ход соперник '+rivalCast[r][4][0].toLowerCase()+rivalCast[r][4].slice(1)}
function drawRival(b,supply){
 const i=b.rivalDeck.findIndex(id=>cards[id].cost<=supply)
 return i<0?[]:b.rivalDeck.splice(i,1)
}
function setRival(b,r){
 b.rivalDeck=shuffle(Array.from({length:30},(_,i)=>rivalCast[r][3][i%6]))
 const id=drawRival(b,2)[0]??b.rivalDeck.shift()
 const old=b.enemy[2]
 b.enemy[2]={...unit(b,id),fresh:true,mark:old.mark,ice:old.ice}
 if(id===82)b.enemy[2].sleep=3
}
const front=b=>b.team.slice(0,4).filter(Boolean)
const back=b=>b.team.slice(4).filter(Boolean)
const pairs=b=>b.team.slice(0,4).filter((u,i)=>u&&b.team[i+4]).length
const archers=b=>allies(b).filter(u=>cards[u.id].trait==='bow').length
const playedPair=b=>b.cast&&b.unitTurn===b.turn
// A scene has an independent victory condition. Conditions are checked before weather.
const talesWild=[
 ['Пустая булочная','Тесто убежало на чердак. Бруно ловит его простынёй.','Удержи две крайние линии',2,b=>lined(b,0)&&lined(b,3)],
 ['Семь котят','По водостоку плывёт корзина. Старшая кошка держит за ручку.','Собери трёх бойцов в тылу',1,b=>back(b).length>=3],
 ['Фонари ныряльщика','На глубине загораются окна. Дай знак, что лодка ещё ждёт.','Сыграй чары и оставь 1 энергию или больше',2,b=>b.cast&&b.mana>0],
 ['Вишнёвая застава','Чучела подражают каждому твоему шагу. Сбей их со следа.','Сделай шаг, оставив фронт пустым',1,b=>b.stepUsed&&!front(b).length],
 ['Костяной рог','Ворон стащил мундштук и засел на верхушке.','Поставь двух стрелков',1,b=>archers(b)>=2],
 ['Молодой олень','Между корней дрожит оленёнок. Не пускай к нему псов.','Держи стража на фронте',3,b=>front(b).some(u=>cards[u.id].trait==='guard')],
 ['Весы полудня','Чаши уходят в песок. Нужен одинаковый вес.','Сравняй число бойцов в рядах, минимум по одному',2,b=>front(b).length&&front(b).length===back(b).length],
 ['Колодец эха','На дне звенит спрятанная монета. Ответь тем же звуком.','Закончи ход с ровно 1 энергией и бойцом',3,b=>b.mana===1&&allies(b).length],
 ['Солнечная печь','За узкой дверцей обжигают плоские медные солнца.','Потрать всю энергию, сыграв две карты или больше',2,b=>!b.mana&&b.played>=2],
 ['Мост из китов','Киты ныряют по очереди. Нужны две опоры.','Собери две вертикальные пары',1,b=>pairs(b)>=2],
 ['Гонка раков','Раки катят жемчужину в пропасть. Нужен быстрый подхват.','Сделай шаг и сыграй бойца',2,b=>b.stepUsed&&b.unitTurn===b.turn],
 ['Затонувшая опера','Вода затихнет, когда останется только один голос.','Оставь ровно одного союзника с атакой от 4',2,b=>allies(b).length===1&&allies(b)[0].a>=4],
 ['Потерянный адрес','Дождь размыл чернила. Разложи письма по двум ящикам.','Сыграй чары и займи линии 2 и 3',1,b=>b.cast&&lined(b,1)&&lined(b,2)],
 ['Крошечная почта','Посылки проходят в дверь только по одной.','Сыграй ровно одну карту при пустом фронте',3,b=>b.played===1&&!front(b).length],
 ['Парад улиток','Старые дома ползут на площадь. Дорогу часовне!','Собери фронт из трёх бойцов и включи строй',1,b=>front(b).length>=3&&b.stance],
 ['Мехи великана','У погасшей печи остался один уголёк.','Сыграй бойца и сохрани минимум 2 энергии',2,b=>b.unitTurn===b.turn&&b.mana>=2],
 ['Три молота','В кузнице слышны только два удара из трёх.','Удержи суммарную атаку фронта от 7',2,b=>front(b).reduce((n,u)=>n+u.a,0)>=7],
 ['Пропавший подмастерье','За стеной стучат в ответ. Освободи проход.','Очисти поле врага своим ходом после первой победы над бойцом',2,b=>b.kills&&!foes(b).length],
 ['Две заплаты','Заяц сшил парус из лоскутов. Разведи мачты.','Сделай шаг и займи оба края',1,b=>b.stepUsed&&lined(b,0)&&lined(b,3)],
 ['Красная пряжа','Клубок катится к огню. Поймай его сетью.','Оставь ледяную сеть при бойце в тылу',2,b=>b.trap==='net'&&back(b).length],
 ['Портной теней','Портной раскраивает плащ по силуэтам.','Поставь четырёх разных бойцов',1,b=>new Set(allies(b).map(u=>u.id)).size>=4],
 ['Чернильная пристань','Переписчик велел принести ему пригоршню забытых слов.','Оставь 5 карт в руке и бойца на поле',2,b=>b.hand.length>=5&&allies(b).length],
 ['Остров без голоса','Туман ворует громкие слова. Переправься молча.','Закончи ход с парой и без чар',2,b=>pairs(b)&&!b.cast],
 ['Свеча для друга','В темноте читают имена тех, кого больше нет.','Проведи ритуал при наличии карты в сбросе до него',1,b=>b.ritualTurn===b.turn&&b.discard.length>=2],
 ['Сбор муки','Мельница ловит свет только пустыми жерновами.','Сыграй чары при пустом тыле',3,b=>b.cast&&!back(b).length],
 ['Праздник серпа','Мыши зовут плясать по кругу. Возьми соседа за лапу.','Включи строй и сделай шаг за один ход',1,b=>b.stepUsed&&b.stance&&b.team.some((u,i)=>u&&aid(b,i))],
 ['Озеро молока','Здесь луна отражается даже днём. Береги поверхность от крови.','После третьего хода сыграй карту и сохрани 24 ♥ или больше',2,b=>b.turn>3&&b.hp>=24&&playedFromHand(b)],
 ['Пленник смолы','Древняя птица подаёт знаки крылом. Растопи смолу.','Сыграй чары при стрелке на поле',2,b=>b.cast&&archers(b)],
 ['Тихий рой','Пчёлы принимают за королеву того, у кого самая пышная свита.','Собери пять бойцов',1,b=>allies(b).length>=5],
 ['Осколок лета','Протяни ладони к солнцу, застывшему в камне.','Сыграй чары и проведи ритуал за один ход',1,b=>b.ritualTurn===b.turn&&b.spells-(b.spellsBefore||0)>=2],
 ['Лавинная тропа','Камни падают от любого звука. Пройди налегке.','Оставь не больше двух карт в руке при двух бойцах',2,b=>b.hand.length<=2&&allies(b).length>=2],
 ['Вьючное седло','У каравана лопнул ремень. Поддержи груз снизу.','Собери вертикальную пару за стражем',1,b=>b.team.slice(0,4).some((u,i)=>u&&cards[u.id].trait==='guard'&&b.team[i+4])],
 ['Снежный заслон','Прогоняй хищников с карниза колючим кустарником.','Поставь шипы при занятом фронте',2,b=>b.trap==='thorn'&&front(b).length],
 ['Бутылка с письмом','Отлив вернул первую записку капитана. Найди отправителя.','Сделай шаг и сыграй чары за один ход',2,b=>b.cast&&b.stepUsed],
 ['Мол погасших огней','У причала на каждую лодку нужен фонарщик.','Займи три линии, оставив четвёртую пустой',2,b=>[0,1,2,3].filter(i=>lined(b,i)).length===3],
 ['Последний звон','Дай звонарю время подняться на башню.','После пятого хода удержи бойцов в обоих рядах с 2 энергиями в запасе',2,b=>b.turn>5&&front(b).length&&back(b).length&&b.mana>=2]
]


// Card IDs remain append-only. A relic is a single-copy spell with an inscription and a recipe.
const relicBook=[
 ['Серебряная чешуя',2,10,700,'Всем союзникам в тылу +1/+2.','Заверши две истории в мире «Прилив на крышах».',s=>localWins(s,0)>=2,b=>back(b).forEach(u=>buff(u,1,2))],
 ['Костяной рог',3,0,701,'Призови щенка и волка.','Спаси молодого оленя в Костяном саду.',s=>s.won.includes(5),b=>{summon(b,22);summon(b,1)}],
 ['Солнце в ладони',1,8,702,'Преврати до 3 оставшейся энергии в двойной огонь.','Уравновесь весы полудня.',s=>s.won.includes(6),b=>{const n=Math.min(3,b.mana);b.fire+=n*2;b.mana-=n}],
 ['Соль глубин',3,1,703,'Заморозь двух сильнейших врагов. Возьми карту.','Пройди мост из китов.',s=>s.won.includes(9),b=>{foes(b).sort((a,c)=>c.a-a.a).slice(0,2).forEach(u=>u.ice=1);draw(b)}],
 ['Марка без адреса',2,11,704,'Положи две копии самого дешёвого бойца колоды в руку.','Наведи порядок на крошечной почте.',s=>s.won.includes(13),b=>{const id=b.deck.filter(i=>cards[i].h).sort((a,c)=>cards[a].cost-cards[c].cost)[0]??6;give(b,id);give(b,id)}],
 ['Сердце печи',3,7,705,'Дай 3 детали. Каждому механизму +2/+2.','Верни подмастерье.',s=>s.won.includes(17),b=>{b.parts+=3;allies(b).filter(u=>family(u,7)).forEach(u=>buff(u,2,2))}],
 ['Золотая игла',2,13,706,'Каждому бойцу в вертикальной паре +2/+1.','Закончи две истории в Ситцевом лесу.',s=>localWins(s,6)>=2,b=>b.team.forEach((u,i)=>{if(u&&b.team[i^4])buff(u,2,1)})],
 ['Чужое имя',4,14,707,'Призови копию сильнейшего врага с его текущими характеристиками.','Зажги свечу для друга.',s=>s.won.includes(23),b=>{const x=strongest(b.enemy);if(x&&openSlot(b)>=0){const u=summon(b,x.id);u.a=x.a;u.h=u.max=x.h}}],
 ['Лунная мука',3,3,708,'Поставь пасеку и восстанови 4 ♥.','Дойди до озера молока.',s=>s.won.includes(26),b=>{b.hive++;restore(b,4)}],
 ['Лето в смоле',3,9,709,'Свари зелье, дай всем бойцам +2 ♥.','Найди осколок лета.',s=>s.won.includes(29),b=>{reagent(b,3);allies(b).forEach(u=>buff(u,0,2))}],
 ['Белый ворон',2,4,710,'Дай стрелкам +2 к атаке, пометь сильнейшего врага.','Победи легенду с 1 ♥ или преодолей снежный заслон.',s=>s.lastHeart||s.won.includes(32),b=>{allies(b).filter(u=>cards[u.id].trait==='bow').forEach(u=>u.a+=2);const u=strongest(b.enemy);if(u)u.mark=true}],
 ['Последний маяк',4,6,711,'Призови павшего бойца с 1 ♥ и исцели отряд на 4.','Дождись последнего звона.',s=>s.won.includes(35),b=>{revive(b,55);allies(b).forEach(u=>heal(u,4))}],
 ['Единорог',3,5,16,'Восстанови 6 ♥ и дай сильнейшему +1/+3.','Выиграй историю без гибели союзников.',s=>s.flawless,b=>{restore(b,6);const x=strongest(b.team);if(x)buff(x,1,3)}],
 ['Король под корнями',5,5,49,'Заполни свободные места Побегами.','Собери семь семян за разные истории.',s=>s.won.length>=7,b=>{while(openSlot(b)>=0)summon(b,3)}],
 ['Спящий лес',4,5,47,'Каждый боец получает +1/+1 за каждую занятую пару, до +3/+3.','Выбери взросление для пяти карт.',()=>Object.keys(hearth().forms).length>=5,b=>{const n=Math.min(3,pairs(b));allies(b).forEach(u=>buff(u,n,n))}],
 ['Хозяин зимы',5,1,18,'Заморозь свиту. Уже замёрзшим нанеси 5 урона.','Одолей двух разных соперников.',s=>s.rivals.length>=2,b=>foes(b).forEach(x=>{if(x.ice)x.h-=5;x.ice=1})],
 ['Клык вожака',3,0,25,'Самый сильный союзник снова готов и получает +1 к атаке.','Приручи первого зверя.',s=>s.pets.length>0,b=>{const x=strongest(b.team);if(x){x.ice=0;x.ready=true;x.a++}}],
 ['Подземный ключ',2,11,78,'Возьми две карты и дублон.','Закончи три этажа одного подземелья.',s=>s.depths.length>0,b=>{draw(b,2);give(b,80)}],
 ['Зуб дракона',4,12,86,'Призови яйцо и приблизь пробуждение всех спящих на два хода.','Победи в трёх разных подземельях.',s=>s.depths.length>=3,b=>{summon(b,82);allies(b).forEach(x=>{advance(b,x);advance(b,x)})}],
 ['Песочные часы',3,14,59,'Получи бесплатную копию последних других чар из сброса. Если их нет, возьми две карты.','Пройди главу в Новой игре+.',s=>s.plus>=17,b=>{const i=[...b.discard].reverse().find(i=>!cards[i].h&&i!==673);if(i==null)draw(b,2);else freeGift(b,i)}]
]
function shardCount(n){
 const suffix=n%100>=11&&n%100<=14?'осколков':n%10===1?'осколок':[2,3,4].includes(n%10)?'осколка':'осколков'
 return n+' '+suffix
}
const localWins=(s,r)=>s.won.filter(j=>Math.floor(j/3)===r).length
relicBook.forEach(([name,cost,family,portrait,desc],j)=>cards.push({name,cost,family,portrait,desc,a:0,h:0,trait:'heirloom',heirloom:true,id:654+j}))
function discover(){
 const s=frontier(),found=[]
 relicBook.forEach((x,j)=>{if(!s.recipes.includes(j)&&x[6](s)){s.recipes.push(j);found.push(x[0])}})
 return found
}
// Reusable actions for the two branches of each creature's personal history.
const hitFirst=n=>b=>{const x=strongest(b.enemy);if(x)x.h-=n}
const rowGift=(a,h)=>(b,u,i)=>b.team.forEach((x,j)=>{if(x&&x!==u&&(j<4)===(i<4))buff(x,a,h)})
const provision=id=>b=>give(b,id)
const hardened=(b,u)=>buff(u,0,2)
const shelter=b=>b.armor+=2
const lightFire=b=>b.fire++
const mendCrew=b=>allies(b).forEach(x=>heal(x,2))
const guardRear=(b,u,i)=>{if(i>3)buff(u,2,1)}
const collect=b=>draw(b)
const nextGift=b=>{b.inherit[0]++;b.inherit[1]++}
const veteran=(b,u)=>{if(b.discard.length>=3)buff(u,2,2)}
const lone=(b,u)=>{if(allies(b).length===1)buff(u,2,2)}
const frost=b=>{const x=strongest(b.enemy);if(x)x.ice=1}
const swift=(b,u)=>u.ready=true
const newGrowth=[
 [2,'Из двух перьев Лучница оставила себе одно. Второе вплела в тетиву.','Залп','Сильнейшему врагу 2 урона.',hitFirst(2),'Перо','В тылу +2/+1.',guardRear],
 [3,'Корни добрались до бочки с дождевой водой.','Кора','+0/+2.',hardened,'Семя','Следующему союзнику +1/+1.',nextGift],
 [5,'На щите есть место для новой зарубки.','Оплот','Другим в ряду +0/+2.',rowGift(0,2),'Караул','2 брони.',shelter],
 [7,'Кабан роет землю над старой дорогой.','Копыто','Сильнейшему врагу 2 урона.',hitFirst(2),'Дикарь','Если один, +2/+2.',lone],
 [14,'В печи остался последний пирожок.','Пекарь','Липовый мёд в руку.',provision(40),'Кочегар','Добавь огонь.',lightFire],
 [22,'Нашёл дорогу по запаху шерсти.','Хвост','Другим в ряду +1 к атаке.',rowGift(1,0),'Лай','2 брони.',shelter],
 [23,'Перестал бояться человеческих следов.','Рывок','Готов сразу.',swift,'Стая','Щенок в руку.',provision(22)],
 [25,'Слышит даже тех, кто отстал.','Поиск','Возьми карту.',collect,'Вой','Другим в ряду +1/+1.',rowGift(1,1)],
 [27,'На крыльях больше не тает снег.','Север','В тылу +2/+1.',guardRear,'Иней','Стужа в руку.',provision(9)],
 [29,'Увидела мышь подо льдом.','Лапа','Сильнейшему врагу 1 урон.',hitFirst(1),'Зима','Заморозь сильнейшего.',frost],
 [33,'Под камнем нашлась старая монета.','Клад','Дублон в руку.',provision(80),'Кожа','+0/+2.',hardened],
 [37,'Выучила танец над цветами.','Мёд','Лечит охотника на 2.',b=>restore(b,2),'Пыльца','Следующему союзнику +1/+1.',nextGift],
 [38,'Рой принял его за своего.','Улей','Пчела в руку.',provision(37),'Дым','Добавь огонь.',lightFire],
 [43,'Сам выточил два новых болта.','Дозор','В тылу +2/+1.',guardRear,'След','Облава в руку.',provision(45)],
 [44,'Устроил гнездо на мачте.','Гнездо','Другим в ряду +0/+2.',rowGift(0,2),'Когти','Сильнейшему врагу 2 урона.',hitFirst(2)],
 [47,'Наутро распустились две почки.','Лист','2 брони.',shelter,'Ветка','Побег в руку.',provision(3)],
 [49,'В дупле перезимовал весь экипаж.','Тень','Лечит отряд на 2.',mendCrew,'Крона','Другим в ряду +1/+1.',rowGift(1,1)],
 [52,'Собрал по косточке потерянную лапу.','Закалка','+2/+2 при 3 картах в сбросе.',veteran,'Находка','Одна деталь.',b=>b.parts++],
 [53,'В клюве блестит ключ.','Морок','Заморозь сильнейшего.',frost,'Могила','+2/+2 при 3 картах в сбросе.',veteran],
 [57,'На хвосте вырос заводной ключ.','Запас','Одна деталь.',b=>b.parts++,'Часики','Готова сразу.',swift],
 [62,'Свернулась в печке и уснула.','Жар','Добавь огонь.',lightFire,'Уголь','2 брони.',shelter],
 [67,'Смешал росу с утренним светом.','Настой','Один реагент.',b=>reagent(b,1),'Глоток','Лечит охотника на 3.',b=>restore(b,3)],
 [72,'Сменил старый панцирь на медный.','Панцирь','2 брони.',shelter,'Таран','Готов сразу.',swift],
 [77,'Отдал долг за прошлую зиму.','Кошель','Дублон в руку.',provision(80),'Крюк','Сильнейшему врагу 2 урона.',hitFirst(2)],
 [92,'Впервые прошёл по канату без страховки.','Соло','Если один, +2/+2.',lone,'Дуэт','Следующему союзнику +1/+1.',nextGift]
]
for(const [id,line,a,d,f,n,e,g] of newGrowth)growthStories.push([id,line,[a,d,f],[n,e,g]])


for(const {r} of realms){
 const m=missions[questId(r,duel)],a=rivalCast[r]
 m.name=a[0];m.id=r===0?46:kinId(r,14);m.danger=rivalRule(r)
 m.rule=tides[r]+' '+m.danger+' «'+a[1]+'»'
}
function storyText(i){
 const t=talesWild[i]
 return t[2]+' · '+t[3]+' за 12 ходов. Продержись до утра. Урон вожаку эту задачу не решает.'
}
function storyDawn(b){
 if(b.task>=talesWild[b.storyId][3])b.result='win'
 else if(b.turn>12)b.result='loss'
}
function battleTitle(b){
 if(b.saltTitle)return b.saltTitle
 return b.storyId!=null?talesWild[b.storyId][0]:missions[b.m].name
}
function extraStory(b,m){
 if(b.extra==='exam')return charters[b.schoolTest][6]
 if(b.extra==='salt')return b.saltEnd
 if(b.extra==='shadow')return m.end
 if(b.storyId!=null)return storyEnds[b.storyId]
 if(b.extra==='depth')return expeditionNames[m.r]+' · '+(b.floor===2?'За последней дверью лежит ларец с осколками.':'Ниже темнее. Оставшееся здоровье перейдёт в следующий бой.')
 if(b.extra==='plus')return b.plusRun===204?'За двенадцатой дверью горит огонь родного дома. Вторая книга заполнена.':afterword(m)
 return 'Охота завершена. В журнал внесена новая победа.'
}
const storyEnds=[
 'За прилавком нашлась записка с рецептом хлеба, который поднимается выше воды.','Из корзины высовываются семь мордочек. Восьмая, усатая, уже проверяет камбуз.','В окнах вспыхивают огоньки. Из трубы подводного дома поднимается дым.',
 'Чучела всё ещё маршируют на месте. Мы оставили им по паре сухих носков.','Ворон выменял мундштук на чайную ложку. Теперь в саду звонят к обеду.','На рассвете олень находит мать и ещё долго оглядывается с гребня холма.',
 'Из чаши весов выскользнула полосатая тень. Она снова ходит за своим хозяином.','Вода принесла ведро монет. Все с завтрашней датой.','Медник дал нам одно маленькое солнце. Бруно греет о него пальцы.',
 'На спине последнего кита спит целая пристань. Мы перешли на цыпочках.','Жемчужину вернули моллюску. Он тут же снова покатил её детям.','Дирижёр опустил палочку. Последняя нота поднялась пузырём к поверхности.',
 'Под дождём проступил старый адрес нашей каюты.','В почтовой сумке обнаружился домик с письмом на пороге.','Часовня проползла под аркой, не задев ни одного колокола.',
 'Печь задышала. В трещинах камня зажглись новые жилы.','Третьим молотом оказался гром. Кузнец распахнул крышу.','Мальчишка вышел, прижимая к груди механическую мышь.',
 'Под новым парусом корабль идёт даже против ветра.','Клубок замурлыкал. Мы отпустили его погреться у печки.','Портной выкроил из наших теней один огромный дорожный плащ.',
 'Переписчик вернул в книгу слово «домой».','На том берегу нам наконец разрешили смеяться.','Огонёк качнулся, когда прозвучало последнее имя.',
 'Мыши раздали муку соседям. В каждой норе теперь своё полнолуние.','До рассвета Бруно так и не научился вести в танце.','Утром на молоке застыла золотая дорожка к дальнему берегу.',
 'Из смолы выпорхнула птица. Деревья вспомнили её песню.','Пчёлы короновали наше пугало. Оно не возражало.','В трещинке на ладони пахнет тёплой земляникой.',
 'Лавина прошла под нами. Из снега торчит невредимый указатель.','На последней стоянке як сам принёс седло к костру.','На шипах осталось несколько белых перьев.',
 'Отправителем оказался юнга. Он послал письмо себе взрослому.','Вдоль мола зажглись фонари. Рыбаки по одному снимают шапки.','С последним ударом колокола все забытые лодки поворачивают домой.'
]
const nightRules=[
 'Каждый третий ход враги получают +1 к атаке.',
 'В чётный ход без чар теряешь 2 ♥.',
 'Каждый третий ход теряешь 3 ♥, если не сделал шаг.',
 'В чётный ход сильнейший боец в тылу теряет 2 ♥.'
]
function plusWeather(b){
 switch(missions[b.m].r%4){
  case 0:if(!(b.turn%3))foes(b).forEach(u=>u.a++);break
  case 1:if(!(b.turn%2)&&!b.cast)damage(b,2);break
  case 2:if(!(b.turn%3)&&!b.stepUsed)damage(b,3);break
  case 3:{const x=strongest(back(b));if(x&&!(b.turn%2))x.h-=2}
 }
}
let plusDeckReturn=false
function plusLink(){
 return chronicle().ends.length?button('secondBook','Новая игра+ · '+frontier().plus+'/204','kitLink'):''
}
function secondBook(){
 const s=frontier(),r=Math.min(11,Math.floor(s.plus/17)),m=missions[22+s.plus]
 atlasPage('Новая игра+',panorama(r,true)+'<h2>Вторая книга приливов</h2><p>Коллекция и первая кампания остаются у тебя. 204 боя с новыми законами миров. У врагов на 5 ♥ больше. За каждую главу получишь два набора.</p>'+
 (s.plus===204?'<h2>✦ Книга завершена</h2>'+button('home','В каюту','gold'):
 '<small>'+realms[r].name+' · '+(s.plus+1)+'/204</small><p class="routeBonus">'+nightRules[r%4]+'</p>'+tile('nightRun',m.id,m.name,missionText(m)+' '+m.rule)+
 (s.plusMiss?'<p>Бруно приготовил '+Math.min(15,3*s.plusMiss)+' брони к реваншу.</p>':'')+button('nightDeck','Подготовить колоду')+prepLink()),'atlas')
}
function wildStart(kind,i){
 if(data.fight)return
 const s=frontier(),r=chronicle().at
 if(!accessible(r))return
 const extra={...kit(),saga:true,extra:kind,companion:world().crew,evo:world().evo}
 let m
 if(kind==='story'){
  if(!talesWild[i]||Math.floor(i/3)!==r)return
  m=questId(r,[0,4,9][i%3]);extra.storyId=i;extra.task=0;extra.armor=3
 }else if(kind==='depth'){
  if(s.cave&&s.cave.r!==r)return
  const run=s.cave??={r,floor:0,hp:30}
  extra.floor=run.floor;extra.hp=run.hp;extra.armor=run.armor||0
  m=questId(r,[1,7,11][run.floor])
 }else if(kind==='rival')m=questId(r,15)
 else if(kind==='plus'){
  if(!chronicle().ends.length||s.plus>=204)return
  m=22+s.plus;extra.plusRun=s.plus+1;extra.armor=Math.min(15,3*(s.plusMiss||0))
 }else return
 const b=newFight(m,data.deck,extra)
 if(kind==='depth'||kind==='story')b.goal=0
 if(kind==='depth'&&b.floor<2)b.boss=Math.ceil(b.boss*.7)
 if(kind==='plus')b.boss+=5
 b.bonusHp=b.boss-missions[m].hp
 data.fight=b;sel=null;save();board()
}
function canTame(b){
 return b.saga&&!b.shelter&&!b.extra&&missions[b.m].k===legend&&b.boss>0&&b.boss<=6&&!b.result&&!frontier().pets.includes(missions[b.m].r)
}
function wildAward(b){
 if(b.schoolTest!=null)return
 const s=frontier(),{r,k}=missions[b.m],won=b.result==='win'
 if(b.extra==='depth'){
  if(!won)delete s.cave
  else if(b.floor<2){
   s.cave={r,floor:b.floor+1,hp:b.hp}
   b.news.push('Осталось '+b.hp+' ♥ на следующий этаж')
  }else{
   delete s.cave
   if(!s.depths.includes(r)){s.depths.push(r);lodge().packs++;b.news.push('Сокровищница · набор')}
  }
 }
 if(b.plusRun&&s.plus===b.plusRun-1){
  if(won){s.plus++;s.plusMiss=0;if(s.plus%17===0){lodge().packs+=2;b.news.push('Глава пройдена · два набора')}}
  else s.plusMiss=(s.plusMiss||0)+1
 }
 if(!won||b.extra==='draft')return
 if(b.extra)world().day++
 let earned=(b.first||b.extra)?1:0
 if(b.goal===-1&&b.boss>0&&b.first){earned+=2;b.news.push('Особая цель · два дополнительных осколка')}
 if(b.storyId!=null){
  if(!b.buried)s.flawless=true
  if(!s.won.includes(b.storyId)){s.won.push(b.storyId);earned=4;b.news.push('Семя · '+s.won.length+'/36')}
 }
 if(k===duel&&b.extra!=='salt'&&!s.rivals.includes(r)){s.rivals.push(r);earned=3;b.news.push('Печать соперника · '+s.rivals.length+'/12')}
 if(b.extra==='depth'&&b.floor===2)earned=6
 if(missions[b.m].titan&&b.first)earned=3
 if(k===legend&&b.hp===1)s.lastHeart=true
 if(b.tamed&&!s.pets.includes(r)){s.pets.push(r);s.active=r;b.news.push('Новый друг · '+missions[b.m].name)}
 if(earned){s.shards+=earned;b.news.push('Осколки · +'+earned)}
 for(const n of discover())b.news.push('Открыт рецепт «'+n+'»')
}
function wildInfo(b){
 if(!b.saga)return ''
 const m=missions[b.m]
 return (b.plusRun?'<p>'+nightRules[m.r%4]+'</p>':'')+(b.vow?'<p>'+vows[b.vow][0]+' · '+vows[b.vow][1]+'</p>':'')+
 (b.pet>=0?'<p>Зверь · '+beastGifts[b.pet][1]+'</p>':'')+(b.rivalDeck?'<p>У соперника осталось '+b.rivalDeck.length+' карт.</p>':'')+
 (m.k===legend&&!b.extra?'<p>Оставь зверю от 1 до 6 ♥ и нажми «Приручить». Это засчитается как победа.</p>':'')
}
function lossAdvice(b){
 const m=missions[b.m],cheap=data.deck.filter(id=>cards[id].cost<=2).length
 const tips=[
  'Начинай с тыловых стрелков. Они бьют даже из-за союзников.',
  'Подготовь бойца на линии 2 заранее и поставь второго на линии 4.',
  'Оставь энергию на шаг. Повозка идёт вправо, а с края возвращается на первую линию.',
  'Ставь стрелка сзади, а стража прямо перед ним.',
  'Компас лоцмана сделает оба шага бесплатными.',
  'На втором, третьем и четвёртом ходах оставь по две энергии. Только потом добивай вожака.',
  'Поставь соседей в один ряд и потрать 2 энергии на «Строй» в приёмах.',
  'Двойник копирует силу твоих бойцов. Бери недорогую Стаю, усиливай её после выхода. На третий ход оставь выстрел для копии.',
  'Сохрани дешёвую Живицу для хода, когда хватит энергии ещё и на бойца.',
  'Сохраняй хотя бы одну энергию после чар или ритуала. Пустой запас обжигает на 2.',
  'Убери бойца с прошлого края шагом в соседнюю клетку.',
  'Пассажир сзади уйдёт. Поставь вперёд стойкого Барсука и пополняй только тыл.'
 ]
 const advice=b.job?(b.job.wood<=0?'Обшивка не выдержала. ':b.job.id===2?'Туман рассеялся. ':'')+operations[b.job.id][1]:b.storyId!=null?'Для победы нужно выполнить цель до конца 12-го хода. '+talesWild[b.storyId][2]+'.':
 b.goal===-1?tips[m.r]:m.k===16?'Каждый третий ход '+counterWays[m.r][0]+'. Так ты сорвёшь и шквал, и приём легенды.':
 cheap<8?'В колоде всего '+cheap+' карт за 0–2 энергии. Попробуй довести их число до восьми.':
 foes(b).length>=3?'Противник занял '+foes(b).length+(foes(b).length<5?' клетки.':' клеток.')+' Сначала прореди его отряд, затем бей вожака.':
 b.turn<7?'Не хватило защиты в начале. Поставь стража перед стрелком, а шипы прибереги для сильного врага.':
 'Сохрани 2 энергии на сеть перед сильной атакой. Ловушка срабатывает на первого нападающего.'
 return '<aside class="afterLoss"><small>Бруно · разбор боя</small><p>'+advice+'</p>'+button('fieldGuide','Полевые уроки')+'</aside>'
}


const pins=[
 ['Булочная','Котята','Фонари'],['Застава','Рог','Оленёнок'],['Весы','Колодец','Печь'],
 ['Мост','Гонки','Опера'],['Адрес','Почта','Парад'],['Мехи','Молоты','Штольня'],
 ['Парус','Пряжа','Портной'],['Пристань','Туман','Свеча'],['Мука','Праздник','Озеро'],
 ['Смола','Рой','Осколок'],['Тропа','Седло','Заслон'],['Письмо','Причал','Колокол']
]
function worldChart(r){
 const s=frontier(),p=port(r)
 const layouts=[
  [[16,28],[49,20],[83,31],[17,76],[49,65],[83,79]],
  [[16,21],[49,35],[83,20],[17,66],[49,79],[83,65]],
  [[17,32],[50,24],[83,21],[17,78],[50,72],[83,64]],
  [[17,22],[49,22],[83,34],[17,66],[49,68],[83,79]]
 ]
 const points=layouts[r%4]
 const roads=['0125430','031425','0143251','034152'][Math.floor(r/3)]
 const path=[...roads].map((j,i)=>(i?'L':'M')+points[+j].join(' ')).join(' ')
 const route='<svg class="mapRoad" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'"/></svg>'
 const cmds=['storySite:'+r*3,'storySite:'+(r*3+1),'storySite:'+(r*3+2),'wildFair','deepGate','wildRival']
 const labels=[...pins[r],'Ярмарка','Подземелье','Соперник']
 const faces=[kinId(r,0),kinId(r,4),kinId(r,9)]
 const mist=points.slice(0,3).map(([x,y],j)=>s.won.includes(r*3+j)?'':'<i class="mapMist" style="left:'+x+'%;top:'+y+'%"></i>').join('')
 return '<div class="fieldMap">'+panorama(r,p.step>=15)+mist+route+points.map(([x,y],j)=>{
  const done=j<3?s.won.includes(r*3+j):j===4?s.depths.includes(r):j===5?s.rivals.includes(r):false
  return '<button class="mapPin '+(done?'done':'')+'" style="left:'+x+'%;top:'+y+'%" data-do="'+cmds[j]+'">'+(j<3?art(faces[j]):'<i class="wayIcon">'+sigil(['shop','stairs','swords'][j-3])+'</i>')+(done?'<i class="wax">'+sigil('mark')+'</i>':'')+'<span>'+labels[j]+'</span></button>'
 }).join('')+'</div><div class="chartTools"><small>Истории '+localWins(s,r)+'/3 · '+shardCount(s.shards)+'</small>'+button('inspectChart',sigil('eye')+'Пейзаж')+'</div>'
}
function canShortcut(r){
 const x=port(r)
 return x.step>=6&&x.step<15&&x.choice!=null&&localWins(frontier(),r)===3
}
function trailChoice(r){
 const x=port(r)
 const i=fieldLessons.findIndex(([min])=>totalLegs()>=min&&!frontier().lessons.includes(min))
 return (x.step<6?'<p class="trailNote">Три истории и первый страж откроют прямой путь к дуэли.</p>':'')+
 (canShortcut(r)?button('fastDuel','По следам · сразу к дуэли','gold'):'')+
 (x.step===16?'<p class="routeBonus">Приручение · оставь легенде от 1 до 6 ♥.</p>':'')+
 (i>=0?button('readField:'+i,'Урок · '+fieldLessons[i][1],'briefing'):'')
}
function storySite(i){
 const [name,desc,goal,n]=talesWild[i],r=Math.floor(i/3)
 pop('<div class="fieldGuest">'+panorama(r,i%3===2)+actor(crossingsBook[r][1],i%3===1?'alternate':'')+'</div><small>'+(frontier().won.includes(i)?'Пройдено · повторный бой':'Местная история · семя и 4 осколка')+'</small><h2>'+name+'</h2><p>'+desc+'</p><p><strong>'+goal+' · '+n+'</strong></p><p>Выполни цель за 12 ходов и доживи до утра. Вожак бессмертен. '+tides[r]+'</p>'+button('beginStory:'+i,'Войти в историю','gold')+button('close','К карте'),'drawer')
}
function deepGate(){
 const s=frontier(),r=chronicle().at,c=s.cave
 if(c&&c.r!==r)return pop('<h2>Подземный путь</h2><p>Уже начат поход в мире «'+realms[c.r].name+'». Текущий этаж и здоровье сохранены.</p>'+button('island:'+c.r,'Вернуться в тот мир')+button('abandonDeep','Завершить поход'))
 const f=c?.floor||0,m=missions[questId(r,[1,7,11][f])]
 pop(panorama(r,true)+'<small>Подземелье · '+(f+1)+'/3 · '+(c?.hp??30)+' ♥'+(c?.armor?' · 4 брони':'')+'</small><h2>'+expeditionNames[r]+'</h2>'+
 '<p>Здоровье переходит на следующий этаж. Поражение или отступление в бою завершит поход. Награда за выход из глубин — 6 осколков.</p>'+
 tile('deepStart',m.id,m.name,m.rule)+
 (c&&!c.rested?button('deepRest','Передохнуть · +6 ♥ за 1 осколок','',!s.shards||c.hp>=30)+button('deepBrace','Укрепиться · 4 брони бесплатно'):'')+
 (c?button('abandonDeep','Завершить поход'):'')+button('close','К карте'),'drawer')
}
function rivalPage(r){
 const [name,,school,deck]=rivalCast[r]
 pop('<div class="fieldGuest">'+panorama(r,true)+art(missions[questId(r,duel)].id)+'</div><small>Дуэль · '+schools[school]+'</small><h2>'+name+'</h2><p>«'+rivalCast[r][1]+'»</p><p>'+rivalRule(r)+'</p><p>По 5 копий каждого бойца. '+deck.map(i=>cards[i].name).join(', ')+'.</p>'+tile('sparWild',missions[questId(r,duel)].id,'Вызвать на поединок','Тренировочная дуэль за печать. Сюжет останется на месте.')+button('close','К карте'),'drawer')
}
const fairTraders=[
 ['Тётушка Кора',38,'В душистых корзинах лежат карты Чащи и Улья.',[3,5]],
 ['Кочующий кузнец',74,'Механизмы и доспехи. Берёт только звонкую монету.',[7,10]],
 ['Странник с маской',92,'Фокусы, чары и зелья в одном чемодане.',[14,9]],
 ['Северный лоцман',77,'На парусах изморозь. В трюме карты Стужи и Корсаров.',[1,11]]
]
function stalls(){
 const r=chronicle().at,day=world().day,index=(r+day)%4
 const [name,face,line,schools]=fairTraders[index]
 return {name,face,line,stamp:day+'-'+r,offers:schools.map((f,j)=>familyIds(f)[(day+r+j*2)%5])}
}
function fairPage(){
 const s=frontier(),shop=stalls()
 pop('<small>Ярмарка · день '+world().day+' · '+data.coins+' <i class="coin" role="img" aria-label="монет"></i></small><h2>'+shop.name+'</h2><p>'+shop.line+' Торговец сменится на следующий день.</p>'+
 shop.offers.map((id,j)=>tile('tradeHere:'+j,id,cards[id].name,limit(id)?'Уже в коллекции':'18 <i class="coin" role="img" aria-label="монет"></i> · '+cards[id].desc,!!limit(id)||data.coins<18)).join('')+
 tile('tradeHere:2',shop.face,'Мешочек · 10 <i class="coin" role="img" aria-label="монет"></i>','Два осколка. Один раз в день в этом мире.',s.traded.includes(shop.stamp)||data.coins<10)+
 button('craftRoom','Мастерская · '+shardCount(s.shards),'gold')+button('close','К карте'),'drawer')
}
function tradeHere(j){
 const s=frontier(),shop=stalls(),id=shop.offers[j]
 if(j===2&&!s.traded.includes(shop.stamp)&&data.coins>=10){
  data.coins-=10;s.shards+=2;s.traded.push(shop.stamp)
 }else if(id!=null&&!limit(id)&&data.coins>=18){
  data.coins-=18;world().owned.push(id)
 }else return
 refreshKit();fairPage();sfx('bell')
}
function craftRoom(){
 const s=frontier();discover();save()
 const priority=j=>limit(654+j)?2:s.recipes.includes(j)?0:1
 const ids=relicBook.map((_,j)=>j).sort((a,b)=>priority(a)-priority(b))
 pop('<small>'+shardCount(s.shards)+' · '+s.recipes.length+'/20 рецептов</small><h2>Мастерская</h2><p>За 4 осколка создай реликвию в единственном экземпляре.</p>'+
 (priority(ids[0])===0?'<div class="readyRelic">'+card(654+ids[0],'blueprint:'+ids[0])+'<p>'+cards[654+ids[0]].desc+'</p></div>':'')+
 button('schoolCraft','Создать карту школы · 3 осколка')+
 ids.map(j=>tile('blueprint:'+j,654+j,(limit(654+j)?'✓ ':s.recipes.includes(j)?'✦ ':'◇ ')+relicBook[j][0],s.recipes.includes(j)?cards[654+j].desc:relicBook[j][5])).join('')+button('kit','У очага'))
}
function blueprint(j){
 const c=cards[654+j],s=frontier()
 pop('<div class="full">'+card(c.id)+'</div><p>'+c.desc+'</p><p>'+relicBook[j][5]+'</p>'+
 (limit(c.id)?'<strong>Есть в коллекции</strong>':button('forgeWild:'+c.id,s.recipes.includes(j)?'Создать за 4 · в запасе '+s.shards:'Рецепт пока закрыт','gold',!s.recipes.includes(j)||s.shards<4))+
 button('craftRoom','К рецептам'))
}
function schoolCraft(f=0){
 const s=frontier()
 pop('<small>Запас · '+s.shards+'</small><h2>Школа · '+schools[f]+'</h2><div class="schoolSelect">'+schools.map((n,j)=>button('schoolCraft:'+j,n,j===f?'gold':'')).join('')+'</div>'+
 familyIds(f).map(i=>tile('forgeWild:'+i,i,cards[i].name,limit(i)?'Есть в коллекции':'3 осколка · '+cards[i].desc,!!limit(i)||s.shards<3)).join('')+button('craftRoom','К рецептам'))
}
function forgeWild(i){
 const s=frontier(),c=cards[i]
 if(!c||limit(i)||!(i>=22&&i<97||c.heirloom&&s.recipes.includes(i-654)))return
 const cost=c.heirloom?4:3
 if(s.shards<cost)return
 s.shards-=cost;world().owned.push(i);refreshKit();sfx('bell')
 pop('<small>Добавлено в коллекцию</small><div class="full">'+card(i)+'</div><p>'+c.desc+'</p>'+button('craftRoom','Продолжить создание')+button('close','Готово','gold'))
}
function vowName(deck){
 const [n,,test]=vows[frontier().rules]
 return n+(test(deck)?'':' · неактивно')
}
function vowPage(){
 const s=frontier(),deck=screen==='library'?draft:data.deck
 pop('<h2>Правило колоды</h2><p>Выбери одно общее правило для кампании и походов. Оно включится, когда активная колода выполнит условие. Кубок проходит по обычным правилам.</p>'+
 vows.map(([n,d,test],i)=>tile('vowPick:'+i,[6,85,90,3,7][i],(s.rules===i?'✦ ':'')+n+(test(deck)?'':' · неактивно'),d)).join('')+button('close','Готово','gold'))
}
function menagerie(){
 const s=frontier()
 pop('<small>Приручено · '+s.pets.length+'/12</small><h2>Звери у очага</h2><p>Оставь легенде 1–6 ♥ в последнем бою главы и выбери «Приручить». Бой можно повторить. Выбранный зверь помогает в кампании и походах. Повторное нажатие оставит его дома.</p>'+
 beastGifts.map(([,d],r)=>tile('beastPick:'+r,637+r,(s.active===r?'✦ ':'')+missions[questId(r,16)].name,(s.pets.includes(r)?'':realms[r].name+' · ')+d,!s.pets.includes(r))).join('')+button('kit','У очага'))
}
function homeDisplay(){
 const s=frontier(),h=hearth(),icons=h.built.map(i=>[13,47,16][i])
 if(s.active>=0)icons.push(637+s.active)
 else if(h.built.includes(2))icons.push(...realms.filter(w=>port(w.r).step===17).slice(-1).map(w=>637+w.r))
 if(!icons.length)return ''
 return '<div class="homeRelics">'+icons.map(id=>button(id>=637?'trophyHall':'atFire',art(id),'homeSeal')).join('')+'</div>'
}


const fieldLessons=[
 [1,'Ряды и стрелки',2,'Стрелок за стражем защищён от обычных ударов. Выбери, куда поставить Сокола, если впереди уже стоит Барсук.','В тыл за Барсуком','На другую линию впереди',0,'Стрелок бьёт из-за союзника. Обычный боец там не сможет атаковать.'],
 [3,'Шаг и энергия',6,'Враг бьёт по твоей линии. Осталась одна энергия. Как увести бойца?','Завершить ход','Коснуться бойца и соседней свободной клетки',1,'Шаг доступен один раз за ход. С компасом он бесплатен.'],
 [5,'Перед шквалом',637,'Удар отмечен на третьей линии. Кому грозит опасность?','Обоим рядам линии','Только фронту',0,'У легенд есть особый способ сорвать шквал. Условие появится над рукой.'],
 [6,'Две формы',12,'Как получить вторую форму карты мира после выбора пути?','Купить набор','Разгадать тайну мира',1,'Вернись к записям главы и найди ответ. Разгадка также ослабит легенду.'],
 [8,'Ритуалы',10,'В руке заклинание, а нужна броня. Где искать ритуал?','Между рядами после выбора чар','На портрете врага',0,'Ритуал расходует заклинание и его энергию. Выбирай лечение или броню.'],
 [12,'Ловушки',30,'Как остановить мощную атаку бойца и заморозить его?','Нажать «Строй»','Поставить сеть в приёмах',1,'Сеть сработает на первого атакующего. Шипы вместо этого наносят 4 урона.'],
 [16,'Доверие легенды',700,'У зверя осталось 4 ♥. Как взять его в поход?','Нажать «Приручить»','Добить заклинанием',0,'Приручение сразу приносит победу. Выбор зверя доступен у очага.']
]
function fieldGuide(){
 const s=frontier()
 pop('<h2>Полевые уроки</h2>'+fieldLessons.map(([min,n,id],i)=>tile('readField:'+i,id,(s.lessons.includes(min)?'✓ ':'')+n,min<=totalLegs()?'Короткая задача Бруно':'После этапа '+min,min>totalLegs())).join('')+button('close','Закрыть'))
}
function readField(i,answer){
 const [min,name,id,question,a,b,correct,why]=fieldLessons[i],s=frontier()
 if(totalLegs()<min)return
 const right=answer===correct
 if(right&&!s.lessons.includes(min)){s.lessons.push(min);s.shards++;refreshKit();sfx('bell')}
 pop('<small>Бруно · '+name+'</small><p>'+question+'</p>'+(i===0?aimLesson(right):'')+
 (right?'<p>✦ '+why+'</p>'+button('close','Понятно','gold'):'<p>'+(answer!=null?'Попробуй ещё раз.':s.lessons.includes(min)?'Задание выполнено. Можно повторить.':'За первый верный ответ получишь осколок.')+'</p>'+button('answerField:'+i*2,a)+button('answerField:'+(i*2+1),b))+button('fieldGuide','Все уроки'))
}
function wildAction(a,i){
 const s=frontier(),r=chronicle().at,x=port(r)
 switch(a){
  case 'inspectChart':pop('<h2>'+realms[r].name+'</h2><div class="vista">'+panorama(r,x.step>=15)+'</div><small>Проведи по рисунку, чтобы осмотреть мир</small>'+button('close','К карте'),'viewMap');break
  case 'storySite':storySite(i);break
  case 'beginStory':wildStart('story',i);break
  case 'deepGate':deepGate();break
  case 'deepStart':wildStart('depth');break
  case 'abandonDeep':pop('<p>Вернуться к входу и потерять прогресс текущего похода?</p>'+button('close','Остаться')+button('leaveDeep','Вернуться к входу'));break
  case 'leaveDeep':delete s.cave;save();island(r);break
  case 'deepRest':case 'deepBrace':{
   const c=s.cave
   if(!c||c.r!==r||c.rested)break
   if(a==='deepRest'){if(!s.shards||c.hp>=30)break;s.shards--;c.hp=Math.min(30,c.hp+6)}
   else c.armor=4
   c.rested=true;save();deepGate();break
  }
  case 'wildRival':rivalPage(r);break
  case 'sparWild':wildStart('rival');break
  case 'wildFair':fairPage();break
  case 'tradeHere':tradeHere(i);break
  case 'craftRoom':craftRoom();break
  case 'schoolCraft':schoolCraft(Number.isInteger(i)?i:0);break
  case 'blueprint':blueprint(i);break
  case 'forgeWild':forgeWild(i);break
  case 'vows':vowPage();break
  case 'vowPick':if(vows[i]){s.rules=i;save();if(screen==='library')library();else refreshKit();vowPage()}break
  case 'trophyHall':trophyHall();break
  case 'medalWorld':medalWorld(i);break
  case 'menagerie':menagerie();break
  case 'beastPick':if(s.pets.includes(i)){s.active=s.active===i?-1:i;refreshKit();menagerie()}break
  case 'befriend':if(data.fight&&canTame(data.fight)){data.fight.tamed=true;data.fight.result='win';finish()}break
  case 'fieldGuide':fieldGuide();break
  case 'readField':readField(i);break
  case 'answerField':readField(Math.floor(i/2),i%2);break
  case 'fastDuel':if(canShortcut(r))pop('<h2>По следам к дуэли</h2><p>Все местные карты сохранятся. За пропущенные бои не выдаются монеты и наборы. Их можно будет повторить из журнала.</p>'+button('close','Продолжить пешком')+button('skipToDuel','Выйти к сопернику','gold'));break
  case 'skipToDuel':if(canShortcut(r)){
   x.step=15;x.miss=0;x.assist=false;delete x.boon
   learnPath(r,0);learnPath(r,x.choice+1);if(x.proof)learnPath(r,2-x.choice)
   memories(r);island(r)
  }break
  case 'secondBook':if(chronicle().ends.length)secondBook();break
  case 'nightDeck':plusDeckReturn=true;sagaAction('sagaDeck');break
  case 'nightRun':wildStart('plus');break
  case 'dock':if(data.fight?.extra==='depth'&&!data.fight.result)delete s.cave;return false
  case 'extraNext':{
   const b=data.fight
   if(!b||!['story','depth','rival','plus'].includes(b.extra))return false
   data.fight=null;save()
   if(b.extra==='plus')secondBook()
   else {island(missions[b.m].r);if(b.extra==='depth'&&s.cave)deepGate()}
   break
  }
  default:return false
 }
 return true
}


function trophyHall(){
 const s=frontier()
 pop('<small>Звери · '+s.pets.length+'/12 · Сокровищницы · '+s.depths.length+'/12</small><h2>Стена трофеев</h2><p>Открой медальон, чтобы посмотреть находки из мира.</p><div class="trophyWall">'+realms.map(({r})=>{
  const earned=port(r).step===17
  return '<button class="medal" data-do="medalWorld:'+r+'" aria-label="'+realms[r].name+'">'+
  '<span class="'+(earned?'earned':'sealed')+'">'+art(637+r)+'</span><small>'+(earned?'✦ ':r+1+' ')+(s.pets.includes(r)?'♥ ':'')+(s.depths.includes(r)?'◆ ':'')+(s.rivals.includes(r)?'⚔':'')+'</small></button>'
 }).join('')+'</div>'+button('atFire','К очагу'))
}
function medalWorld(r){
 const s=frontier(),m=missions[questId(r,16)],done=port(r).step===17
 pop(panorama(r,done)+'<small>'+realms[r].name+'</small><h2>'+m.name+'</h2>'+
 (done?tile('view:'+(637+r),637+r,'Легендарная карта',cards[637+r].desc):'<p>Медальон откроется после победы в главе.</p>')+
 '<p>'+['Приручение','Сокровищница','Печать соперника'].map((name,i)=>([s.pets,s.depths,s.rivals][i].includes(r)?'✦ ':'◇ ')+name).join('<br>')+'</p>'+
 '<p>'+pins[r].map((n,j)=>(s.won.includes(r*3+j)?'✦ ':'◇ ')+n).join(' · ')+'</p>'+button('trophyHall','К трофеям'))
}

