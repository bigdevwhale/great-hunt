const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'))
vm.runInThisContext('(function(assert){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert)
function main(){
 let seed=81257
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 assert.equal(talesWild.length,36)
 assert.equal(storyEnds.length,36)
 assert.equal(cards.length,689)
 assert.equal(growthStories.length,30)
 assert.equal(new Set(growthStories.map(t=>t[0])).size,30)
 for(let r=0;r<12;r++){
  const m=questId(r,15),b=newFight(m,startDeck(),{saga:true})
  assert.equal(b.rivalDeck.length,29)
  assert.deepEqual([...b.rivalDeck,b.enemy[2].id].sort(),Array(5).fill(rivalCast[r][3]).flat().sort())
  assert.ok(rivalCast[r][3].every(id=>cards[id].h))
  const f=newFight(questId(r,1),startDeck(),{saga:true,pet:r})
  assert.ok(f.hand.length<=9)
 }
 const fresh=(vow=0)=>newFight(questId(0,0),startDeck(),{saga:true,vow})
 for(let i=654;i<674;i++){
  const b=fresh();b.hand=[i];b.mana=10;b.discard=[0,5,8];deploy(b,0,0);deploy(b,4,4)
  assert.ok(play(b,0,-1),cards[i].name)
  assert.ok(b.mana>=0&&b.hand.length<=9&&b.team.length===8)
  endTurn(b);assert.ok(b.hp<=30)
 }
 const bank=fresh(1);endTurn(bank);assert.equal(bank.mana,3)
 const blood=fresh(2);blood.hand=[8];play(blood,0,-1);assert.equal(blood.hp,28);assert.equal(blood.mana,1)
 const seedling=fresh(3);seedling.hand=[]
 for(let i=0;i<3;i++){deploy(seedling,0,0).h=0;settle(seedling)}
 assert.equal(seedling.hand[0],3);assert.equal(price(seedling,3),0)
 const lone=fresh(4);lone.hand=[3];play(lone,0,0);assert.equal(lone.team[0].a,3)
 // Search for an actual solution with the starter deck. No modified hands,
 // skipped enemy turns, injected wins, companions or post-start state changes.
 function attempt(i){
  const r=Math.floor(i/3),m=questId(r,[0,4,9][i%3])
  const b=newFight(m,startDeck(),{saga:true,extra:'story',storyId:i,task:0,armor:3})
  const cells=Array.from({length:8},(_,j)=>j)
  while(!b.result&&b.turn<=12){
   const move=()=>{
    for(const a of shuffle([...cells]))for(const d of shuffle([...cells]))if(shiftUnit(b,a,d))return
   }
   const stance=({14:'rally',19:'net',25:'rally',32:'thorn'})[i]
   if(stance&&Math.random()<.65)tactic(b,stance)
   for(let c=0;c<6;c++){
    const choices=shuffle(b.hand.map((_,k)=>k))
    if(c&&Math.random()<.22)break
    let used=false
    for(const k of choices){
     const x=cards[b.hand[k]]
     if(i===2&&b.mana===x.cost||i===15&&b.mana<x.cost+2&&Math.random()<.7)continue
     if((i===23||i===29)&&!x.h&&Math.random()<.55&&ritual(b,k,false)){used=true;break}
     const places=shuffle([...cells])
     if(i===0||i===18)places.sort((a,b)=>Number([1,2].includes(a%4))-Number([1,2].includes(b%4)))
     if(i===1||i===3||i===13)places.sort((a,b)=>b-a)
     if(i===16||i===14||i===24)places.sort((a,b)=>a-b)
     if([9,22,31].includes(i))places.sort((a,c)=>Number(!!b.team[c^4])-Number(!!b.team[a^4]))
     if([...places,-1].some(t=>play(b,k,t))){used=true;break}
    }
    if(!used)break
   }
   if([3,10,18,25,33].includes(i))move()
   if(stance)tactic(b,stance)
   if(i!==2&&i!==15&&i!==35)skill(b,b.enemy.findIndex(Boolean))
   for(const j of shuffle([...cells])){
    const t=targets(b.team,j,b.enemy).find(t=>t>=0)
    if(t!=null&&(Math.random()<.52||cards[b.team[j].id].trait==='bow'||i===17))fight(b,j,t)
   }
   endTurn(b)
  }
  return b
 }
 const tries=[]
 for(let i=0;i<36;i++){
  let b,n=0
  do {b=attempt(i);n++}while(b.result!=='win'&&n<500)
  assert.equal(b.result,'win',talesWild[i][0])
  assert.ok(b.boss>0&&b.task>=talesWild[i][3]&&b.turn<=13)
  tries.push(n)
 }
 console.log('Starter solutions found for all 36 stories. Attempts until first win',tries.join(','))
}
