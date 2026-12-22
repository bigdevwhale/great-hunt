const assert=require('node:assert/strict')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds','salt'].map(f=>require('node:fs').readFileSync(__dirname+'/../'+f+'.js','utf8'))
require('node:vm').runInThisContext('(function(assert){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert)
function main(){
 let seed=8254
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fresh=(r,k,options={})=>newFight(questId(r,k),startDeck(),{saga:true,...options})
 const bow=fresh(0,0,{gear:3})
 assert.ok(!skill(bow,-1))
 assert.ok(skill(bow,2))
 endTurn(bow);assert.ok(reloading(bow));assert.ok(!skill(bow,bow.enemy.findIndex(Boolean)))
 endTurn(bow);assert.ok(!reloading(bow))
 const tired=fresh(0,0)
 tired.deck=[];tired.armor=80
 endTurn(tired);endTurn(tired)
 assert.equal(tired.fatigue,2);assert.equal(tired.hp,27)
 for(let r=0;r<12;r++){
  const elite=fresh(r,10)
  if(r<2)assert.equal(elite.plan,null) // magic joins in from chapter 3
  else assert.ok(elite.plan.elite&&elite.plan.traits.length===2)
  const lord=fresh(r,16)
  lord.boss=0;settle(lord)
  assert.equal(lord.phase,3);assert.ok(lord.shelter&&!lord.result)
  endTurn(lord);assert.ok(!lord.shelter)
  lord.boss=0;settle(lord);assert.equal(lord.result,'win')
 }
 for(let spell=0;spell<4;spell++){
  const b=fresh(1,7)
  const target=b.team[0]=unit(b,5),h=target.h,hp=b.hp+b.armor
  b.plan={spell,traits:[],period:4,next:1}
  enemyMagic(b)
  if(spell===0)assert.ok(target.ice)
  if(spell===1)assert.ok(b.snare)
  if(spell===3)assert.ok(foes(b)[0].h>cards[foes(b)[0].id].h)
  b.turn++;enemyMagic(b)
  if(!spell)assert.equal(target.h,h-3)
  if(spell===2)assert.equal(b.hp+b.armor,hp-3)
 }
 for(let f=0;f<15;f++){
  const id=674+f
  const b=newFight(22,preset(f,false).slice(0,29).concat(id),{saga:true})
  assert.ok(b.charters.includes(id)&&b.hand.includes(id))
  b.mana=3;assert.ok(play(b,b.hand.indexOf(id),-1))
  const plain=fresh(0,0)
  plain.hand=[id];plain.mana=3
  assert.ok(play(plain,0,-1));assert.equal(plain.hand.length,1)
  const trial=examFight(f)
  assert.equal(trial.deck.length,25);assert.deepEqual(trial.hand,familyIds(f))
  trial.passed=true;examDawn(trial);assert.ok(!trial.result)
  trial.kills=4;examDawn(trial);assert.equal(trial.result,'win')
 }
const report=[]
for(let f=0;f<15;f++){
 let w=0,t=0
 for(let j=0;j<40;j++){
  const b=examFight(f)
  while(!b.result&&b.turn<11){
   for(let p=0;p<6;p++){
    let ok=false
    for(const k of shuffle(b.hand.map((_,k)=>k))){
     const c=cards[b.hand[k]],i=c.h?b.team.findIndex((x,n)=>!x&&!b.blocks[n]):b.enemy.findIndex(Boolean)
     if(play(b,k,i)){ok=true;break}
    }
    if(!ok||(!b.passed&&charters[f][3](b)))break
   }
   if(b.passed||!charters[f][3](b))for(let i=0;i<8;i++){const opts=targets(b.team,i,b.enemy);if(opts.length)fight(b,i,opts[0])}
   endTurn(b)
  }
  if(b.result==='win'){w++;t+=b.turn-1}
 }
 report.push([schools[f],w,Math.round(t/w*10)/10])
}
for(const [school,wins] of report)assert.ok(wins>0,school)
for(const pet of [-1,0,1,3,11]){
 const wins=new Set()
 for(let m=22;m<262;m++){
  const tale=m>=226,i=m-226
  const mission=tale?questId(Math.floor(i/3),[0,4,9][i%3]):m
  for(let j=0;j<3;j++){
   const b=newFight(mission,startDeck(),{
    saga:true,pet,companion:pet>=0?1:0,armor:pet>=0?4:0,
    ...(tale?{extra:'story',storyId:i,task:0,goal:0}:{})
   })
   while(!b.result&&b.turn<50)endTurn(b)
   if(b.result==='win')wins.add(tale?talesWild[i][0]:missions[m].name)
  }
 }
 assert.deepEqual([...wins],[])
}
 console.log('Bow, fatigue, elite traits, spells, boss shields, 15 charters, trials and idle routes OK')
}
