const assert=require('node:assert/strict')
const {newFight,play,targets,fight,skill,endTurn,intent,canPlay,cards,startDeck,price,upgradeFight,objective,capture}=require('../hunt.js')
const game=(opt={},m=0)=>newFight(m,startDeck(),opt)
function use(b,id,i=0){
 b.hand.unshift(id);b.mana=10
 assert.ok(play(b,0,i),cards[id].name)
}
assert.equal(cards.length,97)
{
 const b=game({relic:2})
 use(b,41);use(b,39);use(b,40)
 assert.equal(b.armor,3)
 assert.deepEqual(b.team.slice(1,3).map(u=>[u.id,u.a,u.h]),Array.from({length:2},()=>[37,cards[37].a+2,cards[37].h+1]))
 for(let i=0;i<6;i++)use(b,40)
 assert.equal(b.team.length,8)
}
{
 const b=game()
 use(b,87);use(b,79,1);use(b,91,0)
 assert.equal(b.team[0].a,cards[91].a+cards[87].a*2)
 assert.equal(b.team[1].a,cards[79].a+cards[87].a)
 assert.deepEqual(b.discard,[87])
 use(b,55)
 assert.equal(b.team[2].id,87)
 assert.deepEqual(b.discard,[55])
}
{
 const b=game()
 use(b,57);use(b,79,1);use(b,59,2)
 assert.equal(b.parts,2)
 assert.equal(b.team[0].id,57)
 use(b,61,3);assert.equal(b.boss,13)
}
{
 const b=game()
 use(b,85);use(b,83,1)
 assert.equal(b.team[0].sleep,1)
 endTurn(b);assert.equal(b.team[0].id,86)
 assert.ok(b.team[0].ready)
}
{
 const b=game()
 b.enemy[2].h=1
 use(b,34);use(b,35);assert.equal(b.enemy[2].poison,1);endTurn(b)
 assert.equal(b.team[0].a,3)
 assert.equal(b.kills,1)
}
{
 const b=game()
 use(b,67);use(b,68,1);assert.equal(b.potions,1);assert.ok(b.hand.includes(10))
 use(b,71,2);assert.equal(b.team[2].a,cards[71].a+2)
 use(b,65);endTurn(b);assert.equal(b.boss,15)
}
{
 const b=game()
 use(b,30);use(b,29)
 assert.ok(fight(b,0,2));assert.equal(b.team[0].h,3)
 use(b,75);assert.equal(b.armor,5)
}
{
 const b=game({evo:2,relic:0})
 use(b,1);assert.equal(b.team[1].id,22)
 assert.equal(price(b,8),0);use(b,8,-1);assert.equal(price(b,8),2)
 use(b,26);assert.equal(b.team[1].ready,true)
}
{
 const b=game({relic:4})
 for(let i=0;i<4;i++)use(b,80)
 use(b,8,-1);assert.equal(b.boss,9)
}
{
 const b=game({},1);endTurn(b);endTurn(b)
 assert.equal(b.blocks[0],2);b.hand=[12];assert.equal(canPlay(b,0,0),false)
 const c=game({clues:2},1);endTurn(c);endTurn(c);assert.ok(!c.blocks.some(Boolean))
 const ice=game({},3);endTurn(ice);endTurn(ice)
 assert.ok(ice.chill>=0);assert.equal(canPlay(ice,ice.chill,0),false)
}
{
 const b=game({contract:1,armor:200})
 b.boss=1;use(b,8,-1);assert.equal(b.result,'')
 for(let i=0;i<10;i++)endTurn(b)
 assert.ok(objective(b));assert.equal(b.result,'win')
 const c=game({contract:2})
 assert.equal(capture(c),false);c.boss=5;assert.ok(capture(c)&&objective(c))
}
{
 const b=game()
 delete b.blocks;delete b.fire;delete b.inherit
 upgradeFight(b);assert.equal(b.fire,0);assert.equal(b.blocks.length,8)
 const saved=JSON.parse(JSON.stringify(b))
 upgradeFight(saved);assert.deepEqual(saved,b)
}
console.log('Campaign mechanics OK')
