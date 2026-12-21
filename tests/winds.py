from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri(),timeout=50000)
 run=p.evaluate
 run('document.fonts.ready')
 def shot(name):
  p.wait_for_timeout(1450)
  p.screenshot(path='tests/winds-'+name+'.jpg',quality=90)
 def tap(key):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
  p.wait_for_function('!locked')

 assert run("screen==='frontispiece' && data.intro===0")
 tap('world:0');tap('intro:0')
 shot('intro')
 tap('intro:1');shot('bruno')
 tap('intro:2');tap('intro:3');tap('takeSprout')
 assert run('!!data.fight.lesson')
 run("data.fight=null;data.still=true;document.body.classList.add('still');data.lessonState='done';home()")
 shot('cabin')
 tap('quarters');tap('settings');shot('settings')
 tap('levels');tap('setLevel:2')
 assert run('levelNow()===2')
 tap('cover');tap('readIntro:0');tap('readIntro:1');tap('home')
 assert run("data.intro===2 && data.lessonState==='done'")
 run("world().owned.push(22,23,24,25);port(0).step=3;chronicle().at=0;island(0)")
 tap('focusQuest');tap('moor');shot('moor');tap('wander:0');tap('close')
 if not run('app.classList.contains("exploring")'):tap('focusQuest')
 tap('satchel:25')
 for i,n in enumerate([22,22,23,23,24]):
  tap('packSlot:'+str(i))
  if not i:p.locator('#bagFind').fill(run("cards[22].name"))
  tap('packCard:'+str(n))
 assert run('changesFor(travelDeck(25))===5')
 assert p.locator('[data-do="packSlot:5"]').is_disabled()
 shot('prep')
 deck=run('travelDeck(25).concat(80).sort()')
 p.reload()
 run('island(0)')
 assert run('changesFor(travelDeck(25))===5')
 if not run('app.classList.contains("exploring")'):tap('focusQuest')
 tap('satchel:25');tap('sailTo:25')
 assert run('data.fight.difficulty===2&&!data.satchel&&!port(0).picnic')
 assert run('data.fight.deck.concat(data.fight.hand).sort()')==deck
 run("data.fight=null;home();album()")
 tap('albumTools');tap('examPage:0')
 tap('exam:0');shot('exam')
 assert run('data.fight.schoolTest===0')
 run("data.fight.result='win';finish()")
 tap('unwrap');tap('extraNext')
 assert run('screen==="album"&&limit(674)===1')
 tap('albumTools');tap('examPage:0');tap('wearBadge:0')
 assert run('data.badge===0')
 assert not errors,errors
 print('Intro, settings, replay, peaceful visit, difficulty, temporary deck and trial OK')
