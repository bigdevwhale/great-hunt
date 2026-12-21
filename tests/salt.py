"""Isolated progression checks for the salt compass, collectibles and saved encounters."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(5000)
 p.set_default_navigation_timeout(55000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 run=p.evaluate
 def tap(key):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
 def shot(name):
  p.wait_for_timeout(330)
  p.screenshot(path=root/'tests'/('salt-'+name+'.jpg'),quality=92)
 run("data.intro=2;data.still=true;document.body.classList.add('still');world().victories=30;data.coins=250;frontier().shards=10;port(0).step=1;island(0)")
 tap('focusQuest');tap('saltVisit');shot('pact');tap('pact:1')
 assert run("saltLog().pact===1")
 run("chronicle().ports.forEach(x=>{x.step=17;x.choice=1});home();save()")
 tap('quarters');tap('album');run('detail(31)');p.locator('.memory').evaluate('(el)=>el.closest("details").open=true');tap('wish:31');tap('close');tap('albumTools');tap('wishes')
 assert run("modal.textContent.includes('Вьюжница')")
 tap('view:31');run('modal.querySelector("details").open=true');tap('wish:31')
 assert run("saltLog().wishes.length===0")
 run('detail(31);modal.querySelector("details").open=true');tap('wish:31');p.reload()
 run("island(1)")
 tap('focusQuest');tap('saltVisit');tap('saltBuy:31')
 assert run("data.coins===238&&limit(31)===2")
 run("act('saltBuy:-1')")
 assert run("data.coins===238")
 for r in [2,3,6,7,10,11]:
  run('r=>island(r)',r);tap('focusQuest');tap('saltVisit')
  if r in [2,6,10]:tap('bait')
  tap('saltStart')
  assert run("!!data.fight?.saltTitle")
  if r in [2,6,10]:
   assert run("data.fight.boss===missions[data.fight.m].hp+data.fight.bonusHp"),r
   assert run("""()=>{
    const b=JSON.parse(JSON.stringify(data.fight)),half=Math.floor(b.boss/2)
    b.boss=half+1;settle(b)
    if(b.phase!==1)return false
    b.boss=half;settle(b)
    return b.phase===2
   }"""),r
  run("()=>{const q=data.fight; q.turn=5;q.boss=12;q.hand=[24,27,637,54,30];q.team[2]=unit(q,5);q.team[4]=unit(q,2);q.team[4].ready=true;settle(q);board();save()}")
  p.reload()
  assert run('data.fight.extra==="salt"')
  if r==2:
   assert run('!!data.fight.zone')
   shot('boss')
  if r==3:assert run("data.fight.patrol===0&&data.fight.rivalDeck.length===29")
  run("data.fight.result='win';finish()")
  rewards=run("[data.coins,lodge().packs,frontier().shards]")
  tap('unwrap');run('finish()')
  assert run("[data.coins,lodge().packs,frontier().shards]")==rewards
  tap('extraNext')
  assert run("!saltScene(chronicle().at)&&screen==='saga'")
 run('home()');tap('quarters')
 for i in [4,5,6]:
  tap('furnish');tap('roomBrowse:'+str(i));tap('fitRoom:'+str(i));tap('keepsake:'+str(i))
 p.reload()
 assert run('cabinLog().lit&&saltLog().wins.length===6&&frontier().shards>=4')
 shot('cabin')
 for w,h in [(320,568),(390,844),(844,390),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(280)
  missed=run("""()=>[...app.querySelectorAll('button')].filter(e=>{
   const r=e.getBoundingClientRect()
   return r.width&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(e=>e.dataset.do)""")
  assert not missed,(w,missed)
 p.set_viewport_size(dict(width=390,height=844))
 run("""()=>{const q=newFight(0,startDeck());q.playedCards[0]=1;q.news=[];for(let i=0;i<15;i++)progressAfterWin(q);detail(0)}""")
 assert run("lodge().progress[0]===12&&!!modal.querySelector('.gilded')")
 run("port(0).step=16;chronicle().at=0;data.fight=newFight(38,startDeck(),{saga:true});data.fight.result='win';finish()")
 tap('unwrap');shot('prize')
 assert run("!!app.querySelector('.prize3')")
 assert not errors,errors
 print('Pact, wishlist, trader, 6 saved battles, cabin objects, mastery and legend prize OK')
 b.close()
