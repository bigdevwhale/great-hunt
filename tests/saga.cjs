const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'))
vm.runInThisContext('(function(assert,rounds){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert,+process.argv[2]||10)
function main(){
let seed=8254
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function run(m,deck,opts,b=newFight(m,deck,opts)){
 while(!b.result&&b.turn<50){
  const first=b.enemy.findIndex(Boolean)
  const order=[...new Set(b.hand)].map(id=>cards[id]).sort((x,y)=>y.cost-x.cost)
  for(const c of order){
   const k=b.hand.indexOf(c.id)
   if(k<0||b.mana<c.cost)continue
   let i=-1
   if(c.h){
    const places=[0,1,2,3],warn=intent(b)
    if(c.trait==='bow')places.unshift(4,5,6,7)
    else places.push(4,5,6,7)
    i=places.find(j=>!b.team[j]&&!b.blocks[j]&&(!warn.heavy||warn.lane!==j%4))
   }
   if(c.id===9||c.id===21)i=first
   if(canPlay(b,k,i))play(b,k,i)
  }
  for(const i of [4,5,6,7,0,1,2,3]){
   if(b.chain&&b.team[i]?.ready&&b.team[i].a>=b.chain)breakChain(b,i)
   const opts=targets(b.team,i,b.enemy)
   if(opts.length)fight(b,i,opts.includes(-1)?-1:opts[0])
  }
  if(b.chain)breakChain(b,-1)
  skill(b,-1)
  endTurn(b)
  assert.ok(b.mana>=0&&b.hand.length<=9)
 }
 assert.ok(b.result,'timeout '+m)
 return b
}

assert.equal(cards.length,689)
assert.equal(new Set(cards.slice(97,277).map(c=>c.desc)).size,180)
assert.equal(new Set(missions.slice(22).filter(m=>m.titan).map(m=>signal(m)[1])).size,36)
assert.equal(missions.length,238)
assert.equal(missions.filter((_,m)=>colossus(m)).length,43)
for(const v of realms)assert.equal(scraps[v.r].length,15)
for(const c of cards.slice(97,649)){
 const b=newFight(questId(c.realm,0),startDeck(),{saga:true})
 b.hand=[c.id];b.mana=10;b.parts=2;b.cast=true;b.lastSpell=10
 assert.ok(play(b,0,4))
 const unitPlayed=allies(b).find(u=>u.id===c.id);unitPlayed.h=0;settle(b)
 assert.ok(!allies(b).includes(unitPlayed)&&b.hand.length<=9)
}
for(let j=3;j<=15;j++)assert.ok(newFight(0,startDeck(),{companion:j}).hp===30)
// The first hunt gives the player a body to deploy without changing deck contents.
const beforeOpenings=seed
const starter=startDeck(),first=questId(0,0)
for(let i=0;i<5000;i++){
 const b=newFight(first,starter,{saga:true})
 assert.ok(b.hand.some(id=>cards[id].cost===1&&cards[id].h))
 assert.deepEqual([...b.hand,...b.deck].sort(),[...starter].sort())
}
const healerOnly=starter.map(id=>[3,12].includes(id)?1:id)
assert.ok(newFight(first,healerOnly,{saga:true}).hand.includes(10))
for(const {r} of realms)for(const hazard of [0,12]){
 const k=(hazard+45-3*r)%15,m=questId(r,k)
 const b=newFight(m,starter,{saga:true})
 b.turn=3;b.enemy.fill(null);special(b)
 const u=b.enemy[0]
 assert.equal(cards[u.id].realm,r)
 assert.deepEqual([u.a,u.h],hazard?[3,3]:[1,2])
 assert.ok(missions[m].danger.includes(u.a+'/'+u.h))
 if(!r&&!k)assert.equal(cards[u.id].name,'Зимородок')
}
seed=beforeOpenings
console.log('5000 first hands and 24 local reinforcements OK')
// The main route: ten different stops with every story beat, special goal and guardian; old saves land on it.
for(const {r} of realms){
 assert.equal(new Set(routes[r]).size,10)
 for(const k of [0,3,5,6,11,12,15,16,itineraries[r][1],itineraries[r][2]])assert.ok(onRoute(r,k),r+' misses '+k)
}
for(let k=0;k<=17;k++){
 globalThis.data={wins:[],coins:0,deck:starter};const x=port(0)
 x.step=k;if(k>6)x.choice=0
 settleRoutes()
 assert.ok(x.step>=k&&(x.step===17||onRoute(0,x.step)))
 if(x.step!==k)for(let j=0;j<Math.min(x.step,15);j++)assert.ok(world().owned.includes(kinId(0,j)))
 const at=x.step;settleRoutes();assert.equal(x.step,at)
}
delete globalThis.data
for(const {r} of realms)for(let k=0;k<17;k++){const m=missions[questId(r,k)];assert.ok(m.hp>=20&&m.hp<=52,m.name+' '+m.hp)}
seed=beforeOpenings
console.log('Routes, old saves and health limits OK')
let overall=0,total=0
for(let r=0;r<12;r++){
 let turns=0
 let rates=[]
 for(let k=0;k<17;k++){
  let n=0,a=0,w=0
  for(let i=0;i<rounds;i++){
   const d=i%3===0?startDeck():preset(i%15,false)
   const b=run(questId(r,k),d,{saga:true,companion:1,armor:k>=6?3:0,proof:true})
   w+=Number(b.result==='win');n++;a+=b.turn
  }
  rates.push((onRoute(r,k)?'*':'')+Math.round(100*w/n))
  if(rounds>=60&&onRoute(r,k))assert.ok(w/n>.12,'wall at '+r+' / '+k)
  overall+=w
  turns+=a/Math.max(1,w)
 }
 total+=turns
 console.log(r,rates.join(' '),'turns',Math.round(turns))
}
console.log('win %',Math.round(overall*100/204/rounds),'turns',Math.round(total))

const reports=[]
for(let n=0;n<rounds;n++){
 let turns=0,attempts=0,extra=0
 const previous=['','']
 for(let r=0;r<12;r++)for(const k of routes[r]){
  const m=questId(r,k),path=(n+r)%2
  let won=false
  for(let tries=0;tries<50&&!won;tries++){
   const help=Math.min(5,tries),deck=n%3===0||tries>=3?startDeck():preset((n+r)%15,false)
   if(n%3===2&&r&&tries<3)deck.splice(10,6,...[0,1,2].flatMap(j=>[kinId(r-1,j),kinId(r-1,j,1+path)]))
   const b=newFight(m,deck,{saga:true,help,armor:help*3+(k>=6&&path?4:0),companion:r?1:0,counter:k===15?previous[r%2]:'',proof:n%4!==0})
   if(!path&&k>=6)give(b,80)
   if(k===16&&b.proof)b.boss-=4
   b.boss-=help*2
   if(help>=3){summon(b,19);b.proof=true}
   if(help>=4)summon(b,5)
   if(help===5)b.reinforceLate=true
   b.bonusHp=b.boss-missions[m].hp
   run(m,deck,{},b)
   if(tries>=8)console.log('retry',n,m,tries,b.turn,b.boss,b.hp)
   turns+=b.turn;attempts++
   if(help)extra++
   won=b.result==='win'
   if(k===15&&won)previous[r%2]=b.spells*2>b.units?'magic':'army'
  }
  assert.ok(won,'blocked at '+m)
 }
 reports.push({turns,attempts,extra})
}
reports.sort((a,b)=>a.turns-b.turns)
console.log('Full routes',rounds,'min, median, max',reports[0],reports[Math.floor(rounds/2)],reports.at(-1))
}
