const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'))
vm.runInThisContext('(function(assert){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert)
function main(){
 const fresh=(r=0,k=0,opts={})=>newFight(questId(r,k),startDeck(),{saga:true,...opts})
 function playAt(b,id,i=0){b.mana=10;b.hand=[id];assert.ok(play(b,0,i))}
 const prep=[
  b=>{},b=>b.trap='net',b=>b.mana=2,b=>b.stepUsed=true,b=>b.played=3,
  b=>{summon(b,3);summon(b,3)},b=>{summon(b,3);summon(b,3);b.stance=true},
  b=>b.hand=[],b=>b.ritualTurn=3,b=>b.trap='thorn',b=>{deploy(b,3,0);deploy(b,3,3)},
  b=>{b.cast=true;b.unitTurn=3}
 ]
 for(let r=0;r<12;r++){
  const [,k,start,n]=itineraries[r]
  assert.ok(![5,11,15,16,k].some(j=>j>=start&&j<start+n))
  const goals=Array.from({length:17},(_,j)=>goalAt({k:j,r})).filter(Boolean)
  assert.deepEqual(goals.sort((a,b)=>a-b),[-1,2,10,13])
  const boss=fresh(r,16)
  boss.turn=3;prep[r](boss)
  assert.equal(intent(boss).n,0)
  endTurn(boss);assert.equal(boss.parries,1)
  const b=fresh(r,k,{extra:'trial'})
  assert.equal(b.goal,-1)
  if(r===7){
   assert.ok(b.mirrors.every(id=>id<15&&cards[id].h))
   deploy(b,5,0);b.turn=3;checkTrail(b);assert.ok(foes(b).some(u=>u.id===5))
   continue
  }
  b.boss=0;settle(b);assert.equal(b.boss,1)
  b.turn=3
  for(let j=0;j<trailCounts[r];j++){
   b.team.fill(null)
   const pair=trailLane(b)??0
   deploy(b,0,pair)
   if(r!==10)deploy(b,0,pair+4)
   if(r===6||r===0)deploy(b,0,r===6?1:5)
   b.mana=2;b.stepUsed=true;b.stance=true;b.unitTurn=b.turn;b.cast=true
   checkTrail(b);assert.equal(b.task,j+1,'task '+r);b.turn++
   dawnGoal(b)
   if(j<trailCounts[r]-1)assert.equal(b.result,'')
  }
  if(r===5){assert.equal(b.result,'');hit(b,-1,1)}
  assert.equal(b.result,'win')
 }
 const old=fresh(0,8)
 delete old.goal;old.turn=9;dawnGoal(old);assert.equal(old.result,'win')
 const failed=fresh(0,3,{extra:'trial',turn:10,armor:200})
 endTurn(failed);assert.equal(failed.result,'loss')
 for(let j=1;j<=2;j++)for(const [id] of growthStories){
  const b=fresh(0,0,{forms:{[id]:j}})
  playAt(b,id);assert.ok(b.team[0])
 }
 const b=fresh(0,0,{forms:{12:2},gear:0})
 playAt(b,12);assert.ok(b.team[0].ready&&b.team[0].a===3)
 b.mana=0;assert.ok(shiftUnit(b,0,1));assert.equal(b.mana,0)
 const c=fresh(0,0,{gear:1})
 assert.equal(price(c,11),2);assert.equal(price(c,7),6)
 const d=fresh(0,0,{gear:2})
 playAt(d,0);playAt(d,4,1);assert.equal(d.team[2].id,37)
 const e=fresh(0,0,{gear:3})
 assert.ok(!skill(e,-1)&&skill(e,2));assert.equal(e.mana,0)
 const f=fresh(0,0,{gear:4});f.hand=[]
 for(let i=0;i<6;i++){deploy(f,0,0).h=0;settle(f)}assert.deepEqual(f.hand,[0,0])
 const g=fresh(0,0,{gear:5});g.hand=[10]
 assert.ok(ritual(g,0,true));assert.equal(g.hand.length,1);assert.equal(g.brew,1)
 for(let id=649;id<654;id++){
  const a=fresh()
  a.parts=4;a.discard=[0,5];deploy(a,82,1);a.enemy[2].h=5
  playAt(a,id)
  assert.ok([a.enemy[2].ice===1,a.enemy[2].mark,allies(a).length===4,a.armor===8,a.fire===2][id-649])
 }
 const z=fresh();z.enemy.fill(null);z.hp=6
 z.enemy[0]=unit(z,2);z.enemy[1]=unit(z,2);z.team[3]=unit(z,1)
 assert.equal(chooseTarget(z,z.enemy[0],[3,-1]),-1)
 console.log('12 routes, trial goals, boss counters, 60 forms, 6 artifacts, 5 secret cards, lethal and old saves OK')
}
