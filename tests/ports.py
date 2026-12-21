"""Interactive coverage for the cabin, deck builder, crossroads, hidden hunts and postgame."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(9500)
 p.set_default_navigation_timeout(35000)
 p.on('pageerror',lambda e: (errors.append(str(e)[:200]),print(str(e)[:200])))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 def tap(key):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if p.evaluate('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
 def shot(key):
  p.wait_for_timeout(300)
  p.screenshot(path=root/'tests'/('log-'+key+'.jpg'),quality=92)
 def win():
  p.evaluate("data.fight.result='win';finish()")
  tap('unwrap')
  p.wait_for_selector('[data-do=dock]')
 p.evaluate("data.intro=2;data.still=true;home();save()")
 tap('settings');tap('music');tap('ambient')
 assert p.evaluate('!data.music&&!data.ambient')
 tap('close');tap('fireplace');tap('logs')
 shot('cabin')
 tap('deck');tap('stacks');tap('stack:0')
 p.locator('#stackName').fill('Лесные братья')
 tap('writeStack');tap('close')
 p.evaluate('world().owned.push(22,25,24);save();library()')
 tap('plus:22');tap('swapWith:1')
 assert p.evaluate('count(22)===1&&count(1)===1')
 tap('view:22');tap('pin:22');tap('view:1')
 assert p.locator('.comparison .card').count()==2
 tap('unpin');tap('curve');shot('curve');tap('close')
 tap('stacks');tap('stack:0');tap('loadStack')
 assert p.evaluate('count(22)===1 && modal.open')
 tap('replaceDraft')
 assert p.evaluate('count(22)===0&&count(1)===2')
 tap('allCards') if p.locator('[data-do=allCards]').count() else tap('filters')
 if p.evaluate('modal.open'):tap('sort:-4')
 p.locator('#findCard').fill('ирбис')
 assert p.locator('.entry').count()==3
 tap('fine');tap('gradeFilter:2');tap('applyBook')
 assert p.locator('.entry').count()==2
 tap('save');tap('atlas');tap('island:0')
 p.evaluate("port(0).step=2;port(0).road=[[2,2,null]];island(0)")
 tap('journeyPath');tap('takeTrail:2');tap('fork');tap('way:0')
 tap('sailTo:24')
 assert p.evaluate('data.fight.side===2&&data.fight.relic===1')
 p.evaluate('data.fight.hand=[0,1,2,3,4,5,6,7,8];data.fight.mana=10;board()')
 for w,h in [(320,568),(393,851),(851,393),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h))
  shot('hand'+str(w))
  assert p.evaluate("""()=>[...document.querySelectorAll('.hand .cost,.hand .card,.handPage')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"""),w
 p.set_viewport_size(dict(width=390,height=844))
 tap('nextHand');tap('hand:5');tap('ally:1')
 p.wait_for_function('!locked')
 assert p.evaluate('data.fight.team[1].id===5')
 win();tap('sagaNext')
 assert p.evaluate('port(0).step===3&&port(0).rest===1')
 p.evaluate('port(0).step=8;port(0).choice=0;island(0)')
 tap('outlaw');tap('shadow');win();tap('extraNext')
 assert p.evaluate('port(0).step===8&&port(0).outlaw&&world().back===1')
 p.evaluate('port(0).step=16;island(0)')
 tap('sailTo:38');win();shot('legend');tap('giftSwap:637');tap('swapWith:1');tap('sagaNext')
 assert p.evaluate('limit(637)===1&&data.deck.includes(637)')
 p.evaluate('chronicle().ends.push(0);save();atlas()')
 tap('modes');tap('ascend');win();tap('extraNext')
 assert p.evaluate('season().tower===1')
 tap('draftNew');shot('draft')
 for j in range(5):tap('draftPick:0')
 p.reload();tap('atlas');tap('modes')
 for j in range(3):
  tap('cup');win();tap('extraNext')
 assert p.evaluate('season().wins===1&&!season().deck&&data.deck.length===30')
 p.evaluate("""()=>{show('library','<section class="grid">'+cards.slice(637,649).map(c=>card(c.id)).join('')+'</section>')}""")
 p.set_viewport_size(dict(width=820,height=1000));shot('royals')
 assert not errors,errors
 print('Crossroads, side hunts, deck slots, filters, comparison, paged hand, tower, draft, old progress OK')
 b.close()
