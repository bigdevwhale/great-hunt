const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'))
vm.runInThisContext('(function(assert,rounds){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert,+process.argv[2]||10)
// Same combat priorities for all variants. The enemy board takes precedence.
function main(){
let seed=8254
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function run(m,deck,opts,smart=false,b=newFight(m,deck,opts)){
 while(!b.result&&b.turn<50){
  const first=b.enemy.findIndex(Boolean)
  const order=[...new Set(b.hand)].map(id=>cards[id]).sort((x,y)=>y.cost-x.cost)
  for(const c of order){
   const k=b.hand.indexOf(c.id)
   if(k<0||b.mana<price(b,c.id))continue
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
   if(opts.length)fight(b,i,smart?opts[0]:opts.includes(-1)?-1:opts[0])
  }
  if(b.chain)breakChain(b,-1)
  if(b.gear===3)skill(b,b.enemy.findIndex(Boolean));else skill(b,-1)
  endTurn(b)
  assert.ok(b.mana>=0&&b.hand.length<=9)
 }
 assert.ok(b.result,'timeout '+m)
 return b
}
if(process.argv.includes('--patrols')){
 // Matched deals for comparing changes to targeting, enemy recruitment and school decks.
 const series=[['Напрямую',false,-1],['Контроль',true,-1],...schools.map((name,i)=>[name,true,i])]
 for(const [name,smart,f] of series){
  const n=f<0?50:rounds,deck=f<0?startDeck():preset(f,false)
  let wins=0,last=0,first=0
  assert.ok(deck.every(id=>deck.filter(i=>i===id).length<=copyLimit(id)))
  for(let m=22;m<226;m++)for(let j=0;j<n;j++){
   seed=9234+7919*m+1123*j
   const b=run(m,deck,{saga:true,gear:-1},smart)
   if(b.result==='win'){wins++;if(m<90)first++;if(m>=158)last++}
  }
  console.log(name,wins,'/',n*204,'%',(wins/(2.04*n)).toFixed(1),'first',(first/(.68*n)).toFixed(1),'last',(last/(.68*n)).toFixed(1))
 }
 return
}
let attempts=0,stuck=[]
for(let m=22;m<226;m++){
 let j=0
 for(;j<50;j++){
  const d=startDeck()
  const b=newFight(m,d,{saga:true,armor:Math.min(15,3*j),companion:1,gear:3,pet:4,extra:"plus",plusRun:m-21})
  b.boss+=5;b.bonusHp=5
  run(m,d,{},true,b);attempts++
  if(b.result==="win")break
 }
 assert.ok(j<50,"blocked "+m)
 if(j>=15)stuck.push([m,j])
}
console.log("NG+",attempts,stuck)
for(const gear of [-1,2,3,4]){
 let w=0,t=0
 for(let r=0;r<12;r++)for(let k=0;k<17;k++)for(let j=0;j<20;j++){
 const m=questId(r,k);seed=9234+7919*m+1123*j
 const b=run(m,startDeck(),{saga:true,gear},true)
 w+=+(b.result==="win");t+=b.turn
 }
 console.log(gear,w,t/4080)
}

for(const r of [0,4,5,6,7,9]){
 let out=[]
 for(const mode of [0,1,2,3]){
 let won=0,alt=0,n=250,t=0
 const m=questId(r,itineraries[r][1])
 for(let j=0;j<n;j++){
 seed=9234+7919*m+1123*j
 const deck=startDeck()
 const o={saga:true,gear:mode===2?3:-1}
 if(mode>0)Object.assign(o,{armor:4,companion:1})
 const x=newFight(m,deck,o)
 if(mode===3){x.armor+=9;x.boss-=6;summon(x,19);x.proof=true}
 const b=run(m,deck,o,true,x)
 won+=+(b.result==='win');alt+=+(b.result==='win'&&b.boss>0);t+=b.turn
 }
 out.push([won,alt,t/n])
 }
 console.log(itineraries[r][0],JSON.stringify(out))
}
}
