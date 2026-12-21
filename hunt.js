'use strict'
// A lane has a front position (0..3) and a rear position (4..7).
const cards=[
 ['Барсук',2,2,4,'Страж. На фронте принимает все атаки бойцов.','guard'],
 ['Серый волк',3,4,3,'Натиск. Атакует сразу после выхода.','rush'],
 ['Лучница',3,3,3,'Стрелок. Бьёт из тыла и по любой цели.','bow'],
 ['Побег',1,1,2,'В начале вашего хода получает +1/+1.','grow'],
 ['Сокол',2,2,2,'Стрелок. Бьёт из тыла и по любой цели.','bow'],
 ['Щитоносец',4,3,7,'Страж. На фронте принимает все атаки бойцов.','guard'],
 ['Юнга',2,2,2,'При выходе берёт карту.','draw'],
 ['Терновепрь',5,5,6,'Натиск. Атакует сразу после выхода.','rush'],
 ['Огненная стрела',2,0,0,'Наносит 4 урона выбранному врагу.','fire'],
 ['Стужа',2,0,0,'Наносит 2 урона существу. Оно пропускает следующий ход.','ice'],
 ['Живица',1,0,0,'Лечит охотника на 5. Возьмите карту.','heal'],
 ['Зов стаи',3,0,0,'Все ваши бойцы получают +2/+1.','call'],
 ['Волчонок',1,1,2,'Получает +1 к атаке при выходе другого союзника.','pack'],
 ['Охотничий костёр',3,0,0,'До конца боя лечит всех ваших бойцов на 1 в конце хода.','camp'],
 ['Бруно',4,3,5,'Пирог восстанавливает 4 здоровья охотника и 2 каждому союзнику.','pie'],
 ['Корнеед',4,4,5,'В начале вашего хода получает +1/+1.','grow'],
 ['Праотец',9,10,14,'Каждый свободный участок занимает Побег.','forest'],
 ['Снежный барс',4,4,4,'Натиск. Атакует сразу после выхода.','rush'],
 ['Белый пастырь',9,9,15,'Замораживает всех врагов на один ход.','winter'],
 ['Эйра',4,4,4,'Стрелок. При выходе берёт две карты.','bow'],
 ['Лесной друид',4,2,6,'Другие союзники получают +1/+2 при его выходе.','druid'],
 ['Цепная молния',4,0,0,'Наносит 3 урона существу, затем ещё двум другим по 2 и 1.','chain']
].map(([name,cost,a,h,desc,trait],id)=>({name,cost,a,h,desc,trait,id}))
const missions=[
 {id:15,zone:'Верден',name:'Тропа шипов',hp:17,pool:[3,3,12,0,1,7],story:'Заросли проглотили единственный мост. Из-под корней доносится скрежет. Что-то грызёт опоры.',end:'На мосту остался обломок рога. Из трещины тянется чёрная нить. Она уходит в горы за следами великого оленя.'},
 {id:16,zone:'Верден',name:'Шаги Праотца',hp:38,pool:[3,0,12,3,1,7],story:'Олень несёт на рогах целый лес. Чёрные нити впились в его ноги и тянут к деревне. Оборви их, пока он не сделал следующий шаг.',end:'Праотец опускает голову. На ладонь падает семя, тёплое, как яйцо в трюме. На обрывке нити виден узел Гильдии.'},
 {id:17,zone:'Хрим',name:'По тонкому льду',hp:21,pool:[12,4,12,1,6,17],story:'Эйра прикладывает варежку к уху. «Тише. Это не ветер». Снежный барс уже крадётся по следу корабля.',end:'Барс уходит в метель. Эйра находит в снегу медный колокольчик. Такие носят только звери Белого пастыря.'},
 {id:18,zone:'Хрим',name:'Звон над ущельем',hp:42,pool:[12,0,4,1,5,17],story:'Вместо языка в колоколе бьётся клубок чёрной нити. С каждым ударом замерзает ещё один дом. Освободи Пастыря от чар.',end:'На перевал возвращается весна. Эйра срезает с колокола печать Гильдии. В каюте изнутри по скорлупе стучат ровно в такт утихшему звону.'}
]
const schools=['Стая','Стужа','Грибница','Улей','Следопыты','Чаща','Некроманты','Механизмы','Пламя','Алхимики','Броня','Корсары','Драконы','Духи','Цирк']
const baseFamilies=[10,0,4,5,4,10,11,0,8,1,3,0,0,8,3,5,5,1,1,1,5,9]
cards.forEach(c=>c.family=baseFamilies[c.id])
const additions=[
 ['Лесной щенок',1,1,2,'Получает +1 к атаке при выходе союзника.','pack'],
 ['Рыжий клык',2,2,1,'Натиск. Если рядом есть Стая, получает +2 к атаке.','rush'],
 ['Песнь волков',3,0,0,'Позови двух щенков 1/2 в свободные клетки.'],
 ['Белая вожачка',4,3,5,'Даёт другим бойцам Стаи +1/+1 при выходе и новым волкам, пока жива.'],
 ['Дикая погоня',4,0,0,'Подними всю Стаю для ещё одной атаки. Возьми карту.'],
 ['Полярная сова',2,1,2,'Стрелок. Замораживает сильнейшего врага при выходе.','bow'],
 ['Ледяной тролль',3,2,5,'Страж. Получает +2 к атаке за каждого замороженного врага.','guard'],
 ['Северная рысь',3,3,3,'Натиск. Убивает замороженную цель до ответного удара.','rush'],
 ['Снежинка',4,0,0,'Заморозь всех врагов. Уже замороженным нанеси 3 урона.'],
 ['Вьюжница',5,3,4,'При выходе и каждое утро замораживает сильнейшего врага.'],
 ['Поганка',1,1,2,'При гибели отравляет всех врагов на 1.'],
 ['Жаба',2,2,3,'Отравляет сильнейшего врага на 2 при выходе.'],
 ['Паразит',3,2,3,'Получает +1/+1 за каждую смерть отравленного врага.'],
 ['Споры',3,0,0,'Все враги получают 1 яд. Яд наносит урон перед их ходом.'],
 ['Мицелий',5,4,6,'Удваивает яд на врагах. Здоровым даёт 2 яда.'],
 ['Пчела',1,1,2,'Натиск. Мёд и пасека создают таких же пчёл.','rush'],
 ['Пасечник',2,2,4,'Каждое утро лечит охотника на 2.'],
 ['Матка',3,2,5,'При выходе даёт пчёлам +2/+1. Усиливает и новых пчёл.'],
 ['Липовый мёд',1,0,0,'Восстанови 3 здоровья, призови пчелу и возьми карту.'],
 ['Пасека',2,0,0,'Возьми карту. До конца боя каждое лечение охотника зовёт пчелу за каждую пасеку.'],
 ['Лис-разведчик',1,1,2,'Помечает сильнейшего врага. Он получает на 2 больше урона от атак.'],
 ['Арбалетчик',2,2,2,'Стрелок. За убийство отмеченной цели возьми две карты.','bow'],
 ['Беркут',3,3,3,'Натиск. При выходе наносит 3 урона каждой отмеченной цели.','rush'],
 ['Облава',2,0,0,'Пометь всех врагов и возьми карту.'],
 ['Ловчая',4,3,4,'Стрелок. За каждую гибель отмеченного врага даёт 2 энергии в твой ход.','bow'],
 ['Росток',1,0,2,'В начале твоего хода получает +1/+1.','grow'],
 ['Садовник',3,2,3,'При выходе все остальные бойцы Чащи получают +1/+2.'],
 ['Живой дуб',4,2,4,'Страж. Утром получает +1/+1, если рядом есть другой боец Чащи.','guard'],
 ['Весна',3,0,0,'Всем бойцам +0/+2. Бойцам Чащи ещё +1 к атаке.'],
 ['Каменный великан',9,7,7,'Стоит на 1 меньше за каждого союзника, минимум 5.'],
 ['Костяк',1,2,1,'После гибели вернётся в руку один раз за бой на всю колоду.'],
 ['Ворон',2,2,3,'Стрелок. Берёт карту, если в сбросе есть боец.','bow'],
 ['Чернокнижник',3,3,4,'Возвращает последнего павшего в руку.'],
 ['Последняя свеча',2,0,0,'Подними павшего с 1 здоровьем. Если нельзя, возьми карту.'],
 ['Могильник',5,4,5,'При выходе получает +1/+1 за павшего в сбросе, до +5/+5.'],
 ['Заводная мышь',1,2,2,'При гибели оставляет 2 детали вместо одной.'],
 ['Медный страж',3,3,5,'Страж. Тратит до 3 деталей на +1/+1 за каждую.','guard'],
 ['Часовщик',3,2,4,'Чинит последний погибший механизм, возвращая его на поле.'],
 ['Шестерёнка',1,0,0,'Получи 2 детали и возьми карту. Все погибшие механизмы оставляют детали.'],
 ['Паровик',6,5,6,'Тратит все детали на 2 урона вожаку за каждую, до 10 урона.'],
 ['Саламандра',1,1,3,'Поджигает вожака на 1. Огонь наносит урон и убывает на 1 каждый ход.'],
 ['Огненный баран',3,3,4,'Натиск. Если вожак горит, получает +2/+1.','rush'],
 ['Жар-птица',4,3,4,'Стрелок. При гибели добавляет 3 огня.','bow'],
 ['Огнешар',2,0,0,'Добавь 2 огня вожаку.'],
 ['Вулкан',5,4,6,'Наносит всем врагам урон, равный огню на вожаке, до 5.'],
 ['Бутылочник',1,1,3,'Приносит 1 реагент. Каждые 3 реагента дают Живицу и 1 энергию.'],
 ['Безумец',2,3,3,'Добавляет 2 реагента и меняет местами свою атаку и здоровье, если сварил зелье.'],
 ['Травница',2,3,4,'Каждые сыгранные чары дают 1 реагент.'],
 ['Звёздный настой',2,0,0,'Получи 2 реагента, восстанови 4 здоровья и возьми карту.'],
 ['Котелок',3,4,5,'За каждое сваренное зелье получает +2/+2 при выходе.'],
 ['Жук-латник',1,1,3,'Даёт 2 брони охотнику. Броня поглощает урон.'],
 ['Броневепрь',2,3,4,'При выходе получает +1 к атаке за 2 брони, до +4.'],
 ['Кузнец',3,2,5,'Каждое утро даёт 2 брони.'],
 ['Кованый щит',2,0,0,'Получи 5 брони и возьми карту.'],
 ['Бастион',5,3,8,'Страж. При выходе наносит вожаку урон в размере брони, до 7.','guard'],
 ['Корсар',2,2,4,'Натиск. При ударе по вожаку приносит монету в руку.','rush'],
 ['Купец',2,2,3,'Даёт две монеты в руку. Они действуют лишь в бою.'],
 ['Мимик',3,3,4,'Съедает слабейшего другого союзника и прибавляет себе его атаку и здоровье.'],
 ['Дублон',0,0,0,'Восстанови 1 энергию. Каждый третий дублон приносит карту.'],
 ['Капитан',5,4,5,'При выходе даёт всем союзникам +1/+1 за сыгранный дублон, до +3/+3.'],
 ['Яйцо',1,0,3,'Через 3 утра вылупится крылатый дракон 6/6 с натиском.'],
 ['Хранитель яиц',2,2,3,'Ускоряет пробуждение драконов на 1 утро и даёт им +0/+2.'],
 ['Спящий дракон',3,0,7,'Через 2 утра проснётся с атакой 7.'],
 ['Тёплое гнездо',2,0,0,'Призови яйцо и приблизь пробуждение всех спящих на 1 утро.'],
 ['Крылатый дракон',6,6,6,'Натиск. При розыгрыше добавляет 2 огня вожаку.','rush'],
 ['Огонёк',1,2,1,'При гибели передаёт свою атаку следующему призванному бойцу.'],
 ['Олень-предок',3,2,4,'При гибели передаёт следующему бойцу +2/+3.'],
 ['Проводник',2,2,4,'Пока жив, падение любого другого союзника даёт наследнику +1/+1.'],
 ['Маска',2,0,0,'Следующему призванному бойцу +3/+2.'],
 ['Лев-призрак',5,4,5,'Удваивает полученное при выходе наследство.'],
 ['Акробат',1,1,4,'Получает +1 к атаке за другие карты, сыгранные в этот ход.'],
 ['Двойник',2,1,3,'Копирует текущие атаку и здоровье сильнейшего союзника.'],
 ['Иллюзионист',3,3,4,'Добавляет в руку копию последних сыгранных чар.'],
 ['Цилиндр',1,0,0,'Создай копию слабейшего союзника с 1 здоровьем. В одиночку возьми карту.'],
 ['Директор',4,4,5,'Создаёт копию сильнейшего другого союзника без эффекта выхода.']
]
additions.forEach(([name,cost,a,h,desc,trait=''],n)=>cards.push({name,cost,a,h,desc,trait,id:n+22,family:Math.floor(n/5)}))
const encounters=[
 [25,'Волчий распадок',21,[22,23,1,25],'Каждый третий ход выводит щенка.','У каждого волка на шее медная бирка. Кто-то считает их по головам.','Вожачка выводит нас к сгоревшей заставе. Бирки там складывали в мешки.'],
 [36,'Под землёй',23,[32,33,34,36],'Споры ранят на 2 через ход, если врагов хотя бы двое.','Под пнями гудит хор. Грибы повторяют голос пропавшего почтальона.','На дне норы лежит письмо. «Не позволяйте им добраться до ульев».'],
 [39,'Восковые сады',24,[37,37,38,39],'Каждый второй ход зовёт пчелу.','Чёрный воск запечатал выход. Пчёлы бросаются на шум двигателя.','В сотах застряла шестерёнка с гербом Гильдии.'],
 [46,'Соль на следах',26,[42,43,44,46],'Каждый третий ход бьёт сильнейшего союзника на 3.','Ловчая берёт след корабля. «За ваше яйцо дают целый флот».','Она бросает нам карту. За яйцом уже идёт другой охотник.'],
 [51,'Каменный перевал',32,[47,48,3,49],'Каждый второй ход укрепляет свой фронт на +0/+2.','Одна из скал повернулась. За плечом великана блестит натянутый трос.','Под камнями открывается ход в старую литейную.'],
 [54,'Курган писем',26,[52,53,54,56],'Каждый второй ход поднимает последнего павшего врага с 1 здоровьем.','Письма мёртвых летят в порт. Одно подписано именем Бруно.','«Я же просил вернуть рецепт», — бурчит Бруно, пряча письмо.'],
 [61,'Литейная',31,[57,58,59,61],'Каждый третий ход выставляет медного стража.','Машины плетут чёрную нить. В чугунном котле что-то стучит в ответ нашему яйцу.','Под крышкой спит маленький дракон. У него нет тени.'],
 [66,'Огненный брод',28,[62,63,64,66],'Каждый второй ход обжигает всех союзников на 1.','Река горит до самого дна. По воде идут босые звери без теней.','Под слоем золы проступает причал. Туда ведут все нити.'],
 [68,'Плавучая аптека',24,[67,68,69,71],'Каждый третий ход лечится на 4.','«Каплю тени для удачи?» В банках за спиной аптекаря бьются волчьи силуэты.','Бруно выдёргивает пробки. По мостовой разбегаются десятки теней.'],
 [81,'Чёрный причал',29,[77,78,79,81],'Если в руке больше четырёх карт, наносит ещё 2 урона.','Капитан держит на якоре корабль без команды. В трюме — груз чужих теней.','В судовом журнале значится последний заказ. Тень Праотца.'],
 [86,'Колыбель',32,[82,83,63,86],'На пятом ходу выходит дракон 6/6.','Из расселины под гнездом слышен плач. Драконица защищает последнее яйцо.','Крылом она указывает путь к рогам над лесом.'],
 [96,'Балаган зеркал',27,[92,93,94,96],'Каждый третий ход копирует самого слабого союзника.','В зазеркалье Бруно в мундире Гильдии. Он пытается нас предупредить.','В кармане остаётся осколок. В нём видно, где нить тоньше всего.'],
 [19,'Эйра · дуэль',26,[27,12,4,19],'Помнит любимый приём после победы над ней.','Эйра преграждает путь. «Посмотрим, чему ты научился с нашей встречи».','«На этот раз яйцо твоё. В следующий раз я буду готова».'],
 [1197,'Пожиратель снов',38,[92,53,93,94],'Каждый третий ход копирует сильнейшего союзника.','Во сне твоя команда перешла на другую сторону зеркала.','Наутро отражения снова на месте.'],
 [1198,'Король бурь',40,[4,12,43,64],'После каждого второго хода сдвигает оба твоих ряда вправо.','Разряд молнии пришивает парус к туче.','Гром откликается на голос яйца.'],
 [1199,'Мать глубин',42,[32,33,34,49],'Каждый ход затопляет свободную клетку на три хода.','Вода стоит стеной. По ту сторону из глубины смотрит огромный глаз.','Море возвращает карту затонувших дорог.'],
 [1200,'Великая наковальня',40,[57,58,59,61],'Каждый второй ход воссоздаёт последнего уничтоженного врага.','Гора куёт армию, мерно отбивая такт.','Последний удар раскалывает цепь.'],
 [1201,'Тысячелетний змей',44,[47,28,44,49],'Каждый четвёртый ход возвращает до 8 потерянных за два хода жизней.','Следы уводят назад во вчерашний день.','Первый раз за тысячу лет здесь наступает завтра.']
]
for(const [id,name,hp,pool,rule,story,end] of encounters)missions.push({id,name,hp,pool,rule,story,end,zone:id>196?'Разлом':'Верден'})
const bossNames=['Пожиратель снов','Король бурь','Мать глубин','Великая наковальня','Тысячелетний змей']
const titleOf=id=>cards[id]?.name||bossNames[id-1197]||realms[id-700]?.cast[15]
const colossus=m=>m===1||m===3||m>=17&&m<22||!!missions[m]?.titan
const cold=m=>m===2||m===3
missions[1].rule='Каждый второй ход корни закрывают свободную клетку на 2 хода. Следы ослабляют колосса, два следа останавливают корни.'
missions[3].rule='Каждый второй ход замораживает карту в руке на ход. Растопи лёд за 1 энергию или разыграй Костёр.'
const perks=['Первые чары каждого хода бесплатны','Первый боец в бою оставляет копию','Излишек лечения даёт броню','Каждый павший союзник наносит 1 урон вожаку','Каждые пятые чары удваиваются']
const quests=['Победи без чар','Защити караван 10 ходов','Поймай живьём при 1–5 ♥','Победи колодой с ценой карт до 3','Победи с 20 ♥ или больше']
function upgradeFight(b){
 return Object.assign(b,{playedCards:{},trap:'',stepUsed:false,stance:false,armor:0,fire:0,parts:0,brew:0,potions:0,hive:0,gold:0,inherit:[0,0],blocks:Array(8).fill(0),spells:0,played:0,units:0,chill:-1,grave:[],discard:[],past:[],kills:0,wolves:0,clues:0,contract:-1,relic:-1,...b})
}
function startDeck(){return Array.from({length:30},(_,i)=>i%15)}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function draw(b,n=1){
 while(n--&&b.hand.length<9&&b.deck.length)b.hand.push(b.deck.pop())
}
function newFight(m,deck,opts={}){
 const b={m,turn:1,mana:1,hp:30,boss:missions[m].hp,team:Array(8).fill(null),enemy:Array(8).fill(null),deck:shuffle([...deck]),hand:[],camp:0,skill:false,uid:0,phase:1,log:'Выберите карту в руке.',result:''}
 upgradeFight(b)
 Object.assign(b,opts)
 b.cheap=deck.every(id=>cards[id].cost<=3)
 if(m===1)b.boss-=b.clues*3
 if(b.chapter){
  b.chain=4;b.blocks[6]=999
  if(b.boon===1)b.armor+=5
  if(b.boon===2)b.fire+=3
 }
 if(b.companion===1)b.armor+=3
 draw(b,b.companion===2?5:4)
 const one=id=>cards[id].cost===1
 const recruit=id=>one(id)&&cards[id].h>0
 const opening=b.saga&&!b.extra&&m===questId(0,0)&&deck.some(recruit)?recruit:one
 if(!b.hand.some(opening)){
  const i=b.deck.findIndex(opening)
  if(i>=0)[b.hand[0],b.deck[i]]=[b.deck[i],b.hand[0]]
 }
 b.enemy[2]=unit(b,m<2?3:m<4?12:missions[m].pool[0])
 b.enemy[2].fresh=true
 if(b.saga){
  const local=new Set(deck.filter(id=>cards[id].realm===missions[m].r).map(id=>cards[id].face))
  if(local.size>=3){b.local=true;b.armor+=3;draw(b)}
  const clan=schools.findIndex((_,f)=>deck.filter(id=>cards[id].family===f).length>=10)
  if(clan>=0&&b.schoolTest==null){b.clan=clan;give(b,80)}
 }
 if(b.saga){
  setupTrail(b,deck)
  if(missions[m].k===duel)setRival(b,missions[m].r)
  if(b.pet>=0)beastGifts[b.pet][2](b)
 }
 if(b.companion>=3)supplies[b.companion-3][1](b)
 if(b.saga)windStart(b,deck)
 else if(deck.some(id=>cards[id].charter))dealCharter(b,deck)
 if(b.enemy[2].id===82)b.enemy[2].sleep=3
 return b
}
function unit(b,id){
 const {a,h,trait}=cards[id]
 return {id,a,h,max:h,key:++b.uid,ready:trait==='rush',ice:0}
}
function buff(u,a,h){u.a+=a;u.h+=h;u.max+=h}
function heal(u,n){u.h=Math.min(u.max,u.h+n)}
function allies(b){return b.team.filter(Boolean)}
const foes=b=>b.enemy.filter(Boolean)
const strongest=row=>row.filter(Boolean).sort((a,b)=>b.a-a.a||b.h-a.h)[0]
const weakest=row=>row.filter(Boolean).sort((a,b)=>a.a-b.a||a.h-b.h)[0]
const openSlot=b=>b.team.findIndex((u,i)=>!u&&!b.blocks[i])
const family=(u,f)=>cards[u.id].family===f
function give(b,id){if(b.hand.length<9)b.hand.push(id)}
function damage(b,n){const lost=Math.min(n,b.armor);b.armor-=lost;b.hp-=n-lost}
function restore(b,n){
 const excess=Math.max(0,b.hp+n-30)
 b.hp+=n-excess
 if(b.relic===2)b.armor+=excess
 for(let j=0;j<b.hive&&openSlot(b)>=0;j++)summon(b,37)
}
function reagent(b,n){
 b.brew+=n
 if(b.brew>=3){b.brew-=3;b.potions++;give(b,10);b.mana++}
}
function advance(b,u){
 if(!u.sleep||--u.sleep)return
 if(u.id===82){u.id=86;buff(u,6,3)}else u.a+=7
 u.ready=true
}
function summon(b,id){
 const i=openSlot(b)
 if(i<0)return
 return deploy(b,id,i,true)
}
function duplicate(b,x,fragile=false){
 const i=openSlot(b)
 if(i<0||!x)return false
 b.team[i]={...x,key:++b.uid,h:fragile?1:x.h,ready:false}
 return true
}
function revive(b,mode){
 const ids=b.discard
 for(let i=ids.length-1;i>=0;i--){
  const id=ids[i]
  if(!cards[id].h||(mode===59&&cards[id].family!==7))continue
  if(mode===54){if(b.hand.length>=9)return false;give(b,id)}
  else{const x=summon(b,id);if(!x)return false;if(mode===55)x.h=1}
  ids.splice(i,1);return true
 }
 return false
}
function deploy(b,id,i,token=false){
 const c=cards[id],u=unit(b,id),others=allies(b),en=foes(b),target=strongest(en)
 const growth=others.filter(x=>family(x,5))
 for(const x of others){
  if(cards[x.id].trait==='pack')x.a++
  if(!token&&c.trait==='druid')buff(x,1,2)
  if(x.id===25&&family(u,0))buff(u,1,1)
  if(x.id===39&&id===37)buff(u,2,1)
 }
 b.team[i]=u
 if(id===82||id===84)u.sleep=id===82?3:2
 const factor=id===91?2:1
 if(b.inherit[0]||b.inherit[1])u.bequest=true
 buff(u,b.inherit[0]*factor,b.inherit[1]*factor);b.inherit=[0,0]
 if(id===1&&b.evo===1)buff(u,1,1)
 if(token)return u
 if(id===1&&b.evo===2)summon(b,22)
 if(c.trait==='draw'||id===19)draw(b,id===19?2:1)
 if(c.trait==='pie'){restore(b,4);allies(b).forEach(x=>heal(x,2))}
 if(c.trait==='forest')while(openSlot(b)>=0)summon(b,3)
 if(c.trait==='winter')en.forEach(x=>x.ice=1)
 switch(id){
  case 23:if(others.some(x=>family(x,0)))u.a+=2;break
  case 25:others.filter(x=>family(x,0)).forEach(x=>buff(x,1,1));break
  case 27:case 31:if(target)target.ice=1;break
  case 28:u.a+=en.filter(x=>x.ice).length*2;break
  case 33:if(target)target.poison=(target.poison||0)+2;break
  case 36:en.forEach(x=>x.poison=2*(x.poison||1));break
  case 39:others.filter(x=>x.id===37).forEach(x=>buff(x,2,1));break
  case 42:if(target)target.mark=true;break
  case 44:en.forEach(x=>{if(x.mark)x.h-=3});break
  case 48:growth.forEach(x=>buff(x,1,2));break
  case 53:if(b.discard.some(j=>cards[j].h))draw(b);break
  case 54:case 59:revive(b,id);break
  case 56:{const n=Math.min(5,b.discard.filter(j=>cards[j].h).length);buff(u,n,n);break}
  case 58:{const n=Math.min(3,b.parts);b.parts-=n;buff(u,n,n);break}
  case 61:b.boss-=Math.min(10,2*b.parts);b.parts=0;break
  case 62:b.fire++;break
  case 63:if(b.fire)buff(u,2,1);break
  case 66:en.forEach(x=>x.h-=Math.min(5,b.fire));break
  case 67:reagent(b,1);break
  case 68:{const prev=b.potions;reagent(b,2);if(prev<b.potions){u.max=u.a;[u.a,u.h]=[u.h,u.a]}break}
  case 71:buff(u,b.potions*2,b.potions*2);break
  case 72:b.armor+=2;break
  case 73:u.a+=Math.min(4,Math.floor(b.armor/2));break
  case 76:b.boss-=Math.min(7,b.armor);break
  case 78:give(b,80);give(b,80);break
  case 79:{const x=weakest(others);if(x){buff(u,x.a,x.h);x.h=0}break}
  case 81:{const n=Math.min(3,b.gold);allies(b).forEach(x=>buff(x,n,n));break}
  case 83:others.filter(x=>x.sleep).forEach(x=>{buff(x,0,2);advance(b,x)});break
  case 86:b.fire+=2;break
  case 92:u.a+=b.played;break
  case 93:{const x=strongest(others);if(x){u.a=x.a;u.h=u.max=x.h}break}
  case 94:if(b.lastSpell!=null)give(b,b.lastSpell);break
  case 96:duplicate(b,strongest(others));break
 }
 if(c.secret)secretPlay(b,u,target)
 if(b.vow===4&&!others.length)buff(u,2,2)
 if(b.forms||b.gear===2)onEntry(b,u,i)
 if(c.realm!=null)traveller(b,u,i)
 if(!b.units++&&b.relic===1)duplicate(b,u)
 return u
}
function castSpell(b,c,t){
 if(c.charter)return castCharter(b,c)
 if(c.heirloom)return relicBook[c.id-654][7](b)
 const en=foes(b)
 switch(c.id){
  case 21:if(b.enemy[t])links(b,t).forEach((j,n)=>b.enemy[j].h-=3-n);break
  case 8:if(t===-1)b.boss-=4;else if(b.enemy[t])b.enemy[t].h-=4;break
  case 9:if(b.enemy[t]){b.enemy[t].ice=1;b.enemy[t].h-=2}break
  case 10:restore(b,5);draw(b);break
  case 11:allies(b).forEach(u=>buff(u,2,1));break
  case 13:b.camp++;b.chill=-1;break
  case 24:summon(b,22);summon(b,22);break
  case 26:allies(b).filter(x=>family(x,0)).forEach(x=>x.ready=true);draw(b);break
  case 30:en.forEach(x=>{if(x.ice)x.h-=3;x.ice=1});break
  case 35:en.forEach(x=>x.poison=(x.poison||0)+1);break
  case 40:restore(b,3);summon(b,37);draw(b);break
  case 41:b.hive++;draw(b);break
  case 45:en.forEach(x=>x.mark=true);draw(b);break
  case 50:allies(b).forEach(x=>buff(x,family(x,5)?1:0,2));break
  case 55:if(!revive(b,55))draw(b);break
  case 60:b.parts+=2;draw(b);break
  case 65:b.fire+=2;break
  case 70:reagent(b,2);restore(b,4);draw(b);break
  case 75:b.armor+=5;draw(b);break
  case 80:b.mana++;if(++b.gold%3===0)draw(b);break
  case 85:summon(b,82);allies(b).forEach(x=>advance(b,x));break
  case 90:b.inherit[0]+=3;b.inherit[1]+=2;break
  case 95:if(!duplicate(b,weakest(allies(b)),true))draw(b);break
 }
}
function losses(b){
 if(b.fates)fateLosses(b)
 b.team.forEach((u,i)=>{
  if(!u||u.h>0)return
  b.discard.push(u.id);b.team[i]=null
  if(b.saga)dropSeed(b)
  if(b.gear===4)b.fallen=(b.fallen||0)+1
  if(u.amber||b.gear===4&&[3,6].includes(b.fallen))give(b,u.id)
  if(u.legacy)kinFall(b,u)
  if(b.relic===3)b.boss--
  if(u.id===32)foes(b).forEach(x=>x.poison=(x.poison||0)+1)
  if(u.id===52&&!b.bones&&b.hand.length<9){b.bones=true;give(b,52);b.discard.pop()}
  if(family(u,7))b.parts+=u.id===57?2:1
  if(u.id===64)b.fire+=3
  if(u.id===87)b.inherit[0]+=u.a
  if(u.id===88){b.inherit[0]+=2;b.inherit[1]+=3}
  for(const x of allies(b))if(x.id===89&&x.h>0){b.inherit[0]++;b.inherit[1]++}
 })
 b.enemy.forEach((u,i)=>{
  if(!u||u.h>0)return
  if(b.wind&&u.spines&&!b.moving)damage(b,2)
  b.kills++;b.grave.push(u.id);b.enemy[i]=null
  for(const x of allies(b)){
   if(x.id===34&&u.poison)buff(x,1,1)
   if(x.id===46&&u.mark&&!b.moving)b.mana+=2
  }
 })
}
function price(b,id){
 if(b.free?.[id])return 0
 const c=cards[id]
 if(!c.h&&b.relic===0&&!b.cast)return 0
 const base=id===51?Math.max(5,c.cost-allies(b).length):c.cost
 return Math.max(0,base+(b.gear===1?(c.h?Number(c.cost>=5):-Number(c.cost>=3)):0)-(b.vow===2&&!b.cast&&!c.h?2:0))
}
function special(b){
 const {m,turn:t}=b,even=t%2===0,third=t%3===0
 const row=allies(b),top=strongest(row)
 function spawn(id,life){
  const i=b.enemy.indexOf(null)
  if(i<0||id==null)return
  const u=b.enemy[i]=unit(b,id);u.ice=1
  if(life)u.h=life
  return u
 }
 function block(n){
  const i=openSlot(b)
  if(i>=0)b.blocks[i]=n
 }
 b.blocks=b.blocks.map(n=>Math.max(0,n-1));b.chill=-1
 if(b.saga)return sagaWeather(b,spawn,block)
 switch(m){
  case 1:if(even&&b.clues<2)block(2);break
  case 3:if(even&&!b.camp&&b.hand.length)b.chill=b.hand.findIndex(id=>id!==13);break
  case 4:if(third)spawn(22);break
  case 5:if(even&&foes(b).length>=2)damage(b,2);break
  case 6:if(even)spawn(37);break
  case 7:if(third&&top)top.h-=3;break
  case 8:if(even)b.enemy.slice(0,4).forEach(x=>x&&buff(x,0,2));break
  case 9:case 20:if(even&&(!b.chapter||b.chain)&&spawn(b.grave.at(-1),m===9?1:0))b.grave.pop();break
  case 10:if(third)spawn(58);break
  case 11:if(even)row.forEach(x=>x.h--);break
  case 12:if(third)b.boss=Math.min(missions[m].hp,b.boss+4);break
  case 13:if(b.hand.length>4)damage(b,2);break
  case 14:if(t===5)spawn(86);break
  case 15:case 17:if(third&&top)spawn((m===17?top:weakest(row)).id);break
  case 16:if(even&&b.rival==='army'&&top)top.h-=2
   if(b.rival==='magic'&&b.cast)damage(b,2);break
  case 18:if(even)for(const i of [0,4]){
   const lanes=[i,i+1,i+2,i+3].filter(j=>!b.blocks[j])
   const units=lanes.map(j=>b.team[j])
   lanes.forEach((j,k)=>b.team[j]=units[(k+units.length-1)%units.length])
  }break
  case 19:block(3);break
  case 21:if(t%4===0)b.boss+=Math.min(8,Math.max(0,b.past.at(-2)-b.boss));break
 }
}
function chooseTarget(b,u,options){
 // Plan lethal across the remaining attackers. A blocked or sleeping unit cannot contribute.
 if(b.saga&&options.includes(-1)){
  const reach=b.enemy.slice(b.enemy.indexOf(u)).reduce((sum,v,i)=>{
   if(!v||v.ice||v.sleep)return sum
   const j=b.enemy.indexOf(u)+i
   const free=cards[v.id].trait==='bow'||!(j>=4&&b.enemy[j-4])&&![b.team[j%4],b.team[j%4+4]].some(x=>x&&!x.hidden)
   return sum+(free?v.a:0)
  },0)
  if(reach>=b.hp+b.armor)return -1
 }
 const score=j=>{
  if(j===-1&&b.patrol===0)return 22+u.a
  if(j===-1)return b.hp+b.armor<=u.a?1000:3+u.a+(b.hp<=10?8:0)
  const v=b.team[j],safe=cards[u.id].trait==='bow'||u.h>v.a
  if(b.saga){
   const kill=v.h<=u.a,behind=j<4&&b.team[j+4]
   const threat=v.a+(cards[v.id].trait==='bow'?2:0)+(v.huntBoost?v.a:0)
   const exposes=behind&&cards[behind.id].trait!=='bow'?behind.a:0
   return (b.patrol===3&&cards[v.id].trait==='bow'?8:0)+(b.patrol===2&&safe?5:0)+(kill?10+threat-exposes:Math.min(u.a,v.h)+threat*.5)+(safe?3:-u.a-2)+(v.id===38&&b.hive?6:0)
  }
  return (v.h<=u.a?9:0)+v.a+(safe?3:-4)+(cards[v.id].trait==='bow'||[31,38,39,74].includes(v.id)?4:0)
 }
 return options.sort((x,y)=>score(y)-score(x))[0]
}
function objective(b){
 return [!b.spells,b.turn>10,b.captured,b.cheap,b.hp>=20][b.contract]
}
function capture(b){
 if(b.chain>0||b.contract!==2||b.result||b.boss>5||b.boss<=0)return false
 b.captured=true;b.result='win';return true
}
// Tactics use the same energy as cards. A fighter keeps its readiness when moving.
function movable(b,i,j){
 const u=b.team[i]
 return !!(u&&!b.result&&!b.stepUsed&&(b.gear===0||b.mana>=1)&&!u.sleep&&!u.ice&&Number.isInteger(j)&&j>=0&&j<8&&!b.team[j]&&!b.blocks[j]&&
  Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))===1)
}
function shiftUnit(b,i,j){
 if(!movable(b,i,j))return false
 b.team[j]=b.team[i];b.team[i]=null;b.stepUsed=true;if(b.gear!==0)b.mana--
 b.log=cards[b.team[j].id].name+' меняет позицию.'
 return true
}
function tactic(b,mode){
 if(b.skill||b.mana<2||b.result)return false
 if(mode==='rally'){
  if(!allies(b).length)return false
  b.stance=true;b.log='Строй · сосед слева или справа даёт +2 к атаке до конца хода.'
 }else if(['net','thorn'].includes(mode)&&!b.trap){
  b.trap=mode;b.log=mode==='net'?'Сеть остановит первого атакующего.':'Шипы ранят первого атакующего на 4 до удара.'
 }else return false
 b.mana-=2;b.skill=true;return true
}
function aid(b,i){
 return b.stance&&((i%4>0&&b.team[i-1])||(i%4<3&&b.team[i+1]))?2:0
}
function breakChain(b,i){
 if(!b.chain||b.result)return false
 if(i===-1){
  if(b.mana<2)return false
  b.mana-=2;b.chain-=2
 }else{
  const u=b.team[i]
  if(!u?.ready||u.ice||u.sleep||!u.a)return false
  b.chain-=u.a+aid(b,i);u.ready=false
 }
 b.chain=Math.max(0,b.chain)
 if(!b.chain){
  b.blocks[6]=0;b.boss-=4;draw(b);b.log='Цепь разбита · карта и 4 урона вожаку.'
  settle(b)
 }else b.log='Прочность цепи · '+b.chain
 return true
}
function targets(us,i,them){
 const u=us[i]
 if(!u||!u.ready||u.ice||u.sleep||!u.a)return []
 const open=them.map((x,j)=>x&&!x.hidden?j:null).filter(j=>j!==null)
 const guard=open.filter(j=>j<4&&cards[them[j].id].trait==='guard')
 if(guard.length)return guard
 if(cards[u.id].trait==='bow')return [...open,-1]
 const lane=i%4
 if(i>=4&&us[lane])return []
 const front=open.filter(j=>j<4),back=open.filter(j=>j>=4&&!them[j-4])
 return [...front,...back,...((!them[lane]||them[lane].hidden)&&(!them[lane+4]||them[lane+4].hidden)?[-1]:[])]
}
function settle(b){
 losses(b)
 if(b.boss<=0&&(b.schoolTest!=null||b.storyId!=null||b.extra==='trial'&&![5,7].includes(missions[b.m].r)||b.chain>0||b.contract===1&&b.turn<=10||b.goal===-1&&missions[b.m].r===5&&b.task<3))b.boss=1
 if(b.wind)finalStand(b)
 if(b.boss<=0)b.result='win'
 else if(b.hp<=0)b.result='loss'
 else if(colossus(b.m)&&b.phase===1&&b.boss<=(missions[b.m].hp+(b.saga?b.bonusHp||0:0))/2){
  b.phase=2;b.log=b.m===1?'Вторая фаза! Корни ожили.':'Вторая фаза! Враг усиливает отряд.'
  if(b.saga){
   turningPoint(b);awakenZone(b)
   if(b.extra==='salt'&&b.zone)for(let i=0;i<2;i++){
    const j=b.enemy.indexOf(null)
    if(j>=0)b.enemy[j]={...unit(b,b.saltArt),ice:1}
   }
  }
  const slot=b.enemy.indexOf(null)
  if(slot!==-1){
   b.enemy[slot]=unit(b,b.m===1?15:b.m===3?17:missions[b.m].pool.at(-1))
   b.enemy[slot].ice=1
  }
  b.enemy.forEach(u=>{if(u)buff(u,1,1)})
  if(b.wind)finalStand(b)
 }
}
function hit(b,j,n){if(j===-1)b.boss-=n;else b.enemy[j].h-=n;settle(b)}
function fight(b,i,j,ai=false){
 const us=ai?b.enemy:b.team,them=ai?b.team:b.enemy
 if(b.result||!targets(us,i,them).includes(j))return false
 const u=us[i],t=them[j],n=u.a*(u.huntBoost?2:1)+(ai?0:aid(b,i))+(t?.mark?2:0)
 u.ready=false;u.huntBoost=false
 if(!ai&&b.snare){b.snare=false;u.h-=2;b.log='Капкан · 2 урона до удара.';if(u.h<=0){settle(b);return true}}
 if(t){
  if(!ai&&u.id===29&&t.ice)t.h=0
  else{t.h-=n;if(cards[u.id].trait!=='bow')u.h-=t.a}
  if(!ai&&u.stalk&&t.h<=0){u.hidden=true;u.huntBoost=true}
  if(!ai&&u.id===43&&t.mark&&t.h<=0)draw(b,2)
  if(!ai&&t.h<=0&&family(u,0))b.wolves++
 }else if(ai)damage(b,u.a)
 else{b.boss-=n;if(u.id===77)give(b,80)}
 b.log=cards[u.id].name+' наносит '+n+' урона.'
 settle(b);return true
}
function canPlay(b,k,t){
 const c=cards[b.hand[k]]
 if(!c||b.result||b.chill===k||price(b,c.id)>b.mana||b.vow===2&&b.hp<=bloodCost(b,c.id))return false
 if(c.h)return Number.isInteger(t)&&t>=0&&t<8&&!b.team[t]&&!b.blocks[t]
 if(c.trait==='fire')return t===-1||!!b.enemy[t]
 if(c.trait==='ice'||c.trait==='chain')return !!b.enemy[t]
 if(c.trait==='call')return allies(b).length>0
 return true
}
function links(b,t){
 return [t,...b.enemy.map((u,j)=>u?j:-1).filter(j=>j!==-1&&j!==t).sort((a,c)=>Math.abs(a%4-t%4)-Math.abs(c%4-t%4))].slice(0,3)
}
function play(b,k,t){
 if(!canPlay(b,k,t))return false
 const c=cards[b.hand[k]]
 if(b.vow===2)payFor(b,c.id);else b.mana-=price(b,c.id)
 b.hand.splice(k,1);if(b.free?.[c.id])b.free[c.id]--
 if(k<b.chill)b.chill--
 b.log=c.name+' · '+c.desc
 if(c.h){if(c.family===14)b.circusTurn=b.turn;b.unitTurn=b.turn;deploy(b,c.id,t)}
 else{
  b.discard.push(c.id);b.spells++;b.cast=true;b.lastSpell=c.id
  allies(b).forEach(u=>{if(u.id===69)reagent(b,1)})
  castSpell(b,c,t)
  if(b.relic===4&&b.spells%5===0)castSpell(b,c,t)
 }
 b.playedCards[c.id]=(b.playedCards[c.id]||0)+1
 b.played++;settle(b)
 return true
}
// A ritual consumes a spell in place of its printed effect, once per turn.
function ritual(b,k,healInstead){
 const c=cards[b.hand[k]]
 if(!c||c.h||b.chill===k||b.result||b.ritualTurn===b.turn||price(b,c.id)>b.mana||b.vow===2&&b.hp<=bloodCost(b,c.id))return false
 b.ritualTurn=b.turn;if(b.vow===2)payFor(b,c.id);else b.mana-=price(b,c.id)
 b.hand.splice(k,1);if(b.free?.[c.id])b.free[c.id]--
 if(k<b.chill)b.chill--
 b.discard.push(c.id);b.spells++;b.cast=true;b.played++
 if(healInstead)restore(b,2+c.cost)
 else b.armor+=1+c.cost
 allies(b).forEach(u=>{if(u.id===69)reagent(b,1)})
 if(b.gear===5){draw(b);reagent(b,1)}
 b.log=c.name+(healInstead?' · ритуал исцеления':' · ритуал защиты')
 return true
}
const shotCost=b=>b.gear===3&&b.turn%3===1?1:2
const shotDamage=b=>b.gear===3&&b.turn%3===1?3:2
const reloading=b=>b.gear===3&&b.reload===b.turn
function skill(b,t){
 const string=b.gear===3,cost=shotCost(b),n=shotDamage(b)
 if(b.skill||reloading(b)||b.mana<cost||b.result||!(!string&&t===-1||b.enemy[t]))return false
 if(string)b.reload=b.turn+1
 b.skill=true;b.mana-=cost;b.log='Точный выстрел · '+n+' урона.';hit(b,t,n);return true
}
function intent(b){
 const heavy=colossus(b.m)&&b.turn%3===0, lane=(b.turn+b.m)%4
 if(heavy&&b.saga&&canDeflect(b))return {heavy,lane,n:0,label:'Шквал сорван'}
 const n=heavy?(b.phase===3?7:b.phase===2?6:4)-(b.m===1&&b.clues?1:0):b.phase
 return {heavy,lane,n,label:heavy?(b.m===1?'Корни':b.m===3?'Лавина':'Шквал')+' · '+n+' по линии '+(lane+1):'Удар по вам · '+n}
}
function endTurn(b,record=()=>{}){
 if(b.result)return
 b.moving=true
 if(b.schoolTest!=null){b.passed=b.passed||!!charters[b.schoolTest][3](b);b.oldPotions=b.potions}
 if(b.shelter)b.callMet=!!lastCalls[b.call][2](b)
 const strike=intent(b)
 if(b.saga){b.deflected=!!canDeflect(b);if(b.deflected)b.parries=(b.parries||0)+1;checkTrail(b)}
 b.stance=false
 if(b.chain)damage(b,1)
 const passive=b.camp||b.fire||foes(b).some(u=>u.poison)
 b.past.push(b.boss)
 allies(b).forEach(u=>heal(u,b.camp))
 foes(b).forEach(u=>u.h-=u.poison||0)
 if(b.fire)b.boss-=b.fire--
 settle(b)
 if(b.result){record('camp');return}
 if(passive)record('camp')
 const {heavy,lane,n}=b.saga&&missions[b.m].k===legend&&strike.heavy?strike:intent(b)
 if(heavy){
  for(const i of [lane,lane+4])if(b.team[i])b.team[i].h-=n
  if(b.m===3)for(const i of [lane,lane+4])if(b.team[i])b.team[i].ice=1
 }else damage(b,n)
 special(b)
 if(b.wind)enemyMagic(b)
 settle(b)
 record('boss',lane,n)
 for(const [i,u] of b.enemy.entries()){
  if(b.result)return
  if(!u)continue
  if(u.ice){u.ice--;continue}
  if(cards[u.id].trait==='grow'&&!u.fresh)buff(u,1,1)
  if(u.sleep)advance(b,u)
  u.fresh=false
  u.ready=true
  const options=targets(b.enemy,i,b.team)
  const j=chooseTarget(b,u,options)
  if(j!==undefined&&b.trap){
   const net=b.trap==='net'
   b.trap=''
   if(net)u.ice=1
   else u.h-=4
   settle(b);record('trap',i,net)
   if(b.result)return
   if(net||u.h<=0)continue
  }
  if(j!==undefined&&fight(b,i,j,true))record('attack',i,j)
 }
 if(b.result)return
 const elite=b.m>=7&&b.m!==18
 let supply=Math.min(9,b.turn+(colossus(b.m)&&b.m!==18&&!b.saga?1:0))
 const task=missions[b.m],pool=b.mirrors||task.pool
 const surge=b.saga&&!task.titan&&![0,2,5].includes(task.r)&&b.turn>=5&&b.turn%2===1
 for(let p=0;p<(b.saga?(surge||b.turn>=7&&b.turn%2===1?2:1):(b.phase===2||elite&&b.turn>=6&&![10,12,14,15,17,19].includes(b.m)?2:1));p++){
  if(b.lesson||b.reinforceLate&&b.turn<=2||b.rested&&b.turn===3&&[0,2,5,8,9,11].includes(task.r)&&!(task.r===9&&task.k!==0)||b.mirrors&&(p>0||b.turn%3===0))break
  const free=[0,1,2,3,4,5,6,7].filter(i=>!b.enemy[i])
  if(!free.length)break
  const pick=b.rivalDeck?drawRival(b,supply):pool.filter(id=>cards[id].cost<=supply)
  if(!free.length||!pick.length)break
  const best=pick.reduce((a,id)=>cards[id].cost>cards[a].cost?id:a)
  const id=(elite||b.m===2||b.m>=4&&b.m<7)&&Math.random()<.42?best:pick[Math.floor(Math.random()*pick.length)]
  const rank=i=>(b.team[i%4]?.a||0)+(b.team[i%4+4]?.a||0)+(i<4?3:cards[id].trait==='bow'?5:0)
  const position=i=>{
   if(!b.saga)return rank(i)
   const bow=cards[id].trait==='bow',partner=b.enemy[i^4]
   const exposed=i>=4&&!partner
   const blocks=i<4&&partner&&cards[partner.id].trait!=='bow'
   return (b.patrol===0&&!b.team[i%4]&&!b.team[i%4+4]?16:b.patrol===1?rank(i):0)+rank(i)+(bow&&i>=4?(exposed?2:6):0)-(blocks?partner.a+3:0)-(i>=4&&partner&&!bow?6:0)
  }
  const slot=free.sort((x,y)=>position(y)-position(x))[0]
  for(const u of b.enemy)if(u&&cards[u.id].trait==='pack')u.a++
  const recruit=b.enemy[slot]=unit(b,id)
  if([5,6,10,12,13,15,19].includes(b.m))buff(recruit,1,1)
  if(b.saga){recruitPatrol(b,recruit,p);windRecruit(b,recruit,p)}
  if(b.saga&&!b.mirrors&&!task.titan&&task.r!==0&&b.turn%3===0&&p===0&&(b.rank!==3||b.turn%2===0))buff(recruit,1,1)
  if(id===82)recruit.sleep=3
  if(id===39||id===25)for(const x of foes(b))if(x.id===(id===39?37:22))buff(x,1,1)
  if(id===93&&foes(b).length>1)recruit.a=strongest(b.enemy).a
  supply-=cards[id].cost
 }
 b.nightKills=b.kills
 record('deploy')
 b.turn++;b.spellsBefore=b.spells;b.stepUsed=false;b.moving=false;b.cast=false;b.played=0
 if(b.saga){if(b.schoolTest!=null)examDawn(b);else if(b.storyId!=null)storyDawn(b);else dawnGoal(b);if(!b.result&&b.extra==='trial'&&b.turn>10)b.result='loss';if(b.result)return}
 if(b.chapter===2&&b.turn>12){b.result='loss';return}
 if(b.chapter===1&&!b.chain&&b.turn>8){b.result='win';return}
 if(b.chapter===3&&!b.chain&&b.kills>=7){b.result='win';return}
 if(b.contract===1&&b.turn>10){b.result='win';return}
 b.mana=Math.min(10,b.turn+(b.schoolTest!=null?2:0))+(b.vow===1?Math.min(2,b.mana):0);b.skill=false
 if(b.mail?.length)mailCall(b)
 allies(b).forEach(u=>{if(u.hidden)u.hidden=false})
 allies(b).forEach(u=>{u.ready=!u.ice;u.ice=0;if(cards[u.id].trait==='grow')buff(u,1,1)
  if(u.id===31){const v=strongest(b.enemy);if(v)v.ice=1}
  if(u.id===38)restore(b,2)
  if(u.id===49&&allies(b).some(x=>x!==u&&family(x,5)))buff(u,1,1)
  if(u.id===74)b.armor+=2
  advance(b,u)
 })
 if(!b.lesson&&(!b.deck.length||b.turn>26)){
  b.fatigue=(b.fatigue||0)+1
  b.hp-=b.fatigue
  if(b.hp<=0){b.result='loss';b.exhausted=true;return}
 }
 draw(b,b.hand.length<2?2:1)
 b.log='Ход '+b.turn+(b.deck.length?(b.turn<=3?' · Зелёный ободок — боец готов.':''):' · Истощение · каждое утро теряешь всё больше ♥.')
}
if(typeof module!=='undefined')module.exports={ritual,tactic,aid,shiftUnit,movable,breakChain,price,schools,objective,capture,upgradeFight,cards,missions,startDeck,newFight,play,targets,fight,skill,endTurn,intent,canPlay}
