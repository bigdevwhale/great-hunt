const assert=require('node:assert/strict')
const {newFight,play,targets,fight,skill,endTurn,intent,canPlay,cards,startDeck}=require('../hunt.js')
let seed=8254
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function run(m,deck,opts,b=newFight(m,deck,opts)){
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
   if(c.id===9||c.id===21)i=first
   if(canPlay(b,k,i))play(b,k,i)
  }
  for(const i of [4,5,6,7,0,1,2,3]){
   if(b.chain&&b.team[i]?.ready&&b.team[i].a>=b.chain)require('../hunt.js').breakChain(b,i)
   const opts=targets(b.team,i,b.enemy)
   if(opts.length)fight(b,i,opts.includes(-1)?-1:opts[0])
  }
  if(b.chain)require('../hunt.js').breakChain(b,-1)
  skill(b,-1)
  endTurn(b)
  assert.ok(b.mana>=0&&b.hand.length<=9)
 }
 assert.ok(b.result,'timeout '+m)
 return b
}
const {missions,schools}=require('../hunt.js')
const vm=require('node:vm')
const ctx={cards,schools}
vm.runInNewContext(require('node:fs').readFileSync(__dirname+'/../campaign.js','utf8'),ctx)
function rate(m,deck,opts={},n=100){
 const a=Array.from({length:n},()=>run(m,deck,opts))
 return Math.round(100*a.filter(b=>b.result==='win').length/n)
}
for(const [i,m] of missions.entries()){
 const prepared={clues:2,companion:1,relic:1}
 console.log(i,m.name,rate(i,startDeck()),rate(i,startDeck(),prepared))
}
for(const [i,s] of schools.entries()){
 const deck=ctx.preset(i,false)
 assert.equal(deck.length,30)
 console.log(s,rate(1,deck),rate(1,deck,{clues:2,companion:1,relic:i%5}))
}
const engine=require('../hunt.js')
const state={...engine,shuffle:a=>a,save:()=>{},board:()=>{},sel:null,limit:id=>id<15||state.data.world.owned.includes(id)?2:0}
vm.runInNewContext(require('node:fs').readFileSync(__dirname+'/../campaign.js','utf8'),state)
let complete=0
vm.runInNewContext(require('node:fs').readFileSync(__dirname+'/../lodge.js','utf8'),state)
for(let n=0;n<100;n++){
 state.data={wins:[],deck:state.preset(n%15,false),coins:20}
 const w=state.world()
 w.owned=[...new Set(state.data.deck.filter(id=>id>=22))]
 w.run={step:0,path:[],hp:30,relic:n%5,clues:0,purse:0}
 for(const m of [6,7,9,15,1]){
  const r=w.run
  if(r.step===1||r.step===3)r.hp=30
  if(m===1)assert.equal(r.clues,2)
  state.launch(m,'path')
  const b=run(m,[],{},state.data.fight)
  state.award(b)
  if(b.result!=='win')break
  if(m===1){assert.equal(w.hunts,1);assert.equal(w.run,null);complete++}
 }
}
console.log('Full voyages, no retries:',complete,'/ 100')
assert.ok(complete>0)
for(const [stage,m] of [13,19,11,20,17,21,18].entries()){
 const opt={chapter:1+Math.floor(stage/2),stage}
 const first=rate(m,startDeck(),{...opt,boon:1})
 const second=rate(m,ctx.preset(1,false),{...opt,boon:2,companion:1})
 console.log('Horizon',stage+1,first,second)
 assert.ok(first+second>0)
}
