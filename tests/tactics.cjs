const assert=require('node:assert/strict')
const {newFight,play,targets,fight,endTurn,startDeck,shiftUnit,tactic,breakChain,ritual}=require('../hunt.js')
function game(m=0,opts={}){
 const b=newFight(m,startDeck(),opts)
 b.mana=10
 return b
}
{
 const b=game()
 b.hand=[1,1]
 play(b,0,0);play(b,0,1)
 assert.equal(shiftUnit(b,1,3),false)
 assert.ok(tactic(b,'rally'))
 assert.ok(fight(b,0,-1))
 assert.equal(b.boss,11)
 assert.ok(shiftUnit(b,1,5))
 assert.equal(shiftUnit(b,5,6),false)
 assert.ok(b.team[5].ready)
}
for(const type of ['thorn','net']){
 const b=game(),events=[]
 assert.ok(tactic(b,type))
 endTurn(b,a=>events.push(a))
 assert.ok(events.includes('trap'))
 assert.equal(b.hp,29)
 assert.equal(b.trap,'')
 if(type==='net')assert.equal(b.enemy[2].ice,1)
 else assert.equal(b.kills,1)
}
{
 const b=game()
 b.hand=[8,9,10];b.chill=1
 assert.equal(ritual(b,1,true),false)
 assert.ok(ritual(b,0,false))
 assert.equal(b.armor,3)
 assert.equal(b.chill,0)
 assert.equal(b.spells,1)
 assert.equal(ritual(b,1,true),false)
}
{
 const b=game(18,{chapter:4})
 b.hand=[1]
 play(b,0,5);b.turn=2
 endTurn(b)
 assert.equal(b.team[6],null)
 assert.equal(b.team[7].id,1)
 b.boss=1;b.mana=5;b.hand=[8]
 play(b,0,-1)
 assert.equal(b.boss,1)
 assert.ok(breakChain(b,7))
 assert.equal(b.chain,0)
 assert.equal(b.result,'win')
}
for(const [chapter,turn,expected] of [[1,8,'win'],[2,12,'loss'],[3,3,'win']]){
 const b=game(13,{chapter})
 breakChain(b,-1);breakChain(b,-1)
 b.turn=turn;b.kills=7
 endTurn(b)
 assert.equal(b.result,expected)
}
console.log('Tactics and alternative objectives OK')
