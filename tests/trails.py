"""Hearth, routes, rewards and trials in a mobile viewport. Victories for navigation are injected."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(6000)
 p.set_default_navigation_timeout(35000)
 p.on('pageerror',lambda e: (errors.append(str(e)),print(str(e)[:200])))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 run=p.evaluate
 def tap(key):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
 def shot(key):
  p.wait_for_timeout(350)
  p.screenshot(path=root/'tests'/('trails-'+key+'.jpg'),quality=90)
 run("data.intro=2;data.still=true;data.coins=300;data.wins=[0];world().crew=1;lodge().progress[12]=3;home();save()")
 tap('fireplace');tap('atFire')
 for i in range(3): tap('construct:'+str(i))
 tap('cocoa');shot('house')
 assert run('data.coins===100&&hearth().warm===2')
 tap('kit');tap('secretTracks');tap('kit');tap('young');tap('grow:12');tap('growForm:122');shot('young')
 tap('young');tap('kit');tap('gearList');tap('equip:5');tap('kit');shot('kit')
 tap('close');tap('atlas');tap('island:0')
 run('port(0).step=3;island(0)')
 tap('kit');tap('gearList');tap('equip:0');tap('close')
 tap('roadMap');tap('close');shot('map')
 tap('sailTo:25');p.reload()
 assert run('data.fight.goal===-1&&data.fight.forms[12]===2&&data.fight.gear===0&&hearth().warm===1')
 run('data.fight.discard=[1,2,3,4,5];data.fight.result="win";finish()')
 tap('unwrap');tap('giftSwap:651')
 if not p.locator('dialog [data-do="swapWith:1"]').is_visible():p.locator('.otherSwaps summary').tap()
 tap('swapWith:1')
 assert run('data.deck.includes(651)&&hearth().bonds[1]===1&&limit(651)===1')
 tap('sagaNext');tap('shipmates');tap('letters');tap('readLetter:1');shot('letters');tap('close')
 run('port(0).step=7;port(0).choice=0;island(0)')
 tap('cross');tap('shorten')
 assert run('port(0).step===11&&limit(105)===2&&limit(285)===2')
 tap('atlas');tap('modes');assert run("!find('ascend')&&!!find('draftNew')")
 tap('trials');shot('trials');tap('trialFight:2');shot('cart')
 assert run('data.fight.extra==="trial"&&data.fight.gear===0')
 run('data.fight.result="win";finish()')
 p.reload();tap('unwrap');tap('extraNext')
 assert run('hearth().medals.join()==="2"&&port(0).step===11')
 tap('trialFight:7')
 assert run('data.fight.mirrors.includes(651)')
 run('data.fight.result="win";finish()')
 tap('unwrap');tap('extraNext')
 assert run('limit(649)===1&&hearth().bonds[1]===3')
 assert not errors,errors
 print('Hearth, evolution, artifacts, save, secret reward, swap, letters, shortcut and early trials OK')
 b.close()
