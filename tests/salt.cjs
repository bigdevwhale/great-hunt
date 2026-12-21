const assert=require('node:assert/strict')
const files=['hunt','campaign','lodge','bestiary','saga','roads','trails','wilds','winds','salt'].map(f=>require('node:fs').readFileSync(__dirname+'/../'+f+'.js','utf8'))
require('node:vm').runInThisContext('(function(assert){'+files.join('\n')+'\n;('+main.toString()+')()})')(assert)
function main(){
 const fresh=(r,k,extra)=>newFight(questId(r,k),startDeck(),{saga:true,extra})
 for(let r=0;r<12;r++){
  const jobs=Array.from({length:17},(_,k)=>fresh(r,k)).filter(b=>b.job)
  assert.equal(jobs.length,1)
  const b=jobs[0]
  assert.equal(b.goal,0)
  assert.equal(fresh(r,missions[b.m].k,'depth').job,undefined)
  for(let t=0;t<operations[b.job.id][2];t++){
   b.team.fill(null);b.mana=2;b.played=1
   for(let j=0;j<4;j++)if(jobLane(b,j))b.team[j]=unit(b,5)
   nightlyWatch(b);b.turn++;dawnGoal(b)
  }
  assert.equal(b.result,'win')
  assert.ok(b.rescued)
  const lord=fresh(r,16)
  lord.boss=4;settle(lord)
  assert.equal(lord.zone.id,r%4)
  const lane=lord.zone.lane
  const u=lord.team[4+lane]=unit(lord,5)
  if(r%4===2)lord.team.fill(null)
  const before=lord.hp+lord.armor
  zoneEffect(lord)
  assert.equal(lord.zone.lane,(lane+1)%4)
  assert.ok([u.h===cards[5].h-2,lord.hp+lord.armor===before+1,lord.hp+lord.armor===before-3,u.a===cards[5].a+1][r%4])
  if(r>=6)for(let k=0;k<15;k++){
   const q=fresh(r,k)
   if(![2,10,13].includes(q.goal))continue
   assert.equal(q.longWatch,true)
   q.spells=5;q.team=Array.from({length:8},()=>unit(q,5))
   dawnGoal(q);assert.ok(!q.result)
   q.spells=6;dawnGoal(q);assert.equal(q.result,'win')
  }
 }
 const ship=fresh(0,7)
 for(let t=0;t<5;t++){nightlyWatch(ship);ship.turn++;dawnGoal(ship)}
 assert.equal(ship.result,'loss')
 const escape=fresh(2,7)
 escape.turn=11;dawnGoal(escape);assert.equal(escape.result,'loss')
 assert.equal(new Set(heirNotes).size,37)
 console.log('12 operations, two failure conditions, 12 transformed fields and late watch objectives OK')
}
