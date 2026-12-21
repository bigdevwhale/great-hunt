from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 def tap(a):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',a)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if p.evaluate('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+a+'"]').first.tap()
  p.wait_for_function('!locked')
 def shot(name):
  p.wait_for_timeout(650)
  p.screenshot(path=root/'tests'/('voyage-'+name+'.jpg'),quality=92)
 p.evaluate("data.intro=2;data.lessonState='skipped';data.still=true;home();save()")
 tap('workshop');tap('mount:1');tap('put:3');tap('daylight:2');tap('doneRoom')
 tap('touch:3');p.reload()
 assert p.evaluate("lodge().sockets[1]===3&&data.coins===8&&app.classList.contains('dusk')")
 tap('album');tap('unseal')
 assert p.evaluate("lodge().packs===0&&lodge().opened.length===3&&world().owned.length===3")
 p.reload();assert p.evaluate("lodge().packs===0&&world().owned.length===3")
 p.evaluate("world().victories=1;save()")
 tap('beyond');tap('expedition:1')
 assert p.evaluate("data.fight.chain===4&&data.fight.chapter===1")
 p.evaluate("""()=>{let b=data.fight;b.mana=7;b.turn=7;b.hand=[1,4,0,9,10,7,12,16,2];b.team[0]=unit(b,1);b.team[1]=unit(b,0);b.enemy[0]=unit(b,7);board()}""")
 tap('ally:0')
 assert p.locator('.exchange').count()>0
 shot('preview')
 tap('ally:4')
 assert p.evaluate('data.fight.team[4].id===1&&data.fight.mana===6')
 tap('tactics');tap('trick:0')
 assert p.evaluate("data.fight.trap==='net'")
 tap('ally:6');tap('bash:4')
 assert p.evaluate('!data.fight.chain&&!data.fight.blocks[6]')
 tap('spread');shot('spread');tap('pickhand:2')
 assert p.evaluate('sel.i===2')
 tap('cancel')
 r=p.locator('.hand .card').first.bounding_box()
 p.mouse.move(r['x']+16,r['y']+50)
 p.mouse.down();p.mouse.move(r['x']+174,r['y']+49,steps=6)
 assert p.locator('.readout').count()==1
 p.mouse.up()
 assert p.evaluate("sel?.kind==='hand'&&sel.i>0")
 p.wait_for_timeout(450);tap('cancel');tap('end')
 assert p.evaluate("!data.fight.trap&&data.fight.turn===8")
 p.reload()
 assert p.evaluate("data.fight.chapter===1&&!data.fight.chain")
 for stage in range(7):
  if stage:
   tap('expedition:2')
   p.evaluate('data.fight.mana=6;board()')
   tap('ally:6');tap('bash:-1');tap('ally:6');tap('bash:-1')
  p.evaluate("data.fight.boss=2;data.fight.skill=false;data.fight.mana=2;data.fight.units=3;data.fight.playedCards={1:1};board()")
  tap('skill');tap('enemy:-1');tap('unwrap')
  p.wait_for_selector('[data-do=beyond]')
  tap('beyond')
  assert p.evaluate('lodge().stage')==stage+1
 shot('last')
 assert p.evaluate("mastered(1)&&skin(1)===0&&skin(14)===15")
 p.reload()
 tap('album');tap('view:1');tap('skin:1')
 assert p.evaluate('skin(1)===-1')
 assert not errors,errors
 print('Workshop, packs, swipe, movement, trap, chains, seven stages, mastery and reload OK')
 b.close()
