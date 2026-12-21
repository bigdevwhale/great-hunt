const assert=require('node:assert/strict')
const {newFight,play,targets,fight,skill,endTurn,intent,canPlay,cards,startDeck}=require('../hunt.js')
let seed=8254
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function run(m){
 const b=newFight(m,startDeck())
 while(!b.result&&b.turn<50){
  const first=b.enemy.findIndex(Boolean)
  const order=cards.slice().sort((x,y)=>y.cost-x.cost)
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
   if(c.id===9)i=first
   if(canPlay(b,k,i))play(b,k,i)
  }
  for(const i of [4,5,6,7,0,1,2,3]){
   const opts=targets(b.team,i,b.enemy)
   if(opts.length)fight(b,i,opts.includes(-1)?-1:opts[0])
  }
  skill(b,-1)
  endTurn(b)
  assert.ok(b.mana>=0&&b.hand.length<=9)
 }
 assert.ok(b.result)
 return b
}
for(let m=0;m<4;m++){
 const a=Array.from({length:300},()=>run(m))
 const w=a.filter(b=>b.result==='win')
 assert.ok(w.length)
 console.log('Encounter',m,'wins',w.length,'/ 300, average turns', (a.reduce((s,b)=>s+b.turn,0)/a.length).toFixed(2))
}
for(const c of cards){
 const b=newFight(1,startDeck())
 b.hand=[c.id];b.mana=10
 if(c.id===11){b.hand.push(12);play(b,1,0)}
 assert.ok(play(b,0,c.h?1:2),c.name)
 if(c.id===16)assert.equal(b.team.filter(Boolean).length,8)
 if(c.id===18)assert.equal(b.enemy[2].ice,1)
}
console.log('All cards OK')
const b=newFight(3,startDeck())
b.hand=[0,21,9]
b.mana=10
assert.ok(play(b,2,2))
// Freeze a surviving opponent, then ensure the playback contains only real attacks.
const frozen=newFight(3,startDeck())
frozen.enemy[2].ice=1
const actions=[]
endTurn(frozen,(kind,i,j)=>actions.push([kind,i,j]))
assert.deepEqual(actions.map(a=>a[0]),['boss','deploy'])
assert.equal(frozen.hp,29)
assert.equal(frozen.enemy[2].ice,0)
const attacked=[]
endTurn(frozen,(kind,i,j)=>{if(kind==='attack')attacked.push([i,j])})
assert.ok(attacked.some(([i,j])=>i===2&&j===-1))
console.log('Frozen enemy playback OK')
