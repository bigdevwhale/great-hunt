from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(8500)
 p.on('pageerror',lambda e: errors.append(str(e)[:250]))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 p.evaluate("document.fonts.ready")
 def tap(a):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',a)  # пункты каюты живут в меню за углом
  p.wait_for_function("!locked")
  p.locator('[data-do="'+a+'"]').first.tap()
  p.wait_for_function("!locked")
 def shot(name):
  p.wait_for_timeout(500)
  p.screenshot(path=root/'tests'/(name+'.jpg'),quality=87)
 def win():
  p.evaluate("data.fight.boss=2;data.fight.mana=2;data.fight.skill=false;board()")
  tap('skill');tap('enemy:-1');tap('unwrap');p.wait_for_selector('[data-do=dock]')
 tap('world:0');tap('intro:0');tap('intro:1');tap('intro:2');tap('intro:3');tap('embark');tap('lessonSkip');tap('lessonHome')
 tap('guild');shot('guild');tap('welcome');shot('invite');tap('gift:3');shot('hive');tap('save')
 assert p.evaluate("data.deck.includes(39)")
 tap('map');shot('voyages');tap('route');shot('relics');tap('sail:0');shot('path')
 tap('path:6');tap('go:6');shot('beeFight')
 win();tap('prizes');shot('pick')
 p.locator('[data-do^="take:"]').first.tap()
 assert p.evaluate("world().owned.length===6")
 tap('onward');tap('search');tap('path:7');tap('go:7')
 p.reload();assert p.evaluate('data.fight.voyage&&data.fight.clues===1')
 win();tap('onward');tap('path:10');tap('go:10')
 win();tap('onward');tap('rest');tap('path:15');tap('go:15')
 win();tap('onward');shot('endPath');tap('path:1');tap('go:1')
 assert p.evaluate("data.fight.clues===2&&data.fight.boss===missions[1].hp-6")
 win();tap('continue')
 assert p.evaluate("world().hunts===1&&world().secret&&!world().run")
 tap('codex');tap('visit:17');tap('start:17');shot('nightmare')
 tap('enemy:-1');tap('close');tap('pause');tap('quit');tap('dock')
 tap('guild');tap('crew');tap('fit:1');tap('table:2');tap('close')
 tap('arena');tap('trial:5');tap('partner:11')
 assert p.evaluate("data.fight.practice")
 old=p.evaluate('data.coins')
 p.evaluate("data.fight.boss=2;data.fight.mana=2;board()")
 tap('skill');tap('enemy:-1');tap('dock')
 assert p.evaluate("data.coins")==old
 tap('guild');tap('jobs');tap('sign:2');tap('visit:16');tap('start:16')
 p.evaluate("data.fight.boss=4;board()");tap('catch');tap('unwrap')
 p.wait_for_selector('[data-do=dock]')
 assert p.evaluate("world().done.includes(2)")
 assert not errors,errors
 print('Campaign UI OK')
 b.close()
