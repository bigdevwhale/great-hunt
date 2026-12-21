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
  p.wait_for_function("!locked")
  p.locator('[data-do="'+a+'"]').first.tap()
  p.wait_for_function("!locked")
 def shot(name):
  p.wait_for_timeout(500)
  p.screenshot(path=root/'tests'/(name+'.jpg'),quality=87)
 shot('intro')
 tap('world:0');tap('intro:0');tap('intro:1');tap('intro:2');tap('intro:3');tap('firstDraw');tap('lessonSkip');tap('lessonHome');shot('home')
 assert p.evaluate("""async()=>{
  const plate=app.querySelector('.seaDesk')
  const art=new Image()
  art.src=getComputedStyle(plate).backgroundImage.slice(5,-2)
  await art.decode()
  return art.naturalWidth>0 && plate.getBoundingClientRect().height>0
 }""")
 tap('deck');shot('deck');tap('minus:0');tap('plus:0');tap('save')
 tap('quarters');tap('map');shot('map')
 tap('mission:0');tap('start:0');p.wait_for_timeout(720)
 k=p.evaluate("data.fight.hand.findIndex(id=>cards[id].cost===1)")
 tap('hand:'+str(k))
 shot('hand')
 if p.evaluate('cards[data.fight.hand[sel.i]].h'):tap('ally:0')
 else:tap('cast')
 tap('end');p.wait_for_timeout(600)
 assert p.evaluate('data.fight.turn')==2
 p.reload()
 assert p.evaluate('data.fight.turn')==2
 p.set_viewport_size(dict(width=844,height=390));shot('landscape')
 p.set_viewport_size(dict(width=390,height=844))
 tap('skill');tap('enemy:-1')
 assert p.evaluate('data.fight.boss')==15
 p.evaluate('data.fight.boss=2;data.fight.mana=2;data.fight.skill=false;board()')
 tap('skill');tap('enemy:-1');shot('chest');tap('unwrap');p.wait_for_selector('[data-do=dock]');p.wait_for_timeout(600);shot('loot')
 assert p.evaluate('data.coins')==55
 p.reload()
 assert p.evaluate('data.coins')==55
 tap('dock');tap('bruno');tap('coffee');tap('buy');tap('home')
 tap('deck');tap('minus:1');tap('plus:20');tap('save')
 p.reload()
 assert p.evaluate('data.deck.includes(20)&&data.coffee&&data.coins===25')
 tap('quarters');tap('map');tap('mission:1');tap('start:1')
 for n in range(3):
  tap('end');p.wait_for_timeout(550)
 shot('fight')
 p.set_viewport_size(dict(width=1280,height=720));shot('desktop')
 tap('pause');tap('quit');tap('dock');shot('cabin')
 assert not errors,errors
 print('UI OK')
 b.close()
