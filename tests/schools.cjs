const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'))
vm.runInThisContext('(function(assert,rounds,limit){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert,+process.argv[2]||12,limit)
function limit(id){return id<15||id>=22&&id<97?2:0}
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

for(let f=-2;f<15;f++){
 const deck=f<0?startDeck():preset(f)
 assert.equal(deck.length,30)
 let wins=0,turns=0,boss=0,titan=0,alt=0,times=0,played=0
 const trials=rounds
 for(let r=0;r<12;r++)for(let k=3;k<17;k++)for(let j=0;j<trials;j++){
  const m=questId(r,k)
  seed=9234+7919*m+1123*j
  const d=deck.slice()
  if(f===-1)for(let l=0;l<3;l++)d[d.indexOf([12,6,4][l])]=kinId(r,l)
  const b=run(m,d,{saga:true})
  const won=+(b.result==='win')
  wins+=won;turns+=b.turn;boss+=k===16?won:0;titan+=missions[m].titan?won:0;alt+=won&&b.boss>0?1:0
  times+=b.turn>=8?1:0;played+=Object.keys(b.playedCards).some(id=>+id>=97)?1:0
 }
 const rate=(w,n=168)=>Math.round(w*100/(n*trials))
 console.log(schools[f]||(f===-2?'Старт':'Три местных'),'wins%',rate(wins),'regular',rate(wins-titan,132),'boss',rate(titan,36),'final',rate(boss,12),'turns',(turns/168/trials).toFixed(1),rate(played))
}
}
